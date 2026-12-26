import { BYTE_SYSTEM_PROMPT } from "./byteKnowledge.ts";
import {
  BYTE_LINKS,
  isByteLink,
  MAX_HISTORY,
  MAX_QUESTION_CHARS,
  MAX_REPLY_CHARS,
} from "../src/data/byteChat.ts";
import type { ByteReply, ChatTurn } from "../src/data/byteChat.ts";
import { PORTFOLIO_SECTIONS } from "../src/data/portfolioFacts.ts";

const DEFAULT_MODEL = "openai/gpt-oss-20b";
const GROQ_URL = "https://api.groq.com/openai/v1/chat/completions";
const MAX_BODY_BYTES = 24_000;
const WINDOW_MS = 60_000;
const PER_CLIENT_LIMIT = 6;
const INSTANCE_LIMIT = 30;

type Options = {
  apiKey?: string;
  model?: string;
  fetcher?: typeof fetch;
  onDiagnostic?: (message: string) => void;
};

class InvalidRequest extends Error {
  readonly status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

function json(data: unknown, status = 200, extraHeaders: Record<string, string> = {}) {
  return Response.json(data, {
    status,
    headers: {
      "Cache-Control": "no-store",
      "X-Content-Type-Options": "nosniff",
      ...extraHeaders,
    },
  });
}

async function readBody(request: Request) {
  if (Number(request.headers.get("content-length")) > MAX_BODY_BYTES) {
    throw new InvalidRequest(413, "That scroll is too long, traveller.");
  }
  if (!request.body) throw new InvalidRequest(400, "No message was received.");
  const reader = request.body.getReader();
  const decoder = new TextDecoder();
  let size = 0;
  let text = "";
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > MAX_BODY_BYTES) {
        await reader.cancel();
        throw new InvalidRequest(413, "That scroll is too long, traveller.");
      }
      text += decoder.decode(value, { stream: true });
    }
    text += decoder.decode();
    return JSON.parse(text) as unknown;
  } catch (error) {
    if (error instanceof InvalidRequest) throw error;
    throw new InvalidRequest(400, "That message could not be read.");
  } finally {
    reader.releaseLock();
  }
}

function object(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function validate(value: unknown): { turns: ChatTurn[]; section: string } {
  if (!object(value) || !Array.isArray(value.messages) ||
      value.messages.length === 0 || value.messages.length > MAX_HISTORY) {
    throw new InvalidRequest(400, "Please send a question with a short conversation history.");
  }
  const turns: ChatTurn[] = value.messages.map((message: unknown) => {
    if (!object(message) || (message.role !== "user" && message.role !== "assistant") ||
        typeof message.content !== "string") {
      throw new InvalidRequest(400, "An invalid message was received.");
    }
    const content = message.content.trim();
    const max = message.role === "user" ? MAX_QUESTION_CHARS : MAX_REPLY_CHARS;
    if (!content || content.length > max) {
      throw new InvalidRequest(400, "Keep each question to 700 characters, traveller.");
    }
    return { role: message.role, content };
  });
  if (turns.at(-1)?.role !== "user") {
    throw new InvalidRequest(400, "A visitor question is required.");
  }
  const section = typeof value.section === "string" &&
    (PORTFOLIO_SECTIONS as readonly string[]).includes(value.section)
    ? value.section : "home";
  return { turns, section };
}

function parseReply(payload: unknown): ByteReply {
  if (!object(payload) || !Array.isArray(payload.choices)) throw Error("Missing choices");
  const choice: unknown = payload.choices[0];
  if (!object(choice) || !object(choice.message) || typeof choice.message.content !== "string") {
    throw Error("Missing reply");
  }
  const result: unknown = JSON.parse(choice.message.content);
  if (!object(result) || typeof result.reply !== "string" || !result.reply.trim()) {
    throw Error("Invalid reply");
  }
  const reply = result.reply.trim().slice(0, MAX_REPLY_CHARS);
  const links = Array.isArray(result.links)
    ? [...new Set(result.links.filter(isByteLink))].slice(0, 3)
    : [];
  return { reply, links };
}

// Only fixed diagnostic labels are logged, never a provider's message/body,
// generated text, visitor conversation, or key.
async function providerHint(response: Response) {
  const payload: unknown = await response.json().catch(() => null);
  const code = object(payload) && object(payload.error) ? payload.error.code : null;
  switch (code) {
    case "model_decommissioned":
    case "model_not_found":
    case "model_permission_blocked":
      return "Model unavailable; check GROQ_MODEL and your account's enabled models.";
    case "json_validate_failed":
      return "The model failed JSON output validation.";
    case "invalid_api_key":
      return "Authentication failed; check the server-side GROQ_API_KEY.";
    default:
      if (response.status === 401) return "Authentication failed; check the server-side GROQ_API_KEY.";
      if (response.status === 403 || response.status === 404) return "Check model access and GROQ_MODEL.";
      if (response.status === 400) return "Provider rejected the request; check model compatibility.";
      return "Provider request failed.";
  }
}

/** Request parameters are model-specific: GPT-OSS uses reasoning tokens,
 * so reserve completion room and apply the supported strict JSON schema.
 * Other configured models keep the original JSON-object contract. */
function generationSettings(model: string) {
  if (model === "openai/gpt-oss-20b" || model === "openai/gpt-oss-120b") {
    return {
      reasoning_effort: "low",
      max_completion_tokens: 1500,
      response_format: {
        type: "json_schema",
        json_schema: {
          name: "sir_byte_reply",
          strict: true,
          schema: {
            type: "object",
            properties: {
              reply: { type: "string" },
              links: { type: "array", items: { type: "string", enum: BYTE_LINKS } },
            },
            required: ["reply", "links"],
            additionalProperties: false,
          },
        },
      },
    };
  }
  return {
    max_completion_tokens: 500,
    response_format: { type: "json_object" },
    ...(model === "qwen/qwen3.8-27b" ? { reasoning_effort: "none" } : {}),
  };
}

/** Same-origin, server-only handler. Rate limits are per running instance,
 * not a substitute for a distributed production quota or WAF. */
export function createByteChatHandler(options: Options) {
  const diagnostic = options.onDiagnostic ?? ((message: string) => console.warn("[Sir Byte]", message));
  const model = options.model?.trim() || DEFAULT_MODEL;
  let windowStart = Date.now();
  let instanceCount = 0;
  const clientCounts = new Map<string, number>();

  function takeToken(clientId: string) {
    const now = Date.now();
    if (now - windowStart >= WINDOW_MS) {
      windowStart = now;
      instanceCount = 0;
      clientCounts.clear();
    }
    const count = clientCounts.get(clientId) ?? 0;
    if (count >= PER_CLIENT_LIMIT || instanceCount >= INSTANCE_LIMIT) {
      return Math.max(1, Math.ceil((WINDOW_MS - (now - windowStart)) / 1000));
    }
    clientCounts.set(clientId, count + 1);
    instanceCount++;
    return 0;
  }

  return async function handle(request: Request, clientId = "unknown"): Promise<Response> {
    if (request.method !== "POST") return json({ error: "Method not allowed." }, 405, { Allow: "POST" });

    const origin = request.headers.get("origin");
    if ((origin && origin !== new URL(request.url).origin) ||
        request.headers.get("sec-fetch-site") === "cross-site") {
      return json({ error: "Cross-origin requests are not permitted." }, 403);
    }
    if (!request.headers.get("content-type")?.toLowerCase().startsWith("application/json")) {
      return json({ error: "Expected a JSON message." }, 415);
    }

    let input: ReturnType<typeof validate>;
    try {
      input = validate(await readBody(request));
    } catch (error) {
      if (error instanceof InvalidRequest) return json({ error: error.message }, error.status);
      return json({ error: "Invalid message." }, 400);
    }

    const key = options.apiKey?.trim();
    if (!key) return json({ error: "Sir Byte's connection to the forge is not configured yet." }, 503);

    const wait = takeToken(clientId.slice(0, 128) || "unknown");
    if (wait) {
      return json({ error: "One question at a time, traveller. Give these tiny circuits a moment." }, 429, {
        "Retry-After": String(wait),
      });
    }

    try {
      const fetcher = options.fetcher ?? fetch;
      const response = await fetcher(GROQ_URL, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${key}`,
          "Content-Type": "application/json",
        },
        signal: AbortSignal.any([request.signal, AbortSignal.timeout(25_000)]),
        body: JSON.stringify({
          model,
          messages: [
            { role: "system", content: BYTE_SYSTEM_PROMPT + "\nThe visitor is currently in the " + input.section + " section." },
            ...input.turns,
          ],
          temperature: 0.45,
          ...generationSettings(model),
        }),
      });

      if (response.status === 429) {
        return json({ error: "The forge is busy at present. Pray, try again shortly." }, 429, {
          "Retry-After": "30",
        });
      }
      if (!response.ok) {
        diagnostic(`Groq HTTP ${response.status}. ${await providerHint(response)}`);
        // Do not expose upstream response bodies, credentials, prompts or provider details.
        return json({ error: "Sir Byte could not reach the forge. Please try again later." }, 502);
      }
      try {
        return json(parseReply(await response.json()));
      } catch {
        diagnostic("Groq returned an invalid or incomplete chat response.");
        return json({ error: "Sir Byte could not read the forge’s reply. Please try again." }, 502);
      }
    } catch {
      diagnostic("Groq connection failed or timed out.");
      return json({ error: "The forge did not answer in time. Please try again." }, 502);
    }
  };
}

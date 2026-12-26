import { BYTE_SYSTEM_PROMPT } from "./byteKnowledge.ts";
import {
  isByteLink,
  MAX_HISTORY,
  MAX_QUESTION_CHARS,
  MAX_REPLY_CHARS,
} from "../src/data/byteChat.ts";
import type { ByteLink, ByteReply, ChatTurn } from "../src/data/byteChat.ts";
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
    throw new InvalidRequest(413, "That scroll is too long, traveler.");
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
        throw new InvalidRequest(413, "That scroll is too long, traveler.");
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
      throw new InvalidRequest(400, "Keep each question to 700 characters, traveler.");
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

// Direct navigation requests still work if the model omits its optional footer.
function directLinks(question: string): ByteLink[] {
  const links: ByteLink[] = [];
  const q = question.toLowerCase().normalize("NFD").replace(/\p{Diacritic}/gu, "");
  if (/\b(resume|cv)\b/.test(q.replace(/resume\s*match/g, ""))) links.push("resume");
  if (/\b(email|e-mail|mail)\b/.test(q)) links.push("email");
  if (/\bcontact\b/.test(q)) links.push("contact");
  if (/\blinkedin\b/.test(q)) links.push("linkedin");
  const source = /\b(github|repo|repository|source code|source)\b/.test(q);
  const demo = /\b(demo|live|try|preview)\b/.test(q);
  if (/\bastrix\b/.test(q)) {
    if (source) links.push("astrix-source");
    if (demo) links.push("astrix-demo");
    if (source || demo) links.push("projects");
  } else if (/\bagentgate\b/.test(q)) {
    if (source) links.push("agentgate-source");
    if (source || demo) links.push("projects");
  } else if (/\bresume\s*match\b/.test(q)) {
    if (source) links.push("resumematch-source");
    if (demo) links.push("resumematch-demo");
    if (source || demo) links.push("projects");
  } else if (source) links.push("github");
  return [...new Set(links)].slice(0, 3);
}

// A small final-pass safety net for familiar archaic forms that can slip
// through the model's voice instructions. Keep knightly expressions and
// technical vocabulary intact; only modernize explicit English archaisms.
const modernTerms: Record<string, string> = {
  "thou art": "you are", "art thou": "are you", "thou wert": "you were",
  "wert thou": "were you", "thine eyes": "your eyes", "thine own": "your own",
  thou: "you", thee: "you", thy: "your", thine: "yours", thyself: "yourself",
  hast: "have", hath: "has", dost: "do", doth: "does", didst: "did",
  wilt: "will", shalt: "shall", shouldst: "should", shouldnst: "shouldn't",
  wouldst: "would", couldst: "could", canst: "can", mayest: "may",
  mightst: "might", knowest: "know", seekest: "seek", wishest: "wish",
  returnest: "return", needest: "need",
};
const archaicPattern = new RegExp("\\b(?:" + Object.keys(modernTerms).join("|") + ")\\b", "gi");

function modernizeKnightVoice(answer: string) {
  return answer.replace(archaicPattern, (term) => {
    const replacement = modernTerms[term.toLowerCase()];
    if (!replacement) return term;
    if (term === term.toUpperCase()) return replacement.toUpperCase();
    return /^[A-Z]/.test(term) ? replacement[0].toUpperCase() + replacement.slice(1) : replacement;
  });
}

function parseReply(payload: unknown, question: string): ByteReply {
  if (!object(payload) || !Array.isArray(payload.choices)) throw Error("Missing choices");
  const choice: unknown = payload.choices[0];
  if (!object(choice) || !object(choice.message) || typeof choice.message.content !== "string") {
    throw Error("Missing reply");
  }
  // Read only the final answer, never the model's separate reasoning field.
  let answer = choice.message.content.trim();
  // Plain text is valid on its own. A link footer is optional and never shown to visitors.
  const footer = answer.match(/\s*\[\[\s*links\s*:\s*([^\]\r\n]*)\]\]\s*$/i);
  let selected: unknown[] = [];
  if (footer) {
    selected = footer[1].split(",").map(id => id.trim().toLowerCase());
    answer = answer.slice(0, footer.index).trim();
  }
  // Tolerate legacy JSON-shaped completions, without requiring JSON output from Groq.
  if (answer.startsWith("{")) {
    try {
      const value: unknown = JSON.parse(answer);
      if (object(value) && typeof value.reply === "string" && value.reply.trim()) {
        answer = value.reply.trim();
        if (Array.isArray(value.links)) selected = [...selected, ...value.links];
      }
    } catch { /* ordinary plain text beginning with a brace is still plain text */ }
  }
  if (!answer) throw Error("Missing reply");
  const links = [...new Set([...directLinks(question), ...selected.filter(isByteLink)])].slice(0, 3);
  return { reply: modernizeKnightVoice(answer).slice(0, MAX_REPLY_CHARS), links };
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

/** Keep generation bounded, but do not enforce a provider-side output schema.
 * Groq can reject an otherwise normal chat response when JSON validation fails.
 * Plain text plus an optional allowlisted link footer avoids that failure mode. */
function generationSettings(model: string) {
  if (model === "openai/gpt-oss-20b" || model === "openai/gpt-oss-120b") {
    return { reasoning_effort: "low", max_completion_tokens: 1500 };
  }
  return {
    max_completion_tokens: 500,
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
      return json({ error: "One question at a time, traveler. Give these tiny circuits a moment." }, 429, {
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
        return json({ error: "The forge is busy right now. Please try again shortly." }, 429, {
          "Retry-After": "30",
        });
      }
      if (!response.ok) {
        diagnostic(`Groq HTTP ${response.status}. ${await providerHint(response)}`);
        // Do not expose upstream response bodies, credentials, prompts or provider details.
        return json({ error: "Sir Byte could not reach the forge. Please try again later." }, 502);
      }
      try {
        return json(parseReply(await response.json(), input.turns.at(-1)!.content));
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

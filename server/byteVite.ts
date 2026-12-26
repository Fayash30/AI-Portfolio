import type { IncomingMessage, ServerResponse } from "node:http";
import type { Plugin, Connect } from "vite";
import { BYTE_CHAT_PATH } from "../src/data/byteChat.ts";
import { createByteChatHandler } from "./byteChat.ts";

// Use the same endpoint in Vite dev and preview, without bundling server code
// into the client. Streaming input remains bounded by the shared handler.
export function byteVitePlugin(apiKey?: string, model?: string): Plugin {
  const handle = createByteChatHandler({ apiKey, model });
  async function respond(req: IncomingMessage, res: ServerResponse) {
    try {
      const headers = new Headers();
      for (const [name, value] of Object.entries(req.headers)) {
        if (Array.isArray(value)) value.forEach((entry) => headers.append(name, entry));
        else if (value !== undefined) headers.set(name, value);
      }
      const method = req.method || "GET";
      const controller = new AbortController();
      res.on("close", () => { if (!res.writableEnded) controller.abort(); });
      const url = new URL(req.url || BYTE_CHAT_PATH, `http://${req.headers.host || "localhost"}`);
      const request = new Request(url, {
        method,
        headers,
        signal: controller.signal,
        ...(method === "GET" || method === "HEAD" ? {} : { body: req as unknown as RequestInit["body"], duplex: "half" }),
      } as RequestInit);
      const response = await handle(request, req.socket.remoteAddress);
      if (res.destroyed) return;
      res.statusCode = response.status;
      response.headers.forEach((value, key) => res.setHeader(key, value));
      res.end(await response.text());
    } catch {
      if (res.destroyed) return;
      res.statusCode = 500;
      res.setHeader("Content-Type", "application/json");
      res.setHeader("Cache-Control", "no-store");
      res.end(JSON.stringify({ error: "Sir Byte could not answer. Please try again." }));
    }
  }

  const middleware: Connect.NextHandleFunction = (req, res, next) => {
    if (req.url?.split("?")[0] !== BYTE_CHAT_PATH) return next();
    void respond(req, res);
  };

  return {
    name: "sir-byte-server-only",
    configureServer(server) {
      server.middlewares.use(middleware);
    },
    configurePreviewServer(server) {
      server.middlewares.use(middleware);
    },
  };
}

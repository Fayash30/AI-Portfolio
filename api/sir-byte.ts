import { createByteChatHandler } from "../server/byteChat.ts";

const handle = createByteChatHandler({
  apiKey: process.env.GROQ_API_KEY,
  model: process.env.GROQ_MODEL,
});

export default {
  fetch(request: Request) {
    return handle(request, request.headers.get("x-vercel-forwarded-for") || "unknown");
  },
};

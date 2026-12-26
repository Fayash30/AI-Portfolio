import { createByteChatHandler } from "../../server/byteChat.ts";

const handle = createByteChatHandler({
  apiKey: process.env.GROQ_API_KEY,
  model: process.env.GROQ_MODEL,
});

export default (request: Request, context: { ip?: string }) => handle(request, context.ip);

export const config = { path: "/api/sir-byte" };

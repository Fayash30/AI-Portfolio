// Shared browser/server contract. This module never imports credentials.
export const BYTE_CHAT_PATH = "/api/sir-byte";
export const MAX_QUESTION_CHARS = 700;
export const MAX_REPLY_CHARS = 1600;
export const MAX_HISTORY = 10;

export const BYTE_LINKS = [
  "about", "projects", "experience", "skills", "contact", "resume",
  "github", "linkedin", "email", "astrix-source", "astrix-demo",
  "agentgate-source", "resumematch-source", "resumematch-demo",
] as const;

export type ByteLink = (typeof BYTE_LINKS)[number];
export type ChatTurn = {
  role: "user" | "assistant";
  content: string;
};
export type ByteReply = {
  reply: string;
  links: ByteLink[];
};

export function isByteLink(value: unknown): value is ByteLink {
  return typeof value === "string" && (BYTE_LINKS as readonly string[]).includes(value);
}

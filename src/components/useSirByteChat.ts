import { useEffect, useRef, useState } from "react";
import {
  BYTE_CHAT_PATH, isByteLink, MAX_HISTORY, MAX_QUESTION_CHARS, MAX_REPLY_CHARS,
} from "../data/byteChat";
import type { ByteLink, ByteReply, ChatTurn } from "../data/byteChat";
import { getActivePortfolioSection } from "./portfolioNavigation";

export type ChatMessage = ChatTurn & { id: number; links?: ByteLink[] };
export type ChatPhase = "idle" | "thinking" | "typing";

function parseReply(value: unknown): ByteReply {
  if (typeof value !== "object" || value === null || !("reply" in value) ||
      typeof value.reply !== "string" || !value.reply.trim()) {
    throw new Error("Sir Byte returned an unreadable message. Please try again.");
  }
  const links = "links" in value && Array.isArray(value.links)
    ? [...new Set(value.links.filter(isByteLink))].slice(0, 3)
    : [];
  return { reply: value.reply.trim().slice(0, MAX_REPLY_CHARS), links };
}

export default function useSirByteChat() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [phase, setPhase] = useState<ChatPhase>("idle");
  const [typingReply, setTypingReply] = useState<{ content: string; progress: number } | null>(null);
  const [error, setError] = useState("");
  const serial = useRef(0);
  const active = useRef<AbortController | null>(null);
  const revealTimer = useRef<number | undefined>(undefined);
  const timeoutTimer = useRef<number | undefined>(undefined);

  function clearTimers() {
    if (revealTimer.current !== undefined) window.clearInterval(revealTimer.current);
    if (timeoutTimer.current !== undefined) window.clearTimeout(timeoutTimer.current);
    revealTimer.current = undefined;
    timeoutTimer.current = undefined;
  }

  function cancelRequest() {
    const controller = active.current;
    active.current = null;
    controller?.abort();
    clearTimers();
  }

  useEffect(() => {
    return () => {
      active.current?.abort();
      if (revealTimer.current !== undefined) window.clearInterval(revealTimer.current);
      if (timeoutTimer.current !== undefined) window.clearTimeout(timeoutTimer.current);
    };
  }, []);

  async function answer(history: ChatMessage[]) {
    if (active.current) return;
    const controller = new AbortController();
    active.current = controller;
    setError("");
    setTypingReply(null);
    setPhase("thinking");
    timeoutTimer.current = window.setTimeout(() => controller.abort(), 32_000);
    const turns = history.slice(-MAX_HISTORY).map(({ role, content }) => ({ role, content }));
    if (turns[0]?.role === "assistant") turns.shift();

    try {
      const response = await fetch(BYTE_CHAT_PATH, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: controller.signal,
        body: JSON.stringify({ messages: turns, section: getActivePortfolioSection() }),
      });
      const payload: unknown = await response.json().catch(() => null);
      if (active.current !== controller) return;
      if (!response.ok) {
        const detail = typeof payload === "object" && payload !== null &&
          "error" in payload && typeof payload.error === "string"
          ? payload.error.slice(0, 300)
          : "Sir Byte is temporarily unavailable. Please try again.";
        throw new Error(detail);
      }

      const result = parseReply(payload);
      clearTimers();

      const finish = () => {
        if (active.current !== controller) return;
        clearTimers();
        active.current = null;
        const message: ChatMessage = {
          id: ++serial.current, role: "assistant", content: result.reply, links: result.links,
        };
        setMessages((previous) => [...previous, message]);
        setTypingReply(null);
        setPhase("idle");
      };

      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        finish();
        return;
      }

      // Reveal the completed reply locally, using the same parsed formatting
      // as the final message; no literal markup delimiters flash on screen.
      setTypingReply({ content: result.reply, progress: 0 });
      setPhase("typing");
      const start = performance.now();
      const duration = Math.min(1600, Math.max(450, Array.from(result.reply).length * 5));
      revealTimer.current = window.setInterval(() => {
        if (active.current !== controller) return;
        const progress = Math.min(1, (performance.now() - start) / duration);
        if (progress >= 1) finish();
        else setTypingReply({ content: result.reply, progress });
      }, 35);
    } catch (cause) {
      if (active.current !== controller) return;
      clearTimers();
      active.current = null;
      setTypingReply(null);
      setPhase("idle");
      setError(controller.signal.aborted
        ? "The forge was taking too long. Please try again."
        : cause instanceof Error ? cause.message : "Sir Byte could not answer. Please try again.");
    }
  }

  function send(question: string) {
    const content = question.trim();
    if (!content || content.length > MAX_QUESTION_CHARS || active.current) return false;
    const next: ChatMessage[] = [...messages, { id: ++serial.current, role: "user", content }];
    setMessages(next);
    void answer(next);
    return true;
  }

  function retry() {
    if (!active.current && messages.at(-1)?.role === "user") void answer(messages);
  }

  function stop() {
    if (!active.current) return;
    cancelRequest();
    setTypingReply(null);
    setPhase("idle");
    setError("Reply stopped. You can try again.");
  }

  function clear() {
    cancelRequest();
    setMessages([]);
    setTypingReply(null);
    setError("");
    setPhase("idle");
  }

  return { messages, phase, typingReply, error, send, retry, stop, clear };
}

import { useEffect, useRef, useState } from "react";
import type { FormEvent } from "react";
import { FaArrowRight, FaArrowUpRightFromSquare, FaPaperPlane, FaRotateLeft, FaStop, FaXmark } from "react-icons/fa6";
import SirByte from "./SirByte";
import ByteReplyContent from "./ByteReplyContent";
import SirByteDock from "./SirByteDock";
import useSirByteChat from "./useSirByteChat";
import type { ChatMessage } from "./useSirByteChat";
import type { SirByteState } from "./sirByteStates";
import { byteLinkTargets } from "../data/byteLinks";
import { MAX_QUESTION_CHARS } from "../data/byteChat";
import "./SirByteAssistant.css";

const STARTERS = [
  "Who is Mohamed Fayash?",
  "Tell me about Astrix.",
  "How does AgentGate work?",
  "What is his AI experience?",
  "May I see his resume?",
];

const GREETING = "Hail, traveler! I’m Sir Byte, Fayash’s AI portfolio guide. Ask me about his projects, skills, or experience!";

function Message({ message, onNavigate }: { message: ChatMessage; onNavigate: () => void }) {
  return (
    <div className={`byte-message byte-message--${message.role}`}>
      <span className="byte-message-author">{message.role === "assistant" ? "Sir Byte" : "You"}</span>
      {message.role === "assistant" ? <ByteReplyContent content={message.content} /> : <p>{message.content}</p>}
      {!!message.links?.length && (
        <div className="byte-message-links">
          {message.links.map((id) => {
            const link = byteLinkTargets[id];
            return (
              <a
                key={id}
                href={link.href}
                target={link.external ? "_blank" : undefined}
                rel={link.external ? "noopener noreferrer" : undefined}
                onClick={link.href.startsWith("#") ? onNavigate : undefined}
              >
                {link.label}
                {link.external ? <FaArrowUpRightFromSquare aria-hidden="true" /> : <FaArrowRight aria-hidden="true" />}
              </a>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default function SirByteAssistant({ size = 115 }: { size?: number }) {
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState("");
  const [greeting, setGreeting] = useState(false);
  const chat = useSirByteChat();
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const panelRef = useRef<HTMLElement>(null);
  const messageList = useRef<HTMLDivElement>(null);
  const shouldScroll = useRef(true);
  const wasOpened = useRef(false);

  const busy = chat.phase !== "idle";
  const activity: SirByteState | undefined =
    chat.phase === "thinking" ? "thinking" : chat.phase === "typing" ? "typing" : undefined;
  const portrait = activity ?? (greeting ? "wave" : chat.error ? "thinking" : "idle");

  function openChat() {
    shouldScroll.current = true;
    setGreeting(chat.messages.length === 0);
    setOpen(true);
  }

  function closeChat() {
    setOpen(false);
    setGreeting(false);
  }

  useEffect(() => {
    if (open) {
      wasOpened.current = true;
      const frame = requestAnimationFrame(() => {
        // Let a mobile visitor choose a quick question before opening the keyboard.
        if (window.matchMedia("(pointer: coarse)").matches) panelRef.current?.focus();
        else inputRef.current?.focus();
      });
      return () => cancelAnimationFrame(frame);
    }
    if (wasOpened.current) {
      const frame = requestAnimationFrame(() => {
        document.querySelector<HTMLButtonElement>(".sir-byte-dock .sir-byte-trigger")?.focus({ preventScroll: true });
      });
      return () => cancelAnimationFrame(frame);
    }
  }, [open]);

  useEffect(() => {
    if (!open || !greeting) return;
    const timer = window.setTimeout(() => setGreeting(false), 1800);
    return () => window.clearTimeout(timer);
  }, [open, greeting]);

  useEffect(() => {
    if (!open || !shouldScroll.current) return;
    const list = messageList.current;
    if (list) list.scrollTop = list.scrollHeight;
  }, [open, chat.messages, chat.typingReply, chat.phase, chat.error]);

  function send(message: string) {
    shouldScroll.current = true;
    if (chat.send(message)) {
      setDraft("");
      setGreeting(false);
    }
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    send(draft);
  }

  function resetConversation() {
    chat.clear();
    setDraft("");
    setGreeting(true);
    shouldScroll.current = true;
    inputRef.current?.focus();
  }

  const status = chat.phase === "thinking" ? "Consulting the archives…" :
    chat.phase === "typing" ? "Penning a reply…" : "AI portfolio guide";

  return (
    <>
      <SirByteDock
        size={size}
        chatOpen={open}
        playful={!open && !busy}
        activity={activity}
        showBubble={!open}
        onActivate={openChat}
      />

      {open && (
        <section
          className="byte-chat"
          id="sir-byte-chat"
          ref={panelRef}
          role="dialog"
          aria-modal="false"
          aria-labelledby="byte-chat-title"
          tabIndex={-1}
          onKeyDown={(event) => { if (event.key === "Escape") { event.stopPropagation(); closeChat(); } }}
        >
          <header className="byte-chat-header">
            <div className="byte-chat-avatar" aria-hidden="true">
              <SirByte state={portrait} size={74} />
            </div>
            <div className="byte-chat-title">
              <h2 id="byte-chat-title">Sir Byte</h2>
              <span role="status" className="byte-chat-status">
                <i data-busy={busy ? "true" : "false"} aria-hidden="true" />{status}
              </span>
            </div>
            <div className="byte-chat-tools">
              <button type="button" onClick={resetConversation} aria-label="Start a new conversation" title="New conversation">
                <FaRotateLeft aria-hidden="true" />
              </button>
              <button type="button" onClick={closeChat} aria-label="Close Sir Byte chat" title="Close">
                <FaXmark aria-hidden="true" />
              </button>
            </div>
          </header>

          <div
            className="byte-chat-log"
            ref={messageList}
            role="log"
            aria-label="Conversation with Sir Byte"
            aria-live="polite"
            aria-relevant="additions"
            onScroll={(event) => {
              const list = event.currentTarget;
              shouldScroll.current = list.scrollHeight - list.clientHeight - list.scrollTop < 72;
            }}
          >
            <div className="byte-message byte-message--assistant byte-welcome">
              <span className="byte-message-author">Sir Byte</span>
              <p>{GREETING}</p>
            </div>
            {chat.messages.length === 0 && (
              <div className="byte-starters" aria-label="Suggested questions">
                {STARTERS.map((question) => (
                  <button key={question} type="button" onClick={() => send(question)} disabled={busy}>
                    {question}<FaArrowRight aria-hidden="true" />
                  </button>
                ))}
              </div>
            )}
            {chat.messages.map((message) => (
              <Message key={message.id} message={message} onNavigate={closeChat} />
            ))}
            {chat.phase === "thinking" && (
              <div className="byte-message byte-message--assistant byte-thinking" aria-hidden="true">
                <span className="byte-message-author">Sir Byte</span><span className="byte-typing-dots"><i /><i /><i /></span>
              </div>
            )}
            {chat.phase === "typing" && chat.typingReply && (
              <div className="byte-message byte-message--assistant" aria-hidden="true">
                <span className="byte-message-author">Sir Byte</span>
                <ByteReplyContent content={chat.typingReply.content} progress={chat.typingReply.progress} />
              </div>
            )}
            {chat.error && (
              <div className="byte-chat-error" role="alert">
                <p>{chat.error}</p>
                <button type="button" onClick={() => { shouldScroll.current = true; chat.retry(); }}>Try again</button>
              </div>
            )}
          </div>
          <form className="byte-chat-composer" onSubmit={submit}>
            <div className="byte-chat-input">
              <textarea
                ref={inputRef}
                rows={1}
                maxLength={MAX_QUESTION_CHARS}
                value={draft}
                onChange={(event) => setDraft(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) {
                    event.preventDefault();
                    if (!busy) send(draft);
                  }
                }}
                placeholder="Ask me about Fayash…"
                aria-label="Your question for Sir Byte"
              />
              {busy ? (
                <button className="byte-send" type="button" onClick={chat.stop} aria-label="Stop reply" title="Stop reply">
                  <FaStop aria-hidden="true" />
                </button>
              ) : (
                <button className="byte-send" type="submit" disabled={!draft.trim()} aria-label="Send message" title="Send message">
                  <FaPaperPlane aria-hidden="true" />
                </button>
              )}
            </div>
            <div className="byte-chat-footer">
              <span>AI via Groq · avoid private info</span>
              <span>{draft.length}/{MAX_QUESTION_CHARS}</span>
            </div>
          </form>
        </section>
      )}
    </>
  );
}

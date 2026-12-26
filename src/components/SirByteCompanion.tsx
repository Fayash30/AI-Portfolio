import { useEffect, useState } from "react";
import { FaRegCommentDots } from "react-icons/fa6";

import SirByte from "./SirByte";
import type { SirByteState } from "./sirByteStates";

import "./SirByteCompanion.css";

interface CompanionProps {
  size?: number;
  activity?: SirByteState;
  ambientPose?: SirByteState;
  ambientMessage?: string;
  sleepAfterMs?: number;
  onActivate?: () => void;
  showBubble?: boolean;
  chatOpen?: boolean;
}

const GREETINGS = [
  "Hail, traveler! Ask me about Fayash’s work.",
  "Ah, a visitor! Chat with me before I rust.",
  "Well met! Curious about Fayash? Just ask.",
  "Another human? Splendid! Ask me about the engineer.",
];

const MESSAGES: Partial<Record<SirByteState, string>> = {
  thinking: "Hmm... allow me to consult the archives.",
  typing: "Patience, traveler. I have tiny hands.",
  reading: "Behold! A most curious invention.",
  celebrating: "HUZZAH!",
  pointing: "Behold! Take a look at this!",
};

export default function SirByteCompanion({
  size = 120,
  activity,
  ambientPose,
  ambientMessage,
  sleepAfterMs = 20000,
  onActivate,
  showBubble = true,
  chatOpen = false,
}: CompanionProps) {
  const [pose, setPose] = useState<SirByteState>("wave");
  const [greetingIndex, setGreetingIndex] = useState(0);

  const currentState = activity ?? ambientPose ?? pose;

  useEffect(() => {
    // External AI activity takes priority.
    if (activity !== undefined) return;

    if (pose === "wave") {
      const timer = setTimeout(() => {
        setPose("idle");
      }, 1800);

      return () => clearTimeout(timer);
    }

    if (pose === "idle") {
      const timer = setTimeout(() => {
        setPose("sleeping");
      }, sleepAfterMs);

      return () => clearTimeout(timer);
    }
  }, [pose, activity, sleepAfterMs]);

  function greet() {
    if (activity !== undefined) return;

    setPose("wave");
  }

  function handleClick() {
    if (activity === undefined) {
      setGreetingIndex(
        (previous) => (previous + 1) % GREETINGS.length
      );

      setPose("wave");
    }

    onActivate?.();
  }

  const isAmbient = activity === undefined && ambientPose !== undefined;
  const message = isAmbient
    ? ambientMessage
    : currentState === "wave"
      ? GREETINGS[greetingIndex]
      : MESSAGES[currentState];

  return (
    <div className="sir-byte-companion">
      {showBubble && message && (
        <div className="sir-byte-bubble" role={isAmbient ? undefined : "status"} aria-hidden={isAmbient || undefined}>
          {message}
        </div>
      )}

      <button
        type="button"
        className="sir-byte-trigger"
        onPointerEnter={greet}
        onFocus={greet}
        onClick={handleClick}
        aria-label="Chat with Sir Byte about Fayash"
        aria-haspopup="dialog"
        aria-expanded={chatOpen}
        aria-controls={chatOpen ? "sir-byte-chat" : undefined}
      >
        <SirByte state={currentState} size={size} />
        <span className="sir-byte-invite" aria-hidden="true">
          <FaRegCommentDots />
          <span className="sir-byte-invite-copy">
            <strong>Chat with Sir Byte</strong>
            <small>Ask about Fayash</small>
          </span>
        </span>
      </button>
    </div>
  );
}

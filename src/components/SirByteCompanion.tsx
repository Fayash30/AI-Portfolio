import { useEffect, useState } from "react";

import SirByte from "./SirByte";
import type { SirByteState } from "./sirByteStates";

import "./SirByteCompanion.css";

interface CompanionProps {
  size?: number;
  activity?: SirByteState;
  sleepAfterMs?: number;
  onActivate?: () => void;
  showBubble?: boolean;
}

const GREETINGS = [
  "Hail, traveller! How may I assist thee?",
  "Ah, a visitor! I was beginning to rust.",
  "Well met! Thou hast awakened me.",
  "Another human? Splendid. What dost thou seek?",
];

const MESSAGES: Partial<Record<SirByteState, string>> = {
  thinking: "Hmm... allow me to consult the archives.",
  typing: "Patience, traveller. I have but tiny hands.",
  reading: "Behold! A most curious invention.",
  celebrating: "HUZZAH!",
  pointing: "Cast thine eyes upon this!",
};

export default function SirByteCompanion({
  size = 120,
  activity,
  sleepAfterMs = 20000,
  onActivate,
  showBubble = true,
}: CompanionProps) {
  const [pose, setPose] = useState<SirByteState>("wave");
  const [greetingIndex, setGreetingIndex] = useState(0);

  const currentState = activity ?? pose;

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

  const message =
    currentState === "wave"
      ? GREETINGS[greetingIndex]
      : MESSAGES[currentState];

  return (
    <div className="sir-byte-companion">
      {showBubble && message && (
        <div className="sir-byte-bubble" role="status">
          {message}
        </div>
      )}

      <button
        type="button"
        className="sir-byte-trigger"
        onPointerEnter={greet}
        onFocus={greet}
        onClick={handleClick}
        aria-label="Interact with Sir Byte"
      >
        <SirByte state={currentState} size={size} />
      </button>
    </div>
  );
}
import atlas from "../assets/sir-byte-atlas.png";
import blinkAtlas from "../assets/sir-byte-blink.png";
import motionAtlas from "../assets/sir-byte-motion.png";
import patrolAtlas from "../assets/sir-byte-patrol.webp";
import { useEffect } from "react";
import type { SirByteState } from "./sirByteStates";
import "./SirByte.css";

interface SirByteProps {
  state?: SirByteState;
  size?: number;
}

const positions: Record<SirByteState, string> = {
  idle: "0% 0%",
  wave: "0% 0%",
  typing: "0% 100%",
  thinking: "100% 0%",
  pointing: "0% 100%",
  reading: "33.333% 100%",
  celebrating: "66.667% 100%",
  sleeping: "100% 100%",
  "running-left": "0% 0%",
  "running-right": "0% 0%",
  searching: "0% 100%",
};

export default function SirByte({
  state = "idle",
  size = 280,
}: SirByteProps) {
  const isIdle = state === "idle";
  const isMotion = state === "wave" || state === "typing";
  const isPatrol = state === "running-left" || state === "running-right" || state === "searching";

  const sprite = isIdle
    ? blinkAtlas
    : isMotion
      ? motionAtlas
      : isPatrol
        ? patrolAtlas
        : atlas;

  useEffect(() => {
    for (const src of [atlas, blinkAtlas, motionAtlas, patrolAtlas]) {
      const image = new Image();
      image.src = src;
    }
  }, []);

  return (
    <div
      className={`sir-byte sir-byte--${state}`}
      role="img"
      aria-label={`Sir Byte ${state}`}
      style={{
        width: size,
        backgroundImage: `url("${sprite}")`,
        backgroundSize: isIdle
          ? "200% 200%"
          : "400% 200%",
        backgroundPosition: positions[state],
      }}
    />
  );
}

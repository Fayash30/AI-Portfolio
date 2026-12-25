export const STATES = [
  "idle",
  "wave",
  "typing",
  "thinking",
  "pointing",
  "reading",
  "celebrating",
  "sleeping",
] as const;

export type SirByteState = (typeof STATES)[number];
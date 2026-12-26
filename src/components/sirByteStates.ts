export const STATES = [
  "idle",
  "wave",
  "typing",
  "thinking",
  "pointing",
  "reading",
  "celebrating",
  "sleeping",
  "running-left",
  "running-right",
  "searching",
] as const;

export type SirByteState = (typeof STATES)[number];

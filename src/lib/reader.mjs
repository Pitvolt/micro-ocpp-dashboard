import { actionFor } from "./charger.mjs";

// Whole-byte hex once separators are stripped; the server accepts 8 to 20 digits.
export const DEFAULT_CARD_TAGS = { 1: "D7A4-1180", 2: "B3C5-2290" };
export const FALLBACK_CARD_TAG = DEFAULT_CARD_TAGS[1];

export function defaultTagFor(connectorId) {
  return DEFAULT_CARD_TAGS[connectorId] ?? FALLBACK_CARD_TAG;
}

// Each bay's reader depends only on its own connector, tag and busy flag.
export function readerState(c, tag, { online, busy }) {
  const waiting = actionFor(c) === "authorize";
  return {
    waiting,
    disabled: !waiting || !online || !!busy || !tag.trim(),
  };
}

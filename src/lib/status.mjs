export const STATUS_LABEL = {
  Available: ["AVAILABLE", "green"],
  Preparing: ["CAR CONNECTED", "ice"],
  Charging: ["CHARGING", "gold"],
  SuspendedEV: ["PAUSED BY CAR", "amber"],
  SuspendedEVSE: ["PAUSED BY CHARGER", "amber"],
  Finishing: ["SESSION ENDING", "ice"],
  Reserved: ["RESERVED", "amber"],
  Unavailable: ["UNAVAILABLE", "text"],
  Faulted: ["FAULT", "red"],
};

// tone key → StatusPill palette name (ds.js StatusPill TONES)
export const PILL_TONE = { text: "OFFLINE", green: "ONLINE", amber: "PENDING", red: "ERROR", ice: "INFO", gold: "APPROVED" };

export function statusLabel(status) {
  if (!status) return ["UNKNOWN", "text"];
  return STATUS_LABEL[status] || [String(status).toUpperCase(), "text"];
}

export function isActiveStatus(status) {
  return status === "Charging";
}

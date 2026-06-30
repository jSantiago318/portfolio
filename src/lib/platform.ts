function detectMac(): boolean {
  if (typeof navigator === "undefined") return false;
  const p = (navigator.platform || navigator.userAgent || "").toLowerCase();
  return /mac|iphone|ipad|ipod/.test(p);
}

export const isMac = detectMac();
/** Shown in keyboard hints — ⌘K on Apple, Ctrl K elsewhere. */
export const cmdKey = isMac ? "⌘K" : "Ctrl K";

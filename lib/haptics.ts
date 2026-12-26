/** Short tap pulse — no-op when Vibration API is unavailable (e.g. iOS Safari). */
const TAP_VIBRATION_PATTERN = [15, 30, 15] as const;

export function hapticTap(): void {
  if (typeof navigator === "undefined" || typeof navigator.vibrate !== "function") {
    return;
  }
  try {
    navigator.vibrate([...TAP_VIBRATION_PATTERN]);
  } catch {
    // Permission or platform restrictions — ignore.
  }
}
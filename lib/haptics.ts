/** Short tap pulse — no-op when Vibration API is unavailable (e.g. iOS Safari). */
const TAP_VIBRATION_PATTERN = [15, 30, 15] as const;

/** Longer celebratory pattern for successful checkout. */
const CHECKOUT_SUCCESS_VIBRATION_PATTERN = [20, 40, 20, 40, 60] as const;

function canVibrate(): boolean {
  return typeof navigator !== "undefined" && typeof navigator.vibrate === "function";
}

function prefersReducedMotion(): boolean {
  if (typeof window === "undefined") return true;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export function hapticTap(): void {
  if (!canVibrate() || prefersReducedMotion()) {
    return;
  }
  try {
    navigator.vibrate([...TAP_VIBRATION_PATTERN]);
  } catch {
    // Permission or platform restrictions — ignore.
  }
}

export function hapticCheckoutSuccess(): void {
  if (!canVibrate() || prefersReducedMotion()) {
    return;
  }
  try {
    navigator.vibrate([...CHECKOUT_SUCCESS_VIBRATION_PATTERN]);
  } catch {
    // ignore
  }
}

/** Short two-tone success beep via Web Audio (user gesture required before play). */
export function playCheckoutSuccessSound(): void {
  if (typeof window === "undefined" || prefersReducedMotion()) {
    return;
  }
  try {
    const Ctx = window.AudioContext ?? (window as typeof window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctx) return;
    const ctx = new Ctx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.connect(gain);
    gain.connect(ctx.destination);
    const t0 = ctx.currentTime;
    osc.frequency.setValueAtTime(523.25, t0);
    osc.frequency.setValueAtTime(659.25, t0 + 0.1);
    gain.gain.setValueAtTime(0.12, t0);
    gain.gain.exponentialRampToValueAtTime(0.001, t0 + 0.4);
    osc.start(t0);
    osc.stop(t0 + 0.4);
    void ctx.close();
  } catch {
    // Autoplay policy or missing API — ignore.
  }
}

const INTERACTIVE_SELECTOR = "button, a[href], summary, [role='button']";

export function isHapticClickTarget(target: EventTarget | null): boolean {
  if (!(target instanceof Element)) return false;
  const interactive = target.closest(INTERACTIVE_SELECTOR);
  if (!interactive || !(interactive instanceof HTMLElement)) return false;
  if (interactive.closest("[data-no-haptic]")) return false;
  if ("disabled" in interactive && Boolean((interactive as HTMLButtonElement).disabled)) return false;
  return true;
}

export function attachGlobalClickHaptics(): () => void {
  const onClick = (event: MouseEvent) => {
    if (prefersReducedMotion()) return;
    if (!isHapticClickTarget(event.target)) return;
    hapticTap();
  };
  document.addEventListener("click", onClick, { capture: true });
  return () => document.removeEventListener("click", onClick, { capture: true });
}
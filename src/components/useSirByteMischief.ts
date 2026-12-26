import { useEffect, useState } from "react";
import type { RefObject } from "react";
import gsap from "gsap";
import type { SirByteState } from "./sirByteStates";

type Mischief = {
  kind: "patrol" | "hop" | "salute";
  pose?: SirByteState;
  message?: string;
  moving?: boolean;
};

const QUIET_TIME = 10_000;
const COOLDOWN = 27_000;
const COOLDOWN_JITTER = 12_000;

/**
 * Autonomous visual behavior only. The actual AI activity and user activation
 * remain independent of the idle performance.
 */
export default function useSirByteMischief(
  dockRef: RefObject<HTMLElement | null>,
  actorRef: RefObject<HTMLDivElement | null>,
  enabled: boolean,
) {
  const [mischief, setMischief] = useState<Mischief | null>(null);

  useEffect(() => {
    if (!dockRef.current || !actorRef.current) return;
    const dock: HTMLElement = dockRef.current;
    const actor: HTMLDivElement = actorRef.current;

    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let timer: number | undefined;
    let sequence: gsap.core.Timeline | null = null;
    let hovering = dock.matches(":hover");
    let focused = dock.contains(document.activeElement);
    let nextEligible = 0;
    let turn = 0;
    let atHome = true;
    let kind: Mischief["kind"] | null = null;

    function clearTimer() {
      if (timer !== undefined) window.clearTimeout(timer);
      timer = undefined;
    }

    function killSequence() {
      sequence?.kill();
      sequence = null;
    }

    function canPlay() {
      return enabled && !motion.matches && !document.hidden &&
        !hovering && !focused && !document.querySelector("dialog[open]");
    }

    function schedule(delay = QUIET_TIME) {
      clearTimer();
      if (!enabled || motion.matches || document.hidden || hovering || focused) return;
      timer = window.setTimeout(
        launch,
        Math.max(delay, nextEligible - Date.now()),
      );
    }

    function resetHome() {
      killSequence();
      gsap.set(actor, { x: 0, y: 0 });
      atHome = true;
      kind = null;
      setMischief(null);
    }

    function complete() {
      sequence = null;
      gsap.set(actor, { x: 0, y: 0 });
      atHome = true;
      kind = null;
      setMischief(null);
      schedule();
    }

    function playPose(pose: SirByteState, moving = false, message?: string) {
      if (kind) setMischief({ kind, pose, moving, message });
    }

    function patrol() {
      const nav = document.querySelector<HTMLElement>(".navigation-dock");
      if (!nav || window.innerWidth <= 900 || window.innerHeight < 500) return false;

      const bar = nav.getBoundingClientRect();
      const home = actor.getBoundingClientRect();
      if (home.width <= 0 || bar.width < home.width * 2 + 40) return false;

      // Perch just above the dock; the navigation remains fully clickable.
      const center = home.left + home.width / 2;
      const right = bar.right - home.width / 2 - center;
      const left = bar.left + home.width / 2 - center;
      const roof = Math.min(0, bar.top - home.bottom - 5);
      if (Math.abs(right - left) < 100) return false;

      kind = "patrol";
      atHome = false;
      playPose("idle", true);

      sequence = gsap.timeline({ onComplete: complete });
      sequence
        .to(actor, { x: right, y: roof, duration: 0.65, ease: "power2.inOut" })
        .to(actor, { x: left, duration: 1.45, ease: "none" })
        .call(() => playPose("wave"))
        .to({}, { duration: 0.8 })
        .call(() => playPose("idle", true))
        .to(actor, { x: right, duration: 1.35, ease: "none" })
        .to(actor, { x: 0, y: 0, duration: 0.65, ease: "power2.inOut" })
        .call(() => {
          atHome = true;
          playPose("pointing", false, "Patrol complete. No bugs in sight. Suspicious.");
        })
        .to({}, { duration: 2.5 });

      return true;
    }

    function hop() {
      kind = "hop";
      atHome = false;
      playPose("idle", true);
      sequence = gsap.timeline({ onComplete: complete });
      sequence
        .to(actor, { y: -30, duration: 0.23, ease: "power2.out" })
        .to(actor, { y: 0, duration: 0.23, ease: "power2.in" })
        .to(actor, { y: -17, duration: 0.18, ease: "power2.out" })
        .to(actor, { y: 0, duration: 0.18, ease: "power2.in" })
        .call(() => {
          atHome = true;
          playPose("wave", false, "A brief stretch of the pixels. Carry on.");
        })
        .to({}, { duration: 2.3 });
    }

    function salute() {
      kind = "salute";
      playPose("wave", false, "Verily, I am not a mere ornament.");
      sequence = gsap.timeline({ onComplete: complete });
      sequence.to({}, { duration: 2.4 });
    }

    function launch() {
      timer = undefined;
      if (!canPlay()) {
        schedule();
        return;
      }

      nextEligible = Date.now() + COOLDOWN + Math.random() * COOLDOWN_JITTER;
      const act = turn++ % 3;
      if (act === 0 && patrol()) return;
      if (act === 2 || (act === 1 && window.innerWidth <= 900)) salute();
      else hop();
    }

    // Hold the character where it is if someone reaches for it. Never make
    // a pointer/keyboard target run away before the user can activate it.
    function hold() {
      clearTimer();
      killSequence();
      setMischief(kind === "patrol" && !atHome ? { kind: "patrol" } : null);
    }

    function release() {
      if (hovering || focused) return;
      if (!atHome) {
        killSequence();
        sequence = gsap.timeline({ onComplete: complete });
        sequence.to(actor, { x: 0, y: 0, duration: 0.4, ease: "power2.out" });
      } else {
        resetHome();
        schedule();
      }
    }

    function onEnter() {
      hovering = true;
      hold();
    }

    function onLeave() {
      hovering = false;
      release();
    }

    function onFocusIn() {
      focused = true;
      hold();
    }

    function onFocusOut(event: FocusEvent) {
      if (event.relatedTarget instanceof Node && dock.contains(event.relatedTarget)) return;
      focused = false;
      release();
    }

    function interrupt(event: Event) {
      if (event.target instanceof Node && dock.contains(event.target)) return;
      // A focused/hovered pet stays put; a regular page interaction cancels
      // autonomous movement and re-arms the quiet-period timer.
      if (hovering || focused) return;
      if (sequence || kind || !atHome) resetHome();
      schedule();
    }

    function resetForEnvironment() {
      resetHome();
      hovering = dock.matches(":hover");
      focused = dock.contains(document.activeElement);
      schedule();
    }

    resetHome();
    if (!enabled) return;

    dock.addEventListener("pointerenter", onEnter);
    dock.addEventListener("pointerleave", onLeave);
    dock.addEventListener("focusin", onFocusIn);
    dock.addEventListener("focusout", onFocusOut);
    window.addEventListener("scroll", interrupt, { passive: true });
    window.addEventListener("pointerdown", interrupt, { passive: true });
    window.addEventListener("keydown", interrupt);
    window.addEventListener("resize", resetForEnvironment);
    document.addEventListener("visibilitychange", resetForEnvironment);
    motion.addEventListener("change", resetForEnvironment);
    schedule();

    return () => {
      clearTimer();
      killSequence();
      gsap.set(actor, { x: 0, y: 0 });
      dock.removeEventListener("pointerenter", onEnter);
      dock.removeEventListener("pointerleave", onLeave);
      dock.removeEventListener("focusin", onFocusIn);
      dock.removeEventListener("focusout", onFocusOut);
      window.removeEventListener("scroll", interrupt);
      window.removeEventListener("pointerdown", interrupt);
      window.removeEventListener("keydown", interrupt);
      window.removeEventListener("resize", resetForEnvironment);
      document.removeEventListener("visibilitychange", resetForEnvironment);
      motion.removeEventListener("change", resetForEnvironment);
    };
  }, [dockRef, actorRef, enabled]);

  return enabled ? mischief : null;
}

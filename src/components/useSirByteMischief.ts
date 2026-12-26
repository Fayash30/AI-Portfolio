import { useEffect, useState } from "react";
import type { RefObject } from "react";
import gsap from "gsap";
import type { SirByteState } from "./sirByteStates";
import { getActivePortfolioSection } from "./portfolioNavigation";
import type { PortfolioSectionId } from "./portfolioNavigation";

type Mischief = {
  kind: "patrol" | "salute" | "observing" | "context" | "wake";
  pose?: SirByteState;
  message?: string;
  moving?: boolean;
  section?: PortfolioSectionId;
};

type Reaction = { pose: SirByteState; message: string };
type PendingReaction =
  | { kind: "context"; section: PortfolioSectionId }
  | { kind: "wake" };

const SECTION_REACTIONS: Record<PortfolioSectionId, Reaction> = {
  home: { pose: "wave", message: "Back at the forge, are we? Well met!" },
  about: { pose: "reading", message: "Behold the engineer behind the forge. A curious fellow." },
  projects: { pose: "pointing", message: "Cast thine eyes upon his inventions! I checked for bugs. Mostly." },
  experience: { pose: "reading", message: "The chronicles of his adventures in AI. A fine read, indeed." },
  skills: { pose: "typing", message: "An arsenal of tools! Python, not a serpent. Trust me." },
  contact: { pose: "wave", message: "Make thy acquaintance! A message costs thee no gold." },
};

const QUIET_TIME = 10_000;
const COOLDOWN = 27_000;
const COOLDOWN_JITTER = 12_000;
const SECTION_SETTLE = 650;
const SPEECH_GAP = 5_000;
const SECTION_SPEECH_GAP = 30_000;
const AWAY_TIME = 60_000;
const PATROL_SPEED = 170;
const SEARCH_DURATION = 3.6;

/**
 * Ambient portfolio companion, independent of AI activity. Scroll activity
 * wakes him, a settled section chooses a pose, and quiet time allows patrols.
 * Speech is throttled separately so rapid browsing never becomes chatter.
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

    let idleTimer: number | undefined;
    let settleTimer: number | undefined;
    let sequence: gsap.core.Timeline | null = null;
    let hovering = dock.matches(":hover");
    let focused = dock.contains(document.activeElement);
    let nextEligible = 0;
    let turn = 0;
    let atHome = true;
    let returning = false;
    let kind: Mischief["kind"] | null = null;
    let stableSection = getActivePortfolioSection();
    let lastInteraction = Date.now();
    let wantsWake = false;
    let pending: PendingReaction | null = null;
    let lastSpoke = -Infinity;
    const lastSectionSpeech = new Map<PortfolioSectionId, number>();

    function clearIdle() {
      if (idleTimer !== undefined) window.clearTimeout(idleTimer);
      idleTimer = undefined;
    }

    function clearSettle() {
      if (settleTimer !== undefined) window.clearTimeout(settleTimer);
      settleTimer = undefined;
    }

    function killSequence() {
      sequence?.kill();
      sequence = null;
      returning = false;
    }

    function canPlay() {
      return enabled && !motion.matches && !document.hidden &&
        !hovering && !focused && !document.querySelector("dialog[open]");
    }

    function scheduleIdle() {
      clearIdle();
      if (!canPlay() || sequence || settleTimer !== undefined) return;
      idleTimer = window.setTimeout(launch, Math.max(QUIET_TIME, nextEligible - Date.now()));
    }

    function resetHome() {
      killSequence();
      gsap.set(actor, { x: 0, y: 0 });
      atHome = true;
      kind = null;
      setMischief(null);
    }

    function observe() {
      if (kind === "observing") return;
      kind = "observing";
      // Existing idle blinking sprite, without an unsolicited bubble.
      setMischief({ kind, pose: "idle" });
    }

    function playPose(pose: SirByteState, moving = false, message?: string, section?: PortfolioSectionId) {
      if (kind) setMischief({ kind, pose, moving, message, section });
    }

    function complete() {
      sequence = null;
      returning = false;
      gsap.set(actor, { x: 0, y: 0 });
      atHome = true;
      kind = null;
      setMischief(null);

      // Don't deliver a queued remark for a section the visitor has left.
      if (settleTimer !== undefined && canPlay()) {
        observe();
      } else if (pending && canPlay()) {
        reactToPending();
      } else {
        if (canPlay() && Date.now() - lastInteraction < QUIET_TIME) observe();
        scheduleIdle();
      }
    }

    function patrol() {
      const nav = document.querySelector<HTMLElement>(".navigation-dock");
      if (!nav || window.innerWidth <= 900 || window.innerHeight < 500) return false;

      const bar = nav.getBoundingClientRect();
      const home = actor.getBoundingClientRect();
      if (home.width <= 0 || bar.width < home.width * 2 + 40) return false;

      const left = bar.left - home.left;
      if (left >= -100) return false;
      const travelTime = gsap.utils.clamp(3.2, 8, Math.abs(left) / PATROL_SPEED);

      kind = "patrol";
      atHome = false;
      playPose("running-left", true);

      sequence = gsap.timeline({ onComplete: complete });
      sequence
        .to(actor, { x: left, duration: travelTime, ease: "none" })
        .call(() => playPose("searching"))
        .to({}, { duration: SEARCH_DURATION })
        .call(() => playPose("running-right", true))
        .to(actor, { x: 0, duration: travelTime, ease: "none" })
        .call(() => {
          atHome = true;
          const message = settleTimer === undefined && !pending
            ? "Patrol complete. No bugs in sight. Suspicious."
            : undefined;
          playPose("pointing", false, message);
          if (message) lastSpoke = Date.now();
        })
        .to({}, { duration: 2.5 });

      return true;
    }

    function salute() {
      kind = "salute";
      playPose("wave", false, "Verily, I am not a mere ornament.");
      lastSpoke = Date.now();
      sequence = gsap.timeline({ onComplete: complete });
      sequence.to({}, { duration: 2.4 });
    }

    function launch() {
      idleTimer = undefined;
      if (!canPlay()) return;
      pending = null;

      nextEligible = Date.now() + COOLDOWN + Math.random() * COOLDOWN_JITTER;
      const act = turn++ % 3;
      if (act !== 2 && patrol()) return;
      salute();
    }

    function runHome() {
      if (atHome || returning) return;
      killSequence();
      const x = Number(gsap.getProperty(actor, "x"));
      kind = "patrol";
      returning = true;
      playPose("running-right", true);
      sequence = gsap.timeline({ onComplete: complete });
      sequence.to(actor, {
        x: 0,
        duration: gsap.utils.clamp(0.25, 8, Math.abs(x) / PATROL_SPEED),
        ease: "none",
      });
    }

    function reactToPending() {
      if (!pending || !canPlay() || settleTimer !== undefined) return;

      if (pending.kind === "context" && getActivePortfolioSection() !== pending.section) {
        pending = null;
        scheduleIdle();
        return;
      }

      // When the visitor changes sections mid-patrol, let Byte run back to
      // his corner first. Everyday scrolling within a section never teleports him.
      if (!atHome) {
        runHome();
        return;
      }

      clearIdle();
      killSequence();
      const reaction = pending;
      pending = null;
      kind = reaction.kind;
      const now = Date.now();
      let pose: SirByteState = "wave";
      let message: string | undefined;
      let section: PortfolioSectionId | undefined;

      if (reaction.kind === "context") {
        section = reaction.section;
        const config = SECTION_REACTIONS[section];
        pose = config.pose;
        if (now - lastSpoke >= SPEECH_GAP &&
            now - (lastSectionSpeech.get(section) ?? -Infinity) >= SECTION_SPEECH_GAP) {
          message = config.message;
          lastSectionSpeech.set(section, now);
        }
      } else if (now - lastSpoke >= SPEECH_GAP) {
        message = "Thou returnest! I was beginning to rust.";
      }

      if (message) lastSpoke = now;
      playPose(pose, false, message, section);
      sequence = gsap.timeline({ onComplete: complete });
      sequence.to({}, { duration: message ? 3.4 : 1.8 });
    }

    function settle() {
      settleTimer = undefined;
      if (!canPlay()) {
        pending = null;
        return;
      }

      const section = getActivePortfolioSection();
      if (section !== stableSection) {
        stableSection = section;
        pending = { kind: "context", section };
        wantsWake = false;
      } else if (wantsWake && !pending) {
        wantsWake = false;
        pending = { kind: "wake" };
      }

      if (pending) reactToPending();
      else scheduleIdle();
    }

    function onActivity(event: Event) {
      if (event.target instanceof Node && dock.contains(event.target)) return;
      const now = Date.now();
      if (now - lastInteraction >= AWAY_TIME) wantsWake = true;
      lastInteraction = now;
      if (!canPlay()) return;

      clearIdle();
      clearSettle();
      if (!sequence) observe();
      // Only react once the visitor settles, not at every scrolling pixel or
      // every section briefly crossed by a smooth-scroll anchor.
      settleTimer = window.setTimeout(settle, SECTION_SETTLE);
    }

    function hold() {
      clearIdle();
      clearSettle();
      killSequence();
      pending = null;
      wantsWake = false;
      lastInteraction = Date.now();
      kind = !atHome ? "patrol" : null;
      setMischief(kind ? { kind } : null);
    }

    function release() {
      if (!canPlay()) return;
      stableSection = getActivePortfolioSection();
      if (!atHome) runHome();
      else {
        resetHome();
        scheduleIdle();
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

    function resetForEnvironment() {
      clearIdle();
      clearSettle();
      pending = null;
      wantsWake = false;
      resetHome();
      hovering = dock.matches(":hover");
      focused = dock.contains(document.activeElement);
      stableSection = getActivePortfolioSection();
      scheduleIdle();
    }

    function onVisibilityChange() {
      resetForEnvironment();
      if (!document.hidden && canPlay() && Date.now() - lastInteraction >= AWAY_TIME) {
        lastInteraction = Date.now();
        pending = { kind: "wake" };
        reactToPending();
      }
    }

    // Project screenshot dialogs take priority over ambient behavior.
    const dialogObserver = new MutationObserver(resetForEnvironment);

    resetHome();
    if (!enabled) return;

    for (const dialog of document.querySelectorAll("dialog")) {
      dialogObserver.observe(dialog, { attributes: true, attributeFilter: ["open"] });
    }
    dock.addEventListener("pointerenter", onEnter);
    dock.addEventListener("pointerleave", onLeave);
    dock.addEventListener("focusin", onFocusIn);
    dock.addEventListener("focusout", onFocusOut);
    window.addEventListener("scroll", onActivity, { passive: true });
    window.addEventListener("pointerdown", onActivity, { passive: true });
    window.addEventListener("keydown", onActivity);
    window.addEventListener("resize", resetForEnvironment);
    document.addEventListener("visibilitychange", onVisibilityChange);
    motion.addEventListener("change", resetForEnvironment);
    scheduleIdle();

    return () => {
      clearIdle();
      clearSettle();
      killSequence();
      gsap.set(actor, { x: 0, y: 0 });
      dialogObserver.disconnect();
      dock.removeEventListener("pointerenter", onEnter);
      dock.removeEventListener("pointerleave", onLeave);
      dock.removeEventListener("focusin", onFocusIn);
      dock.removeEventListener("focusout", onFocusOut);
      window.removeEventListener("scroll", onActivity);
      window.removeEventListener("pointerdown", onActivity);
      window.removeEventListener("keydown", onActivity);
      window.removeEventListener("resize", resetForEnvironment);
      document.removeEventListener("visibilitychange", onVisibilityChange);
      motion.removeEventListener("change", resetForEnvironment);
    };
  }, [dockRef, actorRef, enabled]);

  return enabled ? mischief : null;
}

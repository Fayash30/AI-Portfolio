import { useEffect, useRef } from "react";
import type { ComponentProps } from "react";

import SirByteCompanion from "./SirByteCompanion";
import useSirByteMischief from "./useSirByteMischief";
import "./SirByteDock.css";

type DockProps = ComponentProps<typeof SirByteCompanion> & {
  /** Set false while the chat is open or the AI is busy. */
  playful?: boolean;
  chatOpen?: boolean;
};

export default function SirByteDock({
  size = 115,
  playful = true,
  chatOpen = false,
  activity,
  ...props
}: DockProps) {
  const dockRef = useRef<HTMLElement>(null);
  const actorRef = useRef<HTMLDivElement>(null);
  // Match the desktop resting perch to the navigation roof. The patrol is
  // now horizontal instead of sliding a seated character up toward the dock.
  useEffect(() => {
    const dock = dockRef.current;
    const nav = document.querySelector<HTMLElement>(".navigation-dock");
    if (!dock || !nav) return;

    const alignPerch = () => {
      const inset = parseFloat(getComputedStyle(nav).bottom);
      dock.style.setProperty("--byte-floor", `${nav.offsetHeight + inset + 5}px`);
    };

    const observer = new ResizeObserver(alignPerch);
    observer.observe(nav);
    window.addEventListener("resize", alignPerch);
    alignPerch();
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", alignPerch);
    };
  }, []);

  const mischief = useSirByteMischief(
    dockRef,
    actorRef,
    playful && activity === undefined,
  );

  return (
    <aside
      className="sir-byte-dock"
      ref={dockRef}
      data-mischief={mischief?.kind ?? "rest"}
      data-moving={mischief?.moving ? "true" : undefined}
      data-section={mischief?.section}
      data-chat-open={chatOpen ? "true" : undefined}
      aria-hidden={chatOpen || undefined}
    >
      <div className="sir-byte-actor" ref={actorRef}>
        <div className="sir-byte-motion">
          <SirByteCompanion
            size={size}
            activity={activity}
            chatOpen={chatOpen}
            {...props}
            ambientPose={mischief?.pose}
            ambientMessage={mischief?.message}
          />
        </div>
        {mischief?.moving && mischief.kind === "patrol" && (
          <div className="sir-byte-embers" aria-hidden="true">
            <i /><i /><i />
          </div>
        )}
      </div>
    </aside>
  );
}

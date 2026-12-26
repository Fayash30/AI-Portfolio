import { useRef } from "react";
import type { ComponentProps } from "react";

import SirByteCompanion from "./SirByteCompanion";
import useSirByteMischief from "./useSirByteMischief";
import "./SirByteDock.css";

type DockProps = ComponentProps<typeof SirByteCompanion> & {
  /** Set false while the future chat panel is open. */
  playful?: boolean;
};

export default function SirByteDock({
  size = 115,
  playful = true,
  activity,
  ...props
}: DockProps) {
  const dockRef = useRef<HTMLElement>(null);
  const actorRef = useRef<HTMLDivElement>(null);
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
    >
      <div className="sir-byte-actor" ref={actorRef}>
        <div className="sir-byte-motion">
          <SirByteCompanion
            size={size}
            activity={activity}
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

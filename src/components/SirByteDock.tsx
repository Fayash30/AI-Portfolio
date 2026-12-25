import type { ComponentProps } from "react";

import SirByteCompanion from "./SirByteCompanion";
import "./SirByteDock.css";

type DockProps = ComponentProps<typeof SirByteCompanion>;

export default function SirByteDock({
  size = 115,
  ...props
}: DockProps) {
  return (
    <aside className="sir-byte-dock">
      <SirByteCompanion size={size} {...props} />
    </aside>
  );
}
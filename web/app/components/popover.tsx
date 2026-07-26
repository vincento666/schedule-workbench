"use client";

import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";

export interface AnchorRect {
  top: number;
  left: number;
  right: number;
  bottom: number;
}

export function Popover({
  anchor,
  label,
  onClose,
  children,
}: {
  anchor: AnchorRect;
  label: string;
  onClose: () => void;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [flipped, setFlipped] = useState(false);
  const [measuredTop, setMeasuredTop] = useState(anchor.bottom + 8);

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const height = el.offsetHeight;
    const fitsBelow = anchor.bottom + 8 + height <= window.innerHeight - 8;
    const roomAbove = anchor.top - 8 - height >= 8;
    const shouldFlip = !fitsBelow && roomAbove;
    setFlipped(shouldFlip);
    setMeasuredTop(shouldFlip ? anchor.top - 8 - height : anchor.bottom + 8);
  }, [anchor]);

  useEffect(() => {
    function onKeyDown(event: globalThis.KeyboardEvent) {
      if (event.key === "Escape") {
        event.stopPropagation();
        onClose();
      }
    }
    function onPointerDown(event: PointerEvent) {
      if (ref.current && !ref.current.contains(event.target as Node)) {
        onClose();
      }
    }
    document.addEventListener("keydown", onKeyDown, true);
    document.addEventListener("pointerdown", onPointerDown, true);
    return () => {
      document.removeEventListener("keydown", onKeyDown, true);
      document.removeEventListener("pointerdown", onPointerDown, true);
    };
  }, [onClose]);

  // Right-align under the anchor, clamped to the viewport.
  const width = 280;
  const left = Math.max(8, Math.min(anchor.right - width, window.innerWidth - width - 8));

  return (
    <div
      ref={ref}
      role="dialog"
      aria-label={label}
      className={`popover ${flipped ? "popover-flipped" : ""}`}
      style={{ top: measuredTop, left, width }}
    >
      <span className="popover-caret" aria-hidden="true" />
      {children}
    </div>
  );
}

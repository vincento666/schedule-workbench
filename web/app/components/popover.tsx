"use client";

import { useEffect, useRef, type ReactNode } from "react";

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
  const top = anchor.bottom + 8;

  return (
    <div
      ref={ref}
      role="dialog"
      aria-label={label}
      className="popover"
      style={{ top, left, width }}
    >
      <span className="popover-caret" aria-hidden="true" />
      {children}
    </div>
  );
}

"use client";

import { useEffect } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";

export interface PrototypeVariant {
  key: string;
  label: string;
}

/** Floating bottom-center pill to cycle prototype variants via ?variant=. */
export function PrototypeSwitcher({ variants }: { variants: PrototypeVariant[] }) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const current = searchParams.get("variant") ?? variants[0]?.key ?? "";
  const index = Math.max(0, variants.findIndex((v) => v.key === current));
  const active = variants[index] ?? variants[0]!;

  function go(nextIndex: number) {
    const wrapped = (nextIndex + variants.length) % variants.length;
    router.replace(`${pathname}?variant=${variants[wrapped]!.key}`);
  }

  // ←/→ cycle variants unless the user is typing in a field.
  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.isContentEditable)
      ) {
        return;
      }
      go(index + (e.key === "ArrowRight" ? 1 : -1));
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  });

  if (process.env.NODE_ENV === "production") return null;

  return (
    <div className="prototype-switcher" role="group" aria-label="原型变体切换">
      <button
        type="button"
        className="prototype-switcher-arrow"
        aria-label="上一个变体"
        onClick={() => go(index - 1)}
      >
        ‹
      </button>
      <span className="prototype-switcher-label">{active.label}</span>
      <button
        type="button"
        className="prototype-switcher-arrow"
        aria-label="下一个变体"
        onClick={() => go(index + 1)}
      >
        ›
      </button>
    </div>
  );
}

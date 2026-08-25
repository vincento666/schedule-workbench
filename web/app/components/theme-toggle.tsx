"use client";

import { useEffect, useState } from "react";
import { useTheme } from "next-themes";
import { strings } from "../lib/strings";

export function ThemeToggle() {
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const isDark = mounted && theme === "dark";
  return (
    <button
      type="button"
      className="theme-toggle"
      aria-label={strings.toolbar.themeToggle}
      onClick={() => setTheme(isDark ? "light" : "dark")}
    >
      {isDark ? "☀" : "☾"}
    </button>
  );
}

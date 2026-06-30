import { useSyncExternalStore } from "react";

type Theme = "light" | "dark";

function getInitial(): Theme {
  // The inline script in index.html already set the class before paint; trust it.
  if (typeof document !== "undefined" && document.documentElement.classList.contains("dark")) {
    return "dark";
  }
  try {
    const saved = localStorage.getItem("theme");
    if (saved === "dark" || saved === "light") return saved;
  } catch {
    /* ignore */
  }
  if (typeof window !== "undefined" && window.matchMedia?.("(prefers-color-scheme: dark)").matches) {
    return "dark";
  }
  return "light";
}

// Module-level store so every useTheme() consumer (sidebar, header, command
// palette) stays in sync — toggling in one place updates all of them.
let current: Theme = typeof document !== "undefined" ? getInitial() : "light";
const listeners = new Set<() => void>();

function setTheme(t: Theme) {
  current = t;
  document.documentElement.classList.toggle("dark", t === "dark");
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute("content", t === "dark" ? "#18171a" : "#f5f4f0");
  try {
    localStorage.setItem("theme", t);
  } catch {
    /* ignore */
  }
  listeners.forEach((l) => l());
}

function subscribe(cb: () => void) {
  listeners.add(cb);
  return () => {
    listeners.delete(cb);
  };
}

export function useTheme() {
  const theme = useSyncExternalStore(
    subscribe,
    () => current,
    () => "light" as Theme,
  );
  const toggle = () => setTheme(current === "dark" ? "light" : "dark");
  return { theme, toggle };
}

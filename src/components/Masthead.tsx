import { useState } from "react";
import { content } from "../content";
import { Icon } from "../lib/icons";
import { useTheme } from "../hooks/useTheme";
import { cmdKey } from "../lib/platform";

export function Masthead() {
  const { identity } = content;
  const { theme, toggle } = useTheme();
  const resume = identity.links.find((l) => l.href.endsWith(".pdf"));
  const links = identity.links.filter((l) => l.primary && !l.href.endsWith(".pdf"));
  const [bgPaused, setBgPaused] = useState(() => {
    try {
      return localStorage.getItem("bgPaused") === "1";
    } catch {
      return false;
    }
  });
  const toggleBg = () => {
    window.dispatchEvent(new Event("toggle-bg"));
    setBgPaused((p) => !p);
  };

  return (
    <header className="border-b border-border pt-8 pb-10 sm:pt-10">
      <div className="mb-8 flex items-center justify-end gap-1 text-muted">
        <button
          type="button"
          onClick={() => window.dispatchEvent(new Event("open-command"))}
          className="mr-1 hidden items-center gap-2 border border-border px-2.5 py-1.5 text-xs transition-colors hover:border-accent-2 hover:text-accent-2 sm:inline-flex"
        >
          Search
          <kbd className="text-[10px] tracking-wider">{cmdKey}</kbd>
        </button>
        <button
          type="button"
          onClick={toggle}
          aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
          className="grid h-9 w-9 place-items-center rounded-sm transition-colors hover:text-text"
        >
          <Icon name={theme === "dark" ? "sun" : "moon"} className="text-lg" />
        </button>
        <button
          type="button"
          onClick={toggleBg}
          aria-pressed={bgPaused}
          aria-label={bgPaused ? "Resume background animation" : "Pause background animation"}
          className="grid h-9 w-9 place-items-center rounded-sm transition-colors hover:text-text"
        >
          <span aria-hidden="true" className="text-sm leading-none">{bgPaused ? "▶" : "⏸"}</span>
        </button>
      </div>

      <h1 className="font-display text-[clamp(2.5rem,6vw,4.5rem)] font-semibold leading-[1.02] tracking-tight">
        {identity.name}
      </h1>

      <p className="mt-4 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-muted sm:text-base">
        <span className="font-medium text-text">{identity.title}</span>
        <span aria-hidden="true">·</span>
        <span className="inline-flex items-center gap-2">
          <span aria-hidden="true" className="relative inline-flex h-2 w-2">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-500 opacity-60 motion-reduce:hidden" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
          </span>
          Open to work
        </span>
        <span aria-hidden="true">·</span>
        <span>{identity.availability}</span>
        <span aria-hidden="true">·</span>
        <span>{identity.location}</span>
      </p>

      <p className="mt-6 max-w-[60ch] text-lg leading-relaxed text-muted sm:text-xl">
        {identity.statement}
      </p>
      <p className="mt-4 max-w-[60ch] text-sm leading-relaxed text-muted">
        Intel ISEF 2018 finalist · 3 published U.S. DOT / NICR reports · Holberton
      </p>

      <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3 text-sm">
        {resume && (
          <a
            href={resume.href}
            target="_blank"
            rel="noreferrer noopener"
            className="inline-flex items-center gap-2 border border-accent px-4 py-2 font-medium text-text transition-colors hover:bg-accent hover:text-accent-fg"
          >
            <Icon name="doc" className="text-[1em]" />
            Résumé
          </a>
        )}
        {links.map((l) => (
          <a
            key={l.label}
            href={l.href}
            {...(l.href.startsWith("http") ? { target: "_blank", rel: "noreferrer noopener" } : {})}
            className="link inline-flex items-center gap-1.5"
          >
            {l.icon && <Icon name={l.icon} className="text-[1em] opacity-60" />}
            {l.label}
          </a>
        ))}
      </div>
    </header>
  );
}

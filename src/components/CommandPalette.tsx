import { useEffect, useMemo, useRef, useState } from "react";
import { content } from "../content";
import { useTheme } from "../hooks/useTheme";
import { cmdKey } from "../lib/platform";

type Cmd = { id: string; label: string; hint?: string; keywords?: string; run: () => void };

/**
 * Keyboard-first launcher (⌘K / Ctrl-K). Jump to sections, switch theme, open
 * links, copy email. Opens on the shortcut or an "open-command" event.
 */
export function CommandPalette() {
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const [active, setActive] = useState(0);
  const [copied, setCopied] = useState(false);
  const { toggle } = useTheme();
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLUListElement>(null);

  const cmds: Cmd[] = useMemo(() => {
    const reduce =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    const go = (id: string) => () =>
      document
        .getElementById(id)
        ?.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
    const openLink = (href: string) => () => {
      if (href.startsWith("http") || href.endsWith(".pdf")) {
        window.open(href, "_blank", "noopener,noreferrer");
      } else {
        window.location.href = href;
      }
    };
    return [
      ...content.nav.map((n) => ({
        id: `go-${n.id}`,
        label: `Go to ${n.label}`,
        hint: "Section",
        keywords: n.id,
        run: go(n.id),
      })),
      { id: "theme", label: "Toggle light / dark", hint: "Theme", keywords: "dark mode", run: toggle },
      {
        id: "copy-email",
        label: "Copy email address",
        hint: content.identity.email,
        keywords: "clipboard contact",
        run: () => {
          navigator.clipboard?.writeText(content.identity.email).then(
            () => setCopied(true),
            () => {},
          );
        },
      },
      ...content.identity.links.map((l) => ({
        id: `open-${l.label}`,
        label: `Open ${l.label}`,
        hint: "Link",
        keywords: l.href,
        run: openLink(l.href),
      })),
    ];
  }, [toggle]);

  const results = useMemo(() => {
    const t = q.trim().toLowerCase();
    if (!t) return cmds;
    return cmds.filter((c) =>
      `${c.label} ${c.hint ?? ""} ${c.keywords ?? ""}`.toLowerCase().includes(t),
    );
  }, [q, cmds]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen((o) => !o);
      } else if (e.key === "Escape") {
        setOpen(false);
      }
    };
    const onOpen = () => setOpen(true);
    window.addEventListener("keydown", onKey);
    window.addEventListener("open-command", onOpen);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("open-command", onOpen);
    };
  }, []);

  useEffect(() => {
    if (open) {
      setQ("");
      setActive(0);
      setCopied(false);
      const id = window.setTimeout(() => inputRef.current?.focus(), 0);
      return () => window.clearTimeout(id);
    }
  }, [open]);

  useEffect(() => setActive(0), [q]);
  useEffect(() => {
    listRef.current?.querySelector('[aria-selected="true"]')?.scrollIntoView({ block: "nearest" });
  }, [active, open]);

  const exec = (c: Cmd | undefined) => {
    if (!c) return;
    c.run();
    if (c.id !== "copy-email") setOpen(false);
  };

  const onInputKey = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActive((n) => Math.min(n + 1, results.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((n) => Math.max(n - 1, 0));
    } else if (e.key === "Enter") {
      e.preventDefault();
      exec(results[active]);
    } else if (e.key === "Tab") {
      e.preventDefault();
    }
  };

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center px-4 pt-[15vh]"
      role="dialog"
      aria-modal="true"
      aria-label="Command menu"
    >
      <button
        type="button"
        tabIndex={-1}
        aria-label="Close command menu"
        onClick={() => setOpen(false)}
        className="absolute inset-0 cursor-default bg-bg/70 backdrop-blur-sm"
      />
      <div className="relative w-full max-w-lg border border-border bg-bg-elev shadow-2xl">
        <input
          ref={inputRef}
          value={q}
          onChange={(e) => setQ(e.target.value)}
          onKeyDown={onInputKey}
          placeholder="Jump to a section, switch theme, open a link…"
          aria-label="Command input"
          className="w-full border-b border-border bg-transparent px-4 py-3 text-sm outline-none placeholder:text-muted"
        />
        <ul ref={listRef} className="max-h-[50vh] overflow-y-auto py-1" role="listbox">
          {results.length === 0 && <li className="px-4 py-3 text-sm text-muted">No matches.</li>}
          {results.map((c, idx) => (
            <li
              key={c.id}
              role="option"
              aria-selected={idx === active}
              onMouseMove={() => setActive(idx)}
              onClick={() => exec(c)}
              className={`flex cursor-pointer items-center justify-between gap-4 px-4 py-2.5 text-sm ${
                idx === active ? "bg-accent-2 text-accent-fg" : "text-text"
              }`}
            >
              <span>{c.id === "copy-email" && copied ? "Copied to clipboard" : c.label}</span>
              {c.hint && (
                <span
                  className={`truncate text-xs ${idx === active ? "text-accent-fg/80" : "text-muted"}`}
                >
                  {c.hint}
                </span>
              )}
            </li>
          ))}
        </ul>
        <div className="flex items-center justify-between border-t border-border px-4 py-2 text-[11px] text-muted">
          <span>↑↓ navigate · ↵ select · esc close</span>
          <span className="tracking-wider">{cmdKey}</span>
        </div>
      </div>
    </div>
  );
}

import { useState, type ReactNode } from "react";
import type { Link } from "../types";
import { Icon } from "../lib/icons";

/** Editorial section: a big accent numeral, a heading, and a hover/focus copy-link. */
export function Section({
  id,
  eyebrow,
  title,
  children,
  className = "",
}: {
  id: string;
  eyebrow?: string;
  title: string;
  children: ReactNode;
  className?: string;
}) {
  const num = eyebrow?.match(/\d+/)?.[0];
  const [copied, setCopied] = useState(false);

  const copyLink = () => {
    const url = `${window.location.origin}${window.location.pathname}${window.location.search}#${id}`;
    const done = () => {
      setCopied(true);
      window.history.replaceState(null, "", `#${id}`);
      window.setTimeout(() => setCopied(false), 1400);
    };
    if (navigator.clipboard) navigator.clipboard.writeText(url).then(done, () => {});
    else done();
  };

  return (
    <section id={id} className={`scroll-mt-24 py-[clamp(2.5rem,5vw,4rem)] ${className}`}>
      <header className="group mb-7 flex items-end gap-4">
        {num && (
          <span className="font-display text-3xl font-semibold leading-[0.85] text-accent sm:text-4xl">
            {num}
          </span>
        )}
        <h2 className="font-display text-[clamp(1.5rem,3vw,2rem)] font-semibold leading-none tracking-tight">
          {title}
        </h2>
        <button
          type="button"
          onClick={copyLink}
          aria-label={`Copy link to the ${title} section`}
          className="mb-1 text-[11px] uppercase tracking-wider text-muted opacity-0 transition-opacity hover:text-accent-2 focus-visible:opacity-100 group-hover:opacity-100 pointer-coarse:opacity-100"
        >
          {copied ? "copied ✓" : "copy link"}
        </button>
      </header>
      {children}
    </section>
  );
}

/** Small uppercase letterspaced label. */
export function HudLabel({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <span className={`text-xs uppercase tracking-[0.18em] text-muted ${className}`}>{children}</span>
  );
}

/** Quiet elevated card. */
export function Card({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`border border-border bg-bg-elev p-6 ${className}`}>{children}</div>;
}

/** Visible placeholder for content that is intentionally missing. */
export function TodoNote({ children }: { children: ReactNode }) {
  return <p className="mt-2 text-xs text-amber-700 dark:text-amber-500">TODO: {children}</p>;
}

/** Quiet underlined editorial link with an optional leading icon. */
export function IconLink({ link, className = "" }: { link: Link; className?: string }) {
  const external = link.href.startsWith("http") || link.href.endsWith(".pdf");
  return (
    <a
      href={link.href}
      {...(external ? { target: "_blank", rel: "noreferrer noopener" } : {})}
      title={external ? `Opens ${link.label}${link.href.startsWith("http") ? " in a new tab" : ""}` : link.label}
      className={`link inline-flex items-center gap-1.5 text-sm ${className}`}
    >
      {link.icon && <Icon name={link.icon} className="text-[1em] opacity-60" />}
      <span>{link.label}</span>
    </a>
  );
}

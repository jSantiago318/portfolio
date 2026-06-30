import { useState } from "react";
import { content, SHOW_PHONE, PHONE } from "../content";
import { IconLink } from "./ui";

export function Contact() {
  const { identity } = content;
  const [copied, setCopied] = useState(false);
  const copyEmail = () => {
    navigator.clipboard?.writeText(identity.email).then(
      () => {
        setCopied(true);
        window.setTimeout(() => setCopied(false), 1400);
      },
      () => {},
    );
  };

  return (
    <footer id="contact" className="scroll-mt-24 border-t border-border py-[clamp(2.5rem,5vw,4rem)]">
      <div className="mb-7 flex items-end gap-4">
        <span className="font-display text-3xl font-semibold leading-[0.85] text-accent sm:text-4xl">
          07
        </span>
        <h2 className="font-display text-[clamp(1.5rem,3vw,2rem)] font-semibold leading-none tracking-tight">
          Get in touch
        </h2>
      </div>

      <p className="max-w-[60ch] text-lg leading-relaxed text-muted">
        Open to software engineering roles and collaboration — the fastest way to reach me is email.
      </p>

      <div className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-2">
        <a
          href={`mailto:${identity.email}`}
          className="link font-display text-2xl font-medium sm:text-3xl"
        >
          {identity.email}
        </a>
        <button
          type="button"
          onClick={copyEmail}
          aria-label="Copy email address to clipboard"
          className="text-xs uppercase tracking-wider text-muted transition-colors hover:text-accent-2"
        >
          {copied ? "copied ✓" : "copy"}
        </button>
      </div>

      <div className="mt-8 flex flex-wrap gap-x-6 gap-y-2">
        {identity.links.map((l) => (
          <IconLink key={l.label} link={l} />
        ))}
        {SHOW_PHONE && (
          <a
            href={`tel:${PHONE.replace(/[^0-9+]/g, "")}`}
            className="link inline-flex items-center text-sm"
          >
            {PHONE}
          </a>
        )}
      </div>

      <p className="mt-12 text-xs text-muted">© 2026 {identity.name}</p>
    </footer>
  );
}

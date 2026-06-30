import { content } from "../content";
import type { Award } from "../types";
import { Section, HudLabel } from "./ui";

function AwardItem({ a }: { a: Award }) {
  return (
    <li className="text-[0.95rem] leading-relaxed">
      <span>{a.title}</span>
      {(a.org || a.year) && (
        <span className="block text-sm text-muted">{[a.org, a.year].filter(Boolean).join(", ")}</span>
      )}
    </li>
  );
}

export function Awards() {
  const top = content.awards.slice(0, 5);
  const rest = content.awards.slice(5);

  return (
    <Section id="awards" eyebrow="04 / Recognition" title="Awards & publications">
      <div className="grid gap-6 sm:grid-cols-2">
        <div className="border border-border bg-bg-elev p-6">
          <HudLabel className="mb-5 block">Awards</HudLabel>
          <ul className="space-y-3.5">
            {top.map((a, i) => (
              <AwardItem key={i} a={a} />
            ))}
          </ul>
          {rest.length > 0 && (
            <details className="group mt-4">
              <summary className="flex cursor-pointer list-none items-center gap-1.5 text-sm text-muted transition-colors hover:text-accent-2 [&::-webkit-details-marker]:hidden">
                <span aria-hidden="true" className="inline-block transition-transform group-open:rotate-90">
                  ▸
                </span>
                Show all {content.awards.length} awards
              </summary>
              <ul className="mt-3 space-y-3.5">
                {rest.map((a, i) => (
                  <AwardItem key={i} a={a} />
                ))}
              </ul>
            </details>
          )}
        </div>
        <div className="border border-border bg-bg-elev p-6">
          <HudLabel className="mb-5 block">Publications</HudLabel>
          <ul className="space-y-4">
            {content.publications.map((p, i) => (
              <li key={i} className="text-[0.95rem] leading-relaxed">
                <a
                  href={p.doi}
                  target="_blank"
                  rel="noreferrer noopener"
                  className="link text-base font-semibold"
                >
                  {p.title}
                </a>
                <span className="block text-sm italic text-muted">
                  {p.venue}, {p.year}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </Section>
  );
}

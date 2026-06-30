import { content } from "../content";
import { Section, IconLink } from "./ui";

export function Projects() {
  return (
    <Section id="projects" eyebrow="03 / Projects" title="Selected projects">
      <p className="mb-6 text-sm">
        <a
          href="https://github.com/jSantiago318"
          target="_blank"
          rel="noreferrer noopener"
          className="link"
        >
          View all on GitHub →
        </a>
      </p>
      <div className="grid gap-5 sm:grid-cols-2">
        {content.projects.map((p, i) => (
          <article
            key={p.name}
            className="flex flex-col border border-border bg-bg-elev p-5 transition-colors hover:border-accent sm:p-6"
          >
            <span className="text-xs uppercase tracking-[0.18em] text-muted">
              Project {String(i + 1).padStart(2, "0")}
            </span>
            <h3 className="mt-2 font-display text-xl font-semibold leading-snug">{p.name}</h3>
            <p className="mt-2 flex-1 text-sm leading-relaxed text-muted">{p.blurb}</p>
            {p.tech.length > 0 && (
              <ul className="mt-3 flex flex-wrap gap-1.5">
                {p.tech.map((t) => (
                  <li key={t} className="border border-border px-2 py-0.5 text-xs text-muted">
                    {t}
                  </li>
                ))}
              </ul>
            )}
            {p.links.length > 0 ? (
              <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1">
                {p.links.map((l) => (
                  <IconLink key={l.label} link={l} />
                ))}
              </div>
            ) : (
              <p className="mt-3">
                <span
                  title="Repository is private"
                  className="border border-border px-1.5 py-0.5 text-xs uppercase tracking-wider text-muted"
                >
                  Private repository
                </span>
              </p>
            )}
          </article>
        ))}
      </div>
    </Section>
  );
}

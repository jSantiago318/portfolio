import { content } from "../content";
import { periodStart } from "../portfolio";
import { Section } from "./ui";

export function Experience() {
  return (
    <Section id="experience" eyebrow="02 / Experience" title="Experience">
      <ol className="relative space-y-9 border-l border-border pl-6">
        {content.experience.map((job, i) => (
          <li key={i} className="relative">
            <span
              aria-hidden="true"
              className="absolute left-[-1.6rem] top-1.5 h-2.5 w-2.5 rounded-full border-2 border-accent bg-bg"
            />
            <time
              dateTime={periodStart(job.period) || undefined}
              className="block text-sm tabular-nums text-muted"
            >
              {job.period}
            </time>
            <h3 className="mt-1 font-display text-xl font-semibold leading-snug">{job.role}</h3>
            <p className="text-sm text-muted">
              {job.org}
              {job.location ? ` · ${job.location}` : ""}
            </p>
            <ul className="mt-3 max-w-[68ch] space-y-2 text-[0.95rem] leading-relaxed text-muted">
              {job.bullets.map((b, bi) => (
                <li
                  key={bi}
                  className="pl-5 -indent-5 before:mr-2 before:text-muted/70 before:content-['—']"
                >
                  {b}
                </li>
              ))}
            </ul>
            {job.tech.length > 0 && (
              <ul className="mt-3 flex flex-wrap gap-1.5">
                {job.tech.map((t) => (
                  <li key={t} className="border border-border px-2 py-0.5 text-xs text-muted">
                    {t}
                  </li>
                ))}
              </ul>
            )}
          </li>
        ))}
      </ol>
    </Section>
  );
}

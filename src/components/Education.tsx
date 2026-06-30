import { content } from "../content";
import { periodStart } from "../portfolio";
import { Section } from "./ui";

export function Education() {
  return (
    <Section id="education" eyebrow="06 / Education" title="Education">
      <ol className="relative space-y-9 border-l border-border pl-6">
        {content.education.map((e, i) => (
          <li key={i} className="relative">
            <span
              aria-hidden="true"
              className="absolute left-[-1.6rem] top-1.5 h-2.5 w-2.5 rounded-full border-2 border-accent bg-bg"
            />
            <time
              dateTime={periodStart(e.period) || undefined}
              className="block text-sm tabular-nums text-muted"
            >
              {e.period}
            </time>
            <h3 className="mt-1 font-display text-xl font-semibold leading-snug">{e.school}</h3>
            <p className="text-sm text-muted">{e.credential}</p>
            <p className="text-sm text-muted">{e.location}</p>
            {e.coursework && (
              <p className="mt-2 max-w-[68ch] text-sm leading-relaxed text-muted">
                <span className="text-text">Relevant coursework — </span>
                {e.coursework.join(", ")}
              </p>
            )}
          </li>
        ))}
      </ol>
    </Section>
  );
}

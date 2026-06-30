import { content } from "../content";
import { Section } from "./ui";

export function Skills() {
  return (
    <Section id="skills" eyebrow="05 / Skills" title="Skills & tools">
      <div className="space-y-6">
        {content.skills.map((g) => (
          <div key={g.label} className="grid gap-2 sm:grid-cols-[12rem_1fr] sm:gap-8">
            <h3 className="text-sm font-normal text-muted">{g.label}</h3>
            <div>
              <p className="text-[0.95rem] leading-relaxed">
                {g.items.map((it) => it.name).join(", ")}
              </p>
              {g.note && <p className="mt-1.5 text-sm italic text-muted">{g.note}</p>}
            </div>
          </div>
        ))}
      </div>
    </Section>
  );
}

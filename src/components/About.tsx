import { content } from "../content";
import { Section } from "./ui";

export function About() {
  const [lead, also] = content.about;
  return (
    <Section id="about" eyebrow="01 / About" title="About">
      <div className="max-w-[68ch] space-y-4 text-lg leading-relaxed">
        <p>{lead}</p>
        {also && (
          <p className="text-muted">
            <span className="font-medium text-text">Also — </span>
            {also}
          </p>
        )}
      </div>
    </Section>
  );
}

import { content } from "../content";

/** Sticky horizontal section-jump bar shown below the masthead on < lg. */
export function MobileSectionNav({ active }: { active: string }) {
  return (
    <nav
      aria-label="Sections"
      className="sticky top-0 z-30 -mx-5 mb-2 overflow-x-auto border-b border-border bg-bg/85 px-5 py-2.5 backdrop-blur sm:-mx-8 sm:px-8 lg:hidden"
    >
      <ul className="flex gap-5 whitespace-nowrap">
        {content.nav.map((n) => (
          <li key={n.id}>
            <a
              href={`#${n.id}`}
              aria-current={active === n.id ? "true" : undefined}
              className={`text-sm transition-colors ${
                active === n.id ? "text-accent-2" : "text-muted"
              }`}
            >
              {n.label}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}

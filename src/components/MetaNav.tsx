import { content } from "../content";

/** Sticky vertical table-of-contents with scrollspy (desktop meta column). */
export function MetaNav({ active }: { active: string }) {
  return (
    <nav aria-label="Sections">
      <p className="mb-4 text-xs uppercase tracking-[0.2em] text-muted">Contents</p>
      <ul className="space-y-1">
        {content.nav.map((n) => (
          <li key={n.id}>
            <a
              href={`#${n.id}`}
              aria-current={active === n.id ? "true" : undefined}
              className="group flex items-center gap-3 py-1"
            >
              <span
                aria-hidden="true"
                className={`h-px transition-all ${
                  active === n.id
                    ? "w-8 bg-accent-2"
                    : "w-4 bg-border group-hover:w-8 group-hover:bg-accent-2"
                }`}
              />
              <span
                className={`text-sm transition-colors ${
                  active === n.id ? "text-text" : "text-muted group-hover:text-text"
                }`}
              >
                {n.label}
              </span>
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}

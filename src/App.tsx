import { useEffect, useRef, useState, type ReactNode } from 'react';
import {
  EMAIL, RESUME, MEDIA, links, hero, shipped, oxford, kitties, transit, also,
  experience, education, tools, about, type WorkId,
} from './content';
import { TransitFigure } from './Figures';
import { LedgeCat, type Place } from './Cats';

// Cats live on the ink rules. The hero cat keeps clear of the column that holds the actions:
// the right column on wide screens, the left-aligned links on narrow ones.
const HERO_CAT: Place = { wide: { at: 0.3, lo: 0.02, hi: 0.5 }, narrow: { at: 0.78, lo: 0.5, hi: 0.98 } };
const CONTACT_CAT: Place = { wide: { at: 0.22, lo: 0.04, hi: 0.3 }, narrow: { at: 0.8, lo: 0.55, hi: 0.98 } };

// Type scale, seven steps: 66 (headline) / 40 / 28 / 21 / 17 / 15 / 13.
const wrap = 'mx-auto max-w-[1280px] px-[clamp(20px,4vw,56px)]';
const btn = 'inline-flex items-center gap-2 min-h-[46px] px-5 rounded-[6px] font-display font-semibold text-[15px] no-underline';
const sub = 'm-0 font-display text-[21px] font-semibold tracking-[-.01em]';
const caseTitle = 'mb-0 mt-1.5 font-display text-[28px] font-semibold leading-[1.15] tracking-[-.02em]';
const caption = 'text-[13px] text-muted';

export function App() {
  return (
    <>
      <a href="#work" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-10 focus:bg-bg focus:px-4 focus:py-2">Skip to work</a>
      <div className={wrap}>
        <Header />
        <main id="top">
          <Hero />
          <Work />
          <Experience />
          <About />
          <Contact />
        </main>
        <footer className="mt-24 flex flex-wrap justify-between gap-x-8 gap-y-2 border-t border-line py-8 text-[15px] text-muted">
          <span>© 2026 Joshua Santiago Ibarra · Puerto Rico</span>
          <span>Built with React, TypeScript, Tailwind and Vite.</span>
        </footer>
      </div>
    </>
  );
}

function Header() {
  return (
    <header className="flex items-center justify-between gap-4 py-6">
      <a href="#top" aria-label="Joshua Santiago Ibarra, back to top" className="font-display text-[17px] font-semibold tracking-[.02em] no-underline">JSI</a>
      <nav aria-label="Sections" className="flex items-center gap-6 text-[15px]">
        <span className="hidden items-center gap-6 md:flex">
          <a className="no-underline hover:underline" href="#work">Work</a>
          <a className="no-underline hover:underline" href="#experience">Experience</a>
          <a className="no-underline hover:underline" href="#about">About</a>
          <a className="no-underline hover:underline" href="#contact">Contact</a>
        </span>
        <ThemeToggle />
      </nav>
    </header>
  );
}

function ThemeToggle() {
  const flip = () => {
    const root = document.documentElement;
    const dark = root.dataset.theme ? root.dataset.theme === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches;
    root.dataset.theme = dark ? 'light' : 'dark';
    try { localStorage.setItem('theme', root.dataset.theme); } catch { /* private mode */ }
  };
  return (
    <button type="button" onClick={flip} aria-label="Switch between light and dark" className="no-print grid size-10 place-items-center rounded-[6px] border border-line text-muted hover:text-ink">
      <svg className="i-moon size-[18px]" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true"><path d="M16.5 12A7 7 0 1 1 8 3.5a5.6 5.6 0 0 0 8.5 8.5z" /></svg>
      <svg className="i-sun size-[18px]" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden="true"><circle cx="10" cy="10" r="3.6" /><path d="M10 1.8v2M10 16.2v2M1.8 10h2M16.2 10h2M4.2 4.2l1.4 1.4M14.4 14.4l1.4 1.4M4.2 15.8l1.4-1.4M14.4 5.6l1.4-1.4" /></svg>
    </button>
  );
}

function Hero() {
  return (
    <>
      <section aria-labelledby="h-hero" className="grid items-end gap-x-16 gap-y-7 pb-14 pt-2 sm:pt-[clamp(12px,5vh,64px)] lg:grid-cols-2">
        <div>
          <h1 id="h-hero" className="m-0 font-display text-[clamp(40px,6vw,66px)] font-semibold leading-[1.02] tracking-[-.03em]">{hero.name}</h1>
          <p className="m-0 mt-4 text-[21px] leading-snug text-muted [text-wrap:balance]">
            {[...hero.role.split(' · '), hero.place].map((part, i, all) => (
              <span key={part}><span className="whitespace-nowrap">{part}{i < all.length - 1 ? '\u00a0·' : ''}</span>{i < all.length - 1 ? ' ' : ''}</span>
            ))}
          </p>
          <p className="m-0 mt-3 flex items-center gap-2.5 text-[15px] text-muted"><span aria-hidden="true" className="size-2 bg-accent" />{hero.status}</p>
          <div className="mt-6 sm:hidden"><Player text={kitties.caption} /></div>
        </div>
        <div>
          <p className="m-0 max-w-[44ch] text-[17px] leading-[1.55] lg:text-[21px]">
            {hero.lede[0]}<strong className="font-semibold">{hero.lede[1]}</strong>{hero.lede[2]}
          </p>
          <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-4">
            <a className={`${btn} bg-ink text-on-ink`} href={RESUME} type="application/pdf">Résumé (PDF)</a>
            <a className="font-display text-[17px] font-semibold" href={`mailto:${EMAIL}`}><Email /></a>
          </div>
          <p className="m-0 mt-4 flex gap-6 text-[15px]">
            <a href={links.github}>GitHub</a>
            <a href={links.linkedin}>LinkedIn</a>
          </p>
        </div>
      </section>
      <ShippedIndex />
    </>
  );
}

/** The signature: the contents of a report. Each entry points at its figure; pointing at an entry brings the figure up beside it. */
function ShippedIndex() {
  const [active, setActive] = useState<WorkId>('kitties');
  const [engaged, setEngaged] = useState(false);
  const pick = (id: WorkId) => { setActive(id); setEngaged(true); };
  return (
    <section aria-labelledby="h-shipped" className="relative grid gap-12 border-t-[1.5px] border-ink pt-6 lg:grid-cols-[5fr_6fr]">
      <LedgeCat coat={2} darkCoat={5} mood="walker" place={HERO_CAT} />
      <div
        onMouseLeave={() => setEngaged(false)}
        onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setEngaged(false); }}
      >
        <h2 id="h-shipped" className={sub}>What I’ve shipped</h2>
        <ol className="m-0 list-none p-0">
          {shipped.map((s) => (
            <li key={s.id}>
              <a
                href={`#${s.id}`}
                data-on={active === s.id}
                onMouseEnter={() => pick(s.id)}
                onFocus={() => pick(s.id)}
                className="toc-row grid grid-cols-[minmax(0,auto)_minmax(1.5rem,1fr)_auto] items-baseline gap-x-3 border-b border-line pb-2 pt-7 no-underline"
              >
                <span className="font-display text-[21px] font-semibold leading-tight tracking-[-.01em]">{s.title}</span>
                <span className="leader" aria-hidden="true" />
                <span className="font-display text-[15px] font-semibold">{s.fig}</span>
                <span className="col-span-3 mt-1 text-[15px] text-muted [text-wrap:pretty]"><span className="tabular-nums">{s.years}</span> · {s.line}</span>
              </a>
              {s.id === 'kitties' && <div className="mt-4 hidden sm:block lg:hidden"><Player text={kitties.caption} /></div>}
            </li>
          ))}
        </ol>
      </div>
      <div aria-hidden="true" className="relative hidden aspect-[16/11] overflow-hidden rounded-[6px] bg-surface lg:block">
        <div data-on={active === 'oxford'} className="pane absolute inset-0 grid content-center px-12">
          <p className="m-0 text-[15px] text-muted">Current role</p>
          <p className="m-0 mt-2 font-display text-[40px] font-semibold leading-[1.1] tracking-[-.02em]">Oxford Tutors</p>
          <p className="m-0 mt-1 text-[17px] text-muted">{oxford.role}</p>
          <p className="m-0 mt-6 max-w-[38ch] text-[17px]">{oxford.note}</p>
        </div>
        <figure data-on={active === 'kitties'} className="pane absolute inset-0 m-0 grid content-start justify-items-center px-8 pb-12 pt-8">
          <div className="relative aspect-video w-full overflow-hidden rounded-[4px] bg-stage">
            <Clip play={active === 'kitties' && engaged} className="absolute inset-0 h-full w-full object-cover" />
          </div>
          <figcaption className={`${caption} absolute bottom-4 left-8`}>{kitties.caption}</figcaption>
        </figure>
        <figure data-on={active === 'transit'} className="pane absolute inset-0 m-0 grid content-start justify-items-center px-8 pb-12 pt-8">
          <TransitFigure />
          <figcaption className={`${caption} absolute bottom-4 left-8`}>{transit.figure}</figcaption>
        </figure>
      </div>
    </section>
  );
}

function usePrefersReducedMotion() {
  const [reduce, setReduce] = useState(false);
  useEffect(() => {
    const mq = matchMedia('(prefers-reduced-motion: reduce)');
    setReduce(mq.matches);
    const on = () => setReduce(mq.matches);
    mq.addEventListener('change', on);
    return () => mq.removeEventListener('change', on);
  }, []);
  return reduce;
}

/** The Typing Kitties clip: a real run recorded in the browser. Loads only when it first plays. */
function Clip({ play, className }: { play: boolean; className?: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  const reduce = usePrefersReducedMotion();
  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    v.muted = true;
    if (play && !reduce) v.play().catch(() => { /* autoplay refused: the poster stays */ });
    else v.pause();
  }, [play, reduce]);
  return (
    <video ref={ref} className={className} muted loop playsInline preload="none" poster={`${MEDIA}tk-run-poster.jpg`} width={1024} height={576}>
      <source src={`${MEDIA}tk-run.webm`} type="video/webm" />
      <source src={`${MEDIA}tk-run.mp4`} type="video/mp4" />
    </video>
  );
}

/** The clip with its own play button. `auto` plays it while it is on screen (not under reduced motion); otherwise it waits for a tap. */
function Player({ auto = false, text }: { auto?: boolean; text: string }) {
  const box = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(false);
  const [choice, setChoice] = useState<'auto' | 'on' | 'off'>(auto ? 'auto' : 'off');
  const reduce = usePrefersReducedMotion();
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { threshold: 0.35 });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  const playing = choice === 'off' ? false : choice === 'on' ? inView : inView && !reduce;
  return (
    <figure className="m-0">
      <div ref={box} className="relative aspect-video overflow-hidden rounded-[6px] bg-stage">
        <Clip play={playing} className="absolute inset-0 h-full w-full object-cover" />
      </div>
      <figcaption className="mt-1 flex items-start justify-between gap-4">
        <span className={`${caption} pt-2.5`}>{text}</span>
        <button
          type="button"
          onClick={() => setChoice(playing ? 'off' : 'on')}
          className="no-print inline-flex min-h-11 shrink-0 items-center rounded-[4px] border border-transparent px-1 font-display text-[13px] font-semibold underline decoration-line-strong underline-offset-4 hover:decoration-accent"
        >
          {playing ? 'Pause clip' : 'Play clip'}
        </button>
      </figcaption>
    </figure>
  );
}

function SectionHead({ id, title }: { id: string; title: string }) {
  return (
    <div className="border-t-[1.5px] border-ink pt-5">
      <h2 id={id} className="m-0 font-display text-[28px] font-semibold tracking-[-.02em] md:text-[40px]">{title}</h2>
    </div>
  );
}

function Kind({ children }: { children: ReactNode }) {
  return <p className="m-0 text-[15px] text-muted">{children}</p>;
}

function Work() {
  return (
    <section id="work" aria-labelledby="h-work" className="pt-24">
      <SectionHead id="h-work" title="Work" />

      <article id="oxford" aria-labelledby="h-oxford" className="grid items-start gap-x-12 gap-y-4 border-b border-line py-12 lg:grid-cols-[5fr_6fr]">
        <div>
          <Kind>{oxford.kind}</Kind>
          <h3 id="h-oxford" className={caseTitle}>{oxford.title}</h3>
        </div>
        <div className="grid gap-3">
          {oxford.body.map((p) => <p key={p} className="m-0">{p}</p>)}
          <p className="m-0 text-[15px] text-muted">{oxford.note}</p>
        </div>
      </article>

      <article id="kitties" aria-labelledby="h-kitties" className="border-b border-line py-12">
        <div className="mb-8 grid items-start gap-x-12 gap-y-4 lg:grid-cols-[5fr_6fr]">
          <div>
            <Kind>{kitties.kind}</Kind>
            <h3 id="h-kitties" className={caseTitle}>{kitties.title}</h3>
          </div>
          <div>
            <p className="m-0">{kitties.body}</p>
            <p className="m-0 mt-2 text-[15px] text-muted">{kitties.built}</p>
            <a className={`${btn} mt-5 bg-accent text-[#1A0C02]`} href={links.typingKitties}>
              {kitties.cta}
              <svg viewBox="0 0 16 16" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><path d="M5 11 11 5M6 5h5v5" /></svg>
            </a>
          </div>
        </div>
        <Player auto text={kitties.caption} />
      </article>

      <article id="transit" aria-labelledby="h-transit" className="grid gap-12 border-b border-line py-12 lg:grid-cols-[5fr_6fr]">
        <div>
          <Kind>{transit.kind}</Kind>
          <h3 id="h-transit" className={caseTitle}>{transit.title}</h3>
          <div className="mt-5 grid gap-3">{transit.body.map((p) => <p key={p} className="m-0">{p}</p>)}</div>
          <p className="m-0 mt-3">
            {transit.reportsLead}<i>{transit.reportsTitle}</i>:{' '}
            {transit.reports.map((r, i) => (
              <span key={r.href}>
                <a href={r.href} title={r.title}>{r.label}</a> ({r.year}){i < transit.reports.length - 2 ? ', ' : i === transit.reports.length - 2 ? ' and ' : '.'}
              </span>
            ))}
          </p>
          <p className="m-0 mt-5 text-[15px]"><a href={links.transitCode}>Server code on GitHub</a></p>
        </div>
        <figure className="m-0 grid justify-items-center self-start rounded-[6px] bg-surface p-6 sm:p-8">
          <TransitFigure />
          <figcaption className={`${caption} mt-5 justify-self-start`}>{transit.figure}</figcaption>
        </figure>
      </article>

      <div className="grid gap-x-12 gap-y-8 pt-12 md:grid-cols-2">
        <h3 className={`${caseTitle} md:col-span-2`}>Also</h3>
        {also.map((a) => (
          <div key={a.title}>
            <Kind>{a.meta}</Kind>
            <p className="m-0 mt-1 font-display text-[21px] font-semibold leading-snug">{a.title}</p>
            <p className="m-0 mt-2 max-w-[60ch] text-muted">{a.body}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

function Rows({ items }: { items: { when: string; role: string; org: string; note?: string }[] }) {
  return (
    <ol className="m-0 list-none p-0">
      {items.map((x) => (
        <li key={x.role} className="grid gap-x-8 gap-y-1 border-b border-line py-6 md:grid-cols-[13rem_1fr]">
          <span className="text-[15px] tabular-nums text-muted">{x.when}</span>
          <div>
            <h3 className="m-0 font-display text-[21px] font-semibold leading-snug">{x.role}</h3>
            <p className="m-0 text-[15px] text-muted">{x.org}</p>
            {x.note && <p className="m-0 mt-2 max-w-[62ch]">{x.note}</p>}
          </div>
        </li>
      ))}
    </ol>
  );
}

function Experience() {
  return (
    <section id="experience" aria-labelledby="h-exp" className="pt-24">
      <SectionHead id="h-exp" title="Experience" />
      <Rows items={experience} />
      <h3 className={`${caseTitle} mt-12`}>Education</h3>
      <Rows items={education} />
      <div className="grid gap-x-8 gap-y-1 py-6 md:grid-cols-[13rem_1fr]">
        <span className="text-[15px] text-muted">Tools I use most</span>
        <p className="m-0 max-w-[62ch]">{tools}</p>
      </div>
    </section>
  );
}

/** A closing section: heading in the left column, like Experience's dates. */
function SideSection({ id, hid, title, children, cat }: { id: string; hid: string; title: string; children: ReactNode; cat?: ReactNode }) {
  return (
    <section id={id} aria-labelledby={hid} className="pt-24">
      <div className="relative grid gap-x-8 gap-y-6 border-t-[1.5px] border-ink pt-5 md:grid-cols-[13rem_1fr]">
        {cat}
        <h2 id={hid} className="m-0 font-display text-[28px] font-semibold leading-[1.1] tracking-[-.02em] md:text-[40px]">{title}</h2>
        <div className="md:pt-2">{children}</div>
      </div>
    </section>
  );
}

function Email() {
  const [user, host] = EMAIL.split('@');
  return <>{user}@<wbr />{host}</>;
}

function About() {
  return (
    <SideSection id="about" hid="h-about" title="About">
      <div className="grid max-w-[58ch] gap-3 text-[21px] leading-[1.5]">
        {about.map((p) => <p key={p} className="m-0">{p}</p>)}
      </div>
    </SideSection>
  );
}

function Contact() {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try { await navigator.clipboard.writeText(EMAIL); setCopied(true); setTimeout(() => setCopied(false), 1800); } catch { /* the address is still there to select */ }
  };
  return (
    <SideSection id="contact" hid="h-contact" title="Contact" cat={<LedgeCat coat={2} darkCoat={5} mood="sleeper" place={CONTACT_CAT} face={1} />}>
      <div>
        <p className="m-0 text-[21px] text-muted">Email is the fastest way to reach me.</p>
        <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-3">
          <a href={`mailto:${EMAIL}`} className="font-display text-[21px] font-semibold tracking-[-.02em] underline-offset-[8px] md:text-[40px]"><Email /></a>
          <button type="button" onClick={copy} className="no-print inline-flex min-h-10 items-center rounded-[6px] border border-line-strong px-3.5 text-[15px] hover:border-ink">
            {copied ? 'Copied' : 'Copy'}
          </button>
          <span role="status" className="sr-only">{copied ? 'Email address copied' : ''}</span>
        </div>
        <ul className="m-0 mt-8 flex list-none flex-wrap gap-x-7 gap-y-3 p-0 text-[15px]">
          <li><a href={RESUME} type="application/pdf">Résumé (PDF)</a></li>
          <li><a href={links.github}>GitHub</a></li>
          <li><a href={links.linkedin}>LinkedIn</a></li>
          <li><a href={links.orcid}>ORCID</a></li>
          <li><a href={links.stackoverflow}>Stack Overflow</a></li>
        </ul>
      </div>
    </SideSection>
  );
}

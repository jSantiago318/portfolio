import { useEffect } from "react";
import { content } from "./content";
import { Masthead } from "./components/Masthead";
import { MetaNav } from "./components/MetaNav";
import { MobileSectionNav } from "./components/MobileSectionNav";
import { About } from "./components/About";
import { Experience } from "./components/Experience";
import { Projects } from "./components/Projects";
import { Awards } from "./components/Awards";
import { Skills } from "./components/Skills";
import { Education } from "./components/Education";
import { Contact } from "./components/Contact";
import { Reveal } from "./components/Reveal";
import { EasterEggs } from "./components/EasterEggs";
import { BackgroundFX } from "./components/BackgroundFX";
import { CommandPalette } from "./components/CommandPalette";
import { useScrollSpy } from "./hooks/useScrollSpy";

const NAV_IDS = content.nav.map((n) => n.id);

function App() {
  const active = useScrollSpy(NAV_IDS);

  // j / k to move between sections (ignores text inputs + modifier combos).
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key !== "j" && e.key !== "k") return;
      const el = document.activeElement as HTMLElement | null;
      if (el && (el.tagName === "INPUT" || el.tagName === "TEXTAREA" || el.isContentEditable)) return;
      const ids = NAV_IDS.filter((id) => document.getElementById(id));
      if (ids.length === 0) return;
      const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
      const mid = window.innerHeight * 0.25;
      let cur = -1;
      ids.forEach((id, idx) => {
        if (document.getElementById(id)!.getBoundingClientRect().top <= mid) cur = idx;
      });
      e.preventDefault();
      const next = e.key === "j" ? Math.min(cur + 1, ids.length - 1) : Math.max(cur - 1, 0);
      document
        .getElementById(ids[next])
        ?.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  // Honor a deep link (#section) on load.
  useEffect(() => {
    const id = window.location.hash.slice(1);
    if (!id) return;
    const el = document.getElementById(id);
    if (el) window.setTimeout(() => el.scrollIntoView({ block: "start" }), 0);
  }, []);

  return (
    <>
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-sm focus:bg-accent-2 focus:px-3 focus:py-2 focus:text-sm focus:text-white"
      >
        Skip to content
      </a>

      <div className="mx-auto w-full max-w-6xl px-5 sm:px-8">
        <Masthead />
        <MobileSectionNav active={active} />
        <div className="lg:grid lg:grid-cols-12 lg:gap-10">
          <main id="main" tabIndex={-1} className="focus:outline-none lg:col-span-8">
            <Reveal>
              <About />
            </Reveal>
            <Reveal>
              <Experience />
            </Reveal>
            <Reveal>
              <Projects />
            </Reveal>
            <Reveal>
              <Awards />
            </Reveal>
            <Reveal>
              <Skills />
            </Reveal>
            <Reveal>
              <Education />
            </Reveal>
            <Contact />
          </main>
          <aside className="hidden lg:col-span-3 lg:col-start-10 lg:block">
            <div className="sticky top-12 py-16">
              <MetaNav active={active} />
            </div>
          </aside>
        </div>
      </div>

      <CommandPalette />
      <EasterEggs />
      <BackgroundFX design="life" />
    </>
  );
}

export default App;

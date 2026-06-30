import { useEffect, useState } from "react";

const KONAMI = [
  "ArrowUp", "ArrowUp", "ArrowDown", "ArrowDown",
  "ArrowLeft", "ArrowRight", "ArrowLeft", "ArrowRight", "b", "a",
];

/** Hidden fun: a console greeting, the Konami code, and typed-word triggers. */
export function EasterEggs() {
  const [note, setNote] = useState(false); // Konami
  const [cat, setCat] = useState(false); // kitty
  const [frog, setFrog] = useState(false); // coqui
  const [wepa, setWepa] = useState(false); // wepa
  const [pride, setPride] = useState(false); // boricua / borinquen
  const [star, setStar] = useState(false); // estrella → seeds the lone star into Life

  useEffect(() => {
    const tag = "background:#be3d28;color:#f5f4f0;font:600 12px Inter,sans-serif;padding:3px 10px;";
    console.log("%c Joshua Santiago Ibarra ", tag);
    console.log(
      "%cYou opened the console. Hello there. ✶  Try the Konami code (↑ ↑ ↓ ↓ ← → ← → B A), or type: kitty",
      "color:#be3d28;",
    );
    console.log("%c…and if you're boricua, you already know what to type. 🇵🇷", "color:#888;");
    console.log("%c↳ source: https://github.com/jSantiago318", "color:#888;");
  }, []);

  useEffect(() => {
    let kIdx = 0;
    let buffer = "";

    function fire(setter: (v: boolean) => void, ms: number) {
      setter(true);
      window.setTimeout(() => setter(false), ms);
    }

    function onKey(e: KeyboardEvent) {
      const key = e.key.length === 1 ? e.key.toLowerCase() : e.key;

      // Konami → quiet corner
      if (key === KONAMI[kIdx]) {
        kIdx += 1;
        if (kIdx === KONAMI.length) {
          kIdx = 0;
          fire(setNote, 3000);
        }
      } else {
        kIdx = key === KONAMI[0] ? 1 : 0;
      }

      // Typed words
      if (/^[a-z]$/.test(key)) {
        buffer = (buffer + key).slice(-12);
        if (buffer.endsWith("coqui")) {
          buffer = "";
          fire(setFrog, 5200);
        } else if (buffer.endsWith("wepa")) {
          buffer = "";
          fire(setWepa, 3000);
        } else if (buffer.endsWith("borinquen") || buffer.endsWith("boricua")) {
          buffer = "";
          fire(setPride, 3200);
          window.dispatchEvent(new Event("pr-star"));
        } else if (buffer.endsWith("estrella")) {
          buffer = "";
          fire(setStar, 3200);
          window.dispatchEvent(new Event("pr-star"));
        } else if (buffer.endsWith("kitty")) {
          buffer = "";
          fire(setCat, 5000);
        }
      }
    }

    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <>
      {note && (
        <div className="pointer-events-none fixed inset-0 z-60 grid place-items-center" role="status" aria-live="polite">
          <span className="egg-note border border-border bg-surface px-7 py-5 font-display text-2xl text-text">
            ✶ you found a quiet corner
          </span>
        </div>
      )}

      {wepa && (
        <div className="pointer-events-none fixed inset-0 z-60 grid place-items-center" role="status" aria-live="polite">
          <span className="egg-note font-display text-5xl font-semibold text-accent sm:text-7xl">¡Wepa! 🇵🇷</span>
        </div>
      )}

      {frog && (
        <div className="frog" aria-hidden>
          🐸{" "}
          <span className="align-middle text-sm text-muted">co·quí</span>
        </div>
      )}

      {pride && (
        <div className="fixed bottom-6 left-1/2 z-60 -translate-x-1/2" role="status" aria-live="polite">
          <div className="egg-note border border-border bg-surface px-4 py-2 text-sm">
            🇵🇷 Boricua — desde Borinquen
          </div>
        </div>
      )}

      {star && (
        <div className="fixed bottom-6 left-1/2 z-60 -translate-x-1/2" role="status" aria-live="polite">
          <div className="egg-note border border-border bg-surface px-4 py-2 text-sm">
            ⭐ la estrella solitaria
          </div>
        </div>
      )}

      {cat && (
        <div className="fixed bottom-6 left-1/2 z-60 -translate-x-1/2" role="status" aria-live="polite">
          <a
            href="https://www.typingkitties.com"
            target="_blank"
            rel="noreferrer noopener"
            className="link inline-flex items-center gap-2 border border-border bg-surface px-4 py-2 text-sm"
          >
            🐱 you found the kitties → typingkitties.com
          </a>
        </div>
      )}
    </>
  );
}

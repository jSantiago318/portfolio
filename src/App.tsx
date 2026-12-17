// v6 (2026-12-16): a street corner in Puerto Rico at dusk. One screen on desktop: who he is,
// the résumé, and his three projects as shops on one street. Words live in content.ts.
import { useCallback, useState, type CSSProperties } from 'react';
import { EMAIL, MEDIA, RESUME, hero, hint, links, offClock, shops, timeline, weather } from './content';
import { Street } from './Street';

const STARS = [[812, 64], [905, 180], [968, 38], [1040, 292], [1096, 120], [1150, 402], [1188, 214], [1246, 58], [1290, 330], [1332, 150], [1398, 262], [1366, 420], [860, 384], [1004, 440]];

export function App() {
  const [lit, setLit] = useState(false);
  const [asleep, setAsleep] = useState(false);
  const toggleLights = useCallback(() => setLit((v) => !v), []);
  const toggleSleep = useCallback(() => setAsleep((v) => !v), []);

  return (
    <>
      <a className="skip" href="#work">Skip to the work</a>
      <header className="bar wrap">
        <a className="mark" href="/" aria-label="Joshua Santiago Ibarra, home">JSI</a>
        <nav aria-label="Site">
          <ul>
            <li><a href="#work">Work</a></li>
            <li><a href="#contact">Contact</a></li>
            <li><a href={RESUME}>Résumé (PDF)</a></li>
          </ul>
        </nav>
      </header>

      <main>
        <div className="sky">
          <svg className="stars" viewBox="0 0 1440 480" preserveAspectRatio="xMaxYMin slice" aria-hidden="true" focusable="false">
            {STARS.map(([x, y], i) => <rect key={i} x={x} y={y} width={i % 4 ? 2 : 3} height={i % 4 ? 2 : 3} fill="#FFF4E6" opacity={i % 3 ? 0.45 : 0.8} />)}
          </svg>
          <div className="wrap hello-wrap">
            <section className="hello" aria-labelledby="name">
              <p className="byline">{hero.byline}</p>
              <h1 id="name" translate="no">{hero.name}</h1>
              <p className="line">{hero.line}</p>
              <div className="acts">
                <a className="btn" href={RESUME}>Résumé (PDF)</a>
                <a href={`mailto:${EMAIL}`}>Email me</a>
                <a href={links.github}>GitHub</a>
              </div>
            </section>
            <button className="moon" type="button" aria-label="Street lights" aria-pressed={lit} onClick={toggleLights}><span /></button>
          </div>
        </div>

        <section id="work" className="work" aria-labelledby="work-h">
          <h2 id="work-h" className="sr-only">Work</h2>
          <div className="strip">
            <div className="street-row">
              <Street lit={lit} asleep={asleep} onLights={toggleLights} onSleep={toggleSleep} />
            </div>
            <div className="road">
              <ul className="shops">
                {shops.map((s) => (
                  <li key={s.id} className={`shop shop-${s.id}`}>
                    <a href={s.href}>
                      <b translate="no">{s.title}</b>
                      <span>{s.line}</span>
                      <i>{s.cta}</i>
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </div>
          <div className="wrap under">
            <p className="psst"><span className="by-keys">{hint.keys}</span><span className="by-touch">{hint.touch}</span></p>
            <button type="button" role="switch" aria-checked={asleep} className="sleep" onClick={toggleSleep}>
              <span className="knob" aria-hidden="true" />Let the cats sleep
            </button>
          </div>
        </section>
      </main>

      <footer id="contact" className="foot">
        <div className="wrap foot-grid">
          <div>
            <h2>Say hola <span className="nap" aria-hidden="true" style={{ '--coat': `url(${MEDIA}cats/cat-1.png)` } as CSSProperties} /></h2>
            <p className="email"><a href={`mailto:${EMAIL}`}>{EMAIL}</a></p>
            <ul className="elsewhere">
              <li><a href={links.github}>GitHub</a></li>
              <li><a href={links.linkedin}>LinkedIn</a></li>
              <li><a href={links.orcid}>ORCID</a></li>
              <li><a href={links.stackoverflow}>Stack Overflow</a></li>
            </ul>
          </div>
          <div className="about">
            <p>{timeline}</p>
            <p>{offClock}</p>
            <p className="weather">{weather}</p>
          </div>
        </div>
      </footer>
    </>
  );
}

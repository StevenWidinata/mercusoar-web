import Lenis from 'lenis';
import { lazy, Suspense, useEffect, useState } from 'react';
import { Nav } from './components/Nav';
import { PlayHint } from './components/PlayHint';
import { useI18n } from './i18n';
import { measureSections, pointer, prefersReducedMotion } from './state';
import { DOWNLOAD_URL } from './strings';

const SeaScene = lazy(() => import('./scene/SeaScene'));

function hasWebGL() {
  try {
    const c = document.createElement('canvas');
    return !!(c.getContext('webgl2') || c.getContext('webgl'));
  } catch {
    return false;
  }
}

function useSmoothScroll(reduced: boolean) {
  useEffect(() => {
    measureSections();
    const ro = new ResizeObserver(() => measureSections());
    ro.observe(document.body);
    document.fonts?.ready.then(measureSections);

    const onMove = (e: PointerEvent) => {
      pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.y = -(e.clientY / window.innerHeight) * 2 + 1;
      pointer.active = e.pointerType === 'mouse';
    };
    const onLeave = () => (pointer.active = false);
    window.addEventListener('pointermove', onMove, { passive: true });
    document.addEventListener('pointerleave', onLeave);

    let lenis: Lenis | undefined;
    if (!reduced) lenis = new Lenis({ lerp: 0.09, anchors: true, autoRaf: true });

    return () => {
      ro.disconnect();
      window.removeEventListener('pointermove', onMove);
      document.removeEventListener('pointerleave', onLeave);
      lenis?.destroy();
    };
  }, [reduced]);
}

export default function App() {
  const { t } = useI18n();
  const [reduced] = useState(prefersReducedMotion);
  const [webgl] = useState(hasWebGL);
  const [ready, setReady] = useState(false);
  useSmoothScroll(reduced);

  return (
    <>
      <a className="skip" href="#main">
        {t.skip}
      </a>
      <div className={`stage${ready ? ' stage--ready' : ''}`} aria-hidden="true">
        {webgl && (
          <Suspense fallback={null}>
            <SeaScene reduced={reduced} onReady={() => setReady(true)} />
          </Suspense>
        )}
      </div>

      <Nav />

      <main id="main">
        <section className="hero" id="top" data-scene>
          <div className="hero__copy">
            <h1>{t.hero.title}</h1>
            <p className="lede">{t.hero.lede}</p>
            <div className="actions">
              <a className="btn btn--primary" href={DOWNLOAD_URL}>
                <DownloadIcon />
                {t.hero.primary}
              </a>
              <a className="btn btn--quiet" href="#how">
                {t.hero.secondary}
              </a>
            </div>
            <p className="note">{t.hero.note}</p>
          </div>
        </section>

        <section className="panel panel--left" id="problem" data-scene>
          <h2>{t.sections.problem}</h2>
        </section>
        <section className="panel panel--right" id="how" data-scene>
          <h2>{t.sections.how}</h2>
        </section>
        <section className="panel panel--left" id="rules" data-scene>
          <h2>{t.sections.rules}</h2>
        </section>
        <section className="panel panel--center" id="download" data-scene>
          <h2>{t.sections.download}</h2>
        </section>
        <section className="panel panel--right" id="makers" data-scene>
          <h2>{t.sections.makers}</h2>
        </section>
        <section className="panel panel--left" id="competition" data-scene>
          <h2>{t.sections.competition}</h2>
        </section>
      </main>

      <footer className="footer" data-scene>
        <p>{t.footer.line}</p>
      </footer>

      {webgl && <PlayHint />}
    </>
  );
}

function DownloadIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M12 4v11" />
      <path d="m7 10 5 5 5-5" />
      <path d="M5 20h14" />
    </svg>
  );
}

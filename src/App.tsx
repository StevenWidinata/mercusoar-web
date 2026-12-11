import Lenis from 'lenis';
import { lazy, Suspense, useEffect, useState } from 'react';
import { Nav } from './components/Nav';
import { PlayHint } from './components/PlayHint';
import { useI18n } from './i18n';
import { isMobile, measureSections, pointer, prefersReducedMotion } from './state';
import { Competition, Download, Footer, How, Makers, Problem, Rules } from './components/Sections';
import { DownloadIcon } from './components/icons';
import { downloadHref, useRelease } from './useRelease';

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

    // "Deep" = past the hero and before the footer. CSS hides the Flare hint there,
    // and on phones dims the sea a little so text stays easy to read.
    const onScroll = () => {
      const vh = window.innerHeight;
      const max = document.documentElement.scrollHeight - vh;
      const deep = window.scrollY > vh * 0.55 && window.scrollY < max - vh * 0.7;
      document.documentElement.toggleAttribute('data-deep', deep);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });

    let lenis: Lenis | undefined;
    if (!reduced) lenis = new Lenis({ lerp: 0.09, anchors: true, autoRaf: true });

    return () => {
      ro.disconnect();
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('scroll', onScroll);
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
  const release = useRelease();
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
              <a className="btn btn--primary" href={downloadHref(release)}>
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

        <Problem />
        <How />
        <Rules />
        <Download />
        <Makers />
        <Competition />
      </main>

      <Footer />

      {webgl && !isMobile && <PlayHint />}
    </>
  );
}

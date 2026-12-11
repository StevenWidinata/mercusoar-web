import { useEffect, useState } from 'react';
import { useI18n, type Lang } from '../i18n';
import { DOWNLOAD_URL } from '../strings';
import { Logo } from './Logo';

export function Nav() {
  const { t, lang, setLang } = useI18n();
  const [solid, setSolid] = useState(false);

  useEffect(() => {
    const onScroll = () => setSolid(window.scrollY > 40);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <header className={`nav${solid ? ' nav--solid' : ''}`}>
      <a className="nav__brand" href="#top" aria-label={t.nav.home}>
        <Logo />
        <span>Mercusoar</span>
      </a>
      <nav className="nav__links" aria-label="Main">
        <a href="#how">{t.nav.how}</a>
        <a href="#download">{t.nav.download}</a>
        <a href="#makers">{t.nav.makers}</a>
      </nav>
      <div className="nav__end">
        <div className="lang" role="group" aria-label={t.nav.language}>
          {(['en', 'id'] as Lang[]).map((l) => (
            <button key={l} type="button" aria-pressed={lang === l} onClick={() => setLang(l)} lang={l}>
              {l.toUpperCase()}
            </button>
          ))}
        </div>
        <a className="btn btn--primary btn--small" href={DOWNLOAD_URL}>
          {t.nav.cta}
        </a>
      </div>
    </header>
  );
}

import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { en, id, type Strings } from './strings';

export type Lang = 'en' | 'id';
const KEY = 'mercusoar-lang';

function initialLang(): Lang {
  const fromUrl = new URLSearchParams(location.search).get('lang');
  if (fromUrl === 'en' || fromUrl === 'id') return fromUrl;
  try {
    const saved = localStorage.getItem(KEY);
    if (saved === 'en' || saved === 'id') return saved;
  } catch {
    /* storage blocked: fall through */
  }
  return navigator.language?.toLowerCase().startsWith('id') ? 'id' : 'en';
}

type Ctx = { lang: Lang; setLang: (l: Lang) => void; t: Strings };
const I18nContext = createContext<Ctx | null>(null);

export function I18nProvider({ children }: { children: ReactNode }) {
  const [lang, setLang] = useState<Lang>(initialLang);

  useEffect(() => {
    document.documentElement.lang = lang;
    const url = new URL(location.href);
    if (lang === 'id') url.searchParams.set('lang', 'id');
    else url.searchParams.delete('lang');
    history.replaceState(history.state, '', url);
    try {
      localStorage.setItem(KEY, lang);
    } catch {
      /* ignore */
    }
  }, [lang]);

  const value = useMemo(() => ({ lang, setLang, t: lang === 'id' ? id : en }), [lang]);
  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n() {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error('useI18n must be used inside I18nProvider');
  return ctx;
}

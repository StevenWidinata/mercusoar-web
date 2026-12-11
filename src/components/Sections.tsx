import { useI18n } from '../i18n';
import {
  CHECKSUMS_URL,
  DOWNLOAD_URL,
  FIGMA_URL,
  PROTOTYPE_URL,
  RELEASES_URL,
  REPO_URL,
  SITE_REPO_URL,
  SOURCE_URL,
} from '../strings';
import { useRelease } from '../useRelease';
import { DownloadIcon, ExternalIcon } from './icons';
import { Logo } from './Logo';

export function Problem() {
  const { t } = useI18n();
  const p = t.problem;
  return (
    <section className="section" id="problem" data-scene aria-labelledby="problem-title">
      <div className="col">
        <h2 id="problem-title">{p.title}</h2>
        <p className="lede">{p.lede}</p>
        <dl className="stats">
          {p.stats.map((s) => (
            <div key={s.value} className="stat">
              <dt>{s.value}</dt>
              <dd>{s.text}</dd>
            </div>
          ))}
        </dl>
        <p className="body">{p.assistants}</p>
        <p className="source">{p.source}</p>
      </div>
    </section>
  );
}

export function How() {
  const { t } = useI18n();
  const h = t.how;
  return (
    <section className="section" id="how" data-scene aria-labelledby="how-title">
      <div className="col col--wide col--right">
        <h2 id="how-title">{h.title}</h2>
        <p className="lede">{h.lede}</p>
        <ol className="steps">
          {h.steps.map((s, i) => (
            <li key={s.img} className="step">
              <div className="step__head">
                <span className="step__num" aria-hidden="true">
                  {i + 1}
                </span>
                <h3>{s.title}</h3>
              </div>
              <p className="body">{s.text}</p>
              <figure className="shot">
                <img
                  src={`/screens/${s.img}.webp`}
                  alt={s.alt}
                  width={1375}
                  height={900}
                  loading="lazy"
                  decoding="async"
                />
              </figure>
            </li>
          ))}
        </ol>
        <p className="source">{h.caption}</p>
      </div>
    </section>
  );
}

export function Rules() {
  const { t } = useI18n();
  const r = t.rules;
  return (
    <section className="section" id="rules" data-scene aria-labelledby="rules-title">
      <div className="col">
        <h2 id="rules-title">{r.title}</h2>
        <p className="lede">{r.lede}</p>
        <ul className="rules">
          {r.items.map((item) => (
            <li key={item.name} className="rule">
              <div className="rule__head">
                <h3>{item.name}</h3>
                <span className={`status${item.built ? ' status--built' : ''}`}>
                  <span className="status__dot" aria-hidden="true" />
                  {item.built ? r.built : r.planned}
                </span>
              </div>
              <p className="body">{item.text}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export function Download() {
  const { t, lang } = useI18n();
  const d = t.download;
  const release = useRelease();
  const date = new Intl.DateTimeFormat(lang === 'id' ? 'id-ID' : 'en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

  return (
    <section className="section section--center" id="download" data-scene aria-labelledby="download-title">
      <div className="col col--wide col--center">
        <h2 id="download-title">{d.title}</h2>
        <p className="lede">{d.lede}</p>

        <div className="get">
          {release.state === 'none' ? (
            <a className="btn btn--primary btn--large" href={SOURCE_URL}>
              {d.links.source}
            </a>
          ) : (
            <a className="btn btn--primary btn--large" href={DOWNLOAD_URL}>
              <DownloadIcon />
              {d.button}
            </a>
          )}
          <p className="get__meta" aria-live="polite">
            {release.state === 'loading' && <span>{d.checking}</span>}
            {release.state === 'ready' && (
              <>
                <span>
                  {d.version} {release.version}
                </span>
                {release.sizeMB !== null && (
                  <span>
                    {new Intl.NumberFormat(lang === 'id' ? 'id-ID' : 'en-GB', { maximumFractionDigits: 1 }).format(release.sizeMB)}
                    {'\u00a0'}MB
                  </span>
                )}
                <span>
                  {d.published} {date.format(release.published)}
                </span>
              </>
            )}
            {release.state === 'none' && <span>{d.noRelease}</span>}
            {release.state === 'error' && <span>{d.error}</span>}
          </p>
        </div>

        <div className="sheet">
          <h3>{d.stepsTitle}</h3>
          <ol className="install">
            {d.steps.map((s) => (
              <li key={s}>{s}</li>
            ))}
          </ol>
        </div>

        <h3 className="more__title">{d.more}</h3>
        <ul className="links">
          <li>
            <a href={RELEASES_URL}>
              {d.links.releases}
              <ExternalIcon />
            </a>
          </li>
          <li>
            <a href={CHECKSUMS_URL}>
              {d.links.checksums}
              <ExternalIcon />
            </a>
          </li>
          <li>
            <a href={SOURCE_URL}>
              {d.links.source}
              <ExternalIcon />
            </a>
          </li>
          <li>
            <a href={PROTOTYPE_URL}>
              {d.links.prototype}
              <ExternalIcon />
            </a>
          </li>
          <li>
            <a href={FIGMA_URL}>
              {d.links.figma}
              <ExternalIcon />
            </a>
          </li>
        </ul>
      </div>
    </section>
  );
}

const FISH = ['#13a89e', '#6aaec0', '#9cc4d6', '#4f8fae'];

/** A low-poly fish, the same shape as the ones in the sea. */
function FishMark({ color }: { color: string }) {
  return (
    <svg className="fishmark" viewBox="0 0 64 40" width="64" height="40" aria-hidden="true" focusable="false">
      <path d="M4 20 L18 6 L18 34 Z" fill={color} opacity="0.7" />
      <path d="M16 20 L34 6 L60 20 Z" fill={color} />
      <path d="M16 20 L60 20 L34 33 Z" fill={color} opacity="0.78" />
      <circle cx="49" cy="17" r="2" fill="#071a33" />
    </svg>
  );
}

export function Makers() {
  const { t } = useI18n();
  const m = t.makers;
  return (
    <section className="section" id="makers" data-scene aria-labelledby="makers-title">
      <div className="col col--right">
        <h2 id="makers-title">{m.title}</h2>
        <p className="lede">{m.lede}</p>
        <ul className="makers">
          {m.people.map((p, i) => (
            <li key={p.name} className="maker">
              <FishMark color={FISH[i]} />
              <div>
                <p className="maker__name">{p.name}</p>
                <p className="maker__role">{p.role}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export function Competition() {
  const { t } = useI18n();
  const c = t.competition;
  return (
    <section className="section" id="competition" data-scene aria-labelledby="competition-title">
      <div className="col col--wide">
        <h2 id="competition-title">{c.title}</h2>
        <p className="lede">{c.lede}</p>
        <div className="sheet sheet--split">
          <div>
            <h3>{c.timelineTitle}</h3>
            <ol className="timeline">
              {c.timeline.map((e) => (
                <li key={e.date}>
                  <span className="timeline__date">{e.date}</span>
                  <span>{e.text}</span>
                </li>
              ))}
            </ol>
          </div>
          <div>
            <h3>{c.nextTitle}</h3>
            <ul className="next">
              {c.next.map((n) => (
                <li key={n}>{n}</li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}

export function Footer() {
  const { t } = useI18n();
  return (
    <footer className="footer" data-scene>
      <div className="footer__inner">
        <a className="footer__top" href="#top">
          {t.footer.top}
        </a>
        <div className="footer__row">
          <p className="footer__brand">
            <Logo size={24} />
            <span>{t.footer.line}</span>
          </p>
          <ul className="footer__links">
            <li>
              <a href={REPO_URL}>{t.footer.code}</a>
            </li>
            <li>
              <a href={PROTOTYPE_URL}>{t.download.links.prototype}</a>
            </li>
            <li>
              <a href={SITE_REPO_URL}>{t.footer.site}</a>
            </li>
          </ul>
        </div>
      </div>
    </footer>
  );
}

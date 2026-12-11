import { useSyncExternalStore } from 'react';
import { useI18n } from '../i18n';
import { flareButton, flareCount } from '../state';

const touch = typeof window !== 'undefined' && window.matchMedia('(hover: none)').matches;

/** Bottom-left: a button that sends a Flare (for keyboard and screen readers too), the hint, and the visitor's count. */
export function PlayHint() {
  const { t } = useI18n();
  const count = useSyncExternalStore(flareCount.subscribe, flareCount.get, () => 0);

  return (
    <div className="play">
      <button type="button" className="play__btn" onClick={() => flareButton.press()}>
        <span className="play__dot" aria-hidden="true" />
        {t.play.button}
      </button>
      <span className="play__hint">{touch ? t.play.hintTouch : t.play.hint}</span>
      <span className="play__count" aria-live="polite">
        {count > 0 && (
          <>
            {t.play.counter}: <b>{count}</b>
          </>
        )}
      </span>
    </div>
  );
}

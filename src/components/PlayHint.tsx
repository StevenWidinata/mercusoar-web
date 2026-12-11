import { useSyncExternalStore } from 'react';
import { useI18n } from '../i18n';
import { flareCount } from '../state';

const touch = typeof window !== 'undefined' && window.matchMedia('(hover: none)').matches;

/** Bottom-left invitation to play, and the visitor's own Flare count. */
export function PlayHint() {
  const { t } = useI18n();
  const count = useSyncExternalStore(flareCount.subscribe, flareCount.get, () => 0);

  return (
    <div className="play">
      <span className="play__dot" aria-hidden="true" />
      <span>{touch ? t.play.hintTouch : t.play.hint}</span>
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

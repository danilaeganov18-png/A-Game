import { AchievementToast } from '../game/types';

interface AchievementToastStackProps {
  toasts: AchievementToast[];
}

export function AchievementToastStack({ toasts }: AchievementToastStackProps) {
  if (toasts.length === 0) return null;

  return (
    <div
      className="pointer-events-none fixed right-5 bottom-16 z-40 flex flex-col items-end gap-2 sm:bottom-20"
      aria-live="polite"
      data-testid="achievement-toast-stack"
    >
      {toasts.slice(-3).map((t) => (
        <div
          key={t.uid}
          data-testid="achievement-toast"
          className="hud-card flex w-[min(300px,86vw)] items-start gap-2.5 rounded-xl border-2 px-3.5 py-2.5 text-left shadow-[0_4px_0_var(--card-shadow)]"
          style={{ borderColor: t.accent }}
        >
          <div
            className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-white"
            style={{ backgroundColor: t.accent }}
            aria-hidden="true"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
              <path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6" />
              <path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18" />
              <path d="M4 22h16" />
              <path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22" />
              <path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22" />
              <path d="M18 2H6v7a6 6 0 0 0 12 0V2Z" />
            </svg>
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[10px] font-extrabold uppercase tracking-wide" style={{ color: t.accent }}>
                {t.tierLabel ?? 'Достижение'}
              </span>
              {typeof t.pointsCi === 'number' && t.pointsCi > 0 && (
                <span
                  className="shrink-0 font-mono text-[11px] font-extrabold tabular"
                  style={{ color: t.accent }}
                >
                  +{t.pointsCi} Ci
                </span>
              )}
            </div>
            <div className="text-sm font-extrabold leading-tight text-[var(--ink)]">{t.title}</div>
            <div className="mt-0.5 text-[11px] font-semibold leading-snug text-[var(--ink-soft)]">
              {t.subtitle}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

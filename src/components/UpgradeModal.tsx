import { UpgradeChoice, UpgradeId } from '../game/types';

interface UpgradeModalProps {
  wave: number;
  choices: UpgradeChoice[];
  onPick: (id: UpgradeId) => void;
}

function UpgradeIcon({ id, accent }: { id: UpgradeId; accent: string }) {
  return (
    <svg width="42" height="42" viewBox="0 0 42 42" aria-hidden="true">
      <rect x="2" y="2" width="38" height="38" rx="9" fill="var(--surface-muted)" stroke="var(--card-border)" strokeWidth="2.4" />
      {id === 'damage' && (
        <g>
          <path d="M21 8l9 10h-5v14h-8V18h-5L21 8z" fill={accent} stroke="var(--card-border)" strokeWidth="2.2" strokeLinejoin="round" />
        </g>
      )}
      {id === 'fireRate' && (
        <g>
          <path d="M23 7L12 22h8l-2 13 12-16h-8l1-12z" fill={accent} stroke="var(--card-border)" strokeWidth="2.2" strokeLinejoin="round" />
        </g>
      )}
      {id === 'multishot' && (
        <g>
          <circle cx="13" cy="14" r="4" fill={accent} stroke="var(--card-border)" strokeWidth="2" />
          <circle cx="21" cy="11" r="4" fill={accent} stroke="var(--card-border)" strokeWidth="2" />
          <circle cx="29" cy="14" r="4" fill={accent} stroke="var(--card-border)" strokeWidth="2" />
          <path d="M13 18l8 12M21 15v15M29 18l-8 12" stroke="var(--card-border)" strokeWidth="2.4" strokeLinecap="round" />
        </g>
      )}
      {id === 'magazine' && (
        <g>
          <rect x="11" y="12" width="5.5" height="18" rx="1.5" fill={accent} stroke="var(--card-border)" strokeWidth="2" />
          <rect x="18.25" y="12" width="5.5" height="18" rx="1.5" fill={accent} stroke="var(--card-border)" strokeWidth="2" />
          <rect x="25.5" y="12" width="5.5" height="18" rx="1.5" fill={accent} stroke="var(--card-border)" strokeWidth="2" />
        </g>
      )}
      {id === 'reload' && (
        <g fill="none" strokeLinecap="round" strokeLinejoin="round">
          <path d="M30 16A10 10 0 1 0 31 23" stroke={accent} strokeWidth="3.8" />
          <path d="M26 11l5 5-6 2" stroke="var(--card-border)" strokeWidth="2.4" />
        </g>
      )}
      {id === 'pierce' && (
        <g>
          <line x1="7" y1="21" x2="34" y2="21" stroke="var(--card-border)" strokeWidth="3" strokeLinecap="round" />
          <rect x="13" y="14" width="9" height="14" rx="2" fill={accent} stroke="var(--card-border)" strokeWidth="2" opacity="0.85" />
          <path d="M29 15l6 6-6 6" fill={accent} stroke="var(--card-border)" strokeWidth="2.2" strokeLinejoin="round" />
        </g>
      )}
      {id === 'vitality' && (
        <g>
          <path
            d="M21 31s-9-5.6-11.4-10.9C7.8 16.2 10 12 14.3 12c2.5 0 4.5 1.3 6.7 3.7 2.2-2.4 4.2-3.7 6.7-3.7 4.3 0 6.5 4.2 4.7 8.1C30 25.4 21 31 21 31z"
            fill={accent}
            stroke="var(--card-border)"
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
        </g>
      )}
      {id === 'crit' && (
        <g>
          <path
            d="M21 7l3.6 8.2L33 13l-5.6 7.4L33 27l-8.8-1.4L21 34l-3.2-8.4L9 27l5.6-6.6L9 13l8.4 2.2L21 7z"
            fill={accent}
            stroke="var(--card-border)"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <circle cx="21" cy="20.5" r="3" fill="#FEF08A" stroke="var(--card-border)" strokeWidth="1.5" />
        </g>
      )}
    </svg>
  );
}

export function UpgradeModal({ wave, choices, onPick }: UpgradeModalProps) {
  return (
    <div
      className="fixed inset-0 z-20 flex items-center justify-center bg-[var(--overlay-dim)] p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="upgrade-modal-title"
    >
      <div className="w-full max-w-2xl text-center">
        <h2
          id="upgrade-modal-title"
          className="text-stroke-paper text-3xl font-extrabold tracking-tight text-[var(--ink)] sm:text-4xl"
        >
          Волна {wave} · Улучши пушку
        </h2>
        <p className="mt-1.5 text-sm font-semibold text-[var(--ink)] text-stroke-paper">
          Выбери одно улучшение (клик или клавиши 1–3)
        </p>

        <div className="mt-6 grid grid-cols-1 gap-3.5 sm:grid-cols-3">
          {choices.map((choice, idx) => (
            <button
              key={choice.id}
              type="button"
              data-upgrade-id={choice.id}
              onClick={() => onPick(choice.id)}
              className="hud-card btn-ink flex cursor-pointer flex-col items-center rounded-xl p-5 text-center transition-colors hover:bg-[var(--surface-hover)]"
            >
              <span className="font-mono text-xs font-bold text-[var(--ink-soft)]">
                [{idx + 1}] · Ур. {choice.currentLevel} → {choice.currentLevel + 1}
              </span>

              <div className="my-3">
                <UpgradeIcon id={choice.id} accent={choice.accent} />
              </div>

              <div className="text-lg font-extrabold tracking-tight text-[var(--ink)]">
                {choice.title}
              </div>

              <div
                className="mt-1 text-sm font-bold"
                style={{ color: choice.accent }}
              >
                {choice.effectText}
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

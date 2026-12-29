import { useState } from 'react';
import {
  getAchievementSummary,
  getTierProgressMeta,
  ONE_TIME_ACHIEVEMENTS,
  OneTimeAchievementDef,
  TIER_COLORS,
  TIER_LABELS,
  TIERED_ACHIEVEMENTS,
  TieredAchievementDef,
} from '../game/achievements';
import { AchievementProgress } from '../game/types';

interface AchievementsTabProps {
  progress: AchievementProgress;
  inModal?: boolean;
}

type FilterMode = 'all' | 'tiered' | 'oneshot';

function AchievementIcon({
  icon,
  color,
  size = 18,
}: {
  icon: TieredAchievementDef['icon'] | OneTimeAchievementDef['icon'];
  color: string;
  size?: number;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke={color}
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {icon === 'sword' && (
        <>
          <path d="M14.5 17.5 3 6V3h3l11.5 11.5" />
          <path d="m13 19 6-6" />
          <path d="m16 16 4 4" />
          <path d="m19 21 2-2" />
        </>
      )}
      {icon === 'medkit' && (
        <>
          <rect x="3" y="5" width="18" height="14" rx="3" />
          <path d="M12 9v6" />
          <path d="M9 12h6" />
        </>
      )}
      {icon === 'spark' && (
        <path d="M12 2l2.6 6.4L21 11l-6.4 2.6L12 20l-2.6-6.4L3 11l6.4-2.6L12 2Z" />
      )}
      {icon === 'hazard' && (
        <>
          <path d="M12 3 2.5 19.5h19L12 3Z" />
          <path d="M12 9.5v4" />
          <circle cx="12" cy="16.4" r="0.6" fill={color} />
        </>
      )}
      {icon === 'dash' && (
        <>
          <path d="M4 12h11" />
          <path d="m11 6 6 6-6 6" />
          <path d="M3 7h4" />
          <path d="M3 17h4" />
        </>
      )}
      {icon === 'base' && (
        <>
          <rect x="7" y="3" width="10" height="18" rx="2" />
          <circle cx="12" cy="8.5" r="2" />
          <circle cx="12" cy="15.5" r="2" />
          <path d="M2 8.5h5M2 15.5h5" />
        </>
      )}
      {icon === 'fire' && (
        <path d="M12 2c2.5 3.2 6 5.5 6 10.5a6 6 0 1 1-12 0c0-2.7 1.4-4.8 3-6.5.2 2 1.2 3 2 3.2-.6-2.8 0-5.4 1-7.2Z" />
      )}
      {icon === 'skull' && (
        <>
          <circle cx="12" cy="10.5" r="6.5" />
          <path d="M9 17v3h6v-3" />
          <circle cx="9.8" cy="10" r="1.1" fill={color} />
          <circle cx="14.2" cy="10" r="1.1" fill={color} />
        </>
      )}
      {icon === 'matryoshka' && (
        <>
          <rect x="4" y="4" width="16" height="16" rx="3" />
          <rect x="8.5" y="8.5" width="7" height="7" rx="1.5" />
        </>
      )}
      {icon === 'bomb' && (
        <>
          <circle cx="11" cy="14" r="6.5" />
          <path d="M15.5 9.5 18 7" />
          <path d="m17 3 1.5 2M21 6l-2 .5M19.5 9.5 21 11" />
        </>
      )}
      {icon === 'clock' && (
        <>
          <circle cx="12" cy="12" r="8.5" />
          <path d="M12 7.5V12l3 2" />
        </>
      )}
      {icon === 'combo' && (
        <>
          <path d="M13 2 4 14h7l-1 8 9-12h-7l1-8Z" />
        </>
      )}
      {icon === 'shield' && (
        <>
          <path d="M12 3 5 6v5.5c0 4.2 3 7.6 7 9.5 4-1.9 7-5.3 7-9.5V6l-7-3Z" />
          <path d="m9 12 2 2 4-4" />
        </>
      )}
      {icon === 'heart' && (
        <path d="M12 20s-7-4.5-7-9.8A4.2 4.2 0 0 1 12 7a4.2 4.2 0 0 1 7 3.2C19 15.5 12 20 12 20Z" />
      )}
      {icon === 'eye' && (
        <>
          <path d="M2.5 12S6 6 12 6s9.5 6 9.5 6-3.5 6-9.5 6-9.5-6-9.5-6Z" />
          <circle cx="12" cy="12" r="2.6" />
        </>
      )}
    </svg>
  );
}

export function AchievementsTab({ progress, inModal = false }: AchievementsTabProps) {
  const [filter, setFilter] = useState<FilterMode>('all');
  const summary = getAchievementSummary(progress);
  const overallPct = Math.round((summary.unlockedCount / Math.max(1, summary.totalCount)) * 100);

  return (
    <div
      data-testid="achievements-panel"
      className={
        inModal
          ? 'flex max-h-[68vh] w-full flex-col text-left'
          : 'hud-card mt-4 flex max-h-[54vh] w-[min(600px,94vw)] flex-col rounded-xl p-4 text-left'
      }
    >
      {/* Summary header */}
      <div className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-b border-[var(--card-border)]/15 pb-3">
        <div>
          <div className="flex flex-wrap items-baseline gap-2.5">
            {!inModal && (
              <h2 className="text-base font-extrabold tracking-tight text-[var(--ink)]">
                Достижения
              </h2>
            )}
            <span
              data-testid="achievements-ci-total"
              className="rounded-md border border-[#D97706]/45 bg-[#D97706]/12 px-2 py-0.5 font-mono text-xs font-extrabold text-[#B45309] tabular dark:text-[#FBBF24]"
            >
              {summary.earnedCi} / {summary.totalCi} Ci
            </span>
          </div>
          <p className="mt-1 text-xs font-semibold text-[var(--ink-soft)] tabular">
            Открыто <span className="font-mono font-bold text-[var(--ink)]">{summary.unlockedCount}</span> из{' '}
            <span className="font-mono font-bold text-[var(--ink)]">{summary.totalCount}</span>{' '}
            ({overallPct}%)
          </p>
        </div>

        <div
          className="inline-flex items-center gap-1 rounded-lg border border-[var(--card-border)]/30 bg-[var(--surface-muted)] p-0.5"
          role="group"
          aria-label="Фильтр достижений"
        >
          {([
            ['all', 'Все'],
            ['tiered', 'Градации'],
            ['oneshot', 'Особые'],
          ] as const).map(([id, label]) => {
            const active = filter === id;
            return (
              <button
                key={id}
                type="button"
                data-ach-filter={id}
                aria-pressed={active}
                onClick={() => setFilter(id)}
                className={`cursor-pointer rounded-md px-2.5 py-1 text-[11px] font-bold transition-colors ${
                  active
                    ? 'bg-[var(--ink)] text-[var(--card-bg)]'
                    : 'text-[var(--ink-soft)] hover:text-[var(--ink)]'
                }`}
              >
                {label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Overall progress bar */}
      <div className="mt-2.5 h-2 w-full shrink-0 overflow-hidden rounded-full border border-[var(--card-border)]/40 bg-[var(--surface-muted)]">
        <div
          className="h-full bg-[#2563EB] transition-all duration-300"
          style={{ width: `${overallPct}%` }}
        />
      </div>

      {/* Scrollable achievements list */}
      <div className="mt-3 flex flex-col gap-3 overflow-y-auto pr-1">
        {(filter === 'all' || filter === 'tiered') && (
          <section>
            <h3 className="mb-1.5 text-[11px] font-extrabold uppercase tracking-wide text-[var(--ink-soft)]">
              Накопительные (с градациями)
            </h3>
            <div className="grid grid-cols-1 gap-2">
              {TIERED_ACHIEVEMENTS.map((def) => {
                const val = progress.stats[def.id] ?? 0;
                const meta = getTierProgressMeta(val, def.thresholds);
                const maxed = meta.level >= meta.maxLevel;
                const tierColor = TIER_COLORS[meta.level];
                const tierLabel = TIER_LABELS[meta.level];
                return (
                  <div
                    key={def.id}
                    data-ach-tiered={def.id}
                    className="flex items-start gap-3 rounded-lg border border-[var(--card-border)]/25 bg-[var(--surface-muted)]/75 px-3 py-2.5"
                  >
                    <div
                      className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[var(--card-border)]/25 bg-[var(--card-bg)]"
                    >
                      <AchievementIcon icon={def.icon} color={meta.level > 0 ? def.accent : '#64748B'} />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <span className="text-sm font-extrabold text-[var(--ink)]">{def.title}</span>
                        <span
                          className="font-mono text-[11px] font-bold"
                          style={{ color: tierColor }}
                        >
                          {tierLabel}
                        </span>
                      </div>
                      <p className="text-[11px] font-medium text-[var(--ink-soft)]">{def.description}</p>

                      {/* Progress bar + tier steps */}
                      <div className="mt-1.5 flex items-center gap-2">
                        <div className="h-2 flex-1 overflow-hidden rounded-full border border-[var(--card-border)]/35 bg-[var(--card-bg)]">
                          <div
                            className="h-full transition-all duration-300"
                            style={{
                              width: `${meta.pct}%`,
                              backgroundColor: meta.level > 0 ? def.accent : '#64748B',
                            }}
                          />
                        </div>
                        <span className="shrink-0 font-mono text-[11px] font-bold text-[var(--ink)] tabular">
                          {maxed ? `${val} / ${def.thresholds[3]}` : `${val} / ${meta.nextThreshold}`}
                        </span>
                      </div>

                      {/* 4 tier pips with Ci rewards */}
                      <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                        {def.thresholds.map((t, idx) => {
                          const earned = meta.level >= idx + 1;
                          const ci = def.pointsCi[idx];
                          return (
                            <span
                              key={t}
                              className={`inline-flex items-center gap-1 rounded px-1.5 py-0.5 font-mono text-[10px] font-bold tabular ${
                                earned
                                  ? 'border border-[var(--card-border)]/45 bg-[var(--card-bg)] text-[var(--ink)]'
                                  : 'bg-[var(--card-bg)]/45 text-[var(--ink-soft)]/80'
                              }`}
                            >
                              <span
                                className="inline-block h-1.5 w-1.5 rounded-full"
                                style={{ backgroundColor: earned ? TIER_COLORS[idx + 1] : 'currentColor' }}
                              />
                              <span>{t}</span>
                              <span className="opacity-70">· {ci} Ci</span>
                            </span>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {(filter === 'all' || filter === 'oneshot') && (
          <section>
            <h3 className="mb-1.5 text-[11px] font-extrabold uppercase tracking-wide text-[var(--ink-soft)]">
              Особые (единоразовые)
            </h3>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {ONE_TIME_ACHIEVEMENTS.map((def) => {
                const earned = Boolean(progress.unlocked[def.id]);
                return (
                  <div
                    key={def.id}
                    data-ach-onetime={def.id}
                    data-earned={earned ? 'true' : 'false'}
                    className={`flex items-start gap-2.5 rounded-lg border px-3 py-2 transition-colors ${
                      earned
                        ? 'border-[var(--card-border)]/50 bg-[var(--card-bg)]'
                        : 'border-[var(--card-border)]/20 bg-[var(--surface-muted)]/60 opacity-75'
                    }`}
                  >
                    <div
                      className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[var(--card-border)]/25"
                      style={{
                        backgroundColor: earned ? `${def.accent}18` : 'var(--surface-muted)',
                      }}
                    >
                      <AchievementIcon icon={def.icon} color={earned ? def.accent : '#64748B'} size={16} />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-1.5">
                        <span className="text-[13px] font-extrabold leading-tight text-[var(--ink)]">
                          {def.title}
                        </span>
                        <span
                          className="inline-flex shrink-0 items-center gap-1 font-mono text-[10px] font-extrabold tabular"
                          style={{ color: earned ? def.accent : 'var(--ink-soft)' }}
                        >
                          {def.pointsCi} Ci
                          {earned && (
                            <svg
                              width="13"
                              height="13"
                              viewBox="0 0 24 24"
                              fill="none"
                              stroke="#10B981"
                              strokeWidth="3"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              aria-label="Открыто"
                            >
                              <path d="m5 12 5 5L20 7" />
                            </svg>
                          )}
                        </span>
                      </div>
                      <p className="mt-0.5 text-[11px] font-medium leading-snug text-[var(--ink-soft)]">
                        {def.description}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}

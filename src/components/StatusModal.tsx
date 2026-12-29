import { useState } from 'react';
import { AdminAuthState, AdminOverrides, GameLogEntry } from '../game/adminConsole';
import { DIFFICULTY_SPECS, MODE_SPECS } from '../game/constants';
import {
  BuffKind,
  CubeKind,
  DifficultyId,
  EndRunSnapshot,
  GameMode,
  RecentGameEntry,
  ThemeMode,
  TrapKind,
  VisualThemeId,
} from '../game/types';
import { VISUAL_THEME_ORDER, VISUAL_THEMES } from '../game/visualThemes';
import { AdminConsole } from './AdminConsole';
import { RecentGamesList } from './RecentGamesList';

interface StatusModalProps {
  mode: 'paused' | 'gameover';
  endSnapshot: EndRunSnapshot | null;
  recentGames: RecentGameEntry[];
  gameMode: GameMode;
  difficulty: DifficultyId;
  theme: ThemeMode;
  visualTheme: VisualThemeId;
  onGameModeChange: (mode: GameMode) => void;
  onDifficultyChange: (difficulty: DifficultyId) => void;
  onVisualThemeChange: (next: VisualThemeId) => void;
  onResume: () => void;
  onRestart: () => void;
  onToTitle: () => void;
  onDownloadHtml: () => void;
  adminAuth: AdminAuthState;
  adminTainted: boolean;
  onConsumeConsoleEntry: () => boolean;
  onAdminVerified: () => void;
  onAdminLogout: () => void;
  adminOverrides: AdminOverrides;
  onChangeAdminOverrides: (next: AdminOverrides) => void;
  onAdminSpawnBuff: (kind: BuffKind) => void;
  onAdminApplyBuff: (kind: BuffKind) => void;
  onAdminSpawnTrap: (kind: TrapKind) => void;
  onAdminApplyDebuff: (kind: TrapKind) => void;
  onAdminSpawnEnemy: (kind: CubeKind) => void;
  logs: GameLogEntry[];
  onClearLogs: () => void;
}

const MODE_ORDER: GameMode[] = ['survival', 'defense', 'attack'];
const DIFF_ORDER: DifficultyId[] = ['easy', 'normal', 'hard', 'impossible', 'custom'];

function formatTime(seconds: number): string {
  const s = Math.max(0, Math.floor(seconds));
  const m = Math.floor(s / 60);
  const rem = s % 60;
  return `${m}:${String(rem).padStart(2, '0')}`;
}

export function StatusModal({
  mode,
  endSnapshot,
  recentGames,
  gameMode,
  difficulty,
  theme,
  visualTheme,
  onGameModeChange,
  onDifficultyChange,
  onVisualThemeChange,
  onResume,
  onRestart,
  onToTitle,
  onDownloadHtml,
  adminAuth,
  adminTainted,
  onConsumeConsoleEntry,
  onAdminVerified,
  onAdminLogout,
  adminOverrides,
  onChangeAdminOverrides,
  onAdminSpawnBuff,
  onAdminApplyBuff,
  onAdminSpawnTrap,
  onAdminApplyDebuff,
  onAdminSpawnEnemy,
  logs,
  onClearLogs,
}: StatusModalProps) {
  const isPause = mode === 'paused';
  const isDark = theme === 'dark';
  const [consoleOpen, setConsoleOpen] = useState(false);
  const [consoleUnlocked, setConsoleUnlocked] = useState(false);

  const handleToggleConsole = () => {
    if (!consoleOpen) {
      const ok = onConsumeConsoleEntry();
      setConsoleUnlocked(ok);
      setConsoleOpen(true);
    } else {
      setConsoleOpen(false);
    }
  };

  const modeBadgeColor =
    endSnapshot?.difficulty === 'impossible'
      ? 'text-[#E11D48]'
      : endSnapshot?.difficulty === 'custom'
        ? 'text-[#8B5CF6]'
        : 'text-[var(--ink)]';

  return (
    <div
      className="fixed inset-0 z-20 flex items-center justify-center bg-[var(--overlay-dim)] p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="status-modal-title"
    >
      <div
        className={`hud-card max-h-[92vh] w-full overflow-y-auto rounded-xl p-6 text-center shadow-[0_6px_0_var(--card-shadow)] ${
          isPause ? (consoleOpen ? 'max-w-xl' : 'max-w-sm') : 'max-w-lg'
        }`}
      >
        <div className={isPause && consoleOpen ? 'mb-3 flex items-center justify-between gap-2' : ''}>
          <h2
            id="status-modal-title"
            className={`${isPause && consoleOpen ? 'text-xl' : 'text-3xl'} font-extrabold tracking-tight ${
              !isPause && endSnapshot?.victory ? 'text-[#10B981]' : 'text-[var(--ink)]'
            }`}
          >
            {isPause
              ? consoleOpen
                ? 'Служебная консоль'
                : 'Пауза'
              : endSnapshot?.victory
                ? 'Победа!'
                : endSnapshot?.mode === 'defense'
                  ? 'Дом разрушен'
                  : 'Конец игры'}
          </h2>
          {isPause && consoleOpen && (
            <button
              type="button"
              onClick={() => setConsoleOpen(false)}
              className="btn-ink cursor-pointer rounded-md border border-[var(--card-border)]/30 px-2.5 py-1 text-xs font-bold text-[var(--ink-soft)] hover:bg-[var(--surface-hover)] hover:text-[var(--ink)]"
            >
              ← Пауза
            </button>
          )}
        </div>

        {!isPause && endSnapshot && (
          <>
            {endSnapshot.adminTainted && (
              <p
                data-testid="gameover-tainted-notice"
                className="mt-2 rounded-md border border-[#D97706] bg-[#FEF3C7] px-3 py-1.5 text-xs font-bold text-[#92400E]"
              >
                Консольный раунд — рекорд, рейтинг и достижения не засчитаны.
              </p>
            )}
            {endSnapshot.isNewBest && !endSnapshot.adminTainted && (
              <p className="mt-1 text-xs font-bold text-[#3B82F6]">
                Новый рекорд!
              </p>
            )}

            {/* Primary KPI row */}
            <div className="mt-4 grid grid-cols-3 gap-2.5 text-center">
              <div className="rounded-lg border-2 border-[var(--card-border)] bg-[var(--surface-muted)] px-2 py-2.5">
                <div className="text-[10px] font-bold tracking-wider text-[var(--ink-soft)]">
                  СЧЁТ
                </div>
                <div className="mt-0.5 font-mono text-xl font-bold text-[var(--ink)] tabular">
                  {endSnapshot.score}
                </div>
              </div>

              <div className="rounded-lg border-2 border-[var(--card-border)] bg-[var(--surface-muted)] px-2 py-2.5">
                <div className="text-[10px] font-bold tracking-wider text-[var(--ink-soft)]">
                  РЕКОРД
                </div>
                <div className="mt-0.5 font-mono text-xl font-bold text-[#3B82F6] tabular">
                  {endSnapshot.bestScore}
                </div>
              </div>

              <div className="rounded-lg border-2 border-[var(--card-border)] bg-[var(--surface-muted)] px-2 py-2.5">
                <div className="text-[10px] font-bold tracking-wider text-[var(--ink-soft)]">
                  ВОЛНА
                </div>
                <div className="mt-0.5 font-mono text-xl font-bold text-[var(--ink)] tabular">
                  {endSnapshot.wave}
                </div>
              </div>
            </div>

            {/* Detailed run statistics grid */}
            <div
              data-testid="gameover-stats"
              className="mt-2.5 grid grid-cols-2 gap-2 rounded-lg border border-[var(--card-border)]/25 bg-[var(--surface-muted)]/60 p-3 text-left sm:grid-cols-3"
            >
              <div>
                <div className="text-[10px] font-bold tracking-wider text-[var(--ink-soft)]">
                  КУБИКОВ
                </div>
                <div className="font-mono text-sm font-bold text-[var(--ink)] tabular">
                  {endSnapshot.kills}
                </div>
              </div>

              <div>
                <div className="text-[10px] font-bold tracking-wider text-[var(--ink-soft)]">
                  ВРЕМЯ
                </div>
                <div className="font-mono text-sm font-bold text-[var(--ink)] tabular">
                  {formatTime(endSnapshot.elapsedTime)}
                </div>
              </div>

              <div>
                <div className="text-[10px] font-bold tracking-wider text-[var(--ink-soft)]">
                  МЕТКОСТЬ
                </div>
                <div className="font-mono text-sm font-bold text-[var(--ink)] tabular">
                  {endSnapshot.accuracy}%{' '}
                  <span className="text-[11px] font-semibold text-[var(--ink-soft)]">
                    ({endSnapshot.shotsHit}/{endSnapshot.shotsFired})
                  </span>
                </div>
              </div>

              <div>
                <div className="text-[10px] font-bold tracking-wider text-[var(--ink-soft)]">
                  МАКС. КОМБО
                </div>
                <div className="font-mono text-sm font-bold text-[var(--ink)] tabular">
                  ×{endSnapshot.maxCombo}
                </div>
              </div>

              <div>
                <div className="text-[10px] font-bold tracking-wider text-[var(--ink-soft)]">
                  ПОЛУЧЕНО УРОНА
                </div>
                <div className="font-mono text-sm font-bold text-[#E14D43] tabular">
                  {endSnapshot.damageTaken}
                </div>
              </div>

              <div>
                <div className="text-[10px] font-bold tracking-wider text-[var(--ink-soft)]">
                  РЕЖИМ
                </div>
                <div className={`text-sm font-extrabold ${modeBadgeColor}`}>
                  {DIFFICULTY_SPECS[endSnapshot.difficulty].label}
                  {endSnapshot.mode === 'defense'
                    ? ' · База'
                    : endSnapshot.mode === 'attack'
                      ? ' · Атака'
                      : ''}
                </div>
              </div>
            </div>

            {/* Ranking of last 5 games */}
            {recentGames.length > 0 && (
              <div className="mt-3 text-left">
                <div className="mb-1.5 text-center text-[11px] font-bold tracking-wide text-[var(--ink-soft)]">
                  Рейтинг последних 5 игр
                </div>
                <RecentGamesList
                  games={recentGames}
                  highlightId={endSnapshot.adminTainted ? undefined : endSnapshot.runId}
                  compact
                />
              </div>
            )}

            {/* Game mode + difficulty switcher right on gameover */}
            <div className="mt-3.5 text-left">
              <div className="mb-1.5 text-center text-[11px] font-bold tracking-wide text-[var(--ink-soft)]">
                Режим для следующей игры
              </div>
              <div
                className="mb-2 flex items-center justify-center gap-1 rounded-lg border-2 border-[var(--card-border)] bg-[var(--card-bg)] p-1"
                role="group"
                aria-label="Сменить режим игры"
                data-testid="gameover-mode-group"
              >
                {MODE_ORDER.map((m) => {
                  const active = gameMode === m;
                  return (
                    <button
                      key={m}
                      type="button"
                      aria-pressed={active}
                      data-gameover-mode={m}
                      onClick={() => onGameModeChange(m)}
                      className={`flex-1 cursor-pointer rounded-md px-3 py-1 text-xs font-bold whitespace-nowrap transition-colors flex items-center justify-center gap-1.5 ${
                        active
                          ? m === 'attack'
                            ? 'bg-[#DC2626] text-white'
                            : 'bg-[#2563EB] text-white'
                          : 'text-[var(--ink-soft)] hover:text-[var(--ink)] hover:bg-[var(--surface-hover)]'
                      }`}
                    >
                      {m === 'survival' && (
                        <svg width="13" height="13" viewBox="0 0 18 18" aria-hidden="true">
                          <circle
                            cx="9"
                            cy="9"
                            r="5.5"
                            fill={active ? '#FFFFFF' : 'var(--card-bg)'}
                            stroke="currentColor"
                            strokeWidth="1.8"
                          />
                          <circle cx="9" cy="9" r="2.2" fill={active ? '#2563EB' : 'currentColor'} />
                          <path
                            d="M9 1.2v2.2M9 14.6v2.2M1.2 9h2.2M14.6 9h2.2"
                            stroke="currentColor"
                            strokeWidth="1.8"
                            strokeLinecap="round"
                          />
                        </svg>
                      )}
                      {m === 'defense' && (
                        <svg width="14" height="11" viewBox="0 0 18 14" aria-hidden="true">
                          <rect
                            x="1"
                            y="1"
                            width="16"
                            height="12"
                            rx="2"
                            fill={active ? '#FFFFFF' : 'var(--card-bg)'}
                            stroke="currentColor"
                            strokeWidth="1.8"
                          />
                          <circle cx="9" cy="7" r="3.4" fill={active ? '#2563EB' : 'currentColor'} />
                        </svg>
                      )}
                      {m === 'attack' && (
                        <svg width="13" height="13" viewBox="0 0 16 16" aria-hidden="true">
                          <rect
                            x="5"
                            y="1.5"
                            width="9.5"
                            height="13"
                            rx="2"
                            fill={active ? '#FFFFFF' : 'var(--card-bg)'}
                            stroke="currentColor"
                            strokeWidth="1.7"
                          />
                          <circle cx="9.75" cy="5.2" r="2" fill="#DC2626" />
                          <circle cx="9.75" cy="10.8" r="2" fill="#DC2626" />
                          <path
                            d="M1.5 5.2h5.2M1.5 10.8h5.2"
                            stroke={active ? '#DC2626' : 'currentColor'}
                            strokeWidth="1.8"
                            strokeLinecap="round"
                          />
                        </svg>
                      )}
                      {MODE_SPECS[m].label}
                    </button>
                  );
                })}
              </div>
              <div
                className="flex flex-wrap items-center justify-center gap-1 rounded-lg border-2 border-[var(--card-border)] bg-[var(--card-bg)] p-1"
                role="group"
                aria-label="Сменить сложность"
                data-testid="gameover-diff-group"
              >
                {DIFF_ORDER.map((id) => {
                  const active = difficulty === id;
                  const cfg = DIFFICULTY_SPECS[id];
                  const isImpossible = id === 'impossible';
                  const isCustomTab = id === 'custom';
                  return (
                    <button
                      key={id}
                      type="button"
                      aria-pressed={active}
                      data-gameover-diff={id}
                      onClick={() => onDifficultyChange(id)}
                      className={`cursor-pointer rounded-md px-2.5 py-1 text-xs font-bold whitespace-nowrap shrink-0 transition-colors ${
                        active
                          ? isImpossible
                            ? 'bg-[#BE123C] text-white'
                            : isCustomTab
                              ? 'bg-[#7C3AED] text-white'
                              : isDark
                                ? 'bg-[#2563EB] text-white'
                                : 'bg-[#182230] text-white'
                          : isImpossible
                            ? 'text-[#E11D48] hover:bg-[#BE123C]/12'
                            : isCustomTab
                              ? 'text-[#8B5CF6] hover:bg-[#7C3AED]/12'
                              : 'text-[var(--ink-soft)] hover:text-[var(--ink)] hover:bg-[var(--surface-hover)]'
                      }`}
                    >
                      {cfg.label}
                    </button>
                  );
                })}
              </div>
            </div>
          </>
        )}

        {isPause && consoleOpen && (
          <div className="mb-4 max-h-[60vh] overflow-y-auto pr-1 text-left">
            <AdminConsole
              adminAuth={adminAuth}
              unlocked={consoleUnlocked}
              onVerified={() => {
                onAdminVerified();
                setConsoleUnlocked(true);
              }}
              onLogout={() => {
                onAdminLogout();
                setConsoleUnlocked(false);
              }}
              adminOverrides={adminOverrides}
              onChangeAdminOverrides={onChangeAdminOverrides}
              adminTainted={adminTainted}
              onAdminSpawnBuff={onAdminSpawnBuff}
              onAdminApplyBuff={onAdminApplyBuff}
              onAdminSpawnTrap={onAdminSpawnTrap}
              onAdminApplyDebuff={onAdminApplyDebuff}
              onAdminSpawnEnemy={onAdminSpawnEnemy}
              logs={logs}
              onClearLogs={onClearLogs}
              inPause
            />
          </div>
        )}

        {isPause && !consoleOpen && (
          <>
            <p className="mt-2 text-sm text-[var(--ink-soft)]">
              WASD — движение · ЛКМ — выстрел · R — перезарядка · Пробел — рывок
            </p>
            <div className="mt-3 flex flex-wrap items-center justify-center gap-1 rounded-lg border-2 border-[var(--card-border)] bg-[var(--surface-muted)] p-1">
              {VISUAL_THEME_ORDER.map((tid) => {
                const meta = VISUAL_THEMES[tid];
                const active = visualTheme === tid;
                return (
                  <button
                    key={tid}
                    type="button"
                    onClick={() => onVisualThemeChange(tid)}
                    className={`cursor-pointer rounded px-2.5 py-1 text-[11px] font-bold transition-colors ${
                      active ? 'text-white' : 'text-[var(--ink-soft)] hover:text-[var(--ink)]'
                    }`}
                    style={active ? { backgroundColor: meta.accent } : undefined}
                  >
                    {meta.shortLabel}
                  </button>
                );
              })}
            </div>
          </>
        )}

        <div className="mt-5 flex flex-col gap-2.5">
          {isPause ? (
            <button
              type="button"
              onClick={onResume}
              className="btn-ink cursor-pointer rounded-lg border-2 border-[var(--card-border)] bg-[#2563EB] py-3 text-base font-bold text-white shadow-[0_3px_0_var(--card-shadow)] hover:bg-[#1D4ED8]"
            >
              Продолжить
            </button>
          ) : (
            <button
              type="button"
              data-start="true"
              onClick={onRestart}
              className="btn-ink cursor-pointer rounded-lg border-2 border-[var(--card-border)] bg-[#2563EB] py-3 text-base font-bold text-white shadow-[0_3px_0_var(--card-shadow)] hover:bg-[#1D4ED8]"
            >
              Сыграть снова · {gameMode === 'defense' ? 'База · ' : gameMode === 'attack' ? 'Атака · ' : ''}
              {DIFFICULTY_SPECS[difficulty].label}
            </button>
          )}

          <div className="flex gap-2.5">
            {isPause && (
              <button
                type="button"
                onClick={onRestart}
                className="btn-ink flex-1 cursor-pointer rounded-lg border-2 border-[var(--card-border)] bg-[var(--card-bg)] py-2.5 text-sm font-semibold text-[var(--ink)] shadow-[0_3px_0_var(--card-shadow)] hover:bg-[var(--surface-hover)]"
              >
                Заново
              </button>
            )}
            <button
              type="button"
              onClick={onToTitle}
              data-testid="menu-btn"
              className="btn-ink flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-lg border-2 border-[var(--card-border)] bg-[var(--surface-muted)] py-2.5 text-sm font-bold text-[var(--ink)] shadow-[0_3px_0_var(--card-shadow)] hover:bg-[var(--surface-hover)]"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M3 10.5L12 3l9 7.5" />
                <path d="M5.5 9.5V20h13V9.5" />
                <path d="M9.5 20v-5.5h5V20" />
              </svg>
              В меню
            </button>
          </div>

          <div className="mt-1 flex items-center justify-between gap-2">
            <span className="w-7" aria-hidden="true" />
            <button
              type="button"
              onClick={onDownloadHtml}
              className="cursor-pointer text-xs font-semibold text-[var(--ink-soft)] underline underline-offset-4 hover:text-[var(--ink)]"
            >
              Скачать одним .html файлом
            </button>
            {isPause ? (
              <button
                type="button"
                data-testid="pause-console-toggle"
                title="Консоль"
                aria-label="Открыть консоль"
                onClick={handleToggleConsole}
                className="cursor-pointer rounded-md px-1.5 py-1 font-mono text-[11px] font-bold text-[var(--ink-soft)] opacity-35 transition-opacity hover:bg-[var(--surface-hover)] hover:opacity-80"
              >
                {'>_'}
              </button>
            ) : (
              <span className="w-7" aria-hidden="true" />
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

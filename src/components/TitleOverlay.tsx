import { useEffect, useState } from 'react';
import {
  DEFAULT_CUSTOM_SETTINGS,
  DIFFICULTY_SPECS,
  ENEMY_BASE_CUSTOM_HP_MAX,
  ENEMY_BASE_CUSTOM_HP_MIN,
  HOUSE_CUSTOM_HP_MAX,
  HOUSE_CUSTOM_HP_MIN,
  MODE_SPECS,
} from '../game/constants';
import { getAchievementSummary } from '../game/achievements';
import { computeCustomScoreMult, getEnemyBaseSpawnInterval } from '../game/logic';
import type { AdminAuthState, AdminOverrides, GameLogEntry } from '../game/adminConsole';
import {
  AchievementProgress,
  BuffKind,
  CubeKind,
  CustomDifficultySettings,
  DifficultyId,
  GameMode,
  PlayerStyle,
  RecentGameEntry,
  ThemeMode,
  TrapKind,
  VisualThemeId,
  WeaponId,
  WeaponProgress,
} from '../game/types';
import { getAvailableCi, getSpentCi } from '../game/weapons';
import { AchievementsTab } from './AchievementsTab';
import { GuideModal } from './GuideModal';
import { PlayerStyleTab } from './PlayerStyleTab';
import { RecentGamesList } from './RecentGamesList';

interface TitleOverlayProps {
  bestScore: number;
  recentGames: RecentGameEntry[];
  achievementProgress: AchievementProgress;
  gameMode: GameMode;
  difficulty: DifficultyId;
  customSettings: CustomDifficultySettings;
  playerStyle: PlayerStyle;
  weaponProgress: WeaponProgress;
  theme: ThemeMode;
  visualTheme: VisualThemeId;
  onGameModeChange: (mode: GameMode) => void;
  onDifficultyChange: (difficulty: DifficultyId) => void;
  onCustomSettingsChange: (next: CustomDifficultySettings) => void;
  onPlayerStyleChange: (next: PlayerStyle) => void;
  onBuyWeapon: (id: WeaponId) => void;
  onEquipWeapon: (id: WeaponId) => void;
  onToggleTheme: () => void;
  onVisualThemeChange: (next: VisualThemeId) => void;
  onStart: () => void;
  onOpenMultiplayer: () => void;
  onDownloadHtml: () => void;
  adminAuth: AdminAuthState;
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

export function TitleOverlay({
  bestScore,
  recentGames,
  achievementProgress,
  gameMode,
  difficulty,
  customSettings,
  playerStyle,
  weaponProgress,
  theme,
  visualTheme,
  onGameModeChange,
  onDifficultyChange,
  onCustomSettingsChange,
  onPlayerStyleChange,
  onBuyWeapon,
  onEquipWeapon,
  onToggleTheme,
  onVisualThemeChange,
  onStart,
  onOpenMultiplayer,
  onDownloadHtml,
  adminAuth,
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
}: TitleOverlayProps) {
  const isDark = theme === 'dark';
  const isCustom = difficulty === 'custom';
  const customScoreMult = computeCustomScoreMult(customSettings);
  const achSummary = getAchievementSummary(achievementProgress);
  const availableCi = getAvailableCi(achSummary.earnedCi, weaponProgress);
  const spentCi = getSpentCi(weaponProgress);
  const [activeModal, setActiveModal] = useState<null | 'rating' | 'guide' | 'style' | 'achievements'>(null);

  useEffect(() => {
    if (!activeModal || activeModal === 'guide') return;
    const onKey = (e: KeyboardEvent) => {
      if (e.code === 'Escape') setActiveModal(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [activeModal]);

  const toggleModal = (id: 'rating' | 'guide' | 'style' | 'achievements') => {
    setActiveModal((cur) => (cur === id ? null : id));
  };

  const patchCustom = <K extends keyof CustomDifficultySettings>(
    key: K,
    value: CustomDifficultySettings[K]
  ) => {
    onCustomSettingsChange({ ...customSettings, [key]: value });
  };

  return (
    <>
    <div className="pointer-events-none fixed inset-0 z-10 flex flex-col items-center justify-between px-6 py-10">
      {/* Top bar: 2x2 square menu (Rating / Guide / Style / Achievements) + theme toggle */}
      <div className="relative flex w-full items-start justify-between">
        <div
          className="pointer-events-auto grid grid-cols-2 gap-2"
          data-testid="corner-menu-grid"
          aria-label="Дополнительные разделы"
        >
          <button
            type="button"
            data-testid="rating-toggle"
            onClick={() => toggleModal('rating')}
            aria-expanded={activeModal === 'rating'}
            className="hud-card btn-ink flex h-10 cursor-pointer items-center justify-center gap-2 rounded-lg px-3.5 text-sm font-bold whitespace-nowrap text-[var(--ink)]"
          >
            <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="#D97706" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6" />
              <path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18" />
              <path d="M4 22h16" />
              <path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22" />
              <path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22" />
              <path d="M18 2H6v7a6 6 0 0 0 12 0V2Z" />
            </svg>
            <span>Рейтинг</span>
          </button>

          <button
            type="button"
            data-testid="guide-toggle"
            onClick={() => toggleModal('guide')}
            aria-expanded={activeModal === 'guide'}
            className="hud-card btn-ink flex h-10 cursor-pointer items-center justify-center gap-1.5 rounded-lg px-3.5 text-sm font-bold whitespace-nowrap text-[var(--ink)]"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#2563EB" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <circle cx="12" cy="12" r="9.5" />
              <path d="M9.5 9.2a2.5 2.5 0 1 1 3.7 2.2c-.8.5-1.2 1-1.2 2" />
              <circle cx="12" cy="17.2" r="0.8" fill="#2563EB" />
            </svg>
            <span>Справка</span>
          </button>

          <button
            type="button"
            data-testid="style-toggle"
            data-title-tab="style"
            onClick={() => toggleModal('style')}
            aria-expanded={activeModal === 'style'}
            className="hud-card btn-ink flex h-10 cursor-pointer items-center justify-center gap-2 rounded-lg px-3.5 text-sm font-bold whitespace-nowrap text-[var(--ink)]"
          >
            <span
              className="inline-block h-3.5 w-3.5 rounded-full border-2 border-[var(--card-border)]"
              style={{ backgroundColor: playerStyle.color }}
              aria-hidden="true"
            />
            <span>Персонаж</span>
          </button>

          <button
            type="button"
            data-testid="achievements-toggle"
            data-title-tab="achievements"
            onClick={() => toggleModal('achievements')}
            aria-expanded={activeModal === 'achievements'}
            className="hud-card btn-ink flex h-10 cursor-pointer items-center justify-center gap-1.5 rounded-lg px-3.5 text-sm font-bold whitespace-nowrap text-[var(--ink)]"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#10B981" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <circle cx="12" cy="8" r="5.5" />
              <path d="M8.5 13 7 21l5-2.6L17 21l-1.5-8" />
            </svg>
            <span>Достижения</span>
          </button>
        </div>

        <div className="pointer-events-auto flex shrink-0 items-center gap-2">
          <button
            type="button"
            data-testid="multiplayer-toggle"
            onClick={onOpenMultiplayer}
            className="hud-card btn-ink flex h-10 w-auto shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-lg px-3.5 text-sm font-bold whitespace-nowrap text-[var(--ink)]"
          >
            <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="#2563EB" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round" className="shrink-0" aria-hidden="true">
              <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
              <circle cx="9" cy="7" r="4" />
              <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
              <path d="M16 3.13a4 4 0 0 1 0 7.75" />
            </svg>
            <span>Игра с другом</span>
          </button>

          <button
            type="button"
            data-testid="theme-toggle"
            onClick={onToggleTheme}
            aria-label={isDark ? 'Включить светлую тему' : 'Включить тёмную тему'}
            title={isDark ? 'Светлая тема' : 'Тёмная тема'}
            className="hud-card btn-ink flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-lg text-[var(--ink)]"
          >
            {isDark ? (
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <circle cx="12" cy="12" r="4.5" />
                <line x1="12" y1="2.5" x2="12" y2="5" />
                <line x1="12" y1="19" x2="12" y2="21.5" />
                <line x1="4.9" y1="4.9" x2="6.7" y2="6.7" />
                <line x1="17.3" y1="17.3" x2="19.1" y2="19.1" />
                <line x1="2.5" y1="12" x2="5" y2="12" />
                <line x1="19" y1="12" x2="21.5" y2="12" />
                <line x1="4.9" y1="19.1" x2="6.7" y2="17.3" />
                <line x1="17.3" y1="6.7" x2="19.1" y2="4.9" />
              </svg>
            ) : (
              <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z" />
              </svg>
            )}
          </button>
        </div>
      </div>

      <div
        className={`pointer-events-auto flex flex-col items-center text-center transition-all ${
          isCustom ? '-mt-6' : '-mt-24'
        }`}
      >
        {/* Bespoke inline SVG emblem pairing hero circle vs tilted cube */}
        {!isCustom && (
          <svg
            width="112"
            height="58"
            viewBox="0 0 112 58"
            className="mb-4"
            aria-hidden="true"
          >
            <ellipse cx="32" cy="36" rx="20" ry="18" fill={isDark ? 'rgba(2,6,23,0.45)' : 'rgba(24,34,48,0.14)'} />
            <rect x="38" y="21" width="18" height="12" rx="4" fill={isDark ? '#475569' : '#182230'} />
            <circle cx="32" cy="28" r="20" fill={playerStyle.color} stroke="var(--card-border)" strokeWidth="3" />
            <circle cx="27" cy="22" r="9" fill="rgba(255,255,255,0.24)" />
            <circle cx="39" cy="24" r="3" fill="#FFFFFF" />
            <circle cx="40" cy="24" r="1.4" fill="#182230" />
            {visualTheme === 'newyear' && (
              <g transform="translate(0 -3)">
                <path d="M18 14 Q28 -2 46 6 Q38 11 43 15 Z" fill="#DC2626" stroke="var(--card-border)" strokeWidth="2" />
                <rect x="16" y="12" width="28" height="5.5" rx="2.8" fill="#FFFFFF" stroke="var(--card-border)" strokeWidth="2" />
                <circle cx="47" cy="7" r="4" fill="#FFFFFF" stroke="var(--card-border)" strokeWidth="1.8" />
              </g>
            )}
            {visualTheme === 'halloween' && (
              <g transform="translate(0 -3)">
                <ellipse cx="32" cy="14" rx="20" ry="4.5" fill="#3B0764" stroke="var(--card-border)" strokeWidth="2" />
                <path d="M21 13 L30 -1 L41 13 Z" fill="#3B0764" stroke="var(--card-border)" strokeWidth="2" />
                <rect x="23" y="9" width="16" height="3.2" fill="#EA580C" />
              </g>
            )}
            {visualTheme === 'meme' && (
              <g>
                <rect x="28" y="19" width="19" height="4" fill="#09090B" />
                <rect x="29" y="22" width="7" height="5" fill="#09090B" />
                <rect x="39" y="22" width="7" height="5" fill="#09090B" />
                <rect x="30" y="23" width="2" height="2" fill="#FFFFFF" />
                <rect x="40" y="23" width="2" height="2" fill="#FFFFFF" />
              </g>
            )}
            <circle cx="64" cy="27" r="4.5" fill="#FACC15" stroke="var(--card-border)" strokeWidth="2" />
            <g transform="translate(88 29) rotate(14)">
              <rect x="-15" y="-12" width="30" height="30" rx="5" fill={isDark ? 'rgba(2,6,23,0.45)' : 'rgba(24,34,48,0.14)'} />
              <rect x="-15" y="-15" width="30" height="30" rx="5" fill={visualTheme === 'halloween' ? '#EA580C' : visualTheme === 'newyear' ? '#DC2626' : '#E14D43'} stroke="var(--card-border)" strokeWidth="3" />
              <rect x="-11" y="-11" width="22" height="9" rx="2" fill="rgba(255,255,255,0.22)" />
              {visualTheme === 'newyear' ? (
                <>
                  <rect x="-3" y="-14" width="6" height="28" fill="#FACC15" />
                  <rect x="-14" y="-3" width="28" height="6" fill="#FACC15" />
                </>
              ) : visualTheme === 'halloween' ? (
                <>
                  <path d="M-8 0 L-4 -6 L0 0 Z M0 0 L4 -6 L8 0 Z" fill="#FEF08A" />
                  <path d="M-8 5 L-4 8 L0 5 L4 8 L8 5" fill="none" stroke="#FEF08A" strokeWidth="2.2" />
                </>
              ) : (
                <>
                  <rect x="-6" y="-4" width="4" height="4" fill="#182230" />
                  <rect x="2" y="-4" width="4" height="4" fill="#182230" />
                </>
              )}
            </g>
          </svg>
        )}

        <h1
          className={`text-stroke-paper max-w-xl text-balance font-extrabold tracking-tight text-[var(--ink)] leading-[1.05] ${
            isCustom ? 'text-3xl sm:text-4xl' : 'text-5xl sm:text-6xl'
          }`}
        >
          Они наступают!
        </h1>

        <p className="mt-2.5 text-sm font-semibold text-[var(--ink-soft)] tabular">
          {bestScore > 0 && (
            <>
              Лучший счёт · <span className="font-mono font-bold text-[var(--ink)]">{bestScore}</span>
              <span className="mx-2 opacity-40">·</span>
            </>
          )}
          <span
            className="font-mono font-bold text-[#B45309] dark:text-[#FBBF24]"
            data-testid="title-ci-badge"
            title={
              spentCi > 0
                ? `Заработано ${achSummary.earnedCi} / ${achSummary.totalCi} Ci · Потрачено ${spentCi} Ci`
                : `Заработано ${achSummary.earnedCi} / ${achSummary.totalCi} Ci`
            }
          >
            {availableCi} Ci
          </span>
        </p>

        {/* Segmented game mode selector */}
        <div
          className="mt-4 inline-flex items-center justify-center gap-1 rounded-lg border-2 border-[var(--card-border)] bg-[var(--card-bg)] p-1 shadow-[0_3px_0_var(--card-shadow)]"
          role="group"
          aria-label="Режим игры"
          data-testid="mode-group"
        >
          {MODE_ORDER.map((m) => {
            const active = gameMode === m;
            return (
              <button
                key={m}
                type="button"
                aria-pressed={active}
                data-game-mode={m}
                onClick={() => onGameModeChange(m)}
                className={`cursor-pointer rounded-md px-4 py-1.5 text-sm font-bold whitespace-nowrap shrink-0 transition-colors flex items-center gap-2 ${
                  active
                    ? m === 'attack'
                      ? 'bg-[#DC2626] text-white'
                      : 'bg-[#2563EB] text-white'
                    : 'text-[var(--ink-soft)] hover:text-[var(--ink)] hover:bg-[var(--surface-hover)]'
                }`}
              >
                {m === 'survival' && (
                  <svg width="15" height="15" viewBox="0 0 18 18" aria-hidden="true">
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
                  <svg width="16" height="13" viewBox="0 0 18 14" aria-hidden="true">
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
                  <svg width="15" height="15" viewBox="0 0 16 16" aria-hidden="true">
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
                    <circle cx="9.75" cy="5.2" r="2" fill={active ? '#DC2626' : '#DC2626'} />
                    <circle cx="9.75" cy="10.8" r="2" fill={active ? '#DC2626' : '#DC2626'} />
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

        {/* Segmented difficulty selector (functional buttons) */}
        <div
          className="mt-3 inline-flex flex-wrap items-center justify-center gap-1 rounded-lg border-2 border-[var(--card-border)] bg-[var(--card-bg)] p-1 shadow-[0_3px_0_var(--card-shadow)]"
          role="group"
          aria-label="Сложность"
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
                data-difficulty={id}
                onClick={() => onDifficultyChange(id)}
                className={`cursor-pointer rounded-md px-3.5 py-1.5 text-sm font-bold whitespace-nowrap shrink-0 transition-colors ${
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

        {/* Interactive Custom Difficulty Panel */}
        {isCustom && (
          <div
            data-testid="custom-diff-panel"
            className="hud-card mt-3 w-full max-w-[540px] rounded-xl px-4 py-3.5 text-left"
          >
            <div className="mb-2.5 flex items-center justify-between border-b border-[var(--card-border)]/20 pb-2">
              <span className="text-xs font-extrabold tracking-wide text-[var(--ink)]">
                Настройка сложности ·{' '}
                <span className="font-mono text-[#8B5CF6]">Очки ×{customScoreMult.toFixed(1)}</span>
              </span>
              <button
                type="button"
                onClick={() => onCustomSettingsChange({ ...DEFAULT_CUSTOM_SETTINGS })}
                className="cursor-pointer text-[11px] font-bold text-[var(--ink-soft)] underline underline-offset-2 hover:text-[var(--ink)]"
              >
                Сброс
              </button>
            </div>

            <div className="grid grid-cols-1 gap-x-5 gap-y-2.5 sm:grid-cols-2">
              <label className="flex flex-col gap-0.5 text-xs font-semibold text-[var(--ink-soft)]">
                <span className="flex justify-between">
                  <span>Скорость врагов</span>
                  <span className="font-mono font-bold text-[var(--ink)] tabular">
                    {customSettings.enemySpeedMult.toFixed(2)}×
                  </span>
                </span>
                <input
                  type="range"
                  min={0.4}
                  max={2.2}
                  step={0.05}
                  value={customSettings.enemySpeedMult}
                  onChange={(e) => patchCustom('enemySpeedMult', Number(e.target.value))}
                  className="h-1.5 w-full cursor-pointer accent-[#7C3AED]"
                />
              </label>

              <label className="flex flex-col gap-0.5 text-xs font-semibold text-[var(--ink-soft)]">
                <span className="flex justify-between">
                  <span>HP врагов</span>
                  <span className="font-mono font-bold text-[var(--ink)] tabular">
                    {customSettings.enemyHpMult.toFixed(1)}×
                  </span>
                </span>
                <input
                  type="range"
                  min={0.4}
                  max={3.0}
                  step={0.1}
                  value={customSettings.enemyHpMult}
                  onChange={(e) => patchCustom('enemyHpMult', Number(e.target.value))}
                  className="h-1.5 w-full cursor-pointer accent-[#7C3AED]"
                />
              </label>

              <label className="flex flex-col gap-0.5 text-xs font-semibold text-[var(--ink-soft)]">
                <span className="flex justify-between">
                  <span>Урон врагов</span>
                  <span className="font-mono font-bold text-[var(--ink)] tabular">
                    {customSettings.enemyDamageMult.toFixed(1)}×
                  </span>
                </span>
                <input
                  type="range"
                  min={0.3}
                  max={3.0}
                  step={0.1}
                  value={customSettings.enemyDamageMult}
                  onChange={(e) => patchCustom('enemyDamageMult', Number(e.target.value))}
                  className="h-1.5 w-full cursor-pointer accent-[#7C3AED]"
                />
              </label>

              <label className="flex flex-col gap-0.5 text-xs font-semibold text-[var(--ink-soft)]">
                <span className="flex justify-between">
                  <span>Интервал спавна</span>
                  <span className="font-mono font-bold text-[var(--ink)] tabular">
                    {gameMode === 'attack'
                      ? `${getEnemyBaseSpawnInterval('custom', customSettings.spawnIntervalMult).toFixed(1)}с`
                      : `${customSettings.spawnIntervalMult.toFixed(2)}×`}
                  </span>
                </span>
                <input
                  type="range"
                  min={0.3}
                  max={2.0}
                  step={0.05}
                  value={customSettings.spawnIntervalMult}
                  onChange={(e) => patchCustom('spawnIntervalMult', Number(e.target.value))}
                  className="h-1.5 w-full cursor-pointer accent-[#7C3AED]"
                />
              </label>

              <label className="flex flex-col gap-0.5 text-xs font-semibold text-[var(--ink-soft)]">
                <span className="flex justify-between">
                  <span>Макс. ловушек</span>
                  <span className="font-mono font-bold text-[var(--ink)] tabular">
                    {customSettings.maxTraps}
                  </span>
                </span>
                <input
                  type="range"
                  min={0}
                  max={12}
                  step={1}
                  value={customSettings.maxTraps}
                  onChange={(e) => patchCustom('maxTraps', Number(e.target.value))}
                  className="h-1.5 w-full cursor-pointer accent-[#7C3AED]"
                />
              </label>

              <label className="flex flex-col gap-0.5 text-xs font-semibold text-[var(--ink-soft)]">
                <span className="flex justify-between">
                  <span>Частота ловушек</span>
                  <span className="font-mono font-bold text-[var(--ink)] tabular">
                    {customSettings.trapSpawnInterval.toFixed(1)}с
                  </span>
                </span>
                <input
                  type="range"
                  min={1.5}
                  max={15.0}
                  step={0.5}
                  value={customSettings.trapSpawnInterval}
                  onChange={(e) => patchCustom('trapSpawnInterval', Number(e.target.value))}
                  className="h-1.5 w-full cursor-pointer accent-[#7C3AED]"
                />
              </label>

              <label className="flex flex-col gap-0.5 text-xs font-semibold text-[var(--ink-soft)]">
                <span className="flex justify-between">
                  <span>Стартовое HP</span>
                  <span className="font-mono font-bold text-[var(--ink)] tabular">
                    {customSettings.playerMaxHp}
                  </span>
                </span>
                <input
                  type="range"
                  min={50}
                  max={500}
                  step={25}
                  value={customSettings.playerMaxHp}
                  onChange={(e) => patchCustom('playerMaxHp', Number(e.target.value))}
                  className="h-1.5 w-full cursor-pointer accent-[#7C3AED]"
                />
              </label>

              <label className="flex flex-col gap-0.5 text-xs font-semibold text-[var(--ink-soft)]">
                <span className="flex justify-between">
                  <span>Скорость игрока</span>
                  <span className="font-mono font-bold text-[var(--ink)] tabular">
                    {customSettings.playerSpeedMult.toFixed(1)}×
                  </span>
                </span>
                <input
                  type="range"
                  min={0.6}
                  max={2.0}
                  step={0.1}
                  value={customSettings.playerSpeedMult}
                  onChange={(e) => patchCustom('playerSpeedMult', Number(e.target.value))}
                  className="h-1.5 w-full cursor-pointer accent-[#7C3AED]"
                />
              </label>
            </div>

            <div className="mt-2.5 border-t border-[var(--card-border)]/20 pt-2">
              <div className="grid grid-cols-1 gap-x-5 gap-y-2.5 sm:grid-cols-2">
                <label
                  className={`flex flex-col gap-0.5 text-xs font-semibold text-[var(--ink-soft)] ${
                    !customSettings.bombsEnabled ? 'opacity-45' : ''
                  }`}
                >
                  <span className="flex justify-between">
                    <span>Взрыв бомбы от пули</span>
                    <span
                      data-testid="bomb-shot-chance-val"
                      className="font-mono font-bold text-[#F97316] tabular"
                    >
                      {Math.round(customSettings.bombShotExplodeChance * 100)}%
                    </span>
                  </span>
                  <input
                    type="range"
                    data-testid="bomb-shot-chance-slider"
                    min={0}
                    max={100}
                    step={5}
                    disabled={!customSettings.bombsEnabled}
                    value={Math.round(customSettings.bombShotExplodeChance * 100)}
                    onChange={(e) => patchCustom('bombShotExplodeChance', Number(e.target.value) / 100)}
                    className="h-1.5 w-full cursor-pointer accent-[#F97316] disabled:cursor-not-allowed"
                  />
                </label>

                {gameMode === 'attack' ? (
                  <label className="flex flex-col gap-0.5 text-xs font-semibold text-[var(--ink-soft)]">
                    <span className="flex justify-between">
                      <span>HP базы врага</span>
                      <span
                        data-testid="enemy-base-max-hp-val"
                        className="font-mono font-bold text-[#DC2626] tabular"
                      >
                        {customSettings.enemyBaseMaxHp}
                      </span>
                    </span>
                    <input
                      type="range"
                      data-testid="enemy-base-max-hp-slider"
                      min={ENEMY_BASE_CUSTOM_HP_MIN}
                      max={ENEMY_BASE_CUSTOM_HP_MAX}
                      step={250}
                      value={customSettings.enemyBaseMaxHp}
                      onChange={(e) => patchCustom('enemyBaseMaxHp', Number(e.target.value))}
                      className="h-1.5 w-full cursor-pointer accent-[#DC2626]"
                    />
                  </label>
                ) : gameMode === 'defense' ? (
                  <label className="flex flex-col gap-0.5 text-xs font-semibold text-[var(--ink-soft)]">
                    <span className="flex justify-between">
                      <span>HP базы</span>
                      <span
                        data-testid="house-max-hp-val"
                        className="font-mono font-bold text-[#2563EB] tabular"
                      >
                        {customSettings.houseMaxHp}
                      </span>
                    </span>
                    <input
                      type="range"
                      data-testid="house-max-hp-slider"
                      min={HOUSE_CUSTOM_HP_MIN}
                      max={HOUSE_CUSTOM_HP_MAX}
                      step={25}
                      value={customSettings.houseMaxHp}
                      onChange={(e) => patchCustom('houseMaxHp', Number(e.target.value))}
                      className="h-1.5 w-full cursor-pointer accent-[#2563EB]"
                    />
                  </label>
                ) : null}
              </div>

              <div className="mt-2 flex flex-wrap items-center gap-5">
                <label className="flex cursor-pointer items-center gap-2 text-xs font-bold text-[var(--ink)]">
                  <input
                    type="checkbox"
                    checked={customSettings.bombsEnabled}
                    onChange={(e) => patchCustom('bombsEnabled', e.target.checked)}
                    className="h-3.5 w-3.5 cursor-pointer accent-[#F97316]"
                  />
                  Кубики-бомбы
                </label>
                <label className="flex cursor-pointer items-center gap-2 text-xs font-bold text-[var(--ink)]">
                  <input
                    type="checkbox"
                    checked={customSettings.buffsEnabled}
                    onChange={(e) => patchCustom('buffsEnabled', e.target.checked)}
                    className="h-3.5 w-3.5 cursor-pointer accent-[#10B981]"
                  />
                  Баффы на поле
                </label>
                {gameMode === 'defense' && (
                  <label
                    data-testid="house-turret-wrap"
                    className="flex cursor-pointer items-center gap-2 text-xs font-bold text-[var(--ink)]"
                  >
                    <input
                      type="checkbox"
                      data-testid="house-turret-toggle"
                      checked={customSettings.houseTurretEnabled}
                      onChange={(e) => patchCustom('houseTurretEnabled', e.target.checked)}
                      className="h-3.5 w-3.5 cursor-pointer accent-[#2563EB]"
                    />
                    Башня на базе
                  </label>
                )}
              </div>
            </div>
          </div>
        )}

        <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            data-start="true"
            onClick={onStart}
            className="btn-ink cursor-pointer rounded-lg border-2 border-[var(--card-border)] bg-[#2563EB] px-10 py-3.5 text-lg font-bold text-white shadow-[0_4px_0_var(--card-shadow)] whitespace-nowrap shrink-0 hover:bg-[#1D4ED8]"
          >
            Играть
          </button>
          <button
            type="button"
            onClick={onDownloadHtml}
            className="btn-ink cursor-pointer rounded-lg border-2 border-[var(--card-border)] bg-[var(--card-bg)] px-5 py-3.5 text-sm font-semibold text-[var(--ink)] shadow-[0_4px_0_var(--card-shadow)] whitespace-nowrap shrink-0 hover:bg-[var(--surface-hover)]"
          >
            Скачать .html
          </button>
        </div>
      </div>

      <p className="text-center text-xs font-medium text-[var(--ink-soft)] sm:text-sm">
        WASD / Стрелки — движение · Мышь — прицел · ЛКМ — выстрел · R — перезарядка · Пробел — рывок · Esc — пауза
      </p>
    </div>

      {activeModal === 'rating' && (
        <div
          className="pointer-events-auto fixed inset-0 z-50 flex items-center justify-center bg-[var(--overlay-dim)] p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="rating-modal-title"
          onClick={() => setActiveModal(null)}
        >
          <div
            data-testid="rating-modal"
            onClick={(e) => e.stopPropagation()}
            className="hud-card relative z-10 w-full max-w-md rounded-xl p-5 shadow-[0_6px_0_var(--card-shadow)]"
            style={{ backgroundColor: isDark ? '#151F31' : '#FFFFFF' }}
          >
            <div className="mb-3 flex items-center justify-between gap-2">
              <h2
                id="rating-modal-title"
                className="text-lg font-extrabold tracking-tight text-[var(--ink)]"
              >
                Рейтинг последних 5 игр
              </h2>
              <button
                type="button"
                aria-label="Закрыть рейтинг"
                onClick={() => setActiveModal(null)}
                className="btn-ink flex h-8 w-8 cursor-pointer items-center justify-center rounded-md border border-[var(--card-border)]/30 text-sm font-bold text-[var(--ink-soft)] hover:bg-[var(--surface-hover)] hover:text-[var(--ink)]"
              >
                ✕
              </button>
            </div>
            <RecentGamesList games={recentGames} />
            <button
              type="button"
              onClick={() => setActiveModal(null)}
              className="btn-ink mt-4 w-full cursor-pointer rounded-lg border-2 border-[var(--card-border)] bg-[var(--card-bg)] py-2 text-sm font-bold text-[var(--ink)] shadow-[0_3px_0_var(--card-shadow)] hover:bg-[var(--surface-hover)]"
            >
              Закрыть
            </button>
          </div>
        </div>
      )}

      {activeModal === 'style' && (
        <div
          className="pointer-events-auto fixed inset-0 z-50 flex items-center justify-center bg-[var(--overlay-dim)] p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="style-modal-title"
          onClick={() => setActiveModal(null)}
        >
          <div
            data-testid="style-modal"
            onClick={(e) => e.stopPropagation()}
            className="hud-card relative z-10 w-full max-w-[780px] rounded-xl p-4 shadow-[0_6px_0_var(--card-shadow)]"
            style={{ backgroundColor: isDark ? '#151F31' : '#FFFFFF' }}
          >
            <div className="mb-2 flex items-center justify-between gap-2">
              <h2
                id="style-modal-title"
                className="text-lg font-extrabold tracking-tight text-[var(--ink)]"
              >
                Персонаж
              </h2>
              <button
                type="button"
                aria-label="Закрыть персонаж"
                onClick={() => setActiveModal(null)}
                className="btn-ink flex h-8 w-8 cursor-pointer items-center justify-center rounded-md border border-[var(--card-border)]/30 text-sm font-bold text-[var(--ink-soft)] hover:bg-[var(--surface-hover)] hover:text-[var(--ink)]"
              >
                ✕
              </button>
            </div>
            <PlayerStyleTab
              playerStyle={playerStyle}
              weaponProgress={weaponProgress}
              earnedCi={achSummary.earnedCi}
              theme={theme}
              visualTheme={visualTheme}
              onChange={onPlayerStyleChange}
              onVisualThemeChange={onVisualThemeChange}
              onBuyWeapon={onBuyWeapon}
              onEquipWeapon={onEquipWeapon}
              inModal
            />
          </div>
        </div>
      )}

      {activeModal === 'achievements' && (
        <div
          className="pointer-events-auto fixed inset-0 z-50 flex items-center justify-center bg-[var(--overlay-dim)] p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="achievements-modal-title"
          onClick={() => setActiveModal(null)}
        >
          <div
            data-testid="achievements-modal"
            onClick={(e) => e.stopPropagation()}
            className="hud-card relative z-10 flex w-full max-w-[620px] flex-col rounded-xl p-5 shadow-[0_6px_0_var(--card-shadow)]"
            style={{ backgroundColor: isDark ? '#151F31' : '#FFFFFF' }}
          >
            <div className="mb-3 flex items-center justify-between gap-2">
              <h2
                id="achievements-modal-title"
                className="text-lg font-extrabold tracking-tight text-[var(--ink)]"
              >
                Достижения
              </h2>
              <button
                type="button"
                aria-label="Закрыть достижения"
                onClick={() => setActiveModal(null)}
                className="btn-ink flex h-8 w-8 cursor-pointer items-center justify-center rounded-md border border-[var(--card-border)]/30 text-sm font-bold text-[var(--ink-soft)] hover:bg-[var(--surface-hover)] hover:text-[var(--ink)]"
              >
                ✕
              </button>
            </div>
            <AchievementsTab progress={achievementProgress} inModal />
          </div>
        </div>
      )}

      {activeModal === 'guide' && (
        <GuideModal
          onClose={() => setActiveModal(null)}
          adminAuth={adminAuth}
          onConsumeConsoleEntry={onConsumeConsoleEntry}
          onAdminVerified={onAdminVerified}
          onAdminLogout={onAdminLogout}
          adminOverrides={adminOverrides}
          onChangeAdminOverrides={onChangeAdminOverrides}
          onAdminSpawnBuff={onAdminSpawnBuff}
          onAdminApplyBuff={onAdminApplyBuff}
          onAdminSpawnTrap={onAdminSpawnTrap}
          onAdminApplyDebuff={onAdminApplyDebuff}
          onAdminSpawnEnemy={onAdminSpawnEnemy}
          logs={logs}
          onClearLogs={onClearLogs}
        />
      )}
    </>
  );
}

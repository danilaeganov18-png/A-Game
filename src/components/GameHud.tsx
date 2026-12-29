import { BUFF_SPECS, DIFFICULTY_SPECS, TRAP_SPECS } from '../game/constants';
import { HudSnapshot, ThemeMode, VisualThemeId } from '../game/types';
import { VISUAL_THEMES } from '../game/visualThemes';
import { formatWeaponStatNumber, getWeaponSpec } from '../game/weapons';

interface GameHudProps {
  hud: HudSnapshot;
  muted: boolean;
  theme: ThemeMode;
  visualTheme: VisualThemeId;
  onToggleTheme: () => void;
  onToggleMute: () => void;
  onTogglePause: () => void;
}

export function GameHud({
  hud,
  muted,
  theme,
  visualTheme,
  onToggleTheme,
  onToggleMute,
  onTogglePause,
}: GameHudProps) {
  const isDark = theme === 'dark';
  const vtMeta = VISUAL_THEMES[visualTheme];
  const hpPct = Math.max(0, Math.min(100, (hud.hp / hud.maxHp) * 100));
  const ghostPct = Math.max(hpPct, Math.min(100, (hud.ghostHp / hud.maxHp) * 100));
  const lowHp = hud.hp <= 30 && hud.respawnTimer <= 0;
  const isDefense = hud.mode === 'defense';
  const isAttack = hud.mode === 'attack';
  const housePct = hud.houseMaxHp > 0 ? Math.max(0, Math.min(100, (hud.houseHp / hud.houseMaxHp) * 100)) : 0;
  const houseBarColor = housePct > 60 ? '#2563EB' : housePct > 30 ? '#F59E0B' : '#EF4444';
  const enemyBasePct =
    hud.enemyBaseMaxHp > 0 ? Math.max(0, Math.min(100, (hud.enemyBaseHp / hud.enemyBaseMaxHp) * 100)) : 0;
  const lowAmmo = hud.ammo <= 3 && !hud.reloading;
  const comboMult = Math.min(5, 1 + Math.floor(Math.max(0, hud.combo - 1) / 3));

  return (
    <div className="pointer-events-none fixed inset-0 z-10 p-4 sm:p-6">
      {/* Top row: 3 minimal perimeter clusters */}
      <div className="flex items-start justify-between gap-4">
        {/* Top-left: HP bar with delayed ghost drain + active debuffs */}
        <div className="flex flex-col items-start gap-1.5">
          <div className="hud-card rounded-lg px-3.5 py-2.5 min-w-[172px] sm:min-w-[204px]">
            <div className="flex items-baseline justify-between gap-2 mb-1.5">
              <span className="flex items-center gap-1.5 text-[11px] font-bold tracking-wider text-[var(--ink-soft)]">
                <svg width="14" height="14" viewBox="0 0 24 24" aria-hidden="true">
                  <path
                    d="M12 21s-7.5-4.7-9.6-9.2C.9 8.5 2.8 4.8 6.5 4.8c2.1 0 3.7 1.1 5.5 3.1 1.8-2 3.4-3.1 5.5-3.1 3.7 0 5.6 3.7 4.1 7C19.5 16.3 12 21 12 21z"
                    fill={lowHp ? '#E14D43' : '#2563EB'}
                    stroke="var(--card-border)"
                    strokeWidth="2.2"
                    strokeLinejoin="round"
                  />
                </svg>
                HP
              </span>
              <span
                data-testid="hud-hp"
                className={`font-mono text-sm font-bold tabular ${lowHp ? 'text-[#E14D43]' : 'text-[var(--ink)]'}`}
              >
                {hud.respawnTimer > 0
                  ? `Возр. ${hud.respawnTimer.toFixed(1)}с`
                  : `${hud.hp} / ${hud.maxHp}`}
              </span>
            </div>
            <div className="relative h-3 w-full overflow-hidden rounded-sm border-2 border-[var(--card-border)] bg-[var(--surface-muted)]">
              <div
                className="absolute inset-y-0 left-0 bg-[#FCA5A5] transition-[width] duration-150"
                style={{ width: `${ghostPct}%` }}
              />
              <div
                className={`absolute inset-y-0 left-0 ${lowHp ? 'bg-[#E14D43]' : 'bg-[#2563EB]'}`}
                style={{ width: `${hpPct}%` }}
              />
            </div>
          </div>

          {(hud.buffs.length > 0 || hud.debuffs.length > 0) && (
            <div
              data-testid="hud-effects"
              className="flex flex-col gap-0.5 pl-0.5 text-xs font-bold tabular text-stroke-paper"
            >
              {hud.buffs.map((b) => {
                const spec = BUFF_SPECS[b.kind];
                return (
                  <span key={`b-${b.kind}`} data-testid="hud-buff" style={{ color: spec.color }}>
                    + {spec.shortLabel} · {b.timer.toFixed(1)}с
                  </span>
                );
              })}
              {hud.debuffs.map((d) => {
                const spec = TRAP_SPECS[d.kind];
                const isDarkness = d.kind === 'darkness';
                const label = isDarkness ? vtMeta.darknessLabel : spec.shortLabel;
                const color = isDarkness
                  ? isDark
                    ? vtMeta.darknessColorDark
                    : vtMeta.darknessColorLight
                  : spec.color;
                return (
                  <span key={`d-${d.kind}`} data-testid="hud-debuff" style={{ color }}>
                    − {label} · {d.timer.toFixed(1)}с
                  </span>
                );
              })}
            </div>
          )}
        </div>

        {/* Top-center: Score hero numeral + quiet wave/difficulty/best line */}
        <div className="flex flex-col items-center text-center">
          <div
            data-testid="hud-score"
            className="text-stroke-paper font-display text-4xl font-extrabold leading-none tracking-tight text-[var(--ink)] tabular sm:text-5xl"
          >
            {hud.score}
          </div>
          <div className="mt-1 flex items-center gap-2 text-xs font-semibold text-[var(--ink-soft)] tabular">
            {isDefense && (
              <>
                <span className="font-bold text-[#2563EB]">Защита базы</span>
                <span aria-hidden="true">·</span>
              </>
            )}
            {isAttack && (
              <>
                <span className="font-bold text-[#DC2626]">Атака базы</span>
                <span aria-hidden="true">·</span>
              </>
            )}
            <span
              className={
                hud.difficulty === 'impossible'
                  ? 'font-bold text-[#E11D48]'
                  : hud.difficulty === 'custom'
                    ? 'font-bold text-[#8B5CF6]'
                    : ''
              }
            >
              {DIFFICULTY_SPECS[hud.difficulty].label}
            </span>
            <span aria-hidden="true">·</span>
            <span>Волна {hud.wave}</span>
            <span aria-hidden="true">·</span>
            <span>Рекорд {hud.bestScore}</span>
            {hud.combo >= 2 && (
              <>
                <span aria-hidden="true">·</span>
                <span className="font-mono font-bold text-[#3B82F6]">
                  Комбо ×{comboMult}
                </span>
              </>
            )}
          </div>

          {isDefense && hud.houseMaxHp > 0 && (
            <div
              data-testid="hud-house-card"
              className="hud-card mt-2 min-w-[186px] rounded-lg px-3 py-1.5"
            >
              <div className="mb-1 flex items-baseline justify-between gap-3">
                <span className="flex items-center gap-1.5 text-[10px] font-bold tracking-wider text-[var(--ink-soft)]">
                  <svg width="16" height="12" viewBox="0 0 18 14" aria-hidden="true">
                    <rect
                      x="1"
                      y="1"
                      width="16"
                      height="12"
                      rx="2"
                      fill={isDark ? '#1E293B' : '#FFFFFF'}
                      stroke="var(--card-border)"
                      strokeWidth="1.8"
                    />
                    <circle cx="9" cy="7" r="3.4" fill={houseBarColor} stroke="var(--card-border)" strokeWidth="1.1" />
                  </svg>
                  ДОМ
                </span>
                <span
                  data-testid="hud-house-hp"
                  className={`font-mono text-xs font-bold tabular ${housePct <= 30 ? 'text-[#E14D43]' : 'text-[var(--ink)]'}`}
                >
                  {hud.houseHp} / {hud.houseMaxHp}
                </span>
              </div>
              <div className="relative h-2.5 w-full overflow-hidden rounded-sm border-2 border-[var(--card-border)] bg-[var(--surface-muted)]">
                <div
                  className="absolute inset-y-0 left-0 transition-[width] duration-100"
                  style={{ width: `${housePct}%`, backgroundColor: houseBarColor }}
                />
              </div>
            </div>
          )}
          {isAttack && hud.enemyBaseMaxHp > 0 && (
            <div
              data-testid="hud-enemy-base-card"
              className="hud-card mt-2 min-w-[206px] rounded-lg px-3 py-1.5"
            >
              <div className="mb-1 flex items-baseline justify-between gap-3">
                <span className="flex items-center gap-1.5 text-[10px] font-bold tracking-wider text-[#DC2626]">
                  <svg width="16" height="14" viewBox="0 0 18 16" aria-hidden="true">
                    <rect x="1" y="1.5" width="6.2" height="13" rx="1.6" fill="#FEE2E2" stroke="#991B1B" strokeWidth="1.5" />
                    <circle cx="4.1" cy="5.2" r="1.4" fill="#DC2626" />
                    <circle cx="4.1" cy="10.8" r="1.4" fill="#DC2626" />
                    <rect x="10.8" y="1.5" width="6.2" height="13" rx="1.6" fill="#FEE2E2" stroke="#991B1B" strokeWidth="1.5" />
                    <circle cx="13.9" cy="5.2" r="1.4" fill="#DC2626" />
                    <circle cx="13.9" cy="10.8" r="1.4" fill="#DC2626" />
                  </svg>
                  БАЗЫ ВРАГА · {hud.enemyBasesAlive}/2
                </span>
                <span
                  data-testid="hud-enemy-base-hp"
                  className="font-mono text-xs font-bold text-[var(--ink)] tabular"
                >
                  {hud.enemyBaseHp} / {hud.enemyBaseMaxHp}
                </span>
              </div>
              <div className="relative h-2.5 w-full overflow-hidden rounded-sm border-2 border-[var(--card-border)] bg-[var(--surface-muted)]">
                <div
                  className="absolute inset-y-0 left-0 transition-[width] duration-100"
                  style={{ width: `${enemyBasePct}%`, backgroundColor: '#DC2626' }}
                />
              </div>
            </div>
          )}
        </div>

        {/* Top-right: Utility square icon buttons */}
        <div className="pointer-events-auto flex items-center gap-2">
          <button
            type="button"
            tabIndex={-1}
            data-testid="theme-toggle"
            onClick={(e) => {
              e.currentTarget.blur();
              onToggleTheme();
            }}
            aria-label={isDark ? 'Включить светлую тему' : 'Включить тёмную тему'}
            title={isDark ? 'Светлая тема' : 'Тёмная тема'}
            className="hud-card btn-ink flex h-10 w-10 cursor-pointer items-center justify-center rounded-lg text-[var(--ink)]"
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

          <button
            type="button"
            tabIndex={-1}
            onClick={(e) => {
              e.currentTarget.blur();
              onToggleMute();
            }}
            aria-label={muted ? 'Включить звук (M)' : 'Выключить звук (M)'}
            title={muted ? 'Включить звук (M)' : 'Выключить звук (M)'}
            className="hud-card btn-ink flex h-10 w-10 cursor-pointer items-center justify-center rounded-lg text-[var(--ink)]"
          >
            {muted ? (
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M11 5L6 9H2v6h4l5 4V5z" />
                <line x1="22" y1="9" x2="16" y2="15" />
                <line x1="16" y1="9" x2="22" y2="15" />
              </svg>
            ) : (
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M11 5L6 9H2v6h4l5 4V5z" />
                <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
                <path d="M19.07 4.93a10 10 0 0 1 0 14.14" />
              </svg>
            )}
          </button>

          <button
            type="button"
            tabIndex={-1}
            onClick={(e) => {
              e.currentTarget.blur();
              onTogglePause();
            }}
            aria-label="Пауза (Esc)"
            title="Пауза (Esc)"
            className="hud-card btn-ink flex h-10 w-10 cursor-pointer items-center justify-center rounded-lg text-[var(--ink)]"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <rect x="6" y="4" width="4.5" height="16" rx="1" />
              <rect x="13.5" y="4" width="4.5" height="16" rx="1" />
            </svg>
          </button>
        </div>
      </div>

      {/* Wave announcement banner — brief, non-blocking */}
      {hud.waveBannerVisible && (
        <div className="fixed left-1/2 top-24 -translate-x-1/2 pointer-events-none">
          <p className="text-stroke-paper font-display text-2xl font-extrabold tracking-tight text-[var(--ink)]">
            {vtMeta.wavePrefix ?? ''}Волна {hud.wave}
          </p>
        </div>
      )}

      {/* Bottom row: Ammo pips + Dash indicator */}
      <div className="fixed inset-x-4 bottom-4 flex items-end justify-between sm:inset-x-6 sm:bottom-6">
        {/* Bottom-left: Ammo magazine pips */}
        <div className="hud-card rounded-lg px-3.5 py-2.5">
          <div className="flex items-baseline justify-between gap-4 mb-1.5">
            <span className="text-[11px] font-bold tracking-wider text-[var(--ink-soft)]">
              {hud.reloading ? 'ПЕРЕЗАРЯДКА...' : 'ПАТРОНЫ'}
            </span>
            <span
              data-testid="hud-ammo"
              className={`font-mono text-sm font-bold tabular ${lowAmmo ? 'text-[#E14D43]' : 'text-[var(--ink)]'}`}
            >
              {hud.reloading ? `${Math.round(hud.reloadProgress * 100)}%` : `${hud.ammo} / ${hud.maxAmmo}`}
            </span>
          </div>

          {hud.reloading ? (
            <div className="h-3.5 w-[164px] overflow-hidden rounded-sm border-2 border-[var(--card-border)] bg-[var(--surface-muted)]">
              <div
                className="h-full bg-[#2563EB]"
                style={{ width: `${Math.round(hud.reloadProgress * 100)}%` }}
              />
            </div>
          ) : (
            <div className="flex flex-wrap items-center gap-1 max-w-[230px]" aria-hidden="true">
              {(() => {
                const totalPips = Math.min(18, hud.maxAmmo);
                const filledPips =
                  hud.maxAmmo <= 18
                    ? hud.ammo
                    : hud.ammo === 0
                      ? 0
                      : Math.max(1, Math.round((hud.ammo / hud.maxAmmo) * totalPips));
                return Array.from({ length: totalPips }, (_, idx) => {
                  const filled = idx < filledPips;
                  return (
                    <span
                      key={idx}
                      className={`h-3.5 w-2 rounded-[2px] border-[1.5px] border-[var(--card-border)] ${
                        filled ? (lowAmmo ? 'bg-[#E14D43]' : 'bg-[#FACC15]') : 'bg-[var(--surface-muted)]'
                      }`}
                    />
                  );
                });
              })()}
            </div>
          )}

          <div className="mt-1.5 flex items-center gap-1.5 text-[11px] font-semibold text-[var(--ink-soft)] tabular">
            <span className="font-bold text-[var(--ink)]">{getWeaponSpec(hud.weaponId).name}</span>
            <span aria-hidden="true">·</span>
            <span>Урон {formatWeaponStatNumber(hud.bulletDamage)}</span>
            {hud.multishot > 1 && (
              <>
                <span aria-hidden="true">·</span>
                <span>Залп ×{hud.multishot}</span>
              </>
            )}
            {hud.pierce > 0 && (
              <>
                <span aria-hidden="true">·</span>
                <span>Проб. {hud.pierce}</span>
              </>
            )}
            <span aria-hidden="true">·</span>
            <span className="text-[#D97706]">Крит {Math.round(hud.critChance * 100)}%</span>
          </div>

          {lowAmmo && (
            <p className="mt-1 text-[11px] font-semibold text-[#E14D43]">
              Нажми R для перезарядки
            </p>
          )}
        </div>

        {/* Bottom-right: Dash cooldown indicator */}
        <div className="hud-card rounded-lg px-3.5 py-2 flex items-center gap-2.5">
          <div className="relative h-5 w-5 flex items-center justify-center" aria-hidden="true">
            <svg width="20" height="20" viewBox="0 0 24 24">
              <circle cx="12" cy="12" r="9" fill="none" stroke={isDark ? '#334155' : '#DCE2EA'} strokeWidth="3" />
              <circle
                cx="12"
                cy="12"
                r="9"
                fill="none"
                stroke={hud.dashReady ? (isDark ? '#60A5FA' : '#2563EB') : isDark ? '#94A3B8' : '#4A596D'}
                strokeWidth="3"
                strokeDasharray={56.55}
                strokeDashoffset={56.55 * (1 - hud.dashProgress)}
                transform="rotate(-90 12 12)"
                strokeLinecap="round"
              />
            </svg>
          </div>
          <div className="text-xs leading-tight">
            <div className={`font-bold ${hud.dashReady ? 'text-[var(--ink)]' : 'text-[var(--ink-soft)]'}`}>
              Рывок
            </div>
            <div className="font-mono text-[10px] text-[var(--ink-soft)]">Пробел</div>
          </div>
        </div>
      </div>
    </div>
  );
}

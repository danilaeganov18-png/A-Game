import { useEffect, useRef, useState } from 'react';
import {
  DEFAULT_PLAYER_STYLE,
  PALETTE,
  PLAYER_COLOR_PRESETS,
  PLAYER_EYE_STYLES,
} from '../game/constants';
import { drawPlayerEyes, sanitizeHexColor } from '../game/playerStyle';
import { PlayerEyeStyle, PlayerStyle, ThemeMode, VisualThemeId, WeaponId, WeaponProgress, WeaponSpec } from '../game/types';
import { getVisualThemePalette, VISUAL_THEME_ORDER, VISUAL_THEMES } from '../game/visualThemes';
import {
  drawWeaponBarrel,
  formatWeaponStatNumber,
  getAvailableCi,
  getWeaponQuotaLabel,
  getWeaponSpec,
  getWeaponSustainedDps,
  WEAPONS,
} from '../game/weapons';

interface PlayerStyleTabProps {
  playerStyle: PlayerStyle;
  weaponProgress: WeaponProgress;
  earnedCi: number;
  theme: ThemeMode;
  visualTheme: VisualThemeId;
  onChange: (next: PlayerStyle) => void;
  onVisualThemeChange: (next: VisualThemeId) => void;
  onBuyWeapon: (id: WeaponId) => void;
  onEquipWeapon: (id: WeaponId) => void;
  inModal?: boolean;
}

const THEME_DESCRIPTIONS: Record<VisualThemeId, string> = {
  classic: 'Чертёжная сетка, строгие кубы и классическая «Тьма».',
  newyear: 'Подарки вместо кубов, шапка Санты и сильная метель со снегом.',
  halloween: 'Тыквы, мумии, ведьмина шляпа и ночной туман.',
  meme: 'Мемные лица, пиксельные очки, сиреневый лист и эффект «Лагает!».',
};

function EyePreviewCanvas({
  color,
  eyeStyle,
  theme,
}: {
  color: string;
  eyeStyle: PlayerEyeStyle;
  theme: ThemeMode;
}) {
  const ref = useRef<HTMLCanvasElement | null>(null);
  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const size = 46;
    canvas.width = size * dpr;
    canvas.height = size * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, size, size);

    ctx.save();
    ctx.translate(22, 23);
    ctx.fillStyle = theme === 'dark' ? '#334155' : '#182230';
    ctx.beginPath();
    ctx.roundRect(10, -4.5, 11, 9, 2.5);
    ctx.fill();

    ctx.beginPath();
    ctx.arc(0, 0, 14.5, 0, Math.PI * 2);
    ctx.fillStyle = color;
    ctx.fill();

    ctx.beginPath();
    ctx.arc(-3, -3.5, 8, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.24)';
    ctx.fill();

    ctx.beginPath();
    ctx.arc(0, 0, 14.5, 0, Math.PI * 2);
    ctx.strokeStyle = theme === 'dark' ? '#020617' : '#182230';
    ctx.lineWidth = 2.2;
    ctx.stroke();

    drawPlayerEyes(ctx, eyeStyle, 14.5 / 19);
    ctx.restore();
  }, [color, eyeStyle, theme]);

  return <canvas ref={ref} width={46} height={46} className="h-[46px] w-[46px]" aria-hidden="true" />;
}

function WeaponPreviewCanvas({
  weaponId,
  color,
  eyeStyle,
  theme,
}: {
  weaponId: WeaponId;
  color: string;
  eyeStyle: PlayerEyeStyle;
  theme: ThemeMode;
}) {
  const ref = useRef<HTMLCanvasElement | null>(null);
  const dark = theme === 'dark';

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const w = 68;
    const h = 44;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);

    ctx.save();
    ctx.translate(22, 22);
    drawWeaponBarrel(ctx, weaponId, 13, 0, {
      dark,
      ink: PALETTE.ink,
      inkSoft: PALETTE.inkSoft,
      scale: 0.72,
    });

    ctx.beginPath();
    ctx.arc(0, 0, 13, 0, Math.PI * 2);
    ctx.fillStyle = color;
    ctx.fill();

    ctx.beginPath();
    ctx.arc(-2.5, -3, 7, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.24)';
    ctx.fill();

    ctx.beginPath();
    ctx.arc(0, 0, 13, 0, Math.PI * 2);
    ctx.strokeStyle = dark ? '#020617' : '#182230';
    ctx.lineWidth = 2;
    ctx.stroke();

    drawPlayerEyes(ctx, eyeStyle, 13 / 19);
    ctx.restore();
  }, [weaponId, color, eyeStyle, dark]);

  return <canvas ref={ref} width={68} height={44} className="block h-[38px] w-[58px] shrink-0" aria-hidden="true" />;
}

function WeaponCard({
  spec,
  owned,
  equipped,
  availableCi,
  playerStyle,
  theme,
  onBuy,
  onEquip,
}: {
  spec: WeaponSpec;
  owned: boolean;
  equipped: boolean;
  availableCi: number;
  playerStyle: PlayerStyle;
  theme: ThemeMode;
  onBuy: () => void;
  onEquip: () => void;
}) {
  const canAfford = availableCi >= spec.costCi;
  const dps = getWeaponSustainedDps(spec);
  const dmgText =
    spec.pellets > 1
      ? `${formatWeaponStatNumber(spec.damage)}×${spec.pellets}`
      : formatWeaponStatNumber(spec.damage);

  return (
    <div
      data-testid={`weapon-card-${spec.id}`}
      className={`flex flex-col justify-between gap-1.5 rounded-lg border-2 p-2 transition-colors ${
        equipped
          ? 'border-[#2563EB] bg-[#2563EB]/10'
          : owned
            ? 'border-[var(--card-border)]/45 bg-[var(--card-bg)]'
            : 'border-[var(--card-border)]/25 bg-[var(--surface-muted)]'
      }`}
    >
      <div className="flex items-start gap-2">
        <div className="rounded-md border border-[var(--card-border)]/25 bg-[var(--card-bg)]">
          <WeaponPreviewCanvas
            weaponId={spec.id}
            color={playerStyle.color}
            eyeStyle={playerStyle.eyeStyle}
            theme={theme}
          />
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-center justify-between gap-1.5">
            <span className="truncate text-xs font-extrabold text-[var(--ink)]">{spec.name}</span>
            <span
              className="inline-block h-2.5 w-2.5 shrink-0 rounded-sm border border-[var(--card-border)]/50"
              style={{ backgroundColor: spec.accent }}
              aria-hidden="true"
            />
          </div>
          <p className="mt-0.5 text-[10px] font-semibold leading-tight text-[var(--ink-soft)]">
            {spec.feature}
          </p>
          {(() => {
            const quota = getWeaponQuotaLabel(spec);
            return quota ? (
              <p className="mt-0.5 font-mono text-[9px] font-bold leading-tight text-[#B45309] dark:text-[#FBBF24]">
                {quota}
              </p>
            ) : null;
          })()}
        </div>
      </div>

      <div className="grid grid-cols-4 gap-1 rounded-md border border-[var(--card-border)]/15 bg-[var(--card-bg)]/70 px-1.5 py-1 text-center font-mono text-[10px] font-bold text-[var(--ink)] tabular">
        <div title="Урон за выстрел">
          <div className="text-[8px] font-sans font-bold uppercase text-[var(--ink-soft)]">Урон</div>
          {dmgText}
        </div>
        <div title="Магазин">
          <div className="text-[8px] font-sans font-bold uppercase text-[var(--ink-soft)]">Маг.</div>
          {spec.maxAmmo}
        </div>
        <div title="Перезарядка">
          <div className="text-[8px] font-sans font-bold uppercase text-[var(--ink-soft)]">Перез.</div>
          {formatWeaponStatNumber(spec.reloadDuration)}с
        </div>
        <div title="Средний урон в секунду с учётом перезарядки">
          <div className="text-[8px] font-sans font-bold uppercase text-[var(--ink-soft)]">У/С</div>
          {dps.toFixed(1)}
        </div>
      </div>

      {equipped ? (
        <button
          type="button"
          disabled
          data-testid={`weapon-btn-${spec.id}`}
          className="w-full cursor-default rounded-md border-2 border-[#2563EB] bg-[#2563EB] py-1 text-[11px] font-bold text-white"
        >
          Выбрано
        </button>
      ) : owned ? (
        <button
          type="button"
          data-testid={`weapon-btn-${spec.id}`}
          onClick={onEquip}
          className="btn-ink w-full cursor-pointer rounded-md border-2 border-[var(--card-border)] bg-[var(--card-bg)] py-1 text-[11px] font-bold text-[var(--ink)] hover:bg-[var(--surface-hover)]"
        >
          Выбрать
        </button>
      ) : (
        <button
          type="button"
          data-testid={`weapon-btn-${spec.id}`}
          disabled={!canAfford}
          onClick={onBuy}
          title={canAfford ? `Купить за ${spec.costCi} Ci` : `Нужно ${spec.costCi} Ci`}
          className={`w-full rounded-md border-2 py-1 font-mono text-[11px] font-bold transition-colors ${
            canAfford
              ? 'btn-ink cursor-pointer border-[#B45309] bg-[#F59E0B] text-[#182230] hover:bg-[#D97706]'
              : 'cursor-not-allowed border-[var(--card-border)]/25 bg-[var(--card-bg)]/50 text-[var(--ink-soft)] opacity-75'
          }`}
        >
          {canAfford ? `Купить · ${spec.costCi} Ci` : `Нужно ${spec.costCi} Ci`}
        </button>
      )}
    </div>
  );
}

export function PlayerStyleTab({
  playerStyle,
  weaponProgress,
  earnedCi,
  theme,
  visualTheme,
  onChange,
  onVisualThemeChange,
  onBuyWeapon,
  onEquipWeapon,
  inModal = false,
}: PlayerStyleTabProps) {
  const [section, setSection] = useState<'appearance' | 'weapons' | 'theme'>('appearance');
  const previewRef = useRef<HTMLCanvasElement | null>(null);
  const dark = theme === 'dark';
  const availableCi = getAvailableCi(earnedCi, weaponProgress);
  const equippedWeapon = getWeaponSpec(weaponProgress.equipped);

  useEffect(() => {
    if (section !== 'appearance') return;
    const canvas = previewRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const w = 132;
    const h = 104;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    let rafId = 0;
    let pointerAng = -0.18;
    const onMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      const cx = rect.left + rect.width * 0.45;
      const cy = rect.top + rect.height * 0.5;
      pointerAng = Math.atan2(e.clientY - cy, e.clientX - cx);
    };
    window.addEventListener('pointermove', onMove, { passive: true });

    const draw = (now: number) => {
      ctx.clearRect(0, 0, w, h);

      ctx.strokeStyle = dark ? 'rgba(148, 163, 184, 0.14)' : 'rgba(24, 34, 48, 0.08)';
      ctx.lineWidth = 1;
      for (let gx = 16; gx < w; gx += 20) {
        ctx.beginPath();
        ctx.moveTo(gx, 0);
        ctx.lineTo(gx, h);
        ctx.stroke();
      }
      for (let gy = 14; gy < h; gy += 20) {
        ctx.beginPath();
        ctx.moveTo(0, gy);
        ctx.lineTo(w, gy);
        ctx.stroke();
      }

      const bob = Math.sin(now * 0.0032) * 2.2;
      const cx = w * 0.45;
      const cy = h * 0.52 + bob;
      const r = 25;

      ctx.save();
      ctx.translate(cx, cy);

      ctx.fillStyle = dark ? 'rgba(2, 6, 23, 0.5)' : 'rgba(24, 34, 48, 0.18)';
      ctx.beginPath();
      ctx.ellipse(0, 10 - bob * 0.5, r * 0.96, r * 0.72, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.rotate(pointerAng);

      drawWeaponBarrel(ctx, weaponProgress.equipped, r, 0, {
        dark,
        ink: PALETTE.ink,
        inkSoft: PALETTE.inkSoft,
        scale: r / 19,
      });

      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      ctx.fillStyle = playerStyle.color;
      ctx.fill();

      ctx.beginPath();
      ctx.arc(-6, -7, r * 0.56, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.25)';
      ctx.fill();

      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      ctx.strokeStyle = dark ? '#020617' : '#182230';
      ctx.lineWidth = 3.4;
      ctx.stroke();

      drawPlayerEyes(ctx, playerStyle.eyeStyle, r / 19);
      ctx.restore();

      rafId = requestAnimationFrame(draw);
    };
    rafId = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', onMove);
    };
  }, [playerStyle, weaponProgress.equipped, dark, section]);

  const isDefault =
    playerStyle.color.toUpperCase() === DEFAULT_PLAYER_STYLE.color &&
    playerStyle.eyeStyle === DEFAULT_PLAYER_STYLE.eyeStyle;

  return (
    <div
      data-testid="style-panel"
      className={inModal ? 'w-full text-left' : 'hud-card mt-4 w-[min(660px,94vw)] rounded-xl p-4 text-left'}
    >
      {/* Top section tabs + Ci wallet */}
      <div className="mb-2 flex flex-wrap items-center justify-between gap-2 border-b border-[var(--card-border)]/15 pb-2">
        <div
          className="inline-flex items-center gap-1 rounded-lg border-2 border-[var(--card-border)] bg-[var(--surface-muted)] p-0.5"
          role="tablist"
          aria-label="Разделы персонажа"
        >
          <button
            type="button"
            role="tab"
            aria-selected={section === 'appearance'}
            data-testid="char-tab-appearance"
            onClick={() => setSection('appearance')}
            className={`cursor-pointer rounded-md px-3 py-1 text-xs font-bold transition-colors ${
              section === 'appearance'
                ? 'bg-[var(--card-bg)] text-[var(--ink)] shadow-[0_1px_0_var(--card-shadow)]'
                : 'text-[var(--ink-soft)] hover:text-[var(--ink)]'
            }`}
          >
            Внешность
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={section === 'weapons'}
            data-testid="char-tab-weapons"
            onClick={() => setSection('weapons')}
            className={`cursor-pointer rounded-md px-3 py-1 text-xs font-bold whitespace-nowrap transition-colors ${
              section === 'weapons'
                ? 'bg-[var(--card-bg)] text-[var(--ink)] shadow-[0_1px_0_var(--card-shadow)]'
                : 'text-[var(--ink-soft)] hover:text-[var(--ink)]'
            }`}
          >
            Оружие · {weaponProgress.unlocked.length}/{WEAPONS.length}
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={section === 'theme'}
            data-testid="char-tab-theme"
            onClick={() => setSection('theme')}
            className={`cursor-pointer rounded-md px-3 py-1 text-xs font-bold whitespace-nowrap transition-colors ${
              section === 'theme'
                ? 'bg-[var(--card-bg)] text-[var(--ink)] shadow-[0_1px_0_var(--card-shadow)]'
                : 'text-[var(--ink-soft)] hover:text-[var(--ink)]'
            }`}
          >
            Стиль
          </button>
        </div>

        <div
          data-testid="character-ci-balance"
          title={`Всего заработано: ${earnedCi} Ci`}
          className="inline-flex items-center gap-1.5 rounded-md border border-[#D97706] bg-[#FEF3C7] px-2.5 py-1 font-mono text-xs font-extrabold text-[#92400E] tabular dark:bg-[#78350F]/45 dark:text-[#FCD34D]"
        >
          <span className="font-sans text-[10px] font-bold uppercase opacity-80">Баланс</span>
          <span>{availableCi} Ci</span>
        </div>
      </div>

      {section === 'appearance' ? (
        <>
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--card-border)]/15 pb-3">
            <div className="flex items-center gap-3.5">
              <div className="overflow-hidden rounded-lg border-2 border-[var(--card-border)] bg-[var(--surface-muted)]">
                <canvas
                  ref={previewRef}
                  width={132}
                  height={104}
                  data-testid="style-preview-canvas"
                  className="block h-[104px] w-[132px]"
                  aria-label="Предпросмотр персонажа"
                />
              </div>
              <div className="flex flex-col gap-1">
                <span className="text-sm font-extrabold text-[var(--ink)]">Внешний вид шарика</span>
                <span className="text-xs font-semibold text-[var(--ink-soft)]">
                  Оружие: <b className="text-[var(--ink)]">{equippedWeapon.name}</b>
                </span>
                <span className="mt-0.5 inline-flex items-center gap-1.5 text-[11px] font-bold text-[var(--ink)]">
                  <span
                    className="inline-block h-3 w-3 rounded-sm border border-[var(--card-border)]"
                    style={{ backgroundColor: playerStyle.color }}
                  />
                  <span className="font-mono" data-testid="style-color-hex">
                    {playerStyle.color.toUpperCase()}
                  </span>
                  <span className="text-[var(--ink-soft)]">·</span>
                  <span>
                    {PLAYER_EYE_STYLES.find((e) => e.id === playerStyle.eyeStyle)?.label ?? 'Обычные'}
                  </span>
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => onChange({ ...DEFAULT_PLAYER_STYLE })}
              disabled={isDefault}
              className="cursor-pointer self-start rounded-md border border-[var(--card-border)]/25 px-2.5 py-1 text-[11px] font-bold text-[var(--ink-soft)] transition-colors hover:bg-[var(--surface-hover)] hover:text-[var(--ink)] disabled:cursor-default disabled:opacity-45"
            >
              Сброс
            </button>
          </div>

          <div className="mt-3">
            <div className="mb-1.5 flex items-center justify-between">
              <span className="text-xs font-extrabold uppercase tracking-wide text-[var(--ink-soft)]">
                Цвет
              </span>
              <label className="inline-flex cursor-pointer items-center gap-1.5 text-[11px] font-bold text-[var(--ink)]">
                <span>Свой цвет</span>
                <input
                  type="color"
                  data-testid="player-color-picker"
                  aria-label="Выбрать свой цвет игрока"
                  value={playerStyle.color}
                  onChange={(e) =>
                    onChange({
                      ...playerStyle,
                      color: sanitizeHexColor(e.target.value, playerStyle.color),
                    })
                  }
                  className="h-6 w-8 cursor-pointer rounded border border-[var(--card-border)] bg-transparent p-0"
                />
              </label>
            </div>
            <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Цвет игрока">
              {PLAYER_COLOR_PRESETS.map((preset) => {
                const active = playerStyle.color.toUpperCase() === preset.hex.toUpperCase();
                return (
                  <button
                    key={preset.hex}
                    type="button"
                    aria-label={preset.label}
                    aria-pressed={active}
                    data-color-preset={preset.hex}
                    onClick={() => onChange({ ...playerStyle, color: preset.hex })}
                    title={preset.label}
                    className={`h-8 w-8 cursor-pointer rounded-lg border-2 transition-transform hover:scale-105 ${
                      active
                        ? 'scale-105 border-[var(--ink)] ring-2 ring-[var(--ink)] ring-offset-2 ring-offset-[var(--card-bg)]'
                        : 'border-[var(--card-border)]/70'
                    }`}
                    style={{ backgroundColor: preset.hex }}
                  />
                );
              })}
            </div>
          </div>

          <div className="mt-3.5">
            <div className="mb-1.5 flex items-center justify-between">
              <span className="text-xs font-extrabold uppercase tracking-wide text-[var(--ink-soft)]">
                Форма глаз · {PLAYER_EYE_STYLES.length} вариантов
              </span>
            </div>
            <div
              className="grid grid-cols-4 gap-2 sm:grid-cols-7"
              role="group"
              aria-label="Форма глаз игрока"
            >
              {PLAYER_EYE_STYLES.map((opt) => {
                const active = playerStyle.eyeStyle === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    aria-pressed={active}
                    data-eye-style={opt.id}
                    onClick={() => onChange({ ...playerStyle, eyeStyle: opt.id })}
                    className={`flex cursor-pointer flex-col items-center justify-center gap-0.5 rounded-lg border-2 px-1 py-1.5 text-center transition-colors ${
                      active
                        ? 'border-[#2563EB] bg-[#2563EB]/12 text-[var(--ink)]'
                        : 'border-[var(--card-border)]/25 bg-[var(--surface-muted)] text-[var(--ink-soft)] hover:border-[var(--card-border)]/60 hover:text-[var(--ink)]'
                    }`}
                  >
                    <EyePreviewCanvas color={playerStyle.color} eyeStyle={opt.id} theme={theme} />
                    <span className="text-[10px] font-bold leading-tight">{opt.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </>
      ) : section === 'weapons' ? (
        <div>
          <p className="mb-2 text-[11px] font-semibold leading-snug text-[var(--ink-soft)]">
            Все орудия сбалансированы по среднему урону в секунду (У/С) — выбирайте стиль игры под любой режим. Открытие стоит по <b className="font-mono text-[var(--ink)]">100 Ci</b> за достижения.
          </p>
          <div className="grid max-h-[68vh] grid-cols-1 gap-2 overflow-y-auto pr-0.5 sm:grid-cols-2 lg:grid-cols-3">
            {WEAPONS.map((spec) => (
              <WeaponCard
                key={spec.id}
                spec={spec}
                owned={weaponProgress.unlocked.includes(spec.id)}
                equipped={weaponProgress.equipped === spec.id}
                availableCi={availableCi}
                playerStyle={playerStyle}
                theme={theme}
                onBuy={() => onBuyWeapon(spec.id)}
                onEquip={() => onEquipWeapon(spec.id)}
              />
            ))}
          </div>
        </div>
      ) : (
        <div data-testid="visual-theme-group" role="group" aria-label="Стиль игры">
          <p className="mb-3 text-[11px] font-semibold leading-snug text-[var(--ink-soft)]">
            Оформление арены, врагов, головных уборов и эффекта видимости — работает и в светлой, и в тёмной теме.
          </p>
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            {VISUAL_THEME_ORDER.map((tid) => {
              const meta = VISUAL_THEMES[tid];
              const previewPal = getVisualThemePalette(tid, theme);
              const active = visualTheme === tid;
              return (
                <button
                  key={tid}
                  type="button"
                  aria-pressed={active}
                  data-visual-theme-btn={tid}
                  onClick={() => onVisualThemeChange(tid)}
                  className={`flex cursor-pointer flex-col gap-2 rounded-xl border-2 p-3 text-left transition-colors ${
                    active
                      ? 'bg-[var(--card-bg)] shadow-[0_2px_0_var(--card-shadow)]'
                      : 'border-[var(--card-border)]/25 bg-[var(--surface-muted)] hover:border-[var(--card-border)]/65 hover:bg-[var(--surface-hover)]'
                  }`}
                  style={active ? { borderColor: meta.accent } : undefined}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span
                        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border-2"
                        style={{
                          backgroundColor: previewPal.paper,
                          borderColor: previewPal.entityBorder,
                          color: meta.accent,
                        }}
                        aria-hidden="true"
                      >
                        {tid === 'classic' && (
                          <svg width="16" height="16" viewBox="0 0 16 16">
                            <circle cx="8" cy="8" r="5" fill={meta.accent} stroke={previewPal.entityBorder} strokeWidth="1.5" />
                          </svg>
                        )}
                        {tid === 'newyear' && (
                          <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
                            <path d="M8 1.5v13M2.3 4.8l11.4 6.4M13.7 4.8L2.3 11.2" />
                          </svg>
                        )}
                        {tid === 'halloween' && (
                          <svg width="16" height="16" viewBox="0 0 16 16">
                            <ellipse cx="8" cy="9" rx="5.5" ry="4.5" fill="#EA580C" stroke={previewPal.entityBorder} strokeWidth="1.3" />
                            <path d="M8 2.5v2.5" stroke="#15803D" strokeWidth="1.8" strokeLinecap="round" />
                          </svg>
                        )}
                        {tid === 'meme' && (
                          <svg width="16" height="16" viewBox="0 0 16 16">
                            <rect x="1.5" y="5" width="13" height="2.6" fill={previewPal.entityBorder} />
                            <rect x="2.5" y="7" width="4.5" height="3.2" fill={previewPal.entityBorder} />
                            <rect x="9" y="7" width="4.5" height="3.2" fill={previewPal.entityBorder} />
                          </svg>
                        )}
                      </span>
                      <div>
                        <div className="text-sm font-extrabold leading-tight text-[var(--ink)]">
                          {meta.label}
                        </div>
                        <div className="mt-0.5 text-[10px] font-bold text-[var(--ink-soft)]">
                          Эффект: {meta.darknessLabel}
                        </div>
                      </div>
                    </div>
                    <span className="flex items-center gap-1" aria-hidden="true">
                      <span
                        className="h-3 w-3 rounded-sm border border-[var(--card-border)]/45"
                        style={{ backgroundColor: previewPal.paper }}
                      />
                      <span
                        className="h-3 w-3 rounded-sm border border-[var(--card-border)]/45"
                        style={{ backgroundColor: previewPal.arenaBorder }}
                      />
                      <span
                        className="h-3 w-3 rounded-sm border border-[var(--card-border)]/45"
                        style={{ backgroundColor: meta.accent }}
                      />
                    </span>
                  </div>
                  <p className="text-[11px] font-semibold leading-snug text-[var(--ink-soft)]">
                    {THEME_DESCRIPTIONS[tid]}
                  </p>
                  <div className="mt-auto pt-1">
                    <span
                      className={`inline-block rounded-md px-2 py-0.5 text-[11px] font-bold ${
                        active ? 'text-white' : 'bg-[var(--card-bg)] text-[var(--ink-soft)] border border-[var(--card-border)]/25'
                      }`}
                      style={active ? { backgroundColor: meta.accent } : undefined}
                    >
                      {active ? 'Выбрано' : 'Выбрать'}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

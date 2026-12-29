import { PLAYER_CONFIG } from './constants';
import { WeaponId, WeaponProgress, WeaponSpec } from './types';

export const WEAPON_COST_CI = 100;
export const DEFAULT_WEAPON_ID: WeaponId = 'pistol';

export const WEAPONS: readonly WeaponSpec[] = [
  {
    id: 'pistol',
    name: 'Пистолет',
    feature: 'Стандартный баланс для любого режима',
    costCi: 0,
    damage: 1.0,
    pellets: 1,
    maxAmmo: 12,
    fireInterval: 0.135,
    reloadDuration: 1.15,
    bulletSpeed: 760,
    bulletRadius: 5.5,
    spread: 0,
    pierce: 0,
    recoilKick: 7.5,
    accent: '#2563EB',
  },
  {
    id: 'smg',
    name: 'Автомат',
    feature: 'Высокий темп и вместительный магазин',
    costCi: WEAPON_COST_CI,
    damage: 0.65,
    pellets: 1,
    maxAmmo: 24,
    fireInterval: 0.08,
    reloadDuration: 1.6,
    bulletSpeed: 790,
    bulletRadius: 4.5,
    spread: 0.07,
    pierce: 0,
    recoilKick: 5.0,
    accent: '#0891B2',
  },
  {
    id: 'shotgun',
    name: 'Дробовик',
    feature: 'Веер из 5 дробин · малая дальность',
    costCi: WEAPON_COST_CI,
    damage: 0.52,
    pellets: 5,
    maxAmmo: 6,
    fireInterval: 0.36,
    reloadDuration: 1.35,
    bulletSpeed: 700,
    bulletRadius: 4.2,
    spread: 0.26,
    pierce: 0,
    maxRange: 340,
    recoilKick: 11.5,
    multishotMaxLevel: 2,
    magazineMaxLevel: 3,
    magazineBonusPerLevel: 2,
    accent: '#D97706',
  },
  {
    id: 'sniper',
    name: 'Винтовка',
    feature: 'Пробивает 1 цель насквозь · быстрая пуля',
    costCi: WEAPON_COST_CI,
    damage: 2.8,
    pellets: 1,
    maxAmmo: 5,
    fireInterval: 0.42,
    reloadDuration: 1.3,
    bulletSpeed: 1080,
    bulletRadius: 5.8,
    spread: 0,
    pierce: 1,
    recoilKick: 12.0,
    accent: '#7C3AED',
  },
  {
    id: 'revolver',
    name: 'Револьвер',
    feature: 'Мощные выстрелы и быстрая перезарядка',
    costCi: WEAPON_COST_CI,
    damage: 1.85,
    pellets: 1,
    maxAmmo: 6,
    fireInterval: 0.25,
    reloadDuration: 1.05,
    bulletSpeed: 880,
    bulletRadius: 6.3,
    spread: 0,
    pierce: 0,
    recoilKick: 10.0,
    accent: '#B45309',
  },
  {
    id: 'twin',
    name: 'Парные пушки',
    feature: 'Двойной залп с широкой полосой огня',
    costCi: WEAPON_COST_CI,
    damage: 0.56,
    pellets: 2,
    maxAmmo: 14,
    fireInterval: 0.17,
    reloadDuration: 1.25,
    bulletSpeed: 770,
    bulletRadius: 4.8,
    spread: 0.055,
    pierce: 0,
    recoilKick: 6.8,
    multishotMaxLevel: 2,
    magazineMaxLevel: 4,
    magazineBonusPerLevel: 3,
    accent: '#059669',
  },
  {
    id: 'minigun',
    name: 'Пулемёт',
    feature: 'Огромный магазин, разброс, долгая перезарядка',
    costCi: WEAPON_COST_CI,
    damage: 0.5,
    pellets: 1,
    maxAmmo: 36,
    fireInterval: 0.068,
    reloadDuration: 1.85,
    bulletSpeed: 730,
    bulletRadius: 4.3,
    spread: 0.12,
    pierce: 0,
    recoilKick: 4.2,
    accent: '#475569',
  },
  {
    id: 'flamethrower',
    name: 'Огнемёт',
    feature: 'Поток огня: поджигает врагов · малая дальность',
    costCi: WEAPON_COST_CI,
    damage: 0.42,
    pellets: 1,
    maxAmmo: 30,
    fireInterval: 0.06,
    reloadDuration: 1.35,
    bulletSpeed: 430,
    bulletRadius: 8.5,
    spread: 0.24,
    pierce: 1,
    maxRange: 270,
    recoilKick: 2.2,
    isFlame: true,
    multishotMaxLevel: 1,
    magazineMaxLevel: 3,
    magazineBonusPerLevel: 5,
    accent: '#F97316',
  },
  {
    id: 'grenade',
    name: 'Гранатомёт',
    feature: 'Небольшой взрыв по площади вокруг цели',
    costCi: WEAPON_COST_CI,
    damage: 2.9,
    pellets: 1,
    maxAmmo: 5,
    fireInterval: 0.44,
    reloadDuration: 1.45,
    bulletSpeed: 580,
    bulletRadius: 8.2,
    spread: 0,
    pierce: 0,
    recoilKick: 12.0,
    splashRadius: 52,
    splashMult: 0.45,
    multishotMaxLevel: 1,
    magazineMaxLevel: 2,
    magazineBonusPerLevel: 1,
    accent: '#EA580C',
  },
];

const WEAPON_MAP = new Map<WeaponId, WeaponSpec>(WEAPONS.map((w) => [w.id, w]));

export function isWeaponId(id: unknown): id is WeaponId {
  return typeof id === 'string' && WEAPON_MAP.has(id as WeaponId);
}

export function getWeaponSpec(id: WeaponId | undefined | null): WeaponSpec {
  if (id && WEAPON_MAP.has(id)) {
    return WEAPON_MAP.get(id)!;
  }
  return WEAPONS[0];
}

export function getWeaponSustainedDps(spec: WeaponSpec): number {
  const magDamage = spec.damage * spec.pellets * spec.maxAmmo;
  const cycle = spec.maxAmmo * spec.fireInterval + PLAYER_CONFIG.autoReloadDelay + spec.reloadDuration;
  return magDamage / Math.max(0.01, cycle);
}

export function createDefaultWeaponProgress(): WeaponProgress {
  return {
    unlocked: [DEFAULT_WEAPON_ID],
    equipped: DEFAULT_WEAPON_ID,
  };
}

export function getWeaponUpgradeMaxLevel(
  spec: WeaponSpec,
  upgradeId: import('./types').UpgradeId,
  defaultMaxLevel: number
): number {
  if (upgradeId === 'multishot' && spec.multishotMaxLevel !== undefined) {
    return spec.multishotMaxLevel;
  }
  if (upgradeId === 'magazine' && spec.magazineMaxLevel !== undefined) {
    return spec.magazineMaxLevel;
  }
  return defaultMaxLevel;
}

export function getWeaponMagazineBonus(spec: WeaponSpec): number {
  if (spec.magazineBonusPerLevel !== undefined) {
    return spec.magazineBonusPerLevel;
  }
  return Math.max(2, Math.round(spec.maxAmmo / 3));
}

export function getWeaponQuotaLabel(spec: WeaponSpec): string | null {
  if (spec.multishotMaxLevel === undefined && spec.magazineMaxLevel === undefined) {
    return null;
  }
  const parts: string[] = [];
  if (spec.multishotMaxLevel !== undefined) {
    parts.push(`залп ≤${spec.multishotMaxLevel}`);
  }
  if (spec.magazineMaxLevel !== undefined) {
    parts.push(`маг. ≤${spec.magazineMaxLevel}`);
  }
  return `Квота: ${parts.join(', ')}`;
}

export function sanitizeWeaponProgress(raw: unknown): WeaponProgress {
  if (!raw || typeof raw !== 'object') {
    return createDefaultWeaponProgress();
  }
  const obj = raw as { unlocked?: unknown; equipped?: unknown };
  const unlockedSet = new Set<WeaponId>([DEFAULT_WEAPON_ID]);
  const normalizeId = (val: unknown): WeaponId | null => {
    if (typeof val !== 'string') return null;
    if (val === 'cannon') return 'flamethrower';
    return WEAPON_MAP.has(val as WeaponId) ? (val as WeaponId) : null;
  };
  if (Array.isArray(obj.unlocked)) {
    for (const item of obj.unlocked) {
      const id = normalizeId(item);
      if (id) unlockedSet.add(id);
    }
  }
  const equippedId = normalizeId(obj.equipped);
  const equipped =
    equippedId && unlockedSet.has(equippedId) ? equippedId : DEFAULT_WEAPON_ID;
  return {
    unlocked: Array.from(unlockedSet),
    equipped,
  };
}

export function getSpentCi(progress: WeaponProgress): number {
  let spent = 0;
  for (const id of progress.unlocked) {
    if (id !== DEFAULT_WEAPON_ID) {
      spent += getWeaponSpec(id).costCi;
    }
  }
  return spent;
}

export function getAvailableCi(earnedCi: number, progress: WeaponProgress): number {
  return Math.max(0, earnedCi - getSpentCi(progress));
}

export function unlockWeapon(
  progress: WeaponProgress,
  id: WeaponId,
  earnedCi: number
): { next: WeaponProgress; ok: boolean; reason?: 'owned' | 'insufficient_ci' } {
  const spec = WEAPON_MAP.get(id);
  if (!spec) return { next: progress, ok: false, reason: 'owned' };
  if (progress.unlocked.includes(id)) {
    return { next: progress, ok: false, reason: 'owned' };
  }
  if (getAvailableCi(earnedCi, progress) < spec.costCi) {
    return { next: progress, ok: false, reason: 'insufficient_ci' };
  }
  return {
    ok: true,
    next: {
      unlocked: [...progress.unlocked, id],
      equipped: id,
    },
  };
}

export function equipWeapon(progress: WeaponProgress, id: WeaponId): WeaponProgress {
  if (!progress.unlocked.includes(id)) return progress;
  if (progress.equipped === id) return progress;
  return { ...progress, equipped: id };
}

export function formatWeaponStatNumber(value: number): string {
  if (Number.isInteger(value)) return String(value);
  return Number(value.toFixed(2)).toString();
}

function roundRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
): void {
  const rr = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.lineTo(x + w - rr, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + rr);
  ctx.lineTo(x + w, y + h - rr);
  ctx.quadraticCurveTo(x + w, y + h, x + w - rr, y + h);
  ctx.lineTo(x + rr, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - rr);
  ctx.lineTo(x, y + rr);
  ctx.quadraticCurveTo(x, y, x + rr, y);
  ctx.closePath();
}

/**
 * Draws the equipped weapon silhouette in local player coordinates (+X is aim direction).
 * Returns the tip X coordinate so muzzle flashes attach cleanly.
 */
export function drawWeaponBarrel(
  ctx: CanvasRenderingContext2D,
  weaponId: WeaponId,
  radius: number,
  recoilOffset: number,
  opts: {
    dark: boolean;
    ink: string;
    inkSoft: string;
    damageUpgrades?: number;
    hasPierce?: boolean;
    extraSideBarrels?: boolean;
    scale?: number;
  }
): number {
  const s = opts.scale ?? 1;
  const dmgGrow = Math.min(6, (opts.damageUpgrades ?? 0) * 1.1);
  const bodyCol = opts.dark ? '#334155' : opts.ink;
  const trimCol = opts.hasPierce ? '#A78BFA' : opts.dark ? '#94A3B8' : opts.inkSoft;
  const accentCol = getWeaponSpec(weaponId).accent;

  ctx.save();
  if (s !== 1) ctx.scale(s, s);
  const r = radius / s;
  const bx = r - 7 - recoilOffset / s;

  if (opts.extraSideBarrels && weaponId !== 'twin') {
    for (const dir of [-1, 1]) {
      ctx.save();
      ctx.rotate(dir * 0.24);
      ctx.fillStyle = opts.dark ? '#64748B' : opts.inkSoft;
      roundRectPath(ctx, r - 6 - (recoilOffset / s) * 0.7, -3.5, 14, 7, 3);
      ctx.fill();
      ctx.restore();
    }
  }

  let tipX = bx + 20 + dmgGrow;

  switch (weaponId) {
    case 'smg': {
      const w = 21 + dmgGrow * 0.7;
      // Side magazine stub
      ctx.fillStyle = trimCol;
      roundRectPath(ctx, bx + 6, 4, 5.5, 9, 2);
      ctx.fill();
      // Main receiver
      ctx.fillStyle = bodyCol;
      roundRectPath(ctx, bx, -5.5, w, 11, 3);
      ctx.fill();
      // Slim barrel tip
      roundRectPath(ctx, bx + w - 2, -2.8, 6.5, 5.6, 2);
      ctx.fill();
      ctx.fillStyle = accentCol;
      ctx.fillRect(bx + 3, -3.5, w - 7, 2.5);
      tipX = bx + w + 4.5;
      break;
    }

    case 'shotgun': {
      const w = 20 + dmgGrow * 0.8;
      // Wide thick pump housing
      ctx.fillStyle = bodyCol;
      roundRectPath(ctx, bx, -8.2, w, 16.4, 3.5);
      ctx.fill();
      // Flared muzzle collar
      ctx.fillStyle = accentCol;
      roundRectPath(ctx, bx + w - 5, -9.2, 6, 18.4, 2);
      ctx.fill();
      ctx.fillStyle = opts.dark ? '#CBD5E1' : '#94A3B8';
      ctx.fillRect(bx + 3, -5, w - 10, 2.6);
      ctx.fillRect(bx + 3, 2.4, w - 10, 2.6);
      tipX = bx + w + 1;
      break;
    }

    case 'sniper': {
      const w = 31 + dmgGrow;
      // Extra long precision barrel
      ctx.fillStyle = bodyCol;
      roundRectPath(ctx, bx, -4, w, 8, 2.5);
      ctx.fill();
      // Scope rail on top side
      ctx.fillStyle = accentCol;
      roundRectPath(ctx, bx + 2, -7.8, 12, 4.2, 1.8);
      ctx.fill();
      // Muzzle brake
      ctx.fillStyle = bodyCol;
      roundRectPath(ctx, bx + w - 4, -5.5, 6, 11, 2);
      ctx.fill();
      ctx.fillStyle = trimCol;
      ctx.fillRect(bx + 4, -1.6, w - 11, 2.2);
      tipX = bx + w + 2;
      break;
    }

    case 'revolver': {
      const w = 22 + dmgGrow * 0.7;
      // Round drum cylinder
      ctx.fillStyle = trimCol;
      ctx.beginPath();
      ctx.arc(bx + 5, 0, 7.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = opts.ink;
      ctx.lineWidth = 1.6;
      ctx.stroke();
      // Sleek barrel
      ctx.fillStyle = bodyCol;
      roundRectPath(ctx, bx + 6, -4.6, w - 5, 9.2, 2.5);
      ctx.fill();
      ctx.fillStyle = accentCol;
      ctx.fillRect(bx + 8, -2.5, w - 11, 2.2);
      tipX = bx + w + 1;
      break;
    }

    case 'twin': {
      const w = 21 + dmgGrow * 0.7;
      for (const dir of [-1, 1]) {
        const yOff = dir * 6.5;
        ctx.fillStyle = bodyCol;
        roundRectPath(ctx, bx, yOff - 3.6, w, 7.2, 2.8);
        ctx.fill();
        ctx.fillStyle = accentCol;
        ctx.fillRect(bx + 3, yOff - 1.6, w - 7, 2.2);
      }
      tipX = bx + w;
      break;
    }

    case 'minigun': {
      const w = 25 + dmgGrow * 0.6;
      // Rotary base drum
      ctx.fillStyle = bodyCol;
      roundRectPath(ctx, bx - 1, -8.5, 9, 17, 3);
      ctx.fill();
      // 3-barrel rotary cluster
      for (const yOff of [-5.8, 0, 5.8]) {
        ctx.fillStyle = bodyCol;
        roundRectPath(ctx, bx + 5, yOff - 2.2, w - 4, 4.4, 2);
        ctx.fill();
      }
      // Barrel clamp bands
      ctx.fillStyle = trimCol;
      ctx.fillRect(bx + 12, -7.8, 3.2, 15.6);
      ctx.fillRect(bx + w - 4, -7.8, 3.2, 15.6);
      tipX = bx + w + 1;
      break;
    }

    case 'flamethrower': {
      const w = 24 + dmgGrow * 0.6;
      // Twin orange pressurized fuel canisters on the flanks
      ctx.fillStyle = accentCol;
      roundRectPath(ctx, bx + 1, -9.2, 11, 5.2, 2.2);
      ctx.fill();
      roundRectPath(ctx, bx + 1, 4.0, 11, 5.2, 2.2);
      ctx.fill();
      // Main insulated torch pipe
      ctx.fillStyle = bodyCol;
      roundRectPath(ctx, bx, -4.6, w, 9.2, 3);
      ctx.fill();
      // Wide nozzle shroud
      ctx.fillStyle = trimCol;
      roundRectPath(ctx, bx + w - 6, -6.5, 6.2, 13, 2);
      ctx.fill();
      // Pilot flame tip
      ctx.fillStyle = '#FACC15';
      ctx.beginPath();
      ctx.arc(bx + w + 2.2, 0, 2.8, 0, Math.PI * 2);
      ctx.fill();
      tipX = bx + w + 2;
      break;
    }

    case 'grenade': {
      const w = 22 + dmgGrow * 0.7;
      // Wide short launcher tube
      ctx.fillStyle = bodyCol;
      roundRectPath(ctx, bx - 1, -8.5, w, 17, 4);
      ctx.fill();
      // High-visibility hazard collar
      ctx.fillStyle = accentCol;
      ctx.fillRect(bx + w - 10, -8.5, 5.5, 17);
      // Wide rim ring
      ctx.fillStyle = bodyCol;
      roundRectPath(ctx, bx + w - 4, -9.5, 5, 19, 2);
      ctx.fill();
      tipX = bx + w + 1;
      break;
    }

    case 'pistol':
    default: {
      const w = 20 + dmgGrow;
      const h = 12 + Math.min(4, (opts.damageUpgrades ?? 0) * 1.1);
      ctx.fillStyle = bodyCol;
      roundRectPath(ctx, bx, -h / 2, w, h, 4);
      ctx.fill();
      ctx.fillStyle = trimCol;
      ctx.fillRect(bx + 3, -h / 2 + 2, w - 8, 3);
      tipX = bx + w;
      break;
    }
  }

  ctx.restore();
  return tipX * s;
}

import {
  AchievementEvent,
  AchievementProgress,
  AchievementStatKey,
  AchievementToast,
  OneTimeAchievementId,
} from './types';

export interface TieredAchievementDef {
  id: AchievementStatKey;
  title: string;
  description: string;
  unit: string;
  thresholds: readonly [number, number, number, number];
  pointsCi: readonly [number, number, number, number];
  accent: string;
  icon: 'sword' | 'medkit' | 'spark' | 'hazard' | 'dash';
}

export interface OneTimeAchievementDef {
  id: OneTimeAchievementId;
  title: string;
  description: string;
  pointsCi: number;
  accent: string;
  icon:
    | 'base'
    | 'fire'
    | 'skull'
    | 'matryoshka'
    | 'bomb'
    | 'clock'
    | 'combo'
    | 'shield'
    | 'heart'
    | 'eye';
}

export const TIER_LABELS: readonly [string, string, string, string, string] = [
  'Не начато',
  'Бронза',
  'Серебро',
  'Золото',
  'Платина',
];

export const TIER_COLORS: readonly [string, string, string, string, string] = [
  '#64748B',
  '#B45309',
  '#64748B',
  '#D97706',
  '#2563EB',
];

export const TIERED_ACHIEVEMENTS: readonly TieredAchievementDef[] = [
  {
    id: 'kills',
    title: 'Истребитель кубов',
    description: 'Уничтожено врагов за все игры',
    unit: 'врагов',
    thresholds: [25, 100, 350, 1000],
    pointsCi: [10, 20, 35, 50],
    accent: '#E14D43',
    icon: 'sword',
  },
  {
    id: 'medkitHeal',
    title: 'Полевой санитар',
    description: 'Восстановлено HP аптечками за все игры',
    unit: 'HP',
    thresholds: [100, 350, 1000, 2500],
    pointsCi: [10, 20, 30, 45],
    accent: '#10B981',
    icon: 'medkit',
  },
  {
    id: 'buffsCollected',
    title: 'Охотник за плюшками',
    description: 'Собрано баффов за все игры',
    unit: 'баффов',
    thresholds: [10, 30, 80, 200],
    pointsCi: [10, 15, 25, 40],
    accent: '#2563EB',
    icon: 'spark',
  },
  {
    id: 'debuffsCollected',
    title: 'Магнит для проблем',
    description: 'Собрано дебаффов за все игры',
    unit: 'дебаффов',
    thresholds: [10, 25, 60, 150],
    pointsCi: [10, 15, 25, 40],
    accent: '#9333EA',
    icon: 'hazard',
  },
  {
    id: 'dashKills',
    title: 'Тараном по геометрии',
    description: 'Убийств рывком за все игры',
    unit: 'убийств',
    thresholds: [5, 20, 50, 150],
    pointsCi: [15, 25, 35, 50],
    accent: '#0D9488',
    icon: 'dash',
  },
];

export const ONE_TIME_ACHIEVEMENTS: readonly OneTimeAchievementDef[] = [
  {
    id: 'destroyBase',
    title: 'Штурмовик',
    description: 'Уничтожить красную базу врага в режиме «Атака базы»',
    pointsCi: 30,
    accent: '#DC2626',
    icon: 'base',
  },
  {
    id: 'absurdDeath',
    title: 'Да как так то!',
    description: 'Собрать 3+ дебаффа разом и погибнуть от огня',
    pointsCi: 45,
    accent: '#EA580C',
    icon: 'fire',
  },
  {
    id: 'bigDaddy',
    title: 'Большой папочка',
    description: 'Добить огромный куб рывком (можно заранее ослабить пулями)',
    pointsCi: 50,
    accent: '#E11D48',
    icon: 'skull',
  },
  {
    id: 'matryoshkaDash',
    title: 'Сюрприз внутри!',
    description: 'Добить матрёшку рывком прямо в лоб',
    pointsCi: 20,
    accent: '#16A34A',
    icon: 'matryoshka',
  },
  {
    id: 'bombDeath',
    title: 'Сапёр-любитель',
    description: 'Ошибиться всего один раз и погибнуть от взрыва бомбы',
    pointsCi: 10,
    accent: '#F97316',
    icon: 'bomb',
  },
  {
    id: 'fastDeath',
    title: 'Спидран по ошибкам',
    description: 'Проиграть быстрее чем за 12 секунд после старта',
    pointsCi: 10,
    accent: '#BE123C',
    icon: 'clock',
  },
  {
    id: 'combo15',
    title: 'Свинцовый бухгалтер',
    description: 'Набить комбо ×15 за один забег',
    pointsCi: 25,
    accent: '#D97706',
    icon: 'combo',
  },
  {
    id: 'untouchedHouse',
    title: 'Не царапнули!',
    description: 'Дойти до 3-й волны в «Защите базы» с целым домом',
    pointsCi: 40,
    accent: '#2563EB',
    icon: 'shield',
  },
  {
    id: 'clutchKill',
    title: 'Ну почти не больно',
    description: 'Уничтожить врага, имея 10 HP или меньше',
    pointsCi: 15,
    accent: '#DB2777',
    icon: 'heart',
  },
  {
    id: 'moleMode',
    title: 'Режим крота',
    description: 'Уничтожить 3 врагов за время одного дебаффа «Тьма»',
    pointsCi: 30,
    accent: '#475569',
    icon: 'eye',
  },
];

const ONE_TIME_MAP = new Map<OneTimeAchievementId, OneTimeAchievementDef>(
  ONE_TIME_ACHIEVEMENTS.map((def) => [def.id, def])
);
const TIERED_MAP = new Map<AchievementStatKey, TieredAchievementDef>(
  TIERED_ACHIEVEMENTS.map((def) => [def.id, def])
);

export function createEmptyAchievementProgress(): AchievementProgress {
  return {
    stats: {
      kills: 0,
      medkitHeal: 0,
      buffsCollected: 0,
      debuffsCollected: 0,
      dashKills: 0,
    },
    unlocked: {},
  };
}

export function sanitizeAchievementProgress(raw: unknown): AchievementProgress {
  const base = createEmptyAchievementProgress();
  if (!raw || typeof raw !== 'object') return base;
  const obj = raw as { stats?: Record<string, unknown>; unlocked?: Record<string, unknown> };
  if (obj.stats && typeof obj.stats === 'object') {
    for (const def of TIERED_ACHIEVEMENTS) {
      const val = obj.stats[def.id];
      if (typeof val === 'number' && Number.isFinite(val) && val >= 0) {
        base.stats[def.id] = Math.floor(val);
      }
    }
  }
  if (obj.unlocked && typeof obj.unlocked === 'object') {
    for (const def of ONE_TIME_ACHIEVEMENTS) {
      const ts = obj.unlocked[def.id];
      if (typeof ts === 'number' && Number.isFinite(ts) && ts > 0) {
        base.unlocked[def.id] = ts;
      }
    }
  }
  return base;
}

export function getTierLevel(value: number, thresholds: readonly number[]): number {
  let level = 0;
  for (let i = 0; i < thresholds.length; i++) {
    if (value >= thresholds[i]) level = i + 1;
    else break;
  }
  return level;
}

export function getTierProgressMeta(
  value: number,
  thresholds: readonly number[]
): {
  level: number;
  maxLevel: number;
  prevThreshold: number;
  nextThreshold: number | null;
  pct: number;
} {
  const level = getTierLevel(value, thresholds);
  const maxLevel = thresholds.length;
  if (level >= maxLevel) {
    return {
      level,
      maxLevel,
      prevThreshold: thresholds[maxLevel - 1],
      nextThreshold: null,
      pct: 100,
    };
  }
  const prevThreshold = level > 0 ? thresholds[level - 1] : 0;
  const nextThreshold = thresholds[level];
  const span = Math.max(1, nextThreshold - prevThreshold);
  const pct = Math.max(0, Math.min(100, Math.round(((value - prevThreshold) / span) * 100)));
  return { level, maxLevel, prevThreshold, nextThreshold, pct };
}

let toastSeq = 0;

export function applyAchievementEvents(
  progress: AchievementProgress,
  events: readonly AchievementEvent[],
  now = Date.now()
): { next: AchievementProgress; toasts: AchievementToast[] } {
  if (events.length === 0) {
    return { next: progress, toasts: [] };
  }

  let changed = false;
  const nextStats: Record<AchievementStatKey, number> = { ...progress.stats };
  const nextUnlocked: Partial<Record<OneTimeAchievementId, number>> = { ...progress.unlocked };
  const toasts: AchievementToast[] = [];

  for (const ev of events) {
    if (ev.type === 'stat') {
      const def = TIERED_MAP.get(ev.stat);
      if (!def || !Number.isFinite(ev.amount) || ev.amount <= 0) continue;
      const before = nextStats[ev.stat] ?? 0;
      const after = before + Math.floor(ev.amount);
      if (after === before) continue;
      nextStats[ev.stat] = after;
      changed = true;

      const beforeTier = getTierLevel(before, def.thresholds);
      const afterTier = getTierLevel(after, def.thresholds);
      if (afterTier > beforeTier) {
        let gainedCi = 0;
        for (let t = beforeTier; t < afterTier; t++) {
          gainedCi += def.pointsCi[t];
        }
        toasts.push({
          uid: `tier-${def.id}-${afterTier}-${now}-${++toastSeq}`,
          title: def.title,
          subtitle: `${def.thresholds[afterTier - 1]} ${def.unit}`,
          accent: TIER_COLORS[afterTier],
          tierLabel: TIER_LABELS[afterTier],
          pointsCi: gainedCi,
        });
      }
    } else if (ev.type === 'unlock') {
      const def = ONE_TIME_MAP.get(ev.id);
      if (!def || nextUnlocked[ev.id]) continue;
      nextUnlocked[ev.id] = now;
      changed = true;
      toasts.push({
        uid: `one-${def.id}-${now}-${++toastSeq}`,
        title: def.title,
        subtitle: def.description,
        accent: def.accent,
        tierLabel: 'Достижение',
        pointsCi: def.pointsCi,
      });
    }
  }

  if (!changed) {
    return { next: progress, toasts: [] };
  }
  return {
    next: { stats: nextStats, unlocked: nextUnlocked },
    toasts,
  };
}

export function getAchievementSummary(progress: AchievementProgress): {
  unlockedCount: number;
  totalCount: number;
  earnedCi: number;
  totalCi: number;
} {
  let unlockedCount = 0;
  let totalCount = ONE_TIME_ACHIEVEMENTS.length;
  let earnedCi = 0;
  let totalCi = 0;
  for (const def of TIERED_ACHIEVEMENTS) {
    totalCount += def.thresholds.length;
    const lvl = getTierLevel(progress.stats[def.id] ?? 0, def.thresholds);
    unlockedCount += lvl;
    for (let i = 0; i < def.pointsCi.length; i++) {
      totalCi += def.pointsCi[i];
      if (i < lvl) earnedCi += def.pointsCi[i];
    }
  }
  for (const def of ONE_TIME_ACHIEVEMENTS) {
    totalCi += def.pointsCi;
    if (progress.unlocked[def.id]) {
      unlockedCount += 1;
      earnedCi += def.pointsCi;
    }
  }
  return { unlockedCount, totalCount, earnedCi, totalCi };
}

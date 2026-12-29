import { CubeKind } from './types';

export const STORAGE_BEST_KEY = 'circle_vs_cubes_best_v1';
export const STORAGE_THEME_KEY = 'circle_vs_cubes_theme_v1';
export const STORAGE_CUSTOM_DIFF_KEY = 'circle_vs_cubes_custom_diff_v1';
export const STORAGE_RECENT_GAMES_KEY = 'circle_vs_cubes_recent_v1';
export const STORAGE_PLAYER_STYLE_KEY = 'circle_vs_cubes_player_style_v1';
export const STORAGE_ACHIEVEMENTS_KEY = 'circle_vs_cubes_achievements_v1';
export const STORAGE_WEAPONS_KEY = 'circle_vs_cubes_weapons_v1';
export const STORAGE_VISUAL_THEME_KEY = 'circle_vs_cubes_visual_theme_v1';

export const DEFAULT_PLAYER_STYLE: import('./types').PlayerStyle = {
  color: '#2563EB',
  eyeStyle: 'classic',
};

export const PLAYER_COLOR_PRESETS: ReadonlyArray<{ hex: string; label: string }> = [
  { hex: '#2563EB', label: 'Синий' },
  { hex: '#059669', label: 'Изумруд' },
  { hex: '#DC2626', label: 'Алый' },
  { hex: '#7C3AED', label: 'Фиолетовый' },
  { hex: '#D97706', label: 'Янтарный' },
  { hex: '#0891B2', label: 'Бирюзовый' },
  { hex: '#DB2777', label: 'Розовый' },
  { hex: '#334155', label: 'Графит' },
];

export const PLAYER_EYE_STYLES: ReadonlyArray<{ id: import('./types').PlayerEyeStyle; label: string }> = [
  { id: 'classic', label: 'Обычные' },
  { id: 'focused', label: 'Прищур' },
  { id: 'happy', label: 'Весёлые' },
  { id: 'sleepy', label: 'Сонные' },
  { id: 'star', label: 'Звёзды' },
  { id: 'cross', label: 'Крестики' },
  { id: 'visor', label: 'Визор' },
];
export const MAX_RECENT_GAMES = 5;
export const DARKNESS_RADIUS = 140;

export const PALETTE = {
  paper: '#F2F4F7',
  paperDeep: '#E6EAF0',
  gridDot: '#CFD7E3',
  gridLine: 'rgba(24, 34, 48, 0.055)',
  arenaBorder: '#B9C4D4',
  ink: '#182230',
  inkSoft: '#4A596D',
  white: '#FFFFFF',
  player: '#2563EB',
  playerLight: '#60A5FA',
  playerDark: '#1D4ED8',
  bullet: '#182230',
  bulletCore: '#FACC15',
  enemyBullet: '#7C3AED',
  shell: '#D97706',
  medkitCross: '#DC2626',
  medkitRing: '#10B981',
  chaser: '#E14D43',
  dasher: '#0D9488',
  heavy: '#D97706',
  ranged: '#7C3AED',
  turret: '#DB2777',
  turretBody: '#831843',
  bomb: '#F97316',
  bombBody: '#1F2937',
  juggernaut: '#E11D48',
  juggernautBody: '#334155',
  matryoshka: '#16A34A',
  matryoshkaMini: '#84CC16',
  hitFlash: '#FFFFFF',
} as const;

export const ARENA_PADDING = 36;

export const PLAYER_CONFIG = {
  radius: 19,
  maxHp: 100,
  maxSpeed: 330,
  accel: 2400,
  friction: 1750,
  maxAmmo: 12,
  reloadDuration: 1.15,
  autoReloadDelay: 0.16,
  fireInterval: 0.135,
  bulletSpeed: 760,
  bulletRadius: 5.5,
  bulletDamage: 1,
  bulletLife: 1.35,
  dashSpeed: 780,
  dashDuration: 0.15,
  dashCooldown: 1.2,
  invulnDuration: 0.65,
  recoilKick: 7.5,
} as const;

export const ENEMY_SPECS: Record<
  CubeKind,
  {
    size: number;
    hp: number;
    speed: number;
    damage: number;
    points: number;
    color: string;
    minWave: number;
  }
> = {
  chaser: {
    size: 32,
    hp: 2,
    speed: 118,
    damage: 14,
    points: 10,
    color: PALETTE.chaser,
    minWave: 1,
  },
  dasher: {
    size: 27,
    hp: 2,
    speed: 132,
    damage: 18,
    points: 20,
    color: PALETTE.dasher,
    minWave: 2,
  },
  heavy: {
    size: 46,
    hp: 5,
    speed: 74,
    damage: 22,
    points: 35,
    color: PALETTE.heavy,
    minWave: 2,
  },
  ranged: {
    size: 34,
    hp: 3,
    speed: 96,
    damage: 15,
    points: 25,
    color: PALETTE.ranged,
    minWave: 3,
  },
  turret: {
    size: 36,
    hp: 3,
    speed: 82,
    damage: 16,
    points: 32,
    color: PALETTE.turret,
    minWave: 2,
  },
  bomb: {
    size: 34,
    hp: 2,
    speed: 108,
    damage: 14,
    points: 30,
    color: PALETTE.bomb,
    minWave: 2,
  },
  juggernaut: {
    size: 58,
    hp: 25,
    speed: 58,
    damage: 28,
    points: 85,
    color: PALETTE.juggernaut,
    minWave: 1,
  },
  matryoshka: {
    size: 38,
    hp: 4,
    speed: 94,
    damage: 16,
    points: 30,
    color: PALETTE.matryoshka,
    minWave: 2,
  },
  matryoshkaMini: {
    size: 20,
    hp: 1,
    speed: 205,
    damage: 10,
    points: 10,
    color: PALETTE.matryoshkaMini,
    minWave: 1,
  },
};

export const BOMB_BLAST_RADIUS = 135;
export const EXPLOSIVE_SHOT_BLAST_RADIUS = ENEMY_SPECS.chaser.size; // diameter = 2 standard cubes (64px)
export const TURRET_BULLET_SPEED = 330 * 2; // 660 (200% of original speed)
export const DASH_HIT_CHANCE = 0.4;
export const DASH_MAX_TARGETS = 3;
export const DASH_HIT_DAMAGE = ENEMY_SPECS.chaser.damage; // basic cube damage in normal mode (14)
export const DASH_KNOCKBACK = 260;
export const DEFAULT_BOMB_SHOT_EXPLODE_CHANCE = 0.25;
export const JUGGERNAUT_SPAWN_INTERVAL = 15;

export const POOL_SIZES = {
  bullets: 120,
  particles: 260,
  texts: 40,
  afterimages: 24,
} as const;

export const COMBO_WINDOW = 2.6;
export const MEDKIT_HEAL = 25;
export const MEDKIT_LIFE = 14;
export const HITSTOP_KILL = 0.032;
export const HITSTOP_HEAVY_KILL = 0.055;
export const HITSTOP_HURT = 0.05;

export const UPGRADE_SPECS: Record<
  import('./types').UpgradeId,
  {
    title: string;
    effectText: string;
    maxLevel: number;
    accent: string;
  }
> = {
  damage: {
    title: 'Калибр',
    effectText: '+1 урон пули',
    maxLevel: 6,
    accent: '#E14D43',
  },
  fireRate: {
    title: 'Скорострельность',
    effectText: 'Быстрее на 18%',
    maxLevel: 5,
    accent: '#D97706',
  },
  multishot: {
    title: 'Мультивыстрел',
    effectText: '+1 пуля в залпе',
    maxLevel: 4,
    accent: '#2563EB',
  },
  magazine: {
    title: 'Магазин',
    effectText: '+4 патрона',
    maxLevel: 5,
    accent: '#CA8A04',
  },
  reload: {
    title: 'Перезарядка',
    effectText: 'Быстрее на 20%',
    maxLevel: 4,
    accent: '#0D9488',
  },
  pierce: {
    title: 'Бронебойные',
    effectText: '+1 пробитие цели',
    maxLevel: 3,
    accent: '#7C3AED',
  },
  vitality: {
    title: 'Корпус',
    effectText: '+25 макс. HP (до 500) и лечение',
    maxLevel: 16,
    accent: '#10B981',
  },
  crit: {
    title: 'Крит. удар',
    effectText: '+1% шанс крита (×1,5 урон, макс. 7%)',
    maxLevel: 5,
    accent: '#D97706',
  },
};

export const MAX_HP_CAP = 500;
export const CRIT_BASE_CHANCE = 0.02;
export const CRIT_CHANCE_STEP = 0.01;
export const CRIT_MAX_CHANCE = 0.07;
export const CRIT_DAMAGE_MULT = 1.5;

export const DIFFICULTY_SPECS: Record<
  import('./types').DifficultyId,
  import('./types').DifficultyConfig
> = {
  easy: {
    id: 'easy',
    label: 'Лёгкая',
    enemySpeedMult: 0.82,
    enemyHpMult: 0.85,
    enemyDamageMult: 0.72,
    spawnIntervalMult: 1.28,
    scoreMult: 0.8,
    maxTraps: 2,
    trapSpawnInterval: 9.5,
  },
  normal: {
    id: 'normal',
    label: 'Обычная',
    enemySpeedMult: 1,
    enemyHpMult: 1,
    enemyDamageMult: 1,
    spawnIntervalMult: 1,
    scoreMult: 1,
    maxTraps: 3,
    trapSpawnInterval: 7.0,
  },
  hard: {
    id: 'hard',
    label: 'Сложная',
    enemySpeedMult: 1.2,
    enemyHpMult: 1.25,
    enemyDamageMult: 1.3,
    spawnIntervalMult: 0.78,
    scoreMult: 1.4,
    maxTraps: 5,
    trapSpawnInterval: 4.8,
  },
  impossible: {
    id: 'impossible',
    label: 'Невозможно',
    enemySpeedMult: 1.52,
    enemyHpMult: 1.75,
    enemyDamageMult: 1.85,
    spawnIntervalMult: 0.52,
    scoreMult: 2.2,
    maxTraps: 8,
    trapSpawnInterval: 2.9,
  },
  custom: {
    id: 'custom',
    label: 'Кастомная',
    enemySpeedMult: 1,
    enemyHpMult: 1,
    enemyDamageMult: 1,
    spawnIntervalMult: 1,
    scoreMult: 1,
    maxTraps: 3,
    trapSpawnInterval: 7.0,
    playerMaxHp: 100,
    playerSpeedMult: 1,
    bombsEnabled: true,
    bombShotExplodeChance: DEFAULT_BOMB_SHOT_EXPLODE_CHANCE,
    buffsEnabled: true,
  },
};

export const DEFAULT_CUSTOM_SETTINGS: import('./types').CustomDifficultySettings = {
  enemySpeedMult: 1,
  enemyHpMult: 1,
  enemyDamageMult: 1,
  spawnIntervalMult: 1,
  maxTraps: 3,
  trapSpawnInterval: 7.0,
  playerMaxHp: 100,
  houseMaxHp: 1000,
  houseTurretEnabled: true,
  enemyBaseMaxHp: 1500,
  playerSpeedMult: 1,
  bombsEnabled: true,
  bombShotExplodeChance: DEFAULT_BOMB_SHOT_EXPLODE_CHANCE,
  buffsEnabled: true,
};

export const TRAP_SPECS: Record<
  import('./types').TrapKind,
  {
    label: string;
    shortLabel: string;
    popup: string;
    duration: number;
    color: string;
    fill: string;
    radius: number;
  }
> = {
  slowFire: {
    label: 'Медленная стрельба',
    shortLabel: 'Стрельба −40%',
    popup: 'Темп стрельбы −40%!',
    duration: 6.0,
    color: '#D97706',
    fill: 'rgba(217, 119, 6, 0.16)',
    radius: 28,
  },
  vulnerable: {
    label: 'Уязвимость',
    shortLabel: 'Урон врагов +50%',
    popup: 'Урон врагов +50%!',
    duration: 6.0,
    color: '#BE123C',
    fill: 'rgba(190, 18, 60, 0.15)',
    radius: 28,
  },
  sluggish: {
    label: 'Вязкий пол',
    shortLabel: 'Скорость −30%',
    popup: 'Скорость −30%!',
    duration: 5.0,
    color: '#0F766E',
    fill: 'rgba(15, 118, 110, 0.16)',
    radius: 30,
  },
  inverted: {
    label: 'Обратное управление',
    shortLabel: 'Инверсия',
    popup: 'Обратное управление!',
    duration: 5.0,
    color: '#9333EA',
    fill: 'rgba(147, 51, 234, 0.16)',
    radius: 28,
  },
  darkness: {
    label: 'Тьма',
    shortLabel: 'Тьма',
    popup: 'Тьма!',
    duration: 6.0,
    color: '#475569',
    fill: 'rgba(15, 23, 42, 0.24)',
    radius: 28,
  },
  burn: {
    label: 'Огонь',
    shortLabel: 'Огонь',
    popup: 'Горение!',
    duration: 10.0,
    color: '#DC2626',
    fill: 'rgba(239, 68, 68, 0.18)',
    radius: 28,
  },
  doubleVision: {
    label: 'Раздвоение',
    shortLabel: 'Раздвоение',
    popup: 'Раздвоение!',
    duration: 7.5,
    color: '#0891B2',
    fill: 'rgba(8, 145, 178, 0.16)',
    radius: 28,
  },
  jammed: {
    label: 'Осечка',
    shortLabel: 'Перезарядка +60%',
    popup: 'Осечка!',
    duration: 5.0,
    color: '#92400E',
    fill: 'rgba(146, 64, 14, 0.16)',
    radius: 28,
  },
  slippery: {
    label: 'Гололёд',
    shortLabel: 'Гололёд',
    popup: 'Гололёд!',
    duration: 6.0,
    color: '#0369A1',
    fill: 'rgba(3, 105, 161, 0.16)',
    radius: 30,
  },
};

export const TRAP_WEIGHTS: ReadonlyArray<readonly [import('./types').TrapKind, number]> = [
  ['slowFire', 2],
  ['vulnerable', 2],
  ['sluggish', 2],
  ['inverted', 2],
  ['darkness', 2],
  ['burn', 2],
  ['doubleVision', 0.7], // rare phantom-double debuff
  ['jammed', 2],
  ['slippery', 2],
];

export const BURN_TICK_INTERVAL = 0.5;
export const BURN_TICK_DAMAGE = 1;
export const ENEMY_BURN_DURATION = 3.0;
export const DEBUFF_JAMMED_RELOAD_MULT = 1.6;
export const DEBUFF_JAMMED_SPREAD_BONUS = 0.14;
export const DEBUFF_SLIPPERY_ACCEL_MULT = 0.55;
export const DEBUFF_SLIPPERY_FRICTION_MULT = 0.16;

export const HOUSE_WIDTH = 68;
export const HOUSE_HEIGHT = 52;
export const HOUSE_MAX_HP = 1000;
export const HOUSE_CUSTOM_HP_MIN = 50;
export const HOUSE_CUSTOM_HP_MAX = 2000;
export const HOUSE_HIT_COOLDOWN = 0.75;
export const HOUSE_HEAL_ON_KILL = 5;
export const HOUSE_HEAL_ON_DASH_KILL = 20;
export const HOUSE_TURRET_FIRE_INTERVAL_MULT = 2.5;
export const HOUSE_TURRET_DAMAGE_PENALTY = 1;
export const HOUSE_TURRET_MIN_DAMAGE = 0.5;
export const HOUSE_TURRET_TURN_SPEED = 3.2; // rad/s (~183 deg/s)
export const HOUSE_TURRET_AIM_TOLERANCE = (2 * Math.PI) / 180; // 2 degrees
export const HOUSE_TURRET_DOUBLE_VISION_MISS_CHANCE = 0.4;
export const PLAYER_RESPAWN_TIME = 2.5;

export const ENEMY_BASE_WIDTH = 84;
export const ENEMY_BASE_HEIGHT = 172;
export const ENEMY_BASE_RIGHT_MARGIN = 26;
export const ENEMY_BASE_TURRET_RANGE = 440;
export const ENEMY_BASE_PLAYER_BULLET_RANGE = 340;
export const ENEMY_BASE_TURRET_DAMAGE = 12;
export const ENEMY_BASE_TURRET_BULLET_SPEED = 560;
export const ENEMY_BASE_TURRET_BULLET_RADIUS = 6;
export const ENEMY_BASE_SPAWN_INTERVAL = 5.0;
export const ENEMY_BASE_SPAWN_INTERVAL_MIN = 1.0;
export const ENEMY_BASE_SPAWN_INTERVAL_MAX = 5.0;
export const ENEMY_BASE_SPAWN_INTERVAL_BY_DIFFICULTY: Record<import('./types').DifficultyId, number> = {
  easy: 5.0,
  normal: 3.5,
  hard: 2.0,
  impossible: 1.0,
  custom: 3.0,
};
export const ENEMY_BASE_CUSTOM_HP_MIN = 500;
export const ENEMY_BASE_CUSTOM_HP_MAX = 5000;
export const ENEMY_BASE_VICTORY_BONUS = 500;
export const ENEMY_BASE_HP_BY_DIFFICULTY: Record<import('./types').DifficultyId, number> = {
  easy: 500,
  normal: 1500,
  hard: 3000,
  impossible: 5000,
  custom: 1500,
};

export const MODE_SPECS: Record<
  import('./types').GameMode,
  { label: string; shortLabel: string }
> = {
  survival: { label: 'Выживание', shortLabel: 'Выж.' },
  defense: { label: 'Защита базы', shortLabel: 'База' },
  attack: { label: 'Атака базы', shortLabel: 'Атака' },
};

export const BUFF_SPAWN_INTERVAL = 10.5;
export const BUFF_MAX_ACTIVE = 2;
export const BUFF_BONUS_DAMAGE = 2;
export const GIANT_BULLET_DAMAGE_BONUS = 1;
export const BUFF_SLOW_ENEMIES_MULT = 0.6;
export const BUFF_DAMAGE_SHIELD_MULT = 0.55;
export const BUFF_RAPID_FIRE_MULT = 0.65;
export const BUFF_TANK_SPEED_MULT = 0.65;
export const BUFF_TANK_DAMAGE_MULT = 1.5;
export const BUFF_VAMPIRISM_HEAL = 4;
export const LIGHTNING_CHAIN_COUNT = 3;
export const LIGHTNING_CHAIN_DAMAGE = 10;
export const LIGHTNING_CHAIN_RANGE = ENEMY_SPECS.chaser.size * 3;

export const BUFF_SPECS: Record<
  import('./types').BuffKind,
  {
    label: string;
    shortLabel: string;
    popup: string;
    duration: number;
    color: string;
    fill: string;
    radius: number;
  }
> = {
  bonusDamage: {
    label: 'Урон +2',
    shortLabel: 'Урон +2',
    popup: 'Урон +2!',
    duration: 8.0,
    color: '#2563EB',
    fill: 'rgba(37, 99, 235, 0.15)',
    radius: 24,
  },
  giantBullet: {
    label: 'Большие пули',
    shortLabel: 'Большие пули',
    popup: 'Большие пули!',
    duration: 8.0,
    color: '#059669',
    fill: 'rgba(5, 150, 105, 0.16)',
    radius: 24,
  },
  slowEnemies: {
    label: 'Замедление врагов',
    shortLabel: 'Враги −40%',
    popup: 'Враги −40%!',
    duration: 7.0,
    color: '#0EA5E9',
    fill: 'rgba(14, 165, 233, 0.16)',
    radius: 24,
  },
  damageShield: {
    label: 'Снижение урона',
    shortLabel: 'Защита −45%',
    popup: 'Урон врагов −45%!',
    duration: 8.0,
    color: '#6366F1',
    fill: 'rgba(99, 102, 241, 0.16)',
    radius: 24,
  },
  rapidFire: {
    label: 'Ускорение стрельбы',
    shortLabel: 'Стрельба +55%',
    popup: 'Быстрая стрельба!',
    duration: 7.0,
    color: '#F59E0B',
    fill: 'rgba(245, 158, 11, 0.16)',
    radius: 24,
  },
  explosiveShots: {
    label: 'Взрывчатый снаряд',
    shortLabel: 'Взрыв-снаряд',
    popup: 'Взрывчатый снаряд!',
    duration: 7.0,
    color: '#EA580C',
    fill: 'rgba(234, 88, 12, 0.18)',
    radius: 25,
  },
  fireShots: {
    label: 'Огненные снаряды',
    shortLabel: 'Огненные пули',
    popup: 'Огненные снаряды!',
    duration: 8.0,
    color: '#EF4444',
    fill: 'rgba(239, 68, 68, 0.16)',
    radius: 24,
  },
  lightning: {
    label: 'Молния',
    shortLabel: 'Молния 10×3',
    popup: 'Молния!',
    duration: 5.0,
    color: '#CA8A04',
    fill: 'rgba(250, 204, 21, 0.22)',
    radius: 24,
  },
  tank: {
    label: 'Танк',
    shortLabel: 'Танк ×1,5 / −35%',
    popup: 'Режим танка!',
    duration: 8.0,
    color: '#4D7C0F',
    fill: 'rgba(77, 124, 15, 0.18)',
    radius: 25,
  },
  vampirism: {
    label: 'Вампиризм',
    shortLabel: 'Вампиризм +4 HP',
    popup: 'Вампиризм!',
    duration: 7.0,
    color: '#DB2777',
    fill: 'rgba(219, 39, 119, 0.16)',
    radius: 24,
  },
};



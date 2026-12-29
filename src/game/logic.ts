import {
  AdminOverrides,
  appendGameLog,
  GameLogLevel,
  hasActiveAdminOverrides,
} from './adminConsole';
import {
  ARENA_PADDING,
  BOMB_BLAST_RADIUS,
  BUFF_BONUS_DAMAGE,
  BUFF_DAMAGE_SHIELD_MULT,
  BUFF_MAX_ACTIVE,
  BUFF_RAPID_FIRE_MULT,
  BUFF_SLOW_ENEMIES_MULT,
  BUFF_SPAWN_INTERVAL,
  BUFF_SPECS,
  BUFF_TANK_DAMAGE_MULT,
  BUFF_TANK_SPEED_MULT,
  BUFF_VAMPIRISM_HEAL,
  BURN_TICK_DAMAGE,
  BURN_TICK_INTERVAL,
  COMBO_WINDOW,
  CRIT_BASE_CHANCE,
  CRIT_CHANCE_STEP,
  CRIT_DAMAGE_MULT,
  CRIT_MAX_CHANCE,
  DEBUFF_JAMMED_RELOAD_MULT,
  DEBUFF_JAMMED_SPREAD_BONUS,
  DEBUFF_SLIPPERY_ACCEL_MULT,
  DEBUFF_SLIPPERY_FRICTION_MULT,
  ENEMY_BURN_DURATION,
  LIGHTNING_CHAIN_COUNT,
  LIGHTNING_CHAIN_DAMAGE,
  LIGHTNING_CHAIN_RANGE,
  DASH_HIT_CHANCE,
  DASH_HIT_DAMAGE,
  DASH_KNOCKBACK,
  DASH_MAX_TARGETS,
  DEFAULT_BOMB_SHOT_EXPLODE_CHANCE,
  DEFAULT_CUSTOM_SETTINGS,
  DIFFICULTY_SPECS,
  ENEMY_BASE_CUSTOM_HP_MAX,
  ENEMY_BASE_CUSTOM_HP_MIN,
  ENEMY_BASE_HEIGHT,
  ENEMY_BASE_HP_BY_DIFFICULTY,
  ENEMY_BASE_PLAYER_BULLET_RANGE,
  ENEMY_BASE_RIGHT_MARGIN,
  ENEMY_BASE_SPAWN_INTERVAL_BY_DIFFICULTY,
  ENEMY_BASE_SPAWN_INTERVAL_MAX,
  ENEMY_BASE_SPAWN_INTERVAL_MIN,
  ENEMY_BASE_TURRET_BULLET_RADIUS,
  ENEMY_BASE_TURRET_BULLET_SPEED,
  ENEMY_BASE_TURRET_DAMAGE,
  ENEMY_BASE_TURRET_RANGE,
  ENEMY_BASE_VICTORY_BONUS,
  ENEMY_BASE_WIDTH,
  ENEMY_SPECS,
  EXPLOSIVE_SHOT_BLAST_RADIUS,
  GIANT_BULLET_DAMAGE_BONUS,
  HITSTOP_HEAVY_KILL,
  HITSTOP_HURT,
  HITSTOP_KILL,
  HOUSE_HEAL_ON_DASH_KILL,
  HOUSE_HEAL_ON_KILL,
  HOUSE_HEIGHT,
  HOUSE_HIT_COOLDOWN,
  HOUSE_CUSTOM_HP_MAX,
  HOUSE_CUSTOM_HP_MIN,
  HOUSE_MAX_HP,
  HOUSE_TURRET_AIM_TOLERANCE,
  HOUSE_TURRET_DAMAGE_PENALTY,
  HOUSE_TURRET_DOUBLE_VISION_MISS_CHANCE,
  HOUSE_TURRET_FIRE_INTERVAL_MULT,
  HOUSE_TURRET_MIN_DAMAGE,
  HOUSE_TURRET_TURN_SPEED,
  HOUSE_WIDTH,
  JUGGERNAUT_SPAWN_INTERVAL,
  MAX_HP_CAP,
  MAX_RECENT_GAMES,
  MEDKIT_HEAL,
  MEDKIT_LIFE,
  PALETTE,
  PLAYER_CONFIG,
  PLAYER_RESPAWN_TIME,
  POOL_SIZES,
  TRAP_SPECS,
  TRAP_WEIGHTS,
  TURRET_BULLET_SPEED,
  UPGRADE_SPECS,
} from './constants';
import {
  AchievementEvent,
  AchievementStatKey,
  ActiveBuff,
  ActiveDebuff,
  AmbientCube,
  BuffKind,
  BuffPickup,
  Bullet,
  CubeEnemy,
  CubeKind,
  CustomDifficultySettings,
  DifficultyConfig,
  DifficultyId,
  EndRunSnapshot,
  EnemyBaseState,
  FloatingText,
  GameMode,
  GameState,
  HouseState,
  HudSnapshot,
  InputState,
  OneTimeAchievementId,
  Particle,
  RecentGameEntry,
  SoundEvent,
  Trap,
  TrapKind,
  UpgradeChoice,
  UpgradeId,
  WaveConfig,
  WeaponId,
} from './types';
import {
  DEFAULT_WEAPON_ID,
  formatWeaponStatNumber,
  getWeaponMagazineBonus,
  getWeaponSpec,
  getWeaponUpgradeMaxLevel,
} from './weapons';

const VALID_DIFFICULTIES: DifficultyId[] = ['easy', 'normal', 'hard', 'impossible', 'custom'];

export function sanitizeRecentGames(raw: unknown): RecentGameEntry[] {
  if (!Array.isArray(raw)) return [];
  const cleaned: RecentGameEntry[] = [];
  for (const item of raw) {
    if (!item || typeof item !== 'object') continue;
    const obj = item as Partial<RecentGameEntry>;
    const score = typeof obj.score === 'number' && Number.isFinite(obj.score) && obj.score >= 0 ? Math.round(obj.score) : 0;
    const wave = typeof obj.wave === 'number' && Number.isFinite(obj.wave) && obj.wave >= 1 ? Math.round(obj.wave) : 1;
    const kills = typeof obj.kills === 'number' && Number.isFinite(obj.kills) && obj.kills >= 0 ? Math.round(obj.kills) : 0;
    const elapsedTime = typeof obj.elapsedTime === 'number' && Number.isFinite(obj.elapsedTime) && obj.elapsedTime >= 0 ? obj.elapsedTime : 0;
    const accuracy = typeof obj.accuracy === 'number' && Number.isFinite(obj.accuracy) ? clamp(Math.round(obj.accuracy), 0, 100) : 0;
    const difficulty = VALID_DIFFICULTIES.includes(obj.difficulty as DifficultyId)
      ? (obj.difficulty as DifficultyId)
      : 'normal';
    const mode: GameMode = obj.mode === 'defense' ? 'defense' : 'survival';
    const playedAt = typeof obj.playedAt === 'number' && Number.isFinite(obj.playedAt) && obj.playedAt > 0 ? obj.playedAt : 0;
    const id = typeof obj.id === 'string' && obj.id.length > 0 ? obj.id : `${playedAt}-${cleaned.length}`;
    cleaned.push({ id, score, wave, kills, elapsedTime, accuracy, mode, difficulty, playedAt });
  }
  return cleaned
    .sort((a, b) => b.playedAt - a.playedAt)
    .slice(0, MAX_RECENT_GAMES);
}

export function addRecentGame(existing: RecentGameEntry[], entry: RecentGameEntry): RecentGameEntry[] {
  const withoutDup = existing.filter((g) => g.id !== entry.id);
  return [entry, ...withoutDup]
    .sort((a, b) => b.playedAt - a.playedAt)
    .slice(0, MAX_RECENT_GAMES);
}

export function rankRecentGames(entries: RecentGameEntry[]): RecentGameEntry[] {
  return [...entries].sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    if (b.wave !== a.wave) return b.wave - a.wave;
    return b.playedAt - a.playedAt;
  });
}

export function createRecentEntryFromSnapshot(snap: EndRunSnapshot): RecentGameEntry {
  return {
    id: snap.runId,
    score: snap.score,
    wave: snap.wave,
    kills: snap.kills,
    elapsedTime: snap.elapsedTime,
    accuracy: snap.accuracy,
    mode: snap.mode,
    difficulty: snap.difficulty,
    playedAt: snap.playedAt,
  };
}

export function clamp(val: number, min: number, max: number): number {
  return val < min ? min : val > max ? max : val;
}

export function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

export function damp(current: number, target: number, lambda: number, dt: number): number {
  return lerp(current, target, 1 - Math.exp(-lambda * dt));
}

function normalizeAngleDiff(target: number, current: number): number {
  let diff = (target - current) % (Math.PI * 2);
  if (diff > Math.PI) diff -= Math.PI * 2;
  if (diff < -Math.PI) diff += Math.PI * 2;
  return diff;
}

export function sanitizeCustomSettings(
  raw?: Partial<CustomDifficultySettings>
): CustomDifficultySettings {
  const num = (v: unknown, fallback: number, min: number, max: number) => {
    const n = typeof v === 'number' && Number.isFinite(v) ? v : fallback;
    return clamp(n, min, max);
  };
  return {
    enemySpeedMult: num(raw?.enemySpeedMult, DEFAULT_CUSTOM_SETTINGS.enemySpeedMult, 0.4, 2.2),
    enemyHpMult: num(raw?.enemyHpMult, DEFAULT_CUSTOM_SETTINGS.enemyHpMult, 0.4, 3.0),
    enemyDamageMult: num(raw?.enemyDamageMult, DEFAULT_CUSTOM_SETTINGS.enemyDamageMult, 0.3, 3.0),
    spawnIntervalMult: num(raw?.spawnIntervalMult, DEFAULT_CUSTOM_SETTINGS.spawnIntervalMult, 0.3, 2.0),
    maxTraps: Math.round(num(raw?.maxTraps, DEFAULT_CUSTOM_SETTINGS.maxTraps, 0, 12)),
    trapSpawnInterval: num(raw?.trapSpawnInterval, DEFAULT_CUSTOM_SETTINGS.trapSpawnInterval, 1.5, 15.0),
    playerMaxHp: Math.round(num(raw?.playerMaxHp, DEFAULT_CUSTOM_SETTINGS.playerMaxHp, 50, MAX_HP_CAP)),
    houseMaxHp: Math.round(
      num(raw?.houseMaxHp, DEFAULT_CUSTOM_SETTINGS.houseMaxHp, HOUSE_CUSTOM_HP_MIN, HOUSE_CUSTOM_HP_MAX)
    ),
    houseTurretEnabled:
      typeof raw?.houseTurretEnabled === 'boolean'
        ? raw.houseTurretEnabled
        : DEFAULT_CUSTOM_SETTINGS.houseTurretEnabled,
    enemyBaseMaxHp: Math.round(
      num(
        raw?.enemyBaseMaxHp,
        DEFAULT_CUSTOM_SETTINGS.enemyBaseMaxHp,
        ENEMY_BASE_CUSTOM_HP_MIN,
        ENEMY_BASE_CUSTOM_HP_MAX
      )
    ),
    playerSpeedMult: num(raw?.playerSpeedMult, DEFAULT_CUSTOM_SETTINGS.playerSpeedMult, 0.6, 2.0),
    bombsEnabled: typeof raw?.bombsEnabled === 'boolean' ? raw.bombsEnabled : DEFAULT_CUSTOM_SETTINGS.bombsEnabled,
    bombShotExplodeChance: num(
      raw?.bombShotExplodeChance,
      DEFAULT_CUSTOM_SETTINGS.bombShotExplodeChance,
      0,
      1
    ),
    buffsEnabled: typeof raw?.buffsEnabled === 'boolean' ? raw.buffsEnabled : DEFAULT_CUSTOM_SETTINGS.buffsEnabled,
  };
}

export function computeCustomScoreMult(s: CustomDifficultySettings): number {
  const raw =
    ((s.enemySpeedMult + s.enemyHpMult + s.enemyDamageMult) / 3) *
    Math.pow(1 / Math.max(0.35, s.spawnIntervalMult), 0.45) *
    Math.pow(100 / Math.max(50, s.playerMaxHp), 0.25) *
    Math.pow(1 / Math.max(0.6, s.playerSpeedMult), 0.2) *
    Math.max(0.75, 1 + (s.maxTraps - 3) * 0.04) *
    (s.bombsEnabled ? 1 : 0.92) *
    (s.buffsEnabled ? 1 : 1.08);
  return Math.round(clamp(raw, 0.5, 3.0) * 10) / 10;
}

export function logGame(state: GameState, level: GameLogLevel, msg: string): void {
  appendGameLog(state.logs, state.elapsedTime, level, msg);
}

export function getDifficultyConfig(
  difficulty: DifficultyId,
  customSettings?: CustomDifficultySettings,
  adminOverrides?: AdminOverrides
): DifficultyConfig {
  const base: DifficultyConfig =
    difficulty === 'custom'
      ? (() => {
          const c = sanitizeCustomSettings(customSettings);
          return {
            id: 'custom' as const,
            label: DIFFICULTY_SPECS.custom.label,
            enemySpeedMult: c.enemySpeedMult,
            enemyHpMult: c.enemyHpMult,
            enemyDamageMult: c.enemyDamageMult,
            spawnIntervalMult: c.spawnIntervalMult,
            scoreMult: computeCustomScoreMult(c),
            maxTraps: c.maxTraps,
            trapSpawnInterval: c.trapSpawnInterval,
            playerMaxHp: c.playerMaxHp,
            houseMaxHp: c.houseMaxHp,
            houseTurretEnabled: c.houseTurretEnabled,
            enemyBaseMaxHp: c.enemyBaseMaxHp,
            playerSpeedMult: c.playerSpeedMult,
            bombsEnabled: c.bombsEnabled,
            bombShotExplodeChance: c.bombShotExplodeChance,
            buffsEnabled: c.buffsEnabled,
          };
        })()
      : {
          ...DIFFICULTY_SPECS[difficulty],
          enemyBaseMaxHp: ENEMY_BASE_HP_BY_DIFFICULTY[difficulty],
        };

  if (adminOverrides?.enabled) {
    if (adminOverrides.enemySpeedMult !== undefined) base.enemySpeedMult = adminOverrides.enemySpeedMult;
    if (adminOverrides.enemyHpMult !== undefined) base.enemyHpMult = adminOverrides.enemyHpMult;
    if (adminOverrides.enemyDamageMult !== undefined) base.enemyDamageMult = adminOverrides.enemyDamageMult;
    if (adminOverrides.scoreMult !== undefined) base.scoreMult = adminOverrides.scoreMult;
    if (adminOverrides.maxTraps !== undefined) base.maxTraps = adminOverrides.maxTraps;
    if (adminOverrides.trapSpawnInterval !== undefined) base.trapSpawnInterval = adminOverrides.trapSpawnInterval;
    if (adminOverrides.playerMaxHp !== undefined) base.playerMaxHp = adminOverrides.playerMaxHp;
    if (adminOverrides.houseMaxHp !== undefined) base.houseMaxHp = adminOverrides.houseMaxHp;
    if (adminOverrides.enemyBaseMaxHp !== undefined) base.enemyBaseMaxHp = adminOverrides.enemyBaseMaxHp;
  }

  return base;
}

export function setAdminOverrides(state: GameState, overrides: AdminOverrides): void {
  state.adminOverrides = { ...overrides };
  if (hasActiveAdminOverrides(overrides)) {
    state.adminTainted = true;
    state.pendingAchievements.length = 0;
  }
  if (!overrides.enabled) {
    logGame(state, 'info', 'Админ-параметры отключены');
    return;
  }
  const p = state.player;
  if (overrides.playerMaxHp !== undefined) {
    const nextMax = overrides.playerMaxHp;
    p.maxHp = nextMax;
    p.hp = nextMax === Infinity ? Infinity : Math.min(p.hp, nextMax);
    if (p.hp <= 0 && nextMax > 0) p.hp = nextMax;
    p.ghostHp = p.hp;
  }
  if (overrides.playerDamage !== undefined) p.bulletDamage = overrides.playerDamage;
  if (overrides.fireInterval !== undefined) p.fireInterval = overrides.fireInterval;
  if (overrides.multishot !== undefined) p.multishot = overrides.multishot;
  if (overrides.maxAmmo !== undefined) {
    p.maxAmmo = overrides.maxAmmo;
    p.ammo = overrides.maxAmmo;
    p.reloading = false;
    p.reloadTimer = 0;
  }
  if (overrides.reloadDuration !== undefined) p.reloadDuration = overrides.reloadDuration;
  if (overrides.critChancePct !== undefined) p.critChance = overrides.critChancePct / 100;
  if (overrides.houseMaxHp !== undefined && state.house) {
    state.house.maxHp = overrides.houseMaxHp;
    state.house.hp = overrides.houseMaxHp;
  }
  if (overrides.enemyBaseMaxHp !== undefined && state.enemyBases.length > 0) {
    const total = overrides.enemyBaseMaxHp;
    const perBase = state.enemyBases.length === 2 ? total / 2 : total;
    for (const eb of state.enemyBases) {
      eb.maxHp = Number.isFinite(perBase) ? Math.round(perBase) : perBase;
      eb.hp = eb.maxHp;
    }
  }
  const applied = Object.entries(overrides)
    .filter(([k, v]) => k !== 'enabled' && v !== undefined)
    .map(([k, v]) => `${k}=${String(v)}`);
  logGame(state, applied.length > 0 ? 'warn' : 'info', `Админ-параметры активны: ${applied.join(', ') || 'по умолчанию'}`);
}

export function createEmptyInput(): InputState {
  return {
    up: false,
    down: false,
    left: false,
    right: false,
    shootHeld: false,
    shootJustPressed: false,
    reloadJustPressed: false,
    dashJustPressed: false,
    aimWorldX: 0,
    aimWorldY: 0,
  };
}

function makeAmbientCubes(width: number, height: number, rng: () => number): AmbientCube[] {
  const colors = [PALETTE.chaser, PALETTE.dasher, PALETTE.heavy, PALETTE.ranged];
  const cubes: AmbientCube[] = [];
  for (let i = 0; i < 14; i++) {
    const angle = rng() * Math.PI * 2;
    const speed = 14 + rng() * 24;
    cubes.push({
      x: rng() * width,
      y: rng() * height,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      size: 18 + rng() * 26,
      angle: rng() * Math.PI * 2,
      spin: (rng() - 0.5) * 0.9,
      color: colors[i % colors.length],
      alpha: 0.14 + rng() * 0.16,
    });
  }
  return cubes;
}

function createBulletPool(): Bullet[] {
  return Array.from({ length: POOL_SIZES.bullets }, () => ({
    active: false,
    fromEnemy: false,
    fromTurret: false,
    x: 0,
    y: 0,
    vx: 0,
    vy: 0,
    radius: PLAYER_CONFIG.bulletRadius,
    damage: 1,
    life: 0,
    pierceLeft: 0,
    hitIds: [],
    maxDist: undefined,
    traveled: 0,
    ownerId: undefined,
  }));
}

function createParticlePool(): Particle[] {
  return Array.from({ length: POOL_SIZES.particles }, () => ({
    active: false,
    kind: 'square',
    x: 0,
    y: 0,
    vx: 0,
    vy: 0,
    size: 4,
    angle: 0,
    spin: 0,
    color: PALETTE.ink,
    life: 0,
    maxLife: 0.5,
    gravity: 0,
    strokeOnly: false,
  }));
}

function createTextPool(): FloatingText[] {
  return Array.from({ length: POOL_SIZES.texts }, () => ({
    active: false,
    x: 0,
    y: 0,
    vy: -40,
    text: '',
    color: PALETTE.ink,
    life: 0,
    maxLife: 0.7,
    scale: 1,
  }));
}

function createAfterimagePool() {
  return Array.from({ length: POOL_SIZES.afterimages }, () => ({
    active: false,
    x: 0,
    y: 0,
    radius: PLAYER_CONFIG.radius,
    life: 0,
    maxLife: 0.22,
  }));
}

function createHouse(
  width: number,
  height: number,
  maxHp: number = HOUSE_MAX_HP,
  hasTurret: boolean = true
): HouseState {
  return {
    x: width / 2,
    y: height / 2,
    width: HOUSE_WIDTH,
    height: HOUSE_HEIGHT,
    hp: maxHp,
    maxHp,
    hitFlashTimer: 0,
    turretAngle: -Math.PI / 2,
    turretCooldown: 0.45,
    turretRecoil: 0,
    turretMuzzleTimer: 0,
    hasTurret,
    attackerOrder: [],
  };
}

export function getEnemyBasePosition(
  width: number,
  height: number,
  side: 'left' | 'right' = 'right'
): { x: number; y: number } {
  const b = getArenaBounds(width, height);
  return {
    x:
      side === 'left'
        ? b.left + ENEMY_BASE_WIDTH * 0.5 + ENEMY_BASE_RIGHT_MARGIN
        : b.right - ENEMY_BASE_WIDTH * 0.5 - ENEMY_BASE_RIGHT_MARGIN,
    y: height / 2,
  };
}

export function getEnemyBaseSpawnInterval(
  difficulty: DifficultyId,
  spawnIntervalMult = 1
): number {
  if (difficulty === 'custom') {
    const raw = 3.0 * spawnIntervalMult;
    return Math.round(clamp(raw, ENEMY_BASE_SPAWN_INTERVAL_MIN, ENEMY_BASE_SPAWN_INTERVAL_MAX) * 10) / 10;
  }
  return ENEMY_BASE_SPAWN_INTERVAL_BY_DIFFICULTY[difficulty];
}

function createSingleEnemyBase(
  side: 'left' | 'right',
  width: number,
  height: number,
  maxHp: number,
  spawnInterval: number
): EnemyBaseState {
  const pos = getEnemyBasePosition(width, height, side);
  const offset = ENEMY_BASE_HEIGHT * 0.3;
  const initAngle = side === 'left' ? 0 : Math.PI;
  return {
    side,
    x: pos.x,
    y: pos.y,
    width: ENEMY_BASE_WIDTH,
    height: ENEMY_BASE_HEIGHT,
    hp: maxHp,
    maxHp,
    hitFlashTimer: 0,
    spawnTimer: spawnInterval,
    spawnInterval,
    spawnIndex: 0,
    turretRange: ENEMY_BASE_TURRET_RANGE,
    turrets: [
      { offsetY: -offset, angle: initAngle, cooldown: 0.45, recoil: 0, muzzleTimer: 0, inRange: false },
      { offsetY: offset, angle: initAngle, cooldown: 0.75, recoil: 0, muzzleTimer: 0, inRange: false },
    ],
  };
}

function createEnemyBases(
  width: number,
  height: number,
  totalMaxHp: number,
  spawnInterval: number
): EnemyBaseState[] {
  const leftHp = Math.floor(totalMaxHp / 2);
  const rightHp = totalMaxHp - leftHp;
  return [
    createSingleEnemyBase('left', width, height, leftHp, spawnInterval),
    createSingleEnemyBase('right', width, height, rightHp, spawnInterval),
  ];
}

export function createInitialState(
  width: number,
  height: number,
  bestScore = 0,
  rng: () => number = Math.random,
  difficulty: DifficultyId = 'normal',
  customSettings?: CustomDifficultySettings,
  mode: GameMode = 'survival',
  weaponId: WeaponId = DEFAULT_WEAPON_ID,
  adminOverrides?: AdminOverrides
): GameState {
  const safeW = Math.max(320, width);
  const safeH = Math.max(320, height);
  const safeCustom = sanitizeCustomSettings(customSettings);
  const ov = adminOverrides?.enabled ? { ...adminOverrides } : adminOverrides ? { ...adminOverrides } : undefined;
  const diffCfg = getDifficultyConfig(difficulty, safeCustom, ov);
  const weapon = getWeaponSpec(weaponId);
  const startHp = diffCfg.playerMaxHp ?? PLAYER_CONFIG.maxHp;
  const startHouseHp = diffCfg.houseMaxHp ?? HOUSE_MAX_HP;
  const startEnemyBaseHp = diffCfg.enemyBaseMaxHp ?? ENEMY_BASE_HP_BY_DIFFICULTY[difficulty];
  const ovActive = Boolean(ov?.enabled);
  const initAmmo = ovActive && ov?.maxAmmo !== undefined ? ov.maxAmmo : weapon.maxAmmo;
  const initDamage = ovActive && ov?.playerDamage !== undefined ? ov.playerDamage : weapon.damage;
  const initFireInterval = ovActive && ov?.fireInterval !== undefined ? ov.fireInterval : weapon.fireInterval;
  const initMultishot = ovActive && ov?.multishot !== undefined ? ov.multishot : weapon.pellets;
  const initReloadDur = ovActive && ov?.reloadDuration !== undefined ? ov.reloadDuration : weapon.reloadDuration;
  const initCritChance = ovActive && ov?.critChancePct !== undefined ? ov.critChancePct / 100 : CRIT_BASE_CHANCE;
  const initBuffInterval = ovActive && ov?.buffSpawnInterval !== undefined ? ov.buffSpawnInterval : BUFF_SPAWN_INTERVAL;
  const initSpawnInterval = ovActive && ov?.spawnInterval !== undefined ? ov.spawnInterval : 0.75 * diffCfg.spawnIntervalMult;
  return {
    phase: 'title',
    mode,
    weaponId: weapon.id,
    house:
      mode === 'defense'
        ? createHouse(safeW, safeH, startHouseHp, diffCfg.houseTurretEnabled ?? true)
        : null,
    enemyBases:
      mode === 'attack'
        ? createEnemyBases(
            safeW,
            safeH,
            startEnemyBaseHp,
            getEnemyBaseSpawnInterval(difficulty, safeCustom.spawnIntervalMult)
          )
        : [],
    respawnTimer: 0,
    difficulty,
    customSettings: safeCustom,
    score: 0,
    bestScore,
    kills: 0,
    wave: 1,
    elapsedTime: 0,
    combo: 0,
    comboTimer: 0,
    hitstopTimer: 0,
    shakeTrauma: 0,
    spawnTimer: initSpawnInterval,
    juggernautSpawnTimer: JUGGERNAUT_SPAWN_INTERVAL,
    trapSpawnTimer: diffCfg.trapSpawnInterval * 0.7,
    buffSpawnTimer: initBuffInterval * 0.65,
    waveBannerTimer: 0,
    nextEnemyId: 1,
    nextPickupId: 1,
    nextTrapId: 1,
    nextBuffId: 1,
    activeTokens: 0,
    maxTokens: 2,
    gameOverBeatTimer: 0,
    killsSinceMedkit: 0,
    player: {
      x: safeW / 2,
      y: Math.min(safeH - 96, safeH / 2 + 150),
      vx: 0,
      vy: 0,
      radius: PLAYER_CONFIG.radius,
      aimAngle: -Math.PI / 6,
      hp: startHp,
      maxHp: startHp,
      ammo: initAmmo,
      maxAmmo: initAmmo,
      reloading: false,
      reloadTimer: 0,
      reloadDuration: initReloadDur,
      autoReloadDelay: 0,
      fireCooldown: 0,
      dashTimer: 0,
      dashCooldown: 0,
      dashDirX: 1,
      dashDirY: 0,
      dashHitIds: [],
      dashDamageHits: 0,
      invulnTimer: 0,
      recoilOffset: 0,
      muzzleFlashTimer: 0,
      scaleX: 1,
      scaleY: 1,
      hitFlashTimer: 0,
      ghostHp: startHp,
      bulletDamage: initDamage,
      fireInterval: initFireInterval,
      multishot: initMultishot,
      pierce: weapon.pierce,
      critChance: initCritChance,
      upgrades: {
        damage: 0,
        fireRate: 0,
        multishot: 0,
        magazine: 0,
        reload: 0,
        pierce: 0,
        vitality: 0,
        crit: 0,
      },
    },
    enemies: [],
    bullets: createBulletPool(),
    pickups: [],
    traps: [],
    buffPickups: [],
    debuffs: [],
    buffs: [],
    particles: createParticlePool(),
    particleCursor: 0,
    texts: createTextPool(),
    textCursor: 0,
    afterimages: createAfterimagePool(),
    afterimageCursor: 0,
    lightningArcs: [],
    ambientCubes: makeAmbientCubes(safeW, safeH, rng),
    width: safeW,
    height: safeH,
    pendingSounds: [],
    damageTaken: 0,
    shotsFired: 0,
    shotsHit: 0,
    maxCombo: 0,
    upgradeChoices: [],
    endSnapshot: null,
    pendingAchievements: [],
    darknessKillStreak: 0,
    adminOverrides: ov,
    adminTainted: hasActiveAdminOverrides(ov),
    logs: [],
  };
}

export function resetForPlay(
  state: GameState,
  difficulty?: DifficultyId,
  customSettings?: CustomDifficultySettings,
  mode?: GameMode,
  weaponId?: WeaponId
): void {
  const { width, height, bestScore, adminOverrides } = state;
  const chosenDiff = difficulty ?? state.difficulty;
  const chosenCustom = customSettings ?? state.customSettings;
  const chosenMode = mode ?? state.mode;
  const chosenWeapon = weaponId ?? state.weaponId ?? DEFAULT_WEAPON_ID;
  const fresh = createInitialState(
    width,
    height,
    bestScore,
    Math.random,
    chosenDiff,
    chosenCustom,
    chosenMode,
    chosenWeapon,
    adminOverrides
  );
  fresh.phase = 'playing';
  const b = getArenaBounds(fresh.width, fresh.height);
  if (chosenMode === 'defense' && fresh.house) {
    fresh.player.x = fresh.width / 2;
    fresh.player.y = Math.min(fresh.height - 56, fresh.house.y + fresh.house.height * 0.5 + fresh.player.radius + 16);
  } else if (chosenMode === 'attack' && fresh.enemyBases.length > 0) {
    fresh.player.x = clamp(fresh.width / 2, b.left + fresh.player.radius + 12, b.right - fresh.player.radius - 12);
    fresh.player.y = fresh.height / 2;
  } else {
    fresh.player.x = fresh.width / 2;
    fresh.player.y = fresh.height / 2;
  }
  fresh.waveBannerTimer = 1.6;
  const tainted = hasActiveAdminOverrides(adminOverrides);
  fresh.adminTainted = tainted;
  logGame(
    fresh,
    tainted ? 'warn' : 'info',
    `Старт: режим=${chosenMode}, сложность=${chosenDiff}, оружие=${chosenWeapon}, HP=${fresh.player.maxHp}${tainted ? ' [ADMIN ON — очки/достижения отключены]' : ''}`
  );
  Object.assign(state, fresh);
}

export function getArenaBounds(width: number, height: number) {
  const pad = Math.min(ARENA_PADDING, Math.max(16, Math.min(width, height) * 0.04));
  return {
    left: pad,
    top: pad,
    right: Math.max(pad + 120, width - pad),
    bottom: Math.max(pad + 120, height - pad),
  };
}

export function stepMovementVelocity(
  vx: number,
  vy: number,
  moveX: number,
  moveY: number,
  dt: number,
  maxSpeed: number = PLAYER_CONFIG.maxSpeed,
  accel: number = PLAYER_CONFIG.accel,
  friction: number = PLAYER_CONFIG.friction
): { vx: number; vy: number } {
  const mag = Math.hypot(moveX, moveY);
  if (mag > 0.001) {
    const nx = moveX / mag;
    const ny = moveY / mag;
    vx += nx * accel * dt;
    vy += ny * accel * dt;
    const speed = Math.hypot(vx, vy);
    if (speed > maxSpeed) {
      const ratio = maxSpeed / speed;
      vx *= ratio;
      vy *= ratio;
    }
  } else {
    const speed = Math.hypot(vx, vy);
    if (speed > 0) {
      const drop = friction * dt;
      if (drop >= speed) {
        vx = 0;
        vy = 0;
      } else {
        const ratio = (speed - drop) / speed;
        vx *= ratio;
        vy *= ratio;
      }
    }
  }
  return { vx, vy };
}

export function clampToArena(
  x: number,
  y: number,
  radius: number,
  width: number,
  height: number
): { x: number; y: number } {
  const b = getArenaBounds(width, height);
  return {
    x: clamp(x, b.left + radius, b.right - radius),
    y: clamp(y, b.top + radius, b.bottom - radius),
  };
}

export function circleRectIntersect(
  cx: number,
  cy: number,
  cr: number,
  rx: number,
  ry: number,
  halfW: number,
  halfH: number
): boolean {
  const closestX = clamp(cx, rx - halfW, rx + halfW);
  const closestY = clamp(cy, ry - halfH, ry + halfH);
  const dx = cx - closestX;
  const dy = cy - closestY;
  return dx * dx + dy * dy <= cr * cr;
}

export function segmentCircleRectIntersect(
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  cr: number,
  rx: number,
  ry: number,
  halfW: number,
  halfH: number
): boolean {
  const dist = Math.hypot(x2 - x1, y2 - y1);
  const stepSize = Math.max(4, cr * 0.45);
  const steps = Math.max(1, Math.ceil(dist / stepSize));
  for (let s = 0; s <= steps; s++) {
    const t = s / steps;
    if (circleRectIntersect(x1 + (x2 - x1) * t, y1 + (y2 - y1) * t, cr, rx, ry, halfW, halfH)) {
      return true;
    }
  }
  return false;
}

export function pushCircleOutOfRect(
  cx: number,
  cy: number,
  cr: number,
  rx: number,
  ry: number,
  halfW: number,
  halfH: number
): { x: number; y: number; nx: number; ny: number; pushed: boolean } {
  const closestX = clamp(cx, rx - halfW, rx + halfW);
  const closestY = clamp(cy, ry - halfH, ry + halfH);
  const dx = cx - closestX;
  const dy = cy - closestY;
  const distSq = dx * dx + dy * dy;
  if (distSq > cr * cr) {
    return { x: cx, y: cy, nx: 0, ny: 0, pushed: false };
  }
  if (distSq > 0.0001) {
    const dist = Math.sqrt(distSq);
    const nx = dx / dist;
    const ny = dy / dist;
    return {
      x: closestX + nx * cr,
      y: closestY + ny * cr,
      nx,
      ny,
      pushed: true,
    };
  }
  // Center is strictly inside rect -> push out along nearest edge
  const leftPen = cx - (rx - halfW);
  const rightPen = rx + halfW - cx;
  const topPen = cy - (ry - halfH);
  const bottomPen = ry + halfH - cy;
  const minPen = Math.min(leftPen, rightPen, topPen, bottomPen);
  if (minPen === leftPen) return { x: rx - halfW - cr, y: cy, nx: -1, ny: 0, pushed: true };
  if (minPen === rightPen) return { x: rx + halfW + cr, y: cy, nx: 1, ny: 0, pushed: true };
  if (minPen === topPen) return { x: cx, y: ry - halfH - cr, nx: 0, ny: -1, pushed: true };
  return { x: cx, y: ry + halfH + cr, nx: 0, ny: 1, pushed: true };
}

export function canShoot(ammo: number, reloading: boolean, fireCooldown: number): boolean {
  return !reloading && ammo > 0 && fireCooldown <= 0;
}

export function shouldStartReload(ammo: number, maxAmmo: number, reloading: boolean): boolean {
  return !reloading && ammo < maxAmmo;
}

export function getWaveConfig(
  kills: number,
  bombsEnabled = true,
  isImpossible = false
): WaveConfig {
  const wave = Math.floor(kills / 10) + 1;
  const spawnInterval = Math.max(0.55, 1.55 - (wave - 1) * 0.14);
  const maxEnemies = Math.min(20, 6 + wave * 2);
  const speedMult = Math.min(1.55, 1 + (wave - 1) * 0.06);
  const hpBonus = wave >= 5 ? Math.floor((wave - 3) / 2) : 0;
  const maxTokens = Math.min(4, 2 + Math.floor((wave - 1) / 2));

  const weights: Record<CubeKind, number> = {
    chaser: 60,
    dasher: wave >= 2 ? 22 : 0,
    heavy: wave >= 2 ? 16 : 0,
    ranged: wave >= 3 ? 18 : 0,
    turret: wave >= 2 ? 18 : 0,
    bomb: bombsEnabled && wave >= 2 ? 15 : 0,
    juggernaut: 0,
    matryoshka: wave >= 2 ? 16 : 0,
    matryoshkaMini: 0,
  };
  void isImpossible;

  return {
    wave,
    spawnInterval,
    maxEnemies,
    speedMult,
    hpBonus,
    maxTokens,
    weights,
  };
}

export function calculateScoreAward(
  basePoints: number,
  combo: number,
  difficulty: DifficultyId = 'normal',
  customSettings?: CustomDifficultySettings
): number {
  const mult = Math.min(5, 1 + Math.floor(Math.max(0, combo - 1) / 3));
  return Math.round(basePoints * mult * getDifficultyConfig(difficulty, customSettings).scoreMult);
}

export function pickCubeKind(waveCfg: WaveConfig, rng: () => number): CubeKind {
  const entries: [CubeKind, number][] = [
    ['chaser', waveCfg.weights.chaser],
    ['dasher', waveCfg.weights.dasher],
    ['heavy', waveCfg.weights.heavy],
    ['ranged', waveCfg.weights.ranged],
    ['turret', waveCfg.weights.turret],
    ['bomb', waveCfg.weights.bomb],
    ['juggernaut', waveCfg.weights.juggernaut],
    ['matryoshka', waveCfg.weights.matryoshka],
    ['matryoshkaMini', waveCfg.weights.matryoshkaMini],
  ];
  const total = entries.reduce((sum, [, w]) => sum + w, 0);
  let r = rng() * total;
  for (const [kind, w] of entries) {
    if (w <= 0) continue;
    r -= w;
    if (r <= 0) return kind;
  }
  return 'chaser';
}

export function pickSpawnEdgePoint(
  width: number,
  height: number,
  playerX: number,
  playerY: number,
  rng: () => number = Math.random
): { x: number; y: number } {
  const b = getArenaBounds(width, height);
  const inset = 22;
  const minDist = Math.min(260, Math.min(width, height) * 0.42);

  for (let attempt = 0; attempt < 10; attempt++) {
    const edge = Math.floor(rng() * 4);
    let x = b.left + inset;
    let y = b.top + inset;
    if (edge === 0) {
      x = lerp(b.left + inset, b.right - inset, rng());
      y = b.top + inset;
    } else if (edge === 1) {
      x = b.right - inset;
      y = lerp(b.top + inset, b.bottom - inset, rng());
    } else if (edge === 2) {
      x = lerp(b.left + inset, b.right - inset, rng());
      y = b.bottom - inset;
    } else {
      x = b.left + inset;
      y = lerp(b.top + inset, b.bottom - inset, rng());
    }
    if (Math.hypot(x - playerX, y - playerY) >= minDist) {
      return { x, y };
    }
  }

  return {
    x: playerX < width / 2 ? b.right - inset : b.left + inset,
    y: playerY < height / 2 ? b.bottom - inset : b.top + inset,
  };
}

function pushSound(state: GameState, event: SoundEvent): void {
  if (state.pendingSounds.length < 16) {
    state.pendingSounds.push(event);
  }
}

function pushAchievementEvent(state: GameState, event: AchievementEvent): void {
  if (state.adminTainted) return;
  if (state.pendingAchievements.length < 64) {
    state.pendingAchievements.push(event);
  }
}

function pushAchievementStat(state: GameState, stat: AchievementStatKey, amount: number): void {
  if (amount > 0) {
    pushAchievementEvent(state, { type: 'stat', stat, amount });
  }
}

function pushAchievementUnlock(state: GameState, id: OneTimeAchievementId): void {
  pushAchievementEvent(state, { type: 'unlock', id });
}

function emitParticle(
  state: GameState,
  opts: Partial<Particle> & { x: number; y: number; color: string }
): void {
  const p = state.particles[state.particleCursor];
  state.particleCursor = (state.particleCursor + 1) % state.particles.length;
  p.active = true;
  p.kind = opts.kind ?? 'square';
  p.x = opts.x;
  p.y = opts.y;
  p.vx = opts.vx ?? 0;
  p.vy = opts.vy ?? 0;
  p.size = opts.size ?? 6;
  p.angle = opts.angle ?? 0;
  p.spin = opts.spin ?? 0;
  p.color = opts.color;
  p.life = opts.maxLife ?? 0.45;
  p.maxLife = opts.maxLife ?? 0.45;
  p.gravity = opts.gravity ?? 0;
  p.strokeOnly = opts.strokeOnly ?? false;
}

function emitBurst(
  state: GameState,
  x: number,
  y: number,
  color: string,
  count: number,
  speedMin: number,
  speedMax: number,
  sizeMin: number,
  sizeMax: number,
  rng: () => number,
  kind: Particle['kind'] = 'square'
): void {
  for (let i = 0; i < count; i++) {
    const a = rng() * Math.PI * 2;
    const sp = lerp(speedMin, speedMax, rng());
    emitParticle(state, {
      kind,
      x,
      y,
      vx: Math.cos(a) * sp,
      vy: Math.sin(a) * sp,
      size: lerp(sizeMin, sizeMax, rng()),
      angle: rng() * Math.PI * 2,
      spin: (rng() - 0.5) * 14,
      color,
      maxLife: 0.25 + rng() * 0.35,
    });
  }
}

function emitText(
  state: GameState,
  x: number,
  y: number,
  text: string,
  color: string,
  scale = 1
): void {
  const t = state.texts[state.textCursor];
  state.textCursor = (state.textCursor + 1) % state.texts.length;
  t.active = true;
  t.x = x;
  t.y = y;
  t.vy = -52;
  t.text = text;
  t.color = color;
  t.life = 0.72;
  t.maxLife = 0.72;
  t.scale = scale;
}

function emitAfterimage(state: GameState, x: number, y: number, radius: number): void {
  const img = state.afterimages[state.afterimageCursor];
  state.afterimageCursor = (state.afterimageCursor + 1) % state.afterimages.length;
  img.active = true;
  img.x = x;
  img.y = y;
  img.radius = radius;
  img.life = 0.22;
  img.maxLife = 0.22;
}

function spawnBullet(
  state: GameState,
  fromEnemy: boolean,
  x: number,
  y: number,
  vx: number,
  vy: number,
  radius: number,
  damage: number,
  life: number,
  pierce = 0,
  giant = false,
  explosive = false,
  fire = false,
  fromTurret = false,
  maxDist?: number,
  ownerId?: number,
  knockback?: number,
  splashRadius?: number,
  splashMult?: number,
  flame = false,
  sourceWeapon?: WeaponId
): void {
  for (let i = 0; i < state.bullets.length; i++) {
    const b = state.bullets[i];
    if (!b.active) {
      b.active = true;
      b.fromEnemy = fromEnemy;
      b.fromTurret = fromTurret;
      b.x = x;
      b.y = y;
      b.vx = vx;
      b.vy = vy;
      b.radius = radius;
      b.damage = damage;
      b.life = life;
      b.pierceLeft = pierce;
      b.hitIds.length = 0;
      b.giant = giant;
      b.explosive = explosive;
      b.fire = fire;
      b.maxDist = maxDist;
      b.traveled = 0;
      b.ownerId = ownerId;
      b.knockback = knockback;
      b.splashRadius = splashRadius;
      b.splashMult = splashMult;
      b.flame = flame;
      b.sourceWeapon = sourceWeapon;
      if (!fromEnemy && !fromTurret) {
        state.shotsFired += 1;
      }
      return;
    }
  }
}

export function computeGiantBulletScale(projectileCount: number): {
  radiusMult: number;
  damageBonus: number;
  speedMult: number;
} {
  const n = Math.max(1, Math.round(projectileCount));
  const radiusMult = 1 + 1 / Math.pow(n, 0.72);
  const damageBonus = Math.round((GIANT_BULLET_DAMAGE_BONUS / n) * 10) / 10;
  const speedMult = 1 - 0.06 / n;
  return { radiusMult, damageBonus, speedMult };
}

export function rollUpgradeChoices(
  state: GameState,
  rng: () => number = Math.random
): UpgradeChoice[] {
  const allIds: UpgradeId[] = [
    'damage',
    'fireRate',
    'multishot',
    'magazine',
    'reload',
    'pierce',
    'vitality',
    'crit',
  ];
  const weapon = getWeaponSpec(state.weaponId);
  const eligible = allIds.filter((id) => {
    if (id === 'vitality') {
      return state.player.maxHp < MAX_HP_CAP;
    }
    const maxLvl = getWeaponUpgradeMaxLevel(weapon, id, UPGRADE_SPECS[id].maxLevel);
    return state.player.upgrades[id] < maxLvl;
  });
  const pool = [...eligible];

  const chosen: UpgradeId[] = [];
  const targetCount = Math.min(3, pool.length);
  for (let i = 0; i < targetCount; i++) {
    const idx = Math.floor(rng() * pool.length);
    chosen.push(pool.splice(idx, 1)[0]);
  }

  return chosen.map((id) => {
    const maxLevel = getWeaponUpgradeMaxLevel(weapon, id, UPGRADE_SPECS[id].maxLevel);
    let effectText = UPGRADE_SPECS[id].effectText;
    if (id === 'magazine') {
      const magBonus = getWeaponMagazineBonus(weapon);
      if (weapon.isFlame) {
        effectText = `+${magBonus} заряда топлива`;
      } else if (weapon.id === 'grenade') {
        effectText = `+${magBonus} граната в барабане`;
      } else if (magBonus !== 4 && weapon.id !== 'pistol') {
        effectText = `+${magBonus} патронов`;
      }
    } else if (id === 'multishot' && weapon.multishotMaxLevel !== undefined) {
      effectText = weapon.isFlame ? '+1 поток огня' : '+1 снаряд в залпе';
    }
    return {
      id,
      title: UPGRADE_SPECS[id].title,
      effectText,
      currentLevel: state.player.upgrades[id],
      maxLevel,
      accent: UPGRADE_SPECS[id].accent,
    };
  });
}

export function applyUpgrade(state: GameState, id: UpgradeId): boolean {
  const p = state.player;
  const spec = UPGRADE_SPECS[id];
  if (!spec) return false;
  const weapon = getWeaponSpec(state.weaponId);
  const maxLevel = getWeaponUpgradeMaxLevel(weapon, id, spec.maxLevel);

  if (id === 'damage') {
    p.upgrades.damage += 1;
    p.bulletDamage += weapon.damage;
  } else if (id === 'fireRate') {
    p.upgrades.fireRate += 1;
    p.fireInterval = Math.max(0.045, p.fireInterval * 0.82);
  } else if (id === 'multishot') {
    if (p.upgrades.multishot >= maxLevel) return false;
    p.upgrades.multishot += 1;
    p.multishot += 1;
  } else if (id === 'magazine') {
    if (p.upgrades.magazine >= maxLevel) return false;
    p.upgrades.magazine += 1;
    p.maxAmmo += getWeaponMagazineBonus(weapon);
    p.ammo = p.maxAmmo;
    p.reloading = false;
    p.reloadTimer = 0;
  } else if (id === 'reload') {
    p.upgrades.reload += 1;
    p.reloadDuration = Math.max(0.38, p.reloadDuration * 0.8);
  } else if (id === 'pierce') {
    p.upgrades.pierce += 1;
    p.pierce += 1;
  } else if (id === 'vitality') {
    if (p.maxHp >= MAX_HP_CAP) {
      p.hp = p.maxHp;
      p.ghostHp = p.maxHp;
    } else {
      p.upgrades.vitality += 1;
      p.maxHp = Math.min(MAX_HP_CAP, p.maxHp + 25);
      p.hp = p.maxHp;
      p.ghostHp = p.maxHp;
    }
  } else if (id === 'crit') {
    if (p.upgrades.crit >= maxLevel) return false;
    p.upgrades.crit += 1;
    p.critChance = Math.min(
      CRIT_MAX_CHANCE,
      Number((CRIT_BASE_CHANCE + p.upgrades.crit * CRIT_CHANCE_STEP).toFixed(4))
    );
  }

  state.upgradeChoices = [];
  if (state.phase === 'upgrade') {
    state.phase = 'playing';
    state.waveBannerTimer = 1.5;
    p.invulnTimer = Math.max(p.invulnTimer, 0.5);
  }

  emitText(state, p.x, p.y - p.radius - 16, `${spec.title}!`, spec.accent, 1.15);
  pushSound(state, { type: 'upgradePick' });
  logGame(state, 'info', `Улучшение: ${spec.title} (ур. ${p.upgrades[id]})`);
  return true;
}

export function hasDebuff(state: GameState, kind: TrapKind): boolean {
  return state.debuffs.some((d) => d.kind === kind && d.timer > 0);
}

export function applyDebuff(state: GameState, kind: TrapKind): ActiveDebuff {
  const spec = TRAP_SPECS[kind];
  const existing = state.debuffs.find((d) => d.kind === kind);
  if (existing) {
    existing.timer = spec.duration;
    existing.maxTimer = spec.duration;
    if (kind === 'burn' && (existing.tickTimer === undefined || existing.tickTimer > BURN_TICK_INTERVAL)) {
      existing.tickTimer = BURN_TICK_INTERVAL;
    }
    return existing;
  }
  const created: ActiveDebuff = {
    kind,
    timer: spec.duration,
    maxTimer: spec.duration,
    ...(kind === 'burn' ? { tickTimer: BURN_TICK_INTERVAL } : {}),
  };
  state.debuffs.push(created);
  return created;
}

export function hasBuff(state: GameState, kind: BuffKind): boolean {
  return state.buffs.some((b) => b.kind === kind && b.timer > 0);
}

export function applyBuff(state: GameState, kind: BuffKind): ActiveBuff {
  const spec = BUFF_SPECS[kind];
  const existing = state.buffs.find((b) => b.kind === kind);
  if (existing) {
    existing.timer = spec.duration;
    existing.maxTimer = spec.duration;
    return existing;
  }
  const created: ActiveBuff = { kind, timer: spec.duration, maxTimer: spec.duration };
  state.buffs.push(created);
  return created;
}

export function spawnBuffPickup(
  state: GameState,
  kind?: BuffKind,
  rng: () => number = Math.random,
  customPos?: { x: number; y: number }
): BuffPickup {
  let chosenKind = kind;
  if (!chosenKind) {
    const weighted: [BuffKind, number][] = [
      ['bonusDamage', 2],
      ['giantBullet', 2],
      ['slowEnemies', 2],
      ['damageShield', 2],
      ['rapidFire', 2],
      ['fireShots', 2],
      ['lightning', 2],
      ['tank', 2],
      ['vampirism', 2.6],
      ['explosiveShots', 0.8],
    ];
    const totalW = weighted.reduce((sum, [, w]) => sum + w, 0);
    let r = rng() * totalW;
    chosenKind = 'bonusDamage';
    for (const [k, w] of weighted) {
      r -= w;
      if (r <= 0) {
        chosenKind = k;
        break;
      }
    }
  }
  const spec = BUFF_SPECS[chosenKind];
  const b = getArenaBounds(state.width, state.height);
  const pad = spec.radius + 30;

  let pos = customPos;
  if (!pos) {
    pos = state.house
      ? { x: state.width / 2, y: Math.min(b.bottom - pad, state.height / 2 + 120) }
      : { x: state.width / 2, y: state.height / 2 };
    for (let attempt = 0; attempt < 14; attempt++) {
      const x = lerp(b.left + pad, b.right - pad, rng());
      const y = lerp(b.top + pad, b.bottom - pad, rng());
      const farFromPlayer = Math.hypot(x - state.player.x, y - state.player.y) > 120;
      const farFromHouse = !state.house || Math.hypot(x - state.house.x, y - state.house.y) > 95;
      const farFromEnemyBase = state.enemyBases.every(
        (eb) =>
          eb.hp <= 0 ||
          !circleRectIntersect(
            x,
            y,
            spec.radius + 26,
            eb.x,
            eb.y,
            eb.width * 0.5,
            eb.height * 0.5
          )
      );
      const farFromTraps = state.traps.every((t) => Math.hypot(x - t.x, y - t.y) > spec.radius * 3.0);
      const farFromBuffs = state.buffPickups.every((bp) => Math.hypot(x - bp.x, y - bp.y) > spec.radius * 3.2);
      if (farFromPlayer && farFromHouse && farFromEnemyBase && farFromTraps && farFromBuffs) {
        pos = { x, y };
        break;
      }
    }
  }

  const buff: BuffPickup = {
    id: state.nextBuffId++,
    kind: chosenKind,
    x: pos.x,
    y: pos.y,
    radius: spec.radius,
    life: 18,
    maxLife: 18,
    pulsePhase: rng() * Math.PI * 2,
  };
  state.buffPickups.push(buff);
  logGame(state, 'info', `Спавн баффа: ${spec.label}`);
  return buff;
}

function markAdminTainted(state: GameState): void {
  state.adminTainted = true;
  state.pendingAchievements.length = 0;
}

export function adminSpawnBuff(
  state: GameState,
  kind: BuffKind,
  rng: () => number = Math.random
): BuffPickup {
  markAdminTainted(state);
  const b = getArenaBounds(state.width, state.height);
  const pos = {
    x: clamp(state.player.x + 76, b.left + 32, b.right - 32),
    y: clamp(state.player.y, b.top + 32, b.bottom - 32),
  };
  const buff = spawnBuffPickup(state, kind, rng, pos);
  logGame(state, 'warn', `Админ спавнил бафф: ${BUFF_SPECS[kind].label}`);
  return buff;
}

export function adminApplyBuffNow(state: GameState, kind: BuffKind): ActiveBuff {
  markAdminTainted(state);
  const buff = applyBuff(state, kind);
  logGame(state, 'warn', `Админ выдал бафф игроку: ${BUFF_SPECS[kind].label}`);
  return buff;
}

export function adminSpawnTrap(
  state: GameState,
  kind: TrapKind,
  rng: () => number = Math.random
): Trap {
  markAdminTainted(state);
  const b = getArenaBounds(state.width, state.height);
  const pos = {
    x: clamp(state.player.x - 76, b.left + 34, b.right - 34),
    y: clamp(state.player.y, b.top + 34, b.bottom - 34),
  };
  const trap = spawnTrap(state, kind, rng, pos);
  trap.armTimer = 0;
  logGame(state, 'warn', `Админ спавнил дебафф на поле: ${TRAP_SPECS[kind].label}`);
  return trap;
}

export function adminApplyDebuffNow(state: GameState, kind: TrapKind): ActiveDebuff {
  markAdminTainted(state);
  const debuff = applyDebuff(state, kind);
  logGame(state, 'warn', `Админ наложил дебафф игроку: ${TRAP_SPECS[kind].label}`);
  return debuff;
}

export function adminSpawnEnemy(
  state: GameState,
  kind: CubeKind,
  rng: () => number = Math.random
): CubeEnemy {
  markAdminTainted(state);
  const b = getArenaBounds(state.width, state.height);
  const angle = rng() * Math.PI * 2;
  const dist = 145;
  const pos = {
    x: clamp(state.player.x + Math.cos(angle) * dist, b.left + 38, b.right - 38),
    y: clamp(state.player.y + Math.sin(angle) * dist, b.top + 38, b.bottom - 38),
  };
  const enemy = spawnEnemy(state, kind, rng, pos);
  logGame(state, 'warn', `Админ спавнил куб: ${kind}`);
  return enemy;
}

export function computePhantomOffset(
  enemy: Pick<CubeEnemy, 'id' | 'size'>,
  elapsedTime: number
): { x: number; y: number; angleOffset: number } {
  const baseAngle = enemy.id * 2.3999632 + Math.sin(elapsedTime * 1.6 + enemy.id * 0.7) * 0.35;
  const dist = Math.max(enemy.size * 1.15, 42) + Math.sin(elapsedTime * 2.8 + enemy.id) * 6;
  return {
    x: Math.cos(baseAngle) * dist,
    y: Math.sin(baseAngle) * dist,
    angleOffset: Math.sin(elapsedTime * 2.1 + enemy.id) * 0.14,
  };
}

export function spawnTrap(
  state: GameState,
  kind?: TrapKind,
  rng: () => number = Math.random,
  customPos?: { x: number; y: number }
): Trap {
  let chosenKind = kind;
  if (!chosenKind) {
    const totalWeight = TRAP_WEIGHTS.reduce((sum, [, w]) => sum + w, 0);
    let roll = rng() * totalWeight;
    chosenKind = TRAP_WEIGHTS[0][0];
    for (const [k, w] of TRAP_WEIGHTS) {
      roll -= w;
      if (roll <= 0) {
        chosenKind = k;
        break;
      }
    }
  }
  const spec = TRAP_SPECS[chosenKind];
  const b = getArenaBounds(state.width, state.height);
  const pad = spec.radius + 26;

  let pos = customPos;
  if (!pos) {
    pos = { x: state.width / 2, y: state.height / 2 };
    for (let attempt = 0; attempt < 12; attempt++) {
      const x = lerp(b.left + pad, b.right - pad, rng());
      const y = lerp(b.top + pad, b.bottom - pad, rng());
      const farFromPlayer = Math.hypot(x - state.player.x, y - state.player.y) > 130;
      const farFromTraps = state.traps.every((t) => Math.hypot(x - t.x, y - t.y) > spec.radius * 2.8);
      const farFromHouse =
        !state.house || Math.hypot(x - state.house.x, y - state.house.y) > 100;
      const farFromEnemyBase = state.enemyBases.every(
        (eb) =>
          eb.hp <= 0 ||
          !circleRectIntersect(
            x,
            y,
            spec.radius + 32,
            eb.x,
            eb.y,
            eb.width * 0.5,
            eb.height * 0.5
          )
      );
      if (farFromPlayer && farFromTraps && farFromHouse && farFromEnemyBase) {
        pos = { x, y };
        break;
      }
    }
  }

  const trap: Trap = {
    id: state.nextTrapId++,
    kind: chosenKind,
    x: pos.x,
    y: pos.y,
    radius: spec.radius,
    armTimer: customPos ? 0 : 0.85,
    life: 17,
    maxLife: 17,
    pulsePhase: rng() * Math.PI * 2,
  };
  state.traps.push(trap);
  return trap;
}

export function spawnEnemy(
  state: GameState,
  kind?: CubeKind,
  rng: () => number = Math.random,
  customPos?: { x: number; y: number }
): CubeEnemy {
  const diffCfg = getDifficultyConfig(state.difficulty, state.customSettings, state.adminOverrides);
  const cfg = getWaveConfig(
    state.kills,
    diffCfg.bombsEnabled !== false,
    state.difficulty === 'impossible'
  );
  const chosenKind = kind ?? pickCubeKind(cfg, rng);
  const spec = ENEMY_SPECS[chosenKind];
  const pos = customPos ?? pickSpawnEdgePoint(state.width, state.height, state.player.x, state.player.y, rng);
  const heavyBaseHp = ENEMY_SPECS.heavy.hp + cfg.hpBonus;
  const baseHp =
    chosenKind === 'heavy' ? heavyBaseHp : spec.hp + Math.floor(cfg.hpBonus / 2);
  const ovDmgZero = Boolean(state.adminOverrides?.enabled && state.adminOverrides.enemyDamageMult !== undefined);
  const ovHpZero = Boolean(state.adminOverrides?.enabled && state.adminOverrides.enemyHpMult !== undefined);
  const rawMaxHp =
    chosenKind === 'juggernaut'
      ? Math.round(heavyBaseHp * diffCfg.enemyHpMult) * 5
      : Math.round(baseHp * diffCfg.enemyHpMult);
  const maxHp = ovHpZero ? Math.max(0, rawMaxHp) : Math.max(1, rawMaxHp);

  const enemy: CubeEnemy = {
    id: state.nextEnemyId++,
    kind: chosenKind,
    x: pos.x,
    y: pos.y,
    vx: 0,
    vy: 0,
    size: spec.size,
    angle: rng() * Math.PI * 2,
    spin: (rng() - 0.5) * 1.4,
    hp: maxHp,
    maxHp,
    speed: spec.speed * cfg.speedMult * diffCfg.enemySpeedMult,
    damage: ovDmgZero ? Math.max(0, Math.round(spec.damage * diffCfg.enemyDamageMult)) : Math.max(5, Math.round(spec.damage * diffCfg.enemyDamageMult)),
    points: spec.points,
    hitFlashTimer: 0,
    burnTimer: 0,
    burnTickTimer: 0,
    state: 'chase',
    stateTimer: 0,
    targetAngle: Math.atan2(state.player.y - pos.y, state.player.x - pos.x),
    attackCooldown: 1.4 + rng() * 1.2,
    hasToken: false,
    scale: 0.25,
    dying: false,
    deathTimer: 0,
  };

  state.enemies.push(enemy);
  emitParticle(state, {
    kind: 'ring',
    x: pos.x,
    y: pos.y,
    size: spec.size * 0.45,
    color: spec.color,
    maxLife: 0.35,
    strokeOnly: true,
  });
  return enemy;
}

function updateAmbient(state: GameState, dt: number): void {
  const w = state.width;
  const h = state.height;
  for (const c of state.ambientCubes) {
    c.x += c.vx * dt;
    c.y += c.vy * dt;
    c.angle += c.spin * dt;
    if (c.x < -50) c.x = w + 50;
    if (c.x > w + 50) c.x = -50;
    if (c.y < -50) c.y = h + 50;
    if (c.y > h + 50) c.y = -50;
  }
}

function handlePlayerDeath(state: GameState, rng: () => number): void {
  const p = state.player;
  if (state.mode === 'defense' && state.house && state.house.hp > 0) {
    state.respawnTimer = PLAYER_RESPAWN_TIME;
    state.debuffs = [];
    p.dashTimer = 0;
    p.reloading = false;
    p.reloadTimer = 0;
    p.vx = 0;
    p.vy = 0;
    state.shakeTrauma = Math.min(1, state.shakeTrauma + 0.75);
    emitBurst(state, p.x, p.y, PALETTE.player, 18, 90, 280, 5, 11, rng, 'circle');
    emitText(state, p.x, p.y - p.radius - 12, 'Возрождение...', PALETTE.player, 1.12);
    pushSound(state, { type: 'playerHurt' });
    logGame(state, 'warn', `Гибель игрока (возрождение через ${PLAYER_RESPAWN_TIME}с)`);
    return;
  }
  triggerGameOver(state, rng);
}

export function selectHouseTurretTarget(
  house: HouseState,
  enemies: CubeEnemy[]
): CubeEnemy | null {
  if (!house.attackerOrder) {
    house.attackerOrder = [];
  }

  // Build quick lookup of alive enemies
  const aliveById = new Map<number, CubeEnemy>();
  for (let i = 0; i < enemies.length; i++) {
    const e = enemies[i];
    if (!e.dying) {
      aliveById.set(e.id, e);
    }
  }

  // Prune dead/removed attackers while preserving strict FIFO order
  if (house.attackerOrder.length > 0) {
    let write = 0;
    for (let i = 0; i < house.attackerOrder.length; i++) {
      const id = house.attackerOrder[i];
      if (aliveById.has(id)) {
        house.attackerOrder[write++] = id;
      }
    }
    house.attackerOrder.length = write;

    if (house.attackerOrder.length > 0) {
      return aliveById.get(house.attackerOrder[0]) ?? null;
    }
  }

  // No active direct base attackers: prioritize nearest bomb or turret cube
  let priorityTarget: CubeEnemy | null = null;
  let priorityDistSq = Infinity;
  let nearest: CubeEnemy | null = null;
  let nearestDistSq = Infinity;
  for (let i = 0; i < enemies.length; i++) {
    const e = enemies[i];
    if (e.dying) continue;
    const dx = e.x - house.x;
    const dy = e.y - house.y;
    const dSq = dx * dx + dy * dy;
    if (dSq < nearestDistSq) {
      nearestDistSq = dSq;
      nearest = e;
    }
    if ((e.kind === 'bomb' || e.kind === 'turret') && dSq < priorityDistSq) {
      priorityDistSq = dSq;
      priorityTarget = e;
    }
  }

  return priorityTarget ?? nearest;
}

function registerHouseAttacker(house: HouseState, attackerId?: number): void {
  if (attackerId === undefined) return;
  if (!house.attackerOrder) {
    house.attackerOrder = [];
  }
  if (!house.attackerOrder.includes(attackerId)) {
    house.attackerOrder.push(attackerId);
  }
}

function damageHouse(
  state: GameState,
  amount: number,
  sourceX: number,
  sourceY: number,
  rng: () => number,
  attackerId?: number
): void {
  const house = state.house;
  if (!house || house.hp <= 0 || state.phase !== 'playing') return;
  registerHouseAttacker(house, attackerId);
  const finalAmount = Math.max(1, Math.round(amount));
  house.hp = Math.max(0, house.hp - finalAmount);
  house.hitFlashTimer = 0.14;
  state.shakeTrauma = Math.min(1, state.shakeTrauma + 0.42);
  emitBurst(state, (house.x + sourceX) * 0.5, (house.y + sourceY) * 0.5, '#F59E0B', 7, 60, 170, 3.5, 6.5, rng, 'square');
  emitText(state, house.x + (rng() - 0.5) * 18, house.y - house.height * 0.5 - 10, `−${finalAmount}`, '#E11D48', 1.05);
  pushSound(state, { type: 'playerHurt' });

  if (house.hp <= 0) {
    emitBurst(state, house.x, house.y, '#EF4444', 32, 130, 420, 7, 15, rng, 'square');
    emitParticle(state, {
      kind: 'ring',
      x: house.x,
      y: house.y,
      size: house.width * 0.65,
      color: '#EF4444',
      maxLife: 0.62,
      strokeOnly: true,
    });
    triggerGameOver(state, rng);
  }
}

function damagePlayer(
  state: GameState,
  amount: number,
  sourceX: number,
  sourceY: number,
  rng: () => number,
  ignoreDash = false
): void {
  const p = state.player;
  if (
    state.respawnTimer > 0 ||
    p.invulnTimer > 0 ||
    (!ignoreDash && p.dashTimer > 0) ||
    state.phase !== 'playing'
  ) {
    return;
  }

  const ovDmgActive = Boolean(state.adminOverrides?.enabled && state.adminOverrides.enemyDamageMult !== undefined);
  let dmgMult = 1;
  if (hasDebuff(state, 'vulnerable')) dmgMult *= 1.5;
  if (hasBuff(state, 'damageShield')) dmgMult *= BUFF_DAMAGE_SHIELD_MULT;
  const finalAmount = ovDmgActive ? Math.max(0, Math.round(amount * dmgMult)) : Math.max(1, Math.round(amount * dmgMult));
  p.hp = Math.max(0, p.hp - finalAmount);
  state.damageTaken += finalAmount;
  p.invulnTimer = PLAYER_CONFIG.invulnDuration;
  p.hitFlashTimer = 0.16;
  state.hitstopTimer = HITSTOP_HURT;
  state.shakeTrauma = Math.min(1, state.shakeTrauma + 0.65);

  const dx = p.x - sourceX;
  const dy = p.y - sourceY;
  const dist = Math.hypot(dx, dy) || 1;
  p.vx += (dx / dist) * 280;
  p.vy += (dy / dist) * 280;
  p.scaleX = 1.24;
  p.scaleY = 0.78;

  emitBurst(state, p.x, p.y, PALETTE.chaser, 10, 90, 260, 4, 8, rng, 'circle');
  emitText(state, p.x, p.y - p.radius - 10, `−${finalAmount}`, PALETTE.chaser, 1.15);
  pushSound(state, { type: 'playerHurt' });

  // Lightning buff: taking a hit shocks the player (10 HP) and chains to up to 3 sequential enemies within 3 normal cubes
  if (hasBuff(state, 'lightning')) {
    p.hp = Math.max(0, p.hp - LIGHTNING_CHAIN_DAMAGE);
    state.damageTaken += LIGHTNING_CHAIN_DAMAGE;
    emitText(state, p.x, p.y - p.radius - 28, `⚡ −${LIGHTNING_CHAIN_DAMAGE}`, '#CA8A04', 1.1);
    emitBurst(state, p.x, p.y, '#38BDF8', 10, 70, 230, 3, 6, rng, 'spark');

    const hitIds = new Set<number>();
    let curX = p.x;
    let curY = p.y;
    for (let step = 0; step < LIGHTNING_CHAIN_COUNT; step++) {
      let best: CubeEnemy | null = null;
      let bestDist = LIGHTNING_CHAIN_RANGE;
      for (let i = 0; i < state.enemies.length; i++) {
        const cand = state.enemies[i];
        if (cand.dying || hitIds.has(cand.id)) continue;
        const d = Math.hypot(cand.x - curX, cand.y - curY);
        if (d <= bestDist) {
          bestDist = d;
          best = cand;
        }
      }
      if (!best) break;
      hitIds.add(best.id);
      state.lightningArcs.push({
        x1: curX,
        y1: curY,
        x2: best.x,
        y2: best.y,
        life: 0.28,
        maxLife: 0.28,
        seed: rng() * 1000,
      });
      best.hp -= LIGHTNING_CHAIN_DAMAGE;
      best.hitFlashTimer = 0.14;
      best.scale = 1.2;
      emitBurst(state, best.x, best.y, '#FACC15', 6, 55, 190, 2.5, 5, rng, 'spark');
      emitText(state, best.x, best.y - best.size * 0.5 - 8, `⚡ −${LIGHTNING_CHAIN_DAMAGE}`, '#CA8A04', 0.98);
      const jumpDx = best.x - curX;
      const jumpDy = best.y - curY;
      curX = best.x;
      curY = best.y;
      if (best.hp <= 0) {
        killEnemy(state, best, jumpDx, jumpDy, rng);
      }
    }
    logGame(state, 'info', `Молния: −${LIGHTNING_CHAIN_DAMAGE} себе, цепочка по ${hitIds.size} враг(ам)`);
  }

  if (p.hp <= 0) {
    handlePlayerDeath(state, rng);
  }
}

function damageEnemyBase(
  state: GameState,
  base: EnemyBaseState,
  amount: number,
  sourceX: number,
  sourceY: number,
  rng: () => number
): void {
  if (!base || state.phase !== 'playing' || base.hp <= 0) return;
  const dmg = Math.max(0.5, amount);
  base.hp = Math.max(0, base.hp - dmg);
  base.hitFlashTimer = 0.09;
  emitBurst(state, sourceX, sourceY, '#EF4444', 5, 50, 150, 3, 5.5, rng, 'square');
  emitText(state, sourceX, sourceY - 12, `−${Number.isInteger(dmg) ? dmg : dmg.toFixed(1)}`, '#DC2626', 0.9);
  if (base.hp <= 0) {
    emitBurst(state, base.x, base.y, '#EF4444', 32, 130, 420, 7, 15, rng, 'square');
    emitBurst(state, base.x, base.y, '#FACC15', 22, 100, 340, 5, 11, rng, 'circle');
    emitParticle(state, {
      kind: 'ring',
      x: base.x,
      y: base.y,
      size: 30,
      color: '#10B981',
      maxLife: 0.65,
      strokeOnly: true,
    });
    const anyAlive = state.enemyBases.some((b) => b.hp > 0);
    if (!anyAlive) {
      const diffCfg = getDifficultyConfig(state.difficulty, state.customSettings);
      state.score += Math.round(ENEMY_BASE_VICTORY_BONUS * diffCfg.scoreMult);
      triggerGameOver(state, rng, true);
    } else {
      emitText(state, base.x, base.y - 28, 'База уничтожена!', '#10B981', 1.15);
      pushSound(state, { type: 'heavyKill' });
    }
  } else {
    pushSound(state, { type: 'hit' });
  }
}

export function triggerGameOver(
  state: GameState,
  rng: () => number = Math.random,
  victory = false
): void {
  const isNewBest = !state.adminTainted && state.score > state.bestScore;
  if (isNewBest) {
    state.bestScore = state.score;
  }
  const accuracy =
    state.shotsFired > 0
      ? Math.min(100, Math.round((state.shotsHit / state.shotsFired) * 100))
      : 0;
  const playedAt = Date.now();
  const runId = `${playedAt}-${state.score}-${state.kills}-${Math.floor(rng() * 100000)}`;
  state.endSnapshot = {
    runId,
    score: state.score,
    bestScore: state.bestScore,
    isNewBest,
    kills: state.kills,
    wave: state.wave,
    elapsedTime: state.elapsedTime,
    accuracy,
    shotsFired: state.shotsFired,
    shotsHit: state.shotsHit,
    damageTaken: Math.round(state.damageTaken),
    maxCombo: state.maxCombo,
    mode: state.mode,
    difficulty: state.difficulty,
    victory,
    playedAt,
    adminTainted: state.adminTainted,
  };
  state.phase = 'gameover';
  state.gameOverBeatTimer = 0.45;
  state.shakeTrauma = 1;
  const lastBase = state.enemyBases[0];
  const fxX =
    victory && lastBase
      ? lastBase.x
      : state.mode === 'defense' && state.house
        ? state.house.x
        : state.player.x;
  const fxY =
    victory && lastBase
      ? lastBase.y
      : state.mode === 'defense' && state.house
        ? state.house.y
        : state.player.y;
  const fxColor = victory ? '#10B981' : state.mode === 'defense' ? '#EF4444' : PALETTE.player;
  emitBurst(state, fxX, fxY, fxColor, 24, 120, 380, 6, 13, rng, 'circle');
  emitParticle(state, {
    kind: 'ring',
    x: fxX,
    y: fxY,
    size: 20,
    color: fxColor,
    maxLife: 0.55,
    strokeOnly: true,
  });
  if (victory) {
    pushAchievementUnlock(state, 'destroyBase');
  } else if (state.elapsedTime > 0 && state.elapsedTime < 12) {
    pushAchievementUnlock(state, 'fastDeath');
  }
  pushSound(state, { type: victory ? 'upgradePick' : 'gameOver' });
  logGame(
    state,
    victory ? 'info' : 'warn',
    `Конец игры (${victory ? 'победа' : 'поражение'}): очки=${state.score}, волна=${state.wave}, убийств=${state.kills}, урон=${Math.round(state.damageTaken)}`
  );
}

function getHouseHealAmount(difficulty: DifficultyId, fromDash: boolean): number {
  if (difficulty === 'easy' || difficulty === 'normal') return HOUSE_HEAL_ON_KILL;
  if (difficulty === 'hard' && fromDash) return HOUSE_HEAL_ON_DASH_KILL;
  return 0;
}

function healHouse(state: GameState, amount: number): void {
  if (!state.house || state.house.hp <= 0 || amount <= 0) return;
  const before = state.house.hp;
  state.house.hp = Math.min(state.house.maxHp, state.house.hp + amount);
  const healed = Math.round(state.house.hp - before);
  if (healed > 0) {
    emitText(
      state,
      state.house.x,
      state.house.y - state.house.height * 0.5 - 12,
      `+${healed} HP`,
      '#10B981',
      0.95
    );
  }
}

function killEnemy(
  state: GameState,
  enemy: CubeEnemy,
  bulletVx: number,
  bulletVy: number,
  rng: () => number,
  fromDash = false
): void {
  if (enemy.dying) return;
  enemy.dying = true;
  enemy.deathTimer = 0.24;
  if (enemy.hasToken) {
    enemy.hasToken = false;
    state.activeTokens = Math.max(0, state.activeTokens - 1);
  }

  const bMag = Math.hypot(bulletVx, bulletVy) || 1;
  const isJugg = enemy.kind === 'juggernaut';
  const kb = isJugg ? 85 : enemy.kind === 'heavy' ? 140 : 220;
  enemy.vx = (bulletVx / bMag) * kb;
  enemy.vy = (bulletVy / bMag) * kb;

  state.kills += 1;
  state.killsSinceMedkit += 1;
  pushAchievementStat(state, 'kills', 1);
  if (fromDash) {
    pushAchievementStat(state, 'dashKills', 1);
    if (enemy.kind === 'juggernaut') {
      pushAchievementUnlock(state, 'bigDaddy');
    } else if (enemy.kind === 'matryoshka') {
      pushAchievementUnlock(state, 'matryoshkaDash');
    }
  }
  if (state.player.hp > 0 && state.player.hp <= 10) {
    pushAchievementUnlock(state, 'clutchKill');
  }
  if (hasDebuff(state, 'darkness')) {
    state.darknessKillStreak += 1;
    if (state.darknessKillStreak >= 3) {
      pushAchievementUnlock(state, 'moleMode');
    }
  }
  state.combo += 1;
  if (state.combo > state.maxCombo) {
    state.maxCombo = state.combo;
  }
  if (state.combo >= 15) {
    pushAchievementUnlock(state, 'combo15');
  }
  state.comboTimer = COMBO_WINDOW;

  const award = calculateScoreAward(enemy.points, state.combo, state.difficulty, state.customSettings);
  state.score += award;
  if (!state.adminTainted && state.score > state.bestScore) {
    state.bestScore = state.score;
  }

  const spec = ENEMY_SPECS[enemy.kind];
  const isHeavy = enemy.kind === 'heavy' || isJugg;
  state.hitstopTimer = Math.max(state.hitstopTimer, isHeavy ? HITSTOP_HEAVY_KILL : HITSTOP_KILL);
  state.shakeTrauma = Math.min(1, state.shakeTrauma + (isJugg ? 0.72 : isHeavy ? 0.5 : 0.24));

  emitBurst(
    state,
    enemy.x,
    enemy.y,
    spec.color,
    isJugg ? 28 : isHeavy ? 20 : 12,
    80,
    isJugg ? 360 : isHeavy ? 320 : 240,
    isHeavy ? 6 : 4,
    isJugg ? 15 : isHeavy ? 13 : 9,
    rng,
    'square'
  );
  emitParticle(state, {
    kind: 'ring',
    x: enemy.x,
    y: enemy.y,
    size: enemy.size * 0.5,
    color: spec.color,
    maxLife: isJugg ? 0.44 : 0.3,
    strokeOnly: true,
  });

  const mult = Math.min(5, 1 + Math.floor(Math.max(0, state.combo - 1) / 3));
  emitText(
    state,
    enemy.x,
    enemy.y - enemy.size * 0.5,
    mult > 1 ? `+${award} x${mult}` : `+${award}`,
    mult >= 3 ? PALETTE.player : PALETTE.ink,
    isHeavy || mult >= 3 ? 1.15 : 0.95
  );

  pushSound(state, { type: isHeavy ? 'heavyKill' : 'kill', combo: state.combo });

  // House defense base HP recovery by difficulty
  if (state.mode === 'defense' && state.house) {
    healHouse(state, getHouseHealAmount(state.difficulty, fromDash));
  }

  // Matryoshka splits into 2 small nimble mini cubes upon death
  if (enemy.kind === 'matryoshka') {
    const px = -bulletVy / bMag;
    const py = bulletVx / bMag;
    const miniHalf = ENEMY_SPECS.matryoshkaMini.size * 0.5;
    for (const sign of [-1, 1] as const) {
      const clamped = clampToArena(
        enemy.x + px * sign * 15,
        enemy.y + py * sign * 15,
        miniHalf,
        state.width,
        state.height
      );
      const mini = spawnEnemy(state, 'matryoshkaMini', rng, clamped);
      mini.vx = px * sign * 185 + (bulletVx / bMag) * 55;
      mini.vy = py * sign * 185 + (bulletVy / bMag) * 55;
      mini.scale = 1.25;
    }
    emitBurst(state, enemy.x, enemy.y, PALETTE.matryoshkaMini, 10, 80, 210, 3, 6, rng, 'square');
  }

  // Vampirism buff: heal player on each enemy kill
  if (hasBuff(state, 'vampirism') && state.respawnTimer <= 0 && state.player.hp > 0 && state.player.hp < state.player.maxHp) {
    const healed = Math.min(BUFF_VAMPIRISM_HEAL, state.player.maxHp - state.player.hp);
    state.player.hp += healed;
    state.player.ghostHp = Math.max(state.player.ghostHp, state.player.hp);
    emitText(state, state.player.x, state.player.y - state.player.radius - 12, `+${healed} HP`, '#DB2777', 0.9);
    emitBurst(state, state.player.x, state.player.y, '#DB2777', 4, 30, 100, 2.5, 4.5, rng, 'circle');
    logGame(state, 'info', `Вампиризм: +${healed} HP (${state.player.hp}/${state.player.maxHp})`);
  }

  // Occasional medkit drop to reward fighting when damaged
  const needHeal = state.player.hp < state.player.maxHp * 0.85;
  const shouldDrop =
    (isHeavy && state.player.hp < state.player.maxHp && rng() < (isJugg ? 0.75 : 0.45)) ||
    (needHeal && state.killsSinceMedkit >= 8 && rng() < 0.55);
  if (shouldDrop && state.pickups.length < 3) {
    state.killsSinceMedkit = 0;
    state.pickups.push({
      id: state.nextPickupId++,
      kind: 'medkit',
      x: enemy.x,
      y: enemy.y,
      life: MEDKIT_LIFE,
      maxLife: MEDKIT_LIFE,
      bobPhase: rng() * Math.PI * 2,
    });
  }

  // Wave up check -> open weapon upgrade choices!
  const activeDiff = getDifficultyConfig(state.difficulty, state.customSettings, state.adminOverrides);
  const nextWave = getWaveConfig(
    state.kills,
    activeDiff.bombsEnabled !== false,
    state.difficulty === 'impossible'
  ).wave;
  if (nextWave > state.wave) {
    state.wave = nextWave;
    state.waveBannerTimer = 1.9;
    logGame(state, 'info', `Волна ${state.wave} (убийств: ${state.kills})`);
    if (state.wave >= 3 && state.mode === 'defense' && state.house && state.house.hp >= state.house.maxHp) {
      pushAchievementUnlock(state, 'untouchedHouse');
    }
    pushSound(state, { type: 'waveUp' });
    const choices = rollUpgradeChoices(state, rng);
    if (choices.length > 0 && state.phase === 'playing' && state.player.hp > 0) {
      state.upgradeChoices = choices;
      state.phase = 'upgrade';
    }
  }
}

function detonateBomb(
  state: GameState,
  bomb: CubeEnemy,
  rng: () => number,
  fromShot = false
): void {
  if (bomb.dying) return;
  bomb.dying = true;
  bomb.deathTimer = 0.2;
  const blastDamage = bomb.damage * 2;
  const bx = bomb.x;
  const by = bomb.y;

  // Shockwave rings + fiery debris burst
  emitParticle(state, {
    kind: 'ring',
    x: bx,
    y: by,
    size: 28,
    color: PALETTE.bomb,
    maxLife: 0.48,
    strokeOnly: true,
  });
  emitParticle(state, {
    kind: 'ring',
    x: bx,
    y: by,
    size: 56,
    color: '#EF4444',
    maxLife: 0.38,
    strokeOnly: true,
  });
  emitBurst(state, bx, by, PALETTE.bomb, 22, 110, 380, 6, 13, rng, 'square');
  emitBurst(state, bx, by, PALETTE.bulletCore, 14, 90, 320, 4, 9, rng, 'circle');
  emitText(state, bx, by - 22, 'БУМ!', PALETTE.bomb, 1.35);
  pushSound(state, { type: 'bombExplode' });
  state.shakeTrauma = 1;

  // Double damage to player (always on contact; on shot trigger only if within blast radius)
  const playerDist = Math.hypot(state.player.x - bx, state.player.y - by);
  if (state.respawnTimer <= 0 && (!fromShot || playerDist <= BOMB_BLAST_RADIUS + state.player.radius)) {
    const hpBeforeBomb = state.player.hp;
    damagePlayer(state, blastDamage, bx, by, rng);
    if (hpBeforeBomb > 0 && state.player.hp <= 0) {
      pushAchievementUnlock(state, 'bombDeath');
    }
  }

  // Damage house if within bomb blast radius
  if (
    state.house &&
    circleRectIntersect(
      bx,
      by,
      BOMB_BLAST_RADIUS,
      state.house.x,
      state.house.y,
      state.house.width * 0.5,
      state.house.height * 0.5
    )
  ) {
    damageHouse(state, blastDamage, bx, by, rng);
  }

  // Same blast damage to all nearby cubes within blast radius
  for (let k = 0; k < state.enemies.length; k++) {
    const other = state.enemies[k];
    if (other.id === bomb.id || other.dying) continue;
    const odx = other.x - bx;
    const ody = other.y - by;
    const odist = Math.hypot(odx, ody);
    if (odist <= BOMB_BLAST_RADIUS) {
      const nx = odist > 0.01 ? odx / odist : 1;
      const ny = odist > 0.01 ? ody / odist : 0;
      other.hp -= blastDamage;
      other.hitFlashTimer = 0.14;
      other.scale = 1.24;
      other.vx += nx * 240;
      other.vy += ny * 240;
      emitText(state, other.x, other.y - other.size * 0.5 - 6, `−${blastDamage}`, PALETTE.bomb, 1.05);
      if (other.hp <= 0) {
        killEnemy(state, other, nx * 240, ny * 240, rng);
      }
    }
  }
}

export function startReload(state: GameState): boolean {
  const p = state.player;
  if (!shouldStartReload(p.ammo, p.maxAmmo, p.reloading)) return false;
  p.reloading = true;
  p.reloadTimer = p.reloadDuration * (hasDebuff(state, 'jammed') ? DEBUFF_JAMMED_RELOAD_MULT : 1);
  p.autoReloadDelay = 0;
  pushSound(state, { type: 'reloadStart' });
  return true;
}

function updateParticlesAndEffects(state: GameState, dt: number): void {
  for (const p of state.particles) {
    if (!p.active) continue;
    p.life -= dt;
    if (p.life <= 0) {
      p.active = false;
      continue;
    }
    if (p.kind === 'ring') {
      p.size += 165 * dt;
    } else {
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += p.gravity * dt;
      const drag = p.kind === 'shell' ? 0.9 : 0.93;
      p.vx *= Math.pow(drag, dt * 60);
      p.vy *= Math.pow(drag, dt * 60);
      p.angle += p.spin * dt;
    }
  }

  for (const t of state.texts) {
    if (!t.active) continue;
    t.life -= dt;
    if (t.life <= 0) {
      t.active = false;
      continue;
    }
    t.y += t.vy * dt;
    t.vy *= Math.pow(0.92, dt * 60);
  }

  for (const img of state.afterimages) {
    if (!img.active) continue;
    img.life -= dt;
    if (img.life <= 0) {
      img.active = false;
    }
  }

  for (let i = state.lightningArcs.length - 1; i >= 0; i--) {
    state.lightningArcs[i].life -= dt;
    if (state.lightningArcs[i].life <= 0) {
      state.lightningArcs.splice(i, 1);
    }
  }
}

export function updateSimulation(
  state: GameState,
  input: InputState,
  rawDt: number,
  rng: () => number = Math.random
): void {
  const dt = Math.min(Math.max(rawDt, 0), 0.05);
  state.shakeTrauma = Math.max(0, state.shakeTrauma - dt * 2.4);

  // Title ambient mode: gentle live world & player gaze toward mouse
  if (state.phase === 'title') {
    updateAmbient(state, dt);
    const p = state.player;
    const showcaseY = Math.min(state.height - 96, state.height / 2 + 150);
    p.x = damp(p.x, state.width / 2, 5, dt);
    p.y = damp(p.y, showcaseY, 5, dt);
    const targetAngle = Math.atan2(input.aimWorldY - p.y, input.aimWorldX - p.x);
    if (Number.isFinite(targetAngle) && (input.aimWorldX !== 0 || input.aimWorldY !== 0)) {
      const diff = Math.atan2(Math.sin(targetAngle - p.aimAngle), Math.cos(targetAngle - p.aimAngle));
      p.aimAngle += diff * (1 - Math.exp(-10 * dt));
    }
    return;
  }

  if (state.phase === 'paused' || state.phase === 'upgrade') {
    return;
  }

  if (state.phase === 'gameover') {
    state.gameOverBeatTimer = Math.max(0, state.gameOverBeatTimer - dt);
    updateAmbient(state, dt * 0.4);
    updateParticlesAndEffects(state, dt);
    return;
  }

  // Real-time visual timers tick even during hitstop
  updateAmbient(state, dt * 0.55);
  updateParticlesAndEffects(state, dt);
  state.player.ghostHp = damp(state.player.ghostHp, state.player.hp, 4.5, dt);
  state.player.hitFlashTimer = Math.max(0, state.player.hitFlashTimer - dt);
  state.player.muzzleFlashTimer = Math.max(0, state.player.muzzleFlashTimer - dt);
  state.player.recoilOffset = damp(state.player.recoilOffset, 0, 18, dt);
  state.player.scaleX = damp(state.player.scaleX, 1, 14, dt);
  state.player.scaleY = damp(state.player.scaleY, 1, 14, dt);

  if (state.hitstopTimer > 0) {
    state.hitstopTimer = Math.max(0, state.hitstopTimer - dt);
    return;
  }

  state.elapsedTime += dt;
  state.waveBannerTimer = Math.max(0, state.waveBannerTimer - dt);

  if (state.combo > 0) {
    state.comboTimer -= dt;
    if (state.comboTimer <= 0) {
      state.combo = 0;
      state.comboTimer = 0;
    }
  }

  const p = state.player;
  const activeDiffCfg = getDifficultyConfig(state.difficulty, state.customSettings, state.adminOverrides);
  const ovActive = Boolean(state.adminOverrides?.enabled);

  if (state.house) {
    const house = state.house;
    house.hitFlashTimer = Math.max(0, house.hitFlashTimer - dt);
    house.turretMuzzleTimer = Math.max(0, house.turretMuzzleTimer - dt);
    house.turretRecoil = damp(house.turretRecoil, 0, 22, dt);
    house.turretCooldown = Math.max(0, house.turretCooldown - dt);

    // House turret operates using base player weapon stats, unaffected by wave upgrades or debuffs,
    // while inheriting active offensive buffs (bonusDamage, giantBullet, rapidFire, explosiveShots, fireShots).
    if (house.hasTurret && house.hp > 0) {
      const target = selectHouseTurretTarget(house, state.enemies);

      if (target) {
        const targetAngle = Math.atan2(target.y - house.y, target.x - house.x);
        const angleDiff = normalizeAngleDiff(targetAngle, house.turretAngle);
        const maxStep = HOUSE_TURRET_TURN_SPEED * dt;
        if (Math.abs(angleDiff) <= maxStep) {
          house.turretAngle = targetAngle;
        } else {
          house.turretAngle += Math.sign(angleDiff) * maxStep;
        }
        const remainingDiff = Math.abs(normalizeAngleDiff(targetAngle, house.turretAngle));
        if (house.turretCooldown <= 0 && remainingDiff <= HOUSE_TURRET_AIM_TOLERANCE) {
          const giantActive = hasBuff(state, 'giantBullet');
          const explosiveActive = hasBuff(state, 'explosiveShots');
          const fireActive = hasBuff(state, 'fireShots');
          const bonusDmg = hasBuff(state, 'bonusDamage') ? BUFF_BONUS_DAMAGE : 0;
          const giantScale = giantActive
            ? computeGiantBulletScale(1)
            : { radiusMult: 1, damageBonus: 0, speedMult: 1 };
          const bulletRadius = PLAYER_CONFIG.bulletRadius * giantScale.radiusMult;
          const bulletSpeed = PLAYER_CONFIG.bulletSpeed * giantScale.speedMult;
          const shotDamage =
            Math.max(
              HOUSE_TURRET_MIN_DAMAGE,
              PLAYER_CONFIG.bulletDamage - HOUSE_TURRET_DAMAGE_PENALTY + bonusDmg + giantScale.damageBonus
            ) * (hasBuff(state, 'tank') ? BUFF_TANK_DAMAGE_MULT : 1);
          const circleR = Math.min(house.width, house.height) * 0.32;
          const muzzleLen = circleR + 10 + (giantActive ? 3 : 0);
          let fireAngle = house.turretAngle;
          if (hasDebuff(state, 'doubleVision') && rng() < HOUSE_TURRET_DOUBLE_VISION_MISS_CHANCE) {
            const phantom = computePhantomOffset(target, state.elapsedTime);
            fireAngle = Math.atan2(target.y + phantom.y - house.y, target.x + phantom.x - house.x);
            house.turretAngle = fireAngle;
          }
          const cos = Math.cos(fireAngle);
          const sin = Math.sin(fireAngle);
          const mx = house.x + cos * muzzleLen;
          const my = house.y + sin * muzzleLen;

          spawnBullet(
            state,
            false,
            mx,
            my,
            cos * bulletSpeed,
            sin * bulletSpeed,
            bulletRadius,
            shotDamage,
            PLAYER_CONFIG.bulletLife,
            0,
            giantActive,
            explosiveActive,
            fireActive,
            true
          );

          const fireMult = hasBuff(state, 'rapidFire') ? BUFF_RAPID_FIRE_MULT : 1;
          house.turretCooldown = PLAYER_CONFIG.fireInterval * HOUSE_TURRET_FIRE_INTERVAL_MULT * fireMult;
          house.turretRecoil = giantActive ? 6.5 : 4.5;
          house.turretMuzzleTimer = giantActive ? 0.07 : 0.05;
          emitBurst(
            state,
            mx,
            my,
            explosiveActive ? '#EA580C' : fireActive ? '#EF4444' : PALETTE.bulletCore,
            2,
            50,
            130,
            2.2,
            4,
            rng,
            'spark'
          );
        }
      }
    }
  }

  for (const base of state.enemyBases) {
    base.hitFlashTimer = Math.max(0, base.hitFlashTimer - dt);
    if (base.hp <= 0) continue;
    // Spawn one cube from the center of each alive base simultaneously
    base.spawnTimer -= dt;
    if (base.spawnTimer <= 0) {
      const seq: CubeKind[] = ['chaser', 'dasher', 'heavy', 'matryoshka', 'turret'];
      if (activeDiffCfg.bombsEnabled !== false) seq.push('bomb');
      const nextKind = seq[base.spawnIndex % seq.length];
      base.spawnIndex += 1;
      const spawned = spawnEnemy(state, nextKind, rng, { x: base.x, y: base.y });
      spawned.vx = base.side === 'left' ? 155 : -155;
      spawned.vy = (rng() - 0.5) * 44;
      spawned.scale = 1.05;
      base.spawnTimer = base.spawnInterval;
    }

    // Two range-gated enemy turrets per base
    const turretDamage = Math.max(4, Math.round(ENEMY_BASE_TURRET_DAMAGE * activeDiffCfg.enemyDamageMult));
    const turretCircleR = Math.min(base.width * 0.24, base.height * 0.13);
    const playerInAttackZone =
      state.respawnTimer <= 0 &&
      Math.hypot(p.x - base.x, p.y - base.y) <= base.turretRange;
    for (const t of base.turrets) {
      t.muzzleTimer = Math.max(0, t.muzzleTimer - dt);
      t.recoil = damp(t.recoil, 0, 22, dt);
      t.cooldown = Math.max(0, t.cooldown - dt);
      const tx = base.x;
      const ty = base.y + t.offsetY;
      t.inRange = playerInAttackZone;
      if (!t.inRange) continue;
      const targetAngle = Math.atan2(p.y - ty, p.x - tx);
      const angleDiff = normalizeAngleDiff(targetAngle, t.angle);
      const maxStep = HOUSE_TURRET_TURN_SPEED * dt;
      if (Math.abs(angleDiff) <= maxStep) {
        t.angle = targetAngle;
      } else {
        t.angle += Math.sign(angleDiff) * maxStep;
      }
      const remDiff = Math.abs(normalizeAngleDiff(targetAngle, t.angle));
      if (t.cooldown <= 0 && remDiff <= HOUSE_TURRET_AIM_TOLERANCE) {
        const cos = Math.cos(t.angle);
        const sin = Math.sin(t.angle);
        const mLen = turretCircleR + 10;
        spawnBullet(
          state,
          true,
          tx + cos * mLen,
          ty + sin * mLen,
          cos * ENEMY_BASE_TURRET_BULLET_SPEED,
          sin * ENEMY_BASE_TURRET_BULLET_SPEED,
          ENEMY_BASE_TURRET_BULLET_RADIUS,
          turretDamage,
          1.6,
          0,
          false,
          false,
          false,
          true
        );
        t.cooldown = PLAYER_CONFIG.fireInterval * HOUSE_TURRET_FIRE_INTERVAL_MULT;
        t.recoil = 4.5;
        t.muzzleTimer = 0.055;
        emitBurst(state, tx + cos * mLen, ty + sin * mLen, PALETTE.enemyBullet, 2, 45, 115, 2.2, 4, rng, 'spark');
      }
    }
  }

  const prevPx = p.x;
  const prevPy = p.y;
  let playerDashing = false;
  let playerAlive = state.respawnTimer <= 0;
  if (!playerAlive) {
    state.respawnTimer = Math.max(0, state.respawnTimer - dt);
    if (state.respawnTimer <= 0) {
      const spawnOffsetY = state.house ? state.house.height / 2 + p.radius + 26 : 0;
      const rawX = state.house ? state.house.x : state.width / 2;
      const rawY = state.house ? state.house.y + spawnOffsetY : state.height / 2;
      const clamped = clampToArena(rawX, rawY, p.radius, state.width, state.height);
      p.x = clamped.x;
      p.y = clamped.y;
      p.vx = 0;
      p.vy = 0;
      p.hp = p.maxHp;
      p.ghostHp = p.maxHp;
      p.ammo = p.maxAmmo;
      p.reloading = false;
      p.reloadTimer = 0;
      p.dashTimer = 0;
      p.dashCooldown = 0;
      p.invulnTimer = 2.0;
      p.hitFlashTimer = 0;
      state.debuffs = [];
      state.buffs = [];
      playerAlive = true;
      emitBurst(state, p.x, p.y, PALETTE.playerLight, 14, 70, 210, 4, 8, rng, 'circle');
      emitText(state, p.x, p.y - p.radius - 14, 'В строю!', PALETTE.player, 1.1);
      pushSound(state, { type: 'upgradePick' });
    }
  }

  if (playerAlive) {
    p.fireCooldown = Math.max(0, p.fireCooldown - dt);
    p.dashCooldown = Math.max(0, p.dashCooldown - dt);
    p.invulnTimer = Math.max(0, p.invulnTimer - dt);

    // Smooth aim tracking toward cursor
    p.aimAngle = Math.atan2(input.aimWorldY - p.y, input.aimWorldX - p.x);

    // Movement input (reversed when inverted-controls debuff is active)
    const invertSign = hasDebuff(state, 'inverted') ? -1 : 1;
    const moveX = ((input.right ? 1 : 0) - (input.left ? 1 : 0)) * invertSign;
    const moveY = ((input.down ? 1 : 0) - (input.up ? 1 : 0)) * invertSign;

    // Dash initiation
    if (input.dashJustPressed && p.dashCooldown <= 0 && p.dashTimer <= 0) {
      const dirX = moveX !== 0 || moveY !== 0 ? moveX : Math.cos(p.aimAngle);
      const dirY = moveX !== 0 || moveY !== 0 ? moveY : Math.sin(p.aimAngle);
      const mag = Math.hypot(dirX, dirY) || 1;
      p.dashDirX = dirX / mag;
      p.dashDirY = dirY / mag;
      p.dashTimer = PLAYER_CONFIG.dashDuration;
      p.dashCooldown = PLAYER_CONFIG.dashCooldown;
      p.dashHitIds.length = 0;
      p.dashDamageHits = 0;
      p.scaleX = 1.28;
      p.scaleY = 0.76;
      emitBurst(state, p.x, p.y, PALETTE.playerLight, 6, 60, 160, 4, 7, rng, 'circle');
      pushSound(state, { type: 'dash' });
    }

    // Tick active temporary debuffs (including burn DoT: 1 dmg every 0.5s for 10s)
    for (let i = state.debuffs.length - 1; i >= 0; i--) {
      const d = state.debuffs[i];
      if (d.kind === 'burn' && d.timer > 0) {
        d.tickTimer = (d.tickTimer ?? BURN_TICK_INTERVAL) - dt;
        while (d.tickTimer <= 1e-6 && d.timer > 0 && state.phase === 'playing') {
          d.tickTimer += BURN_TICK_INTERVAL;
          p.hp = Math.max(0, p.hp - BURN_TICK_DAMAGE);
          state.damageTaken += BURN_TICK_DAMAGE;
          emitBurst(state, p.x, p.y - 6, '#F97316', 3, 28, 70, 2.5, 4.5, rng, 'circle');
          emitText(state, p.x + (rng() - 0.5) * 14, p.y - p.radius - 8, `−${BURN_TICK_DAMAGE}`, '#EF4444', 0.78);
          if (p.hp <= 0) {
            const activeDebuffCount = state.debuffs.reduce((acc, db) => acc + (db.timer > 0 ? 1 : 0), 0);
            if (activeDebuffCount >= 3) {
              pushAchievementUnlock(state, 'absurdDeath');
            }
            handlePlayerDeath(state, rng);
            playerAlive = false;
            if (state.phase !== 'playing') return;
            break;
          }
        }
        if (!playerAlive) break;
      }
      d.timer -= dt;
      if (d.timer <= 1e-6) {
        if (d.kind === 'darkness') {
          state.darknessKillStreak = 0;
        }
        state.debuffs.splice(i, 1);
      }
    }

    if (playerAlive) {
      // Tick active temporary buffs
      for (let i = state.buffs.length - 1; i >= 0; i--) {
        state.buffs[i].timer -= dt;
        if (state.buffs[i].timer <= 0) {
          state.buffs.splice(i, 1);
        }
      }

      if (p.dashTimer > 0) {
        playerDashing = true;
        p.dashTimer = Math.max(0, p.dashTimer - dt);
        p.vx = p.dashDirX * PLAYER_CONFIG.dashSpeed;
        p.vy = p.dashDirY * PLAYER_CONFIG.dashSpeed;
        emitAfterimage(state, p.x, p.y, p.radius);
      } else {
        const baseSpeed =
          ovActive && state.adminOverrides?.playerSpeed !== undefined
            ? state.adminOverrides.playerSpeed
            : PLAYER_CONFIG.maxSpeed * (activeDiffCfg.playerSpeedMult ?? 1);
        let speedLimit = baseSpeed;
        if (hasDebuff(state, 'sluggish')) speedLimit *= 0.7;
        if (hasBuff(state, 'tank')) speedLimit *= BUFF_TANK_SPEED_MULT;
        const slippery = hasDebuff(state, 'slippery');
        const accel = PLAYER_CONFIG.accel * (slippery ? DEBUFF_SLIPPERY_ACCEL_MULT : 1);
        const friction = PLAYER_CONFIG.friction * (slippery ? DEBUFF_SLIPPERY_FRICTION_MULT : 1);
        const vel = stepMovementVelocity(p.vx, p.vy, moveX, moveY, dt, speedLimit, accel, friction);
        p.vx = vel.vx;
        p.vy = vel.vy;
      }

      const nextPos = clampToArena(p.x + p.vx * dt, p.y + p.vy * dt, p.radius, state.width, state.height);
      p.x = nextPos.x;
      p.y = nextPos.y;

      // Keep walking player outside the central house while allowing dashes to cross it
      if (state.house && !playerDashing) {
        const pushed = pushCircleOutOfRect(
          p.x,
          p.y,
          p.radius,
          state.house.x,
          state.house.y,
          state.house.width,
          state.house.height
        );
        if (pushed.pushed) {
          p.x = pushed.x;
          p.y = pushed.y;
        }
      }
      // Keep player outside alive enemy red bases in attack mode
      for (const eb of state.enemyBases) {
        if (eb.hp <= 0) continue;
        const pushedB = pushCircleOutOfRect(
          p.x,
          p.y,
          p.radius,
          eb.x,
          eb.y,
          eb.width * 0.5,
          eb.height * 0.5
        );
        if (pushedB.pushed) {
          p.x = pushedB.x;
          p.y = pushedB.y;
        }
      }

      // Reload logic
      if (input.reloadJustPressed) {
        startReload(state);
      }
      if (p.reloading) {
        p.reloadTimer -= dt;
        if (p.reloadTimer <= 0) {
          p.reloading = false;
          p.reloadTimer = 0;
          p.ammo = p.maxAmmo;
          p.scaleX = 1.1;
          p.scaleY = 0.92;
          pushSound(state, { type: 'reloadComplete' });
        }
      } else if (p.ammo <= 0) {
        if (p.autoReloadDelay > 0) {
          p.autoReloadDelay -= dt;
        } else {
          startReload(state);
        }
      }

      // Shooting
      if (input.shootHeld || input.shootJustPressed) {
        if (canShoot(p.ammo, p.reloading, p.fireCooldown)) {
          const weapon = getWeaponSpec(state.weaponId);
          const barrelLen = p.radius + (weapon.id === 'sniper' ? 22 : 11);
          const giantActive = hasBuff(state, 'giantBullet');
          const explosiveActive = hasBuff(state, 'explosiveShots');
          const fireActive = hasBuff(state, 'fireShots');
          const dmgRatio = weapon.damage;
          const bonusDmg = hasBuff(state, 'bonusDamage') ? BUFF_BONUS_DAMAGE * dmgRatio : 0;
          const baseRadius = Math.min(11, weapon.bulletRadius + p.upgrades.damage * 0.6);
          const rawCount = Math.max(1, p.multishot);
          const count = rawCount > 200 || !Number.isFinite(rawCount) ? 200 : Math.floor(rawCount);
          if (rawCount > 200 || !Number.isFinite(rawCount)) {
            logGame(state, 'warn', `Мультивыстрел ограничен до 200 пуль за кадр (запрошено ${String(rawCount)})`);
          }
          const giantScale = giantActive
            ? computeGiantBulletScale(count)
            : { radiusMult: 1, damageBonus: 0, speedMult: 1 };
          const bulletRadius = baseRadius * giantScale.radiusMult;
          const bulletSpeed = weapon.bulletSpeed * giantScale.speedMult;
          const shotDamage =
            (p.bulletDamage + bonusDmg + giantScale.damageBonus * dmgRatio) *
            (hasBuff(state, 'tank') ? BUFF_TANK_DAMAGE_MULT : 1);
          const jammedActive = hasDebuff(state, 'jammed');
          const spreadStep =
            count === 1
              ? 0
              : weapon.spread > 0 && weapon.pellets > 1
                ? (weapon.spread * (1 + (count - weapon.pellets) * 0.12)) / (count - 1)
                : count === 2
                  ? 0.095
                  : count === 3
                    ? 0.11
                    : 0.1;

          for (let s = 0; s < count; s++) {
            const baseJitter = weapon.pellets === 1 && weapon.spread > 0 ? (rng() - 0.5) * weapon.spread : 0;
            const jammedJitter = jammedActive ? (rng() - 0.5) * DEBUFF_JAMMED_SPREAD_BONUS : 0;
            const offset = (s - (count - 1) / 2) * spreadStep + baseJitter + jammedJitter;
            const shotAngle = p.aimAngle + offset;
            const scos = Math.cos(shotAngle);
            const ssin = Math.sin(shotAngle);
            const muzzlePush = giantActive ? barrelLen + 3 : barrelLen;
            const mx = p.x + scos * muzzlePush;
            const my = p.y + ssin * muzzlePush;
            const rangeCap =
              state.mode === 'attack'
                ? Math.min(ENEMY_BASE_PLAYER_BULLET_RANGE, weapon.maxRange ?? Infinity)
                : weapon.maxRange;
            const attackMaxDist =
              rangeCap !== undefined ? Math.max(80, rangeCap - muzzlePush) : undefined;
            const isFlame = Boolean(weapon.isFlame);
            spawnBullet(
              state,
              false,
              mx,
              my,
              scos * bulletSpeed,
              ssin * bulletSpeed,
              bulletRadius,
              shotDamage,
              PLAYER_CONFIG.bulletLife,
              p.pierce,
              giantActive,
              explosiveActive,
              fireActive || isFlame,
              false,
              attackMaxDist,
              undefined,
              weapon.knockback,
              weapon.splashRadius,
              weapon.splashMult,
              isFlame,
              weapon.id
            );
          }

          const cos = Math.cos(p.aimAngle);
          const sin = Math.sin(p.aimAngle);
          const mx = p.x + cos * barrelLen;
          const my = p.y + sin * barrelLen;

          if (Number.isFinite(p.ammo)) {
            p.ammo -= 1;
          }
          let fireMult = 1;
          if (hasDebuff(state, 'slowFire')) fireMult *= 1.67;
          if (hasBuff(state, 'rapidFire')) fireMult *= BUFF_RAPID_FIRE_MULT;
          p.fireCooldown = Math.max(0, p.fireInterval * fireMult);
          p.recoilOffset = giantActive ? weapon.recoilKick * 1.45 : weapon.recoilKick;
          p.muzzleFlashTimer = giantActive ? 0.08 : 0.055;
          p.scaleX = giantActive ? 0.86 : 0.92;
          p.scaleY = giantActive ? 1.14 : 1.09;
          state.shakeTrauma = Math.min(
            1,
            state.shakeTrauma + (giantActive ? 0.2 : weapon.recoilKick >= 10 ? 0.17 : weapon.isFlame ? 0.04 : 0.11)
          );

          if (p.ammo === 0) {
            p.autoReloadDelay = PLAYER_CONFIG.autoReloadDelay;
          }

          // Eject subtle brass shell casing perpendicular to barrel (skip for flamethrower)
          if (!weapon.isFlame) {
            const ejectAngle = p.aimAngle + Math.PI / 2 + (rng() - 0.5) * 0.45;
            const ejectSpd = 95 + rng() * 55;
            emitParticle(state, {
              kind: 'shell',
              x: p.x + cos * 6,
              y: p.y + sin * 6,
              vx: Math.cos(ejectAngle) * ejectSpd,
              vy: Math.sin(ejectAngle) * ejectSpd - 30,
              size: 5,
              angle: rng() * Math.PI,
              spin: (rng() - 0.5) * 20,
              color: PALETTE.shell,
              maxLife: 0.42,
              gravity: 340,
            });
          }

          // Small muzzle sparks
          for (let i = 0; i < 3; i++) {
            const sa = p.aimAngle + (rng() - 0.5) * (weapon.isFlame ? 0.95 : 0.65);
            const ssp = weapon.isFlame ? 110 + rng() * 160 : 120 + rng() * 140;
            emitParticle(state, {
              kind: weapon.isFlame ? 'circle' : 'spark',
              x: mx,
              y: my,
              vx: Math.cos(sa) * ssp,
              vy: Math.sin(sa) * ssp,
              size: weapon.isFlame ? 4.5 : 3.5,
              color: weapon.isFlame ? (i % 2 === 0 ? '#F97316' : '#FACC15') : PALETTE.bulletCore,
              maxLife: weapon.isFlame ? 0.2 : 0.14,
            });
          }

          pushSound(state, { type: 'shoot' });
        } else if (input.shootJustPressed && p.ammo <= 0 && !p.reloading) {
          pushSound(state, { type: 'empty' });
          startReload(state);
        }
      }
    }
  }

  // Wave spawner (scaled by difficulty); in attack mode enemies spawn exclusively from the enemy base every 5s
  const diffCfg = activeDiffCfg;
  if (state.mode !== 'attack') {
    const waveCfg = getWaveConfig(
      state.kills,
      diffCfg.bombsEnabled !== false,
      state.difficulty === 'impossible'
    );
    state.maxTokens = waveCfg.maxTokens;
    const aliveCount = state.enemies.reduce((acc, e) => acc + (e.dying ? 0 : 1), 0);
    const maxEnemies =
      state.difficulty === 'impossible' || (state.difficulty === 'custom' && diffCfg.spawnIntervalMult <= 0.55)
        ? waveCfg.maxEnemies + 8
        : waveCfg.maxEnemies;
    const minSpawn =
      ovActive && state.adminOverrides?.spawnInterval !== undefined
        ? 0
        : state.difficulty === 'impossible' || state.difficulty === 'custom'
          ? 0.24
          : 0.38;
    const canJugg = state.difficulty === 'impossible' && waveCfg.wave >= 3;
    if (canJugg) {
      state.juggernautSpawnTimer = Math.max(0, state.juggernautSpawnTimer - dt);
    }
    state.spawnTimer -= dt;
    if (state.spawnTimer <= 0 && aliveCount < maxEnemies) {
      if (canJugg && state.juggernautSpawnTimer <= 0) {
        spawnEnemy(state, 'juggernaut', rng);
        state.juggernautSpawnTimer = JUGGERNAUT_SPAWN_INTERVAL;
      } else {
        spawnEnemy(state, undefined, rng);
      }
      const nextInterval =
        ovActive && state.adminOverrides?.spawnInterval !== undefined
          ? state.adminOverrides.spawnInterval
          : waveCfg.spawnInterval * diffCfg.spawnIntervalMult;
      state.spawnTimer = Math.max(minSpawn, nextInterval);
      if (ovActive && nextInterval <= 0.05 && aliveCount >= maxEnemies - 1) {
        logGame(state, 'warn', `Интервал спавна=${nextInterval}с — достигнут лимит врагов (${maxEnemies})`);
      }
    }
  }

  // Arena trap spawner
  const maxTrapsLimit = Number.isFinite(diffCfg.maxTraps) ? Math.min(diffCfg.maxTraps, 40) : 40;
  if (maxTrapsLimit > 0) {
    state.trapSpawnTimer -= dt;
    if (state.trapSpawnTimer <= 0 && state.traps.length < maxTrapsLimit) {
      spawnTrap(state, undefined, rng);
      state.trapSpawnTimer = Math.max(0.05, diffCfg.trapSpawnInterval);
    }
  }

  // Arena buff spawner
  if (diffCfg.buffsEnabled !== false) {
    const buffInterval =
      ovActive && state.adminOverrides?.buffSpawnInterval !== undefined
        ? Math.max(0.05, state.adminOverrides.buffSpawnInterval)
        : BUFF_SPAWN_INTERVAL;
    const maxBuffs =
      ovActive && state.adminOverrides?.buffSpawnInterval !== undefined ? 30 : BUFF_MAX_ACTIVE;
    state.buffSpawnTimer -= dt;
    if (state.buffSpawnTimer <= 0 && state.buffPickups.length < maxBuffs) {
      spawnBuffPickup(state, undefined, rng);
      state.buffSpawnTimer = buffInterval;
    }
  }

  // Update bullets & check collisions
  const bounds = getArenaBounds(state.width, state.height);
  for (let i = 0; i < state.bullets.length; i++) {
    const b = state.bullets[i];
    if (!b.active) continue;
    b.life -= dt;
    const dx = b.vx * dt;
    const dy = b.vy * dt;
    b.x += dx;
    b.y += dy;
    if (b.maxDist !== undefined) {
      b.traveled = (b.traveled ?? 0) + Math.hypot(dx, dy);
    }

    if (
      b.life <= 0 ||
      (b.maxDist !== undefined && (b.traveled ?? 0) >= b.maxDist) ||
      b.x < bounds.left ||
      b.x > bounds.right ||
      b.y < bounds.top ||
      b.y > bounds.bottom
    ) {
      b.active = false;
      emitBurst(state, b.x, b.y, b.fromEnemy ? PALETTE.enemyBullet : PALETTE.inkSoft, 3, 40, 120, 2.5, 4, rng, 'square');
      continue;
    }

    if (b.fromEnemy) {
      if (state.house && circleRectIntersect(b.x, b.y, b.radius, state.house.x, state.house.y, state.house.width * 0.5, state.house.height * 0.5)) {
        b.active = false;
        damageHouse(state, b.damage, b.x, b.y, rng, b.ownerId);
        continue;
      }
      if (playerAlive) {
        const dist = Math.hypot(b.x - p.x, b.y - p.y);
        if (dist <= b.radius + p.radius - 2) {
          b.active = false;
          damagePlayer(state, b.damage, b.x, b.y, rng);
        }
      }
      continue;
    }

    // Player bullet vs alive enemy red bases in attack mode
    let hitEnemyBase = false;
    for (const eb of state.enemyBases) {
      if (
        eb.hp > 0 &&
        circleRectIntersect(
          b.x,
          b.y,
          b.radius,
          eb.x,
          eb.y,
          eb.width * 0.5,
          eb.height * 0.5
        )
      ) {
        if (!b.fromTurret) {
          state.shotsHit += 1;
        }
        const isBaseCrit = !b.fromTurret && rng() < state.player.critChance;
        const baseHitDmg = isBaseCrit ? b.damage * CRIT_DAMAGE_MULT : b.damage;
        if (isBaseCrit) {
          emitText(state, b.x, b.y - 22, 'КРИТ!', '#F59E0B', 1.05);
          emitBurst(state, b.x, b.y, '#FACC15', 5, 60, 170, 2.5, 5, rng, 'spark');
        }
        damageEnemyBase(state, eb, baseHitDmg, b.x, b.y, rng);
        if (state.phase !== 'playing') return;
        b.active = false;
        hitEnemyBase = true;
        break;
      }
    }
    if (hitEnemyBase) continue;

    // Player bullet vs enemy cubes (supports pierce!)
    for (let j = 0; j < state.enemies.length; j++) {
      const e = state.enemies[j];
      if (e.dying || b.hitIds.includes(e.id)) continue;
      const half = e.size * 0.5;
      if (circleRectIntersect(b.x, b.y, b.radius, e.x, e.y, half, half)) {
        b.hitIds.push(e.id);
        if (!b.fromTurret) {
          state.shotsHit += 1;
        }
        const isCrit = !b.fromTurret && rng() < state.player.critChance;
        const hitDamage = isCrit ? b.damage * CRIT_DAMAGE_MULT : b.damage;
        e.hp -= hitDamage;
        e.hitFlashTimer = 0.085;
        e.scale = isCrit ? 1.28 : 1.18;
        if (isCrit) {
          emitText(
            state,
            e.x,
            e.y - half - 10,
            `КРИТ −${formatWeaponStatNumber(hitDamage)}`,
            '#F59E0B',
            1.02
          );
          emitBurst(state, b.x, b.y, '#FACC15', 6, 70, 200, 2.5, 5.5, rng, 'spark');
        }

        if (b.fire) {
          if (e.burnTimer <= 0) {
            e.burnTickTimer = BURN_TICK_INTERVAL;
          }
          e.burnTimer = ENEMY_BURN_DURATION;
          if (b.flame || b.sourceWeapon === 'flamethrower') {
            e.burnFromFlame = true;
          }
          emitBurst(state, b.x, b.y, '#EF4444', 4, 40, 120, 2.5, 5, rng, 'circle');
        }

        const bMag = Math.hypot(b.vx, b.vy) || 1;
        const baseKb = b.knockback ?? 135;
        const hitKb =
          e.kind === 'juggernaut'
            ? baseKb * 0.24
            : e.kind === 'heavy'
              ? baseKb * 0.5
              : baseKb;
        e.vx += (b.vx / bMag) * hitKb;
        e.vy += (b.vy / bMag) * hitKb;

        emitBurst(state, b.x, b.y, ENEMY_SPECS[e.kind].color, 4, 60, 160, 3, 6, rng, 'square');

        if (!b.explosive && b.splashRadius && b.splashRadius > 0) {
          const sr = b.splashRadius;
          const sDmg = hitDamage * (b.splashMult ?? 0.45);
          emitParticle(state, {
            kind: 'ring',
            x: e.x,
            y: e.y,
            size: sr,
            color: '#EA580C',
            maxLife: 0.22,
            strokeOnly: true,
          });
          emitBurst(state, e.x, e.y, '#F97316', 5, 50, 140, 2.5, 4.5, rng, 'circle');
          for (let k = 0; k < state.enemies.length; k++) {
            const o = state.enemies[k];
            if (o.dying || o.id === e.id) continue;
            const oHalf = o.size * 0.5;
            if (circleRectIntersect(e.x, e.y, sr, o.x, o.y, oHalf, oHalf)) {
              o.hp -= sDmg;
              o.hitFlashTimer = 0.08;
              o.scale = 1.1;
              const odx = o.x - e.x;
              const ody = o.y - e.y;
              const od = Math.hypot(odx, ody) || 1;
              o.vx += (odx / od) * (o.kind === 'juggernaut' ? 18 : 75);
              o.vy += (ody / od) * (o.kind === 'juggernaut' ? 18 : 75);
              emitText(state, o.x, o.y - oHalf - 4, `−${formatWeaponStatNumber(sDmg)}`, '#EA580C', 0.78);
              if (o.hp <= 0) {
                if (o.kind === 'bomb' && (b.flame || b.sourceWeapon === 'flamethrower' || b.sourceWeapon === 'grenade')) {
                  detonateBomb(state, o, rng, true);
                } else {
                  killEnemy(state, o, odx, ody, rng);
                }
              }
            }
          }
        }

        if (b.explosive) {
          emitParticle(state, {
            kind: 'ring',
            x: e.x,
            y: e.y,
            size: EXPLOSIVE_SHOT_BLAST_RADIUS,
            color: '#EA580C',
            maxLife: 0.28,
            strokeOnly: true,
          });
          emitBurst(state, e.x, e.y, '#F97316', 10, 80, 220, 3.5, 6.5, rng, 'circle');
          emitBurst(state, e.x, e.y, '#FACC15', 6, 60, 180, 2.5, 5, rng, 'spark');
          state.shakeTrauma = Math.min(1, state.shakeTrauma + 0.16);
          for (let k = 0; k < state.enemies.length; k++) {
            const o = state.enemies[k];
            if (o.dying || o.id === e.id) continue;
            const oHalf = o.size * 0.5;
            if (circleRectIntersect(e.x, e.y, EXPLOSIVE_SHOT_BLAST_RADIUS, o.x, o.y, oHalf, oHalf)) {
              o.hp -= hitDamage;
              o.hitFlashTimer = 0.085;
              o.scale = 1.14;
              const odx = o.x - e.x;
              const ody = o.y - e.y;
              const od = Math.hypot(odx, ody) || 1;
              o.vx += (odx / od) * (o.kind === 'juggernaut' ? 24 : 95);
              o.vy += (ody / od) * (o.kind === 'juggernaut' ? 24 : 95);
              emitText(state, o.x, o.y - oHalf - 4, `−${formatWeaponStatNumber(hitDamage)}`, '#EA580C', 0.85);
              if (o.hp <= 0) {
                if (o.kind === 'bomb' && (b.flame || b.sourceWeapon === 'flamethrower' || b.sourceWeapon === 'grenade')) {
                  detonateBomb(state, o, rng, true);
                } else {
                  killEnemy(state, o, odx, ody, rng);
                }
              }
            }
          }
        }

        if (!e.dying) {
          const isGuaranteedBombWeapon =
            Boolean(b.flame || b.sourceWeapon === 'flamethrower' || b.sourceWeapon === 'grenade');
          const bombShotChance = diffCfg.bombShotExplodeChance ?? DEFAULT_BOMB_SHOT_EXPLODE_CHANCE;
          if (
            e.kind === 'bomb' &&
            ((e.hp <= 0 && isGuaranteedBombWeapon) || (bombShotChance > 0 && rng() < bombShotChance))
          ) {
            detonateBomb(state, e, rng, true);
          } else if (e.hp <= 0) {
            killEnemy(state, e, b.vx, b.vy, rng);
          } else if (b.explosive) {
            pushSound(state, { type: 'bombExplode', intensity: 0.4 });
          } else {
            pushSound(state, { type: 'hit' });
          }
        }

        if (b.pierceLeft > 0) {
          b.pierceLeft -= 1;
        } else {
          b.active = false;
          break;
        }
      }
    }
  }

  // Update enemies with distinct AI policies
  for (let i = state.enemies.length - 1; i >= 0; i--) {
    const e = state.enemies[i];
    e.hitFlashTimer = Math.max(0, e.hitFlashTimer - dt);

    if (e.dying) {
      e.deathTimer -= dt;
      e.x += e.vx * dt;
      e.y += e.vy * dt;
      e.vx *= Math.pow(0.86, dt * 60);
      e.vy *= Math.pow(0.86, dt * 60);
      e.angle += 9 * dt;
      e.scale = Math.max(0, e.deathTimer / 0.24);
      if (e.deathTimer <= 0) {
        state.enemies.splice(i, 1);
      }
      continue;
    }

    e.scale = damp(e.scale, 1, 14, dt);
    e.attackCooldown = Math.max(0, e.attackCooldown - dt);
    e.houseHitCooldown = Math.max(0, (e.houseHitCooldown ?? 0) - dt);

    // Enemy burn DoT from fireShots buff (1 dmg every 0.5s for 3s)
    if (e.burnTimer > 0) {
      e.burnTickTimer -= dt;
      while (e.burnTickTimer <= 1e-6 && e.burnTimer > 0 && !e.dying) {
        e.burnTickTimer += BURN_TICK_INTERVAL;
        e.hp -= BURN_TICK_DAMAGE;
        e.hitFlashTimer = Math.max(e.hitFlashTimer, 0.05);
        emitBurst(state, e.x, e.y - 4, '#F97316', 3, 25, 65, 2.5, 4.5, rng, 'circle');
        emitText(state, e.x + (rng() - 0.5) * 12, e.y - e.size * 0.5 - 6, `−${BURN_TICK_DAMAGE}`, '#EF4444', 0.78);
        if (e.hp <= 0) {
          if (e.kind === 'bomb' && e.burnFromFlame) {
            detonateBomb(state, e, rng, true);
          } else {
            killEnemy(state, e, 0, -1, rng);
          }
          break;
        }
      }
      e.burnTimer = Math.max(0, e.burnTimer - dt);
      if (e.burnTimer <= 1e-6) {
        e.burnTimer = 0;
        e.burnFromFlame = false;
      }
      if (e.dying) continue;
    }

    // In defense mode, enemies relentlessly target the central house (unless player steps right in close range for ranged/turrets)
    const distToPlayer = playerAlive ? Math.hypot(p.x - e.x, p.y - e.y) : Infinity;
    const useHouseTarget = Boolean(
      state.house &&
        (e.kind === 'chaser' ||
          e.kind === 'bomb' ||
          e.kind === 'heavy' ||
          e.kind === 'juggernaut' ||
          e.kind === 'matryoshka' ||
          e.kind === 'matryoshkaMini' ||
          !playerAlive ||
          distToPlayer > 135)
    );
    const targetX = useHouseTarget && state.house ? state.house.x : p.x;
    const targetY = useHouseTarget && state.house ? state.house.y : p.y;
    const dx = targetX - e.x;
    const dy = targetY - e.y;
    const dist = Math.hypot(dx, dy) || 1;
    const toPlayerAngle = Math.atan2(dy, dx);
    const enemySlowMult = hasBuff(state, 'slowEnemies') ? BUFF_SLOW_ENEMIES_MULT : 1;
    const effSpeed = e.speed * enemySlowMult;

    if (
      e.kind === 'chaser' ||
      e.kind === 'bomb' ||
      e.kind === 'matryoshka' ||
      e.kind === 'matryoshkaMini'
    ) {
      const targetVx = (dx / dist) * effSpeed;
      const targetVy = (dy / dist) * effSpeed;
      const accel = e.kind === 'bomb' ? 5 : e.kind === 'matryoshkaMini' ? 8 : 6;
      e.vx = damp(e.vx, targetVx, accel, dt);
      e.vy = damp(e.vy, targetVy, accel, dt);
      const spinMult = e.kind === 'bomb' ? 0.65 : e.kind === 'matryoshkaMini' ? 2.4 : 1;
      e.angle += e.spin * spinMult * enemySlowMult * dt;
    } else if (e.kind === 'heavy' || e.kind === 'juggernaut') {
      const targetVx = (dx / dist) * effSpeed;
      const targetVy = (dy / dist) * effSpeed;
      const accel = e.kind === 'juggernaut' ? 3 : 4;
      e.vx = damp(e.vx, targetVx, accel, dt);
      e.vy = damp(e.vy, targetVy, accel, dt);
      e.angle = damp(e.angle, toPlayerAngle, e.kind === 'juggernaut' ? 2.2 : 3.5, dt);
    } else if (e.kind === 'dasher') {
      if (e.state === 'chase') {
        // Flank at an angled vector until ready to telegraph a dash
        const flank = dist < 240 ? 0.55 : 0.25;
        const moveAng = toPlayerAngle + flank * (e.id % 2 === 0 ? 1 : -1);
        e.vx = damp(e.vx, Math.cos(moveAng) * effSpeed, 6, dt);
        e.vy = damp(e.vy, Math.sin(moveAng) * effSpeed, 6, dt);
        e.angle = toPlayerAngle + Math.PI / 4;

        if (e.attackCooldown <= 0 && dist < 390 && dist > 90 && state.activeTokens < state.maxTokens) {
          e.state = 'windup';
          e.stateTimer = 0.55;
          e.targetAngle = toPlayerAngle;
          e.hasToken = true;
          state.activeTokens += 1;
          pushSound(state, { type: 'telegraph' });
        }
      } else if (e.state === 'windup') {
        e.vx = damp(e.vx, 0, 12, dt);
        e.vy = damp(e.vy, 0, 12, dt);
        e.stateTimer -= dt;
        e.angle = e.targetAngle + Math.PI / 4;
        if (e.stateTimer <= 0) {
          e.state = 'dash';
          e.stateTimer = 0.28;
          e.vx = Math.cos(e.targetAngle) * 440 * enemySlowMult;
          e.vy = Math.sin(e.targetAngle) * 440 * enemySlowMult;
        }
      } else if (e.state === 'dash') {
        e.stateTimer -= dt;
        if (e.stateTimer <= 0) {
          e.state = 'recover';
          e.stateTimer = 0.35;
          if (e.hasToken) {
            e.hasToken = false;
            state.activeTokens = Math.max(0, state.activeTokens - 1);
          }
        }
      } else {
        e.vx = damp(e.vx, 0, 8, dt);
        e.vy = damp(e.vy, 0, 8, dt);
        e.stateTimer -= dt;
        if (e.stateTimer <= 0) {
          e.state = 'chase';
          e.attackCooldown = 2.0 + rng() * 0.9;
        }
      }
    } else if (e.kind === 'ranged') {
      const preferred = 270;
      let moveVx = 0;
      let moveVy = 0;
      if (dist > preferred + 50) {
        moveVx = (dx / dist) * effSpeed;
        moveVy = (dy / dist) * effSpeed;
      } else if (dist < preferred - 55) {
        moveVx = (-dx / dist) * effSpeed * 0.85;
        moveVy = (-dy / dist) * effSpeed * 0.85;
      } else {
        const strafeAng = toPlayerAngle + (e.id % 2 === 0 ? Math.PI / 2 : -Math.PI / 2);
        moveVx = Math.cos(strafeAng) * effSpeed * 0.65;
        moveVy = Math.sin(strafeAng) * effSpeed * 0.65;
      }

      if (e.state === 'chase') {
        e.vx = damp(e.vx, moveVx, 5, dt);
        e.vy = damp(e.vy, moveVy, 5, dt);
        e.angle = toPlayerAngle;
        if (e.attackCooldown <= 0 && dist < 560 && state.activeTokens < state.maxTokens) {
          e.state = 'windup';
          e.stateTimer = 0.6;
          e.targetAngle = toPlayerAngle;
          e.hasToken = true;
          state.activeTokens += 1;
          pushSound(state, { type: 'telegraph' });
        }
      } else if (e.state === 'windup') {
        e.vx = damp(e.vx, 0, 10, dt);
        e.vy = damp(e.vy, 0, 10, dt);
        e.targetAngle = toPlayerAngle;
        e.angle = toPlayerAngle;
        e.stateTimer -= dt;
        if (e.stateTimer <= 0) {
          const bSpeed = 290;
          spawnBullet(
            state,
            true,
            e.x + Math.cos(e.targetAngle) * (e.size * 0.5 + 6),
            e.y + Math.sin(e.targetAngle) * (e.size * 0.5 + 6),
            Math.cos(e.targetAngle) * bSpeed,
            Math.sin(e.targetAngle) * bSpeed,
            6,
            Math.max(6, Math.round(12 * activeDiffCfg.enemyDamageMult)),
            2.6,
            0,
            false,
            false,
            false,
            false,
            undefined,
            e.id
          );
          pushSound(state, { type: 'enemyShoot' });
          e.state = 'recover';
          e.stateTimer = 0.25;
          if (e.hasToken) {
            e.hasToken = false;
            state.activeTokens = Math.max(0, state.activeTokens - 1);
          }
        }
      } else {
        e.vx = damp(e.vx, moveVx * 0.4, 5, dt);
        e.vy = damp(e.vy, moveVy * 0.4, 5, dt);
        e.stateTimer -= dt;
        if (e.stateTimer <= 0) {
          e.state = 'chase';
          e.attackCooldown = 2.4 + rng() * 0.9;
        }
      }
    } else if (e.kind === 'turret') {
      // Stops completely in place during windup/firing/recover; fires enemy-only bolts that ignore allies
      if (e.state === 'chase') {
        let moveVx = 0;
        let moveVy = 0;
        if (dist > 340) {
          moveVx = (dx / dist) * effSpeed;
          moveVy = (dy / dist) * effSpeed;
        } else if (dist < 140) {
          moveVx = (-dx / dist) * effSpeed * 0.65;
          moveVy = (-dy / dist) * effSpeed * 0.65;
        }
        e.vx = damp(e.vx, moveVx, 6, dt);
        e.vy = damp(e.vy, moveVy, 6, dt);
        e.angle = toPlayerAngle;

        if (e.attackCooldown <= 0 && dist < 580 && state.activeTokens < state.maxTokens) {
          e.state = 'windup';
          e.stateTimer = 0.65;
          e.vx = 0;
          e.vy = 0;
          e.targetAngle = toPlayerAngle;
          e.hasToken = true;
          state.activeTokens += 1;
          pushSound(state, { type: 'telegraph' });
        }
      } else if (e.state === 'windup') {
        e.vx = 0;
        e.vy = 0;
        e.targetAngle = toPlayerAngle;
        e.angle = toPlayerAngle;
        e.stateTimer -= dt;
        if (e.stateTimer <= 0) {
          const bSpeed = TURRET_BULLET_SPEED;
          const bDmg = Math.max(8, Math.round(16 * activeDiffCfg.enemyDamageMult));
          spawnBullet(
            state,
            true,
            e.x + Math.cos(e.targetAngle) * (e.size * 0.5 + 10),
            e.y + Math.sin(e.targetAngle) * (e.size * 0.5 + 10),
            Math.cos(e.targetAngle) * bSpeed,
            Math.sin(e.targetAngle) * bSpeed,
            9.5,
            bDmg,
            2.6,
            0,
            false,
            false,
            false,
            false,
            undefined,
            e.id
          );
          pushSound(state, { type: 'enemyShoot' });
          e.state = 'recover';
          e.stateTimer = 0.5;
          if (e.hasToken) {
            e.hasToken = false;
            state.activeTokens = Math.max(0, state.activeTokens - 1);
          }
        }
      } else {
        e.vx = 0;
        e.vy = 0;
        e.stateTimer -= dt;
        if (e.stateTimer <= 0) {
          e.state = 'chase';
          e.attackCooldown = 2.6 + rng() * 0.8;
        }
      }
    }

    // Soft separation between cubes so they stay readable
    for (let j = i - 1; j >= 0; j--) {
      const o = state.enemies[j];
      if (o.dying) continue;
      const sdx = e.x - o.x;
      const sdy = e.y - o.y;
      const sd = Math.hypot(sdx, sdy) || 0.1;
      const minSep = (e.size + o.size) * 0.58;
      if (sd < minSep) {
        const push = (minSep - sd) * 3.8 * dt;
        const nx = sdx / sd;
        const ny = sdy / sd;
        e.x += nx * push;
        e.y += ny * push;
        o.x -= nx * push;
        o.y -= ny * push;
      }
    }

    const clampedE = clampToArena(e.x + e.vx * dt, e.y + e.vy * dt, e.size * 0.5, state.width, state.height);
    e.x = clampedE.x;
    e.y = clampedE.y;

    // Enemy contact with central house in defense mode
    const half = e.size * 0.5;
    if (!e.dying && state.house) {
      const hHalfW = state.house.width * 0.5;
      const hHalfH = state.house.height * 0.5;
      if (circleRectIntersect(e.x, e.y, half + 1, state.house.x, state.house.y, hHalfW, hHalfH)) {
        if (e.kind === 'bomb') {
          detonateBomb(state, e, rng, false);
          continue;
        }
        if ((e.houseHitCooldown ?? 0) <= 0) {
          e.houseHitCooldown = HOUSE_HIT_COOLDOWN;
          damageHouse(state, e.damage, e.x, e.y, rng, e.id);
        }
        const pushedH = pushCircleOutOfRect(e.x, e.y, half, state.house.x, state.house.y, hHalfW, hHalfH);
        if (pushedH.pushed) {
          e.x = pushedH.x;
          e.y = pushedH.y;
          const vn = e.vx * pushedH.nx + e.vy * pushedH.ny;
          if (vn < 0) {
            e.vx -= vn * pushedH.nx;
            e.vy -= vn * pushedH.ny;
          }
        }
      }
    }

    // Player contact damage (checked before solid push-out so touching still deals damage / detonates bomb)
    const contactHit = playerDashing
      ? segmentCircleRectIntersect(prevPx, prevPy, p.x, p.y, p.radius + 1, e.x, e.y, half, half)
      : circleRectIntersect(p.x, p.y, p.radius + 1, e.x, e.y, half, half);
    if (playerAlive && contactHit) {
      if (playerDashing) {
        // 40% chance per enemy to deal normal-mode basic cube damage across the entire dash and full cube hitbox (max 3 cubes per dash)
        if (!e.dying && p.dashDamageHits < DASH_MAX_TARGETS && !p.dashHitIds.includes(e.id)) {
          p.dashHitIds.push(e.id);
          if (rng() < DASH_HIT_CHANCE) {
            p.dashDamageHits += 1;
            e.hp -= DASH_HIT_DAMAGE;
            e.hitFlashTimer = 0.1;
            e.scale = 1.22;
            const bdx = e.x - p.x;
            const bdy = e.y - p.y;
            const bd = Math.hypot(bdx, bdy);
            const nx = bd > 0.01 ? bdx / bd : p.dashDirX;
            const ny = bd > 0.01 ? bdy / bd : p.dashDirY;
            const bounceDist = e.kind === 'juggernaut' ? 8 : e.kind === 'heavy' ? 14 : 22;
            const bounced = clampToArena(
              e.x + nx * bounceDist,
              e.y + ny * bounceDist,
              e.size * 0.5,
              state.width,
              state.height
            );
            e.x = bounced.x;
            e.y = bounced.y;
            const kb = e.kind === 'juggernaut' ? 80 : e.kind === 'heavy' ? 150 : DASH_KNOCKBACK;
            e.vx += nx * kb;
            e.vy += ny * kb;
            emitBurst(state, e.x, e.y, PALETTE.playerLight, 7, 70, 200, 3, 6, rng, 'spark');
            emitText(state, e.x, e.y - half - 6, `−${DASH_HIT_DAMAGE}`, PALETTE.player, 1.05);
            state.shakeTrauma = Math.min(1, state.shakeTrauma + 0.18);
            if (e.hp <= 0) {
              killEnemy(state, e, nx * kb, ny * kb, rng, true);
              continue;
            } else {
              pushSound(state, { type: 'hit' });
              damagePlayer(state, Math.max(1, Math.round(e.damage * 0.5)), e.x, e.y, rng, true);
            }
          }
        }
      } else if (e.kind === 'bomb') {
        if (p.invulnTimer <= 0) {
          detonateBomb(state, e, rng);
          continue;
        }
      } else {
        damagePlayer(state, e.damage, e.x, e.y, rng);
      }
    }

    // Solid push-out so enemies can never sit inside the player (keeping them always shootable)
    if (playerAlive && !e.dying && !playerDashing) {
      const pdx = e.x - p.x;
      const pdy = e.y - p.y;
      const pd = Math.hypot(pdx, pdy);
      const minDist = p.radius + e.size * 0.52;
      if (pd < minDist) {
        const nx = pd > 0.01 ? pdx / pd : Math.cos(e.id);
        const ny = pd > 0.01 ? pdy / pd : Math.sin(e.id);
        const pushedE = clampToArena(p.x + nx * minDist, p.y + ny * minDist, e.size * 0.5, state.width, state.height);
        e.x = pushedE.x;
        e.y = pushedE.y;

        const remaining = Math.hypot(e.x - p.x, e.y - p.y);
        if (remaining < minDist) {
          const pushedP = clampToArena(e.x - nx * minDist, e.y - ny * minDist, p.radius, state.width, state.height);
          p.x = pushedP.x;
          p.y = pushedP.y;
        }

        const vn = e.vx * nx + e.vy * ny;
        if (vn < 0) {
          e.vx -= vn * nx;
          e.vy -= vn * ny;
        }
      }
    }
  }

  // Update pickups
  for (let i = state.pickups.length - 1; i >= 0; i--) {
    const pk = state.pickups[i];
    pk.life -= dt;
    pk.bobPhase += dt * 4;
    if (pk.life <= 0) {
      state.pickups.splice(i, 1);
      continue;
    }
    if (playerAlive && Math.hypot(p.x - pk.x, p.y - pk.y) <= p.radius + 16) {
      const before = p.hp;
      p.hp = Math.min(p.maxHp, p.hp + MEDKIT_HEAL);
      const healed = p.hp - before;
      if (healed > 0) {
        pushAchievementStat(state, 'medkitHeal', Math.round(healed));
      }
      emitBurst(state, pk.x, pk.y, PALETTE.medkitRing, 8, 60, 150, 4, 7, rng, 'circle');
      emitText(state, pk.x, pk.y - 14, healed > 0 ? `+${healed} HP` : '+HP', PALETTE.medkitRing, 1.05);
      pushSound(state, { type: 'medkit' });
      state.pickups.splice(i, 1);
    }
  }
  // Update floor traps & check player trigger (dash safely skips over traps!)
  for (let i = state.traps.length - 1; i >= 0; i--) {
    const tr = state.traps[i];
    tr.pulsePhase += dt * 4.2;
    if (tr.armTimer > 0) {
      tr.armTimer = Math.max(0, tr.armTimer - dt);
      continue;
    }
    tr.life -= dt;
    if (tr.life <= 0) {
      state.traps.splice(i, 1);
      continue;
    }
    if (playerAlive && p.dashTimer <= 0 && Math.hypot(p.x - tr.x, p.y - tr.y) <= p.radius + tr.radius - 8) {
      const tSpec = TRAP_SPECS[tr.kind];
      applyDebuff(state, tr.kind);
      pushAchievementStat(state, 'debuffsCollected', 1);
      state.shakeTrauma = Math.min(1, state.shakeTrauma + 0.32);
      emitBurst(state, tr.x, tr.y, tSpec.color, 12, 70, 210, 4, 8, rng, 'square');
      emitParticle(state, {
        kind: 'ring',
        x: tr.x,
        y: tr.y,
        size: tr.radius * 0.65,
        color: tSpec.color,
        maxLife: 0.4,
        strokeOnly: true,
      });
      emitText(state, p.x, p.y - p.radius - 14, tSpec.popup, tSpec.color, 1.08);
      pushSound(state, { type: 'trapHit' });
      logGame(state, 'info', `Ловушка (дебафф): ${tSpec.label}`);
      state.traps.splice(i, 1);
    }
  }
  // Update buff pickups (can be grabbed even while dashing!)
  for (let i = state.buffPickups.length - 1; i >= 0; i--) {
    const bp = state.buffPickups[i];
    bp.pulsePhase += dt * 4.5;
    bp.life -= dt;
    if (bp.life <= 0) {
      state.buffPickups.splice(i, 1);
      continue;
    }
    if (playerAlive && Math.hypot(p.x - bp.x, p.y - bp.y) <= p.radius + bp.radius - 4) {
      const bSpec = BUFF_SPECS[bp.kind];
      applyBuff(state, bp.kind);
      pushAchievementStat(state, 'buffsCollected', 1);
      emitBurst(state, bp.x, bp.y, bSpec.color, 12, 70, 200, 4, 8, rng, 'circle');
      emitParticle(state, {
        kind: 'ring',
        x: bp.x,
        y: bp.y,
        size: bp.radius * 0.7,
        color: bSpec.color,
        maxLife: 0.42,
        strokeOnly: true,
      });
      emitText(state, p.x, p.y - p.radius - 16, bSpec.popup, bSpec.color, 1.12);
      pushSound(state, { type: 'buffPick' });
      logGame(state, 'info', `Подобран бафф: ${bSpec.label}`);
      state.buffPickups.splice(i, 1);
    }
  }
}

export function getHudSnapshot(state: GameState): HudSnapshot {
  const p = state.player;
  const activeWeapon = getWeaponSpec(state.weaponId);
  const bonusDmg = hasBuff(state, 'bonusDamage') ? BUFF_BONUS_DAMAGE * activeWeapon.damage : 0;
  const enemyBaseHp = state.enemyBases.reduce((sum, b) => sum + Math.round(b.hp), 0);
  const enemyBaseMaxHp = state.enemyBases.reduce((sum, b) => sum + b.maxHp, 0);
  const enemyBasesAlive = state.enemyBases.filter((b) => b.hp > 0).length;
  return {
    phase: state.phase,
    mode: state.mode,
    weaponId: state.weaponId,
    houseHp: state.house ? Math.round(state.house.hp) : 0,
    houseMaxHp: state.house ? state.house.maxHp : 0,
    enemyBaseHp,
    enemyBaseMaxHp,
    enemyBasesAlive,
    respawnTimer: state.respawnTimer,
    difficulty: state.difficulty,
    score: state.score,
    bestScore: state.bestScore,
    kills: state.kills,
    wave: state.wave,
    combo: state.combo,
    hp: Math.round(p.hp),
    maxHp: p.maxHp,
    ghostHp: Math.round(p.ghostHp),
    ammo: p.ammo,
    maxAmmo: p.maxAmmo,
    reloading: p.reloading,
    reloadProgress: p.reloading
      ? p.reloadDuration > 0 && Number.isFinite(p.reloadDuration)
        ? clamp(1 - p.reloadTimer / p.reloadDuration, 0, 1)
        : p.reloadDuration === 0
          ? 1
          : 0
      : 0,
    dashReady: p.dashCooldown <= 0,
    dashProgress: clamp(1 - p.dashCooldown / PLAYER_CONFIG.dashCooldown, 0, 1),
    waveBannerVisible: state.waveBannerTimer > 0 && state.phase === 'playing',
    bulletDamage: Number(
      ((p.bulletDamage + bonusDmg) * (hasBuff(state, 'tank') ? BUFF_TANK_DAMAGE_MULT : 1)).toFixed(2)
    ),
    multishot: p.multishot,
    pierce: p.pierce,
    critChance: p.critChance,
    debuffs: state.debuffs.map((d) => ({ ...d })),
    buffs: state.buffs.map((b) => ({ ...b })),
    upgradeChoices: state.upgradeChoices,
    endSnapshot: state.endSnapshot,
    adminTainted: state.adminTainted,
  };
}

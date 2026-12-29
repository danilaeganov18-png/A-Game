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
  DASH_HIT_CHANCE,
  DASH_HIT_DAMAGE,
  DASH_KNOCKBACK,
  DASH_MAX_TARGETS,
  DEBUFF_JAMMED_RELOAD_MULT,
  DEBUFF_JAMMED_SPREAD_BONUS,
  DEBUFF_SLIPPERY_ACCEL_MULT,
  DEBUFF_SLIPPERY_FRICTION_MULT,
  DEFAULT_BOMB_SHOT_EXPLODE_CHANCE,
  DIFFICULTY_SPECS,
  ENEMY_BASE_HEIGHT,
  ENEMY_BASE_HP_BY_DIFFICULTY,
  ENEMY_BASE_PLAYER_BULLET_RANGE,
  ENEMY_BASE_TURRET_BULLET_RADIUS,
  ENEMY_BASE_TURRET_BULLET_SPEED,
  ENEMY_BASE_TURRET_DAMAGE,
  ENEMY_BASE_TURRET_RANGE,
  ENEMY_BASE_VICTORY_BONUS,
  ENEMY_BASE_WIDTH,
  ENEMY_BURN_DURATION,
  ENEMY_SPECS,
  EXPLOSIVE_SHOT_BLAST_RADIUS,
  HOUSE_HEAL_ON_DASH_KILL,
  HOUSE_HEAL_ON_KILL,
  HOUSE_HEIGHT,
  HOUSE_HIT_COOLDOWN,
  HOUSE_MAX_HP,
  HOUSE_TURRET_AIM_TOLERANCE,
  HOUSE_TURRET_DAMAGE_PENALTY,
  HOUSE_TURRET_DOUBLE_VISION_MISS_CHANCE,
  HOUSE_TURRET_FIRE_INTERVAL_MULT,
  HOUSE_TURRET_MIN_DAMAGE,
  HOUSE_TURRET_TURN_SPEED,
  HOUSE_WIDTH,
  JUGGERNAUT_SPAWN_INTERVAL,
  LIGHTNING_CHAIN_COUNT,
  LIGHTNING_CHAIN_DAMAGE,
  LIGHTNING_CHAIN_RANGE,
  MAX_HP_CAP,
  MEDKIT_HEAL,
  MEDKIT_LIFE,
  PALETTE,
  PLAYER_CONFIG,
  PLAYER_RESPAWN_TIME,
  TRAP_SPECS,
  TRAP_WEIGHTS,
  TURRET_BULLET_SPEED,
  UPGRADE_SPECS,
} from './constants';
import {
  calculateScoreAward,
  circleRectIntersect,
  clamp,
  computeCustomScoreMult,
  computeGiantBulletScale,
  computePhantomOffset,
  damp,
  getEnemyBasePosition,
  getEnemyBaseSpawnInterval,
  getWaveConfig,
  pickCubeKind,
  pushCircleOutOfRect,
  sanitizeCustomSettings,
  segmentCircleRectIntersect,
} from './logic';
import {
  COOP_ARENA_H,
  COOP_ARENA_W,
  COOP_MAX_PLAYERS,
  COOP_RESPAWN_TIME_SURVIVAL,
  type CoopBuffPickupSnap,
  type CoopBulletSnap,
  type CoopEnemyBaseSnap,
  type CoopEnemySnap,
  type CoopEvent,
  type CoopGameOverPayload,
  type CoopHouseSnap,
  type CoopInputPayload,
  type CoopPickupSnap,
  type CoopPlayerMeta,
  type CoopPlayerSnap,
  type CoopSnapshot,
  type CoopTrapSnap,
  type RoomDetail,
  type RoomStatus,
  type RoomSummary,
  sanitizeCoopInput,
  sanitizeDifficulty,
  sanitizeGameMode,
  sanitizeNickname,
  sanitizeRoomName,
} from './netTypes';
import { sanitizePlayerStyle } from './playerStyle';
import type {
  ActiveBuff,
  ActiveDebuff,
  BuffKind,
  CubeKind,
  CustomDifficultySettings,
  DifficultyConfig,
  DifficultyId,
  GameMode,
  PlayerStyle,
  TrapKind,
  UpgradeChoice,
  UpgradeId,
  UpgradeLevels,
  WeaponId,
} from './types';
import { DEFAULT_WEAPON_ID, getWeaponMagazineBonus, getWeaponSpec, isWeaponId } from './weapons';

const ALL_UPGRADES: UpgradeId[] = [
  'damage',
  'fireRate',
  'multishot',
  'magazine',
  'reload',
  'pierce',
  'vitality',
  'crit',
];

const BUFF_WEIGHTS: ReadonlyArray<readonly [BuffKind, number]> = [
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

function normalizeAngleDiff(target: number, current: number): number {
  let diff = target - current;
  while (diff > Math.PI) diff -= Math.PI * 2;
  while (diff < -Math.PI) diff += Math.PI * 2;
  return diff;
}

function getHouseHealAmount(difficulty: DifficultyId, fromDash: boolean): number {
  if (difficulty === 'easy' || difficulty === 'normal') return HOUSE_HEAL_ON_KILL;
  if (difficulty === 'hard' && fromDash) return HOUSE_HEAL_ON_DASH_KILL;
  return 0;
}

function fmtDmg(v: number): string {
  return Number.isInteger(v) ? String(v) : v.toFixed(1).replace(/\.0$/, '');
}

interface InternalPlayer {
  id: string;
  nick: string;
  style: PlayerStyle;
  weaponId: WeaponId;
  ready: boolean;
  input: CoopInputPayload;
  prevShoot: boolean;
  prevDash: boolean;
  prevReload: boolean;
  x: number;
  y: number;
  vx: number;
  vy: number;
  aim: number;
  hp: number;
  maxHp: number;
  ammo: number;
  maxAmmo: number;
  reloading: boolean;
  reloadTimer: number;
  reloadDur: number;
  autoReloadDelay: number;
  fireCd: number;
  recoil: number;
  muzzle: number;
  dashTimer: number;
  dashCd: number;
  dashDirX: number;
  dashDirY: number;
  dashHits: Set<number>;
  dashDmgHits: number;
  invuln: number;
  hitFlash: number;
  respawnTimer: number;
  bulletDmg: number;
  fireInterval: number;
  multi: number;
  pierce: number;
  crit: number;
  upgrades: UpgradeLevels;
  upgradeChoices: UpgradeChoice[];
  buffs: ActiveBuff[];
  debuffs: ActiveDebuff[];
  kills: number;
  score: number;
  dmgTaken: number;
}

interface InternalEnemy {
  id: number;
  kind: CubeKind;
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  angle: number;
  spin: number;
  hp: number;
  maxHp: number;
  speed: number;
  damage: number;
  points: number;
  hitFlash: number;
  burnTimer: number;
  burnTick: number;
  burnFlame: boolean;
  burnOwnerId: string;
  aiState: 'chase' | 'windup' | 'dash' | 'recover';
  stateTimer: number;
  targetAngle: number;
  atkCd: number;
  houseCd: number;
  hasToken: boolean;
}

interface InternalBullet {
  fromEnemy: boolean;
  fromTurret: boolean;
  ownerId: string;
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  dmg: number;
  life: number;
  pierce: number;
  hits: Set<number>;
  giant: boolean;
  fire: boolean;
  exp: boolean;
  flame: boolean;
  knockback: number;
  splashR: number;
  splashMult: number;
  sourceWeapon?: WeaponId;
  maxDist?: number;
  traveled: number;
}

interface InternalTrap {
  id: number;
  kind: TrapKind;
  x: number;
  y: number;
  r: number;
  arm: number;
  life: number;
}

interface InternalBuffPickup {
  id: number;
  kind: BuffKind;
  x: number;
  y: number;
  r: number;
  life: number;
}

interface InternalPickup {
  id: number;
  x: number;
  y: number;
  life: number;
}

interface InternalHouse {
  x: number;
  y: number;
  w: number;
  h: number;
  hp: number;
  maxHp: number;
  hit: number;
  ang: number;
  cd: number;
  recoil: number;
  muzzle: number;
  hasTurret: boolean;
  attackerOrder: number[];
}

interface InternalEnemyBase {
  side: 'left' | 'right';
  x: number;
  y: number;
  w: number;
  h: number;
  hp: number;
  maxHp: number;
  hit: number;
  spawnT: number;
  spawnInt: number;
  spawnIdx: number;
  turretRange: number;
  turrets: Array<{ oy: number; ang: number; cd: number; inR: boolean; recoil: number; muzzle: number }>;
}

export class CoopRoom {
  readonly code: string;
  name: string;
  hostId: string;
  mode: GameMode;
  difficulty: DifficultyId;
  customSettings: CustomDifficultySettings;
  status: RoomStatus = 'waiting';
  victory = false;

  private players = new Map<string, InternalPlayer>();
  private enemies: InternalEnemy[] = [];
  private bullets: InternalBullet[] = [];
  private traps: InternalTrap[] = [];
  private buffPickups: InternalBuffPickup[] = [];
  private pickups: InternalPickup[] = [];
  private house: InternalHouse | null = null;
  private enemyBases: InternalEnemyBase[] = [];
  private events: CoopEvent[] = [];

  private score = 0;
  private kills = 0;
  private wave = 1;
  private combo = 0;
  private comboT = 0;
  private elapsed = 0;
  private spawnT = 0.8;
  private juggT = JUGGERNAUT_SPAWN_INTERVAL;
  private trapT = 4.5;
  private buffT = 6.5;
  private killsSinceMed = 0;
  private activeTokens = 0;
  private maxTokens = 2;
  private nextId = 1;
  private onGameOverCb?: (summary: CoopGameOverPayload) => void;

  constructor(
    code: string,
    host: { id: string; nick: string; style: PlayerStyle; weaponId: WeaponId },
    opts: { name?: string; mode?: GameMode; difficulty?: DifficultyId; customSettings?: Partial<CustomDifficultySettings> },
    onGameOver?: (summary: CoopGameOverPayload) => void
  ) {
    this.code = code;
    this.hostId = host.id;
    const hostNick = sanitizeNickname(host.nick, 'Хост');
    this.name = sanitizeRoomName(opts.name, hostNick);
    this.mode = sanitizeGameMode(opts.mode);
    this.difficulty = sanitizeDifficulty(opts.difficulty);
    this.customSettings = sanitizeCustomSettings(opts.customSettings);
    this.onGameOverCb = onGameOver;
    this.addPlayer(host);
  }

  get playerCount(): number {
    return this.players.size;
  }

  hasPlayer(id: string): boolean {
    return this.players.has(id);
  }

  private getDiffCfg(): DifficultyConfig {
    if (this.difficulty !== 'custom') return DIFFICULTY_SPECS[this.difficulty];
    const c = sanitizeCustomSettings(this.customSettings);
    return {
      ...DIFFICULTY_SPECS.custom,
      enemySpeedMult: c.enemySpeedMult,
      enemyHpMult: c.enemyHpMult,
      enemyDamageMult: c.enemyDamageMult,
      spawnIntervalMult: c.spawnIntervalMult,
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
      scoreMult: computeCustomScoreMult(c),
    };
  }

  addPlayer(info: { id: string; nick: string; style: PlayerStyle; weaponId: WeaponId }): boolean {
    if (this.players.size >= COOP_MAX_PLAYERS && !this.players.has(info.id)) return false;
    const wId = isWeaponId(info.weaponId) ? info.weaponId : DEFAULT_WEAPON_ID;
    const w = getWeaponSpec(wId);
    const p: InternalPlayer = {
      id: info.id,
      nick: sanitizeNickname(info.nick, `Игрок ${this.players.size + 1}`),
      style: sanitizePlayerStyle(info.style),
      weaponId: wId,
      ready: info.id === this.hostId,
      input: sanitizeCoopInput({}),
      prevShoot: false,
      prevDash: false,
      prevReload: false,
      x: COOP_ARENA_W / 2,
      y: COOP_ARENA_H / 2,
      vx: 0,
      vy: 0,
      aim: 0,
      hp: PLAYER_CONFIG.maxHp,
      maxHp: PLAYER_CONFIG.maxHp,
      ammo: w.maxAmmo,
      maxAmmo: w.maxAmmo,
      reloading: false,
      reloadTimer: 0,
      reloadDur: w.reloadDuration,
      autoReloadDelay: 0,
      fireCd: 0,
      recoil: 0,
      muzzle: 0,
      dashTimer: 0,
      dashCd: 0,
      dashDirX: 1,
      dashDirY: 0,
      dashHits: new Set(),
      dashDmgHits: 0,
      invuln: 0,
      hitFlash: 0,
      respawnTimer: 0,
      bulletDmg: w.damage,
      fireInterval: w.fireInterval,
      multi: w.pellets,
      pierce: w.pierce,
      crit: CRIT_BASE_CHANCE,
      upgrades: { damage: 0, fireRate: 0, multishot: 0, magazine: 0, reload: 0, pierce: 0, vitality: 0, crit: 0 },
      upgradeChoices: [],
      buffs: [],
      debuffs: [],
      kills: 0,
      score: 0,
      dmgTaken: 0,
    };
    this.players.set(info.id, p);
    return true;
  }

  removePlayer(id: string): boolean {
    const removed = this.players.delete(id);
    if (!removed) return false;
    if (id === this.hostId) {
      const nextHost = this.players.keys().next().value;
      if (nextHost) {
        this.hostId = nextHost;
        const nh = this.players.get(nextHost);
        if (nh) nh.ready = true;
      }
    }
    if (this.status === 'playing' && this.players.size === 0) {
      this.status = 'waiting';
    }
    return true;
  }

  updateSettings(
    requesterId: string,
    patch: { mode?: GameMode; difficulty?: DifficultyId; customSettings?: Partial<CustomDifficultySettings> }
  ): boolean {
    if (requesterId !== this.hostId || this.status === 'playing') return false;
    if (patch.mode !== undefined) this.mode = sanitizeGameMode(patch.mode);
    if (patch.difficulty !== undefined) this.difficulty = sanitizeDifficulty(patch.difficulty);
    if (patch.customSettings !== undefined) {
      this.customSettings = sanitizeCustomSettings({ ...this.customSettings, ...patch.customSettings });
    }
    return true;
  }

  setReady(playerId: string, ready: boolean): boolean {
    const p = this.players.get(playerId);
    if (!p) return false;
    p.ready = Boolean(ready);
    return true;
  }

  setInput(playerId: string, raw: unknown): void {
    const p = this.players.get(playerId);
    if (!p || this.status !== 'playing') return;
    p.input = sanitizeCoopInput(raw);
  }

  startMatch(requesterId: string): boolean {
    if (requesterId !== this.hostId || this.players.size === 0) return false;
    const cfg = this.getDiffCfg();
    this.status = 'playing';
    this.victory = false;
    this.score = 0;
    this.kills = 0;
    this.wave = 1;
    this.combo = 0;
    this.comboT = 0;
    this.elapsed = 0;
    this.spawnT = 0.7 * cfg.spawnIntervalMult;
    this.juggT = JUGGERNAUT_SPAWN_INTERVAL;
    this.trapT = Math.min(4.5, cfg.trapSpawnInterval * 0.7);
    this.buffT = 6.5;
    this.killsSinceMed = 0;
    this.activeTokens = 0;
    this.maxTokens = getWaveConfig(0, cfg.bombsEnabled !== false, this.difficulty === 'impossible').maxTokens;
    this.enemies = [];
    this.bullets = [];
    this.traps = [];
    this.buffPickups = [];
    this.pickups = [];
    this.events = [];

    if (this.mode === 'defense') {
      const hHp = Math.round(cfg.houseMaxHp ?? HOUSE_MAX_HP);
      this.house = {
        x: COOP_ARENA_W / 2,
        y: COOP_ARENA_H / 2,
        w: HOUSE_WIDTH,
        h: HOUSE_HEIGHT,
        hp: hHp,
        maxHp: hHp,
        hit: 0,
        ang: -Math.PI / 2,
        cd: 0.45,
        recoil: 0,
        muzzle: 0,
        hasTurret: cfg.houseTurretEnabled !== false,
        attackerOrder: [],
      };
    } else {
      this.house = null;
    }

    if (this.mode === 'attack') {
      const total =
        this.difficulty === 'custom'
          ? Math.round(cfg.enemyBaseMaxHp ?? 1500)
          : ENEMY_BASE_HP_BY_DIFFICULTY[this.difficulty];
      const leftHp = Math.floor(total / 2);
      const rightHp = total - leftHp;
      const baseInt = getEnemyBaseSpawnInterval(this.difficulty, cfg.spawnIntervalMult);
      const mkBase = (side: 'left' | 'right', hp: number): InternalEnemyBase => {
        const pos = getEnemyBasePosition(COOP_ARENA_W, COOP_ARENA_H, side);
        const initAng = side === 'left' ? 0 : Math.PI;
        return {
          side,
          x: pos.x,
          y: pos.y,
          w: ENEMY_BASE_WIDTH,
          h: ENEMY_BASE_HEIGHT,
          hp,
          maxHp: hp,
          hit: 0,
          spawnT: baseInt,
          spawnInt: baseInt,
          spawnIdx: 0,
          turretRange: ENEMY_BASE_TURRET_RANGE,
          turrets: [
            { oy: -ENEMY_BASE_HEIGHT * 0.3, ang: initAng, cd: 0.45, inR: false, recoil: 0, muzzle: 0 },
            { oy: ENEMY_BASE_HEIGHT * 0.3, ang: initAng, cd: 0.75, inR: false, recoil: 0, muzzle: 0 },
          ],
        };
      };
      this.enemyBases = [mkBase('left', leftHp), mkBase('right', rightHp)];
    } else {
      this.enemyBases = [];
    }

    let idx = 0;
    const totalP = this.players.size;
    for (const p of this.players.values()) {
      const w = getWeaponSpec(p.weaponId);
      const startHp = Math.round(cfg.playerMaxHp ?? PLAYER_CONFIG.maxHp);
      const spreadX = totalP === 1 ? 0 : (idx - (totalP - 1) / 2) * 58;
      p.x = COOP_ARENA_W / 2 + spreadX;
      p.y = this.mode === 'defense' ? COOP_ARENA_H / 2 + HOUSE_HEIGHT / 2 + 46 : COOP_ARENA_H / 2;
      p.vx = 0;
      p.vy = 0;
      p.hp = startHp;
      p.maxHp = startHp;
      p.ammo = w.maxAmmo;
      p.maxAmmo = w.maxAmmo;
      p.reloading = false;
      p.reloadTimer = 0;
      p.reloadDur = w.reloadDuration;
      p.autoReloadDelay = 0;
      p.fireCd = 0;
      p.recoil = 0;
      p.muzzle = 0;
      p.dashTimer = 0;
      p.dashCd = 0;
      p.dashHits.clear();
      p.dashDmgHits = 0;
      p.invuln = 0.8;
      p.hitFlash = 0;
      p.respawnTimer = 0;
      p.bulletDmg = w.damage;
      p.fireInterval = w.fireInterval;
      p.multi = w.pellets;
      p.pierce = w.pierce;
      p.crit = CRIT_BASE_CHANCE;
      p.upgrades = { damage: 0, fireRate: 0, multishot: 0, magazine: 0, reload: 0, pierce: 0, vitality: 0, crit: 0 };
      p.upgradeChoices = [];
      p.buffs = [];
      p.debuffs = [];
      p.kills = 0;
      p.score = 0;
      p.dmgTaken = 0;
      idx++;
    }
    this.events.push({ t: 'snd', k: 'wave' });
    return true;
  }

  returnToLobby(requesterId: string): boolean {
    if (requesterId !== this.hostId) return false;
    this.status = 'waiting';
    this.victory = false;
    return true;
  }

  pickUpgrade(playerId: string, id: UpgradeId): boolean {
    const p = this.players.get(playerId);
    if (!p || this.status !== 'playing') return false;
    if (!p.upgradeChoices.some((c) => c.id === id)) return false;
    const spec = UPGRADE_SPECS[id];
    const w = getWeaponSpec(p.weaponId);
    p.upgrades[id] = (p.upgrades[id] ?? 0) + 1;
    if (id === 'damage') p.bulletDmg += w.damage;
    else if (id === 'fireRate') p.fireInterval = Math.max(0.04, p.fireInterval * 0.82);
    else if (id === 'multishot') p.multi += 1;
    else if (id === 'magazine') {
      p.maxAmmo += getWeaponMagazineBonus(w);
      p.ammo = p.maxAmmo;
      p.reloading = false;
      p.reloadTimer = 0;
    } else if (id === 'reload') p.reloadDur = Math.max(0.32, p.reloadDur * 0.8);
    else if (id === 'pierce') p.pierce += 1;
    else if (id === 'vitality') {
      p.maxHp = Math.min(MAX_HP_CAP, p.maxHp + 25);
      p.hp = p.maxHp;
    } else if (id === 'crit') {
      p.crit = Math.min(CRIT_MAX_CHANCE, Number((CRIT_BASE_CHANCE + p.upgrades.crit * CRIT_CHANCE_STEP).toFixed(4)));
    }
    p.upgradeChoices = [];
    this.events.push({ t: 'txt', x: p.x, y: p.y - 30, s: `${spec.title}!`, col: spec.accent });
    this.events.push({ t: 'snd', k: 'upgrade' });
    return true;
  }

  private hasBuff(p: InternalPlayer, k: BuffKind): boolean {
    return p.buffs.some((b) => b.kind === k && b.timer > 0);
  }

  private hasDebuff(p: InternalPlayer, k: TrapKind): boolean {
    return p.debuffs.some((d) => d.kind === k && d.timer > 0);
  }

  private applyBuff(p: InternalPlayer, k: BuffKind): void {
    const spec = BUFF_SPECS[k];
    const ex = p.buffs.find((b) => b.kind === k);
    if (ex) {
      ex.timer = spec.duration;
      ex.maxTimer = spec.duration;
    } else {
      p.buffs.push({ kind: k, timer: spec.duration, maxTimer: spec.duration });
    }
  }

  private applyDebuff(p: InternalPlayer, k: TrapKind): void {
    const spec = TRAP_SPECS[k];
    const ex = p.debuffs.find((d) => d.kind === k);
    if (ex) {
      ex.timer = spec.duration;
      ex.maxTimer = spec.duration;
      if (k === 'burn' && (ex.tickTimer === undefined || ex.tickTimer > BURN_TICK_INTERVAL)) {
        ex.tickTimer = BURN_TICK_INTERVAL;
      }
    } else {
      p.debuffs.push({
        kind: k,
        timer: spec.duration,
        maxTimer: spec.duration,
        ...(k === 'burn' ? { tickTimer: BURN_TICK_INTERVAL } : {}),
      });
    }
  }

  private startPlayerReload(p: InternalPlayer): boolean {
    if (p.reloading || p.ammo >= p.maxAmmo || !Number.isFinite(p.ammo)) return false;
    p.reloading = true;
    p.autoReloadDelay = 0;
    const jammedMult = this.hasDebuff(p, 'jammed') ? DEBUFF_JAMMED_RELOAD_MULT : 1;
    p.reloadTimer = p.reloadDur * jammedMult;
    this.events.push({ t: 'snd', k: 'reloadStart' });
    return true;
  }

  private rollUpgradeChoices(p: InternalPlayer): UpgradeChoice[] {
    const w = getWeaponSpec(p.weaponId);
    const pool = ALL_UPGRADES.filter((id) => {
      if (id === 'vitality' && p.maxHp >= MAX_HP_CAP) return false;
      if (id === 'multishot' && w.multishotMaxLevel !== undefined && p.upgrades.multishot >= w.multishotMaxLevel) return false;
      if (id === 'magazine' && w.magazineMaxLevel !== undefined && p.upgrades.magazine >= w.magazineMaxLevel) return false;
      return p.upgrades[id] < UPGRADE_SPECS[id].maxLevel;
    });
    const out: UpgradeChoice[] = [];
    const copy = [...pool];
    while (out.length < 3 && copy.length > 0) {
      const i = Math.floor(Math.random() * copy.length);
      const id = copy.splice(i, 1)[0];
      const spec = UPGRADE_SPECS[id];
      const effectText =
        id === 'damage' && w.damage !== 1
          ? `+${fmtDmg(w.damage)} урон пули`
          : id === 'magazine' && w.magazineBonusPerLevel
            ? `+${w.magazineBonusPerLevel} патр.`
            : spec.effectText;
      out.push({
        id,
        title: spec.title,
        effectText,
        currentLevel: p.upgrades[id],
        maxLevel:
          id === 'multishot' && w.multishotMaxLevel !== undefined
            ? w.multishotMaxLevel
            : id === 'magazine' && w.magazineMaxLevel !== undefined
              ? w.magazineMaxLevel
              : spec.maxLevel,
        accent: spec.accent,
      });
    }
    return out;
  }

  private releaseEnemyToken(e: InternalEnemy): void {
    if (e.hasToken) {
      e.hasToken = false;
      this.activeTokens = Math.max(0, this.activeTokens - 1);
    }
  }

  private registerHouseAttacker(attackerId?: number): void {
    if (!this.house || attackerId === undefined) return;
    if (!this.house.attackerOrder.includes(attackerId)) {
      this.house.attackerOrder.push(attackerId);
    }
  }

  private selectHouseTarget(): InternalEnemy | null {
    if (!this.house) return null;
    const aliveById = new Map<number, InternalEnemy>();
    for (const e of this.enemies) {
      if (e.hp > 0) aliveById.set(e.id, e);
    }
    if (this.house.attackerOrder.length > 0) {
      let write = 0;
      for (let i = 0; i < this.house.attackerOrder.length; i++) {
        const id = this.house.attackerOrder[i];
        if (aliveById.has(id)) {
          this.house.attackerOrder[write++] = id;
        }
      }
      this.house.attackerOrder.length = write;
      if (this.house.attackerOrder.length > 0) {
        return aliveById.get(this.house.attackerOrder[0]) ?? null;
      }
    }
    let priorityTarget: InternalEnemy | null = null;
    let priorityDistSq = Infinity;
    let nearest: InternalEnemy | null = null;
    let nearestDistSq = Infinity;
    for (const e of this.enemies) {
      if (e.hp <= 0) continue;
      const dx = e.x - this.house.x;
      const dy = e.y - this.house.y;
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

  private spawnEnemy(forcedKind?: CubeKind, pos?: { x: number; y: number }): InternalEnemy {
    const cfg = this.getDiffCfg();
    const waveCfg = getWaveConfig(this.kills, cfg.bombsEnabled !== false, this.difficulty === 'impossible');
    const kind: CubeKind = forcedKind ?? pickCubeKind(waveCfg, Math.random);
    const spec = ENEMY_SPECS[kind];

    let x = ARENA_PADDING + 24;
    let y = ARENA_PADDING + 24;
    if (pos) {
      x = pos.x;
      y = pos.y;
    } else {
      const edge = Math.floor(Math.random() * 4);
      const pad = spec.size * 0.5 + 12;
      if (edge === 0) {
        x = ARENA_PADDING + pad + Math.random() * (COOP_ARENA_W - ARENA_PADDING * 2 - pad * 2);
        y = ARENA_PADDING + pad;
      } else if (edge === 1) {
        x = COOP_ARENA_W - ARENA_PADDING - pad;
        y = ARENA_PADDING + pad + Math.random() * (COOP_ARENA_H - ARENA_PADDING * 2 - pad * 2);
      } else if (edge === 2) {
        x = ARENA_PADDING + pad + Math.random() * (COOP_ARENA_W - ARENA_PADDING * 2 - pad * 2);
        y = COOP_ARENA_H - ARENA_PADDING - pad;
      } else {
        x = ARENA_PADDING + pad;
        y = ARENA_PADDING + pad + Math.random() * (COOP_ARENA_H - ARENA_PADDING * 2 - pad * 2);
      }
    }

    const heavyBase = ENEMY_SPECS.heavy.hp + waveCfg.hpBonus;
    const baseHp = kind === 'heavy' ? heavyBase : spec.hp + Math.floor(waveCfg.hpBonus / 2);
    const maxHp =
      kind === 'juggernaut'
        ? Math.max(1, Math.round(heavyBase * cfg.enemyHpMult)) * 5
        : Math.max(1, Math.round(baseHp * cfg.enemyHpMult));
    const speed =
      (spec.speed + (kind === 'heavy' ? 4 : kind === 'juggernaut' ? 2 : 6) * Math.max(0, waveCfg.wave - 1)) *
      cfg.enemySpeedMult;

    const enemy: InternalEnemy = {
      id: this.nextId++,
      kind,
      x,
      y,
      vx: 0,
      vy: 0,
      size: spec.size,
      angle: Math.random() * Math.PI * 2,
      spin: (Math.random() < 0.5 ? -1 : 1) * (kind === 'dasher' ? 0 : 1.1 + Math.random() * 0.9),
      hp: maxHp,
      maxHp,
      speed,
      damage: Math.max(1, Math.round(spec.damage * cfg.enemyDamageMult)),
      points: spec.points,
      hitFlash: 0,
      burnTimer: 0,
      burnTick: 0,
      burnFlame: false,
      burnOwnerId: this.hostId,
      aiState: 'chase',
      stateTimer: 0,
      targetAngle: 0,
      atkCd: kind === 'turret' ? 1.5 + Math.random() * 0.8 : 1.0 + Math.random() * 0.9,
      houseCd: 0,
      hasToken: false,
    };
    this.enemies.push(enemy);
    return enemy;
  }

  private findSafePickupPos(radius: number, checkMinDist: number): { x: number; y: number } {
    const pad = radius + 26;
    const left = ARENA_PADDING + pad;
    const right = COOP_ARENA_W - ARENA_PADDING - pad;
    const top = ARENA_PADDING + pad;
    const bottom = COOP_ARENA_H - ARENA_PADDING - pad;
    let fallback = { x: COOP_ARENA_W / 2, y: COOP_ARENA_H / 2 };
    for (let attempt = 0; attempt < 16; attempt++) {
      const x = left + Math.random() * Math.max(1, right - left);
      const y = top + Math.random() * Math.max(1, bottom - top);
      fallback = { x, y };
      let farFromPlayers = true;
      for (const p of this.players.values()) {
        if (p.hp > 0 && Math.hypot(x - p.x, y - p.y) <= checkMinDist) {
          farFromPlayers = false;
          break;
        }
      }
      if (!farFromPlayers) continue;
      if (this.house && Math.hypot(x - this.house.x, y - this.house.y) <= 100) continue;
      const hitBase = this.enemyBases.some(
        (eb) => eb.hp > 0 && circleRectIntersect(x, y, radius + 32, eb.x, eb.y, eb.w * 0.5, eb.h * 0.5)
      );
      if (hitBase) continue;
      if (this.traps.some((t) => Math.hypot(x - t.x, y - t.y) <= radius * 2.8)) continue;
      if (this.buffPickups.some((b) => Math.hypot(x - b.x, y - b.y) <= radius * 2.8)) continue;
      return { x, y };
    }
    return fallback;
  }

  private damageHouse(raw: number, attackerId?: number): void {
    if (!this.house || this.house.hp <= 0 || this.status !== 'playing') return;
    this.registerHouseAttacker(attackerId);
    const dmg = Math.max(1, Math.round(raw));
    this.house.hp = Math.max(0, this.house.hp - dmg);
    this.house.hit = 0.14;
    this.events.push({ t: 'shake', v: 0.42 });
    this.events.push({ t: 'txt', x: this.house.x + (Math.random() - 0.5) * 18, y: this.house.y - this.house.h * 0.5 - 10, s: `−${dmg}`, col: '#E11D48' });
    this.events.push({ t: 'snd', k: 'hurt' });
    if (this.house.hp <= 0) {
      this.events.push({ t: 'burst', x: this.house.x, y: this.house.y, col: '#EF4444', n: 26 });
      this.events.push({ t: 'ring', x: this.house.x, y: this.house.y, r: this.house.w * 0.85, col: '#EF4444' });
      this.finishGame(false);
    }
  }

  private healHouse(amount: number): void {
    if (!this.house || this.house.hp <= 0 || amount <= 0) return;
    const before = this.house.hp;
    this.house.hp = Math.min(this.house.maxHp, this.house.hp + amount);
    const healed = Math.round(this.house.hp - before);
    if (healed > 0) {
      this.events.push({
        t: 'txt',
        x: this.house.x,
        y: this.house.y - this.house.h * 0.5 - 12,
        s: `+${healed} HP`,
        col: '#10B981',
      });
    }
  }

  private handlePlayerDeath(p: InternalPlayer): void {
    if (p.hp > 0) return;
    p.buffs = [];
    p.debuffs = [];
    this.events.push({ t: 'burst', x: p.x, y: p.y, col: p.style.color, n: 14 });
    const anyOtherAlive = Array.from(this.players.values()).some((o) => o.id !== p.id && o.hp > 0);
    if (this.mode === 'defense' && this.house && this.house.hp > 0) {
      p.respawnTimer = PLAYER_RESPAWN_TIME;
    } else if (anyOtherAlive) {
      p.respawnTimer = COOP_RESPAWN_TIME_SURVIVAL;
    } else {
      this.finishGame(false);
    }
  }

  private damagePlayer(p: InternalPlayer, raw: number, sourceX?: number, sourceY?: number, ignoreDash = false): void {
    if (p.hp <= 0 || p.invuln > 0 || (!ignoreDash && p.dashTimer > 0) || this.status !== 'playing') return;
    let dmgMult = 1;
    if (this.hasDebuff(p, 'vulnerable')) dmgMult *= 1.5;
    if (this.hasBuff(p, 'damageShield')) dmgMult *= BUFF_DAMAGE_SHIELD_MULT;
    const dmg = Math.max(1, Math.round(raw * dmgMult));
    p.hp = Math.max(0, p.hp - dmg);
    p.dmgTaken += dmg;
    p.invuln = PLAYER_CONFIG.invulnDuration;
    p.hitFlash = 0.16;
    if (sourceX !== undefined && sourceY !== undefined) {
      const dx = p.x - sourceX;
      const dy = p.y - sourceY;
      const dist = Math.hypot(dx, dy) || 1;
      p.vx += (dx / dist) * 280;
      p.vy += (dy / dist) * 280;
    }
    this.events.push({ t: 'shake', v: 0.65 });
    this.events.push({ t: 'burst', x: p.x, y: p.y, col: PALETTE.chaser, n: 10 });
    this.events.push({ t: 'txt', x: p.x, y: p.y - 26, s: `−${dmg}`, col: '#E14D43' });
    this.events.push({ t: 'snd', k: 'hurt' });

    if (this.hasBuff(p, 'lightning') && p.hp > 0) {
      p.hp = Math.max(0, p.hp - LIGHTNING_CHAIN_DAMAGE);
      p.dmgTaken += LIGHTNING_CHAIN_DAMAGE;
      this.events.push({ t: 'txt', x: p.x, y: p.y - 44, s: `⚡ −${LIGHTNING_CHAIN_DAMAGE}`, col: '#CA8A04' });
      this.events.push({ t: 'burst', x: p.x, y: p.y, col: '#38BDF8', n: 8 });
      const hitSet = new Set<number>();
      let lx = p.x;
      let ly = p.y;
      for (let hop = 0; hop < LIGHTNING_CHAIN_COUNT; hop++) {
        let best: InternalEnemy | null = null;
        let bestD = LIGHTNING_CHAIN_RANGE;
        for (const e of this.enemies) {
          if (hitSet.has(e.id) || e.hp <= 0) continue;
          const d = Math.hypot(e.x - lx, e.y - ly);
          if (d <= bestD) {
            bestD = d;
            best = e;
          }
        }
        if (!best) break;
        hitSet.add(best.id);
        this.events.push({ t: 'arc', x1: lx, y1: ly, x2: best.x, y2: best.y });
        this.events.push({ t: 'txt', x: best.x, y: best.y - best.size * 0.5 - 8, s: `⚡ −${LIGHTNING_CHAIN_DAMAGE}`, col: '#CA8A04' });
        lx = best.x;
        ly = best.y;
        best.hp -= LIGHTNING_CHAIN_DAMAGE;
        best.hitFlash = 0.14;
        if (best.hp <= 0) {
          this.killEnemy(best, p.id);
        }
      }
    }

    if (p.hp <= 0) {
      this.handlePlayerDeath(p);
    }
  }

  private detonateBomb(bomb: InternalEnemy, killerId: string, fromShot = false): void {
    const idx = this.enemies.indexOf(bomb);
    if (idx === -1) return;
    this.releaseEnemyToken(bomb);
    this.enemies.splice(idx, 1);

    const bx = bomb.x;
    const by = bomb.y;
    const blastDamage = bomb.damage * 2;
    this.events.push({ t: 'ring', x: bx, y: by, r: BOMB_BLAST_RADIUS, col: PALETTE.bomb });
    this.events.push({ t: 'ring', x: bx, y: by, r: 56, col: '#EF4444' });
    this.events.push({ t: 'burst', x: bx, y: by, col: PALETTE.bomb, n: 20 });
    this.events.push({ t: 'burst', x: bx, y: by, col: PALETTE.bulletCore, n: 12 });
    this.events.push({ t: 'txt', x: bx, y: by - 22, s: 'БУМ!', col: PALETTE.bomb });
    this.events.push({ t: 'snd', k: 'bomb' });
    this.events.push({ t: 'shake', v: 1 });

    for (const p of this.players.values()) {
      if (p.hp <= 0) continue;
      if (!fromShot || Math.hypot(p.x - bx, p.y - by) <= BOMB_BLAST_RADIUS + PLAYER_CONFIG.radius) {
        this.damagePlayer(p, blastDamage, bx, by);
      }
    }
    if (
      this.house &&
      this.house.hp > 0 &&
      circleRectIntersect(bx, by, BOMB_BLAST_RADIUS, this.house.x, this.house.y, this.house.w * 0.5, this.house.h * 0.5)
    ) {
      this.damageHouse(blastDamage);
    }
    const snap = [...this.enemies];
    for (const other of snap) {
      if (other.hp <= 0) continue;
      const odx = other.x - bx;
      const ody = other.y - by;
      const od = Math.hypot(odx, ody);
      if (od <= BOMB_BLAST_RADIUS) {
        const nx = od > 0.01 ? odx / od : 1;
        const ny = od > 0.01 ? ody / od : 0;
        other.hp -= blastDamage;
        other.hitFlash = 0.14;
        other.vx += nx * 240;
        other.vy += ny * 240;
        this.events.push({ t: 'txt', x: other.x, y: other.y - other.size * 0.5 - 6, s: `−${blastDamage}`, col: PALETTE.bomb });
        if (other.hp <= 0) this.killEnemy(other, killerId);
      }
    }
  }

  private killEnemy(e: InternalEnemy, killerId: string, guaranteedBomb = false, fromDash = false): void {
    const idx = this.enemies.indexOf(e);
    if (idx === -1) return;
    this.releaseEnemyToken(e);
    this.enemies.splice(idx, 1);

    this.kills += 1;
    this.killsSinceMed += 1;
    this.combo += 1;
    this.comboT = COMBO_WINDOW;
    const mult = Math.min(5, 1 + Math.floor((this.combo - 1) / 3));
    const pts = Math.max(1, calculateScoreAward(e.points, this.combo, this.difficulty, this.customSettings));
    this.score += pts;

    const killer = this.players.get(killerId);
    if (killer) {
      killer.kills += 1;
      killer.score += pts;
      if (this.hasBuff(killer, 'vampirism') && killer.hp > 0 && killer.hp < killer.maxHp) {
        const heal = Math.min(BUFF_VAMPIRISM_HEAL, killer.maxHp - killer.hp);
        killer.hp += heal;
        this.events.push({ t: 'txt', x: killer.x, y: killer.y - 26, s: `+${heal} HP`, col: '#DB2777' });
        this.events.push({ t: 'burst', x: killer.x, y: killer.y, col: '#DB2777', n: 4 });
      }
    }

    const isJugg = e.kind === 'juggernaut';
    const isHeavy = e.kind === 'heavy' || isJugg;
    this.events.push({ t: 'shake', v: isJugg ? 0.72 : isHeavy ? 0.5 : 0.24 });
    this.events.push({ t: 'burst', x: e.x, y: e.y, col: ENEMY_SPECS[e.kind].color, n: isJugg ? 24 : isHeavy ? 18 : 10 });
    this.events.push({ t: 'ring', x: e.x, y: e.y, r: e.size * 0.55, col: ENEMY_SPECS[e.kind].color });
    this.events.push({ t: 'txt', x: e.x, y: e.y - e.size * 0.5, s: mult > 1 ? `+${pts} x${mult}` : `+${pts}`, col: mult >= 3 ? '#2563EB' : '#182230' });
    this.events.push({ t: 'snd', k: isHeavy ? 'heavyKill' : 'kill', c: this.combo });

    if (this.mode === 'defense' && this.house) {
      this.healHouse(getHouseHealAmount(this.difficulty, fromDash));
    }

    if (e.kind === 'matryoshka') {
      const miniHalf = ENEMY_SPECS.matryoshkaMini.size * 0.5;
      for (const sgn of [-1, 1] as const) {
        const mx = clamp(e.x + sgn * 16, ARENA_PADDING + miniHalf, COOP_ARENA_W - ARENA_PADDING - miniHalf);
        const my = clamp(e.y, ARENA_PADDING + miniHalf, COOP_ARENA_H - ARENA_PADDING - miniHalf);
        const mini = this.spawnEnemy('matryoshkaMini', { x: mx, y: my });
        mini.vx = sgn * 185;
        mini.vy = (Math.random() - 0.5) * 90;
      }
      this.events.push({ t: 'burst', x: e.x, y: e.y, col: PALETTE.matryoshkaMini, n: 8 });
    } else if (e.kind === 'bomb' && guaranteedBomb) {
      // Detonation when killed by guaranteed bomb weapon is handled prior to killEnemy in bullet/burn paths
      // (retained parameter for compatibility)
      void guaranteedBomb;
    }

    // Medkit drop matching SP logic
    const alive = Array.from(this.players.values()).filter((p) => p.hp > 0);
    const anyHurt = alive.some((p) => p.hp < p.maxHp);
    const needHeal85 = alive.some((p) => p.hp < p.maxHp * 0.85);
    const shouldDrop =
      (isHeavy && anyHurt && Math.random() < (isJugg ? 0.75 : 0.45)) ||
      (needHeal85 && this.killsSinceMed >= 8 && Math.random() < 0.55);
    if (shouldDrop && this.pickups.length < 3) {
      this.killsSinceMed = 0;
      this.pickups.push({ id: this.nextId++, x: e.x, y: e.y, life: MEDKIT_LIFE });
    }

    const cfg = this.getDiffCfg();
    const waveCfg = getWaveConfig(this.kills, cfg.bombsEnabled !== false, this.difficulty === 'impossible');
    this.maxTokens = waveCfg.maxTokens;
    if (waveCfg.wave > this.wave) {
      this.wave = waveCfg.wave;
      this.events.push({ t: 'snd', k: 'wave' });
      for (const pl of this.players.values()) {
        if (pl.hp > 0 && pl.upgradeChoices.length === 0) {
          pl.upgradeChoices = this.rollUpgradeChoices(pl);
        }
      }
    }
  }

  private damageEnemyBase(eb: InternalEnemyBase, rawDmg: number, hitX: number, hitY: number, isCrit: boolean): void {
    if (eb.hp <= 0 || this.status !== 'playing') return;
    const dmg = Math.max(0.5, rawDmg);
    eb.hp = Math.max(0, eb.hp - dmg);
    eb.hit = 0.09;
    this.events.push({ t: 'burst', x: hitX, y: hitY, col: isCrit ? '#FACC15' : '#EF4444', n: isCrit ? 6 : 4 });
    this.events.push({ t: 'txt', x: hitX, y: hitY - 12, s: isCrit ? `КРИТ −${fmtDmg(dmg)}` : `−${fmtDmg(dmg)}`, col: isCrit ? '#F59E0B' : '#DC2626' });
    if (eb.hp <= 0) {
      this.events.push({ t: 'burst', x: eb.x, y: eb.y, col: '#EF4444', n: 26 });
      this.events.push({ t: 'burst', x: eb.x, y: eb.y, col: '#FACC15', n: 18 });
      this.events.push({ t: 'ring', x: eb.x, y: eb.y, r: 42, col: '#10B981' });
      const anyAlive = this.enemyBases.some((x) => x.hp > 0);
      if (!anyAlive) {
        const cfg = this.getDiffCfg();
        this.score += Math.round(ENEMY_BASE_VICTORY_BONUS * cfg.scoreMult);
        this.finishGame(true);
      } else {
        this.events.push({ t: 'txt', x: eb.x, y: eb.y - 28, s: 'База уничтожена!', col: '#10B981' });
        this.events.push({ t: 'snd', k: 'heavyKill' });
      }
    } else {
      this.events.push({ t: 'snd', k: 'hit' });
    }
  }

  private finishGame(victory: boolean): void {
    if (this.status === 'gameover') return;
    this.status = 'gameover';
    this.victory = victory;
    this.events.push({ t: 'shake', v: 1 });
    this.events.push({ t: 'snd', k: victory ? 'upgrade' : 'over' });
    const summary: CoopGameOverPayload = {
      victory,
      mode: this.mode,
      difficulty: this.difficulty,
      score: this.score,
      kills: this.kills,
      wave: this.wave,
      elapsed: this.elapsed,
      players: Array.from(this.players.values()).map((p) => ({
        id: p.id,
        nick: p.nick,
        color: p.style.color,
        kills: p.kills,
        score: p.score,
        dmgTaken: Math.round(p.dmgTaken),
      })),
    };
    this.onGameOverCb?.(summary);
  }

  step(rawDt: number): void {
    if (this.status !== 'playing') return;
    const dt = Math.min(0.05, Math.max(0.001, rawDt));
    const cfg = this.getDiffCfg();
    this.elapsed += dt;
    if (this.comboT > 0) {
      this.comboT -= dt;
      if (this.comboT <= 0) this.combo = 0;
    }

    const leftB = ARENA_PADDING + PLAYER_CONFIG.radius;
    const rightB = COOP_ARENA_W - ARENA_PADDING - PLAYER_CONFIG.radius;
    const topB = ARENA_PADDING + PLAYER_CONFIG.radius;
    const bottomB = COOP_ARENA_H - ARENA_PADDING - PLAYER_CONFIG.radius;

    const prevPos = new Map<string, { x: number; y: number }>();
    const alivePlayers: InternalPlayer[] = [];
    for (const p of this.players.values()) {
      prevPos.set(p.id, { x: p.x, y: p.y });
      if (p.invuln > 0) p.invuln -= dt;
      if (p.hitFlash > 0) p.hitFlash -= dt;
      if (p.dashCd > 0) p.dashCd -= dt;
      if (p.fireCd > 0) p.fireCd -= dt;
      if (p.muzzle > 0) p.muzzle = Math.max(0, p.muzzle - dt);
      p.recoil = damp(p.recoil, 0, 22, dt);

      if (p.hp <= 0) {
        if (p.respawnTimer > 0) {
          p.respawnTimer -= dt;
          if (p.respawnTimer <= 0) {
            const anchor =
              this.house && this.house.hp > 0
                ? { x: this.house.x, y: this.house.y + this.house.h / 2 + PLAYER_CONFIG.radius + 26 }
                : Array.from(this.players.values()).find((o) => o.hp > 0) ?? { x: COOP_ARENA_W / 2, y: COOP_ARENA_H / 2 };
            p.x = clamp(anchor.x, leftB, rightB);
            p.y = clamp(anchor.y, topB, bottomB);
            p.vx = 0;
            p.vy = 0;
            p.hp = p.maxHp;
            p.invuln = 2.0;
            p.hitFlash = 0;
            p.ammo = p.maxAmmo;
            p.reloading = false;
            p.reloadTimer = 0;
            p.dashTimer = 0;
            p.dashCd = 0;
            p.buffs = [];
            p.debuffs = [];
            this.events.push({ t: 'burst', x: p.x, y: p.y, col: PALETTE.playerLight, n: 12 });
            this.events.push({ t: 'txt', x: p.x, y: p.y - 30, s: 'В строю!', col: PALETTE.player });
            this.events.push({ t: 'snd', k: 'upgrade' });
          }
        }
        continue;
      }

      const inp = p.input;
      const justShoot = inp.shoot && !p.prevShoot;
      const justDash = inp.dash && !p.prevDash;
      const justReload = inp.reload && !p.prevReload;
      p.prevDash = inp.dash;
      p.prevReload = inp.reload;
      p.prevShoot = inp.shoot;

      // Burn ticks bypass invuln & dashTimer just like SP!
      let diedToBurn = false;
      for (let i = p.debuffs.length - 1; i >= 0; i--) {
        const d = p.debuffs[i];
        if (d.kind === 'burn' && d.timer > 0) {
          d.tickTimer = (d.tickTimer ?? BURN_TICK_INTERVAL) - dt;
          while (d.tickTimer <= 1e-6 && d.timer > 0 && this.status === 'playing') {
            d.tickTimer += BURN_TICK_INTERVAL;
            p.hp = Math.max(0, p.hp - BURN_TICK_DAMAGE);
            p.dmgTaken += BURN_TICK_DAMAGE;
            this.events.push({ t: 'burst', x: p.x, y: p.y - 6, col: '#F97316', n: 3 });
            this.events.push({ t: 'txt', x: p.x + (Math.random() - 0.5) * 14, y: p.y - PLAYER_CONFIG.radius - 8, s: `−${BURN_TICK_DAMAGE}`, col: '#EF4444' });
            if (p.hp <= 0) {
              this.handlePlayerDeath(p);
              diedToBurn = true;
              if (this.status !== 'playing') return;
              break;
            }
          }
          if (diedToBurn) break;
        }
        d.timer -= dt;
        if (d.timer <= 1e-6) p.debuffs.splice(i, 1);
      }
      if (diedToBurn) continue;

      alivePlayers.push(p);

      // Buffs timers
      for (let i = p.buffs.length - 1; i >= 0; i--) {
        p.buffs[i].timer -= dt;
        if (p.buffs[i].timer <= 0) p.buffs.splice(i, 1);
      }

      const inv = this.hasDebuff(p, 'inverted') ? -1 : 1;
      let mx = ((inp.right ? 1 : 0) - (inp.left ? 1 : 0)) * inv;
      let my = ((inp.down ? 1 : 0) - (inp.up ? 1 : 0)) * inv;
      const mLen = Math.hypot(mx, my);
      if (mLen > 0) {
        mx /= mLen;
        my /= mLen;
      }
      p.aim = Math.atan2(inp.aimY - p.y, inp.aimX - p.x);

      if (justDash && p.dashCd <= 0 && p.dashTimer <= 0) {
        p.dashDirX = mLen > 0 ? mx : Math.cos(p.aim);
        p.dashDirY = mLen > 0 ? my : Math.sin(p.aim);
        p.dashTimer = PLAYER_CONFIG.dashDuration;
        p.dashCd = PLAYER_CONFIG.dashCooldown;
        p.dashHits.clear();
        p.dashDmgHits = 0;
        this.events.push({ t: 'burst', x: p.x, y: p.y, col: PALETTE.playerLight, n: 6 });
        this.events.push({ t: 'snd', k: 'dash' });
      }

      if (p.dashTimer > 0) {
        p.dashTimer = Math.max(0, p.dashTimer - dt);
        p.vx = p.dashDirX * PLAYER_CONFIG.dashSpeed;
        p.vy = p.dashDirY * PLAYER_CONFIG.dashSpeed;
      } else {
        let spd = PLAYER_CONFIG.maxSpeed * (cfg.playerSpeedMult ?? 1);
        if (this.hasDebuff(p, 'sluggish')) spd *= 0.7;
        if (this.hasBuff(p, 'tank')) spd *= BUFF_TANK_SPEED_MULT;
        const slippery = this.hasDebuff(p, 'slippery');
        const accel = PLAYER_CONFIG.accel * (slippery ? DEBUFF_SLIPPERY_ACCEL_MULT : 1);
        const fric = PLAYER_CONFIG.friction * (slippery ? DEBUFF_SLIPPERY_FRICTION_MULT : 1);
        if (mLen > 0) {
          p.vx += mx * accel * dt;
          p.vy += my * accel * dt;
          const v = Math.hypot(p.vx, p.vy);
          if (v > spd) {
            p.vx = (p.vx / v) * spd;
            p.vy = (p.vy / v) * spd;
          }
        } else {
          const v = Math.hypot(p.vx, p.vy);
          if (v <= fric * dt) {
            p.vx = 0;
            p.vy = 0;
          } else {
            p.vx -= (p.vx / v) * fric * dt;
            p.vy -= (p.vy / v) * fric * dt;
          }
        }
      }

      p.x = clamp(p.x + p.vx * dt, leftB, rightB);
      p.y = clamp(p.y + p.vy * dt, topB, bottomB);

      // Keep walking player outside central house (dash crosses it freely)
      if (this.house && p.dashTimer <= 0) {
        const pushed = pushCircleOutOfRect(p.x, p.y, PLAYER_CONFIG.radius, this.house.x, this.house.y, this.house.w, this.house.h);
        if (pushed.pushed) {
          p.x = pushed.x;
          p.y = pushed.y;
        }
      }
      // Keep players outside alive enemy bases
      for (const eb of this.enemyBases) {
        if (eb.hp <= 0) continue;
        const pushedB = pushCircleOutOfRect(p.x, p.y, PLAYER_CONFIG.radius, eb.x, eb.y, eb.w * 0.5, eb.h * 0.5);
        if (pushedB.pushed) {
          p.x = pushedB.x;
          p.y = pushedB.y;
        }
      }

      // Note: ZERO player-player collision — teammates overlap freely!

      // Reload & shooting
      if (justReload) {
        this.startPlayerReload(p);
      }
      if (p.reloading) {
        p.reloadTimer -= dt;
        if (p.reloadTimer <= 0) {
          p.reloading = false;
          p.reloadTimer = 0;
          p.ammo = p.maxAmmo;
          this.events.push({ t: 'snd', k: 'reloadDone' });
        }
      } else if (p.ammo <= 0) {
        if (p.autoReloadDelay > 0) {
          p.autoReloadDelay -= dt;
        } else {
          this.startPlayerReload(p);
        }
      }

      if (inp.shoot && !p.reloading && p.fireCd <= 0 && p.ammo > 0) {
        const w = getWeaponSpec(p.weaponId);
        const barrelLen = PLAYER_CONFIG.radius + (w.id === 'sniper' ? 22 : 11);
        let interval = p.fireInterval;
        if (this.hasBuff(p, 'rapidFire')) interval *= BUFF_RAPID_FIRE_MULT;
        if (this.hasDebuff(p, 'slowFire')) interval *= 1.67;
        p.fireCd = Math.max(0, interval);
        if (Number.isFinite(p.ammo)) p.ammo -= 1;

        const giant = this.hasBuff(p, 'giantBullet');
        const fire = this.hasBuff(p, 'fireShots');
        const exp = this.hasBuff(p, 'explosiveShots');
        const dmgRatio = w.damage;
        const bonusDmg = this.hasBuff(p, 'bonusDamage') ? BUFF_BONUS_DAMAGE * dmgRatio : 0;
        const baseRadius = Math.min(11, w.bulletRadius + p.upgrades.damage * 0.6);
        const count = Math.max(1, Math.min(200, Math.floor(p.multi)));
        const giantScale = giant ? computeGiantBulletScale(count) : { radiusMult: 1, damageBonus: 0, speedMult: 1 };
        const bulletRadius = baseRadius * giantScale.radiusMult;
        const bulletSpeed = w.bulletSpeed * giantScale.speedMult;
        const tankMult = this.hasBuff(p, 'tank') ? BUFF_TANK_DAMAGE_MULT : 1;
        const baseShotDmg = (p.bulletDmg + bonusDmg + giantScale.damageBonus * dmgRatio) * tankMult;
        const jammed = this.hasDebuff(p, 'jammed');
        const spreadStep =
          count === 1
            ? 0
            : w.spread > 0 && w.pellets > 1
              ? (w.spread * (1 + (count - w.pellets) * 0.12)) / (count - 1)
              : count === 2
                ? 0.095
                : count === 3
                  ? 0.11
                  : 0.1;

        for (let k = 0; k < count; k++) {
          const baseJitter = w.pellets === 1 && w.spread > 0 ? (Math.random() - 0.5) * w.spread : 0;
          const jammedJitter = jammed ? (Math.random() - 0.5) * DEBUFF_JAMMED_SPREAD_BONUS : 0;
          const offset = (k - (count - 1) / 2) * spreadStep + baseJitter + jammedJitter;
          const ang = p.aim + offset;
          const scos = Math.cos(ang);
          const ssin = Math.sin(ang);
          const muzzlePush = giant ? barrelLen + 3 : barrelLen;
          const mx = p.x + scos * muzzlePush;
          const my = p.y + ssin * muzzlePush;
          const rangeCap =
            this.mode === 'attack'
              ? Math.min(ENEMY_BASE_PLAYER_BULLET_RANGE, w.maxRange ?? Infinity)
              : w.maxRange;
          const maxDist = rangeCap !== undefined ? Math.max(80, rangeCap - muzzlePush) : undefined;
          this.bullets.push({
            fromEnemy: false,
            fromTurret: false,
            ownerId: p.id,
            x: mx,
            y: my,
            vx: scos * bulletSpeed,
            vy: ssin * bulletSpeed,
            r: bulletRadius,
            dmg: baseShotDmg,
            life: PLAYER_CONFIG.bulletLife,
            pierce: p.pierce,
            hits: new Set(),
            giant,
            fire: fire || Boolean(w.isFlame),
            exp,
            flame: Boolean(w.isFlame),
            knockback: w.knockback ?? 135,
            splashR: w.splashRadius ?? 0,
            splashMult: w.splashMult ?? 0.45,
            sourceWeapon: p.weaponId,
            maxDist,
            traveled: 0,
          });
        }
        p.recoil = giant ? w.recoilKick * 1.45 : w.recoilKick;
        p.muzzle = giant ? 0.08 : 0.055;
        this.events.push({ t: 'shake', v: giant ? 0.2 : w.recoilKick >= 10 ? 0.17 : w.isFlame ? 0.04 : 0.11 });
        this.events.push({ t: 'snd', k: 'shoot' });
        if (p.ammo === 0) {
          p.autoReloadDelay = PLAYER_CONFIG.autoReloadDelay;
        }
      } else if (justShoot && p.ammo <= 0 && !p.reloading) {
        this.events.push({ t: 'snd', k: 'empty' });
        this.startPlayerReload(p);
      }
    }

    if (alivePlayers.length === 0 && !(this.mode === 'defense' && this.house && this.house.hp > 0)) {
      this.finishGame(false);
      return;
    }

    // Wave spawner (skipped in attack mode — enemies come exclusively from enemy bases!)
    if (this.mode !== 'attack') {
      const waveCfg = getWaveConfig(this.kills, cfg.bombsEnabled !== false, this.difficulty === 'impossible');
      this.maxTokens = waveCfg.maxTokens;
      const maxEnemies =
        this.difficulty === 'impossible' || (this.difficulty === 'custom' && cfg.spawnIntervalMult <= 0.55)
          ? waveCfg.maxEnemies + 8
          : waveCfg.maxEnemies;
      const minSpawn = this.difficulty === 'impossible' || this.difficulty === 'custom' ? 0.24 : 0.38;
      const canJugg = this.difficulty === 'impossible' && waveCfg.wave >= 3;
      if (canJugg) this.juggT = Math.max(0, this.juggT - dt);
      this.spawnT -= dt;
      if (this.spawnT <= 0 && this.enemies.length < maxEnemies) {
        if (canJugg && this.juggT <= 0) {
          this.spawnEnemy('juggernaut');
          this.juggT = JUGGERNAUT_SPAWN_INTERVAL;
        } else {
          this.spawnEnemy();
        }
        this.spawnT = Math.max(minSpawn, waveCfg.spawnInterval * cfg.spawnIntervalMult);
      }
    }

    // Arena traps
    if (cfg.maxTraps > 0) {
      this.trapT -= dt;
      if (this.trapT <= 0 && this.traps.length < cfg.maxTraps) {
        this.trapT = Math.max(0.05, cfg.trapSpawnInterval);
        const tot = TRAP_WEIGHTS.reduce((s, [, w]) => s + w, 0);
        let r = Math.random() * tot;
        let kind: TrapKind = TRAP_WEIGHTS[0][0];
        for (const [k, w] of TRAP_WEIGHTS) {
          r -= w;
          if (r <= 0) {
            kind = k;
            break;
          }
        }
        const radius = TRAP_SPECS[kind].radius;
        const pos = this.findSafePickupPos(radius, 130);
        this.traps.push({
          id: this.nextId++,
          kind,
          x: pos.x,
          y: pos.y,
          r: radius,
          arm: 0.85,
          life: 17,
        });
      }
    }

    // Arena buffs
    if (cfg.buffsEnabled !== false) {
      this.buffT -= dt;
      if (this.buffT <= 0 && this.buffPickups.length < BUFF_MAX_ACTIVE) {
        this.buffT = BUFF_SPAWN_INTERVAL;
        const tot = BUFF_WEIGHTS.reduce((s, [, w]) => s + w, 0);
        let r = Math.random() * tot;
        let kind: BuffKind = 'bonusDamage';
        for (const [k, w] of BUFF_WEIGHTS) {
          r -= w;
          if (r <= 0) {
            kind = k;
            break;
          }
        }
        const radius = BUFF_SPECS[kind].radius;
        const pos = this.findSafePickupPos(radius, 100);
        this.buffPickups.push({
          id: this.nextId++,
          kind,
          x: pos.x,
          y: pos.y,
          r: radius,
          life: 18,
        });
      }
    }

    // House turret (FIFO attacker priority + inherits team offensive buffs + doubleVision 40% miss)
    if (this.house && this.house.hp > 0) {
      if (this.house.hit > 0) this.house.hit = Math.max(0, this.house.hit - dt);
      if (this.house.muzzle > 0) this.house.muzzle = Math.max(0, this.house.muzzle - dt);
      this.house.recoil = damp(this.house.recoil, 0, 22, dt);
      this.house.cd = Math.max(0, this.house.cd - dt);
      if (this.house.hasTurret && this.enemies.length > 0) {
        const target = this.selectHouseTarget();
        if (target) {
          const targetAng = Math.atan2(target.y - this.house.y, target.x - this.house.x);
          const diff = normalizeAngleDiff(targetAng, this.house.ang);
          const stepAng = HOUSE_TURRET_TURN_SPEED * dt;
          if (Math.abs(diff) <= stepAng) this.house.ang = targetAng;
          else this.house.ang += Math.sign(diff) * stepAng;
          const rem = Math.abs(normalizeAngleDiff(targetAng, this.house.ang));
          if (this.house.cd <= 0 && rem <= HOUSE_TURRET_AIM_TOLERANCE) {
            const giant = alivePlayers.some((pl) => this.hasBuff(pl, 'giantBullet'));
            const exp = alivePlayers.some((pl) => this.hasBuff(pl, 'explosiveShots'));
            const fire = alivePlayers.some((pl) => this.hasBuff(pl, 'fireShots'));
            const bonusDmg = alivePlayers.some((pl) => this.hasBuff(pl, 'bonusDamage')) ? BUFF_BONUS_DAMAGE : 0;
            const rapid = alivePlayers.some((pl) => this.hasBuff(pl, 'rapidFire'));
            const tank = alivePlayers.some((pl) => this.hasBuff(pl, 'tank'));
            const dv = alivePlayers.some((pl) => this.hasDebuff(pl, 'doubleVision'));
            const giantScale = giant ? computeGiantBulletScale(1) : { radiusMult: 1, damageBonus: 0, speedMult: 1 };
            const bulletR = PLAYER_CONFIG.bulletRadius * giantScale.radiusMult;
            const bulletSpd = PLAYER_CONFIG.bulletSpeed * giantScale.speedMult;
            const shotDmg =
              Math.max(HOUSE_TURRET_MIN_DAMAGE, PLAYER_CONFIG.bulletDamage - HOUSE_TURRET_DAMAGE_PENALTY + bonusDmg + giantScale.damageBonus) *
              (tank ? BUFF_TANK_DAMAGE_MULT : 1);
            const circleR = Math.min(this.house.w, this.house.h) * 0.32;
            const muzzleLen = circleR + 10 + (giant ? 3 : 0);
            let fireAngle = this.house.ang;
            if (dv && Math.random() < HOUSE_TURRET_DOUBLE_VISION_MISS_CHANCE) {
              const phantom = computePhantomOffset(target, this.elapsed);
              fireAngle = Math.atan2(target.y + phantom.y - this.house.y, target.x + phantom.x - this.house.x);
              this.house.ang = fireAngle;
            }
            const cos = Math.cos(fireAngle);
            const sin = Math.sin(fireAngle);
            this.bullets.push({
              fromEnemy: false,
              fromTurret: true,
              ownerId: this.hostId,
              x: this.house.x + cos * muzzleLen,
              y: this.house.y + sin * muzzleLen,
              vx: cos * bulletSpd,
              vy: sin * bulletSpd,
              r: bulletR,
              dmg: shotDmg,
              life: PLAYER_CONFIG.bulletLife,
              pierce: 0,
              hits: new Set(),
              giant,
              fire,
              exp,
              flame: false,
              knockback: 135,
              splashR: 0,
              splashMult: 0,
              traveled: 0,
            });
            this.house.cd = PLAYER_CONFIG.fireInterval * HOUSE_TURRET_FIRE_INTERVAL_MULT * (rapid ? BUFF_RAPID_FIRE_MULT : 1);
            this.house.recoil = giant ? 6.5 : 4.5;
            this.house.muzzle = giant ? 0.07 : 0.05;
          }
        }
      }
    }

    // Enemy bases (attack mode) — sequential center spawns + range-gated smooth-turning turrets
    const baseTurretDmg = Math.max(4, Math.round(ENEMY_BASE_TURRET_DAMAGE * cfg.enemyDamageMult));
    const baseTurretR = Math.min(ENEMY_BASE_WIDTH * 0.24, ENEMY_BASE_HEIGHT * 0.13);
    for (const eb of this.enemyBases) {
      if (eb.hit > 0) eb.hit = Math.max(0, eb.hit - dt);
      if (eb.hp <= 0) continue;
      eb.spawnT -= dt;
      if (eb.spawnT <= 0) {
        const seq: CubeKind[] = ['chaser', 'dasher', 'heavy', 'matryoshka', 'turret'];
        if (cfg.bombsEnabled !== false) seq.push('bomb');
        const nextKind = seq[eb.spawnIdx % seq.length];
        eb.spawnIdx += 1;
        const spawned = this.spawnEnemy(nextKind, { x: eb.x, y: eb.y });
        spawned.vx = eb.side === 'left' ? 155 : -155;
        spawned.vy = (Math.random() - 0.5) * 44;
        eb.spawnT = eb.spawnInt;
      }

      // Check closest alive player within base turretRange
      let nearestInRange: InternalPlayer | null = null;
      let nd = eb.turretRange;
      for (const pl of alivePlayers) {
        const d = Math.hypot(pl.x - eb.x, pl.y - eb.y);
        if (d <= nd) {
          nd = d;
          nearestInRange = pl;
        }
      }
      for (const t of eb.turrets) {
        t.muzzle = Math.max(0, t.muzzle - dt);
        t.recoil = damp(t.recoil, 0, 22, dt);
        t.cd = Math.max(0, t.cd - dt);
        t.inR = Boolean(nearestInRange);
        if (!nearestInRange) continue;
        const ty = eb.y + t.oy;
        const targetAng = Math.atan2(nearestInRange.y - ty, nearestInRange.x - eb.x);
        const diff = normalizeAngleDiff(targetAng, t.ang);
        const maxStep = HOUSE_TURRET_TURN_SPEED * dt;
        if (Math.abs(diff) <= maxStep) t.ang = targetAng;
        else t.ang += Math.sign(diff) * maxStep;
        const rem = Math.abs(normalizeAngleDiff(targetAng, t.ang));
        if (t.cd <= 0 && rem <= HOUSE_TURRET_AIM_TOLERANCE) {
          const cos = Math.cos(t.ang);
          const sin = Math.sin(t.ang);
          const mLen = baseTurretR + 10;
          this.bullets.push({
            fromEnemy: true,
            fromTurret: true,
            ownerId: '',
            x: eb.x + cos * mLen,
            y: ty + sin * mLen,
            vx: cos * ENEMY_BASE_TURRET_BULLET_SPEED,
            vy: sin * ENEMY_BASE_TURRET_BULLET_SPEED,
            r: ENEMY_BASE_TURRET_BULLET_RADIUS,
            dmg: baseTurretDmg,
            life: 1.6,
            pierce: 0,
            hits: new Set(),
            giant: false,
            fire: false,
            exp: false,
            flame: false,
            knockback: 0,
            splashR: 0,
            splashMult: 0,
            traveled: 0,
          });
          t.cd = PLAYER_CONFIG.fireInterval * HOUSE_TURRET_FIRE_INTERVAL_MULT;
          t.recoil = 4.5;
          t.muzzle = 0.055;
        }
      }
    }

    // Traps & buffs & medkits pickups
    for (let i = this.traps.length - 1; i >= 0; i--) {
      const tr = this.traps[i];
      tr.life -= dt;
      if (tr.arm > 0) tr.arm -= dt;
      if (tr.life <= 0) {
        this.traps.splice(i, 1);
        continue;
      }
      if (tr.arm > 0) continue;
      let triggered = false;
      for (const p of alivePlayers) {
        if (p.dashTimer > 0) continue;
        if (Math.hypot(p.x - tr.x, p.y - tr.y) <= tr.r + PLAYER_CONFIG.radius) {
          this.applyDebuff(p, tr.kind);
          this.events.push({ t: 'txt', x: tr.x, y: tr.y - 16, s: TRAP_SPECS[tr.kind].popup, col: TRAP_SPECS[tr.kind].color });
          this.events.push({ t: 'snd', k: 'trap' });
          triggered = true;
          break;
        }
      }
      if (triggered) this.traps.splice(i, 1);
    }

    for (let i = this.buffPickups.length - 1; i >= 0; i--) {
      const bp = this.buffPickups[i];
      bp.life -= dt;
      if (bp.life <= 0) {
        this.buffPickups.splice(i, 1);
        continue;
      }
      let picked = false;
      for (const p of alivePlayers) {
        if (Math.hypot(p.x - bp.x, p.y - bp.y) <= bp.r + PLAYER_CONFIG.radius) {
          this.applyBuff(p, bp.kind);
          this.events.push({ t: 'txt', x: bp.x, y: bp.y - 16, s: BUFF_SPECS[bp.kind].popup, col: BUFF_SPECS[bp.kind].color });
          this.events.push({ t: 'snd', k: 'buff' });
          picked = true;
          break;
        }
      }
      if (picked) this.buffPickups.splice(i, 1);
    }

    for (let i = this.pickups.length - 1; i >= 0; i--) {
      const mk = this.pickups[i];
      mk.life -= dt;
      if (mk.life <= 0) {
        this.pickups.splice(i, 1);
        continue;
      }
      let used = false;
      for (const p of alivePlayers) {
        if (Math.hypot(p.x - mk.x, p.y - mk.y) <= PLAYER_CONFIG.radius + 16) {
          const before = p.hp;
          p.hp = Math.min(p.maxHp, p.hp + MEDKIT_HEAL);
          const healed = Math.round(p.hp - before);
          this.events.push({ t: 'burst', x: mk.x, y: mk.y, col: PALETTE.medkitRing, n: 8 });
          this.events.push({ t: 'txt', x: mk.x, y: mk.y - 14, s: healed > 0 ? `+${healed} HP` : '+HP', col: PALETTE.medkitRing });
          this.events.push({ t: 'snd', k: 'medkit' });
          used = true;
          break;
        }
      }
      if (used) this.pickups.splice(i, 1);
    }

    // Bullets update FIRST (matching SP order)
    for (let i = this.bullets.length - 1; i >= 0; i--) {
      const b = this.bullets[i];
      const stepX = b.vx * dt;
      const stepY = b.vy * dt;
      b.x += stepX;
      b.y += stepY;
      b.traveled += Math.hypot(stepX, stepY);
      b.life -= dt;
      if (
        b.life <= 0 ||
        (b.maxDist !== undefined && b.traveled >= b.maxDist) ||
        b.x < ARENA_PADDING ||
        b.x > COOP_ARENA_W - ARENA_PADDING ||
        b.y < ARENA_PADDING ||
        b.y > COOP_ARENA_H - ARENA_PADDING
      ) {
        this.bullets.splice(i, 1);
        continue;
      }

      if (b.fromEnemy) {
        let dead = false;
        if (
          this.house &&
          this.house.hp > 0 &&
          circleRectIntersect(b.x, b.y, b.r, this.house.x, this.house.y, this.house.w * 0.5, this.house.h * 0.5)
        ) {
          this.damageHouse(b.dmg);
          dead = true;
          if (this.status !== 'playing') return;
        }
        if (!dead) {
          for (const p of alivePlayers) {
            if (Math.hypot(p.x - b.x, p.y - b.y) <= PLAYER_CONFIG.radius + b.r - 2) {
              this.damagePlayer(p, b.dmg, b.x, b.y);
              dead = true;
              if (this.status !== 'playing') return;
              break;
            }
          }
        }
        if (dead) this.bullets.splice(i, 1);
        continue;
      }

      // Player bullet hits enemy bases
      let consumed = false;
      for (const eb of this.enemyBases) {
        if (eb.hp <= 0) continue;
        if (circleRectIntersect(b.x, b.y, b.r, eb.x, eb.y, eb.w * 0.5, eb.h * 0.5)) {
          const owner = this.players.get(b.ownerId);
          const isBaseCrit = !b.fromTurret && owner ? Math.random() < owner.crit : false;
          this.damageEnemyBase(eb, isBaseCrit ? b.dmg * CRIT_DAMAGE_MULT : b.dmg, b.x, b.y, isBaseCrit);
          if (this.status !== 'playing') return;
          consumed = true;
          break;
        }
      }
      if (consumed) {
        this.bullets.splice(i, 1);
        continue;
      }

      // Player bullet hits enemies
      for (let j = this.enemies.length - 1; j >= 0; j--) {
        const e = this.enemies[j];
        if (!e || e.hp <= 0 || b.hits.has(e.id)) continue;
        const half = e.size * 0.5;
        if (!circleRectIntersect(b.x, b.y, b.r, e.x, e.y, half, half)) continue;
        b.hits.add(e.id);
        const owner = this.players.get(b.ownerId);
        const isCrit = !b.fromTurret && owner ? Math.random() < owner.crit : false;
        const hitDmg = isCrit ? b.dmg * CRIT_DAMAGE_MULT : b.dmg;
        e.hp -= hitDmg;
        e.hitFlash = 0.085;
        if (isCrit) {
          this.events.push({ t: 'txt', x: e.x, y: e.y - half - 10, s: `КРИТ −${fmtDmg(hitDmg)}`, col: '#F59E0B' });
          this.events.push({ t: 'burst', x: b.x, y: b.y, col: '#FACC15', n: 6 });
        }
        if (b.fire || b.flame) {
          if (e.burnTimer <= 0) e.burnTick = BURN_TICK_INTERVAL;
          e.burnTimer = ENEMY_BURN_DURATION;
          e.burnOwnerId = b.ownerId;
          if (b.flame || b.sourceWeapon === 'flamethrower') e.burnFlame = true;
          this.events.push({ t: 'burst', x: b.x, y: b.y, col: '#EF4444', n: 4 });
        }
        const bMag = Math.hypot(b.vx, b.vy) || 1;
        const kb = e.kind === 'juggernaut' ? b.knockback * 0.24 : e.kind === 'heavy' ? b.knockback * 0.5 : b.knockback;
        e.vx += (b.vx / bMag) * kb;
        e.vy += (b.vy / bMag) * kb;
        this.events.push({ t: 'burst', x: b.x, y: b.y, col: ENEMY_SPECS[e.kind].color, n: 4 });

        const isGuaranteedBombWeapon = Boolean(b.flame || b.sourceWeapon === 'flamethrower' || b.sourceWeapon === 'grenade');

        if (!b.exp && b.splashR > 0) {
          this.events.push({ t: 'ring', x: e.x, y: e.y, r: b.splashR, col: '#EA580C' });
          this.events.push({ t: 'burst', x: e.x, y: e.y, col: '#F97316', n: 5 });
          const sDmg = hitDmg * b.splashMult;
          const snap = [...this.enemies];
          for (const o of snap) {
            if (o.id === e.id || o.hp <= 0) continue;
            const oh = o.size * 0.5;
            if (circleRectIntersect(e.x, e.y, b.splashR, o.x, o.y, oh, oh)) {
              o.hp -= sDmg;
              o.hitFlash = 0.08;
              const odx = o.x - e.x;
              const ody = o.y - e.y;
              const od = Math.hypot(odx, ody) || 1;
              o.vx += (odx / od) * (o.kind === 'juggernaut' ? 18 : 75);
              o.vy += (ody / od) * (o.kind === 'juggernaut' ? 18 : 75);
              if (o.hp <= 0) {
                if (o.kind === 'bomb' && isGuaranteedBombWeapon) this.detonateBomb(o, b.ownerId, true);
                else this.killEnemy(o, b.ownerId);
              }
            }
          }
        }

        if (b.exp) {
          this.events.push({ t: 'ring', x: e.x, y: e.y, r: EXPLOSIVE_SHOT_BLAST_RADIUS, col: '#EA580C' });
          this.events.push({ t: 'burst', x: e.x, y: e.y, col: '#F97316', n: 10 });
          this.events.push({ t: 'shake', v: 0.16 });
          const snap = [...this.enemies];
          for (const o of snap) {
            if (o.id === e.id || o.hp <= 0) continue;
            const oh = o.size * 0.5;
            if (circleRectIntersect(e.x, e.y, EXPLOSIVE_SHOT_BLAST_RADIUS, o.x, o.y, oh, oh)) {
              o.hp -= hitDmg;
              o.hitFlash = 0.085;
              const odx = o.x - e.x;
              const ody = o.y - e.y;
              const od = Math.hypot(odx, ody) || 1;
              o.vx += (odx / od) * (o.kind === 'juggernaut' ? 24 : 95);
              o.vy += (ody / od) * (o.kind === 'juggernaut' ? 24 : 95);
              if (o.hp <= 0) {
                if (o.kind === 'bomb' && isGuaranteedBombWeapon) this.detonateBomb(o, b.ownerId, true);
                else this.killEnemy(o, b.ownerId);
              }
            }
          }
        }

        if (this.enemies.includes(e)) {
          const bombShotChance = cfg.bombShotExplodeChance ?? DEFAULT_BOMB_SHOT_EXPLODE_CHANCE;
          if (e.kind === 'bomb' && ((e.hp <= 0 && isGuaranteedBombWeapon) || (bombShotChance > 0 && Math.random() < bombShotChance))) {
            this.detonateBomb(e, b.ownerId, true);
          } else if (e.hp <= 0) {
            this.killEnemy(e, b.ownerId);
          } else if (b.exp) {
            this.events.push({ t: 'snd', k: 'bomb' });
          } else {
            this.events.push({ t: 'snd', k: 'hit' });
          }
        }

        if (b.pierce <= 0) {
          consumed = true;
          break;
        }
        b.pierce -= 1;
      }
      if (consumed) this.bullets.splice(i, 1);
    }

    // Enemies update with exact SP AI policies
    const teamSlow = alivePlayers.some((p) => this.hasBuff(p, 'slowEnemies')) ? BUFF_SLOW_ENEMIES_MULT : 1;
    for (let i = this.enemies.length - 1; i >= 0; i--) {
      const e = this.enemies[i];
      if (!e || !this.enemies.includes(e)) continue;
      if (e.hitFlash > 0) e.hitFlash = Math.max(0, e.hitFlash - dt);
      if (e.houseCd > 0) e.houseCd = Math.max(0, e.houseCd - dt);
      if (e.atkCd > 0) e.atkCd = Math.max(0, e.atkCd - dt);

      if (e.burnTimer > 0) {
        e.burnTick -= dt;
        while (e.burnTick <= 1e-6 && e.burnTimer > 0) {
          e.burnTick += BURN_TICK_INTERVAL;
          e.hp -= BURN_TICK_DAMAGE;
          e.hitFlash = Math.max(e.hitFlash, 0.05);
          this.events.push({ t: 'burst', x: e.x, y: e.y - 4, col: '#F97316', n: 2 });
          this.events.push({ t: 'txt', x: e.x + (Math.random() - 0.5) * 12, y: e.y - e.size * 0.5 - 6, s: `−${BURN_TICK_DAMAGE}`, col: '#EF4444' });
          if (e.hp <= 0) {
            if (e.kind === 'bomb' && e.burnFlame) this.detonateBomb(e, e.burnOwnerId, true);
            else this.killEnemy(e, e.burnOwnerId);
            break;
          }
        }
        if (!this.enemies.includes(e)) continue;
        e.burnTimer = Math.max(0, e.burnTimer - dt);
        if (e.burnTimer <= 1e-6) {
          e.burnTimer = 0;
          e.burnFlame = false;
        }
      }

      // Find nearest alive player
      let nearestP: InternalPlayer | null = null;
      let distToPlayer = Infinity;
      for (const p of alivePlayers) {
        const d = Math.hypot(p.x - e.x, p.y - e.y);
        if (d < distToPlayer) {
          distToPlayer = d;
          nearestP = p;
        }
      }

      // In defense mode, melee enemies relentlessly target the house; ranged/dasher/turret switch to player only within 135px
      const useHouse = Boolean(
        this.house &&
          this.house.hp > 0 &&
          (e.kind === 'chaser' ||
            e.kind === 'bomb' ||
            e.kind === 'heavy' ||
            e.kind === 'juggernaut' ||
            e.kind === 'matryoshka' ||
            e.kind === 'matryoshkaMini' ||
            !nearestP ||
            distToPlayer > 135)
      );
      const tx = useHouse && this.house ? this.house.x : nearestP ? nearestP.x : COOP_ARENA_W / 2;
      const ty = useHouse && this.house ? this.house.y : nearestP ? nearestP.y : COOP_ARENA_H / 2;
      const dx = tx - e.x;
      const dy = ty - e.y;
      const dist = Math.hypot(dx, dy) || 1;
      const toTargetAng = Math.atan2(dy, dx);
      const effSpeed = e.speed * teamSlow;

      if (e.kind === 'chaser' || e.kind === 'bomb' || e.kind === 'matryoshka' || e.kind === 'matryoshkaMini') {
        const accel = e.kind === 'bomb' ? 5 : e.kind === 'matryoshkaMini' ? 8 : 6;
        e.vx = damp(e.vx, (dx / dist) * effSpeed, accel, dt);
        e.vy = damp(e.vy, (dy / dist) * effSpeed, accel, dt);
        const spinMult = e.kind === 'bomb' ? 0.65 : e.kind === 'matryoshkaMini' ? 2.4 : 1;
        e.angle += e.spin * spinMult * teamSlow * dt;
      } else if (e.kind === 'heavy' || e.kind === 'juggernaut') {
        const accel = e.kind === 'juggernaut' ? 3 : 4;
        e.vx = damp(e.vx, (dx / dist) * effSpeed, accel, dt);
        e.vy = damp(e.vy, (dy / dist) * effSpeed, accel, dt);
        e.angle = damp(e.angle, toTargetAng, e.kind === 'juggernaut' ? 2.2 : 3.5, dt);
      } else if (e.kind === 'dasher') {
        if (e.aiState === 'chase') {
          const flank = dist < 240 ? 0.55 : 0.25;
          const moveAng = toTargetAng + flank * (e.id % 2 === 0 ? 1 : -1);
          e.vx = damp(e.vx, Math.cos(moveAng) * effSpeed, 6, dt);
          e.vy = damp(e.vy, Math.sin(moveAng) * effSpeed, 6, dt);
          e.angle = toTargetAng + Math.PI / 4;
          if (e.atkCd <= 0 && dist < 390 && dist > 90 && this.activeTokens < this.maxTokens) {
            e.aiState = 'windup';
            e.stateTimer = 0.55;
            e.targetAngle = toTargetAng;
            e.hasToken = true;
            this.activeTokens += 1;
            this.events.push({ t: 'snd', k: 'telegraph' });
          }
        } else if (e.aiState === 'windup') {
          e.vx = damp(e.vx, 0, 12, dt);
          e.vy = damp(e.vy, 0, 12, dt);
          e.stateTimer -= dt;
          e.angle = e.targetAngle + Math.PI / 4;
          if (e.stateTimer <= 0) {
            e.aiState = 'dash';
            e.stateTimer = 0.28;
            e.vx = Math.cos(e.targetAngle) * 440 * teamSlow;
            e.vy = Math.sin(e.targetAngle) * 440 * teamSlow;
          }
        } else if (e.aiState === 'dash') {
          e.stateTimer -= dt;
          if (e.stateTimer <= 0) {
            e.aiState = 'recover';
            e.stateTimer = 0.35;
            this.releaseEnemyToken(e);
          }
        } else {
          e.vx = damp(e.vx, 0, 8, dt);
          e.vy = damp(e.vy, 0, 8, dt);
          e.stateTimer -= dt;
          if (e.stateTimer <= 0) {
            e.aiState = 'chase';
            e.atkCd = 2.0 + Math.random() * 0.9;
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
          const strafeAng = toTargetAng + (e.id % 2 === 0 ? Math.PI / 2 : -Math.PI / 2);
          moveVx = Math.cos(strafeAng) * effSpeed * 0.65;
          moveVy = Math.sin(strafeAng) * effSpeed * 0.65;
        }
        if (e.aiState === 'chase') {
          e.vx = damp(e.vx, moveVx, 5, dt);
          e.vy = damp(e.vy, moveVy, 5, dt);
          e.angle = toTargetAng;
          if (e.atkCd <= 0 && dist < 560 && this.activeTokens < this.maxTokens) {
            e.aiState = 'windup';
            e.stateTimer = 0.6;
            e.targetAngle = toTargetAng;
            e.hasToken = true;
            this.activeTokens += 1;
            this.events.push({ t: 'snd', k: 'telegraph' });
          }
        } else if (e.aiState === 'windup') {
          e.vx = damp(e.vx, 0, 10, dt);
          e.vy = damp(e.vy, 0, 10, dt);
          e.targetAngle = toTargetAng;
          e.angle = toTargetAng;
          e.stateTimer -= dt;
          if (e.stateTimer <= 0) {
            const bSpeed = 290;
            this.bullets.push({
              fromEnemy: true,
              fromTurret: false,
              ownerId: String(e.id),
              x: e.x + Math.cos(e.targetAngle) * (e.size * 0.5 + 6),
              y: e.y + Math.sin(e.targetAngle) * (e.size * 0.5 + 6),
              vx: Math.cos(e.targetAngle) * bSpeed,
              vy: Math.sin(e.targetAngle) * bSpeed,
              r: 6,
              dmg: Math.max(6, Math.round(12 * cfg.enemyDamageMult)),
              life: 2.6,
              pierce: 0,
              hits: new Set(),
              giant: false,
              fire: false,
              exp: false,
              flame: false,
              knockback: 0,
              splashR: 0,
              splashMult: 0,
              traveled: 0,
            });
            this.events.push({ t: 'snd', k: 'enemyShoot' });
            e.aiState = 'recover';
            e.stateTimer = 0.25;
            this.releaseEnemyToken(e);
          }
        } else {
          e.vx = damp(e.vx, moveVx * 0.4, 5, dt);
          e.vy = damp(e.vy, moveVy * 0.4, 5, dt);
          e.stateTimer -= dt;
          if (e.stateTimer <= 0) {
            e.aiState = 'chase';
            e.atkCd = 2.4 + Math.random() * 0.9;
          }
        }
      } else if (e.kind === 'turret') {
        if (e.aiState === 'chase') {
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
          e.angle = toTargetAng;
          if (e.atkCd <= 0 && dist < 580 && this.activeTokens < this.maxTokens) {
            e.aiState = 'windup';
            e.stateTimer = 0.65;
            e.vx = 0;
            e.vy = 0;
            e.targetAngle = toTargetAng;
            e.hasToken = true;
            this.activeTokens += 1;
            this.events.push({ t: 'snd', k: 'telegraph' });
          }
        } else if (e.aiState === 'windup') {
          e.vx = 0;
          e.vy = 0;
          e.targetAngle = toTargetAng;
          e.angle = toTargetAng;
          e.stateTimer -= dt;
          if (e.stateTimer <= 0) {
            this.bullets.push({
              fromEnemy: true,
              fromTurret: true,
              ownerId: String(e.id),
              x: e.x + Math.cos(e.targetAngle) * (e.size * 0.5 + 10),
              y: e.y + Math.sin(e.targetAngle) * (e.size * 0.5 + 10),
              vx: Math.cos(e.targetAngle) * TURRET_BULLET_SPEED,
              vy: Math.sin(e.targetAngle) * TURRET_BULLET_SPEED,
              r: 9.5,
              dmg: Math.max(8, Math.round(16 * cfg.enemyDamageMult)),
              life: 2.6,
              pierce: 0,
              hits: new Set(),
              giant: false,
              fire: false,
              exp: false,
              flame: false,
              knockback: 0,
              splashR: 0,
              splashMult: 0,
              traveled: 0,
            });
            this.events.push({ t: 'snd', k: 'enemyShoot' });
            e.aiState = 'recover';
            e.stateTimer = 0.5;
            this.releaseEnemyToken(e);
          }
        } else {
          e.vx = 0;
          e.vy = 0;
          e.stateTimer -= dt;
          if (e.stateTimer <= 0) {
            e.aiState = 'chase';
            e.atkCd = 2.6 + Math.random() * 0.8;
          }
        }
      }

      // Soft separation between cubes
      for (let j = i - 1; j >= 0; j--) {
        const o = this.enemies[j];
        if (!o) continue;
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

      e.x = clamp(e.x + e.vx * dt, ARENA_PADDING + e.size / 2, COOP_ARENA_W - ARENA_PADDING - e.size / 2);
      e.y = clamp(e.y + e.vy * dt, ARENA_PADDING + e.size / 2, COOP_ARENA_H - ARENA_PADDING - e.size / 2);

      // House contact
      const half = e.size * 0.5;
      if (this.house && this.house.hp > 0) {
        const hw = this.house.w * 0.5;
        const hh = this.house.h * 0.5;
        if (circleRectIntersect(e.x, e.y, half + 1, this.house.x, this.house.y, hw, hh)) {
          if (e.kind === 'bomb') {
            this.detonateBomb(e, this.hostId);
            if (this.status !== 'playing') return;
            continue;
          }
          if (e.houseCd <= 0) {
            e.houseCd = HOUSE_HIT_COOLDOWN;
            this.damageHouse(e.damage, e.id);
            if (this.status !== 'playing') return;
          }
          const pushedH = pushCircleOutOfRect(e.x, e.y, half, this.house.x, this.house.y, hw, hh);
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

      // Player contact (swept dash collision, 40% hit chance, max 3 targets, half-dmg recoil on survive)
      for (const p of alivePlayers) {
        if (p.hp <= 0 || !this.enemies.includes(e)) break;
        const pv = prevPos.get(p.id) ?? { x: p.x, y: p.y };
        const dashing = p.dashTimer > 0;
        const contactHit = dashing
          ? segmentCircleRectIntersect(pv.x, pv.y, p.x, p.y, PLAYER_CONFIG.radius + 1, e.x, e.y, half, half)
          : circleRectIntersect(p.x, p.y, PLAYER_CONFIG.radius + 1, e.x, e.y, half, half);
        if (!contactHit) continue;
        if (dashing) {
          if (p.dashDmgHits < DASH_MAX_TARGETS && !p.dashHits.has(e.id)) {
            p.dashHits.add(e.id);
            if (Math.random() < DASH_HIT_CHANCE) {
              p.dashDmgHits += 1;
              e.hp -= DASH_HIT_DAMAGE;
              e.hitFlash = 0.1;
              const bdx = e.x - p.x;
              const bdy = e.y - p.y;
              const bd = Math.hypot(bdx, bdy);
              const nx = bd > 0.01 ? bdx / bd : p.dashDirX;
              const ny = bd > 0.01 ? bdy / bd : p.dashDirY;
              const bounceDist = e.kind === 'juggernaut' ? 8 : e.kind === 'heavy' ? 14 : 22;
              e.x = clamp(e.x + nx * bounceDist, ARENA_PADDING + half, COOP_ARENA_W - ARENA_PADDING - half);
              e.y = clamp(e.y + ny * bounceDist, ARENA_PADDING + half, COOP_ARENA_H - ARENA_PADDING - half);
              const kb = e.kind === 'juggernaut' ? 80 : e.kind === 'heavy' ? 150 : DASH_KNOCKBACK;
              e.vx += nx * kb;
              e.vy += ny * kb;
              this.events.push({ t: 'burst', x: e.x, y: e.y, col: PALETTE.playerLight, n: 7 });
              this.events.push({ t: 'txt', x: e.x, y: e.y - half - 6, s: `−${DASH_HIT_DAMAGE}`, col: PALETTE.player });
              this.events.push({ t: 'shake', v: 0.18 });
              if (e.hp <= 0) {
                this.killEnemy(e, p.id, false, true);
                break;
              } else {
                this.events.push({ t: 'snd', k: 'hit' });
                this.damagePlayer(p, Math.max(1, Math.round(e.damage * 0.5)), e.x, e.y, true);
                if (this.status !== 'playing') return;
              }
            }
          }
        } else if (e.kind === 'bomb') {
          if (p.invuln <= 0) {
            this.detonateBomb(e, p.id);
            if (this.status !== 'playing') return;
            break;
          }
        } else {
          this.damagePlayer(p, e.damage, e.x, e.y);
          if (this.status !== 'playing') return;
        }
      }

      // Solid push-out between walking players and alive enemies (zero player-player push!)
      if (this.enemies.includes(e)) {
        for (const p of alivePlayers) {
          if (p.hp <= 0 || p.dashTimer > 0) continue;
          const pdx = e.x - p.x;
          const pdy = e.y - p.y;
          const pd = Math.hypot(pdx, pdy);
          const minDist = PLAYER_CONFIG.radius + e.size * 0.52;
          if (pd < minDist) {
            const nx = pd > 0.01 ? pdx / pd : Math.cos(e.id);
            const ny = pd > 0.01 ? pdy / pd : Math.sin(e.id);
            e.x = clamp(p.x + nx * minDist, ARENA_PADDING + half, COOP_ARENA_W - ARENA_PADDING - half);
            e.y = clamp(p.y + ny * minDist, ARENA_PADDING + half, COOP_ARENA_H - ARENA_PADDING - half);
            const vn = e.vx * nx + e.vy * ny;
            if (vn < 0) {
              e.vx -= vn * nx;
              e.vy -= vn * ny;
            }
          }
        }
      }
    }
  }

  getSummary(): RoomSummary {
    const host = this.players.get(this.hostId);
    return {
      code: this.code,
      name: this.name,
      hostNick: host?.nick ?? 'Хост',
      mode: this.mode,
      difficulty: this.difficulty,
      playerCount: this.players.size,
      maxPlayers: COOP_MAX_PLAYERS,
      status: this.status,
    };
  }

  getDetail(): RoomDetail {
    const players: CoopPlayerMeta[] = Array.from(this.players.values()).map((p) => ({
      id: p.id,
      nick: p.nick,
      style: p.style,
      weaponId: p.weaponId,
      ready: p.ready,
      isHost: p.id === this.hostId,
    }));
    return {
      ...this.getSummary(),
      hostId: this.hostId,
      customSettings: this.customSettings,
      players,
    };
  }

  takeSnapshot(): CoopSnapshot {
    const events = this.events.splice(0, this.events.length);
    const players: CoopPlayerSnap[] = Array.from(this.players.values()).map((p) => ({
      id: p.id,
      nick: p.nick,
      style: p.style,
      weaponId: p.weaponId,
      x: Math.round(p.x * 10) / 10,
      y: Math.round(p.y * 10) / 10,
      aim: Math.round(p.aim * 100) / 100,
      hp: Math.round(p.hp),
      maxHp: p.maxHp,
      ammo: p.ammo,
      maxAmmo: p.maxAmmo,
      reloading: p.reloading,
      reloadProg: p.reloading && p.reloadDur > 0 ? clamp(1 - p.reloadTimer / p.reloadDur, 0, 1) : 0,
      dashReady: p.dashCd <= 0,
      dashProg: clamp(1 - p.dashCd / PLAYER_CONFIG.dashCooldown, 0, 1),
      dashing: p.dashTimer > 0,
      invuln: p.invuln > 0,
      hitFlash: p.hitFlash > 0,
      respawnTimer: Math.max(0, Math.round(p.respawnTimer * 10) / 10),
      kills: p.kills,
      score: p.score,
      dmgTaken: Math.round(p.dmgTaken),
      dmg: Number(p.bulletDmg.toFixed(1)),
      multi: p.multi,
      pierce: p.pierce,
      crit: p.crit,
      buffs: p.buffs.map((b) => ({ ...b })),
      debuffs: p.debuffs.map((d) => ({ ...d })),
      upgrades: p.upgradeChoices,
      recoil: Number(p.recoil.toFixed(1)),
      muzzle: p.muzzle > 0 ? 1 : 0,
    }));
    const enemies: CoopEnemySnap[] = this.enemies.map((e) => ({
      id: e.id,
      kind: e.kind,
      x: Math.round(e.x),
      y: Math.round(e.y),
      size: e.size,
      angle: Math.round(e.angle * 100) / 100,
      hp: Math.round(e.hp),
      maxHp: e.maxHp,
      hit: e.hitFlash > 0,
      burning: e.burnTimer > 0,
      windup: e.aiState === 'windup',
    }));
    const bullets: CoopBulletSnap[] = this.bullets.map((b) => ({
      x: Math.round(b.x),
      y: Math.round(b.y),
      vx: Math.round(b.vx),
      vy: Math.round(b.vy),
      r: b.r,
      enemy: b.fromEnemy,
      ...(b.fromTurret ? { turret: true } : {}),
      ...(b.giant ? { giant: true } : {}),
      ...(b.fire ? { fire: true } : {}),
      ...(b.exp ? { exp: true } : {}),
      ...(b.flame ? { flame: true } : {}),
    }));
    const traps: CoopTrapSnap[] = this.traps.map((t) => ({
      id: t.id,
      kind: t.kind,
      x: Math.round(t.x),
      y: Math.round(t.y),
      r: t.r,
      armed: t.arm <= 0,
    }));
    const buffPickups: CoopBuffPickupSnap[] = this.buffPickups.map((b) => ({
      id: b.id,
      kind: b.kind,
      x: Math.round(b.x),
      y: Math.round(b.y),
      r: b.r,
    }));
    const pickups: CoopPickupSnap[] = this.pickups.map((m) => ({
      id: m.id,
      x: Math.round(m.x),
      y: Math.round(m.y),
      life: Math.round(m.life),
    }));
    const house: CoopHouseSnap | null = this.house
      ? {
          x: this.house.x,
          y: this.house.y,
          w: this.house.w,
          h: this.house.h,
          hp: Math.round(this.house.hp),
          maxHp: this.house.maxHp,
          hit: this.house.hit > 0,
          ang: Math.round(this.house.ang * 100) / 100,
          hasTurret: this.house.hasTurret,
          recoil: Number(this.house.recoil.toFixed(1)),
          muzzle: this.house.muzzle > 0 ? 1 : 0,
        }
      : null;
    const enemyBases: CoopEnemyBaseSnap[] = this.enemyBases.map((eb) => ({
      side: eb.side,
      x: eb.x,
      y: eb.y,
      w: eb.w,
      h: eb.h,
      hp: Math.round(eb.hp),
      maxHp: eb.maxHp,
      hit: eb.hit > 0,
      spawnT: Number(eb.spawnT.toFixed(2)),
      spawnInt: eb.spawnInt,
      turretRange: eb.turretRange,
      turrets: eb.turrets.map((t) => ({
        oy: t.oy,
        ang: Math.round(t.ang * 100) / 100,
        inR: t.inR,
        recoil: Number(t.recoil.toFixed(1)),
        muzzle: t.muzzle > 0 ? 1 : 0,
      })),
    }));
    return {
      status: this.status,
      mode: this.mode,
      difficulty: this.difficulty,
      w: COOP_ARENA_W,
      h: COOP_ARENA_H,
      score: this.score,
      kills: this.kills,
      wave: this.wave,
      elapsed: Math.round(this.elapsed * 10) / 10,
      combo: this.combo,
      victory: this.victory,
      players,
      enemies,
      bullets,
      traps,
      buffPickups,
      pickups,
      house,
      enemyBases,
      events,
    };
  }
}

import type { AdminOverrides, GameLogEntry } from './adminConsole';

export type GamePhase = 'title' | 'playing' | 'paused' | 'upgrade' | 'gameover';

export type ThemeMode = 'light' | 'dark';

export type VisualThemeId = 'classic' | 'newyear' | 'halloween' | 'meme';

export type GameMode = 'survival' | 'defense' | 'attack';

export type PlayerEyeStyle =
  | 'classic'
  | 'focused'
  | 'happy'
  | 'sleepy'
  | 'star'
  | 'cross'
  | 'visor';

export interface PlayerStyle {
  color: string;
  eyeStyle: PlayerEyeStyle;
}

export type WeaponId =
  | 'pistol'
  | 'smg'
  | 'shotgun'
  | 'sniper'
  | 'revolver'
  | 'twin'
  | 'minigun'
  | 'flamethrower'
  | 'grenade';

export interface WeaponSpec {
  id: WeaponId;
  name: string;
  feature: string;
  costCi: number;
  damage: number;
  pellets: number;
  maxAmmo: number;
  fireInterval: number;
  reloadDuration: number;
  bulletSpeed: number;
  bulletRadius: number;
  spread: number;
  pierce: number;
  maxRange?: number;
  recoilKick: number;
  knockback?: number;
  splashRadius?: number;
  splashMult?: number;
  isFlame?: boolean;
  multishotMaxLevel?: number;
  magazineMaxLevel?: number;
  magazineBonusPerLevel?: number;
  accent: string;
}

export interface WeaponProgress {
  unlocked: WeaponId[];
  equipped: WeaponId;
}

export interface EnemyBaseTurretState {
  offsetY: number;
  angle: number;
  cooldown: number;
  recoil: number;
  muzzleTimer: number;
  inRange: boolean;
}

export interface EnemyBaseState {
  side: 'left' | 'right';
  x: number;
  y: number;
  width: number;
  height: number;
  hp: number;
  maxHp: number;
  hitFlashTimer: number;
  spawnTimer: number;
  spawnInterval: number;
  spawnIndex: number;
  turretRange: number;
  turrets: [EnemyBaseTurretState, EnemyBaseTurretState];
}

export interface HouseState {
  x: number;
  y: number;
  width: number;
  height: number;
  hp: number;
  maxHp: number;
  hitFlashTimer: number;
  turretAngle: number;
  turretCooldown: number;
  turretRecoil: number;
  turretMuzzleTimer: number;
  hasTurret: boolean;
  attackerOrder?: number[];
}

export type DifficultyId = 'easy' | 'normal' | 'hard' | 'impossible' | 'custom';

export interface CustomDifficultySettings {
  enemySpeedMult: number;
  enemyHpMult: number;
  enemyDamageMult: number;
  spawnIntervalMult: number;
  maxTraps: number;
  trapSpawnInterval: number;
  playerMaxHp: number;
  houseMaxHp: number;
  houseTurretEnabled: boolean;
  enemyBaseMaxHp: number;
  playerSpeedMult: number;
  bombsEnabled: boolean;
  bombShotExplodeChance: number;
  buffsEnabled: boolean;
}

export interface DifficultyConfig {
  id: DifficultyId;
  label: string;
  enemySpeedMult: number;
  enemyHpMult: number;
  enemyDamageMult: number;
  spawnIntervalMult: number;
  scoreMult: number;
  maxTraps: number;
  trapSpawnInterval: number;
  playerMaxHp?: number;
  houseMaxHp?: number;
  houseTurretEnabled?: boolean;
  enemyBaseMaxHp?: number;
  playerSpeedMult?: number;
  bombsEnabled?: boolean;
  bombShotExplodeChance?: number;
  buffsEnabled?: boolean;
}

export type TrapKind =
  | 'slowFire'
  | 'vulnerable'
  | 'sluggish'
  | 'inverted'
  | 'darkness'
  | 'burn'
  | 'doubleVision'
  | 'jammed'
  | 'slippery';

export interface Trap {
  id: number;
  kind: TrapKind;
  x: number;
  y: number;
  radius: number;
  armTimer: number;
  life: number;
  maxLife: number;
  pulsePhase: number;
}

export interface ActiveDebuff {
  kind: TrapKind;
  timer: number;
  maxTimer: number;
  tickTimer?: number;
}

export type BuffKind =
  | 'bonusDamage'
  | 'giantBullet'
  | 'slowEnemies'
  | 'damageShield'
  | 'rapidFire'
  | 'explosiveShots'
  | 'fireShots'
  | 'lightning'
  | 'tank'
  | 'vampirism';

export interface BuffPickup {
  id: number;
  kind: BuffKind;
  x: number;
  y: number;
  radius: number;
  life: number;
  maxLife: number;
  pulsePhase: number;
}

export interface ActiveBuff {
  kind: BuffKind;
  timer: number;
  maxTimer: number;
}

export type UpgradeId =
  | 'damage'
  | 'fireRate'
  | 'multishot'
  | 'magazine'
  | 'reload'
  | 'pierce'
  | 'vitality'
  | 'crit';

export interface UpgradeLevels {
  damage: number;
  fireRate: number;
  multishot: number;
  magazine: number;
  reload: number;
  pierce: number;
  vitality: number;
  crit: number;
}

export interface UpgradeChoice {
  id: UpgradeId;
  title: string;
  effectText: string;
  currentLevel: number;
  maxLevel: number;
  accent: string;
}

export type CubeKind =
  | 'chaser'
  | 'dasher'
  | 'heavy'
  | 'ranged'
  | 'turret'
  | 'bomb'
  | 'juggernaut'
  | 'matryoshka'
  | 'matryoshkaMini';

export type EnemyState = 'chase' | 'windup' | 'dash' | 'recover';

export interface Player {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  aimAngle: number;
  hp: number;
  maxHp: number;
  ammo: number;
  maxAmmo: number;
  reloading: boolean;
  reloadTimer: number;
  reloadDuration: number;
  autoReloadDelay: number;
  fireCooldown: number;
  dashTimer: number;
  dashCooldown: number;
  dashDirX: number;
  dashDirY: number;
  dashHitIds: number[];
  dashDamageHits: number;
  invulnTimer: number;
  recoilOffset: number;
  muzzleFlashTimer: number;
  scaleX: number;
  scaleY: number;
  hitFlashTimer: number;
  ghostHp: number;
  bulletDamage: number;
  fireInterval: number;
  multishot: number;
  pierce: number;
  critChance: number;
  upgrades: UpgradeLevels;
}

export interface Bullet {
  active: boolean;
  fromEnemy: boolean;
  fromTurret?: boolean;
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  damage: number;
  life: number;
  pierceLeft: number;
  hitIds: number[];
  giant?: boolean;
  explosive?: boolean;
  fire?: boolean;
  maxDist?: number;
  traveled?: number;
  ownerId?: number;
  knockback?: number;
  splashRadius?: number;
  splashMult?: number;
  flame?: boolean;
  sourceWeapon?: WeaponId;
}

export interface CubeEnemy {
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
  hitFlashTimer: number;
  burnTimer: number;
  burnTickTimer: number;
  burnFromFlame?: boolean;
  state: EnemyState;
  stateTimer: number;
  targetAngle: number;
  attackCooldown: number;
  houseHitCooldown?: number;
  hasToken: boolean;
  scale: number;
  dying: boolean;
  deathTimer: number;
}

export interface Pickup {
  id: number;
  kind: 'medkit';
  x: number;
  y: number;
  life: number;
  maxLife: number;
  bobPhase: number;
}

export interface Particle {
  active: boolean;
  kind: 'square' | 'circle' | 'ring' | 'shell' | 'spark';
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  angle: number;
  spin: number;
  color: string;
  life: number;
  maxLife: number;
  gravity: number;
  strokeOnly: boolean;
}

export interface LightningArc {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  life: number;
  maxLife: number;
  seed: number;
}

export interface FloatingText {
  active: boolean;
  x: number;
  y: number;
  vy: number;
  text: string;
  color: string;
  life: number;
  maxLife: number;
  scale: number;
}

export interface Afterimage {
  active: boolean;
  x: number;
  y: number;
  radius: number;
  life: number;
  maxLife: number;
}

export interface AmbientCube {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  angle: number;
  spin: number;
  color: string;
  alpha: number;
}

export interface InputState {
  up: boolean;
  down: boolean;
  left: boolean;
  right: boolean;
  shootHeld: boolean;
  shootJustPressed: boolean;
  reloadJustPressed: boolean;
  dashJustPressed: boolean;
  aimWorldX: number;
  aimWorldY: number;
}

export interface SoundEvent {
  type:
    | 'shoot'
    | 'empty'
    | 'reloadStart'
    | 'reloadComplete'
    | 'hit'
    | 'kill'
    | 'heavyKill'
    | 'dash'
    | 'playerHurt'
    | 'medkit'
    | 'telegraph'
    | 'enemyShoot'
    | 'waveUp'
    | 'upgradePick'
    | 'trapHit'
    | 'buffPick'
    | 'bombExplode'
    | 'gameOver';
  intensity?: number;
  combo?: number;
}

export interface GameState {
  phase: GamePhase;
  mode: GameMode;
  weaponId: WeaponId;
  house: HouseState | null;
  enemyBases: EnemyBaseState[];
  respawnTimer: number;
  difficulty: DifficultyId;
  customSettings: CustomDifficultySettings;
  score: number;
  bestScore: number;
  kills: number;
  wave: number;
  elapsedTime: number;
  combo: number;
  comboTimer: number;
  hitstopTimer: number;
  shakeTrauma: number;
  spawnTimer: number;
  juggernautSpawnTimer: number;
  trapSpawnTimer: number;
  buffSpawnTimer: number;
  waveBannerTimer: number;
  nextEnemyId: number;
  nextPickupId: number;
  nextTrapId: number;
  nextBuffId: number;
  activeTokens: number;
  maxTokens: number;
  gameOverBeatTimer: number;
  killsSinceMedkit: number;
  player: Player;
  enemies: CubeEnemy[];
  bullets: Bullet[];
  pickups: Pickup[];
  traps: Trap[];
  buffPickups: BuffPickup[];
  debuffs: ActiveDebuff[];
  buffs: ActiveBuff[];
  particles: Particle[];
  particleCursor: number;
  texts: FloatingText[];
  textCursor: number;
  afterimages: Afterimage[];
  afterimageCursor: number;
  lightningArcs: LightningArc[];
  ambientCubes: AmbientCube[];
  width: number;
  height: number;
  pendingSounds: SoundEvent[];
  damageTaken: number;
  shotsFired: number;
  shotsHit: number;
  maxCombo: number;
  upgradeChoices: UpgradeChoice[];
  endSnapshot: EndRunSnapshot | null;
  pendingAchievements: AchievementEvent[];
  darknessKillStreak: number;
  adminOverrides?: AdminOverrides;
  adminTainted: boolean;
  logs: GameLogEntry[];
}

export interface EndRunSnapshot {
  runId: string;
  score: number;
  bestScore: number;
  isNewBest: boolean;
  kills: number;
  wave: number;
  elapsedTime: number;
  accuracy: number;
  shotsFired: number;
  shotsHit: number;
  damageTaken: number;
  maxCombo: number;
  mode: GameMode;
  difficulty: DifficultyId;
  victory?: boolean;
  adminTainted?: boolean;
  playedAt: number;
}

export interface RecentGameEntry {
  id: string;
  score: number;
  wave: number;
  kills: number;
  elapsedTime: number;
  accuracy: number;
  mode?: GameMode;
  difficulty: DifficultyId;
  playedAt: number;
}

export interface HudSnapshot {
  phase: GamePhase;
  mode: GameMode;
  weaponId: WeaponId;
  houseHp: number;
  houseMaxHp: number;
  enemyBaseHp: number;
  enemyBaseMaxHp: number;
  enemyBasesAlive: number;
  respawnTimer: number;
  difficulty: DifficultyId;
  score: number;
  bestScore: number;
  kills: number;
  wave: number;
  combo: number;
  hp: number;
  maxHp: number;
  ghostHp: number;
  ammo: number;
  maxAmmo: number;
  reloading: boolean;
  reloadProgress: number;
  dashReady: boolean;
  dashProgress: number;
  waveBannerVisible: boolean;
  bulletDamage: number;
  multishot: number;
  pierce: number;
  critChance: number;
  debuffs: ActiveDebuff[];
  buffs: ActiveBuff[];
  upgradeChoices: UpgradeChoice[];
  endSnapshot: EndRunSnapshot | null;
  adminTainted: boolean;
}

export interface WaveConfig {
  wave: number;
  spawnInterval: number;
  maxEnemies: number;
  speedMult: number;
  hpBonus: number;
  maxTokens: number;
  weights: Record<CubeKind, number>;
}

export type AchievementStatKey =
  | 'kills'
  | 'medkitHeal'
  | 'buffsCollected'
  | 'debuffsCollected'
  | 'dashKills';

export type OneTimeAchievementId =
  | 'destroyBase'
  | 'absurdDeath'
  | 'bigDaddy'
  | 'matryoshkaDash'
  | 'bombDeath'
  | 'fastDeath'
  | 'combo15'
  | 'untouchedHouse'
  | 'clutchKill'
  | 'moleMode';

export type AchievementEvent =
  | { type: 'stat'; stat: AchievementStatKey; amount: number }
  | { type: 'unlock'; id: OneTimeAchievementId };

export interface AchievementProgress {
  stats: Record<AchievementStatKey, number>;
  unlocked: Partial<Record<OneTimeAchievementId, number>>;
}

export interface AchievementToast {
  uid: string;
  title: string;
  subtitle: string;
  accent: string;
  tierLabel?: string;
  pointsCi?: number;
}


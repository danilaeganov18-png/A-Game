import type {
  ActiveBuff,
  ActiveDebuff,
  BuffKind,
  CubeKind,
  CustomDifficultySettings,
  DifficultyId,
  GameMode,
  PlayerStyle,
  TrapKind,
  UpgradeChoice,
  UpgradeId,
  WeaponId,
} from './types';

export const COOP_ARENA_W = 1200;
export const COOP_ARENA_H = 760;
export const COOP_MAX_PLAYERS = 4;
export const COOP_MAX_ROOMS = 32;
export const COOP_RESPAWN_TIME_SURVIVAL = 5.0;

export type RoomStatus = 'waiting' | 'playing' | 'gameover';

export interface CoopPlayerMeta {
  id: string;
  nick: string;
  style: PlayerStyle;
  weaponId: WeaponId;
  ready: boolean;
  isHost: boolean;
}

export interface RoomSummary {
  code: string;
  name: string;
  hostNick: string;
  mode: GameMode;
  difficulty: DifficultyId;
  playerCount: number;
  maxPlayers: number;
  status: RoomStatus;
}

export interface RoomDetail extends RoomSummary {
  hostId: string;
  customSettings: CustomDifficultySettings;
  players: CoopPlayerMeta[];
}

export interface CoopInputPayload {
  up: boolean;
  down: boolean;
  left: boolean;
  right: boolean;
  aimX: number;
  aimY: number;
  shoot: boolean;
  reload: boolean;
  dash: boolean;
}

export interface CoopPlayerSnap {
  id: string;
  nick: string;
  style: PlayerStyle;
  weaponId: WeaponId;
  x: number;
  y: number;
  aim: number;
  hp: number;
  maxHp: number;
  ammo: number;
  maxAmmo: number;
  reloading: boolean;
  reloadProg: number;
  dashReady: boolean;
  dashProg: number;
  dashing: boolean;
  invuln: boolean;
  hitFlash: boolean;
  respawnTimer: number;
  kills: number;
  score: number;
  dmgTaken: number;
  dmg: number;
  multi: number;
  pierce: number;
  crit: number;
  buffs: ActiveBuff[];
  debuffs: ActiveDebuff[];
  upgrades: UpgradeChoice[];
  recoil?: number;
  muzzle?: number;
}

export interface CoopEnemySnap {
  id: number;
  kind: CubeKind;
  x: number;
  y: number;
  size: number;
  angle: number;
  hp: number;
  maxHp: number;
  hit: boolean;
  burning: boolean;
  windup: boolean;
}

export interface CoopBulletSnap {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  enemy: boolean;
  turret?: boolean;
  giant?: boolean;
  fire?: boolean;
  exp?: boolean;
  flame?: boolean;
}

export interface CoopTrapSnap {
  id: number;
  kind: TrapKind;
  x: number;
  y: number;
  r: number;
  armed: boolean;
}

export interface CoopBuffPickupSnap {
  id: number;
  kind: BuffKind;
  x: number;
  y: number;
  r: number;
}

export interface CoopPickupSnap {
  id: number;
  x: number;
  y: number;
  life: number;
}

export interface CoopHouseSnap {
  x: number;
  y: number;
  w: number;
  h: number;
  hp: number;
  maxHp: number;
  hit: boolean;
  ang: number;
  hasTurret: boolean;
  recoil?: number;
  muzzle?: number;
}

export interface CoopEnemyBaseSnap {
  side: 'left' | 'right';
  x: number;
  y: number;
  w: number;
  h: number;
  hp: number;
  maxHp: number;
  hit: boolean;
  spawnT?: number;
  spawnInt?: number;
  turretRange?: number;
  turrets: Array<{ oy: number; ang: number; inR: boolean; recoil?: number; muzzle?: number }>;
}

export type CoopEvent =
  | { t: 'burst'; x: number; y: number; col: string; n: number }
  | { t: 'ring'; x: number; y: number; r: number; col: string }
  | { t: 'txt'; x: number; y: number; s: string; col: string }
  | { t: 'arc'; x1: number; y1: number; x2: number; y2: number }
  | { t: 'shake'; v: number }
  | {
      t: 'snd';
      k:
        | 'shoot'
        | 'kill'
        | 'heavyKill'
        | 'hurt'
        | 'dash'
        | 'bomb'
        | 'buff'
        | 'trap'
        | 'wave'
        | 'medkit'
        | 'over'
        | 'empty'
        | 'reloadStart'
        | 'reloadDone'
        | 'hit'
        | 'telegraph'
        | 'enemyShoot'
        | 'upgrade';
      c?: number;
    };

export interface CoopSnapshot {
  status: RoomStatus;
  mode: GameMode;
  difficulty: DifficultyId;
  w: number;
  h: number;
  score: number;
  kills: number;
  wave: number;
  elapsed: number;
  combo: number;
  victory: boolean;
  players: CoopPlayerSnap[];
  enemies: CoopEnemySnap[];
  bullets: CoopBulletSnap[];
  traps: CoopTrapSnap[];
  buffPickups: CoopBuffPickupSnap[];
  pickups: CoopPickupSnap[];
  house: CoopHouseSnap | null;
  enemyBases: CoopEnemyBaseSnap[];
  events: CoopEvent[];
}

export interface CoopGameOverPlayer {
  id: string;
  nick: string;
  color: string;
  kills: number;
  score: number;
  dmgTaken: number;
}

export interface CoopGameOverPayload {
  victory: boolean;
  mode: GameMode;
  difficulty: DifficultyId;
  score: number;
  kills: number;
  wave: number;
  elapsed: number;
  players: CoopGameOverPlayer[];
}

export type ClientNetMsg =
  | { type: 'hello'; nick?: string; style?: PlayerStyle; weaponId?: WeaponId }
  | { type: 'lobby:subscribe' }
  | {
      type: 'room:create';
      name?: string;
      mode?: GameMode;
      difficulty?: DifficultyId;
      customSettings?: Partial<CustomDifficultySettings>;
      nick?: string;
      style?: PlayerStyle;
      weaponId?: WeaponId;
    }
  | {
      type: 'room:join';
      code: string;
      nick?: string;
      style?: PlayerStyle;
      weaponId?: WeaponId;
    }
  | { type: 'room:leave' }
  | {
      type: 'room:update';
      mode?: GameMode;
      difficulty?: DifficultyId;
      customSettings?: Partial<CustomDifficultySettings>;
    }
  | { type: 'coop:ready'; ready: boolean }
  | { type: 'room:start' }
  | { type: 'room:returnLobby' }
  | { type: 'coop:input'; input: Partial<CoopInputPayload> }
  | { type: 'coop:pickUpgrade'; id: UpgradeId };

export type ServerNetMsg =
  | { type: 'welcome'; playerId: string }
  | { type: 'lobby:list'; rooms: RoomSummary[] }
  | { type: 'room:state'; room: RoomDetail }
  | { type: 'room:left' }
  | { type: 'room:error'; message: string }
  | { type: 'coop:snapshot'; snap: CoopSnapshot }
  | { type: 'coop:gameover'; summary: CoopGameOverPayload };

export function sanitizeNickname(raw: unknown, fallback = 'Игрок'): string {
  if (typeof raw !== 'string') return fallback;
  const cleaned = raw.replace(/[\u0000-\u001F\u007F<>]/g, '').trim().slice(0, 16);
  return cleaned.length > 0 ? cleaned : fallback;
}

export function sanitizeRoomName(raw: unknown, hostNick: string): string {
  if (typeof raw !== 'string') return `Игра ${hostNick}`.slice(0, 26);
  const cleaned = raw.replace(/[\u0000-\u001F\u007F<>]/g, '').trim().slice(0, 26);
  return cleaned.length > 0 ? cleaned : `Игра ${hostNick}`.slice(0, 26);
}

export function sanitizeRoomCode(raw: unknown): string {
  if (typeof raw !== 'string') return '';
  return raw.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 6);
}

export function sanitizeGameMode(raw: unknown): GameMode {
  if (raw === 'defense' || raw === 'attack') return raw;
  return 'survival';
}

export function sanitizeDifficulty(raw: unknown): DifficultyId {
  if (raw === 'easy' || raw === 'normal' || raw === 'hard' || raw === 'impossible' || raw === 'custom') {
    return raw;
  }
  return 'normal';
}

export function sanitizeCoopInput(raw: unknown): CoopInputPayload {
  const o = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;
  const aimX = typeof o.aimX === 'number' && Number.isFinite(o.aimX) ? Math.max(0, Math.min(COOP_ARENA_W, o.aimX)) : COOP_ARENA_W / 2;
  const aimY = typeof o.aimY === 'number' && Number.isFinite(o.aimY) ? Math.max(0, Math.min(COOP_ARENA_H, o.aimY)) : COOP_ARENA_H / 2;
  return {
    up: Boolean(o.up),
    down: Boolean(o.down),
    left: Boolean(o.left),
    right: Boolean(o.right),
    aimX,
    aimY,
    shoot: Boolean(o.shoot),
    reload: Boolean(o.reload),
    dash: Boolean(o.dash),
  };
}

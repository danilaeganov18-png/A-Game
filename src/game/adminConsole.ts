export const ADMIN_LOGIN = 'admin';
export const ADMIN_PASS = 'pass';
export const STORAGE_GAME_LOGS_KEY = 'circle_vs_cubes_logs_v1';
export const MAX_GAME_LOGS = 250;

export type GameLogLevel = 'info' | 'warn' | 'error';

export interface GameLogEntry {
  ts: string;
  level: GameLogLevel;
  msg: string;
}

export interface AdminOverrides {
  enabled: boolean;
  playerMaxHp?: number;
  playerSpeed?: number;
  playerDamage?: number;
  fireInterval?: number;
  multishot?: number;
  maxAmmo?: number;
  reloadDuration?: number;
  critChancePct?: number;
  enemyHpMult?: number;
  enemySpeedMult?: number;
  enemyDamageMult?: number;
  spawnInterval?: number;
  buffSpawnInterval?: number;
  trapSpawnInterval?: number;
  maxTraps?: number;
  houseMaxHp?: number;
  enemyBaseMaxHp?: number;
  scoreMult?: number;
}

export const DEFAULT_ADMIN_OVERRIDES: AdminOverrides = {
  enabled: false,
};

export interface AdminFieldDef {
  key: Exclude<keyof AdminOverrides, 'enabled'>;
  label: string;
  hint: string;
}

export const ADMIN_OVERRIDE_FIELDS: ReadonlyArray<AdminFieldDef> = [
  { key: 'playerMaxHp', label: 'Макс. HP игрока', hint: 'обычно 100' },
  { key: 'playerSpeed', label: 'Скорость игрока', hint: 'обычно 330' },
  { key: 'playerDamage', label: 'Базовый урон пули', hint: 'обычно 1' },
  { key: 'fireInterval', label: 'Интервал стрельбы (с)', hint: 'обычно 0.135' },
  { key: 'multishot', label: 'Пуль в залпе', hint: 'обычно 1' },
  { key: 'maxAmmo', label: 'Магазин', hint: 'обычно 12' },
  { key: 'reloadDuration', label: 'Перезарядка (с)', hint: 'обычно 1.15' },
  { key: 'critChancePct', label: 'Шанс крита (%)', hint: 'обычно 2' },
  { key: 'enemyHpMult', label: 'Множ. HP врагов', hint: 'обычно 1' },
  { key: 'enemySpeedMult', label: 'Множ. скорости врагов', hint: 'обычно 1' },
  { key: 'enemyDamageMult', label: 'Множ. урона врагов', hint: 'обычно 1' },
  { key: 'spawnInterval', label: 'Интервал спавна врагов (с)', hint: 'обычно 1.2' },
  { key: 'buffSpawnInterval', label: 'Интервал баффов (с)', hint: 'обычно 10.5' },
  { key: 'trapSpawnInterval', label: 'Интервал ловушек (с)', hint: 'обычно 7' },
  { key: 'maxTraps', label: 'Макс. ловушек', hint: 'обычно 3' },
  { key: 'houseMaxHp', label: 'HP базы (Защита)', hint: 'обычно 1000' },
  { key: 'enemyBaseMaxHp', label: 'HP базы врага (Атака)', hint: 'обычно 1500' },
  { key: 'scoreMult', label: 'Множитель очков', hint: 'обычно 1' },
];

export function checkAdminCredentials(login: string, password: string): boolean {
  return login.trim() === ADMIN_LOGIN && password === ADMIN_PASS;
}

export function parseAdminNumber(raw: string): number | undefined {
  const s = raw.trim().replace(',', '.').toLowerCase();
  if (!s) return undefined;
  if (s === 'inf' || s === 'infinity' || s === '∞' || s === '+inf' || s === '+infinity') {
    return Infinity;
  }
  const n = Number(s);
  if (Number.isNaN(n)) return undefined;
  return n < 0 ? 0 : n;
}

export function formatAdminNumber(value: number | undefined): string {
  if (value === undefined) return '';
  if (value === Infinity) return 'Infinity';
  return String(value);
}

export function evaluateOverrideWarnings(o: AdminOverrides): string[] {
  if (!o.enabled) return [];
  const warnings: string[] = [];

  if (o.playerMaxHp !== undefined && (o.playerMaxHp === 0 || !Number.isFinite(o.playerMaxHp))) {
    warnings.push('Макс. HP игрока = 0 или ∞ — возможна мгновенная смерть или NaN в полосе здоровья.');
  }
  if (o.playerSpeed !== undefined && (o.playerSpeed === 0 || !Number.isFinite(o.playerSpeed) || o.playerSpeed > 2500)) {
    warnings.push('Скорость игрока экстремальная — персонаж может не двигаться или вылетать за кадр.');
  }
  if (o.playerDamage !== undefined && !Number.isFinite(o.playerDamage)) {
    warnings.push('Урон пули = ∞ — возможны переполнения при расчёте крита и сплеша.');
  }
  if (o.fireInterval !== undefined && o.fireInterval <= 0.015) {
    warnings.push('Интервал стрельбы слишком мал — игра может проседать из-за огромного числа пуль.');
  }
  if (o.multishot !== undefined && (o.multishot >= 20 || !Number.isFinite(o.multishot))) {
    warnings.push('Пуль в залпе ≥ 20 или ∞ — возможно сильное зависание при выстреле.');
  }
  if (o.maxAmmo !== undefined && (o.maxAmmo === 0 || !Number.isFinite(o.maxAmmo))) {
    warnings.push('Магазин = 0 или ∞ — стрельба или перезарядка могут зациклиться.');
  }
  if (o.reloadDuration !== undefined && (!Number.isFinite(o.reloadDuration) || o.reloadDuration === 0)) {
    warnings.push('Перезарядка = 0 или ∞ — индикатор перезарядки может сломаться или зависнуть навсегда.');
  }
  if (o.critChancePct !== undefined && !Number.isFinite(o.critChancePct)) {
    warnings.push('Шанс крита = ∞ — каждый выстрел будет критическим.');
  }
  if (o.enemyHpMult !== undefined && (o.enemyHpMult === 0 || !Number.isFinite(o.enemyHpMult))) {
    warnings.push('Множитель HP врагов = 0 или ∞ — враги могут стать бессмертными или умирать мгновенно.');
  }
  if (o.enemySpeedMult !== undefined && (o.enemySpeedMult > 10 || !Number.isFinite(o.enemySpeedMult))) {
    warnings.push('Скорость врагов экстремальная — кубы могут телепортироваться сквозь стены.');
  }
  if (o.spawnInterval !== undefined && o.spawnInterval <= 0.05) {
    warnings.push('Интервал спавна врагов ≤ 0.05с — мгновенная перегрузка и зависание сеанса.');
  }
  if (o.buffSpawnInterval !== undefined && o.buffSpawnInterval <= 0.25) {
    warnings.push('Интервал спавна баффов слишком мал — поле быстро заполнится.');
  }
  if (o.trapSpawnInterval !== undefined && o.trapSpawnInterval <= 0.25) {
    warnings.push('Интервал спавна ловушек слишком мал — возможна перегрузка поля.');
  }
  if (o.maxTraps !== undefined && (o.maxTraps >= 30 || !Number.isFinite(o.maxTraps))) {
    warnings.push('Макс. ловушек ≥ 30 или ∞ — сильное падение FPS.');
  }
  if (o.houseMaxHp !== undefined && (o.houseMaxHp === 0 || !Number.isFinite(o.houseMaxHp))) {
    warnings.push('HP базы = 0 или ∞ — режим «Защита базы» может завершиться сразу или стать вечным.');
  }
  if (o.enemyBaseMaxHp !== undefined && (o.enemyBaseMaxHp === 0 || !Number.isFinite(o.enemyBaseMaxHp))) {
    warnings.push('HP базы врага = 0 или ∞ — режим «Атака базы» может мгновенно закончиться или зависнуть.');
  }
  if (o.scoreMult !== undefined && (o.scoreMult === 0 || !Number.isFinite(o.scoreMult))) {
    warnings.push('Множитель очков = 0 или ∞ — рекорд может стать Infinity или не засчитаться.');
  }

  return warnings;
}

export function formatElapsedTs(elapsedSec: number): string {
  const safe = Math.max(0, Number.isFinite(elapsedSec) ? elapsedSec : 0);
  const mm = String(Math.floor(safe / 60)).padStart(2, '0');
  const ss = String(Math.floor(safe % 60)).padStart(2, '0');
  const tenth = Math.floor((safe % 1) * 10);
  return `${mm}:${ss}.${tenth}`;
}

export function appendGameLog(
  logs: GameLogEntry[],
  elapsedSec: number,
  level: GameLogLevel,
  msg: string
): GameLogEntry[] {
  const entry: GameLogEntry = { ts: formatElapsedTs(elapsedSec), level, msg };
  if (logs.length >= MAX_GAME_LOGS) {
    logs.splice(0, logs.length - MAX_GAME_LOGS + 1);
  }
  logs.push(entry);
  return logs;
}

export function loadLastGameLogs(): GameLogEntry[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_GAME_LOGS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter(
        (x): x is GameLogEntry =>
          x && typeof x.ts === 'string' && typeof x.msg === 'string' &&
          (x.level === 'info' || x.level === 'warn' || x.level === 'error')
      )
      .slice(-MAX_GAME_LOGS);
  } catch {
    return [];
  }
}

export function saveLastGameLogs(logs: GameLogEntry[]): void {
  try {
    window.localStorage.setItem(STORAGE_GAME_LOGS_KEY, JSON.stringify(logs.slice(-MAX_GAME_LOGS)));
  } catch {
    // Ignore storage quota / privacy mode
  }
}

export function formatLogsAsText(logs: GameLogEntry[]): string {
  if (logs.length === 0) return 'Логов пока нет. Сыграйте хотя бы один раунд.';
  return logs.map((e) => `[${e.ts}] [${e.level.toUpperCase()}] ${e.msg}`).join('\n');
}

export const STORAGE_ADMIN_AUTH_KEY = 'circle_vs_cubes_admin_auth_v1';
export const ADMIN_REAUTH_EVERY = 3;

export interface AdminAuthState {
  verified: boolean;
  usesSinceAuth: number;
}

export function loadAdminAuthState(): AdminAuthState {
  try {
    const raw = window.localStorage.getItem(STORAGE_ADMIN_AUTH_KEY);
    if (!raw) return { verified: false, usesSinceAuth: ADMIN_REAUTH_EVERY };
    const parsed = JSON.parse(raw);
    const verified = Boolean(parsed?.verified);
    const usesRaw = typeof parsed?.usesSinceAuth === 'number' && Number.isFinite(parsed.usesSinceAuth)
      ? Math.max(0, Math.floor(parsed.usesSinceAuth))
      : ADMIN_REAUTH_EVERY;
    return { verified, usesSinceAuth: usesRaw };
  } catch {
    return { verified: false, usesSinceAuth: ADMIN_REAUTH_EVERY };
  }
}

export function saveAdminAuthState(next: AdminAuthState): void {
  try {
    window.localStorage.setItem(STORAGE_ADMIN_AUTH_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage quota / privacy mode
  }
}

export function consumeAdminEntry(current: AdminAuthState): {
  unlocked: boolean;
  next: AdminAuthState;
} {
  if (!current.verified || current.usesSinceAuth >= ADMIN_REAUTH_EVERY) {
    return {
      unlocked: false,
      next: { verified: false, usesSinceAuth: ADMIN_REAUTH_EVERY },
    };
  }
  const next: AdminAuthState = {
    verified: true,
    usesSinceAuth: current.usesSinceAuth + 1,
  };
  return { unlocked: true, next };
}

export function completeAdminVerification(): AdminAuthState {
  return { verified: true, usesSinceAuth: 1 };
}

export function clearAdminVerification(): AdminAuthState {
  return { verified: false, usesSinceAuth: ADMIN_REAUTH_EVERY };
}

export function hasActiveAdminOverrides(o?: AdminOverrides): boolean {
  if (!o || !o.enabled) return false;
  return Object.entries(o).some(([k, v]) => k !== 'enabled' && v !== undefined);
}

export interface SpawnOption<T extends string> {
  kind: T;
  label: string;
}

export const ADMIN_SPAWN_BUFF_KINDS: ReadonlyArray<SpawnOption<string>> = [
  { kind: 'vampirism', label: 'Вампиризм (+4 HP)' },
  { kind: 'lightning', label: 'Молния (10×3)' },
  { kind: 'tank', label: 'Танк (×1,5 / −35%)' },
  { kind: 'bonusDamage', label: 'Урон +2' },
  { kind: 'giantBullet', label: 'Большие пули' },
  { kind: 'slowEnemies', label: 'Замедление врагов' },
  { kind: 'damageShield', label: 'Снижение урона' },
  { kind: 'rapidFire', label: 'Ускорение стрельбы' },
  { kind: 'fireShots', label: 'Огненные снаряды' },
  { kind: 'explosiveShots', label: 'Взрывчатый снаряд' },
];

export const ADMIN_SPAWN_DEBUFF_KINDS: ReadonlyArray<SpawnOption<string>> = [
  { kind: 'slowFire', label: 'Медленная стрельба' },
  { kind: 'vulnerable', label: 'Уязвимость (+50%)' },
  { kind: 'sluggish', label: 'Вязкий пол (−30%)' },
  { kind: 'inverted', label: 'Инверсия управления' },
  { kind: 'darkness', label: 'Тьма' },
  { kind: 'burn', label: 'Огонь (10с)' },
  { kind: 'jammed', label: 'Осечка (+60% перез.)' },
  { kind: 'slippery', label: 'Гололёд' },
  { kind: 'doubleVision', label: 'Раздвоение' },
];

export const ADMIN_SPAWN_CUBE_KINDS: ReadonlyArray<SpawnOption<string>> = [
  { kind: 'chaser', label: 'Обычный куб' },
  { kind: 'dasher', label: 'Рывковый куб' },
  { kind: 'heavy', label: 'Большой куб' },
  { kind: 'matryoshka', label: 'Куб-матрёшка' },
  { kind: 'matryoshkaMini', label: 'Мини-матрёшка' },
  { kind: 'turret', label: 'Куб-турель' },
  { kind: 'bomb', label: 'Кубик-бомба' },
  { kind: 'juggernaut', label: 'Огромный куб' },
];


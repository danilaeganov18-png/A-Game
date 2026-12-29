import { useEffect, useState } from 'react';
import { AdminAuthState, AdminOverrides, GameLogEntry } from '../game/adminConsole';
import { BUFF_SPECS, ENEMY_SPECS, PALETTE, TRAP_SPECS } from '../game/constants';
import { BuffKind, CubeKind, TrapKind } from '../game/types';
import { AdminConsole } from './AdminConsole';

type GuideTab = 'enemies' | 'buffs' | 'debuffs';

interface GuideModalProps {
  onClose: () => void;
  adminAuth: AdminAuthState;
  onConsumeConsoleEntry: () => boolean;
  onAdminVerified: () => void;
  onAdminLogout: () => void;
  adminOverrides: AdminOverrides;
  onChangeAdminOverrides: (next: AdminOverrides) => void;
  onAdminSpawnBuff: (kind: BuffKind) => void;
  onAdminApplyBuff: (kind: BuffKind) => void;
  onAdminSpawnTrap: (kind: TrapKind) => void;
  onAdminApplyDebuff: (kind: TrapKind) => void;
  onAdminSpawnEnemy: (kind: CubeKind) => void;
  logs: GameLogEntry[];
  onClearLogs: () => void;
}

interface EnemyEntry {
  id: string;
  name: string;
  badge: string;
  desc: string;
  outer: string;
  stroke: string;
  inner?: string;
}

const ENEMY_ENTRIES: EnemyEntry[] = [
  {
    id: 'chaser',
    name: 'Обычный куб',
    badge: `HP ${ENEMY_SPECS.chaser.hp} · Волна 1+`,
    desc: 'Базовый противник, идёт напрямик к игроку или дому.',
    outer: PALETTE.chaser,
    stroke: PALETTE.ink,
  },
  {
    id: 'dasher',
    name: 'Рывковый куб',
    badge: `HP ${ENEMY_SPECS.dasher.hp} · Волна 2+`,
    desc: 'Заходит с фланга, замирает перед телеграфом и делает быстрый рывок.',
    outer: PALETTE.dasher,
    stroke: PALETTE.ink,
  },
  {
    id: 'heavy',
    name: 'Большой куб',
    badge: `HP ${ENEMY_SPECS.heavy.hp} · Волна 2+`,
    desc: 'Медленный, но живучий и наносит повышенный урон при столкновении.',
    outer: PALETTE.heavy,
    stroke: PALETTE.ink,
  },
  {
    id: 'matryoshka',
    name: 'Куб-матрёшка',
    badge: `HP ${ENEMY_SPECS.matryoshka.hp} · Волна 2+`,
    desc: 'После смерти разрывается на 2 маленьких и шустрых мини-куба.',
    outer: PALETTE.matryoshka,
    stroke: PALETTE.ink,
    inner: PALETTE.matryoshkaMini,
  },
  {
    id: 'matryoshkaMini',
    name: 'Мини-матрёшка',
    badge: `HP ${ENEMY_SPECS.matryoshkaMini.hp} · Из матрёшки`,
    desc: 'Очень быстрый и хрупкий осколок матрёшки; больше не делится.',
    outer: PALETTE.matryoshkaMini,
    stroke: PALETTE.ink,
  },
  {
    id: 'turret',
    name: 'Куб-турель',
    badge: `HP ${ENEMY_SPECS.turret.hp} · Волна 2+`,
    desc: 'Останавливается на месте и стреляет крупным быстрым снарядом (своих не ранит).',
    outer: PALETTE.turretBody,
    stroke: PALETTE.turret,
    inner: '#F472B6',
  },
  {
    id: 'bomb',
    name: 'Кубик-бомба',
    badge: `HP ${ENEMY_SPECS.bomb.hp} · Волна 2+`,
    desc: 'Взрывается при контакте или с шансом от пули, задевая всех вокруг.',
    outer: PALETTE.bombBody,
    stroke: PALETTE.bomb,
    inner: '#EF4444',
  },
  {
    id: 'juggernaut',
    name: 'Огромный куб',
    badge: `HP ${ENEMY_SPECS.juggernaut.hp} · Невозможно, волна 3+`,
    desc: 'Бронированный гигант (в 5 раз прочнее большого куба), выходит раз в 15 секунд.',
    outer: PALETTE.juggernautBody,
    stroke: PALETTE.juggernaut,
    inner: PALETTE.juggernaut,
  },
];

const BUFF_ENTRIES: ReadonlyArray<{ kind: BuffKind; desc: string; tag?: string }> = [
  { kind: 'bonusDamage', desc: 'Увеличивает урон каждой пули на +2.' },
  { kind: 'giantBullet', desc: 'Увеличивает все снаряды (слабее при высоком мультивыстреле).' },
  { kind: 'slowEnemies', desc: 'Замедляет всех врагов на 40%.' },
  { kind: 'damageShield', desc: 'Снижает получаемый игроком урон от врагов на 45%.' },
  { kind: 'rapidFire', desc: 'Ускоряет темп стрельбы игрока и турели дома.' },
  { kind: 'fireShots', desc: 'Поджигает врагов на 3 сек (по 1 урону каждые 0,5 сек).' },
  { kind: 'lightning', desc: 'При получении урона бьёт игрока и до 3 соседних врагов (дистанция 3 куба) током на 10 HP.' },
  { kind: 'tank', desc: 'Снижает скорость игрока на 35%, но повышает урон на ×1,5.' },
  { kind: 'vampirism', desc: 'Каждое убийство врага лечит игрока на +4 HP.' },
  { kind: 'explosiveShots', desc: 'Снаряды взрываются по площади диаметром в 2 куба.', tag: 'Редкий' },
];

const DEBUFF_ENTRIES: ReadonlyArray<{ kind: TrapKind; desc: string; tag?: string }> = [
  { kind: 'slowFire', desc: 'Снижает темп стрельбы игрока на 40% (на турель дома не влияет).' },
  { kind: 'vulnerable', desc: 'Входящий урон по игроку увеличивается на 50%.' },
  { kind: 'sluggish', desc: 'Снижает скорость передвижения игрока на 30%.' },
  { kind: 'inverted', desc: 'Инвертирует управление движением (WASD / стрелки).' },
  { kind: 'darkness', desc: 'Видимость ограничивается небольшим радиусом вокруг игрока.' },
  { kind: 'burn', desc: 'Наносит игроку 1 урона каждые 0,5 сек (дом не горит).' },
  { kind: 'jammed', desc: 'Перезарядка медленнее на 60%, а разброс пуль становится шире.' },
  { kind: 'slippery', desc: 'Низкое трение: персонажа заносит при движении, как на льду.' },
  { kind: 'doubleVision', desc: 'У врагов появляются полупрозрачные неопасные двойники.', tag: 'Редкий' },
];

export function GuideModal({
  onClose,
  adminAuth,
  onConsumeConsoleEntry,
  onAdminVerified,
  onAdminLogout,
  adminOverrides,
  onChangeAdminOverrides,
  onAdminSpawnBuff,
  onAdminApplyBuff,
  onAdminSpawnTrap,
  onAdminApplyDebuff,
  onAdminSpawnEnemy,
  logs,
  onClearLogs,
}: GuideModalProps) {
  const [tab, setTab] = useState<GuideTab>('enemies');
  const [consoleOpen, setConsoleOpen] = useState(false);
  const [consoleUnlocked, setConsoleUnlocked] = useState(false);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.code === 'Escape') {
        if (consoleOpen) {
          setConsoleOpen(false);
        } else {
          onClose();
        }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose, consoleOpen]);

  const handleToggleConsole = () => {
    if (!consoleOpen) {
      const ok = onConsumeConsoleEntry();
      setConsoleUnlocked(ok);
      setConsoleOpen(true);
    } else {
      setConsoleOpen(false);
    }
  };

  const tabClass = (active: boolean) =>
    `flex-1 cursor-pointer rounded-md px-3 py-1.5 text-xs font-bold whitespace-nowrap transition-colors ${
      active
        ? 'bg-[#2563EB] text-white'
        : 'text-[var(--ink-soft)] hover:text-[var(--ink)] hover:bg-[var(--surface-hover)]'
    }`;

  return (
    <div
      className="pointer-events-auto fixed inset-0 z-30 flex items-center justify-center bg-[var(--overlay-dim)] p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="guide-modal-title"
      onClick={onClose}
    >
      <div
        data-testid="guide-modal"
        onClick={(e) => e.stopPropagation()}
        className="hud-card flex max-h-[86vh] w-full max-w-xl flex-col rounded-xl p-5 shadow-[0_6px_0_var(--card-shadow)]"
      >
        <div className="mb-3 flex items-center justify-between gap-2">
          <h2 id="guide-modal-title" className="text-lg font-extrabold tracking-tight text-[var(--ink)]">
            {consoleOpen ? 'Служебная консоль' : 'Справка по игре'}
          </h2>
          <div className="flex items-center gap-1.5">
            {consoleOpen && (
              <button
                type="button"
                onClick={() => setConsoleOpen(false)}
                className="btn-ink cursor-pointer rounded-md border border-[var(--card-border)]/30 px-2.5 py-1 text-xs font-bold text-[var(--ink-soft)] hover:bg-[var(--surface-hover)] hover:text-[var(--ink)]"
              >
                ← Справка
              </button>
            )}
            <button
              type="button"
              aria-label="Закрыть справку"
              onClick={onClose}
              className="btn-ink flex h-8 w-8 cursor-pointer items-center justify-center rounded-md border border-[var(--card-border)]/30 text-sm font-bold text-[var(--ink-soft)] hover:bg-[var(--surface-hover)] hover:text-[var(--ink)]"
            >
              ✕
            </button>
          </div>
        </div>

        {!consoleOpen && (
          <div
            role="tablist"
            aria-label="Разделы справки"
            className="mb-3 flex items-center gap-1 rounded-lg border-2 border-[var(--card-border)] bg-[var(--card-bg)] p-1"
          >
            <button
              type="button"
              role="tab"
              aria-selected={tab === 'enemies'}
              data-testid="guide-tab-enemies"
              onClick={() => setTab('enemies')}
              className={tabClass(tab === 'enemies')}
            >
              Враги
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={tab === 'buffs'}
              data-testid="guide-tab-buffs"
              onClick={() => setTab('buffs')}
              className={tabClass(tab === 'buffs')}
            >
              Баффы
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={tab === 'debuffs'}
              data-testid="guide-tab-debuffs"
              onClick={() => setTab('debuffs')}
              className={tabClass(tab === 'debuffs')}
            >
              Дебаффы
            </button>
          </div>
        )}

        <div className="flex-1 overflow-y-auto pr-1">
          {consoleOpen ? (
            <AdminConsole
              adminAuth={adminAuth}
              unlocked={consoleUnlocked}
              onVerified={() => {
                onAdminVerified();
                setConsoleUnlocked(true);
              }}
              onLogout={() => {
                onAdminLogout();
                setConsoleUnlocked(false);
              }}
              adminOverrides={adminOverrides}
              onChangeAdminOverrides={onChangeAdminOverrides}
              onAdminSpawnBuff={onAdminSpawnBuff}
              onAdminApplyBuff={onAdminApplyBuff}
              onAdminSpawnTrap={onAdminSpawnTrap}
              onAdminApplyDebuff={onAdminApplyDebuff}
              onAdminSpawnEnemy={onAdminSpawnEnemy}
              logs={logs}
              onClearLogs={onClearLogs}
            />
          ) : (
            <>
              {tab === 'enemies' && (
                <div className="flex flex-col gap-2">
                  {ENEMY_ENTRIES.map((e) => (
                    <div
                      key={e.id}
                      className="flex items-start gap-3 rounded-lg border border-[var(--card-border)]/20 bg-[var(--surface-muted)]/60 p-2.5 text-left"
                    >
                      <svg width="28" height="28" viewBox="0 0 28 28" className="mt-0.5 shrink-0" aria-hidden="true">
                        <rect
                          x="3"
                          y="3"
                          width="22"
                          height="22"
                          rx="4"
                          fill={e.outer}
                          stroke={e.stroke}
                          strokeWidth="2.4"
                        />
                        {e.inner && (
                          <rect
                            x="9"
                            y="9"
                            width="10"
                            height="10"
                            rx="2"
                            fill={e.inner}
                            stroke="rgba(24,34,48,0.55)"
                            strokeWidth="1.2"
                          />
                        )}
                      </svg>
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-baseline justify-between gap-x-2">
                          <span className="text-sm font-bold text-[var(--ink)]">{e.name}</span>
                          <span className="font-mono text-[11px] font-semibold text-[var(--ink-soft)] tabular">
                            {e.badge}
                          </span>
                        </div>
                        <p className="mt-0.5 text-xs leading-snug text-[var(--ink-soft)]">{e.desc}</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {tab === 'buffs' && (
                <div className="flex flex-col gap-2">
                  <p className="mb-1 rounded-md bg-[var(--surface-muted)]/60 px-2.5 py-1.5 text-[11px] font-medium text-[var(--ink-soft)]">
                    Боевые баффы действуют и на турель дома в режиме «Защита базы».
                  </p>
                  {BUFF_ENTRIES.map(({ kind, desc, tag }) => {
                    const spec = BUFF_SPECS[kind];
                    return (
                      <div
                        key={kind}
                        className="flex items-start gap-3 rounded-lg border border-[var(--card-border)]/20 bg-[var(--surface-muted)]/60 p-2.5 text-left"
                      >
                        <svg width="24" height="24" viewBox="0 0 24 24" className="mt-0.5 shrink-0" aria-hidden="true">
                          <circle cx="12" cy="12" r="9" fill={spec.fill} stroke={spec.color} strokeWidth="2.4" />
                          <circle cx="12" cy="12" r="3.4" fill={spec.color} />
                        </svg>
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-baseline justify-between gap-x-2">
                            <span className="text-sm font-bold text-[var(--ink)]">
                              {spec.label}
                              {tag && (
                                <span className="ml-1.5 text-[10px] font-extrabold uppercase tracking-wide text-[#EA580C]">
                                  · {tag}
                                </span>
                              )}
                            </span>
                            <span className="font-mono text-[11px] font-semibold text-[var(--ink-soft)] tabular">
                              {spec.duration.toFixed(0)}с
                            </span>
                          </div>
                          <p className="mt-0.5 text-xs leading-snug text-[var(--ink-soft)]">{desc}</p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              {tab === 'debuffs' && (
                <div className="flex flex-col gap-2">
                  <p className="mb-1 rounded-md bg-[var(--surface-muted)]/60 px-2.5 py-1.5 text-[11px] font-medium text-[var(--ink-soft)]">
                    Рывок позволяет проскакивать сквозь ловушки. Дебаффы действуют только на игрока.
                  </p>
                  {DEBUFF_ENTRIES.map(({ kind, desc, tag }) => {
                    const spec = TRAP_SPECS[kind];
                    return (
                      <div
                        key={kind}
                        className="flex items-start gap-3 rounded-lg border border-[var(--card-border)]/20 bg-[var(--surface-muted)]/60 p-2.5 text-left"
                      >
                        <svg width="24" height="24" viewBox="0 0 24 24" className="mt-0.5 shrink-0" aria-hidden="true">
                          <circle
                            cx="12"
                            cy="12"
                            r="9"
                            fill={spec.fill}
                            stroke={spec.color}
                            strokeWidth="2.4"
                            strokeDasharray="4 2.5"
                          />
                          <circle cx="12" cy="12" r="3" fill={spec.color} />
                        </svg>
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-baseline justify-between gap-x-2">
                            <span className="text-sm font-bold text-[var(--ink)]">
                              {spec.label}
                              {tag && (
                                <span className="ml-1.5 text-[10px] font-extrabold uppercase tracking-wide text-[#0891B2]">
                                  · {tag}
                                </span>
                              )}
                            </span>
                            <span className="font-mono text-[11px] font-semibold text-[var(--ink-soft)] tabular">
                              {spec.duration % 1 === 0 ? spec.duration.toFixed(0) : spec.duration.toFixed(1)}с
                            </span>
                          </div>
                          <p className="mt-0.5 text-xs leading-snug text-[var(--ink-soft)]">{desc}</p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </>
          )}
        </div>

        <div className="mt-4 flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={onClose}
            className="btn-ink flex-1 cursor-pointer rounded-lg border-2 border-[var(--card-border)] bg-[var(--card-bg)] py-2 text-sm font-bold text-[var(--ink)] shadow-[0_3px_0_var(--card-shadow)] hover:bg-[var(--surface-hover)]"
          >
            Закрыть
          </button>
          <button
            type="button"
            data-testid="guide-console-toggle"
            title="Консоль"
            aria-label="Открыть консоль"
            onClick={handleToggleConsole}
            className="cursor-pointer rounded-md px-2 py-2 font-mono text-[11px] font-bold text-[var(--ink-soft)] opacity-35 transition-opacity hover:bg-[var(--surface-hover)] hover:opacity-80"
          >
            {'>_'}
          </button>
        </div>
      </div>
    </div>
  );
}

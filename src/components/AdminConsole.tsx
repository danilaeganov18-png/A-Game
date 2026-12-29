import { useEffect, useMemo, useState } from 'react';
import {
  ADMIN_OVERRIDE_FIELDS,
  ADMIN_REAUTH_EVERY,
  ADMIN_SPAWN_BUFF_KINDS,
  ADMIN_SPAWN_CUBE_KINDS,
  ADMIN_SPAWN_DEBUFF_KINDS,
  AdminAuthState,
  AdminOverrides,
  checkAdminCredentials,
  DEFAULT_ADMIN_OVERRIDES,
  evaluateOverrideWarnings,
  formatAdminNumber,
  formatLogsAsText,
  GameLogEntry,
  hasActiveAdminOverrides,
  parseAdminNumber,
} from '../game/adminConsole';
import { BUFF_SPECS, ENEMY_SPECS, TRAP_SPECS } from '../game/constants';
import { BuffKind, CubeKind, TrapKind } from '../game/types';

type ConsoleTab = 'params' | 'logs';

export interface AdminConsoleProps {
  adminAuth: AdminAuthState;
  unlocked: boolean;
  onVerified: () => void;
  onLogout: () => void;
  adminOverrides: AdminOverrides;
  onChangeAdminOverrides: (next: AdminOverrides) => void;
  adminTainted?: boolean;
  onAdminSpawnBuff: (kind: BuffKind) => void;
  onAdminApplyBuff: (kind: BuffKind) => void;
  onAdminSpawnTrap: (kind: TrapKind) => void;
  onAdminApplyDebuff: (kind: TrapKind) => void;
  onAdminSpawnEnemy: (kind: CubeKind) => void;
  logs: GameLogEntry[];
  onClearLogs: () => void;
  inPause?: boolean;
}

export function AdminConsole({
  adminAuth,
  unlocked,
  onVerified,
  onLogout,
  adminOverrides,
  onChangeAdminOverrides,
  adminTainted = false,
  onAdminSpawnBuff,
  onAdminApplyBuff,
  onAdminSpawnTrap,
  onAdminApplyDebuff,
  onAdminSpawnEnemy,
  logs,
  onClearLogs,
  inPause = false,
}: AdminConsoleProps) {
  const [consoleTab, setConsoleTab] = useState<ConsoleTab>('params');
  const [loginInput, setLoginInput] = useState('');
  const [passInput, setPassInput] = useState('');
  const [authError, setAuthError] = useState('');

  const [buffKind, setBuffKind] = useState<BuffKind>('vampirism');
  const [debuffKind, setDebuffKind] = useState<TrapKind>('darkness');
  const [cubeKind, setCubeKind] = useState<CubeKind>('chaser');

  const [copiedNotice, setCopiedNotice] = useState(false);
  const [spawnNotice, setSpawnNotice] = useState('');

  const [drafts, setDrafts] = useState<Record<string, string>>(() => {
    const out: Record<string, string> = {};
    for (const f of ADMIN_OVERRIDE_FIELDS) {
      out[f.key] = formatAdminNumber(adminOverrides[f.key]);
    }
    return out;
  });

  useEffect(() => {
    const out: Record<string, string> = {};
    for (const f of ADMIN_OVERRIDE_FIELDS) {
      out[f.key] = formatAdminNumber(adminOverrides[f.key]);
    }
    setDrafts(out);
  }, [adminOverrides]);

  const warnings = useMemo(() => evaluateOverrideWarnings(adminOverrides), [adminOverrides]);
  const isTainted = adminTainted || hasActiveAdminOverrides(adminOverrides);

  const flashNotice = (msg: string) => {
    setSpawnNotice(msg);
    window.setTimeout(() => {
      setSpawnNotice((cur) => (cur === msg ? '' : cur));
    }, 2200);
  };

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (checkAdminCredentials(loginInput, passInput)) {
      onVerified();
      setAuthError('');
      setPassInput('');
    } else {
      setAuthError('Неверный логин или пароль.');
    }
  };

  const handleFieldChange = (key: Exclude<keyof AdminOverrides, 'enabled'>, raw: string) => {
    setDrafts((prev) => ({ ...prev, [key]: raw }));
    const parsed = parseAdminNumber(raw);
    const trimmed = raw.trim();
    if (!trimmed) {
      const next = { ...adminOverrides };
      delete next[key];
      onChangeAdminOverrides(next);
      return;
    }
    if (parsed !== undefined) {
      onChangeAdminOverrides({
        ...adminOverrides,
        enabled: true,
        [key]: parsed,
      });
    }
  };

  const handleResetOverrides = () => {
    onChangeAdminOverrides({ ...DEFAULT_ADMIN_OVERRIDES });
  };

  const handleCopyLogs = async () => {
    const txt = formatLogsAsText(logs);
    try {
      await navigator.clipboard.writeText(txt);
      setCopiedNotice(true);
      window.setTimeout(() => setCopiedNotice(false), 1800);
    } catch {
      setCopiedNotice(false);
    }
  };

  const tabClass = (active: boolean) =>
    `flex-1 cursor-pointer rounded-md px-3 py-1.5 text-xs font-bold whitespace-nowrap transition-colors ${
      active
        ? 'bg-[#2563EB] text-white'
        : 'text-[var(--ink-soft)] hover:text-[var(--ink)] hover:bg-[var(--surface-hover)]'
    }`;

  if (!unlocked) {
    return (
      <form
        onSubmit={handleLogin}
        data-testid="admin-login-form"
        className="flex flex-col gap-3 rounded-lg border border-[var(--card-border)]/25 bg-[var(--surface-muted)]/60 p-4 text-left"
      >
        <p className="text-xs font-medium text-[var(--ink-soft)]">
          Введите учётные данные для доступа к параметрам без ограничений, спавну и логам.
          Обязательная повторная проверка каждые {ADMIN_REAUTH_EVERY} входа.
        </p>
        <label className="flex flex-col gap-1">
          <span className="text-[11px] font-bold text-[var(--ink)]">Логин</span>
          <input
            type="text"
            data-testid="admin-login-input"
            value={loginInput}
            onChange={(e) => setLoginInput(e.target.value)}
            autoComplete="off"
            className="rounded-md border border-[var(--card-border)]/40 bg-[var(--card-bg)] px-2.5 py-1.5 font-mono text-xs text-[var(--ink)] outline-none focus:border-[#2563EB]"
          />
        </label>
        <label className="flex flex-col gap-1">
          <span className="text-[11px] font-bold text-[var(--ink)]">Пароль</span>
          <input
            type="password"
            data-testid="admin-pass-input"
            value={passInput}
            onChange={(e) => setPassInput(e.target.value)}
            autoComplete="off"
            className="rounded-md border border-[var(--card-border)]/40 bg-[var(--card-bg)] px-2.5 py-1.5 font-mono text-xs text-[var(--ink)] outline-none focus:border-[#2563EB]"
          />
        </label>
        {authError && (
          <p className="text-xs font-bold text-[#DC2626]" role="alert">
            {authError}
          </p>
        )}
        <button
          type="submit"
          data-testid="admin-login-submit"
          className="btn-ink mt-1 cursor-pointer rounded-md border-2 border-[var(--card-border)] bg-[#2563EB] py-1.5 text-xs font-bold text-white shadow-[0_2px_0_var(--card-shadow)] hover:opacity-95"
        >
          Войти
        </button>
      </form>
    );
  }

  return (
    <div className="flex flex-col gap-3 text-left" data-testid="admin-console-panel">
      <div className="flex items-center gap-1 rounded-lg border border-[var(--card-border)]/35 bg-[var(--card-bg)] p-1">
        <button
          type="button"
          data-testid="admin-tab-params"
          onClick={() => setConsoleTab('params')}
          className={tabClass(consoleTab === 'params')}
        >
          Параметры
        </button>
        <button
          type="button"
          data-testid="admin-tab-logs"
          onClick={() => setConsoleTab('logs')}
          className={tabClass(consoleTab === 'logs')}
        >
          Логи ({logs.length})
        </button>
        <span
          data-testid="admin-entry-counter"
          title="Обязательная верификация каждые 3 входа"
          className="px-2 font-mono text-[10px] font-bold text-[var(--ink-soft)] whitespace-nowrap tabular"
        >
          Вход {Math.min(adminAuth.usesSinceAuth, ADMIN_REAUTH_EVERY)}/{ADMIN_REAUTH_EVERY}
        </span>
        <button
          type="button"
          data-testid="admin-logout"
          onClick={() => {
            onLogout();
            setLoginInput('');
            setPassInput('');
          }}
          className="cursor-pointer rounded-md px-2.5 py-1.5 text-xs font-bold text-[var(--ink-soft)] hover:bg-[var(--surface-hover)] hover:text-[var(--ink)]"
        >
          Выйти
        </button>
      </div>

      {consoleTab === 'params' && (
        <div className="flex flex-col gap-2.5">
          {isTainted && (
            <div
              data-testid="admin-taint-banner"
              className="rounded-lg border border-[#D97706] bg-[#FEF3C7]/85 px-3 py-2 text-[11px] font-semibold text-[#92400E]"
            >
              Консольный режим активен: рекорд, рейтинг, достижения и очки Ci для этого раунда
              отключены. Оружие открывается только за честно заработанные Ci.
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[var(--card-border)]/25 bg-[var(--surface-muted)]/60 px-3 py-2">
            <label className="flex cursor-pointer items-center gap-2 text-xs font-bold text-[var(--ink)]">
              <input
                type="checkbox"
                data-testid="admin-overrides-enabled"
                checked={adminOverrides.enabled}
                onChange={(e) =>
                  onChangeAdminOverrides({ ...adminOverrides, enabled: e.target.checked })
                }
                className="h-4 w-4 accent-[#2563EB]"
              />
              Включить обход ограничений (от 0 до Infinity)
            </label>
            <button
              type="button"
              data-testid="admin-overrides-reset"
              onClick={handleResetOverrides}
              className="cursor-pointer rounded-md border border-[var(--card-border)]/35 px-2 py-1 text-[11px] font-bold text-[var(--ink-soft)] hover:bg-[var(--surface-hover)] hover:text-[var(--ink)]"
            >
              Сброс
            </button>
          </div>

          {warnings.length > 0 && (
            <div
              data-testid="admin-warning-banner"
              className="rounded-lg border-2 border-[#D97706] bg-[#FEF3C7] px-3 py-2 text-[11px] font-semibold text-[#92400E]"
            >
              <div className="mb-0.5 font-extrabold">
                Внимание: игра может сломаться в сеансе!
              </div>
              <ul className="list-disc space-y-0.5 pl-4">
                {warnings.map((w, idx) => (
                  <li key={idx}>{w}</li>
                ))}
              </ul>
            </div>
          )}

          {/* Spawner section: Buffs, Debuffs, Cubes */}
          <div className="flex flex-col gap-2 rounded-lg border border-[var(--card-border)]/25 bg-[var(--surface-muted)]/60 px-3 py-2.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-extrabold text-[var(--ink)]">
                Спавн объектов {!inPause && <span className="font-normal text-[var(--ink-soft)]">(лучше использовать в паузе)</span>}
              </span>
              {spawnNotice && (
                <span className="text-[11px] font-bold text-[#059669]">{spawnNotice}</span>
              )}
            </div>

            {/* Buff spawner */}
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="w-14 shrink-0 text-[11px] font-bold text-[#059669]">Бафф</span>
              <select
                data-testid="admin-buff-select"
                value={buffKind}
                onChange={(e) => setBuffKind(e.target.value as BuffKind)}
                className="min-w-[140px] flex-1 rounded-md border border-[var(--card-border)]/35 bg-[var(--card-bg)] px-2 py-1 text-xs font-semibold text-[var(--ink)]"
              >
                {ADMIN_SPAWN_BUFF_KINDS.map((o) => (
                  <option key={o.kind} value={o.kind}>
                    {o.label}
                  </option>
                ))}
              </select>
              <button
                type="button"
                data-testid="admin-spawn-buff"
                onClick={() => {
                  onAdminSpawnBuff(buffKind);
                  flashNotice(`Бафф на поле: ${BUFF_SPECS[buffKind].label}`);
                }}
                className="cursor-pointer rounded-md border border-[var(--card-border)]/40 bg-[#10B981] px-2.5 py-1 text-[11px] font-bold text-white hover:opacity-95"
              >
                На поле
              </button>
              <button
                type="button"
                data-testid="admin-apply-buff"
                onClick={() => {
                  onAdminApplyBuff(buffKind);
                  flashNotice(`Бафф выдан: ${BUFF_SPECS[buffKind].label}`);
                }}
                className="cursor-pointer rounded-md border border-[var(--card-border)]/40 bg-[#047857] px-2.5 py-1 text-[11px] font-bold text-white hover:opacity-95"
              >
                Себе
              </button>
            </div>

            {/* Debuff spawner */}
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="w-14 shrink-0 text-[11px] font-bold text-[#DC2626]">Дебафф</span>
              <select
                data-testid="admin-debuff-select"
                value={debuffKind}
                onChange={(e) => setDebuffKind(e.target.value as TrapKind)}
                className="min-w-[140px] flex-1 rounded-md border border-[var(--card-border)]/35 bg-[var(--card-bg)] px-2 py-1 text-xs font-semibold text-[var(--ink)]"
              >
                {ADMIN_SPAWN_DEBUFF_KINDS.map((o) => (
                  <option key={o.kind} value={o.kind}>
                    {o.label}
                  </option>
                ))}
              </select>
              <button
                type="button"
                data-testid="admin-spawn-trap"
                onClick={() => {
                  onAdminSpawnTrap(debuffKind);
                  flashNotice(`Дебафф на поле: ${TRAP_SPECS[debuffKind].label}`);
                }}
                className="cursor-pointer rounded-md border border-[var(--card-border)]/40 bg-[#EF4444] px-2.5 py-1 text-[11px] font-bold text-white hover:opacity-95"
              >
                На поле
              </button>
              <button
                type="button"
                data-testid="admin-apply-debuff"
                onClick={() => {
                  onAdminApplyDebuff(debuffKind);
                  flashNotice(`Дебафф наложен: ${TRAP_SPECS[debuffKind].label}`);
                }}
                className="cursor-pointer rounded-md border border-[var(--card-border)]/40 bg-[#991B1B] px-2.5 py-1 text-[11px] font-bold text-white hover:opacity-95"
              >
                Себе
              </button>
            </div>

            {/* Cube spawner */}
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="w-14 shrink-0 text-[11px] font-bold text-[#2563EB]">Куб</span>
              <select
                data-testid="admin-cube-select"
                value={cubeKind}
                onChange={(e) => setCubeKind(e.target.value as CubeKind)}
                className="min-w-[140px] flex-1 rounded-md border border-[var(--card-border)]/35 bg-[var(--card-bg)] px-2 py-1 text-xs font-semibold text-[var(--ink)]"
              >
                {ADMIN_SPAWN_CUBE_KINDS.map((o) => (
                  <option key={o.kind} value={o.kind}>
                    {o.label} (HP {ENEMY_SPECS[o.kind as CubeKind].hp})
                  </option>
                ))}
              </select>
              <button
                type="button"
                data-testid="admin-spawn-enemy"
                onClick={() => {
                  onAdminSpawnEnemy(cubeKind);
                  const found = ADMIN_SPAWN_CUBE_KINDS.find((c) => c.kind === cubeKind);
                  flashNotice(`Заспавнен куб: ${found?.label ?? cubeKind}`);
                }}
                className="cursor-pointer rounded-md border border-[var(--card-border)]/40 bg-[#2563EB] px-3 py-1 text-[11px] font-bold text-white hover:opacity-95"
              >
                Спавн
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {ADMIN_OVERRIDE_FIELDS.map((f) => (
              <label
                key={f.key}
                className="flex flex-col gap-0.5 rounded-md border border-[var(--card-border)]/20 bg-[var(--surface-muted)]/50 px-2.5 py-1.5"
              >
                <div className="flex items-baseline justify-between gap-2">
                  <span className="text-[11px] font-bold text-[var(--ink)]">{f.label}</span>
                  <span className="text-[10px] text-[var(--ink-soft)]">{f.hint}</span>
                </div>
                <input
                  type="text"
                  data-testid={`admin-field-${f.key}`}
                  value={drafts[f.key] ?? ''}
                  placeholder="по умолчанию"
                  onChange={(e) => handleFieldChange(f.key, e.target.value)}
                  className="rounded border border-[var(--card-border)]/30 bg-[var(--card-bg)] px-2 py-1 font-mono text-xs text-[var(--ink)] outline-none focus:border-[#2563EB]"
                />
              </label>
            ))}
          </div>
        </div>
      )}

      {consoleTab === 'logs' && (
        <div className="flex flex-col gap-2" data-testid="admin-logs-panel">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-semibold text-[var(--ink-soft)]">
              Журнал последней игры (сохраняется автоматически)
            </span>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={handleCopyLogs}
                className="cursor-pointer rounded-md border border-[var(--card-border)]/35 px-2 py-1 text-[11px] font-bold text-[var(--ink)] hover:bg-[var(--surface-hover)]"
              >
                {copiedNotice ? 'Скопировано' : 'Копировать'}
              </button>
              <button
                type="button"
                data-testid="admin-clear-logs"
                onClick={onClearLogs}
                className="cursor-pointer rounded-md border border-[var(--card-border)]/35 px-2 py-1 text-[11px] font-bold text-[#DC2626] hover:bg-[var(--surface-hover)]"
              >
                Очистить
              </button>
            </div>
          </div>
          <pre className="max-h-72 overflow-y-auto rounded-lg border border-[var(--card-border)]/30 bg-[#0F172A] p-2.5 font-mono text-[11px] leading-relaxed whitespace-pre-wrap text-[#E2E8F0]">
            {logs.length === 0 ? (
              <span className="text-[#94A3B8]">
                Логов пока нет. Сыграйте хотя бы один раунд.
              </span>
            ) : (
              logs.map((entry, idx) => (
                <span
                  key={idx}
                  className={`block ${
                    entry.level === 'error'
                      ? 'text-[#F87171]'
                      : entry.level === 'warn'
                        ? 'text-[#FBBF24]'
                        : 'text-[#CBD5E1]'
                  }`}
                >
                  {`[${entry.ts}] [${entry.level.toUpperCase()}] ${entry.msg}`}
                </span>
              ))
            )}
          </pre>
        </div>
      )}
    </div>
  );
}

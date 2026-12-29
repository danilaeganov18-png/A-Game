import { useState } from 'react';
import { BLE_UART_SERVICE_UUID, type BleAvailability } from '../game/bleClient';
import { DIFFICULTY_SPECS, MODE_SPECS } from '../game/constants';
import type { RoomDetail } from '../game/netTypes';
import type { CustomDifficultySettings, DifficultyId, GameMode, ThemeMode } from '../game/types';
import { getWeaponSpec } from '../game/weapons';

export type MpTransport = 'ble' | 'p2p';
export type P2pRole = 'idle' | 'host' | 'guest';
export type BleConnState = 'idle' | 'scanning' | 'connecting' | 'connected' | 'error';

interface MultiplayerModalProps {
  theme: ThemeMode;
  transport: MpTransport;
  errorText: string | null;
  myPlayerId: string | null;
  nick: string;
  activeRoom: RoomDetail | null;
  customSettings: CustomDifficultySettings;
  defaultMode: GameMode;
  defaultDifficulty: DifficultyId;
  bleAvailability: BleAvailability;
  bleState: BleConnState;
  bleStatusText: string;
  bleDeviceName: string | null;
  p2pRole: P2pRole;
  p2pStatusText: string;
  p2pInviteCode: string | null;
  p2pAnswerCode: string | null;
  p2pPeersCount: number;
  onTransportChange: (next: MpTransport) => void;
  onNickChange: (next: string) => void;
  onClose: () => void;
  onBleConnect: (showAll: boolean) => void;
  onBleDisconnect: () => void;
  onLeaveRoom: () => void;
  onUpdateRoom: (mode: GameMode, difficulty: DifficultyId, customSettings?: CustomDifficultySettings) => void;
  onToggleReady: (ready: boolean) => void;
  onStartMatch: () => void;
  onClearError: () => void;
  onP2pCreateHost: (name: string, mode: GameMode, difficulty: DifficultyId, customSettings: CustomDifficultySettings) => void;
  onP2pCreateInvite: () => void;
  onP2pAcceptAnswer: (raw: string) => void;
  onP2pAcceptInvite: (raw: string) => void;
  onP2pLeave: () => void;
}

const MODE_ORDER: GameMode[] = ['survival', 'defense', 'attack'];
const DIFF_ORDER: DifficultyId[] = ['easy', 'normal', 'hard', 'impossible', 'custom'];

export function MultiplayerModal({
  theme,
  transport,
  errorText,
  myPlayerId,
  nick,
  activeRoom,
  customSettings,
  defaultMode,
  defaultDifficulty,
  bleAvailability,
  bleState,
  bleStatusText,
  bleDeviceName,
  p2pRole,
  p2pStatusText,
  p2pInviteCode,
  p2pAnswerCode,
  p2pPeersCount,
  onTransportChange,
  onNickChange,
  onClose,
  onBleConnect,
  onBleDisconnect,
  onLeaveRoom,
  onUpdateRoom,
  onToggleReady,
  onStartMatch,
  onClearError,
  onP2pCreateHost,
  onP2pCreateInvite,
  onP2pAcceptAnswer,
  onP2pAcceptInvite,
  onP2pLeave,
}: MultiplayerModalProps) {
  const isDark = theme === 'dark';
  const [roomName, setRoomName] = useState('');
  const [createMode, setCreateMode] = useState<GameMode>(defaultMode);
  const [createDiff, setCreateDiff] = useState<DifficultyId>(defaultDifficulty);
  const [pasteInvite, setPasteInvite] = useState('');
  const [pasteAnswer, setPasteAnswer] = useState('');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const copyText = (key: string, text: string) => {
    try {
      navigator.clipboard?.writeText(text);
      setCopiedKey(key);
      window.setTimeout(() => setCopiedKey((k) => (k === key ? null : k)), 1800);
    } catch {
      // Ignore clipboard restrictions
    }
  };

  const isBle = transport === 'ble';
  const isP2p = transport === 'p2p';
  const isHost = Boolean(activeRoom && myPlayerId && activeRoom.hostId === myPlayerId);
  const meMeta = activeRoom?.players.find((p) => p.id === myPlayerId) ?? null;

  const statusDot = isBle
    ? bleState === 'connected'
      ? 'bg-[#10B981]'
      : bleState === 'scanning' || bleState === 'connecting'
        ? 'bg-[#F59E0B] animate-pulse'
        : bleAvailability.available
          ? 'bg-[#2563EB]'
          : 'bg-[#EF4444]'
    : p2pRole === 'host'
      ? 'bg-[#10B981]'
      : p2pRole === 'guest'
        ? 'bg-[#2563EB]'
        : 'bg-[#64748B]';

  const statusLabel = isBle
    ? bleState === 'connected'
      ? `BLE: ${bleDeviceName || 'подключено'}`
      : bleState === 'scanning'
        ? 'Поиск BLE...'
        : bleState === 'connecting'
          ? 'Подключение...'
          : bleAvailability.available
            ? 'BLE готов'
            : 'BLE недоступен'
    : p2pRole === 'host'
      ? `Хост (${p2pPeersCount})`
      : p2pRole === 'guest'
        ? 'Гость (прямая сеть)'
        : 'Без сервера';

  return (
    <div
      className="pointer-events-auto fixed inset-0 z-50 flex items-center justify-center bg-[var(--overlay-dim)] p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="mp-modal-title"
      onClick={onClose}
    >
      <div
        data-testid="mp-modal"
        onClick={(e) => e.stopPropagation()}
        className="hud-card relative z-10 flex max-h-[92vh] w-full max-w-[820px] flex-col overflow-y-auto rounded-xl p-5 shadow-[0_6px_0_var(--card-shadow)]"
        style={{ backgroundColor: isDark ? '#151F31' : '#FFFFFF' }}
      >
        {/* Header */}
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-[var(--card-border)]/15 pb-3">
          <div className="flex items-center gap-2.5">
            <svg
              width="22"
              height="22"
              viewBox="0 0 24 24"
              fill="none"
              stroke="#2563EB"
              strokeWidth="2.3"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              {isBle ? (
                <path d="M7 7l10 10-5 5V2l5 5L7 17" />
              ) : (
                <>
                  <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
                  <circle cx="9" cy="7" r="4" />
                  <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
                  <path d="M16 3.13a4 4 0 0 1 0 7.75" />
                </>
              )}
            </svg>
            <div>
              <h2 id="mp-modal-title" className="text-lg font-extrabold leading-tight text-[var(--ink)]">
                Игра с другом
              </h2>
              <p className="text-[11px] font-semibold text-[var(--ink-soft)]">
                {isBle
                  ? 'Без сервера · Web Bluetooth (клиент BLE Nordic UART) · консоль отключена'
                  : 'Без сервера · прямое соединение WebRTC (одно устройство — хост) · консоль отключена'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-md border border-[var(--card-border)]/25 px-2 py-1 text-xs font-bold whitespace-nowrap text-[var(--ink)]">
              <span className={`h-2 w-2 rounded-full ${statusDot}`} />
              {statusLabel}
            </span>
            <button
              type="button"
              aria-label="Закрыть игру с другом"
              onClick={onClose}
              className="btn-ink flex h-8 w-8 cursor-pointer items-center justify-center rounded-md border border-[var(--card-border)]/30 text-sm font-bold text-[var(--ink-soft)] hover:bg-[var(--surface-hover)] hover:text-[var(--ink)]"
            >
              ✕
            </button>
          </div>
        </div>

        {/* Transport Tabs (only switchable outside an active room) */}
        {!activeRoom && (
          <div className="mb-3 grid grid-cols-2 gap-1.5 rounded-lg border border-[var(--card-border)]/20 bg-[var(--surface-hover)] p-1">
            <button
              type="button"
              data-testid="mp-tab-ble"
              onClick={() => onTransportChange('ble')}
              className={`cursor-pointer rounded-md px-3 py-1.5 text-xs font-extrabold transition-colors ${
                isBle
                  ? 'bg-[#2563EB] text-white shadow-sm'
                  : 'text-[var(--ink-soft)] hover:text-[var(--ink)]'
              }`}
            >
              Bluetooth (BLE)
            </button>
            <button
              type="button"
              data-testid="mp-tab-p2p"
              onClick={() => onTransportChange('p2p')}
              className={`cursor-pointer rounded-md px-3 py-1.5 text-xs font-extrabold transition-colors ${
                isP2p
                  ? 'bg-[#2563EB] text-white shadow-sm'
                  : 'text-[var(--ink-soft)] hover:text-[var(--ink)]'
              }`}
            >
              Прямая сеть (без сервера)
            </button>
          </div>
        )}

        {/* Error banner */}
        {errorText && (
          <div
            role="alert"
            className="mb-3 flex items-center justify-between gap-2 rounded-lg border-2 border-[#DC2626] bg-[#DC2626]/10 px-3 py-2 text-xs font-bold text-[#DC2626]"
          >
            <span>{errorText}</span>
            <button type="button" onClick={onClearError} className="cursor-pointer px-1 text-sm font-black">
              ✕
            </button>
          </div>
        )}

        {!activeRoom && isBle ? (
          /* Web Bluetooth (BLE) View */
          <div className="flex flex-col gap-3" data-testid="mp-ble-view">
            <div className="rounded-lg border border-[#F59E0B]/50 bg-[#F59E0B]/10 px-3.5 py-2.5 text-[11px] leading-relaxed font-semibold text-[var(--ink)]">
              <div className="mb-1 font-extrabold text-[#B45309] dark:text-[#FBBF24]">
                Важное ограничение браузеров по Bluetooth
              </div>
              <p>
                В браузере (Chrome, Edge, Opera) Web Bluetooth работает <b>только как клиент</b> — он умеет находить и подключаться к внешнему BLE-хосту (например, нативному приложению-мосту или ESP32 с сервисом Nordic UART), но <b>не умеет сам создавать Bluetooth-сервер</b> для второго браузера.
              </p>
              <p className="mt-1">
                Для игры именно между двумя браузерами без сервера используйте вкладку{' '}
                <button
                  type="button"
                  onClick={() => onTransportChange('p2p')}
                  className="cursor-pointer font-extrabold text-[#2563EB] underline"
                >
                  «Прямая сеть (без сервера)»
                </button>
                .
              </p>
            </div>

            {!bleAvailability.available && (
              <div
                data-testid="mp-ble-unavailable"
                className="rounded-lg border border-[#DC2626]/40 bg-[#DC2626]/10 px-3 py-2 text-xs font-bold text-[#DC2626]"
              >
                {bleAvailability.message}
              </div>
            )}

            <label className="flex flex-col gap-1 text-xs font-bold text-[var(--ink-soft)]">
              Ваш никнейм
              <input
                type="text"
                data-testid="mp-nick-input"
                value={nick}
                maxLength={16}
                onChange={(e) => onNickChange(e.target.value)}
                placeholder="Игрок"
                className="max-w-xs rounded-lg border-2 border-[var(--card-border)]/35 bg-transparent px-3 py-1.5 text-sm font-bold text-[var(--ink)] outline-none focus:border-[#2563EB]"
              />
            </label>

            <div className="flex flex-col gap-3 rounded-xl border-2 border-[var(--card-border)]/25 p-4">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <h3 className="text-sm font-extrabold text-[var(--ink)]">
                    Подключение к BLE-хосту (Nordic UART)
                  </h3>
                  <p className="mt-0.5 text-[11px] font-semibold text-[var(--ink-soft)]">
                    UUID сервиса: <span className="font-mono">{BLE_UART_SERVICE_UUID}</span>
                  </p>
                </div>
                <span className="text-xs font-bold text-[var(--ink-soft)]" data-testid="mp-ble-status">
                  {bleStatusText}
                </span>
              </div>

              <div className="flex flex-wrap gap-2">
                {bleState === 'connected' ? (
                  <button
                    type="button"
                    data-testid="mp-ble-disconnect-btn"
                    onClick={onBleDisconnect}
                    className="btn-ink cursor-pointer rounded-lg border-2 border-[var(--card-border)] bg-[#DC2626] px-4 py-2 text-sm font-bold text-white shadow-[0_3px_0_var(--card-shadow)] hover:bg-[#B91C1C]"
                  >
                    Отключиться ({bleDeviceName || 'BLE'})
                  </button>
                ) : (
                  <>
                    <button
                      type="button"
                      data-testid="mp-ble-connect-btn"
                      disabled={!bleAvailability.available || bleState === 'scanning' || bleState === 'connecting'}
                      onClick={() => onBleConnect(false)}
                      className="btn-ink cursor-pointer rounded-lg border-2 border-[var(--card-border)] bg-[#2563EB] px-4 py-2 text-sm font-bold text-white shadow-[0_3px_0_var(--card-shadow)] hover:bg-[#1D4ED8] disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {bleState === 'scanning'
                        ? 'Поиск...'
                        : bleState === 'connecting'
                          ? 'Подключение...'
                          : 'Найти BLE-хост (Nordic UART)'}
                    </button>
                    <button
                      type="button"
                      data-testid="mp-ble-connect-all-btn"
                      disabled={!bleAvailability.available || bleState === 'scanning' || bleState === 'connecting'}
                      onClick={() => onBleConnect(true)}
                      className="btn-ink cursor-pointer rounded-lg border-2 border-[var(--card-border)] bg-[var(--card-bg)] px-4 py-2 text-sm font-bold text-[var(--ink)] shadow-[0_3px_0_var(--card-shadow)] hover:bg-[var(--surface-hover)] disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      Показать все BLE-устройства
                    </button>
                  </>
                )}
              </div>

              <div className="rounded-lg border border-[var(--card-border)]/15 bg-[var(--surface-hover)] px-3 py-2 text-[11px] font-semibold text-[var(--ink-soft)]">
                Формат обмена: JSON-строки с разделителем <span className="font-mono">\n</span>, разбиение пакетов по 20 байт (BLE ATT).
                Поддерживаются те же команды комнаты (<span className="font-mono">hello</span>, <span className="font-mono">coop:ready</span>, <span className="font-mono">coop:input</span>, <span className="font-mono">room:state</span>, <span className="font-mono">coop:snapshot</span>). Консоль недоступна.
              </div>
            </div>
          </div>
        ) : !activeRoom ? (
          /* Serverless Direct WebRTC P2P View */
          <div className="flex flex-col gap-3" data-testid="mp-p2p-view">
            <label className="flex flex-col gap-1 text-xs font-bold text-[var(--ink-soft)]">
              Ваш никнейм
              <input
                type="text"
                data-testid="mp-nick-input"
                value={nick}
                maxLength={16}
                onChange={(e) => onNickChange(e.target.value)}
                placeholder="Игрок"
                className="max-w-xs rounded-lg border-2 border-[var(--card-border)]/35 bg-transparent px-3 py-1.5 text-sm font-bold text-[var(--ink)] outline-none focus:border-[#2563EB]"
              />
            </label>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {/* Left: Host */}
              <div className="flex flex-col gap-3 rounded-xl border-2 border-[var(--card-border)]/25 p-3.5">
                <div>
                  <h3 className="text-sm font-extrabold text-[var(--ink)]">Создать игру (я хост)</h3>
                  <p className="mt-0.5 text-[11px] font-semibold text-[var(--ink-soft)]">
                    Игра работает прямо на вашем устройстве без отдельного сервера.
                  </p>
                </div>

                <label className="flex flex-col gap-1 text-xs font-bold text-[var(--ink-soft)]">
                  Название (необязательно)
                  <input
                    type="text"
                    data-testid="mp-room-name"
                    value={roomName}
                    maxLength={26}
                    onChange={(e) => setRoomName(e.target.value)}
                    placeholder={`Игра ${nick.trim() || 'Игрок'}`}
                    className="rounded-lg border border-[var(--card-border)]/35 bg-transparent px-2.5 py-1.5 text-xs font-semibold text-[var(--ink)] outline-none focus:border-[#2563EB]"
                  />
                </label>

                <div>
                  <div className="mb-1 text-[11px] font-bold text-[var(--ink-soft)]">Режим</div>
                  <div className="flex flex-wrap gap-1">
                    {MODE_ORDER.map((m) => (
                      <button
                        key={m}
                        type="button"
                        data-mp-create-mode={m}
                        onClick={() => setCreateMode(m)}
                        className={`cursor-pointer rounded-md border px-2.5 py-1 text-xs font-bold transition-colors ${
                          createMode === m
                            ? m === 'attack'
                              ? 'border-[#DC2626] bg-[#DC2626] text-white'
                              : 'border-[#2563EB] bg-[#2563EB] text-white'
                            : 'border-[var(--card-border)]/25 text-[var(--ink-soft)] hover:text-[var(--ink)]'
                        }`}
                      >
                        {MODE_SPECS[m].label}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <div className="mb-1 text-[11px] font-bold text-[var(--ink-soft)]">Сложность</div>
                  <div className="flex flex-wrap gap-1">
                    {DIFF_ORDER.map((d) => (
                      <button
                        key={d}
                        type="button"
                        data-mp-create-diff={d}
                        onClick={() => setCreateDiff(d)}
                        className={`cursor-pointer rounded-md border px-2 py-1 text-[11px] font-bold transition-colors ${
                          createDiff === d
                            ? d === 'impossible'
                              ? 'border-[#BE123C] bg-[#BE123C] text-white'
                              : d === 'custom'
                                ? 'border-[#7C3AED] bg-[#7C3AED] text-white'
                                : 'border-[#2563EB] bg-[#2563EB] text-white'
                            : 'border-[var(--card-border)]/25 text-[var(--ink-soft)] hover:text-[var(--ink)]'
                        }`}
                      >
                        {DIFFICULTY_SPECS[d].label}
                      </button>
                    ))}
                  </div>
                </div>

                <button
                  type="button"
                  data-testid="mp-p2p-host-btn"
                  onClick={() => onP2pCreateHost(roomName, createMode, createDiff, customSettings)}
                  className="btn-ink mt-auto w-full cursor-pointer rounded-lg border-2 border-[var(--card-border)] bg-[#2563EB] py-2 text-sm font-bold text-white shadow-[0_3px_0_var(--card-shadow)] hover:bg-[#1D4ED8]"
                >
                  Создать комнату
                </button>
              </div>

              {/* Right: Guest */}
              <div className="flex flex-col gap-3 rounded-xl border-2 border-[var(--card-border)]/25 p-3.5">
                <div>
                  <h3 className="text-sm font-extrabold text-[var(--ink)]">Подключиться к хосту</h3>
                  <p className="mt-0.5 text-[11px] font-semibold text-[var(--ink-soft)]">
                    Вставьте код приглашения от друга — сервер не требуется.
                  </p>
                </div>

                <label className="flex flex-col gap-1 text-xs font-bold text-[var(--ink-soft)]">
                  1. Код приглашения от хоста
                  <textarea
                    data-testid="mp-p2p-invite-input"
                    value={pasteInvite}
                    onChange={(e) => setPasteInvite(e.target.value)}
                    rows={3}
                    placeholder="Вставьте сюда код от хоста..."
                    className="resize-none rounded-lg border-2 border-[var(--card-border)]/30 bg-transparent p-2 font-mono text-[11px] text-[var(--ink)] outline-none focus:border-[#2563EB]"
                  />
                </label>

                <button
                  type="button"
                  data-testid="mp-p2p-make-answer-btn"
                  disabled={!pasteInvite.trim()}
                  onClick={() => onP2pAcceptInvite(pasteInvite.trim())}
                  className="btn-ink cursor-pointer rounded-lg border-2 border-[var(--card-border)] bg-[var(--card-bg)] py-1.5 text-sm font-bold text-[var(--ink)] shadow-[0_3px_0_var(--card-shadow)] hover:bg-[var(--surface-hover)] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Создать код ответа
                </button>

                {p2pAnswerCode && (
                  <div className="flex flex-col gap-1.5 rounded-lg border border-[#10B981]/50 bg-[#10B981]/10 p-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-extrabold text-[#047857] dark:text-[#34D399]">
                        2. Передайте этот код хосту:
                      </span>
                      <button
                        type="button"
                        data-testid="mp-p2p-copy-answer"
                        onClick={() => copyText('answer', p2pAnswerCode)}
                        className="cursor-pointer rounded border border-[#10B981]/60 bg-[var(--card-bg)] px-2 py-0.5 text-[11px] font-bold text-[var(--ink)]"
                      >
                        {copiedKey === 'answer' ? 'Скопировано' : 'Копировать ответ'}
                      </button>
                    </div>
                    <textarea
                      readOnly
                      value={p2pAnswerCode}
                      rows={3}
                      data-testid="mp-p2p-answer-output"
                      className="resize-none rounded border border-[var(--card-border)]/20 bg-[var(--card-bg)] p-1.5 font-mono text-[10px] text-[var(--ink)] outline-none"
                    />
                  </div>
                )}

                <div className="mt-auto text-[11px] font-semibold text-[var(--ink-soft)]" data-testid="mp-p2p-status">
                  Статус: {p2pStatusText}
                </div>
              </div>
            </div>
          </div>
        ) : (
          /* Waiting Room View (P2P or BLE) */
          <div className="flex flex-col gap-4" data-testid="mp-room-view">
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border-2 border-[var(--card-border)]/25 bg-[var(--surface-hover)] px-4 py-3">
              <div>
                <div className="text-xs font-bold text-[var(--ink-soft)]">{activeRoom.name}</div>
                <div className="mt-0.5 flex items-center gap-2.5">
                  <span
                    className="font-mono text-2xl font-black tracking-[0.2em] text-[#2563EB]"
                    data-testid="mp-room-code"
                  >
                    {activeRoom.code}
                  </span>
                  <button
                    type="button"
                    onClick={() => copyText('code', activeRoom.code)}
                    className="cursor-pointer rounded border border-[var(--card-border)]/30 bg-[var(--card-bg)] px-2 py-0.5 text-[11px] font-bold text-[var(--ink)]"
                  >
                    {copiedKey === 'code' ? 'Скопировано' : 'Копировать код'}
                  </button>
                </div>
              </div>
              <div className="text-right text-xs font-bold text-[var(--ink-soft)]">
                <div>{MODE_SPECS[activeRoom.mode].label}</div>
                <div className="text-[var(--ink)]">{DIFFICULTY_SPECS[activeRoom.difficulty].label}</div>
              </div>
            </div>

            {/* P2P Host Invite / Accept Answer Panel */}
            {isP2p && p2pRole === 'host' && activeRoom.players.length < activeRoom.maxPlayers && (
              <div className="flex flex-col gap-2.5 rounded-xl border-2 border-[#2563EB]/40 bg-[#2563EB]/5 p-3.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <div className="text-xs font-extrabold text-[var(--ink)]">
                      Пригласить игрока (без сервера)
                    </div>
                    <div className="text-[11px] font-semibold text-[var(--ink-soft)]">
                      {p2pStatusText}
                    </div>
                  </div>
                  <button
                    type="button"
                    data-testid="mp-p2p-create-invite"
                    onClick={onP2pCreateInvite}
                    className="btn-ink cursor-pointer rounded-md border border-[#2563EB] bg-[#2563EB] px-3 py-1.5 text-xs font-bold text-white hover:bg-[#1D4ED8]"
                  >
                    {p2pInviteCode ? 'Обновить код приглашения' : 'Создать код приглашения'}
                  </button>
                </div>

                {p2pInviteCode && (
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div className="flex flex-col gap-1">
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] font-bold text-[var(--ink-soft)]">1. Отправьте другу:</span>
                        <button
                          type="button"
                          data-testid="mp-p2p-copy-invite"
                          onClick={() => copyText('invite', p2pInviteCode)}
                          className="cursor-pointer rounded border border-[var(--card-border)]/30 bg-[var(--card-bg)] px-2 py-0.5 text-[11px] font-bold text-[var(--ink)]"
                        >
                          {copiedKey === 'invite' ? 'Скопировано' : 'Копировать'}
                        </button>
                      </div>
                      <textarea
                        readOnly
                        value={p2pInviteCode}
                        rows={3}
                        data-testid="mp-p2p-invite-output"
                        className="resize-none rounded border border-[var(--card-border)]/25 bg-[var(--card-bg)] p-1.5 font-mono text-[10px] text-[var(--ink)] outline-none"
                      />
                    </div>

                    <div className="flex flex-col gap-1">
                      <span className="text-[11px] font-bold text-[var(--ink-soft)]">2. Вставьте ответ от друга:</span>
                      <div className="flex gap-1.5">
                        <textarea
                          value={pasteAnswer}
                          onChange={(e) => setPasteAnswer(e.target.value)}
                          rows={3}
                          data-testid="mp-p2p-answer-input"
                          placeholder="Код ответа..."
                          className="w-full resize-none rounded border border-[var(--card-border)]/25 bg-[var(--card-bg)] p-1.5 font-mono text-[10px] text-[var(--ink)] outline-none focus:border-[#2563EB]"
                        />
                        <button
                          type="button"
                          data-testid="mp-p2p-connect-answer"
                          disabled={!pasteAnswer.trim()}
                          onClick={() => {
                            onP2pAcceptAnswer(pasteAnswer.trim());
                            setPasteAnswer('');
                          }}
                          className="shrink-0 cursor-pointer rounded-md border border-[#10B981] bg-[#10B981] px-2.5 text-xs font-bold text-white hover:bg-[#059669] disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          Подкл.
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Settings (host editable, guest read-only) */}
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="rounded-lg border border-[var(--card-border)]/20 p-3">
                <div className="mb-1.5 text-[11px] font-bold text-[var(--ink-soft)]">
                  Режим {isHost ? '' : '(меняет хост)'}
                </div>
                <div className="flex flex-wrap gap-1">
                  {MODE_ORDER.map((m) => (
                    <button
                      key={m}
                      type="button"
                      disabled={!isHost}
                      onClick={() => onUpdateRoom(m, activeRoom.difficulty)}
                      className={`cursor-pointer rounded-md border px-2.5 py-1 text-xs font-bold ${
                        activeRoom.mode === m
                          ? m === 'attack'
                            ? 'border-[#DC2626] bg-[#DC2626] text-white'
                            : 'border-[#2563EB] bg-[#2563EB] text-white'
                          : 'border-[var(--card-border)]/25 text-[var(--ink-soft)]'
                      } disabled:cursor-default disabled:opacity-75`}
                    >
                      {MODE_SPECS[m].label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="rounded-lg border border-[var(--card-border)]/20 p-3">
                <div className="mb-1.5 text-[11px] font-bold text-[var(--ink-soft)]">
                  Сложность {isHost ? '' : '(меняет хост)'}
                </div>
                <div className="flex flex-wrap gap-1">
                  {DIFF_ORDER.map((d) => (
                    <button
                      key={d}
                      type="button"
                      disabled={!isHost}
                      onClick={() => onUpdateRoom(activeRoom.mode, d, d === 'custom' ? customSettings : undefined)}
                      className={`cursor-pointer rounded-md border px-2 py-1 text-[11px] font-bold ${
                        activeRoom.difficulty === d
                          ? d === 'impossible'
                            ? 'border-[#BE123C] bg-[#BE123C] text-white'
                            : d === 'custom'
                              ? 'border-[#7C3AED] bg-[#7C3AED] text-white'
                              : 'border-[#2563EB] bg-[#2563EB] text-white'
                          : 'border-[var(--card-border)]/25 text-[var(--ink-soft)]'
                      } disabled:cursor-default disabled:opacity-75`}
                    >
                      {DIFFICULTY_SPECS[d].label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Players list */}
            <div>
              <div className="mb-1.5 text-xs font-bold text-[var(--ink-soft)]">
                Игроки ({activeRoom.players.length}/{activeRoom.maxPlayers})
              </div>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {activeRoom.players.map((p) => (
                  <div
                    key={p.id}
                    className="flex items-center justify-between gap-2 rounded-lg border-2 border-[var(--card-border)]/25 px-3 py-2"
                  >
                    <div className="flex min-w-0 items-center gap-2.5">
                      <span
                        className="h-6 w-6 shrink-0 rounded-full border-2 border-[var(--card-border)]"
                        style={{ backgroundColor: p.style.color }}
                      />
                      <div className="min-w-0">
                        <div className="truncate text-sm font-extrabold text-[var(--ink)]">
                          {p.nick} {p.id === myPlayerId && <span className="text-[11px] text-[#2563EB]">(вы)</span>}
                        </div>
                        <div className="text-[11px] font-semibold text-[var(--ink-soft)]">
                          {getWeaponSpec(p.weaponId).name}
                        </div>
                      </div>
                    </div>
                    <span
                      className={`shrink-0 rounded px-2 py-0.5 text-[11px] font-extrabold ${
                        p.isHost
                          ? 'bg-[#D97706]/15 text-[#D97706]'
                          : p.ready
                            ? 'bg-[#10B981]/15 text-[#10B981]'
                            : 'bg-[var(--surface-hover)] text-[var(--ink-soft)]'
                      }`}
                    >
                      {p.isHost ? 'Хост' : p.ready ? 'Готов' : 'Ждёт'}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Actions */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--card-border)]/15 pt-3">
              <button
                type="button"
                onClick={isP2p ? onP2pLeave : onLeaveRoom}
                className="btn-ink cursor-pointer rounded-lg border-2 border-[var(--card-border)] bg-[var(--card-bg)] px-5 py-2 text-sm font-bold text-[var(--ink)] shadow-[0_3px_0_var(--card-shadow)] hover:bg-[var(--surface-hover)]"
              >
                Выйти
              </button>

              <div className="flex items-center gap-2">
                {!isHost && meMeta && (
                  <button
                    type="button"
                    onClick={() => onToggleReady(!meMeta.ready)}
                    className={`btn-ink cursor-pointer rounded-lg border-2 border-[var(--card-border)] px-5 py-2 text-sm font-bold shadow-[0_3px_0_var(--card-shadow)] ${
                      meMeta.ready ? 'bg-[#10B981] text-white' : 'bg-[var(--card-bg)] text-[var(--ink)]'
                    }`}
                  >
                    {meMeta.ready ? 'Готов!' : 'Я готов'}
                  </button>
                )}
                {isHost && (
                  <button
                    type="button"
                    data-testid="mp-start-btn"
                    onClick={onStartMatch}
                    className="btn-ink cursor-pointer rounded-lg border-2 border-[var(--card-border)] bg-[#2563EB] px-7 py-2 text-sm font-bold text-white shadow-[0_3px_0_var(--card-shadow)] hover:bg-[#1D4ED8]"
                  >
                    Начать игру
                  </button>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

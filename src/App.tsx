import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AchievementToastStack } from './components/AchievementToastStack';
import { CoopCanvas } from './components/CoopCanvas';
import { GameCanvas, GameController } from './components/GameCanvas';
import { GameHud } from './components/GameHud';
import { type BleConnState, type MpTransport, MultiplayerModal, type P2pRole } from './components/MultiplayerModal';
import { StatusModal } from './components/StatusModal';
import { TitleOverlay } from './components/TitleOverlay';
import { UpgradeModal } from './components/UpgradeModal';
import {
  AdminAuthState,
  AdminOverrides,
  clearAdminVerification,
  completeAdminVerification,
  consumeAdminEntry,
  DEFAULT_ADMIN_OVERRIDES,
  GameLogEntry,
  loadAdminAuthState,
  loadLastGameLogs,
  saveAdminAuthState,
  saveLastGameLogs,
} from './game/adminConsole';
import {
  applyAchievementEvents,
  createEmptyAchievementProgress,
  getAchievementSummary,
  sanitizeAchievementProgress,
} from './game/achievements';
import {
  CRIT_BASE_CHANCE,
  DEFAULT_CUSTOM_SETTINGS,
  DEFAULT_PLAYER_STYLE,
  PLAYER_CONFIG,
  STORAGE_ACHIEVEMENTS_KEY,
  STORAGE_BEST_KEY,
  STORAGE_CUSTOM_DIFF_KEY,
  STORAGE_PLAYER_STYLE_KEY,
  STORAGE_RECENT_GAMES_KEY,
  STORAGE_THEME_KEY,
  STORAGE_VISUAL_THEME_KEY,
  STORAGE_WEAPONS_KEY,
} from './game/constants';
import { addRecentGame, sanitizeCustomSettings, sanitizeRecentGames } from './game/logic';
import { BleCoopClient, checkBleAvailability } from './game/bleClient';
import {
  type CoopGameOverPayload,
  type CoopInputPayload,
  type CoopSnapshot,
  type RoomDetail,
  sanitizeNickname,
} from './game/netTypes';
import { P2pLanController } from './game/p2pHost';
import { sanitizePlayerStyle } from './game/playerStyle';
import { sanitizeVisualTheme } from './game/visualThemes';
import { downloadStandaloneHtml } from './game/standaloneHtml';
import {
  createDefaultWeaponProgress,
  DEFAULT_WEAPON_ID,
  equipWeapon,
  sanitizeWeaponProgress,
  unlockWeapon,
} from './game/weapons';
import {
  AchievementEvent,
  AchievementProgress,
  AchievementToast,
  BuffKind,
  CubeKind,
  CustomDifficultySettings,
  DifficultyId,
  GameMode,
  HudSnapshot,
  PlayerStyle,
  RecentGameEntry,
  ThemeMode,
  TrapKind,
  UpgradeId,
  VisualThemeId,
  WeaponId,
  WeaponProgress,
} from './game/types';

function readBestScore(): number {
  try {
    const raw = window.localStorage.getItem(STORAGE_BEST_KEY);
    const parsed = raw ? Number.parseInt(raw, 10) : 0;
    return Number.isFinite(parsed) && parsed > 0 ? parsed : 0;
  } catch {
    return 0;
  }
}

function readTheme(): ThemeMode {
  try {
    return window.localStorage.getItem(STORAGE_THEME_KEY) === 'dark' ? 'dark' : 'light';
  } catch {
    return 'light';
  }
}

function readVisualTheme(): VisualThemeId {
  try {
    return sanitizeVisualTheme(window.localStorage.getItem(STORAGE_VISUAL_THEME_KEY));
  } catch {
    return 'classic';
  }
}

function readCustomSettings(): CustomDifficultySettings {
  try {
    const raw = window.localStorage.getItem(STORAGE_CUSTOM_DIFF_KEY);
    if (!raw) return { ...DEFAULT_CUSTOM_SETTINGS };
    return sanitizeCustomSettings(JSON.parse(raw));
  } catch {
    return { ...DEFAULT_CUSTOM_SETTINGS };
  }
}

function readRecentGames(): RecentGameEntry[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_RECENT_GAMES_KEY);
    if (!raw) return [];
    return sanitizeRecentGames(JSON.parse(raw));
  } catch {
    return [];
  }
}

function readPlayerStyle(): PlayerStyle {
  try {
    const raw = window.localStorage.getItem(STORAGE_PLAYER_STYLE_KEY);
    if (!raw) return { ...DEFAULT_PLAYER_STYLE };
    return sanitizePlayerStyle(JSON.parse(raw));
  } catch {
    return { ...DEFAULT_PLAYER_STYLE };
  }
}

function readAchievements(): AchievementProgress {
  try {
    const raw = window.localStorage.getItem(STORAGE_ACHIEVEMENTS_KEY);
    if (!raw) return createEmptyAchievementProgress();
    return sanitizeAchievementProgress(JSON.parse(raw));
  } catch {
    return createEmptyAchievementProgress();
  }
}

function readWeaponProgress(): WeaponProgress {
  try {
    const raw = window.localStorage.getItem(STORAGE_WEAPONS_KEY);
    if (!raw) return createDefaultWeaponProgress();
    return sanitizeWeaponProgress(JSON.parse(raw));
  } catch {
    return createDefaultWeaponProgress();
  }
}

export default function App() {
  const controllerRef = useRef<GameController | null>(null);
  const toastTimersRef = useRef<number[]>([]);
  const [bestScore, setBestScore] = useState<number>(() => readBestScore());
  const [recentGames, setRecentGames] = useState<RecentGameEntry[]>(() => readRecentGames());
  const [achievementProgress, setAchievementProgress] = useState<AchievementProgress>(() =>
    readAchievements()
  );
  const achievementProgressRef = useRef<AchievementProgress>(achievementProgress);
  const [achievementToasts, setAchievementToasts] = useState<AchievementToast[]>([]);
  const [gameMode, setGameMode] = useState<GameMode>('survival');
  const [difficulty, setDifficulty] = useState<DifficultyId>('normal');
  const [customSettings, setCustomSettings] = useState<CustomDifficultySettings>(() =>
    readCustomSettings()
  );
  const [playerStyle, setPlayerStyle] = useState<PlayerStyle>(() => readPlayerStyle());
  const [weaponProgress, setWeaponProgress] = useState<WeaponProgress>(() => readWeaponProgress());
  const [theme, setTheme] = useState<ThemeMode>(() => readTheme());
  const [visualTheme, setVisualTheme] = useState<VisualThemeId>(() => readVisualTheme());
  const [muted, setMuted] = useState(false);
  const [adminOverrides, setAdminOverrides] = useState<AdminOverrides>(() => ({
    ...DEFAULT_ADMIN_OVERRIDES,
  }));
  const [adminAuth, setAdminAuth] = useState<AdminAuthState>(() => loadAdminAuthState());
  const adminAuthRef = useRef<AdminAuthState>(adminAuth);
  const [lastGameLogs, setLastGameLogs] = useState<GameLogEntry[]>(() => loadLastGameLogs());

  // Multiplayer state (serverless only: Web Bluetooth BLE client + direct WebRTC P2P)
  const bleRef = useRef<BleCoopClient | null>(null);
  const p2pRef = useRef<P2pLanController | null>(null);
  const [mpTransport, setMpTransport] = useState<MpTransport>('ble');
  const mpTransportRef = useRef<MpTransport>('ble');
  mpTransportRef.current = mpTransport;
  const bleAvailability = useMemo(() => checkBleAvailability(), []);
  const [bleState, setBleState] = useState<BleConnState>('idle');
  const [bleStatusText, setBleStatusText] = useState('Не подключено');
  const [bleDeviceName, setBleDeviceName] = useState<string | null>(null);
  const [p2pRole, setP2pRole] = useState<P2pRole>('idle');
  const [p2pStatusText, setP2pStatusText] = useState('Не запущено');
  const [p2pInviteCode, setP2pInviteCode] = useState<string | null>(null);
  const [p2pAnswerCode, setP2pAnswerCode] = useState<string | null>(null);
  const [p2pPeersCount, setP2pPeersCount] = useState(0);
  const [mpOpen, setMpOpen] = useState(false);
  const [mpError, setMpError] = useState<string | null>(null);
  const [mpPlayerId, setMpPlayerId] = useState<string | null>(null);
  const [mpNick, setMpNick] = useState<string>(() => {
    try {
      return sanitizeNickname(window.localStorage.getItem('circle_vs_cubes_nick_v1'), 'Игрок');
    } catch {
      return 'Игрок';
    }
  });
  const [mpRoom, setMpRoom] = useState<RoomDetail | null>(null);
  const [coopSnap, setCoopSnap] = useState<CoopSnapshot | null>(null);
  const [coopGameOver, setCoopGameOver] = useState<CoopGameOverPayload | null>(null);

  const mpNickRef = useRef(mpNick);
  mpNickRef.current = mpNick;
  const playerStyleRef = useRef(playerStyle);
  playerStyleRef.current = playerStyle;
  const weaponRef = useRef(weaponProgress.equipped);
  weaponRef.current = weaponProgress.equipped;

  useEffect(() => {
    if (!bleRef.current) {
      bleRef.current = new BleCoopClient({
        onStatusChange: setBleState,
        onStatusText: setBleStatusText,
        onDeviceName: setBleDeviceName,
        onError: setMpError,
        onPlayerId: (id) => {
          if (mpTransportRef.current === 'ble') setMpPlayerId(id);
        },
        onRoomState: (room) => {
          if (mpTransportRef.current === 'ble') setMpRoom(room);
        },
        onSnapshot: (snap) => {
          if (mpTransportRef.current === 'ble') setCoopSnap(snap);
        },
        onGameOver: (summary) => {
          if (mpTransportRef.current === 'ble') setCoopGameOver(summary);
        },
      });
    }
    bleRef.current.setProfile(mpNick, playerStyle, weaponProgress.equipped);
  }, [mpNick, playerStyle, weaponProgress.equipped]);

  useEffect(() => {
    if (!p2pRef.current) {
      p2pRef.current = new P2pLanController({
        onRoleChange: setP2pRole,
        onStatusText: setP2pStatusText,
        onError: setMpError,
        onPlayerId: (id) => {
          if (mpTransportRef.current === 'p2p') setMpPlayerId(id);
        },
        onRoomState: (room) => {
          if (mpTransportRef.current === 'p2p') setMpRoom(room);
        },
        onSnapshot: (snap) => {
          if (mpTransportRef.current === 'p2p') setCoopSnap(snap);
        },
        onGameOver: (summary) => {
          if (mpTransportRef.current === 'p2p') setCoopGameOver(summary);
        },
        onPendingInviteChange: setP2pInviteCode,
        onGuestAnswerChange: setP2pAnswerCode,
        onConnectedPeersChange: setP2pPeersCount,
      });
    }
    p2pRef.current.setProfile(mpNick, playerStyle, weaponProgress.equipped);
  }, [mpNick, playerStyle, weaponProgress.equipped]);

  useEffect(() => {
    try {
      window.localStorage.setItem('circle_vs_cubes_nick_v1', mpNick);
    } catch {
      // Ignore storage restrictions
    }
  }, [mpNick]);

  useEffect(() => {
    return () => {
      bleRef.current?.disconnect();
      p2pRef.current?.leave();
    };
  }, []);

  const handleOpenMp = useCallback(() => {
    setMpOpen(true);
  }, []);

  const handleTransportChange = useCallback((next: MpTransport) => {
    if (next === mpTransportRef.current) return;
    setMpError(null);
    if (mpTransportRef.current === 'p2p') {
      p2pRef.current?.leave();
    } else {
      bleRef.current?.disconnect();
    }
    setMpRoom(null);
    setCoopSnap(null);
    setCoopGameOver(null);
    setMpTransport(next);
    mpTransportRef.current = next;
  }, []);

  const handleBleConnect = useCallback((showAll: boolean) => {
    setMpTransport('ble');
    mpTransportRef.current = 'ble';
    bleRef.current?.setProfile(mpNickRef.current, playerStyleRef.current, weaponRef.current);
    void bleRef.current?.connect(showAll);
  }, []);

  const handleBleDisconnect = useCallback(() => {
    bleRef.current?.disconnect();
    setMpRoom(null);
    setCoopSnap(null);
    setCoopGameOver(null);
  }, []);

  const handleP2pCreateHost = useCallback(
    (name: string, mode: GameMode, diff: DifficultyId, custom: CustomDifficultySettings) => {
      setMpTransport('p2p');
      mpTransportRef.current = 'p2p';
      p2pRef.current?.setProfile(mpNickRef.current, playerStyleRef.current, weaponRef.current);
      p2pRef.current?.createHostRoom(name, mode, diff, custom);
    },
    []
  );

  const handleP2pCreateInvite = useCallback(() => {
    void p2pRef.current?.createInviteCode();
  }, []);

  const handleP2pAcceptAnswer = useCallback((raw: string) => {
    void p2pRef.current?.acceptAnswerCode(raw);
  }, []);

  const handleP2pAcceptInvite = useCallback((raw: string) => {
    setMpTransport('p2p');
    mpTransportRef.current = 'p2p';
    p2pRef.current?.setProfile(mpNickRef.current, playerStyleRef.current, weaponRef.current);
    void p2pRef.current?.acceptInviteAsGuest(raw);
  }, []);

  const handleP2pLeave = useCallback(() => {
    p2pRef.current?.leave();
    setMpRoom(null);
    setCoopSnap(null);
    setCoopGameOver(null);
  }, []);

  const handleLeaveRoom = useCallback(() => {
    if (mpTransportRef.current === 'p2p') {
      p2pRef.current?.leave();
    } else {
      bleRef.current?.disconnect();
    }
    setMpRoom(null);
    setCoopSnap(null);
    setCoopGameOver(null);
  }, []);

  const handleUpdateRoom = useCallback(
    (mode: GameMode, diff: DifficultyId, custom?: CustomDifficultySettings) => {
      if (mpTransportRef.current === 'p2p') {
        p2pRef.current?.updateSettings(mode, diff, custom);
      }
    },
    []
  );

  const handleToggleReady = useCallback((ready: boolean) => {
    if (mpTransportRef.current === 'p2p') {
      p2pRef.current?.setReady(ready);
    } else {
      bleRef.current?.setReady(ready);
    }
  }, []);

  const handleStartMpMatch = useCallback(() => {
    if (mpTransportRef.current === 'p2p') {
      p2pRef.current?.startMatch();
    }
  }, []);

  const handleReturnMpLobby = useCallback(() => {
    if (mpTransportRef.current === 'p2p') {
      p2pRef.current?.returnToLobby();
    }
    setMpOpen(true);
  }, []);

  const handleSendCoopInput = useCallback((input: CoopInputPayload) => {
    if (mpTransportRef.current === 'p2p') {
      p2pRef.current?.sendInput(input);
    } else {
      bleRef.current?.sendInput(input);
    }
  }, []);

  const handlePickCoopUpgrade = useCallback((id: UpgradeId) => {
    if (mpTransportRef.current === 'p2p') {
      p2pRef.current?.pickUpgrade(id);
    } else {
      bleRef.current?.pickUpgrade(id);
    }
  }, []);

  const inCoopMatch = Boolean(mpRoom && (mpRoom.status === 'playing' || mpRoom.status === 'gameover'));

  useEffect(() => {
    return () => {
      for (const id of toastTimersRef.current) {
        window.clearTimeout(id);
      }
      toastTimersRef.current = [];
    };
  }, []);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    try {
      window.localStorage.setItem(STORAGE_THEME_KEY, theme);
    } catch {
      // Ignore storage restrictions
    }
  }, [theme]);

  useEffect(() => {
    document.documentElement.dataset.visualTheme = visualTheme;
    try {
      window.localStorage.setItem(STORAGE_VISUAL_THEME_KEY, visualTheme);
    } catch {
      // Ignore storage restrictions
    }
  }, [visualTheme]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_CUSTOM_DIFF_KEY, JSON.stringify(customSettings));
    } catch {
      // Ignore storage restrictions
    }
  }, [customSettings]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_PLAYER_STYLE_KEY, JSON.stringify(playerStyle));
    } catch {
      // Ignore storage restrictions
    }
  }, [playerStyle]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_WEAPONS_KEY, JSON.stringify(weaponProgress));
    } catch {
      // Ignore storage restrictions
    }
  }, [weaponProgress]);

  const autoStart = useMemo(() => {
    try {
      return new URLSearchParams(window.location.search).get('autostart') === '1';
    } catch {
      return false;
    }
  }, []);

  const [hud, setHud] = useState<HudSnapshot>(() => ({
    phase: autoStart ? 'playing' : 'title',
    mode: 'survival',
    weaponId: DEFAULT_WEAPON_ID,
    difficulty: 'normal',
    score: 0,
    bestScore: readBestScore(),
    kills: 0,
    wave: 1,
    combo: 0,
    hp: PLAYER_CONFIG.maxHp,
    maxHp: PLAYER_CONFIG.maxHp,
    ghostHp: PLAYER_CONFIG.maxHp,
    houseHp: 0,
    houseMaxHp: 0,
    enemyBaseHp: 0,
    enemyBaseMaxHp: 0,
    enemyBasesAlive: 0,
    respawnTimer: 0,
    ammo: PLAYER_CONFIG.maxAmmo,
    maxAmmo: PLAYER_CONFIG.maxAmmo,
    reloading: false,
    reloadProgress: 0,
    dashReady: true,
    dashProgress: 1,
    waveBannerVisible: false,
    bulletDamage: PLAYER_CONFIG.bulletDamage,
    multishot: 1,
    pierce: 0,
    critChance: CRIT_BASE_CHANCE,
    debuffs: [],
    buffs: [],
    upgradeChoices: [],
    endSnapshot: null,
    adminTainted: false,
  }));

  const handleBestScore = useCallback((nextBest: number) => {
    setBestScore(nextBest);
    try {
      window.localStorage.setItem(STORAGE_BEST_KEY, String(nextBest));
    } catch {
      // Ignore storage restrictions
    }
  }, []);

  const handleGameOver = useCallback((entry: RecentGameEntry) => {
    setRecentGames((prev) => {
      const next = addRecentGame(prev, entry);
      try {
        window.localStorage.setItem(STORAGE_RECENT_GAMES_KEY, JSON.stringify(next));
      } catch {
        // Ignore storage restrictions
      }
      return next;
    });
  }, []);

  const handleAchievementEvents = useCallback((events: AchievementEvent[]) => {
    if (events.length === 0) return;
    const prev = achievementProgressRef.current;
    const { next, toasts } = applyAchievementEvents(prev, events);
    if (next === prev) return;
    achievementProgressRef.current = next;
    setAchievementProgress(next);
    try {
      window.localStorage.setItem(STORAGE_ACHIEVEMENTS_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage restrictions
    }
    if (toasts.length > 0) {
      setAchievementToasts((cur) => [...cur, ...toasts].slice(-5));
      for (const t of toasts) {
        const timerId = window.setTimeout(() => {
          setAchievementToasts((cur) => cur.filter((x) => x.uid !== t.uid));
          toastTimersRef.current = toastTimersRef.current.filter((id) => id !== timerId);
        }, 3800);
        toastTimersRef.current.push(timerId);
      }
    }
  }, []);

  const handleToggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  }, []);

  const handleBuyWeapon = useCallback((id: WeaponId) => {
    const earnedCi = getAchievementSummary(achievementProgressRef.current).earnedCi;
    setWeaponProgress((prev) => {
      const res = unlockWeapon(prev, id, earnedCi);
      return res.ok ? res.next : prev;
    });
  }, []);

  const handleEquipWeapon = useCallback((id: WeaponId) => {
    setWeaponProgress((prev) => equipWeapon(prev, id));
  }, []);

  const handleStart = useCallback(() => {
    controllerRef.current?.start(difficulty, customSettings, gameMode, weaponProgress.equipped);
  }, [difficulty, customSettings, gameMode, weaponProgress.equipped]);

  const handleTogglePause = useCallback(() => {
    controllerRef.current?.togglePause();
  }, []);

  const handleResume = useCallback(() => {
    controllerRef.current?.resume();
  }, []);

  const handleToTitle = useCallback(() => {
    controllerRef.current?.toTitle();
  }, []);

  const handleToggleMute = useCallback(() => {
    controllerRef.current?.toggleMute();
  }, []);

  const handlePickUpgrade = useCallback((id: UpgradeId) => {
    controllerRef.current?.chooseUpgrade(id);
  }, []);

  const handleChangeAdminOverrides = useCallback((next: AdminOverrides) => {
    setAdminOverrides(next);
    controllerRef.current?.setAdminOverrides(next);
  }, []);

  const handleConsumeConsoleEntry = useCallback((): boolean => {
    const { unlocked, next } = consumeAdminEntry(adminAuthRef.current);
    adminAuthRef.current = next;
    setAdminAuth(next);
    saveAdminAuthState(next);
    return unlocked;
  }, []);

  const handleAdminVerified = useCallback(() => {
    const next = completeAdminVerification();
    adminAuthRef.current = next;
    setAdminAuth(next);
    saveAdminAuthState(next);
  }, []);

  const handleAdminLogout = useCallback(() => {
    const next = clearAdminVerification();
    adminAuthRef.current = next;
    setAdminAuth(next);
    saveAdminAuthState(next);
  }, []);

  const handleAdminSpawnBuff = useCallback((kind: BuffKind) => {
    controllerRef.current?.spawnBuff(kind);
  }, []);

  const handleAdminApplyBuff = useCallback((kind: BuffKind) => {
    controllerRef.current?.applyBuff(kind);
  }, []);

  const handleAdminSpawnTrap = useCallback((kind: TrapKind) => {
    controllerRef.current?.spawnTrap(kind);
  }, []);

  const handleAdminApplyDebuff = useCallback((kind: TrapKind) => {
    controllerRef.current?.applyDebuff(kind);
  }, []);

  const handleAdminSpawnEnemy = useCallback((kind: CubeKind) => {
    controllerRef.current?.spawnEnemy(kind);
  }, []);

  const handleClearLogs = useCallback(() => {
    setLastGameLogs([]);
    saveLastGameLogs([]);
  }, []);

  return (
    <main className="relative h-screen w-screen overflow-hidden bg-[var(--paper-bg)]">
      {inCoopMatch && mpRoom ? (
        <CoopCanvas
          snap={coopSnap}
          room={mpRoom}
          myPlayerId={mpPlayerId}
          gameOver={coopGameOver}
          theme={theme}
          visualTheme={visualTheme}
          onSendInput={handleSendCoopInput}
          onPickUpgrade={handlePickCoopUpgrade}
          onToggleTheme={handleToggleTheme}
          onReturnLobby={handleReturnMpLobby}
          onRematch={handleStartMpMatch}
          onLeave={handleLeaveRoom}
        />
      ) : (
      <>
      <GameCanvas
        bestScore={bestScore}
        mode={gameMode}
        difficulty={difficulty}
        customSettings={customSettings}
        theme={theme}
        visualTheme={visualTheme}
        playerStyle={playerStyle}
        weaponId={weaponProgress.equipped}
        adminOverrides={adminOverrides}
        onHudUpdate={setHud}
        onBestScore={handleBestScore}
        onGameOver={handleGameOver}
        onAchievementEvents={handleAchievementEvents}
        onLogsUpdate={setLastGameLogs}
        onMuteChange={setMuted}
        controllerRef={controllerRef}
        autoStart={autoStart}
      />

      {hud.phase === 'title' && (
        <TitleOverlay
          bestScore={bestScore}
          recentGames={recentGames}
          achievementProgress={achievementProgress}
          gameMode={gameMode}
          difficulty={difficulty}
          customSettings={customSettings}
          playerStyle={playerStyle}
          weaponProgress={weaponProgress}
          theme={theme}
          visualTheme={visualTheme}
          onGameModeChange={setGameMode}
          onDifficultyChange={setDifficulty}
          onCustomSettingsChange={setCustomSettings}
          onPlayerStyleChange={setPlayerStyle}
          onBuyWeapon={handleBuyWeapon}
          onEquipWeapon={handleEquipWeapon}
          onToggleTheme={handleToggleTheme}
          onVisualThemeChange={setVisualTheme}
          onStart={handleStart}
          onOpenMultiplayer={handleOpenMp}
          onDownloadHtml={downloadStandaloneHtml}
          adminAuth={adminAuth}
          onConsumeConsoleEntry={handleConsumeConsoleEntry}
          onAdminVerified={handleAdminVerified}
          onAdminLogout={handleAdminLogout}
          adminOverrides={adminOverrides}
          onChangeAdminOverrides={handleChangeAdminOverrides}
          onAdminSpawnBuff={handleAdminSpawnBuff}
          onAdminApplyBuff={handleAdminApplyBuff}
          onAdminSpawnTrap={handleAdminSpawnTrap}
          onAdminApplyDebuff={handleAdminApplyDebuff}
          onAdminSpawnEnemy={handleAdminSpawnEnemy}
          logs={lastGameLogs}
          onClearLogs={handleClearLogs}
        />
      )}

      {(hud.phase === 'playing' || hud.phase === 'paused' || hud.phase === 'upgrade') && (
        <GameHud
          hud={hud}
          muted={muted}
          theme={theme}
          visualTheme={visualTheme}
          onToggleTheme={handleToggleTheme}
          onToggleMute={handleToggleMute}
          onTogglePause={handleTogglePause}
        />
      )}

      {hud.phase === 'upgrade' && hud.upgradeChoices.length > 0 && (
        <UpgradeModal
          wave={hud.wave}
          choices={hud.upgradeChoices}
          onPick={handlePickUpgrade}
        />
      )}

      {(hud.phase === 'paused' || hud.phase === 'gameover') && (
        <StatusModal
          mode={hud.phase}
          endSnapshot={hud.endSnapshot}
          recentGames={recentGames}
          gameMode={gameMode}
          difficulty={difficulty}
          theme={theme}
          visualTheme={visualTheme}
          onGameModeChange={setGameMode}
          onDifficultyChange={setDifficulty}
          onVisualThemeChange={setVisualTheme}
          onResume={handleResume}
          onRestart={handleStart}
          onToTitle={handleToTitle}
          onDownloadHtml={downloadStandaloneHtml}
          adminAuth={adminAuth}
          adminTainted={hud.adminTainted}
          onConsumeConsoleEntry={handleConsumeConsoleEntry}
          onAdminVerified={handleAdminVerified}
          onAdminLogout={handleAdminLogout}
          adminOverrides={adminOverrides}
          onChangeAdminOverrides={handleChangeAdminOverrides}
          onAdminSpawnBuff={handleAdminSpawnBuff}
          onAdminApplyBuff={handleAdminApplyBuff}
          onAdminSpawnTrap={handleAdminSpawnTrap}
          onAdminApplyDebuff={handleAdminApplyDebuff}
          onAdminSpawnEnemy={handleAdminSpawnEnemy}
          logs={lastGameLogs}
          onClearLogs={handleClearLogs}
        />
      )}

      <AchievementToastStack toasts={achievementToasts} />
      </>
      )}

      {mpOpen && !inCoopMatch && (
        <MultiplayerModal
          theme={theme}
          transport={mpTransport}
          errorText={mpError}
          myPlayerId={mpPlayerId}
          nick={mpNick}
          activeRoom={mpRoom}
          customSettings={customSettings}
          defaultMode={gameMode}
          defaultDifficulty={difficulty}
          bleAvailability={bleAvailability}
          bleState={bleState}
          bleStatusText={bleStatusText}
          bleDeviceName={bleDeviceName}
          p2pRole={p2pRole}
          p2pStatusText={p2pStatusText}
          p2pInviteCode={p2pInviteCode}
          p2pAnswerCode={p2pAnswerCode}
          p2pPeersCount={p2pPeersCount}
          onTransportChange={handleTransportChange}
          onNickChange={(v) => setMpNick(sanitizeNickname(v, ''))}
          onClose={() => setMpOpen(false)}
          onBleConnect={handleBleConnect}
          onBleDisconnect={handleBleDisconnect}
          onLeaveRoom={handleLeaveRoom}
          onUpdateRoom={handleUpdateRoom}
          onToggleReady={handleToggleReady}
          onStartMatch={handleStartMpMatch}
          onClearError={() => setMpError(null)}
          onP2pCreateHost={handleP2pCreateHost}
          onP2pCreateInvite={handleP2pCreateInvite}
          onP2pAcceptAnswer={handleP2pAcceptAnswer}
          onP2pAcceptInvite={handleP2pAcceptInvite}
          onP2pLeave={handleP2pLeave}
        />
      )}
    </main>
  );
}

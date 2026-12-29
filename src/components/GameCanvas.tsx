import { useEffect, useRef } from 'react';
import {
  AdminOverrides,
  appendGameLog,
  GameLogEntry,
  saveLastGameLogs,
} from '../game/adminConsole';
import { gameAudio } from '../game/audio';
import {
  adminApplyBuffNow,
  adminApplyDebuffNow,
  adminSpawnBuff,
  adminSpawnEnemy,
  adminSpawnTrap,
  applyUpgrade,
  createEmptyInput,
  createInitialState,
  createRecentEntryFromSnapshot,
  getEnemyBasePosition,
  getHudSnapshot,
  resetForPlay,
  setAdminOverrides,
  updateSimulation,
} from '../game/logic';
import { renderGame } from '../game/renderer';
import {
  AchievementEvent,
  BuffKind,
  CubeKind,
  CustomDifficultySettings,
  DifficultyId,
  GameMode,
  GamePhase,
  GameState,
  HudSnapshot,
  InputState,
  PlayerStyle,
  RecentGameEntry,
  ThemeMode,
  TrapKind,
  UpgradeId,
  VisualThemeId,
  WeaponId,
} from '../game/types';

export interface GameController {
  start: (
    difficulty?: DifficultyId,
    customSettings?: CustomDifficultySettings,
    mode?: GameMode,
    weaponId?: WeaponId
  ) => void;
  togglePause: () => void;
  resume: () => void;
  toTitle: () => void;
  toggleMute: () => boolean;
  chooseUpgrade: (id: UpgradeId) => void;
  setAdminOverrides: (overrides: AdminOverrides) => void;
  spawnBuff: (kind: BuffKind) => void;
  applyBuff: (kind: BuffKind) => void;
  spawnTrap: (kind: TrapKind) => void;
  applyDebuff: (kind: TrapKind) => void;
  spawnEnemy: (kind: CubeKind) => void;
  getLogs: () => GameLogEntry[];
}

interface GameCanvasProps {
  bestScore: number;
  mode: GameMode;
  difficulty: DifficultyId;
  customSettings: CustomDifficultySettings;
  theme: ThemeMode;
  visualTheme: VisualThemeId;
  playerStyle: PlayerStyle;
  weaponId: WeaponId;
  adminOverrides: AdminOverrides;
  onHudUpdate: (snapshot: HudSnapshot) => void;
  onBestScore: (score: number) => void;
  onGameOver: (entry: RecentGameEntry) => void;
  onAchievementEvents: (events: AchievementEvent[]) => void;
  onLogsUpdate: (logs: GameLogEntry[]) => void;
  onMuteChange: (muted: boolean) => void;
  controllerRef: React.MutableRefObject<GameController | null>;
  autoStart: boolean;
}

export function GameCanvas({
  bestScore,
  mode,
  difficulty,
  customSettings,
  theme,
  visualTheme,
  playerStyle,
  weaponId,
  adminOverrides,
  onHudUpdate,
  onBestScore,
  onGameOver,
  onAchievementEvents,
  onLogsUpdate,
  onMuteChange,
  controllerRef,
  autoStart,
}: GameCanvasProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const callbacksRef = useRef({
    onHudUpdate,
    onBestScore,
    onGameOver,
    onAchievementEvents,
    onLogsUpdate,
    onMuteChange,
    bestScore,
    mode,
    difficulty,
    customSettings,
    theme,
    visualTheme,
    playerStyle,
    weaponId,
    adminOverrides,
  });
  callbacksRef.current = {
    onHudUpdate,
    onBestScore,
    onGameOver,
    onAchievementEvents,
    onLogsUpdate,
    onMuteChange,
    bestScore,
    mode,
    difficulty,
    customSettings,
    theme,
    visualTheme,
    playerStyle,
    weaponId,
    adminOverrides,
  };

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const initRect = container.getBoundingClientRect();
    const state: GameState = createInitialState(
      initRect.width || window.innerWidth,
      initRect.height || window.innerHeight,
      callbacksRef.current.bestScore,
      Math.random,
      callbacksRef.current.difficulty,
      callbacksRef.current.customSettings,
      callbacksRef.current.mode,
      callbacksRef.current.weaponId,
      callbacksRef.current.adminOverrides
    );

    const input: InputState = createEmptyInput();
    input.aimWorldX = state.width * 0.65;
    input.aimWorldY = state.height * 0.42;

    const heldKeys = new Set<string>();
    let lastBestSent = state.bestScore;
    let lastRecordedRunId = '';
    let lastPhase: GamePhase = state.phase;
    let lastHudSignature = '';
    let lastHudPushTime = 0;

    const syncBodyState = (phase: GamePhase) => {
      document.body.dataset.state = phase;
    };

    const clearHeldInputs = () => {
      heldKeys.clear();
      input.up = false;
      input.down = false;
      input.left = false;
      input.right = false;
      input.shootHeld = false;
      input.shootJustPressed = false;
      input.reloadJustPressed = false;
      input.dashJustPressed = false;
    };

    const pushHud = (now: number, force = false) => {
      const snap = getHudSnapshot(state);
      const debuffKey = snap.debuffs.map((d) => `${d.kind}:${Math.ceil(d.timer * 10)}`).join(',');
      const buffKey = snap.buffs.map((b) => `${b.kind}:${Math.ceil(b.timer * 10)}`).join(',');
      const sig = `${snap.phase}|${snap.mode}|${snap.weaponId}|${snap.difficulty}|${snap.score}|${snap.bestScore}|${snap.kills}|${snap.wave}|${snap.combo}|${snap.hp}|${snap.ghostHp}|${snap.houseHp}|${snap.houseMaxHp}|${snap.enemyBaseHp}|${snap.enemyBaseMaxHp}|${snap.enemyBasesAlive}|${Math.ceil(snap.respawnTimer * 10)}|${snap.ammo}|${snap.maxAmmo}|${snap.bulletDamage}|${snap.multishot}|${snap.pierce}|${snap.critChance}|${debuffKey}|${buffKey}|${snap.reloading ? 1 : 0}|${snap.dashReady ? 1 : 0}|${snap.waveBannerVisible ? 1 : 0}`;
      const progressActive =
        snap.reloading ||
        !snap.dashReady ||
        snap.debuffs.length > 0 ||
        snap.buffs.length > 0 ||
        snap.respawnTimer > 0;
      if (!force && sig === lastHudSignature && (!progressActive || now - lastHudPushTime < 45)) {
        return;
      }
      lastHudSignature = sig;
      lastHudPushTime = now;
      callbacksRef.current.onHudUpdate(snap);
    };

    const startGame = (
      fromUserGesture = true,
      nextDifficulty?: DifficultyId,
      nextCustom?: CustomDifficultySettings,
      nextMode?: GameMode,
      nextWeapon?: WeaponId
    ) => {
      if (fromUserGesture) {
        gameAudio.unlock();
      }
      if (document.activeElement instanceof HTMLElement) {
        document.activeElement.blur();
      }
      clearHeldInputs();
      resetForPlay(
        state,
        nextDifficulty ?? callbacksRef.current.difficulty,
        nextCustom ?? callbacksRef.current.customSettings,
        nextMode ?? callbacksRef.current.mode,
        nextWeapon ?? callbacksRef.current.weaponId
      );
      state.bestScore = Math.max(state.bestScore, callbacksRef.current.bestScore);
      syncBodyState('playing');
      lastPhase = 'playing';
      canvas.focus({ preventScroll: true });
      pushHud(performance.now(), true);
    };

    const togglePause = () => {
      if (state.phase === 'playing') {
        state.phase = 'paused';
        clearHeldInputs();
        syncBodyState('paused');
        lastPhase = 'paused';
        pushHud(performance.now(), true);
      } else if (state.phase === 'paused') {
        state.phase = 'playing';
        clearHeldInputs();
        syncBodyState('playing');
        lastPhase = 'playing';
        canvas.focus({ preventScroll: true });
        pushHud(performance.now(), true);
      }
    };

    const resumeGame = () => {
      if (state.phase === 'paused') {
        togglePause();
      }
    };

    const persistLogs = () => {
      if (state.logs.length === 0) return;
      const snapshot = state.logs.slice();
      saveLastGameLogs(snapshot);
      callbacksRef.current.onLogsUpdate(snapshot);
    };

    const goToTitle = () => {
      persistLogs();
      clearHeldInputs();
      const fresh = createInitialState(
        state.width,
        state.height,
        state.bestScore,
        Math.random,
        callbacksRef.current.difficulty,
        callbacksRef.current.customSettings,
        callbacksRef.current.mode,
        callbacksRef.current.weaponId,
        callbacksRef.current.adminOverrides
      );
      Object.assign(state, fresh);
      syncBodyState('title');
      lastPhase = 'title';
      pushHud(performance.now(), true);
    };

    const toggleMute = () => {
      gameAudio.unlock();
      const muted = gameAudio.toggleMute();
      callbacksRef.current.onMuteChange(muted);
      return muted;
    };

    const chooseUpgrade = (id: UpgradeId) => {
      if (state.phase !== 'upgrade') return;
      gameAudio.unlock();
      if (applyUpgrade(state, id)) {
        clearHeldInputs();
        syncBodyState('playing');
        lastPhase = 'playing';
        canvas.focus({ preventScroll: true });
        pushHud(performance.now(), true);
      }
    };

    const applyAdmin = (overrides: AdminOverrides) => {
      setAdminOverrides(state, overrides);
      persistLogs();
      pushHud(performance.now(), true);
    };

    const spawnAdminBuff = (kind: BuffKind) => {
      adminSpawnBuff(state, kind);
      persistLogs();
      pushHud(performance.now(), true);
    };

    const applyAdminBuff = (kind: BuffKind) => {
      adminApplyBuffNow(state, kind);
      persistLogs();
      pushHud(performance.now(), true);
    };

    const spawnAdminTrap = (kind: TrapKind) => {
      adminSpawnTrap(state, kind);
      persistLogs();
      pushHud(performance.now(), true);
    };

    const applyAdminDebuff = (kind: TrapKind) => {
      adminApplyDebuffNow(state, kind);
      persistLogs();
      pushHud(performance.now(), true);
    };

    const spawnAdminEnemy = (kind: CubeKind) => {
      adminSpawnEnemy(state, kind);
      persistLogs();
      pushHud(performance.now(), true);
    };

    controllerRef.current = {
      start: (
        nextDiff?: DifficultyId,
        nextCustom?: CustomDifficultySettings,
        nextMode?: GameMode,
        nextWeapon?: WeaponId
      ) => startGame(true, nextDiff, nextCustom, nextMode, nextWeapon),
      togglePause,
      resume: resumeGame,
      toTitle: goToTitle,
      toggleMute,
      chooseUpgrade,
      setAdminOverrides: applyAdmin,
      spawnBuff: spawnAdminBuff,
      applyBuff: applyAdminBuff,
      spawnTrap: spawnAdminTrap,
      applyDebuff: applyAdminDebuff,
      spawnEnemy: spawnAdminEnemy,
      getLogs: () => state.logs.slice(),
    };

    const resizeCanvas = () => {
      const rect = container.getBoundingClientRect();
      const w = Math.max(320, Math.floor(rect.width));
      const h = Math.max(320, Math.floor(rect.height));
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      state.width = w;
      state.height = h;
      if (state.house) {
        state.house.x = w / 2;
        state.house.y = h / 2;
      }
      for (const eb of state.enemyBases) {
        const bp = getEnemyBasePosition(w, h, eb.side);
        eb.x = bp.x;
        eb.y = bp.y;
      }
      if (state.phase === 'title') {
        state.player.x = w / 2;
        state.player.y = Math.min(h - 96, h / 2 + 150);
      }
    };

    resizeCanvas();
    const resizeObserver = new ResizeObserver(resizeCanvas);
    resizeObserver.observe(container);

    const screenToWorld = (clientX: number, clientY: number) => {
      const rect = canvas.getBoundingClientRect();
      return {
        x: clientX - rect.left,
        y: clientY - rect.top,
      };
    };

    const updateMoveFlags = () => {
      input.up = heldKeys.has('KeyW') || heldKeys.has('ArrowUp');
      input.down = heldKeys.has('KeyS') || heldKeys.has('ArrowDown');
      input.left = heldKeys.has('KeyA') || heldKeys.has('ArrowLeft');
      input.right = heldKeys.has('KeyD') || heldKeys.has('ArrowRight');
    };

    const onKeyDown = (e: KeyboardEvent) => {
      const code = e.code;

      if (
        code === 'ArrowUp' ||
        code === 'ArrowDown' ||
        code === 'ArrowLeft' ||
        code === 'ArrowRight' ||
        code === 'Space'
      ) {
        e.preventDefault();
      }

      if (code === 'KeyM' && !e.repeat) {
        toggleMute();
        return;
      }

      if (code === 'Escape' || code === 'KeyP') {
        if (!e.repeat && (state.phase === 'playing' || state.phase === 'paused')) {
          togglePause();
        }
        return;
      }

      if (state.phase === 'title') {
        if ((code === 'Enter' || code === 'Space') && !e.repeat) {
          startGame();
        }
        return;
      }

      if (state.phase === 'upgrade') {
        if (!e.repeat) {
          if (code === 'Digit1' && state.upgradeChoices[0]) {
            chooseUpgrade(state.upgradeChoices[0].id);
          } else if (code === 'Digit2' && state.upgradeChoices[1]) {
            chooseUpgrade(state.upgradeChoices[1].id);
          } else if (code === 'Digit3' && state.upgradeChoices[2]) {
            chooseUpgrade(state.upgradeChoices[2].id);
          }
        }
        return;
      }

      if (state.phase === 'gameover') {
        if ((code === 'Enter' || code === 'Space') && !e.repeat && state.gameOverBeatTimer <= 0) {
          startGame();
        }
        return;
      }

      if (state.phase !== 'playing') return;

      heldKeys.add(code);
      updateMoveFlags();

      if (code === 'KeyR' && !e.repeat) {
        input.reloadJustPressed = true;
      }
      if ((code === 'Space' || code === 'ShiftLeft' || code === 'ShiftRight') && !e.repeat) {
        input.dashJustPressed = true;
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      heldKeys.delete(e.code);
      updateMoveFlags();
    };

    const onPointerMove = (e: PointerEvent) => {
      const pt = screenToWorld(e.clientX, e.clientY);
      input.aimWorldX = pt.x;
      input.aimWorldY = pt.y;
    };

    const onPointerDown = (e: PointerEvent) => {
      if (e.button !== 0) return;
      gameAudio.unlock();
      const pt = screenToWorld(e.clientX, e.clientY);
      input.aimWorldX = pt.x;
      input.aimWorldY = pt.y;
      if (state.phase === 'playing') {
        input.shootHeld = true;
        input.shootJustPressed = true;
      }
    };

    const onPointerUp = (e: PointerEvent) => {
      if (e.button !== 0) return;
      input.shootHeld = false;
    };

    const onBlur = () => {
      clearHeldInputs();
    };

    const onVisibilityChange = () => {
      if (document.hidden) {
        clearHeldInputs();
      }
    };

    const onWindowError = (ev: ErrorEvent) => {
      appendGameLog(state.logs, state.elapsedTime, 'error', `JS Error: ${ev.message || String(ev.error)}`);
      persistLogs();
    };
    const onUnhandledRejection = (ev: PromiseRejectionEvent) => {
      appendGameLog(state.logs, state.elapsedTime, 'error', `Promise Error: ${String(ev.reason)}`);
      persistLogs();
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    canvas.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointerup', onPointerUp);
    window.addEventListener('blur', onBlur);
    window.addEventListener('error', onWindowError);
    window.addEventListener('unhandledrejection', onUnhandledRejection);
    document.addEventListener('visibilitychange', onVisibilityChange);

    if (autoStart) {
      startGame(false);
    } else {
      syncBodyState('title');
      pushHud(performance.now(), true);
    }

    let rafId = 0;
    let lastTime = performance.now();
    let lastLogSaveAt = 0;
    let lastErrorMsg = '';
    let lastErrorAt = 0;

    const loop = (now: number) => {
      try {
        const rawDt = (now - lastTime) / 1000;
        lastTime = now;

        if (state.phase === 'title') {
          state.weaponId = callbacksRef.current.weaponId;
        }

        updateSimulation(state, input, rawDt);

        // Consume one-shot edges after step
        input.shootJustPressed = false;
        input.reloadJustPressed = false;
        input.dashJustPressed = false;

        // Flush sound events
        if (state.pendingSounds.length > 0) {
          for (const ev of state.pendingSounds) {
            gameAudio.play(ev);
          }
          state.pendingSounds.length = 0;
        }

        // Flush achievement events (drop entirely if run is tainted)
        if (state.pendingAchievements.length > 0) {
          const batch = state.pendingAchievements.splice(0, state.pendingAchievements.length);
          if (!state.adminTainted) {
            callbacksRef.current.onAchievementEvents(batch);
          }
        }

        if (state.phase !== lastPhase) {
          if (state.phase === 'upgrade') {
            clearHeldInputs();
          }
          if (state.phase === 'gameover' && state.endSnapshot && state.endSnapshot.runId !== lastRecordedRunId) {
            lastRecordedRunId = state.endSnapshot.runId;
            persistLogs();
            if (!state.adminTainted) {
              callbacksRef.current.onGameOver(createRecentEntryFromSnapshot(state.endSnapshot));
            }
          } else if (state.phase === 'paused' || state.phase === 'upgrade') {
            persistLogs();
          }
          lastPhase = state.phase;
          syncBodyState(state.phase);
          pushHud(now, true);
        } else if (state.phase === 'playing' && now - lastLogSaveAt > 2500 && state.logs.length > 0) {
          lastLogSaveAt = now;
          persistLogs();
        }

        if (!state.adminTainted && state.bestScore > lastBestSent) {
          lastBestSent = state.bestScore;
          callbacksRef.current.onBestScore(state.bestScore);
        }

        renderGame(
          ctx,
          state,
          input,
          callbacksRef.current.theme,
          state.phase === 'title' && callbacksRef.current.difficulty === 'custom',
          callbacksRef.current.playerStyle,
          callbacksRef.current.visualTheme
        );
        pushHud(now);
      } catch (err) {
        const msg = err instanceof Error ? `${err.name}: ${err.message}` : String(err);
        if (msg !== lastErrorMsg || now - lastErrorAt > 2000) {
          lastErrorMsg = msg;
          lastErrorAt = now;
          appendGameLog(state.logs, state.elapsedTime, 'error', `Loop crash caught: ${msg}`);
          persistLogs();
        }
      }

      rafId = requestAnimationFrame(loop);
    };

    rafId = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('pointermove', onPointerMove);
      canvas.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('blur', onBlur);
      window.removeEventListener('error', onWindowError);
      window.removeEventListener('unhandledrejection', onUnhandledRejection);
      document.removeEventListener('visibilitychange', onVisibilityChange);
      controllerRef.current = null;
    };
  }, [autoStart, controllerRef]);

  return (
    <div ref={containerRef} className="fixed inset-0 overflow-hidden bg-[var(--paper-bg)]">
      <canvas
        ref={canvasRef}
        tabIndex={0}
        data-testid="game-canvas"
        className="block h-full w-full outline-none cursor-crosshair"
        aria-label="Игровое поле: Они наступают!"
      />
    </div>
  );
}

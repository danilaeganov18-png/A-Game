import { useEffect, useRef, useState } from 'react';
import { gameAudio } from '../game/audio';
import {
  ARENA_PADDING,
  BOMB_BLAST_RADIUS,
  BUFF_SPECS,
  DARKNESS_RADIUS,
  DIFFICULTY_SPECS,
  ENEMY_BASE_TURRET_RANGE,
  ENEMY_SPECS,
  MODE_SPECS,
  PALETTE,
  PLAYER_CONFIG,
  TRAP_SPECS,
} from '../game/constants';
import {
  COOP_ARENA_H,
  COOP_ARENA_W,
  type CoopEvent,
  type CoopGameOverPayload,
  type CoopInputPayload,
  type CoopSnapshot,
  type RoomDetail,
} from '../game/netTypes';
import { drawPlayerEyes } from '../game/playerStyle';
import type { CubeEnemy, ThemeMode, UpgradeId, VisualThemeId } from '../game/types';
import {
  drawPlayerThemeAccessory,
  drawPlayerThemeHat,
  drawThemedBaseTopDecor,
  drawThemedCornerDecor,
  drawThemedDarknessEffect,
  drawThemedEnemyFace,
  drawThemedWeather,
  getThemedEnemyColor,
  getThemedEnemyOutline,
  getVisualThemePalette,
  VISUAL_THEMES,
} from '../game/visualThemes';
import { drawWeaponBarrel, formatWeaponStatNumber, getWeaponSpec } from '../game/weapons';

interface CoopCanvasProps {
  snap: CoopSnapshot | null;
  room: RoomDetail;
  myPlayerId: string | null;
  gameOver: CoopGameOverPayload | null;
  theme: ThemeMode;
  visualTheme: VisualThemeId;
  onSendInput: (input: CoopInputPayload) => void;
  onPickUpgrade: (id: UpgradeId) => void;
  onToggleTheme: () => void;
  onReturnLobby: () => void;
  onRematch: () => void;
  onLeave: () => void;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  col: string;
  r: number;
}

interface RingFx {
  x: number;
  y: number;
  r: number;
  life: number;
  maxLife: number;
  col: string;
}

interface FloatTxt {
  x: number;
  y: number;
  s: string;
  col: string;
  life: number;
}

interface ArcFx {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  life: number;
}

interface Afterimage {
  x: number;
  y: number;
  col: string;
  life: number;
  maxLife: number;
}

interface AmbientCube {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  angle: number;
  spin: number;
  color: string;
}

function rrect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number): void {
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.lineTo(x + w - rad, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + rad);
  ctx.lineTo(x + w, y + h - rad);
  ctx.quadraticCurveTo(x + w, y + h, x + w - rad, y + h);
  ctx.lineTo(x + rad, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - rad);
  ctx.lineTo(x, y + rad);
  ctx.quadraticCurveTo(x, y, x + rad, y);
  ctx.closePath();
}

function drawTrapGlyph(ctx: CanvasRenderingContext2D, kind: keyof typeof TRAP_SPECS): void {
  const spec = TRAP_SPECS[kind];
  ctx.strokeStyle = spec.color;
  ctx.fillStyle = spec.color;
  ctx.lineWidth = 2.2;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  if (kind === 'slowFire') {
    ctx.beginPath(); ctx.arc(0, 0, 6.5, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -4); ctx.moveTo(0, 0); ctx.lineTo(3.5, 2); ctx.stroke();
  } else if (kind === 'vulnerable') {
    ctx.beginPath(); ctx.moveTo(0, -6.5); ctx.lineTo(0, 1.2); ctx.stroke();
    ctx.beginPath(); ctx.arc(0, 5.5, 1.7, 0, Math.PI * 2); ctx.fill();
  } else if (kind === 'inverted') {
    ctx.beginPath();
    ctx.moveTo(-5.5, -3); ctx.lineTo(5.5, -3); ctx.lineTo(2, -6);
    ctx.moveTo(5.5, 3); ctx.lineTo(-5.5, 3); ctx.lineTo(-2, 6);
    ctx.stroke();
  } else if (kind === 'darkness') {
    ctx.beginPath();
    ctx.arc(0.5, 0, 6, 0.35 * Math.PI, 1.65 * Math.PI, false);
    ctx.arc(3.2, -1, 4.8, 1.48 * Math.PI, 0.52 * Math.PI, true);
    ctx.closePath();
    ctx.fill();
  } else if (kind === 'burn') {
    ctx.beginPath();
    ctx.moveTo(0, -7.5);
    ctx.quadraticCurveTo(6, -1, 4.8, 3.6);
    ctx.quadraticCurveTo(3.2, 7.2, 0, 7.2);
    ctx.quadraticCurveTo(-3.2, 7.2, -4.8, 3.6);
    ctx.quadraticCurveTo(-6, -1, -2, -3.2);
    ctx.quadraticCurveTo(-1.5, -1, -0.6, 0);
    ctx.quadraticCurveTo(-1, -4.2, 0, -7.5);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#FACC15';
    ctx.beginPath(); ctx.arc(0, 3.2, 2.3, 0, Math.PI * 2); ctx.fill();
  } else if (kind === 'doubleVision') {
    ctx.save(); ctx.globalAlpha *= 0.45;
    ctx.fillRect(0, -6, 8, 8); ctx.strokeRect(0, -6, 8, 8); ctx.restore();
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(-6.5, -1.5, 8.5, 8.5); ctx.strokeRect(-6.5, -1.5, 8.5, 8.5);
  } else if (kind === 'jammed') {
    ctx.fillRect(-4, -6, 8, 12);
    ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(-3.5, -3); ctx.lineTo(3.5, 3); ctx.moveTo(3.5, -3); ctx.lineTo(-3.5, 3); ctx.stroke();
  } else if (kind === 'slippery') {
    ctx.lineWidth = 2;
    for (let row = -1; row <= 1; row++) {
      const y = row * 4.2;
      ctx.beginPath(); ctx.moveTo(-6, y); ctx.quadraticCurveTo(-3, y - 2.4, 0, y); ctx.quadraticCurveTo(3, y + 2.4, 6, y); ctx.stroke();
    }
  } else {
    ctx.beginPath();
    ctx.moveTo(-4.5, -3.5); ctx.lineTo(0, 1); ctx.lineTo(4.5, -3.5);
    ctx.moveTo(-4.5, 2); ctx.lineTo(0, 6.5); ctx.lineTo(4.5, 2);
    ctx.stroke();
  }
}

function drawBuffGlyph(ctx: CanvasRenderingContext2D, kind: keyof typeof BUFF_SPECS): void {
  const spec = BUFF_SPECS[kind];
  ctx.fillStyle = spec.color;
  ctx.strokeStyle = spec.color;
  ctx.lineWidth = 2.2;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  if (kind === 'bonusDamage') {
    ctx.beginPath(); ctx.moveTo(-4.5, 2); ctx.lineTo(0, -4); ctx.lineTo(4.5, 2); ctx.moveTo(0, -4); ctx.lineTo(0, 5.5); ctx.stroke();
  } else if (kind === 'slowEnemies') {
    for (let k = 0; k < 3; k++) {
      const a = (k * Math.PI) / 3;
      ctx.beginPath(); ctx.moveTo(-Math.cos(a) * 6, -Math.sin(a) * 6); ctx.lineTo(Math.cos(a) * 6, Math.sin(a) * 6); ctx.stroke();
    }
    ctx.beginPath(); ctx.arc(0, 0, 2, 0, Math.PI * 2); ctx.fill();
  } else if (kind === 'damageShield') {
    ctx.beginPath();
    ctx.moveTo(0, -6.5); ctx.lineTo(5.5, -3.5); ctx.lineTo(4.8, 2); ctx.lineTo(0, 6.5); ctx.lineTo(-4.8, 2); ctx.lineTo(-5.5, -3.5);
    ctx.closePath(); ctx.fillStyle = spec.fill; ctx.fill(); ctx.stroke();
  } else if (kind === 'rapidFire') {
    ctx.beginPath(); ctx.moveTo(1.5, -6.5); ctx.lineTo(-4, 1); ctx.lineTo(0.2, 1); ctx.lineTo(-1.5, 6.5); ctx.lineTo(4, -1); ctx.lineTo(-0.2, -1); ctx.closePath(); ctx.fill();
  } else if (kind === 'explosiveShots') {
    ctx.beginPath();
    for (let k = 0; k < 16; k++) {
      const a = (k * Math.PI) / 8;
      const rad = k % 2 === 0 ? 7 : 3;
      if (k === 0) ctx.moveTo(Math.cos(a) * rad, Math.sin(a) * rad);
      else ctx.lineTo(Math.cos(a) * rad, Math.sin(a) * rad);
    }
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#FACC15'; ctx.beginPath(); ctx.arc(0, 0, 2, 0, Math.PI * 2); ctx.fill();
  } else if (kind === 'fireShots') {
    ctx.beginPath();
    ctx.moveTo(0, -7); ctx.quadraticCurveTo(5.5, -1, 4.4, 3.2); ctx.quadraticCurveTo(3, 6.6, 0, 6.6);
    ctx.quadraticCurveTo(-3, 6.6, -4.4, 3.2); ctx.quadraticCurveTo(-5.5, -1, -1.8, -3);
    ctx.quadraticCurveTo(-1.4, -0.8, -0.5, 0); ctx.quadraticCurveTo(-0.9, -3.8, 0, -7); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#FACC15'; ctx.beginPath(); ctx.arc(0, 2.8, 2.1, 0, Math.PI * 2); ctx.fill();
  } else if (kind === 'lightning') {
    ctx.strokeStyle = '#38BDF8'; ctx.lineWidth = 1.8; ctx.beginPath(); ctx.arc(0, 0, 7.8, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = '#FACC15'; ctx.strokeStyle = '#854D0E'; ctx.lineWidth = 1.3;
    ctx.beginPath(); ctx.moveTo(1.6, -6.5); ctx.lineTo(-4.2, 0.8); ctx.lineTo(-0.2, 0.8); ctx.lineTo(-1.6, 6.5); ctx.lineTo(4.2, -0.8); ctx.lineTo(0.2, -0.8); ctx.closePath();
    ctx.fill(); ctx.stroke();
  } else if (kind === 'tank') {
    ctx.fillRect(-6.8, 0.6, 13.6, 4.8);
    ctx.fillRect(-3.8, -3, 7.6, 3.8);
    ctx.fillRect(1.8, -1.6, 5.6, 2);
    ctx.fillStyle = '#D9F99D';
    for (const wx of [-4, 0, 4]) { ctx.beginPath(); ctx.arc(wx, 3, 1.2, 0, Math.PI * 2); ctx.fill(); }
  } else if (kind === 'vampirism') {
    ctx.beginPath();
    ctx.moveTo(0, 6.2);
    ctx.bezierCurveTo(-7.8, 1.2, -6.8, -5.8, -2.2, -5.6);
    ctx.bezierCurveTo(-0.5, -5.5, 0, -4, 0, -4);
    ctx.bezierCurveTo(0, -4, 0.5, -5.5, 2.2, -5.6);
    ctx.bezierCurveTo(6.8, -5.8, 7.8, 1.2, 0, 6.2);
    ctx.closePath(); ctx.fill();
  } else {
    ctx.beginPath(); ctx.arc(0, 0, 6, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = PALETTE.ink; ctx.lineWidth = 1.5; ctx.stroke();
  }
}

function playCoopSnd(muted: boolean, k: Extract<CoopEvent, { t: 'snd' }>['k'], combo?: number): void {
  if (muted) return;
  gameAudio.setMuted(false);
  gameAudio.unlock();
  if (k === 'shoot') gameAudio.play({ type: 'shoot' });
  else if (k === 'empty') gameAudio.play({ type: 'empty' });
  else if (k === 'reloadStart') gameAudio.play({ type: 'reloadStart' });
  else if (k === 'reloadDone') gameAudio.play({ type: 'reloadComplete' });
  else if (k === 'hit') gameAudio.play({ type: 'hit' });
  else if (k === 'kill') gameAudio.play({ type: 'kill', combo });
  else if (k === 'heavyKill') gameAudio.play({ type: 'heavyKill' });
  else if (k === 'dash') gameAudio.play({ type: 'dash' });
  else if (k === 'hurt') gameAudio.play({ type: 'playerHurt' });
  else if (k === 'medkit') gameAudio.play({ type: 'medkit' });
  else if (k === 'telegraph') gameAudio.play({ type: 'telegraph' });
  else if (k === 'enemyShoot') gameAudio.play({ type: 'enemyShoot' });
  else if (k === 'wave') gameAudio.play({ type: 'waveUp' });
  else if (k === 'upgrade') gameAudio.play({ type: 'upgradePick' });
  else if (k === 'trap') gameAudio.play({ type: 'trapHit' });
  else if (k === 'buff') gameAudio.play({ type: 'buffPick' });
  else if (k === 'bomb') gameAudio.play({ type: 'bombExplode' });
  else if (k === 'over') gameAudio.play({ type: 'gameOver' });
}

export function CoopCanvas({
  snap,
  room,
  myPlayerId,
  gameOver,
  theme,
  visualTheme,
  onSendInput,
  onPickUpgrade,
  onToggleTheme,
  onReturnLobby,
  onRematch,
  onLeave,
}: CoopCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const snapRef = useRef<CoopSnapshot | null>(snap);
  const themeRef = useRef<ThemeMode>(theme);
  const vThemeRef = useRef<VisualThemeId>(visualTheme);
  const mutedRef = useRef(false);
  const pausedRef = useRef(false);
  const shakeRef = useRef(0);
  const [ghostHp, setGhostHp] = useState(100);

  const fxRef = useRef<{
    particles: Particle[];
    rings: RingFx[];
    texts: FloatTxt[];
    arcs: ArcFx[];
    afterimages: Afterimage[];
    ambient: AmbientCube[];
    waveBanner: { text: string; timer: number };
  }>({
    particles: [],
    rings: [],
    texts: [],
    arcs: [],
    afterimages: [],
    ambient: Array.from({ length: 12 }, (_, i) => ({
      x: Math.random() * COOP_ARENA_W,
      y: Math.random() * COOP_ARENA_H,
      vx: (Math.random() - 0.5) * 32,
      vy: (Math.random() - 0.5) * 32,
      size: 18 + Math.random() * 20,
      angle: Math.random() * Math.PI * 2,
      spin: (Math.random() - 0.5) * 0.9,
      color: [PALETTE.chaser, PALETTE.dasher, PALETTE.heavy, PALETTE.ranged][i % 4],
    })),
    waveBanner: { text: '', timer: 0 },
  });
  const interpRef = useRef<{
    players: Map<string, { x: number; y: number; aim: number }>;
    enemies: Map<number, { x: number; y: number; angle: number }>;
    lastWave: number;
  }>({ players: new Map(), enemies: new Map(), lastWave: 0 });
  const viewRef = useRef<{ scale: number; ox: number; oy: number }>({ scale: 1, ox: 0, oy: 0 });
  const inputRef = useRef<CoopInputPayload>({
    up: false,
    down: false,
    left: false,
    right: false,
    aimX: COOP_ARENA_W / 2,
    aimY: COOP_ARENA_H / 2,
    shoot: false,
    reload: false,
    dash: false,
  });

  const [paused, setPaused] = useState(false);
  const [muted, setMuted] = useState(false);

  themeRef.current = theme;
  vThemeRef.current = visualTheme;
  mutedRef.current = muted;
  pausedRef.current = paused;

  // Smooth ghost HP drain matching single-player GameHud
  const localHpNow = snap?.players.find((p) => p.id === myPlayerId)?.hp ?? 100;
  useEffect(() => {
    if (localHpNow >= ghostHp) {
      setGhostHp(localHpNow);
      return;
    }
    const timer = window.setTimeout(() => setGhostHp(localHpNow), 240);
    return () => window.clearTimeout(timer);
  }, [localHpNow, ghostHp]);

  // Ingest snapshot events into FX/audio/shake
  useEffect(() => {
    snapRef.current = snap;
    if (!snap) return;
    if (snap.wave > interpRef.current.lastWave) {
      if (interpRef.current.lastWave > 0) {
        fxRef.current.waveBanner = { text: `${VISUAL_THEMES[vThemeRef.current].wavePrefix ?? ''}Волна ${snap.wave}`, timer: 2.2 };
      }
      interpRef.current.lastWave = snap.wave;
    }
    if (!snap.events || snap.events.length === 0) return;
    const fx = fxRef.current;
    for (const ev of snap.events) {
      if (ev.t === 'burst') {
        for (let i = 0; i < Math.min(20, ev.n); i++) {
          const a = Math.random() * Math.PI * 2;
          const sp = 75 + Math.random() * 200;
          fx.particles.push({
            x: ev.x,
            y: ev.y,
            vx: Math.cos(a) * sp,
            vy: Math.sin(a) * sp,
            life: 0.35 + Math.random() * 0.28,
            maxLife: 0.63,
            col: ev.col,
            r: 3 + Math.random() * 4,
          });
        }
      } else if (ev.t === 'ring') {
        fx.rings.push({ x: ev.x, y: ev.y, r: ev.r, life: 0.36, maxLife: 0.36, col: ev.col });
      } else if (ev.t === 'txt') {
        fx.texts.push({ x: ev.x, y: ev.y, s: ev.s, col: ev.col, life: 0.9 });
      } else if (ev.t === 'arc') {
        fx.arcs.push({ x1: ev.x1, y1: ev.y1, x2: ev.x2, y2: ev.y2, life: 0.22 });
      } else if (ev.t === 'shake') {
        shakeRef.current = Math.min(1, shakeRef.current + ev.v);
      } else if (ev.t === 'snd') {
        playCoopSnd(mutedRef.current, ev.k, ev.c);
      }
    }
  }, [snap]);

  // Input listeners + 30Hz input pump
  useEffect(() => {
    const pushInput = () => {
      if (pausedRef.current) {
        onSendInput({ ...inputRef.current, up: false, down: false, left: false, right: false, shoot: false, dash: false, reload: false });
      } else {
        onSendInput({ ...inputRef.current });
      }
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Escape' || e.code === 'KeyP') {
        setPaused((v) => !v);
        return;
      }
      if (e.code === 'KeyM') {
        setMuted((v) => !v);
        return;
      }
      // Number hotkeys for non-blocking upgrade pick
      const me = snapRef.current?.players.find((p) => p.id === myPlayerId);
      if (me && me.upgrades.length > 0 && !pausedRef.current) {
        if (e.code === 'Digit1' && me.upgrades[0]) onPickUpgrade(me.upgrades[0].id);
        if (e.code === 'Digit2' && me.upgrades[1]) onPickUpgrade(me.upgrades[1].id);
        if (e.code === 'Digit3' && me.upgrades[2]) onPickUpgrade(me.upgrades[2].id);
      }
      const inp = inputRef.current;
      let changed = false;
      if (e.code === 'KeyW' || e.code === 'ArrowUp') { inp.up = true; changed = true; }
      if (e.code === 'KeyS' || e.code === 'ArrowDown') { inp.down = true; changed = true; }
      if (e.code === 'KeyA' || e.code === 'ArrowLeft') { inp.left = true; changed = true; }
      if (e.code === 'KeyD' || e.code === 'ArrowRight') { inp.right = true; changed = true; }
      if (e.code === 'KeyR') { inp.reload = true; changed = true; }
      if (e.code === 'Space' || e.code === 'ShiftLeft' || e.code === 'ShiftRight') {
        e.preventDefault();
        inp.dash = true;
        changed = true;
      }
      if (changed) pushInput();
    };

    const onKeyUp = (e: KeyboardEvent) => {
      const inp = inputRef.current;
      let changed = false;
      if (e.code === 'KeyW' || e.code === 'ArrowUp') { inp.up = false; changed = true; }
      if (e.code === 'KeyS' || e.code === 'ArrowDown') { inp.down = false; changed = true; }
      if (e.code === 'KeyA' || e.code === 'ArrowLeft') { inp.left = false; changed = true; }
      if (e.code === 'KeyD' || e.code === 'ArrowRight') { inp.right = false; changed = true; }
      if (e.code === 'KeyR') { inp.reload = false; changed = true; }
      if (e.code === 'Space' || e.code === 'ShiftLeft' || e.code === 'ShiftRight') { inp.dash = false; changed = true; }
      if (changed) pushInput();
    };

    const onMouseMove = (e: MouseEvent) => {
      const v = viewRef.current;
      const x = (e.clientX - v.ox) / Math.max(0.01, v.scale);
      const y = (e.clientY - v.oy) / Math.max(0.01, v.scale);
      inputRef.current.aimX = Math.max(0, Math.min(COOP_ARENA_W, x));
      inputRef.current.aimY = Math.max(0, Math.min(COOP_ARENA_H, y));
    };

    const onMouseDown = (e: MouseEvent) => {
      if (e.button !== 0) return;
      const target = e.target as HTMLElement | null;
      if (target && target.closest('button')) return;
      inputRef.current.shoot = true;
      pushInput();
    };

    const onMouseUp = (e: MouseEvent) => {
      if (e.button !== 0) return;
      inputRef.current.shoot = false;
      pushInput();
    };

    const onBlur = () => {
      inputRef.current.up = false;
      inputRef.current.down = false;
      inputRef.current.left = false;
      inputRef.current.right = false;
      inputRef.current.shoot = false;
      inputRef.current.dash = false;
      inputRef.current.reload = false;
      pushInput();
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('mousedown', onMouseDown);
    window.addEventListener('mouseup', onMouseUp);
    window.addEventListener('blur', onBlur);

    const timer = window.setInterval(pushInput, 40);
    return () => {
      window.clearInterval(timer);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mousedown', onMouseDown);
      window.removeEventListener('mouseup', onMouseUp);
      window.removeEventListener('blur', onBlur);
    };
  }, [myPlayerId, onPickUpgrade, onSendInput]);

  // Render loop
  useEffect(() => {
    let raf = 0;
    let last = performance.now();

    const frame = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - last) / 1000));
      last = now;

      const canvas = canvasRef.current;
      if (canvas) {
        const dpr = Math.min(2, window.devicePixelRatio || 1);
        const w = window.innerWidth;
        const h = window.innerHeight;
        if (canvas.width !== Math.floor(w * dpr) || canvas.height !== Math.floor(h * dpr)) {
          canvas.width = Math.floor(w * dpr);
          canvas.height = Math.floor(h * dpr);
        }
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
          const dark = themeRef.current === 'dark';
          const vTheme = vThemeRef.current;
          const pal = getVisualThemePalette(vTheme, themeRef.current);

          // Full paper background
          ctx.fillStyle = pal.paper;
          ctx.fillRect(0, 0, w, h);

          // Architectural grid + intersection dots across whole sheet
          const step = 48;
          ctx.strokeStyle = pal.gridLine;
          ctx.lineWidth = 1;
          ctx.beginPath();
          for (let gx = step; gx < w; gx += step) {
            ctx.moveTo(gx + 0.5, 0);
            ctx.lineTo(gx + 0.5, h);
          }
          for (let gy = step; gy < h; gy += step) {
            ctx.moveTo(0, gy + 0.5);
            ctx.lineTo(w, gy + 0.5);
          }
          ctx.stroke();
          ctx.fillStyle = pal.gridDot;
          for (let gx = step; gx < w; gx += step) {
            for (let gy = step; gy < h; gy += step) {
              ctx.fillRect(gx - 1, gy - 1, 2.5, 2.5);
            }
          }

          // Fit logical 1200x760 arena cleanly
          const scale = Math.min((w - 24) / COOP_ARENA_W, (h - 24) / COOP_ARENA_H);
          const ox = (w - COOP_ARENA_W * scale) / 2;
          const oy = (h - COOP_ARENA_H * scale) / 2;
          viewRef.current = { scale, ox, oy };

          const s = snapRef.current;
          const fx = fxRef.current;
          const interp = interpRef.current;
          const lerpAmt = Math.min(1, dt * 18);
          const tNow = s?.elapsed ?? now * 0.001;

          // Ambient drifting cubes
          ctx.save();
          ctx.translate(ox, oy);
          ctx.scale(scale, scale);
          const abL = ARENA_PADDING;
          const abT = ARENA_PADDING;
          const abW = COOP_ARENA_W - ARENA_PADDING * 2;
          const abH = COOP_ARENA_H - ARENA_PADDING * 2;
          const abR = abL + abW;
          const abB = abT + abH;

          // Arena rounded border & corner registration ticks
          ctx.strokeStyle = pal.arenaBorder;
          ctx.lineWidth = 2.5;
          rrect(ctx, abL, abT, abW, abH, 14);
          ctx.stroke();
          drawThemedCornerDecor(ctx, { left: abL, top: abT, right: abR, bottom: abB }, vTheme, dark);
          const tick = 14;
          ctx.strokeStyle = pal.cornerTick;
          ctx.lineWidth = 2.2;
          ctx.beginPath();
          ctx.moveTo(abL, abT + tick); ctx.lineTo(abL, abT); ctx.lineTo(abL + tick, abT);
          ctx.moveTo(abR - tick, abT); ctx.lineTo(abR, abT); ctx.lineTo(abR, abT + tick);
          ctx.moveTo(abR, abB - tick); ctx.lineTo(abR, abB); ctx.lineTo(abR - tick, abB);
          ctx.moveTo(abL + tick, abB); ctx.lineTo(abL, abB); ctx.lineTo(abL, abB - tick);
          ctx.stroke();

          for (const ac of fx.ambient) {
            ac.x += ac.vx * dt;
            ac.y += ac.vy * dt;
            ac.angle += ac.spin * dt;
            if (ac.x < abL) ac.x = abR;
            if (ac.x > abR) ac.x = abL;
            if (ac.y < abT) ac.y = abB;
            if (ac.y > abB) ac.y = abT;
            ctx.save();
            ctx.translate(ac.x, ac.y);
            ctx.rotate(ac.angle);
            ctx.globalAlpha = dark ? 0.12 : 0.16;
            ctx.fillStyle = ac.color;
            rrect(ctx, -ac.size * 0.5, -ac.size * 0.5, ac.size, ac.size, 4);
            ctx.fill();
            ctx.strokeStyle = pal.entityBorder;
            ctx.lineWidth = 1.4;
            ctx.stroke();
            ctx.restore();
          }
          ctx.restore();

          drawThemedWeather(ctx, w, h, tNow, vTheme, dark);

          let shakeX = 0;
          let shakeY = 0;
          if (shakeRef.current > 0) {
            const mag = shakeRef.current * shakeRef.current * 11;
            shakeX = (Math.random() * 2 - 1) * mag;
            shakeY = (Math.random() * 2 - 1) * mag;
            shakeRef.current = Math.max(0, shakeRef.current - dt * 2.4);
          }

          ctx.save();
          ctx.translate(ox + shakeX * scale, oy + shakeY * scale);
          ctx.scale(scale, scale);

          let localPlayer: NonNullable<CoopSnapshot['players']>[number] | null = null;
          if (s) {
            localPlayer = s.players.find((pl) => pl.id === myPlayerId) ?? null;

            // Smooth interpolation for players & enemies
            const seenP = new Set<string>();
            for (const p of s.players) {
              seenP.add(p.id);
              const cur = interp.players.get(p.id);
              if (!cur || Math.hypot(p.x - cur.x, p.y - cur.y) > 160) {
                interp.players.set(p.id, { x: p.x, y: p.y, aim: p.aim });
              } else {
                cur.x += (p.x - cur.x) * lerpAmt;
                cur.y += (p.y - cur.y) * lerpAmt;
                const dAng = Math.atan2(Math.sin(p.aim - cur.aim), Math.cos(p.aim - cur.aim));
                cur.aim += dAng * lerpAmt;
              }
            }
            for (const k of interp.players.keys()) if (!seenP.has(k)) interp.players.delete(k);

            const seenE = new Set<number>();
            for (const e of s.enemies) {
              seenE.add(e.id);
              const cur = interp.enemies.get(e.id);
              if (!cur || Math.hypot(e.x - cur.x, e.y - cur.y) > 140) {
                interp.enemies.set(e.id, { x: e.x, y: e.y, angle: e.angle });
              } else {
                cur.x += (e.x - cur.x) * lerpAmt;
                cur.y += (e.y - cur.y) * lerpAmt;
                const dAng = Math.atan2(Math.sin(e.angle - cur.angle), Math.cos(e.angle - cur.angle));
                cur.angle += dAng * lerpAmt;
              }
            }
            for (const k of interp.enemies.keys()) if (!seenE.has(k)) interp.enemies.delete(k);

            // Traps (exact single-player diamond badge + glyph)
            for (const tr of s.traps) {
              const spec = TRAP_SPECS[tr.kind];
              const pulse = !tr.armed ? 0.55 : 0.92 + Math.sin(now * 0.006 + tr.id) * 0.08;
              ctx.save();
              ctx.translate(tr.x, tr.y);
              ctx.globalAlpha = tr.armed ? 1 : 0.55;
              if (tr.kind === 'doubleVision') {
                ctx.beginPath();
                ctx.arc(0, 0, (tr.r + 5) * pulse, 0, Math.PI * 2);
                ctx.setLineDash([3, 5]);
                ctx.strokeStyle = '#67E8F9';
                ctx.lineWidth = 2;
                ctx.stroke();
                ctx.setLineDash([]);
              }
              ctx.beginPath();
              ctx.arc(0, 0, tr.r * pulse, 0, Math.PI * 2);
              ctx.fillStyle = spec.fill;
              ctx.fill();
              ctx.setLineDash(tr.armed ? [7, 4] : [4, 6]);
              ctx.strokeStyle = spec.color;
              ctx.lineWidth = tr.armed ? 2.5 : 2;
              ctx.stroke();
              ctx.setLineDash([]);
              const inner = tr.r * 0.54;
              ctx.rotate(Math.PI / 4);
              ctx.fillStyle = '#FFFFFF';
              rrect(ctx, -inner, -inner, inner * 2, inner * 2, 5);
              ctx.fill();
              ctx.strokeStyle = spec.color;
              ctx.lineWidth = 2;
              ctx.stroke();
              ctx.rotate(-Math.PI / 4);
              drawTrapGlyph(ctx, tr.kind);
              ctx.restore();
            }

            // Buff pickups (exact single-player circle badge + icon)
            for (const bp of s.buffPickups) {
              const spec = BUFF_SPECS[bp.kind];
              const pulse = 0.94 + Math.sin(now * 0.007 + bp.id) * 0.08;
              ctx.save();
              ctx.translate(bp.x, bp.y + Math.sin(now * 0.005 + bp.id) * 2.5);
              if (bp.kind === 'explosiveShots') {
                ctx.beginPath();
                ctx.arc(0, 0, (bp.r + 5) * pulse, 0, Math.PI * 2);
                ctx.setLineDash([4, 4]);
                ctx.strokeStyle = '#FACC15';
                ctx.lineWidth = 2;
                ctx.stroke();
                ctx.setLineDash([]);
              }
              ctx.beginPath();
              ctx.arc(0, 0, bp.r * pulse, 0, Math.PI * 2);
              ctx.fillStyle = spec.fill;
              ctx.fill();
              ctx.strokeStyle = spec.color;
              ctx.lineWidth = 2.4;
              ctx.stroke();
              const innerR = bp.r * 0.62;
              ctx.beginPath();
              ctx.arc(0, 0, innerR, 0, Math.PI * 2);
              ctx.fillStyle = '#FFFFFF';
              ctx.fill();
              ctx.strokeStyle = PALETTE.ink;
              ctx.lineWidth = 2;
              ctx.stroke();
              drawBuffGlyph(ctx, bp.kind);
              ctx.restore();
            }

            // Medkits (bobbing, halo ring, bow on New Year)
            for (const mk of s.pickups) {
              const bob = Math.sin(now * 0.005 + mk.id) * 3.2;
              if (mk.life < 3.5 && Math.floor(mk.life * 6) % 2 === 0) continue;
              ctx.save();
              ctx.translate(mk.x, mk.y + bob);
              ctx.beginPath();
              ctx.arc(0, 0, 18 + Math.sin(now * 0.007 + mk.id) * 3, 0, Math.PI * 2);
              ctx.strokeStyle =
                vTheme === 'halloween'
                  ? 'rgba(168,85,247,0.55)'
                  : vTheme === 'newyear'
                    ? 'rgba(220,38,38,0.45)'
                    : 'rgba(16,185,129,0.45)';
              ctx.lineWidth = 2;
              ctx.stroke();
              ctx.fillStyle = 'rgba(24,34,48,0.14)';
              rrect(ctx, -12, -2, 24, 24, 6);
              ctx.fill();
              ctx.fillStyle = vTheme === 'newyear' ? '#FEF2F2' : '#FFFFFF';
              rrect(ctx, -12, -12, 24, 24, 6);
              ctx.fill();
              ctx.strokeStyle = vTheme === 'classic' ? PALETTE.ink : pal.entityBorder;
              ctx.lineWidth = 2;
              ctx.stroke();
              if (vTheme === 'newyear') {
                ctx.fillStyle = '#16A34A';
                ctx.beginPath();
                ctx.ellipse(-4, -13.5, 4.5, 2.5, -0.4, 0, Math.PI * 2);
                ctx.ellipse(4, -13.5, 4.5, 2.5, 0.4, 0, Math.PI * 2);
                ctx.fill();
                ctx.stroke();
              }
              ctx.fillStyle = vTheme === 'halloween' ? '#10B981' : vTheme === 'meme' ? '#16A34A' : PALETTE.medkitCross;
              ctx.fillRect(-3, -7.5, 6, 15);
              ctx.fillRect(-7.5, -3, 15, 6);
              ctx.restore();
            }

            // Bullets (single-player style with tracers, flame puffs, heavy enemy bolts)
            for (const b of s.bullets) {
              ctx.save();
              ctx.translate(b.x, b.y);
              const ang = Math.atan2(b.vy, b.vx);
              ctx.rotate(ang);
              if (b.enemy) {
                const isHeavyBolt = b.r >= 8;
                ctx.fillStyle = isHeavyBolt ? PALETTE.turret : PALETTE.enemyBullet;
                ctx.fillRect(-b.r, -b.r, b.r * 2, b.r * 2);
                ctx.strokeStyle = PALETTE.ink;
                ctx.lineWidth = isHeavyBolt ? 2.2 : 1.8;
                ctx.strokeRect(-b.r, -b.r, b.r * 2, b.r * 2);
                if (isHeavyBolt) {
                  ctx.fillStyle = '#FDF2F8';
                  ctx.fillRect(-b.r * 0.4, -b.r * 0.4, b.r * 0.8, b.r * 0.8);
                }
              } else if (b.flame) {
                ctx.fillStyle = '#F97316';
                ctx.globalAlpha = 0.85;
                ctx.beginPath();
                ctx.arc(0, 0, b.r * 1.15, 0, Math.PI * 2);
                ctx.fill();
                ctx.fillStyle = 'rgba(255,247,205,0.65)';
                ctx.beginPath();
                ctx.arc(-b.r * 0.2, -b.r * 0.2, b.r * 0.5, 0, Math.PI * 2);
                ctx.fill();
              } else {
                ctx.strokeStyle = b.fire
                  ? 'rgba(239,68,68,0.58)'
                  : b.exp
                    ? 'rgba(234,88,12,0.52)'
                    : b.giant
                      ? 'rgba(5,150,105,0.48)'
                      : b.turret
                        ? 'rgba(56,189,248,0.5)'
                        : 'rgba(37,99,235,0.34)';
                ctx.lineWidth = b.giant ? Math.max(8, b.r * 0.9) : b.fire || b.exp ? 5.2 : 3.5;
                ctx.lineCap = 'round';
                ctx.beginPath();
                ctx.moveTo(b.giant ? -26 : -16, 0);
                ctx.lineTo(-2, 0);
                ctx.stroke();

                ctx.fillStyle = b.fire
                  ? '#EF4444'
                  : b.exp
                    ? '#EA580C'
                    : b.giant
                      ? '#10B981'
                      : b.turret
                        ? '#38BDF8'
                        : PALETTE.bulletCore;
                ctx.beginPath();
                ctx.arc(0, 0, b.r, 0, Math.PI * 2);
                ctx.fill();
                ctx.strokeStyle = b.fire ? '#7F1D1D' : b.exp ? '#7C2D12' : PALETTE.ink;
                ctx.lineWidth = b.giant ? 2.6 : 2;
                ctx.stroke();
                if (b.fire || b.exp) {
                  ctx.fillStyle = '#FACC15';
                  ctx.beginPath();
                  ctx.arc(0, 0, b.r * 0.45, 0, Math.PI * 2);
                  ctx.fill();
                } else if (b.giant) {
                  ctx.fillStyle = 'rgba(255,255,255,0.45)';
                  ctx.beginPath();
                  ctx.arc(-b.r * 0.25, -b.r * 0.25, b.r * 0.35, 0, Math.PI * 2);
                  ctx.fill();
                }
              }
              ctx.restore();
            }

            // Defense house (full single-player silhouette + cracks + turret + HP bar)
            if (s.house && s.house.hp > 0) {
              const hse = s.house;
              const hw = hse.w * 0.5;
              const hh = hse.h * 0.5;
              const ratio = Math.max(0, hse.hp / Math.max(1, hse.maxHp));
              const innerColor = ratio > 0.6 ? PALETTE.player : ratio > 0.3 ? '#F59E0B' : '#EF4444';
              const cr = Math.min(hse.w, hse.h) * 0.32;
              ctx.save();
              ctx.translate(hse.x, hse.y);
              ctx.beginPath();
              ctx.ellipse(0, 5, hw + 7, hh + 5, 0, 0, Math.PI * 2);
              ctx.fillStyle = dark ? 'rgba(2,6,23,0.42)' : 'rgba(24,34,48,0.14)';
              ctx.fill();
              ctx.fillStyle = hse.hit ? '#FFFFFF' : dark ? '#1E293B' : '#FFFFFF';
              rrect(ctx, -hw, -hh, hse.w, hse.h, 8);
              ctx.fill();
              ctx.strokeStyle = hse.hit ? innerColor : vTheme !== 'classic' ? pal.entityBorder : dark ? '#CBD5E1' : PALETTE.ink;
              ctx.lineWidth = 3;
              rrect(ctx, -hw, -hh, hse.w, hse.h, 8);
              ctx.stroke();
              ctx.beginPath();
              ctx.arc(0, 0, cr, 0, Math.PI * 2);
              ctx.fillStyle = hse.hit ? '#FFFFFF' : innerColor;
              ctx.fill();
              ctx.strokeStyle = dark ? '#0F172A' : PALETTE.ink;
              ctx.lineWidth = 2.4;
              ctx.stroke();
              if (!hse.hit) {
                ctx.beginPath();
                ctx.arc(-cr * 0.28, -cr * 0.28, cr * 0.28, 0, Math.PI * 2);
                ctx.fillStyle = 'rgba(255,255,255,0.32)';
                ctx.fill();
              }
              if (hse.hasTurret) {
                const bl = cr + 9;
                const rec = hse.recoil ?? 0;
                ctx.save();
                ctx.rotate(hse.ang);
                ctx.fillStyle = hse.hit ? '#FFFFFF' : dark ? '#E2E8F0' : PALETTE.ink;
                rrect(ctx, -2 - rec, -4.4, bl + 2, 8.8, 3);
                ctx.fill();
                ctx.strokeStyle = dark ? '#0F172A' : PALETTE.ink;
                ctx.lineWidth = 1.8;
                ctx.stroke();
                if ((hse.muzzle ?? 0) > 0) {
                  ctx.fillStyle = '#FACC15';
                  ctx.beginPath();
                  ctx.arc(bl + 3 - rec, 0, 7.5, 0, Math.PI * 2);
                  ctx.fill();
                  ctx.fillStyle = '#FFFFFF';
                  ctx.beginPath();
                  ctx.arc(bl + 3 - rec, 0, 3.8, 0, Math.PI * 2);
                  ctx.fill();
                }
                ctx.restore();
                ctx.beginPath();
                ctx.arc(0, 0, 5.2, 0, Math.PI * 2);
                ctx.fillStyle = hse.hit ? '#FFFFFF' : dark ? '#0F172A' : '#FFFFFF';
                ctx.fill();
                ctx.strokeStyle = dark ? '#E2E8F0' : PALETTE.ink;
                ctx.lineWidth = 2;
                ctx.stroke();
                ctx.beginPath();
                ctx.arc(0, 0, 2.2, 0, Math.PI * 2);
                ctx.fillStyle = innerColor;
                ctx.fill();
              }
              if (ratio < 0.5 && !hse.hit) {
                ctx.strokeStyle = dark ? 'rgba(241,245,249,0.72)' : 'rgba(24,34,48,0.65)';
                ctx.lineWidth = 1.8;
                ctx.beginPath();
                ctx.moveTo(-hw + 5, -hh + 6); ctx.lineTo(-hw + 14, -hh + 13); ctx.lineTo(-hw + 11, -hh + 21);
                if (ratio < 0.3) {
                  ctx.moveTo(hw - 6, hh - 6); ctx.lineTo(hw - 15, hh - 14); ctx.lineTo(hw - 12, hh - 22);
                }
                ctx.stroke();
              }
              const bw = hse.w + 8;
              ctx.fillStyle = dark ? 'rgba(15,23,42,0.85)' : 'rgba(24,34,48,0.16)';
              ctx.fillRect(-bw / 2, hh + 9, bw, 6);
              ctx.fillStyle = innerColor;
              ctx.fillRect(-bw / 2, hh + 9, bw * ratio, 6);
              ctx.strokeStyle = vTheme !== 'classic' ? pal.entityBorder : dark ? '#94A3B8' : PALETTE.ink;
              ctx.lineWidth = 1.4;
              ctx.strokeRect(-bw / 2, hh + 9, bw, 6);
              drawThemedBaseTopDecor(ctx, vTheme, hw, hh, tNow, 'house');
              ctx.restore();
            }

            // Enemy bases (attack mode, with dashed turret aggro range ring!)
            for (const eb of s.enemyBases) {
              if (eb.hp <= 0) continue;
              const hw = eb.w * 0.5;
              const hh = eb.h * 0.5;
              const ratio = Math.max(0, eb.hp / Math.max(1, eb.maxHp));
              const cr = Math.min(eb.w * 0.24, eb.h * 0.13);
              ctx.save();
              ctx.translate(eb.x, eb.y);
              ctx.beginPath();
              ctx.arc(0, 0, eb.turretRange ?? ENEMY_BASE_TURRET_RANGE, 0, Math.PI * 2);
              ctx.strokeStyle = dark ? 'rgba(239,68,68,0.24)' : 'rgba(220,38,38,0.18)';
              ctx.lineWidth = 1.6;
              ctx.setLineDash([10, 10]);
              ctx.stroke();
              ctx.setLineDash([]);
              ctx.beginPath();
              ctx.ellipse(0, 6, hw + 9, hh + 7, 0, 0, Math.PI * 2);
              ctx.fillStyle = dark ? 'rgba(2,6,23,0.45)' : 'rgba(24,34,48,0.16)';
              ctx.fill();
              ctx.fillStyle = eb.hit ? '#FFFFFF' : dark ? '#7F1D1D' : '#FEE2E2';
              rrect(ctx, -hw, -hh, eb.w, eb.h, 10);
              ctx.fill();
              ctx.strokeStyle = eb.hit ? '#EF4444' : dark ? '#FCA5A5' : '#991B1B';
              ctx.lineWidth = 3.2;
              rrect(ctx, -hw, -hh, eb.w, eb.h, 10);
              ctx.stroke();
              ctx.strokeStyle = dark ? 'rgba(248,113,113,0.4)' : 'rgba(185,28,28,0.35)';
              ctx.lineWidth = 1.5;
              rrect(ctx, -hw + 7, -hh + 7, eb.w - 14, eb.h - 14, 6);
              ctx.stroke();
              // Central spawn hatch pulsing based on spawn progress
              const spawnInt = Math.max(0.1, eb.spawnInt ?? 3.5);
              const hatchProg = eb.spawnT !== undefined ? Math.max(0, Math.min(1, 1 - eb.spawnT / spawnInt)) : 0.5 + 0.5 * Math.sin(now * 0.008);
              ctx.beginPath();
              ctx.arc(0, 0, 11 + hatchProg * 5, 0, Math.PI * 2);
              ctx.fillStyle = dark ? '#450A0A' : '#FCA5A5';
              ctx.fill();
              ctx.strokeStyle = hatchProg > 0.8 ? '#EF4444' : '#991B1B';
              ctx.lineWidth = 2;
              ctx.stroke();
              ctx.beginPath();
              ctx.arc(0, 0, 5.5, 0, Math.PI * 2);
              ctx.fillStyle = '#7F1D1D';
              ctx.fill();
              for (const t of eb.turrets) {
                const rec = t.recoil ?? 0;
                ctx.save();
                ctx.translate(0, t.oy);
                ctx.beginPath();
                ctx.arc(0, 0, cr, 0, Math.PI * 2);
                ctx.fillStyle = eb.hit ? '#FFFFFF' : t.inR ? '#DC2626' : '#B91C1C';
                ctx.fill();
                ctx.strokeStyle = dark ? '#0F172A' : PALETTE.ink;
                ctx.lineWidth = 2.4;
                ctx.stroke();
                ctx.save();
                ctx.rotate(t.ang);
                ctx.fillStyle = eb.hit ? '#FFFFFF' : dark ? '#E2E8F0' : PALETTE.ink;
                rrect(ctx, -2 - rec, -4.4, cr + 12, 8.8, 3);
                ctx.fill();
                ctx.strokeStyle = dark ? '#0F172A' : PALETTE.ink;
                ctx.lineWidth = 1.8;
                ctx.stroke();
                if ((t.muzzle ?? 0) > 0) {
                  ctx.fillStyle = '#FDE047';
                  ctx.beginPath();
                  ctx.arc(cr + 13 - rec, 0, 7, 0, Math.PI * 2);
                  ctx.fill();
                  ctx.fillStyle = '#FFFFFF';
                  ctx.beginPath();
                  ctx.arc(cr + 13 - rec, 0, 3.5, 0, Math.PI * 2);
                  ctx.fill();
                }
                ctx.restore();
                ctx.beginPath();
                ctx.arc(0, 0, 5, 0, Math.PI * 2);
                ctx.fillStyle = dark ? '#0F172A' : '#FFFFFF';
                ctx.fill();
                ctx.strokeStyle = dark ? '#E2E8F0' : PALETTE.ink;
                ctx.lineWidth = 2;
                ctx.stroke();
                ctx.beginPath();
                ctx.arc(0, 0, 2.1, 0, Math.PI * 2);
                ctx.fillStyle = '#DC2626';
                ctx.fill();
                ctx.restore();
              }
              const bw = eb.w + 10;
              ctx.fillStyle = dark ? 'rgba(15,23,42,0.88)' : 'rgba(24,34,48,0.18)';
              rrect(ctx, -bw / 2, -hh - 16, bw, 7, 3);
              ctx.fill();
              ctx.fillStyle = ratio > 0.5 ? '#DC2626' : ratio > 0.25 ? '#F97316' : '#EAB308';
              rrect(ctx, -bw / 2, -hh - 16, bw * ratio, 7, 3);
              ctx.fill();
              ctx.strokeStyle = vTheme !== 'classic' ? pal.entityBorder : dark ? '#FCA5A5' : PALETTE.ink;
              ctx.lineWidth = 1.4;
              rrect(ctx, -bw / 2, -hh - 16, bw, 7, 3);
              ctx.stroke();
              drawThemedBaseTopDecor(ctx, vTheme, hw, hh, tNow, 'enemyBase');
              ctx.restore();
            }

            // Enemy drawer helper (reused for doubleVision phantom copies)
            const drawEnemyUnit = (
              e: CoopSnapshot['enemies'][number],
              ex: number,
              ey: number,
              eang: number,
              isPhantom: boolean,
              phantomFade = 1
            ) => {
              const spec = ENEMY_SPECS[e.kind];
              const half = e.size * 0.5;
              const rad = e.kind === 'juggernaut' ? 8 : e.kind === 'heavy' ? 6 : 5;
              const baseBodyCol =
                e.kind === 'bomb'
                  ? PALETTE.bombBody
                  : e.kind === 'juggernaut'
                    ? PALETTE.juggernautBody
                    : e.kind === 'turret'
                      ? PALETTE.turretBody
                      : spec.color;
              const defStroke =
                e.kind === 'bomb'
                  ? PALETTE.bomb
                  : e.kind === 'juggernaut'
                    ? PALETTE.juggernaut
                    : e.kind === 'turret'
                      ? PALETTE.turret
                      : PALETTE.ink;

              if (!isPhantom && e.windup && (e.kind === 'dasher' || e.kind === 'turret' || e.kind === 'ranged')) {
                ctx.save();
                ctx.strokeStyle = e.kind === 'dasher' ? PALETTE.dasher : e.kind === 'turret' ? PALETTE.turret : PALETTE.ranged;
                ctx.globalAlpha = 0.65;
                ctx.lineWidth = 2.2;
                ctx.setLineDash([7, 6]);
                const len = e.kind === 'dasher' ? 190 : 340;
                ctx.beginPath();
                ctx.moveTo(ex, ey);
                ctx.lineTo(ex + Math.cos(eang) * len, ey + Math.sin(eang) * len);
                ctx.stroke();
                ctx.setLineDash([]);
                ctx.restore();
              }

              if (!isPhantom && e.kind === 'bomb' && localPlayer && localPlayer.hp > 0) {
                const dist = Math.hypot(localPlayer.x - ex, localPlayer.y - ey);
                if (dist < BOMB_BLAST_RADIUS * 1.15) {
                  const urg = Math.max(0.2, 1 - dist / (BOMB_BLAST_RADIUS * 1.15));
                  ctx.save();
                  ctx.beginPath();
                  ctx.arc(ex, ey, BOMB_BLAST_RADIUS, 0, Math.PI * 2);
                  ctx.fillStyle = `rgba(249,115,22,${0.06 + urg * 0.08})`;
                  ctx.fill();
                  ctx.setLineDash([7, 7]);
                  ctx.strokeStyle = `rgba(249,115,22,${0.35 + urg * 0.4})`;
                  ctx.lineWidth = 2;
                  ctx.stroke();
                  ctx.setLineDash([]);
                  ctx.restore();
                }
              }

              ctx.save();
              ctx.globalAlpha = isPhantom ? 0.56 * phantomFade : 1;
              ctx.translate(ex, ey);
              // Ground shadow
              ctx.save();
              ctx.translate(0, 5);
              ctx.rotate(eang);
              ctx.fillStyle = 'rgba(24,34,48,0.16)';
              rrect(ctx, -half, -half, e.size, e.size, rad);
              ctx.fill();
              ctx.restore();

              ctx.rotate(eang);
              ctx.fillStyle = !isPhantom && e.hit ? '#FFFFFF' : getThemedEnemyColor(vTheme, e.kind, baseBodyCol);
              rrect(ctx, -half, -half, e.size, e.size, rad);
              ctx.fill();
              if (!e.hit) {
                ctx.fillStyle = e.kind === 'juggernaut' || e.kind === 'turret' ? 'rgba(255,255,255,0.14)' : 'rgba(255,255,255,0.22)';
                rrect(ctx, -half + 3, -half + 3, e.size - 6, e.size * 0.34, 3);
                ctx.fill();
              }
              ctx.strokeStyle = getThemedEnemyOutlineSafe(vTheme, e.kind, defStroke, themeRef.current);
              ctx.lineWidth = e.kind === 'juggernaut' ? 3.6 : e.kind === 'bomb' || e.kind === 'turret' ? 3 : 2.4;
              rrect(ctx, -half, -half, e.size, e.size, rad);
              ctx.stroke();

              if (!e.hit) {
                if (drawThemedEnemyFace(ctx, vTheme, e as unknown as CubeEnemy, half)) {
                  // themed costume rendered
                } else if (e.kind === 'juggernaut') {
                  ctx.strokeStyle = '#94A3B8'; ctx.lineWidth = 2.4; rrect(ctx, -half + 8, -half + 8, e.size - 16, e.size - 16, 4); ctx.stroke();
                  ctx.fillStyle = '#0F172A'; rrect(ctx, -half + 13, -half + 13, e.size - 26, e.size - 26, 3); ctx.fill();
                  ctx.fillStyle = PALETTE.juggernaut; ctx.fillRect(-5, -11, 10, 22); ctx.fillRect(-11, -5, 22, 10);
                  ctx.fillStyle = '#FDA4AF'; ctx.fillRect(-3, -3, 6, 6);
                  ctx.fillStyle = '#CBD5E1';
                  const ro = half - 6;
                  ctx.fillRect(-ro - 2, -ro - 2, 4, 4); ctx.fillRect(ro - 2, -ro - 2, 4, 4);
                  ctx.fillRect(-ro - 2, ro - 2, 4, 4); ctx.fillRect(ro - 2, ro - 2, 4, 4);
                } else if (e.kind === 'heavy') {
                  ctx.strokeStyle = 'rgba(24,34,48,0.45)'; ctx.lineWidth = 2.4; ctx.strokeRect(-half + 7, -half + 7, e.size - 14, e.size - 14);
                  ctx.fillStyle = PALETTE.ink; ctx.fillRect(-3.5, -3.5, 7, 7);
                } else if (e.kind === 'dasher') {
                  ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 2.5; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
                  ctx.beginPath(); ctx.moveTo(-4, -5); ctx.lineTo(5, 0); ctx.lineTo(-4, 5); ctx.stroke();
                } else if (e.kind === 'ranged') {
                  ctx.fillStyle = '#FFFFFF'; ctx.beginPath(); ctx.arc(0, 0, 6, 0, Math.PI * 2); ctx.fill();
                  ctx.strokeStyle = PALETTE.ink; ctx.lineWidth = 2; ctx.stroke();
                  ctx.fillStyle = PALETTE.ink; ctx.fillRect(half - 3, -3.5, 7, 7);
                } else if (e.kind === 'turret') {
                  ctx.fillStyle = PALETTE.turret; ctx.fillRect(half - 4, -5.5, 13, 11);
                  ctx.strokeStyle = PALETTE.ink; ctx.lineWidth = 1.8; ctx.strokeRect(half - 4, -5.5, 13, 11);
                  ctx.fillStyle = e.windup ? '#FDF2F8' : '#F472B6'; ctx.fillRect(half + 4, -3, 3, 6);
                  ctx.strokeStyle = e.windup ? '#FBCFE8' : PALETTE.turret; ctx.lineWidth = 2; ctx.strokeRect(-half + 6, -half + 6, e.size - 12, e.size - 12);
                  ctx.fillStyle = e.windup ? '#FDF2F8' : '#F472B6'; ctx.beginPath(); ctx.arc(0, 0, e.windup ? 6.5 : 5, 0, Math.PI * 2); ctx.fill();
                  ctx.fillStyle = PALETTE.ink; ctx.beginPath(); ctx.arc(1, 0, 2.4, 0, Math.PI * 2); ctx.fill();
                } else if (e.kind === 'bomb') {
                  const pl = 0.55 + Math.sin(now * 0.015 + e.id) * 0.45;
                  ctx.fillStyle = '#EF4444'; ctx.beginPath(); ctx.arc(0, 0, 7.5 + pl * 2.2, 0, Math.PI * 2); ctx.fill();
                  ctx.fillStyle = PALETTE.bulletCore; ctx.beginPath(); ctx.arc(0, 0, 4.2, 0, Math.PI * 2); ctx.fill();
                  ctx.strokeStyle = '#E5E7EB'; ctx.lineWidth = 2.2; ctx.beginPath(); ctx.moveTo(0, -half); ctx.lineTo(4, -half - 6); ctx.stroke();
                  ctx.fillStyle = pl > 0.5 ? PALETTE.bulletCore : PALETTE.bomb; ctx.beginPath(); ctx.arc(4.5, -half - 7, 2.8 + pl * 1.4, 0, Math.PI * 2); ctx.fill();
                } else if (e.kind === 'matryoshka') {
                  const isz = e.size * 0.56;
                  ctx.fillStyle = PALETTE.matryoshkaMini; rrect(ctx, -isz / 2, -isz / 2, isz, isz, 4); ctx.fill();
                  ctx.strokeStyle = PALETTE.ink; ctx.lineWidth = 2; ctx.stroke();
                  ctx.fillStyle = PALETTE.ink; ctx.fillRect(-5, -3.5, 3.2, 3.2); ctx.fillRect(1.8, -3.5, 3.2, 3.2);
                } else if (e.kind === 'matryoshkaMini') {
                  ctx.fillStyle = PALETTE.ink; ctx.fillRect(-4.2, -3, 2.8, 2.8); ctx.fillRect(1.4, -3, 2.8, 2.8);
                } else {
                  ctx.fillStyle = PALETTE.ink; ctx.fillRect(-6, -4, 4, 4); ctx.fillRect(2, -4, 4, 4);
                }
              }
              ctx.restore();

              if (isPhantom) return;
              if (e.burning) {
                const fl = 0.5 + Math.sin(now * 0.02 + e.id) * 0.5;
                ctx.save();
                ctx.translate(ex, ey);
                ctx.rotate(eang);
                ctx.strokeStyle = fl > 0.5 ? '#F97316' : '#EF4444';
                ctx.lineWidth = 2.6;
                ctx.setLineDash([5, 4]);
                rrect(ctx, -half - 4, -half - 4, e.size + 8, e.size + 8, rad + 3);
                ctx.stroke();
                ctx.setLineDash([]);
                ctx.restore();
              }
              if (e.kind === 'juggernaut' || (e.hp < e.maxHp && e.maxHp >= 2)) {
                const bw = e.kind === 'juggernaut' ? e.size + 6 : e.size;
                const bh = e.kind === 'juggernaut' ? 6 : 4;
                const bx = ex - bw / 2;
                const by = ey - half - (e.kind === 'juggernaut' ? 14 : 11);
                ctx.fillStyle = e.kind === 'juggernaut' ? 'rgba(15,23,42,0.72)' : 'rgba(24,34,48,0.22)';
                ctx.fillRect(bx, by, bw, bh);
                ctx.fillStyle = getThemedEnemyColor(vTheme, e.kind, spec.color);
                ctx.fillRect(bx, by, bw * Math.max(0, e.hp / Math.max(1, e.maxHp)), bh);
                ctx.strokeStyle = getThemedEnemyOutlineSafe(vTheme, e.kind, e.kind === 'juggernaut' ? '#94A3B8' : PALETTE.ink, themeRef.current);
                ctx.lineWidth = e.kind === 'juggernaut' ? 1.4 : 1;
                ctx.strokeRect(bx, by, bw, bh);
              }
            };

            // doubleVision phantoms behind real cubes
            const dblDeb = localPlayer?.debuffs.find((d) => d.kind === 'doubleVision' && d.timer > 0);
            if (dblDeb) {
              const fd = Math.max(0, Math.min(1, (dblDeb.maxTimer - dblDeb.timer) / 0.25, dblDeb.timer / 0.45));
              for (const e of s.enemies) {
                const ie = interp.enemies.get(e.id) ?? { x: e.x, y: e.y, angle: e.angle };
                const ba = e.id * 2.3999632 + Math.sin(tNow * 1.6 + e.id * 0.7) * 0.35;
                const dd = Math.max(e.size * 1.15, 42) + Math.sin(tNow * 2.8 + e.id) * 6;
                drawEnemyUnit(e, ie.x + Math.cos(ba) * dd, ie.y + Math.sin(ba) * dd, ie.angle + Math.sin(tNow * 2.1 + e.id) * 0.14, true, fd);
              }
            }

            // Real enemies
            for (const e of s.enemies) {
              const ie = interp.enemies.get(e.id) ?? { x: e.x, y: e.y, angle: e.angle };
              drawEnemyUnit(e, ie.x, ie.y, ie.angle, false);
            }

            // Dash afterimages
            for (let i = fx.afterimages.length - 1; i >= 0; i--) {
              const img = fx.afterimages[i];
              img.life -= dt;
              if (img.life <= 0) { fx.afterimages.splice(i, 1); continue; }
              const k = img.life / img.maxLife;
              ctx.save();
              ctx.globalAlpha = k * 0.34;
              ctx.fillStyle = img.col;
              ctx.beginPath();
              ctx.arc(img.x, img.y, PLAYER_CONFIG.radius * (0.7 + 0.3 * k), 0, Math.PI * 2);
              ctx.fill();
              ctx.restore();
            }

            // Players (pass freely through each other — no player-player collision)
            for (const p of s.players) {
              const ip = interp.players.get(p.id) ?? { x: p.x, y: p.y, aim: p.aim };
              if (p.hp <= 0) {
                ctx.save();
                ctx.globalAlpha = 0.5;
                ctx.strokeStyle = p.style.color;
                ctx.lineWidth = 2.5;
                ctx.setLineDash([4, 4]);
                ctx.beginPath();
                ctx.arc(ip.x, ip.y, PLAYER_CONFIG.radius, 0, Math.PI * 2);
                ctx.stroke();
                ctx.setLineDash([]);
                if (p.respawnTimer > 0) {
                  ctx.globalAlpha = 1;
                  ctx.fillStyle = dark ? '#F8FAFC' : PALETTE.ink;
                  ctx.font = '800 12px "JetBrains Mono", monospace';
                  ctx.textAlign = 'center';
                  ctx.fillText(`${p.respawnTimer.toFixed(1)}с`, ip.x, ip.y + 4);
                }
                ctx.restore();
                continue;
              }
              if (p.dashing && Math.random() < 0.6) {
                fx.afterimages.push({ x: ip.x, y: ip.y, col: p.style.color, life: 0.22, maxLife: 0.22 });
              }
              ctx.save();
              ctx.translate(ip.x, ip.y);

              // Buff aura ring
              if (p.buffs.length > 0) {
                const pb = BUFF_SPECS[p.buffs[0].kind];
                ctx.beginPath();
                ctx.arc(0, 0, PLAYER_CONFIG.radius + (p.debuffs.length > 0 ? 11.5 : 7), 0, Math.PI * 2);
                ctx.strokeStyle = pb.color;
                ctx.globalAlpha = 0.72;
                ctx.lineWidth = 2.5;
                ctx.stroke();
                ctx.globalAlpha = 1;
              }
              // Debuff dashed ring
              if (p.debuffs.length > 0) {
                const pd = TRAP_SPECS[p.debuffs[0].kind];
                ctx.beginPath();
                ctx.arc(0, 0, PLAYER_CONFIG.radius + 7, 0, Math.PI * 2);
                ctx.setLineDash([5, 4]);
                ctx.strokeStyle = pd.color;
                ctx.lineWidth = 2.5;
                ctx.stroke();
                ctx.setLineDash([]);
              }
              // Diegetic reload arc
              if (p.reloading) {
                const ringR = PLAYER_CONFIG.radius + 11;
                ctx.beginPath();
                ctx.arc(0, 0, ringR, 0, Math.PI * 2);
                ctx.strokeStyle = dark ? 'rgba(148,163,184,0.25)' : 'rgba(24,34,48,0.16)';
                ctx.lineWidth = 4;
                ctx.stroke();
                ctx.beginPath();
                ctx.arc(0, 0, ringR, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * p.reloadProg);
                ctx.strokeStyle = p.style.color;
                ctx.lineWidth = 4;
                ctx.lineCap = 'round';
                ctx.stroke();
              }
              if (p.invuln && Math.floor(now / 80) % 2 === 0) ctx.globalAlpha = 0.55;

              // Shadow ellipse
              ctx.fillStyle = dark ? 'rgba(2,6,23,0.45)' : 'rgba(24,34,48,0.18)';
              ctx.beginPath();
              ctx.ellipse(0, 6, PLAYER_CONFIG.radius * 0.96, PLAYER_CONFIG.radius * 0.88, 0, 0, Math.PI * 2);
              ctx.fill();

              ctx.save();
              ctx.rotate(ip.aim);
              // Exact weapon-specific barrel with recoil & muzzle flash
              const pRecoil = p.recoil ?? 0;
              drawWeaponBarrel(ctx, p.weaponId, PLAYER_CONFIG.radius, pRecoil, {
                dark,
                ink: PALETTE.ink,
                inkSoft: PALETTE.inkSoft,
                damageUpgrades: Math.max(0, Math.round(p.dmg / Math.max(0.25, getWeaponSpec(p.weaponId).damage) - 1)),
                hasPierce: p.pierce > 0,
                extraSideBarrels: p.multi >= 2,
              });
              if ((p.muzzle ?? 0) > 0) {
                const mx = PLAYER_CONFIG.radius + (p.weaponId === 'sniper' ? 24 : 13) - pRecoil;
                ctx.fillStyle = '#FACC15';
                ctx.beginPath();
                ctx.arc(mx, 0, 8.5, 0, Math.PI * 2);
                ctx.fill();
                ctx.fillStyle = '#FFFFFF';
                ctx.beginPath();
                ctx.arc(mx, 0, 4.2, 0, Math.PI * 2);
                ctx.fill();
              }
              // Body
              ctx.beginPath();
              ctx.arc(0, 0, PLAYER_CONFIG.radius, 0, Math.PI * 2);
              ctx.fillStyle = p.hitFlash ? '#FFFFFF' : p.style.color;
              ctx.fill();
              if (!p.hitFlash) {
                ctx.beginPath();
                ctx.arc(-4, -5, PLAYER_CONFIG.radius * 0.56, 0, Math.PI * 2);
                ctx.fillStyle = 'rgba(255,255,255,0.25)';
                ctx.fill();
              }
              ctx.beginPath();
              ctx.arc(0, 0, PLAYER_CONFIG.radius, 0, Math.PI * 2);
              ctx.strokeStyle = pal.entityBorder;
              ctx.lineWidth = p.id === myPlayerId ? 3 : 2.6;
              ctx.stroke();
              drawPlayerThemeHat(ctx, vTheme, PLAYER_CONFIG.radius, ip.aim, p.hitFlash);
              if (!p.hitFlash) {
                drawPlayerEyes(ctx, p.style.eyeStyle, 1);
                drawPlayerThemeAccessory(ctx, vTheme, PLAYER_CONFIG.radius, ip.aim, p.hitFlash);
              }
              ctx.restore();

              // Crisp stroked nickname tag
              ctx.font = '800 11px "Inter", sans-serif';
              ctx.textAlign = 'center';
              ctx.lineWidth = 3.5;
              ctx.strokeStyle = dark ? '#0F172A' : PALETTE.paper;
              ctx.strokeText(p.nick, 0, -PLAYER_CONFIG.radius - 19);
              ctx.fillStyle = dark ? '#F1F5F9' : PALETTE.ink;
              ctx.fillText(p.nick, 0, -PLAYER_CONFIG.radius - 19);

              // Mini HP bar when damaged
              if (p.hp < p.maxHp) {
                const hpR = Math.max(0, p.hp / Math.max(1, p.maxHp));
                ctx.fillStyle = 'rgba(15,23,42,0.72)';
                ctx.fillRect(-20, PLAYER_CONFIG.radius + 7, 40, 4.5);
                ctx.fillStyle = hpR > 0.5 ? '#10B981' : hpR > 0.25 ? '#F59E0B' : '#EF4444';
                ctx.fillRect(-20, PLAYER_CONFIG.radius + 7, 40 * hpR, 4.5);
              }
              ctx.restore();
            }
          }

          // Local FX
          for (let i = fx.rings.length - 1; i >= 0; i--) {
            const r = fx.rings[i];
            r.life -= dt;
            if (r.life <= 0) { fx.rings.splice(i, 1); continue; }
            const k = 1 - r.life / r.maxLife;
            ctx.save();
            ctx.globalAlpha = 1 - k;
            ctx.strokeStyle = r.col;
            ctx.lineWidth = 4 * (1 - k * 0.5);
            ctx.beginPath();
            ctx.arc(r.x, r.y, r.r * (0.25 + 0.75 * k), 0, Math.PI * 2);
            ctx.stroke();
            ctx.restore();
          }
          for (let i = fx.particles.length - 1; i >= 0; i--) {
            const pt = fx.particles[i];
            pt.life -= dt;
            if (pt.life <= 0) { fx.particles.splice(i, 1); continue; }
            pt.x += pt.vx * dt;
            pt.y += pt.vy * dt;
            const k = Math.max(0, pt.life / pt.maxLife);
            ctx.save();
            ctx.globalAlpha = k;
            ctx.fillStyle = pt.col;
            const sz = pt.r * 2 * (0.5 + 0.5 * k);
            ctx.fillRect(pt.x - sz * 0.5, pt.y - sz * 0.5, sz, sz);
            if (sz > 4) {
              ctx.strokeStyle = PALETTE.ink;
              ctx.lineWidth = 1;
              ctx.strokeRect(pt.x - sz * 0.5, pt.y - sz * 0.5, sz, sz);
            }
            ctx.restore();
          }
          for (let i = fx.arcs.length - 1; i >= 0; i--) {
            const a = fx.arcs[i];
            a.life -= dt;
            if (a.life <= 0) { fx.arcs.splice(i, 1); continue; }
            const dx = a.x2 - a.x1;
            const dy = a.y2 - a.y1;
            const len = Math.hypot(dx, dy) || 1;
            const nx = -dy / len;
            const ny = dx / len;
            const trace = () => {
              ctx.beginPath();
              ctx.moveTo(a.x1, a.y1);
              for (let seg = 1; seg < 5; seg++) {
                const tt = seg / 5;
                const jit = Math.sin(seg * 7.3 + now * 0.055) * 10;
                ctx.lineTo(a.x1 + dx * tt + nx * jit, a.y1 + dy * tt + ny * jit);
              }
              ctx.lineTo(a.x2, a.y2);
            };
            ctx.save();
            ctx.lineCap = 'round';
            ctx.globalAlpha = Math.min(1, a.life / 0.22) * 0.85;
            ctx.strokeStyle = '#38BDF8';
            ctx.lineWidth = 6.5;
            trace();
            ctx.stroke();
            ctx.globalAlpha = Math.min(1, a.life / 0.22);
            ctx.strokeStyle = '#FEF08A';
            ctx.lineWidth = 2.6;
            trace();
            ctx.stroke();
            ctx.restore();
          }
          for (let i = fx.texts.length - 1; i >= 0; i--) {
            const tx = fx.texts[i];
            tx.life -= dt;
            tx.y -= 34 * dt;
            if (tx.life <= 0) { fx.texts.splice(i, 1); continue; }
            ctx.save();
            ctx.globalAlpha = Math.min(1, tx.life * 2);
            ctx.font = '700 15px "JetBrains Mono", monospace';
            ctx.textAlign = 'center';
            ctx.lineWidth = 4;
            ctx.strokeStyle = dark ? '#0F172A' : PALETTE.paper;
            ctx.strokeText(tx.s, tx.x, tx.y);
            ctx.fillStyle = tx.col;
            ctx.fillText(tx.s, tx.x, tx.y);
            ctx.restore();
          }

          // Wave announcement banner
          if (fx.waveBanner.timer > 0) {
            fx.waveBanner.timer -= dt;
            const alpha = Math.min(1, fx.waveBanner.timer / 0.5, (2.2 - fx.waveBanner.timer) / 0.25);
            ctx.save();
            ctx.globalAlpha = Math.max(0, alpha);
            ctx.font = '900 34px "Inter", sans-serif';
            ctx.textAlign = 'center';
            ctx.lineWidth = 7;
            ctx.strokeStyle = dark ? '#0F172A' : PALETTE.paper;
            ctx.strokeText(fx.waveBanner.text, COOP_ARENA_W / 2, 130);
            ctx.fillStyle = '#2563EB';
            ctx.fillText(fx.waveBanner.text, COOP_ARENA_W / 2, 130);
            ctx.restore();
          }

          // Respawn indicator pill above house when local player is respawning
          if (localPlayer && localPlayer.hp <= 0 && localPlayer.respawnTimer > 0 && s?.house) {
            ctx.save();
            const rx = s.house.x;
            const ry = s.house.y - s.house.h * 0.5 - 32;
            const label = `Возрождение ${localPlayer.respawnTimer.toFixed(1)}с`;
            ctx.font = '800 13px "Inter", sans-serif';
            const tw = ctx.measureText(label).width + 22;
            ctx.fillStyle = dark ? 'rgba(15,23,42,0.92)' : 'rgba(255,255,255,0.95)';
            rrect(ctx, rx - tw / 2, ry - 14, tw, 28, 14);
            ctx.fill();
            ctx.strokeStyle = PALETTE.player;
            ctx.lineWidth = 2;
            ctx.stroke();
            ctx.fillStyle = dark ? '#F1F5F9' : PALETTE.ink;
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText(label, rx, ry);
            ctx.restore();
          }

          // Darkness debuff overlay (local player only)
          const darkDeb = localPlayer?.debuffs.find((d) => d.kind === 'darkness' && d.timer > 0);
          if (localPlayer && localPlayer.hp > 0 && darkDeb) {
            const lp = interp.players.get(localPlayer.id) ?? { x: localPlayer.x, y: localPlayer.y, aim: localPlayer.aim };
            const fade = Math.max(0, Math.min(1, (darkDeb.maxTimer - darkDeb.timer) / 0.25, darkDeb.timer / 0.45));
            drawThemedDarknessEffect(
              ctx,
              vTheme,
              COOP_ARENA_W,
              COOP_ARENA_H,
              lp.x,
              lp.y,
              DARKNESS_RADIUS + Math.sin(tNow * 2.8) * 6,
              fade,
              tNow
            );
          }

          // Low HP peripheral red vignette
          const lowMe = localPlayer && localPlayer.hp > 0 && localPlayer.hp <= 30;
          const lowHouse = s?.house && s.house.hp > 0 && s.house.hp / Math.max(1, s.house.maxHp) <= 0.3;
          if (lowMe || lowHouse) {
            const pulse = 0.14 + Math.sin(tNow * 7) * 0.06;
            const gr = ctx.createRadialGradient(
              COOP_ARENA_W / 2, COOP_ARENA_H / 2, 220,
              COOP_ARENA_W / 2, COOP_ARENA_H / 2, 720
            );
            gr.addColorStop(0, 'rgba(225,77,67,0)');
            gr.addColorStop(1, `rgba(225,77,67,${pulse})`);
            ctx.fillStyle = gr;
            ctx.fillRect(0, 0, COOP_ARENA_W, COOP_ARENA_H);
          }

          // Crisp custom crosshair at mouse aim position
          if (localPlayer && localPlayer.hp > 0 && !pausedRef.current) {
            const ax = inputRef.current.aimX;
            const ay = inputRef.current.aimY;
            const isDarkCtx = dark || Boolean(darkDeb);
            ctx.save();
            ctx.translate(ax, ay);
            if (localPlayer.reloading) {
              ctx.beginPath(); ctx.arc(0, 0, 14, 0, Math.PI * 2);
              ctx.strokeStyle = isDarkCtx ? 'rgba(148,163,184,0.28)' : 'rgba(24,34,48,0.2)';
              ctx.lineWidth = 2.5; ctx.stroke();
              ctx.beginPath(); ctx.arc(0, 0, 14, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * localPlayer.reloadProg);
              ctx.strokeStyle = isDarkCtx ? '#60A5FA' : PALETTE.player;
              ctx.lineWidth = 3; ctx.lineCap = 'round'; ctx.stroke();
            } else {
              const g = 7;
              ctx.strokeStyle = isDarkCtx ? '#F1F5F9' : PALETTE.ink;
              ctx.lineWidth = 2;
              ctx.beginPath();
              ctx.moveTo(-g - 6, 0); ctx.lineTo(-g, 0);
              ctx.moveTo(g, 0); ctx.lineTo(g + 6, 0);
              ctx.moveTo(0, -g - 6); ctx.lineTo(0, -g);
              ctx.moveTo(0, g); ctx.lineTo(0, g + 6);
              ctx.stroke();
              ctx.fillStyle = localPlayer.ammo <= 3 ? PALETTE.chaser : isDarkCtx ? '#60A5FA' : PALETTE.player;
              ctx.beginPath(); ctx.arc(0, 0, 2.2, 0, Math.PI * 2); ctx.fill();
            }
            ctx.restore();
          }

          ctx.restore();
        }
      }
      raf = requestAnimationFrame(frame);
    };

    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, [myPlayerId]);

  const me = snap?.players.find((p) => p.id === myPlayerId) ?? null;
  const isHost = myPlayerId === room.hostId;
  const isDark = theme === 'dark';
  const vtMeta = VISUAL_THEMES[visualTheme];
  const isDefense = (snap?.mode ?? room.mode) === 'defense';
  const isAttack = (snap?.mode ?? room.mode) === 'attack';
  const hpPct = me ? Math.max(0, Math.min(100, (me.hp / Math.max(1, me.maxHp)) * 100)) : 100;
  const ghostPct = me ? Math.max(hpPct, Math.min(100, (ghostHp / Math.max(1, me.maxHp)) * 100)) : 100;
  const lowHp = Boolean(me && me.hp <= 30 && me.respawnTimer <= 0);
  const lowAmmo = Boolean(me && me.ammo <= 3 && !me.reloading);
  const comboMult = snap ? Math.min(5, 1 + Math.floor(Math.max(0, snap.combo - 1) / 3)) : 1;
  const housePct = snap?.house && snap.house.maxHp > 0 ? Math.max(0, Math.min(100, (snap.house.hp / snap.house.maxHp) * 100)) : 0;
  const houseBarColor = housePct > 60 ? '#2563EB' : housePct > 30 ? '#F59E0B' : '#EF4444';
  const ebTotalMax = snap ? snap.enemyBases.reduce((a, b) => a + b.maxHp, 0) : 0;
  const ebTotalHp = snap ? snap.enemyBases.reduce((a, b) => a + Math.max(0, b.hp), 0) : 0;
  const ebAlive = snap ? snap.enemyBases.filter((b) => b.hp > 0).length : 0;
  const ebPct = ebTotalMax > 0 ? Math.max(0, Math.min(100, (ebTotalHp / ebTotalMax) * 100)) : 0;

  return (
    <div className="relative h-screen w-screen overflow-hidden" data-testid="coop-view">
      <canvas ref={canvasRef} className="block h-full w-full cursor-none" />

      {/* GameHud-parity overlay (no console buttons for any player) */}
      <div className="pointer-events-none fixed inset-0 z-10 p-4 sm:p-6">
        {/* Top row: 3 minimal perimeter clusters matching single-player GameHud */}
        <div className="flex items-start justify-between gap-4">
          {/* Top-left: HP bar with delayed ghost drain + active effects stack */}
          <div className="flex flex-col items-start gap-1.5">
            {me && (
              <div className="hud-card min-w-[172px] rounded-lg px-3.5 py-2.5 sm:min-w-[204px]">
                <div className="mb-1.5 flex items-baseline justify-between gap-2">
                  <span className="flex items-center gap-1.5 text-[11px] font-bold tracking-wider text-[var(--ink-soft)]">
                    <svg width="14" height="14" viewBox="0 0 24 24" aria-hidden="true">
                      <path
                        d="M12 21s-7.5-4.7-9.6-9.2C.9 8.5 2.8 4.8 6.5 4.8c2.1 0 3.7 1.1 5.5 3.1 1.8-2 3.4-3.1 5.5-3.1 3.7 0 5.6 3.7 4.1 7C19.5 16.3 12 21 12 21z"
                        fill={lowHp ? '#E14D43' : '#2563EB'}
                        stroke="var(--card-border)"
                        strokeWidth="2.2"
                        strokeLinejoin="round"
                      />
                    </svg>
                    HP
                  </span>
                  <span className={`font-mono text-sm font-bold tabular ${lowHp ? 'text-[#E14D43]' : 'text-[var(--ink)]'}`}>
                    {me.respawnTimer > 0 ? `Возр. ${me.respawnTimer.toFixed(1)}с` : `${me.hp} / ${me.maxHp}`}
                  </span>
                </div>
                <div className="relative h-3 w-full overflow-hidden rounded-sm border-2 border-[var(--card-border)] bg-[var(--surface-muted)]">
                  <div
                    className="absolute inset-y-0 left-0 bg-[#FCA5A5] transition-[width] duration-150"
                    style={{ width: `${ghostPct}%` }}
                  />
                  <div
                    className={`absolute inset-y-0 left-0 ${lowHp ? 'bg-[#E14D43]' : 'bg-[#2563EB]'}`}
                    style={{ width: `${hpPct}%` }}
                  />
                </div>
              </div>
            )}

            {me && (me.buffs.length > 0 || me.debuffs.length > 0) && (
              <div className="flex flex-col gap-0.5 pl-0.5 text-xs font-bold tabular text-stroke-paper">
                {me.buffs.map((bf) => (
                  <span key={`b-${bf.kind}`} style={{ color: BUFF_SPECS[bf.kind].color }}>
                    + {BUFF_SPECS[bf.kind].shortLabel} · {bf.timer.toFixed(1)}с
                  </span>
                ))}
                {me.debuffs.map((df) => {
                  const spec = TRAP_SPECS[df.kind];
                  const isDarkness = df.kind === 'darkness';
                  const label = isDarkness ? vtMeta.darknessLabel : spec.shortLabel;
                  const color = isDarkness ? (isDark ? vtMeta.darknessColorDark : vtMeta.darknessColorLight) : spec.color;
                  return (
                    <span key={`d-${df.kind}`} style={{ color }}>
                      − {label} · {df.timer.toFixed(1)}с
                    </span>
                  );
                })}
              </div>
            )}
          </div>

          {/* Top-center: Hero score numeral + mode/difficulty/wave/combo + house/enemy-base progress bars */}
          <div className="flex flex-col items-center text-center">
            <div className="text-stroke-paper font-display text-4xl font-extrabold leading-none tracking-tight text-[var(--ink)] tabular sm:text-5xl">
              {snap?.score ?? 0}
            </div>
            <div className="mt-1 flex items-center gap-2 text-xs font-semibold text-[var(--ink-soft)] tabular">
              {isDefense && (
                <>
                  <span className="font-bold text-[#2563EB]">Защита базы</span>
                  <span aria-hidden="true">·</span>
                </>
              )}
              {isAttack && (
                <>
                  <span className="font-bold text-[#DC2626]">Атака базы</span>
                  <span aria-hidden="true">·</span>
                </>
              )}
              <span
                className={
                  room.difficulty === 'impossible'
                    ? 'font-bold text-[#E11D48]'
                    : room.difficulty === 'custom'
                      ? 'font-bold text-[#8B5CF6]'
                      : ''
                }
              >
                {DIFFICULTY_SPECS[snap?.difficulty ?? room.difficulty].label}
              </span>
              <span aria-hidden="true">·</span>
              <span>Волна {snap?.wave ?? 1}</span>
              <span aria-hidden="true">·</span>
              <span>Кооп {room.code}</span>
              {snap && snap.combo >= 2 && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono font-bold text-[#3B82F6]">Комбо ×{comboMult}</span>
                </>
              )}
            </div>

            {isDefense && snap?.house && snap.house.maxHp > 0 && (
              <div className="hud-card mt-2 min-w-[186px] rounded-lg px-3 py-1.5">
                <div className="mb-1 flex items-baseline justify-between gap-3">
                  <span className="flex items-center gap-1.5 text-[10px] font-bold tracking-wider text-[var(--ink-soft)]">
                    <svg width="16" height="12" viewBox="0 0 18 14" aria-hidden="true">
                      <rect x="1" y="1" width="16" height="12" rx="2" fill={isDark ? '#1E293B' : '#FFFFFF'} stroke="var(--card-border)" strokeWidth="1.8" />
                      <circle cx="9" cy="7" r="3.4" fill={houseBarColor} stroke="var(--card-border)" strokeWidth="1.1" />
                    </svg>
                    ДОМ
                  </span>
                  <span className={`font-mono text-xs font-bold tabular ${housePct <= 30 ? 'text-[#E14D43]' : 'text-[var(--ink)]'}`}>
                    {snap.house.hp} / {snap.house.maxHp}
                  </span>
                </div>
                <div className="relative h-2.5 w-full overflow-hidden rounded-sm border-2 border-[var(--card-border)] bg-[var(--surface-muted)]">
                  <div className="absolute inset-y-0 left-0 transition-[width] duration-100" style={{ width: `${housePct}%`, backgroundColor: houseBarColor }} />
                </div>
              </div>
            )}

            {isAttack && ebTotalMax > 0 && (
              <div className="hud-card mt-2 min-w-[206px] rounded-lg px-3 py-1.5">
                <div className="mb-1 flex items-baseline justify-between gap-3">
                  <span className="flex items-center gap-1.5 text-[10px] font-bold tracking-wider text-[#DC2626]">
                    <svg width="16" height="14" viewBox="0 0 18 16" aria-hidden="true">
                      <rect x="1" y="1.5" width="6.2" height="13" rx="1.6" fill="#FEE2E2" stroke="#991B1B" strokeWidth="1.5" />
                      <circle cx="4.1" cy="5.2" r="1.4" fill="#DC2626" />
                      <circle cx="4.1" cy="10.8" r="1.4" fill="#DC2626" />
                      <rect x="10.8" y="1.5" width="6.2" height="13" rx="1.6" fill="#FEE2E2" stroke="#991B1B" strokeWidth="1.5" />
                      <circle cx="13.9" cy="5.2" r="1.4" fill="#DC2626" />
                      <circle cx="13.9" cy="10.8" r="1.4" fill="#DC2626" />
                    </svg>
                    БАЗЫ ВРАГА · {ebAlive}/{snap?.enemyBases.length ?? 2}
                  </span>
                  <span className="font-mono text-xs font-bold text-[var(--ink)] tabular">
                    {ebTotalHp} / {ebTotalMax}
                  </span>
                </div>
                <div className="relative h-2.5 w-full overflow-hidden rounded-sm border-2 border-[var(--card-border)] bg-[var(--surface-muted)]">
                  <div className="absolute inset-y-0 left-0 transition-[width] duration-100" style={{ width: `${ebPct}%`, backgroundColor: '#DC2626' }} />
                </div>
              </div>
            )}
          </div>

          {/* Top-right: Team status + utility square buttons matching SP */}
          <div className="pointer-events-auto flex items-start gap-2">
            <div className="hud-card hidden flex-col gap-1 rounded-lg px-3 py-1.5 sm:flex">
              {snap?.players.map((p) => (
                <div key={p.id} className="flex items-center gap-2 text-xs font-bold">
                  <span className="h-2.5 w-2.5 rounded-full border border-[var(--card-border)]" style={{ backgroundColor: p.style.color }} />
                  <span className="max-w-[90px] truncate text-[var(--ink)]">{p.nick}</span>
                  <span className="font-mono text-[11px] text-[var(--ink-soft)]">{p.hp > 0 ? `${p.hp}` : '☠'}</span>
                </div>
              ))}
            </div>
            <button
              type="button"
              tabIndex={-1}
              onClick={(e) => { e.currentTarget.blur(); onToggleTheme(); }}
              title={isDark ? 'Светлая тема' : 'Тёмная тема'}
              className="hud-card btn-ink flex h-10 w-10 cursor-pointer items-center justify-center rounded-lg text-[var(--ink)]"
            >
              {isDark ? '☀' : '☾'}
            </button>
            <button
              type="button"
              tabIndex={-1}
              onClick={(e) => { e.currentTarget.blur(); setMuted((m) => !m); }}
              title={muted ? 'Включить звук (M)' : 'Выключить звук (M)'}
              className="hud-card btn-ink flex h-10 w-10 cursor-pointer items-center justify-center rounded-lg text-[var(--ink)]"
            >
              {muted ? '🔇' : '🔊'}
            </button>
            <button
              type="button"
              tabIndex={-1}
              data-testid="coop-pause-btn"
              onClick={(e) => { e.currentTarget.blur(); setPaused((p) => !p); }}
              title="Меню (Esc)"
              className="hud-card btn-ink flex h-10 w-10 cursor-pointer items-center justify-center rounded-lg text-[var(--ink)]"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <rect x="6" y="4" width="4.5" height="16" rx="1" />
                <rect x="13.5" y="4" width="4.5" height="16" rx="1" />
              </svg>
            </button>
          </div>
        </div>

        {/* Non-blocking upgrade choices */}
        {me && me.upgrades.length > 0 && !gameOver && (
          <div className="pointer-events-auto fixed bottom-24 left-1/2 flex -translate-x-1/2 flex-wrap justify-center gap-2 sm:bottom-28">
            {me.upgrades.map((u, idx) => (
              <button
                key={u.id}
                type="button"
                onClick={() => onPickUpgrade(u.id)}
                className="hud-card btn-ink flex cursor-pointer items-center gap-2 rounded-lg px-3 py-1.5 text-left text-xs font-bold hover:bg-[var(--surface-hover)]"
              >
                <span className="rounded bg-[var(--ink)] px-1.5 py-0.5 font-mono text-[10px] text-[var(--card-bg)]">
                  {idx + 1}
                </span>
                <span className="text-[var(--ink)]">{u.title}</span>
                <span className="text-[11px]" style={{ color: u.accent }}>
                  {u.effectText}
                </span>
              </button>
            ))}
          </div>
        )}

        {/* Bottom row: Ammo magazine pips + Weapon stats + Dash ring */}
        {me && (
          <div className="fixed inset-x-4 bottom-4 flex items-end justify-between sm:inset-x-6 sm:bottom-6">
            <div className="hud-card rounded-lg px-3.5 py-2.5">
              <div className="mb-1.5 flex items-baseline justify-between gap-4">
                <span className="text-[11px] font-bold tracking-wider text-[var(--ink-soft)]">
                  {me.reloading ? 'ПЕРЕЗАРЯДКА...' : 'ПАТРОНЫ'}
                </span>
                <span className={`font-mono text-sm font-bold tabular ${lowAmmo ? 'text-[#E14D43]' : 'text-[var(--ink)]'}`}>
                  {me.reloading ? `${Math.round(me.reloadProg * 100)}%` : `${me.ammo} / ${me.maxAmmo}`}
                </span>
              </div>
              {me.reloading ? (
                <div className="h-3.5 w-[164px] overflow-hidden rounded-sm border-2 border-[var(--card-border)] bg-[var(--surface-muted)]">
                  <div className="h-full bg-[#2563EB]" style={{ width: `${Math.round(me.reloadProg * 100)}%` }} />
                </div>
              ) : (
                <div className="flex max-w-[230px] flex-wrap items-center gap-1" aria-hidden="true">
                  {(() => {
                    const totalPips = Math.min(18, me.maxAmmo);
                    const filledPips =
                      me.maxAmmo <= 18
                        ? me.ammo
                        : me.ammo === 0
                          ? 0
                          : Math.max(1, Math.round((me.ammo / me.maxAmmo) * totalPips));
                    return Array.from({ length: totalPips }, (_, idx) => (
                      <span
                        key={idx}
                        className={`h-3.5 w-2 rounded-[2px] border-[1.5px] border-[var(--card-border)] ${
                          idx < filledPips ? (lowAmmo ? 'bg-[#E14D43]' : 'bg-[#FACC15]') : 'bg-[var(--surface-muted)]'
                        }`}
                      />
                    ));
                  })()}
                </div>
              )}
              <div className="mt-1.5 flex items-center gap-1.5 text-[11px] font-semibold text-[var(--ink-soft)] tabular">
                <span className="font-bold text-[var(--ink)]">{getWeaponSpec(me.weaponId).name}</span>
                <span aria-hidden="true">·</span>
                <span>Урон {formatWeaponStatNumber(me.dmg)}</span>
                {me.multi > 1 && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span>Залп ×{me.multi}</span>
                  </>
                )}
                {me.pierce > 0 && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span>Проб. {me.pierce}</span>
                  </>
                )}
                <span aria-hidden="true">·</span>
                <span className="text-[#D97706]">Крит {Math.round(me.crit * 100)}%</span>
              </div>
              {lowAmmo && (
                <p className="mt-1 text-[11px] font-semibold text-[#E14D43]">Нажми R для перезарядки</p>
              )}
            </div>

            <div className="hud-card flex items-center gap-2.5 rounded-lg px-3.5 py-2">
              <div className="relative flex h-5 w-5 items-center justify-center" aria-hidden="true">
                <svg width="20" height="20" viewBox="0 0 24 24">
                  <circle cx="12" cy="12" r="9" fill="none" stroke={isDark ? '#334155' : '#DCE2EA'} strokeWidth="3" />
                  <circle
                    cx="12"
                    cy="12"
                    r="9"
                    fill="none"
                    stroke={me.dashReady ? (isDark ? '#60A5FA' : '#2563EB') : isDark ? '#94A3B8' : '#4A596D'}
                    strokeWidth="3"
                    strokeDasharray={56.55}
                    strokeDashoffset={56.55 * (1 - me.dashProg)}
                    transform="rotate(-90 12 12)"
                    strokeLinecap="round"
                  />
                </svg>
              </div>
              <div className="text-xs leading-tight">
                <div className={`font-bold ${me.dashReady ? 'text-[var(--ink)]' : 'text-[var(--ink-soft)]'}`}>Рывок</div>
                <div className="font-mono text-[10px] text-[var(--ink-soft)]">Пробел</div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Pause menu — NO console toggle anywhere for any player */}
      {paused && !gameOver && (
        <div
          className="fixed inset-0 z-30 flex items-center justify-center bg-[var(--overlay-dim)] p-4"
          data-testid="coop-pause-modal"
          role="dialog"
          aria-modal="true"
        >
          <div className="hud-card w-full max-w-sm rounded-xl p-6 text-center shadow-[0_6px_0_var(--card-shadow)]">
            <h2 className="text-xl font-extrabold text-[var(--ink)]">Меню сетевой игры</h2>
            <p className="mt-1 text-xs font-semibold text-[var(--ink-soft)]">
              {MODE_SPECS[room.mode].label} · {DIFFICULTY_SPECS[room.difficulty].label} · Код {room.code}
            </p>
            <p className="mt-2 text-[11px] font-semibold text-[var(--ink-soft)]">
              Игра продолжается в реальном времени. Консоль отключена.
            </p>
            <div className="mt-4 flex flex-col gap-2">
              <button
                type="button"
                onClick={() => setPaused(false)}
                className="btn-ink cursor-pointer rounded-lg border-2 border-[var(--card-border)] bg-[#2563EB] py-2 text-sm font-bold text-white shadow-[0_3px_0_var(--card-shadow)]"
              >
                Продолжить
              </button>
              {isHost && (
                <button
                  type="button"
                  onClick={() => {
                    setPaused(false);
                    onReturnLobby();
                  }}
                  className="btn-ink cursor-pointer rounded-lg border-2 border-[var(--card-border)] bg-[var(--card-bg)] py-2 text-sm font-bold text-[var(--ink)] shadow-[0_3px_0_var(--card-shadow)]"
                >
                  Вернуть всех в комнату
                </button>
              )}
              <button
                type="button"
                onClick={onLeave}
                className="btn-ink cursor-pointer rounded-lg border-2 border-[var(--card-border)] bg-[var(--card-bg)] py-2 text-sm font-bold text-[#DC2626] shadow-[0_3px_0_var(--card-shadow)]"
              >
                Покинуть комнату
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Game Over overlay */}
      {gameOver && (
        <div
          className="fixed inset-0 z-30 flex items-center justify-center bg-[var(--overlay-dim)] p-4"
          data-testid="coop-gameover-modal"
          role="dialog"
          aria-modal="true"
        >
          <div className="hud-card w-full max-w-md rounded-xl p-6 text-center shadow-[0_6px_0_var(--card-shadow)]">
            <h2 className={`text-2xl font-black ${gameOver.victory ? 'text-[#10B981]' : 'text-[#DC2626]'}`}>
              {gameOver.victory ? 'Победа команды!' : 'Игра окончена'}
            </h2>
            <p className="mt-1 text-xs font-bold text-[var(--ink-soft)]">
              {MODE_SPECS[gameOver.mode].label} · {DIFFICULTY_SPECS[gameOver.difficulty].label} · Волна {gameOver.wave}
            </p>
            <div className="mt-3 grid grid-cols-3 gap-2 rounded-lg border border-[var(--card-border)]/20 p-2.5 text-center">
              <div>
                <div className="text-[10px] font-bold text-[var(--ink-soft)]">Счёт</div>
                <div className="font-mono text-lg font-black text-[var(--ink)]">{gameOver.score}</div>
              </div>
              <div>
                <div className="text-[10px] font-bold text-[var(--ink-soft)]">Убийства</div>
                <div className="font-mono text-lg font-black text-[var(--ink)]">{gameOver.kills}</div>
              </div>
              <div>
                <div className="text-[10px] font-bold text-[var(--ink-soft)]">Время</div>
                <div className="font-mono text-lg font-black text-[var(--ink)]">
                  {Math.floor(gameOver.elapsed / 60)}:{String(Math.floor(gameOver.elapsed % 60)).padStart(2, '0')}
                </div>
              </div>
            </div>

            <div className="mt-3 flex flex-col gap-1.5 text-left">
              {gameOver.players.map((p) => (
                <div key={p.id} className="flex items-center justify-between rounded-lg border border-[var(--card-border)]/20 px-3 py-1.5 text-xs font-bold">
                  <div className="flex items-center gap-2">
                    <span className="h-3 w-3 rounded-full border border-[var(--card-border)]" style={{ backgroundColor: p.color }} />
                    <span className="text-[var(--ink)]">{p.nick}</span>
                  </div>
                  <div className="font-mono text-[var(--ink-soft)]">
                    {p.kills} убит. · {p.score} очк.
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-4 flex flex-wrap justify-center gap-2">
              {isHost && (
                <>
                  <button
                    type="button"
                    onClick={onRematch}
                    className="btn-ink cursor-pointer rounded-lg border-2 border-[var(--card-border)] bg-[#2563EB] px-5 py-2 text-sm font-bold text-white shadow-[0_3px_0_var(--card-shadow)]"
                  >
                    Реванш
                  </button>
                  <button
                    type="button"
                    onClick={onReturnLobby}
                    className="btn-ink cursor-pointer rounded-lg border-2 border-[var(--card-border)] bg-[var(--card-bg)] px-5 py-2 text-sm font-bold text-[var(--ink)] shadow-[0_3px_0_var(--card-shadow)]"
                  >
                    В комнату
                  </button>
                </>
              )}
              <button
                type="button"
                onClick={onLeave}
                className="btn-ink cursor-pointer rounded-lg border-2 border-[var(--card-border)] bg-[var(--card-bg)] px-5 py-2 text-sm font-bold text-[var(--ink)] shadow-[0_3px_0_var(--card-shadow)]"
              >
                Выйти
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function getThemedEnemyOutlineSafe(
  vTheme: VisualThemeId,
  kind: CubeEnemy['kind'],
  fallback: string,
  mode: ThemeMode
): string {
  return getThemedEnemyOutline(vTheme, kind, fallback, mode);
}

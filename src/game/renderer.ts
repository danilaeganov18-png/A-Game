import {
  BOMB_BLAST_RADIUS,
  BUFF_SPECS,
  DARKNESS_RADIUS,
  DEFAULT_PLAYER_STYLE,
  ENEMY_SPECS,
  PALETTE,
  TRAP_SPECS,
} from './constants';
import { computePhantomOffset, getArenaBounds } from './logic';
import { drawPlayerEyes } from './playerStyle';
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
} from './visualThemes';
import { drawWeaponBarrel } from './weapons';
import {
  BuffPickup,
  CubeEnemy,
  EnemyBaseState,
  GameState,
  HouseState,
  InputState,
  Pickup,
  PlayerStyle,
  ThemeMode,
  Trap,
  VisualThemeId,
} from './types';

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
): void {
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

let bgCacheCanvas: HTMLCanvasElement | null = null;
let bgCacheW = 0;
let bgCacheH = 0;
let bgCacheTheme: ThemeMode = 'light';
let bgCacheVisual: VisualThemeId = 'classic';

function getDraftingBackground(
  width: number,
  height: number,
  theme: ThemeMode,
  visualTheme: VisualThemeId
): HTMLCanvasElement {
  if (
    bgCacheCanvas &&
    bgCacheW === width &&
    bgCacheH === height &&
    bgCacheTheme === theme &&
    bgCacheVisual === visualTheme
  ) {
    return bgCacheCanvas;
  }
  const dark = theme === 'dark';
  const pal = getVisualThemePalette(visualTheme, theme);
  const off = document.createElement('canvas');
  off.width = width;
  off.height = height;
  const ctx = off.getContext('2d');
  if (!ctx) return off;

  ctx.fillStyle = pal.paper;
  ctx.fillRect(0, 0, width, height);

  // Subtle architectural grid lines
  const step = 48;
  ctx.strokeStyle = pal.gridLine;
  ctx.lineWidth = 1;
  ctx.beginPath();
  for (let x = step; x < width; x += step) {
    ctx.moveTo(x + 0.5, 0);
    ctx.lineTo(x + 0.5, height);
  }
  for (let y = step; y < height; y += step) {
    ctx.moveTo(0, y + 0.5);
    ctx.lineTo(width, y + 0.5);
  }
  ctx.stroke();

  // Drafting intersection dots
  ctx.fillStyle = pal.gridDot;
  for (let x = step; x < width; x += step) {
    for (let y = step; y < height; y += step) {
      ctx.fillRect(x - 1, y - 1, 2.5, 2.5);
    }
  }

  // Arena outer margin tint & crisp border frame
  const b = getArenaBounds(width, height);
  ctx.strokeStyle = pal.arenaBorder;
  ctx.lineWidth = 2;
  drawRoundedRect(ctx, b.left, b.top, b.right - b.left, b.bottom - b.top, 14);
  ctx.stroke();

  drawThemedCornerDecor(ctx, b, visualTheme, dark);

  // Corner registration L-ticks
  const tick = 14;
  ctx.strokeStyle = pal.cornerTick;
  ctx.lineWidth = 2;
  ctx.beginPath();
  // TL
  ctx.moveTo(b.left, b.top + tick);
  ctx.lineTo(b.left, b.top);
  ctx.lineTo(b.left + tick, b.top);
  // TR
  ctx.moveTo(b.right - tick, b.top);
  ctx.lineTo(b.right, b.top);
  ctx.lineTo(b.right, b.top + tick);
  // BR
  ctx.moveTo(b.right, b.bottom - tick);
  ctx.lineTo(b.right, b.bottom);
  ctx.lineTo(b.right - tick, b.bottom);
  // BL
  ctx.moveTo(b.left + tick, b.bottom);
  ctx.lineTo(b.left, b.bottom);
  ctx.lineTo(b.left, b.bottom - tick);
  ctx.stroke();

  bgCacheCanvas = off;
  bgCacheW = width;
  bgCacheH = height;
  bgCacheTheme = theme;
  bgCacheVisual = visualTheme;
  return off;
}

function drawDraftingBackground(
  ctx: CanvasRenderingContext2D,
  state: GameState,
  theme: ThemeMode,
  visualTheme: VisualThemeId
): void {
  const cached = getDraftingBackground(
    Math.floor(state.width),
    Math.floor(state.height),
    theme,
    visualTheme
  );
  ctx.drawImage(cached, 0, 0);
}

function drawAmbientCubes(
  ctx: CanvasRenderingContext2D,
  state: GameState,
  theme: ThemeMode,
  visualTheme: VisualThemeId
): void {
  const dark = theme === 'dark';
  const pal = getVisualThemePalette(visualTheme, theme);
  const boost = state.phase === 'title' ? (dark ? 0.85 : 1) : (dark ? 0.36 : 0.45);
  for (const c of state.ambientCubes) {
    ctx.save();
    ctx.translate(c.x, c.y);
    ctx.rotate(c.angle);
    ctx.globalAlpha = c.alpha * boost;
    ctx.fillStyle = c.color;
    const h = c.size * 0.5;
    drawRoundedRect(ctx, -h, -h, c.size, c.size, 4);
    ctx.fill();
    ctx.strokeStyle = pal.entityBorder;
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.restore();
  }
  ctx.globalAlpha = 1;
}

function drawPickup(ctx: CanvasRenderingContext2D, pk: Pickup, visualTheme: VisualThemeId): void {
  const bob = Math.sin(pk.bobPhase) * 3.5;
  const blink = pk.life < 3.5 && Math.floor(pk.life * 6) % 2 === 0;
  if (blink) return;

  ctx.save();
  ctx.translate(pk.x, pk.y + bob);

  // Soft outer ring
  const pulse = 18 + Math.sin(pk.bobPhase * 1.4) * 3;
  ctx.beginPath();
  ctx.arc(0, 0, pulse, 0, Math.PI * 2);
  ctx.strokeStyle =
    visualTheme === 'halloween'
      ? 'rgba(168, 85, 247, 0.55)'
      : visualTheme === 'newyear'
        ? 'rgba(220, 38, 38, 0.45)'
        : 'rgba(16, 185, 129, 0.45)';
  ctx.lineWidth = 2;
  ctx.stroke();

  // Contact shadow
  ctx.fillStyle = 'rgba(24, 34, 48, 0.14)';
  drawRoundedRect(ctx, -12, -8 + 6, 24, 24, 6);
  ctx.fill();

  // Box
  ctx.fillStyle = visualTheme === 'newyear' ? '#FEF2F2' : PALETTE.white;
  drawRoundedRect(ctx, -12, -12, 24, 24, 6);
  ctx.fill();
  ctx.strokeStyle =
    visualTheme === 'halloween'
      ? '#6D28D9'
      : visualTheme === 'newyear'
        ? '#0C4A6E'
        : visualTheme === 'meme'
          ? '#2E2340'
          : PALETTE.ink;
  ctx.lineWidth = 2;
  ctx.stroke();

  if (visualTheme === 'newyear') {
    // Festive bow on top of medkit gift
    ctx.fillStyle = '#16A34A';
    ctx.beginPath();
    ctx.ellipse(-4, -13.5, 4.5, 2.5, -0.4, 0, Math.PI * 2);
    ctx.ellipse(4, -13.5, 4.5, 2.5, 0.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  // Cross
  ctx.fillStyle = visualTheme === 'halloween' ? '#10B981' : visualTheme === 'meme' ? '#16A34A' : PALETTE.medkitCross;
  ctx.fillRect(-3, -7.5, 6, 15);
  ctx.fillRect(-7.5, -3, 15, 6);

  ctx.restore();
}

function drawTrap(ctx: CanvasRenderingContext2D, tr: Trap): void {
  const spec = TRAP_SPECS[tr.kind];
  const arming = tr.armTimer > 0;
  const expiring = !arming && tr.life < 3.0 && Math.floor(tr.life * 6) % 2 === 0;
  if (expiring) return;

  ctx.save();
  ctx.translate(tr.x, tr.y);

  const pulse = arming ? 0.55 : 0.92 + Math.sin(tr.pulsePhase) * 0.08;
  ctx.globalAlpha = arming ? 0.55 : 1;

  // Rare trap gets an extra outer dotted ring like rare explosive buff
  if (tr.kind === 'doubleVision') {
    ctx.beginPath();
    ctx.arc(0, 0, (tr.radius + 5) * pulse, 0, Math.PI * 2);
    ctx.setLineDash([3, 5]);
    ctx.strokeStyle = '#67E8F9';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.setLineDash([]);
  }

  // Base hazard zone fill
  const r = tr.radius * pulse;
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.fillStyle = spec.fill;
  ctx.fill();

  // Dashed outer border ring
  ctx.setLineDash(arming ? [4, 6] : [7, 4]);
  ctx.strokeStyle = spec.color;
  ctx.lineWidth = arming ? 2 : 2.6;
  ctx.stroke();
  ctx.setLineDash([]);

  // Crisp inner geometric hazard tile
  const inner = tr.radius * 0.56;
  ctx.rotate(Math.PI / 4);
  ctx.fillStyle = PALETTE.white;
  drawRoundedRect(ctx, -inner, -inner, inner * 2, inner * 2, 5);
  ctx.fill();
  ctx.strokeStyle = spec.color;
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.rotate(-Math.PI / 4);

  // Distinct glyph per debuff type
  ctx.strokeStyle = spec.color;
  ctx.fillStyle = spec.color;
  ctx.lineWidth = 2.4;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  if (tr.kind === 'slowFire') {
    // Clock / slow-fire glyph
    ctx.beginPath();
    ctx.arc(0, 0, 7, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, -4.5);
    ctx.moveTo(0, 0);
    ctx.lineTo(3.8, 2);
    ctx.stroke();
  } else if (tr.kind === 'vulnerable') {
    // Warning exclamation glyph
    ctx.beginPath();
    ctx.moveTo(0, -7);
    ctx.lineTo(0, 1.5);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, 6, 1.8, 0, Math.PI * 2);
    ctx.fill();
  } else if (tr.kind === 'inverted') {
    // Opposing arrows glyph (inverted controls)
    ctx.beginPath();
    ctx.moveTo(-6, -3);
    ctx.lineTo(6, -3);
    ctx.lineTo(2.5, -6.5);
    ctx.moveTo(6, 3);
    ctx.lineTo(-6, 3);
    ctx.lineTo(-2.5, 6.5);
    ctx.stroke();
  } else if (tr.kind === 'darkness') {
    // Crescent moon / eclipse glyph (darkness debuff)
    ctx.beginPath();
    ctx.arc(0.5, 0, 6.5, 0.35 * Math.PI, 1.65 * Math.PI, false);
    ctx.arc(3.5, -1, 5.2, 1.48 * Math.PI, 0.52 * Math.PI, true);
    ctx.closePath();
    ctx.fill();
  } else if (tr.kind === 'burn') {
    // Crisp flame glyph (burn DoT debuff)
    ctx.beginPath();
    ctx.moveTo(0, -8);
    ctx.quadraticCurveTo(6.5, -1, 5.2, 4);
    ctx.quadraticCurveTo(3.5, 7.8, 0, 7.8);
    ctx.quadraticCurveTo(-3.5, 7.8, -5.2, 4);
    ctx.quadraticCurveTo(-6.5, -1, -2.2, -3.5);
    ctx.quadraticCurveTo(-2, -1, -0.8, 0);
    ctx.quadraticCurveTo(-1.2, -4.5, 0, -8);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#FACC15';
    ctx.beginPath();
    ctx.arc(0, 3.6, 2.5, 0, Math.PI * 2);
    ctx.fill();
  } else if (tr.kind === 'doubleVision') {
    // Two overlapping offset squares (phantom double-vision glyph)
    ctx.save();
    ctx.globalAlpha *= 0.45;
    ctx.fillStyle = spec.color;
    ctx.fillRect(0, -6.5, 8.5, 8.5);
    ctx.strokeRect(0, -6.5, 8.5, 8.5);
    ctx.restore();
    ctx.fillStyle = PALETTE.white;
    ctx.fillRect(-7, -1.5, 9, 9);
    ctx.strokeRect(-7, -1.5, 9, 9);
  } else if (tr.kind === 'jammed') {
    // Jammed magazine / crossed wrench-clip glyph
    ctx.fillRect(-4.5, -6.5, 9, 13);
    ctx.strokeStyle = PALETTE.white;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(-4, -3.5);
    ctx.lineTo(4, 3.5);
    ctx.moveTo(4, -3.5);
    ctx.lineTo(-4, 3.5);
    ctx.stroke();
  } else if (tr.kind === 'slippery') {
    // Slick wavy ice lines glyph
    ctx.lineWidth = 2.1;
    for (let row = -1; row <= 1; row++) {
      const y = row * 4.6;
      ctx.beginPath();
      ctx.moveTo(-6.5, y);
      ctx.quadraticCurveTo(-3.2, y - 2.6, 0, y);
      ctx.quadraticCurveTo(3.2, y + 2.6, 6.5, y);
      ctx.stroke();
    }
  } else {
    // Double down-chevron (slowness)
    ctx.beginPath();
    ctx.moveTo(-5, -4);
    ctx.lineTo(0, 1);
    ctx.lineTo(5, -4);
    ctx.moveTo(-5, 2);
    ctx.lineTo(0, 7);
    ctx.lineTo(5, 2);
    ctx.stroke();
  }

  ctx.restore();
}

function drawBuffPickup(ctx: CanvasRenderingContext2D, bp: BuffPickup): void {
  const spec = BUFF_SPECS[bp.kind];
  const expiring = bp.life < 3.0 && Math.floor(bp.life * 6) % 2 === 0;
  if (expiring) return;

  ctx.save();
  ctx.translate(bp.x, bp.y + Math.sin(bp.pulsePhase) * 2.5);

  const pulse = 0.94 + Math.sin(bp.pulsePhase * 1.2) * 0.08;
  // Glowing positive halo circle (rare explosiveShots adds an outer dashed gold ring)
  if (bp.kind === 'explosiveShots') {
    ctx.beginPath();
    ctx.arc(0, 0, (bp.radius + 5) * pulse, 0, Math.PI * 2);
    ctx.setLineDash([4, 4]);
    ctx.strokeStyle = '#FACC15';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.setLineDash([]);
  }
  ctx.beginPath();
  ctx.arc(0, 0, bp.radius * pulse, 0, Math.PI * 2);
  ctx.fillStyle = spec.fill;
  ctx.fill();
  ctx.strokeStyle = spec.color;
  ctx.lineWidth = 2.4;
  ctx.stroke();

  // Crisp inner white circle badge (distinct from square/diamond traps!)
  const innerR = bp.radius * 0.62;
  ctx.beginPath();
  ctx.arc(0, 0, innerR, 0, Math.PI * 2);
  ctx.fillStyle = PALETTE.white;
  ctx.fill();
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.fillStyle = spec.color;
  ctx.strokeStyle = spec.color;
  ctx.lineWidth = 2.4;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  if (bp.kind === 'bonusDamage') {
    // Bold upward power chevron + stem
    ctx.beginPath();
    ctx.moveTo(-5, 2);
    ctx.lineTo(0, -4);
    ctx.lineTo(5, 2);
    ctx.moveTo(0, -4);
    ctx.lineTo(0, 6);
    ctx.stroke();
  } else if (bp.kind === 'slowEnemies') {
    // Crisp snowflake / deceleration star
    for (let k = 0; k < 3; k++) {
      const a = (k * Math.PI) / 3;
      ctx.beginPath();
      ctx.moveTo(-Math.cos(a) * 6.5, -Math.sin(a) * 6.5);
      ctx.lineTo(Math.cos(a) * 6.5, Math.sin(a) * 6.5);
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.arc(0, 0, 2.2, 0, Math.PI * 2);
    ctx.fill();
  } else if (bp.kind === 'damageShield') {
    // Protective shield polygon
    ctx.beginPath();
    ctx.moveTo(0, -7);
    ctx.lineTo(6, -4);
    ctx.lineTo(5.2, 2.2);
    ctx.lineTo(0, 7);
    ctx.lineTo(-5.2, 2.2);
    ctx.lineTo(-6, -4);
    ctx.closePath();
    ctx.fillStyle = spec.fill;
    ctx.fill();
    ctx.stroke();
  } else if (bp.kind === 'rapidFire') {
    // Lightning bolt glyph for rapid fire
    ctx.beginPath();
    ctx.moveTo(1.5, -7);
    ctx.lineTo(-4.5, 1);
    ctx.lineTo(0.2, 1);
    ctx.lineTo(-1.5, 7);
    ctx.lineTo(4.5, -1);
    ctx.lineTo(-0.2, -1);
    ctx.closePath();
    ctx.fill();
  } else if (bp.kind === 'explosiveShots') {
    // Bold 8-point starburst explosion glyph
    ctx.beginPath();
    for (let k = 0; k < 16; k++) {
      const a = (k * Math.PI) / 8;
      const rad = k % 2 === 0 ? 7.5 : 3.2;
      const px = Math.cos(a) * rad;
      const py = Math.sin(a) * rad;
      if (k === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#FACC15';
    ctx.beginPath();
    ctx.arc(0, 0, 2.2, 0, Math.PI * 2);
    ctx.fill();
  } else if (bp.kind === 'fireShots') {
    // Flame glyph for fire bullets buff
    ctx.beginPath();
    ctx.moveTo(0, -7.8);
    ctx.quadraticCurveTo(6, -1.2, 4.8, 3.6);
    ctx.quadraticCurveTo(3.2, 7.2, 0, 7.2);
    ctx.quadraticCurveTo(-3.2, 7.2, -4.8, 3.6);
    ctx.quadraticCurveTo(-6, -1.2, -2, -3.4);
    ctx.quadraticCurveTo(-1.6, -1, -0.6, 0);
    ctx.quadraticCurveTo(-1, -4.2, 0, -7.8);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#FACC15';
    ctx.beginPath();
    ctx.arc(0, 3.2, 2.3, 0, Math.PI * 2);
    ctx.fill();
  } else if (bp.kind === 'lightning') {
    // Electric spark ring + bold jagged bolt
    ctx.strokeStyle = '#38BDF8';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, 8.5, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = '#FACC15';
    ctx.strokeStyle = '#854D0E';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(1.8, -7.2);
    ctx.lineTo(-4.8, 0.8);
    ctx.lineTo(-0.2, 0.8);
    ctx.lineTo(-1.8, 7.2);
    ctx.lineTo(4.8, -0.8);
    ctx.lineTo(0.2, -0.8);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (bp.kind === 'tank') {
    // Heavy armored tank silhouette glyph
    ctx.fillRect(-7.5, 0.8, 15, 5.2);
    ctx.fillRect(-4.2, -3.2, 8.4, 4.2);
    ctx.fillRect(2, -1.8, 6.2, 2.2);
    ctx.strokeStyle = PALETTE.ink;
    ctx.lineWidth = 1.2;
    ctx.strokeRect(-7.5, 0.8, 15, 5.2);
    ctx.fillStyle = '#D9F99D';
    ctx.beginPath();
    ctx.arc(-4.5, 3.4, 1.3, 0, Math.PI * 2);
    ctx.arc(0, 3.4, 1.3, 0, Math.PI * 2);
    ctx.arc(4.5, 3.4, 1.3, 0, Math.PI * 2);
    ctx.fill();
  } else if (bp.kind === 'vampirism') {
    // Heart / life-steal glyph
    ctx.beginPath();
    ctx.moveTo(0, 6.8);
    ctx.bezierCurveTo(-8.5, 1.4, -7.5, -6.5, -2.5, -6.2);
    ctx.bezierCurveTo(-0.6, -6.1, 0, -4.4, 0, -4.4);
    ctx.bezierCurveTo(0, -4.4, 0.6, -6.1, 2.5, -6.2);
    ctx.bezierCurveTo(7.5, -6.5, 8.5, 1.4, 0, 6.8);
    ctx.closePath();
    ctx.fill();
  } else {
    // Giant bullet orb glyph (big filled dot with crisp ring)
    ctx.beginPath();
    ctx.arc(0, 0, 6.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = PALETTE.ink;
    ctx.lineWidth = 1.6;
    ctx.stroke();
  }

  ctx.restore();
}

function drawEnemyTelegraph(ctx: CanvasRenderingContext2D, e: CubeEnemy): void {
  if (e.state !== 'windup' || e.dying) return;
  ctx.save();
  const len = e.kind === 'dasher' ? 190 : e.kind === 'turret' ? 390 : 340;
  ctx.strokeStyle =
    e.kind === 'dasher' ? PALETTE.dasher : e.kind === 'turret' ? PALETTE.turret : PALETTE.ranged;
  ctx.globalAlpha = 0.7;
  ctx.lineWidth = e.kind === 'turret' ? 2.4 : 2;
  ctx.setLineDash([7, 6]);
  ctx.beginPath();
  ctx.moveTo(e.x, e.y);
  ctx.lineTo(e.x + Math.cos(e.targetAngle) * len, e.y + Math.sin(e.targetAngle) * len);
  ctx.stroke();
  ctx.setLineDash([]);

  // Shrinking telegraph ring
  const maxT = e.kind === 'dasher' ? 0.55 : e.kind === 'turret' ? 0.65 : 0.6;
  const progress = Math.max(0, e.stateTimer / maxT);
  ctx.beginPath();
  ctx.arc(e.x, e.y, e.size * 0.65 + progress * 16, 0, Math.PI * 2);
  ctx.lineWidth = 2.5;
  ctx.stroke();
  ctx.restore();
}

function drawEnemy(
  ctx: CanvasRenderingContext2D,
  e: CubeEnemy,
  playerX: number,
  playerY: number,
  theme: ThemeMode,
  visualTheme: VisualThemeId,
  phantomFade?: number,
  elapsedTime = 0
): void {
  const isPhantom = phantomFade !== undefined;
  const spec = ENEMY_SPECS[e.kind];
  const half = e.size * 0.5;
  const radius = e.kind === 'juggernaut' ? 8 : e.kind === 'heavy' ? 6 : 5;

  if (!isPhantom) {
    drawEnemyTelegraph(ctx, e);
  }

  // Subtle dashed blast radius preview when bomb cube closes in on player
  if (!isPhantom && e.kind === 'bomb' && !e.dying) {
    const distToPlayer = Math.hypot(playerX - e.x, playerY - e.y);
    if (distToPlayer < BOMB_BLAST_RADIUS * 1.15) {
      const urgency = Math.max(0.2, 1 - distToPlayer / (BOMB_BLAST_RADIUS * 1.15));
      ctx.save();
      ctx.beginPath();
      ctx.arc(e.x, e.y, BOMB_BLAST_RADIUS, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(249, 115, 22, ${0.06 + urgency * 0.08})`;
      ctx.fill();
      ctx.setLineDash([7, 7]);
      ctx.strokeStyle = `rgba(249, 115, 22, ${0.35 + urgency * 0.4})`;
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();
    }
  }

  const phantomOff = isPhantom ? computePhantomOffset(e, elapsedTime) : null;
  ctx.save();
  if (isPhantom) {
    ctx.globalAlpha = 0.6 * (phantomFade ?? 1);
    ctx.translate(e.x + phantomOff!.x, e.y + phantomOff!.y);
  } else {
    ctx.translate(e.x, e.y);
  }

  // Ground drop shadow
  ctx.save();
  ctx.translate(0, 5);
  ctx.rotate(e.angle + (phantomOff?.angleOffset ?? 0));
  ctx.scale(e.scale, e.scale);
  ctx.fillStyle = 'rgba(24, 34, 48, 0.16)';
  drawRoundedRect(ctx, -half, -half, e.size, e.size, radius);
  ctx.fill();
  ctx.restore();

  ctx.rotate(e.angle + (phantomOff?.angleOffset ?? 0));
  ctx.scale(e.scale, e.scale);

  // Main body
  const baseBodyColor =
    e.kind === 'bomb'
      ? PALETTE.bombBody
      : e.kind === 'juggernaut'
        ? PALETTE.juggernautBody
        : e.kind === 'turret'
          ? PALETTE.turretBody
          : spec.color;
  ctx.fillStyle =
    !isPhantom && e.hitFlashTimer > 0
      ? PALETTE.hitFlash
      : getThemedEnemyColor(visualTheme, e.kind, baseBodyColor);
  drawRoundedRect(ctx, -half, -half, e.size, e.size, radius);
  ctx.fill();

  // Inner top highlight bevel
  if (e.hitFlashTimer <= 0) {
    ctx.fillStyle =
      e.kind === 'juggernaut' || e.kind === 'turret'
        ? 'rgba(255, 255, 255, 0.14)'
        : 'rgba(255, 255, 255, 0.22)';
    drawRoundedRect(ctx, -half + 3, -half + 3, e.size - 6, e.size * 0.34, 3);
    ctx.fill();
  }

  // Distinct silhouette details per cube archetype
  const defaultEnemyStroke =
    e.kind === 'bomb'
      ? PALETTE.bomb
      : e.kind === 'juggernaut'
        ? PALETTE.juggernaut
        : e.kind === 'turret'
          ? PALETTE.turret
          : PALETTE.ink;
  ctx.strokeStyle = getThemedEnemyOutline(visualTheme, e.kind, defaultEnemyStroke, theme);
  ctx.lineWidth = e.kind === 'juggernaut' ? 3.8 : e.kind === 'bomb' || e.kind === 'turret' ? 3 : 2.4;
  drawRoundedRect(ctx, -half, -half, e.size, e.size, radius);
  ctx.stroke();

  if (e.hitFlashTimer <= 0) {
    if (drawThemedEnemyFace(ctx, visualTheme, e, half)) {
      // Custom themed face/costume rendered
    } else if (e.kind === 'juggernaut') {
      // Thick armored steel frame, corner rivets, inner crimson core & armored visor slit
      ctx.strokeStyle = '#94A3B8';
      ctx.lineWidth = 2.6;
      drawRoundedRect(ctx, -half + 8, -half + 8, e.size - 16, e.size - 16, 4);
      ctx.stroke();
      ctx.fillStyle = '#0F172A';
      drawRoundedRect(ctx, -half + 13, -half + 13, e.size - 26, e.size - 26, 3);
      ctx.fill();
      // Glowing crimson armored core
      ctx.fillStyle = PALETTE.juggernaut;
      ctx.fillRect(-5, -11, 10, 22);
      ctx.fillRect(-11, -5, 22, 10);
      ctx.fillStyle = '#FDA4AF';
      ctx.fillRect(-3, -3, 6, 6);
      // Four steel corner rivets
      ctx.fillStyle = '#CBD5E1';
      const rOff = half - 6;
      ctx.fillRect(-rOff - 2, -rOff - 2, 4, 4);
      ctx.fillRect(rOff - 2, -rOff - 2, 4, 4);
      ctx.fillRect(-rOff - 2, rOff - 2, 4, 4);
      ctx.fillRect(rOff - 2, rOff - 2, 4, 4);
    } else if (e.kind === 'heavy') {
      // Reinforced cross bars
      ctx.strokeStyle = 'rgba(24, 34, 48, 0.45)';
      ctx.lineWidth = 2.5;
      ctx.strokeRect(-half + 7, -half + 7, e.size - 14, e.size - 14);
      ctx.fillStyle = PALETTE.ink;
      ctx.fillRect(-3.5, -3.5, 7, 7);
    } else if (e.kind === 'dasher') {
      // Forward chevron
      ctx.strokeStyle = PALETTE.white;
      ctx.lineWidth = 2.6;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(-4, -5);
      ctx.lineTo(5, 0);
      ctx.lineTo(-4, 5);
      ctx.stroke();
    } else if (e.kind === 'ranged') {
      // Turret eye ring + small muzzle
      ctx.fillStyle = PALETTE.white;
      ctx.beginPath();
      ctx.arc(0, 0, 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = PALETTE.ink;
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.fillStyle = PALETTE.ink;
      ctx.fillRect(half - 3, -3.5, 7, 7);
    } else if (e.kind === 'turret') {
      // Planted single heavy cannon magenta turret cube
      const planted = e.state === 'windup' || e.state === 'recover';
      ctx.fillStyle = PALETTE.turret;
      ctx.fillRect(half - 4, -5.5, 13, 11);
      ctx.strokeStyle = PALETTE.ink;
      ctx.lineWidth = 1.8;
      ctx.strokeRect(half - 4, -5.5, 13, 11);
      ctx.fillStyle = planted ? '#FDF2F8' : '#F472B6';
      ctx.fillRect(half + 4, -3, 3, 6);
      // Inner armored plate & glowing targeting core
      ctx.strokeStyle = planted ? '#FBCFE8' : PALETTE.turret;
      ctx.lineWidth = 2;
      ctx.strokeRect(-half + 6, -half + 6, e.size - 12, e.size - 12);
      ctx.fillStyle = planted ? '#FDF2F8' : '#F472B6';
      ctx.beginPath();
      ctx.arc(0, 0, planted ? 6.5 : 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = PALETTE.ink;
      ctx.beginPath();
      ctx.arc(1, 0, 2.4, 0, Math.PI * 2);
      ctx.fill();
    } else if (e.kind === 'bomb') {
      // Glowing pulsing bomb core + top fuse spark
      const pulse = 0.55 + Math.sin(performance.now() * 0.015 + e.id) * 0.45;
      ctx.fillStyle = '#EF4444';
      ctx.beginPath();
      ctx.arc(0, 0, 7.5 + pulse * 2.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = PALETTE.bulletCore;
      ctx.beginPath();
      ctx.arc(0, 0, 4.2, 0, Math.PI * 2);
      ctx.fill();
      // Fuse stub & spark
      ctx.strokeStyle = '#E5E7EB';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(0, -half);
      ctx.lineTo(4, -half - 6);
      ctx.stroke();
      ctx.fillStyle = pulse > 0.5 ? PALETTE.bulletCore : PALETTE.bomb;
      ctx.beginPath();
      ctx.arc(4.5, -half - 7, 2.8 + pulse * 1.4, 0, Math.PI * 2);
      ctx.fill();
    } else if (e.kind === 'matryoshka') {
      // Nested bright lime doll square inside outer green matryoshka cube
      const innerSize = e.size * 0.56;
      const ih = innerSize * 0.5;
      ctx.fillStyle = PALETTE.matryoshkaMini;
      drawRoundedRect(ctx, -ih, -ih, innerSize, innerSize, 4);
      ctx.fill();
      ctx.strokeStyle = PALETTE.ink;
      ctx.lineWidth = 2;
      drawRoundedRect(ctx, -ih, -ih, innerSize, innerSize, 4);
      ctx.stroke();
      ctx.fillStyle = PALETTE.ink;
      ctx.fillRect(-5, -3.5, 3.2, 3.2);
      ctx.fillRect(1.8, -3.5, 3.2, 3.2);
    } else if (e.kind === 'matryoshkaMini') {
      // Compact agile mini matryoshka eyes
      ctx.fillStyle = PALETTE.ink;
      ctx.fillRect(-4.2, -3, 2.8, 2.8);
      ctx.fillRect(1.4, -3, 2.8, 2.8);
    } else {
      // Chaser cute determined eyes tracking loosely
      ctx.fillStyle = PALETTE.ink;
      ctx.fillRect(-6, -4, 4, 4);
      ctx.fillRect(2, -4, 4, 4);
    }
  }

  ctx.restore();

  if (isPhantom) {
    void playerX;
    void playerY;
    return;
  }

  // Burning flame outline around enemy afflicted with fireShots DoT
  if (!e.dying && e.burnTimer > 0) {
    const fl = 0.5 + Math.sin(performance.now() * 0.02 + e.id) * 0.5;
    ctx.save();
    ctx.translate(e.x, e.y);
    ctx.rotate(e.angle);
    ctx.strokeStyle = fl > 0.5 ? '#F97316' : '#EF4444';
    ctx.lineWidth = 2.6;
    ctx.setLineDash([5, 4]);
    drawRoundedRect(ctx, -half - 4, -half - 4, e.size + 8, e.size + 8, radius + 3);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();
  }

  // Subtle damage indicator bar (always shown on juggernaut so its massive durability reads instantly)
  if (!e.dying && (e.kind === 'juggernaut' || (e.hp < e.maxHp && e.maxHp >= 2))) {
    const bw = e.kind === 'juggernaut' ? e.size + 6 : e.size;
    const bh = e.kind === 'juggernaut' ? 6 : 4;
    const bx = e.x - bw / 2;
    const by = e.y - e.size * 0.5 - (e.kind === 'juggernaut' ? 14 : 11);
    ctx.fillStyle = e.kind === 'juggernaut' ? 'rgba(15, 23, 42, 0.72)' : 'rgba(24, 34, 48, 0.2)';
    ctx.fillRect(bx, by, bw, bh);
    ctx.fillStyle = getThemedEnemyColor(visualTheme, e.kind, spec.color);
    ctx.fillRect(bx, by, bw * Math.max(0, e.hp / e.maxHp), bh);
    ctx.strokeStyle = getThemedEnemyOutline(
      visualTheme,
      e.kind,
      e.kind === 'juggernaut' ? '#94A3B8' : PALETTE.ink,
      theme
    );
    ctx.lineWidth = e.kind === 'juggernaut' ? 1.4 : 1;
    ctx.strokeRect(bx, by, bw, bh);
  }

  // Subtle look direction shadow hint (unused vars lint guard)
  void playerX;
  void playerY;
}

function drawPlayer(
  ctx: CanvasRenderingContext2D,
  state: GameState,
  theme: ThemeMode,
  visualTheme: VisualThemeId,
  playerStyle: PlayerStyle
): void {
  const dark = theme === 'dark';
  const p = state.player;
  const blink = p.invulnTimer > 0 && Math.floor(p.invulnTimer * 18) % 2 === 0;

  // Dash afterimages
  for (const img of state.afterimages) {
    if (!img.active) continue;
    const t = img.life / img.maxLife;
    ctx.save();
    ctx.globalAlpha = t * 0.34;
    ctx.fillStyle = playerStyle.color;
    ctx.beginPath();
    ctx.arc(img.x, img.y, img.radius * (0.7 + 0.3 * t), 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  ctx.save();
  ctx.translate(p.x, p.y);

  // Subtle solid buff aura ring when affected by a positive buff
  if (state.buffs.length > 0) {
    const primaryBuff = BUFF_SPECS[state.buffs[0].kind];
    ctx.beginPath();
    ctx.arc(0, 0, p.radius + (state.debuffs.length > 0 ? 11.5 : 7), 0, Math.PI * 2);
    ctx.strokeStyle = primaryBuff.color;
    ctx.globalAlpha = 0.72;
    ctx.lineWidth = 2.5;
    ctx.stroke();
    ctx.globalAlpha = 1;
  }

  // Subtle debuff warning ring around player when affected by a trap
  if (state.debuffs.length > 0) {
    const primary = TRAP_SPECS[state.debuffs[0].kind];
    ctx.beginPath();
    ctx.arc(0, 0, p.radius + 7, 0, Math.PI * 2);
    ctx.setLineDash([5, 4]);
    ctx.strokeStyle = primary.color;
    ctx.lineWidth = 2.5;
    ctx.stroke();
    ctx.setLineDash([]);
  }

  // Diegetic reload progress arc around the player circle
  if (p.reloading) {
    const progress = 1 - p.reloadTimer / p.reloadDuration;
    const ringR = p.radius + 11;
    ctx.beginPath();
    ctx.arc(0, 0, ringR, 0, Math.PI * 2);
    ctx.strokeStyle = dark ? 'rgba(148, 163, 184, 0.25)' : 'rgba(24, 34, 48, 0.16)';
    ctx.lineWidth = 4;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(0, 0, ringR, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * progress);
    ctx.strokeStyle = playerStyle.color;
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    ctx.stroke();
  }

  if (blink) {
    ctx.globalAlpha = 0.55;
  }

  // Contact shadow
  ctx.fillStyle = dark ? 'rgba(2, 6, 23, 0.45)' : 'rgba(24, 34, 48, 0.18)';
  ctx.beginPath();
  ctx.ellipse(0, 6, p.radius * 0.96, p.radius * 0.88, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.rotate(p.aimAngle);
  ctx.scale(p.scaleX, p.scaleY);

  // Weapon barrel silhouette matches equipped weapon + grows slightly with damage upgrades
  const tipX = drawWeaponBarrel(ctx, state.weaponId, p.radius, p.recoilOffset, {
    dark,
    ink: PALETTE.ink,
    inkSoft: PALETTE.inkSoft,
    damageUpgrades: p.upgrades.damage,
    hasPierce: p.pierce > 0,
    extraSideBarrels: p.multishot >= 2 && p.upgrades.multishot > 0,
  });

  // Muzzle flash star/polygon
  if (p.muzzleFlashTimer > 0) {
    ctx.save();
    ctx.translate(tipX + 3, 0);
    ctx.fillStyle = PALETTE.bulletCore;
    ctx.beginPath();
    ctx.moveTo(12, 0);
    ctx.lineTo(2, -7);
    ctx.lineTo(5, -2);
    ctx.lineTo(-2, 0);
    ctx.lineTo(5, 2);
    ctx.lineTo(2, 7);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = PALETTE.ink;
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.restore();
  }

  // Main player circle body
  ctx.beginPath();
  ctx.arc(0, 0, p.radius, 0, Math.PI * 2);
  ctx.fillStyle = p.hitFlashTimer > 0 ? PALETTE.white : playerStyle.color;
  ctx.fill();

  // Tactile inner highlight crescent
  if (p.hitFlashTimer <= 0) {
    ctx.beginPath();
    ctx.arc(-4, -5, p.radius * 0.56, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.25)';
    ctx.fill();
  }

  // Crisp outer theme-aware outline
  const playerPal = getVisualThemePalette(visualTheme, theme);
  ctx.beginPath();
  ctx.arc(0, 0, p.radius, 0, Math.PI * 2);
  ctx.strokeStyle = playerPal.entityBorder;
  ctx.lineWidth = 2.8;
  ctx.stroke();

  // Hats draw before eyes so aiming upward never covers the eyes; sunglasses draw after eyes
  drawPlayerThemeHat(ctx, visualTheme, p.radius, p.aimAngle, p.hitFlashTimer > 0);
  if (p.hitFlashTimer <= 0) {
    drawPlayerEyes(ctx, playerStyle.eyeStyle, p.radius / 19);
  }
  drawPlayerThemeAccessory(ctx, visualTheme, p.radius, p.aimAngle, p.hitFlashTimer > 0);

  ctx.restore();
}

function drawBullets(ctx: CanvasRenderingContext2D, state: GameState): void {
  for (const b of state.bullets) {
    if (!b.active) continue;
    ctx.save();
    if (!b.fromEnemy && b.maxDist !== undefined && b.maxDist > 0) {
      const remRatio = Math.max(0, 1 - (b.traveled ?? 0) / b.maxDist);
      if (remRatio < 0.18) {
        ctx.globalAlpha = 0.22 + (remRatio / 0.18) * 0.78;
      }
    }
    ctx.translate(b.x, b.y);
    if (b.fromEnemy) {
      const ang = Math.atan2(b.vy, b.vx);
      ctx.rotate(ang);
      const isHeavyBolt = b.radius >= 8.5;
      ctx.fillStyle = isHeavyBolt ? PALETTE.turret : PALETTE.enemyBullet;
      ctx.fillRect(-b.radius, -b.radius, b.radius * 2, b.radius * 2);
      ctx.strokeStyle = PALETTE.ink;
      ctx.lineWidth = isHeavyBolt ? 2.2 : 1.8;
      ctx.strokeRect(-b.radius, -b.radius, b.radius * 2, b.radius * 2);
      if (isHeavyBolt) {
        ctx.fillStyle = '#FDF2F8';
        ctx.fillRect(-b.radius * 0.4, -b.radius * 0.4, b.radius * 0.8, b.radius * 0.8);
      }
    } else {
      const ang = Math.atan2(b.vy, b.vx);
      ctx.rotate(ang);
      const isGiant = Boolean(b.giant);
      const isExplosive = Boolean(b.explosive);
      const isFlame = Boolean(b.flame);
      const isFire = Boolean(b.fire);
      const isPiercing = b.pierceLeft > 0;
      const isHeavy = b.damage >= 3;
      if (isFlame) {
        const progress = b.maxDist ? Math.min(1, (b.traveled ?? 0) / b.maxDist) : 0;
        const puffR = b.radius * (0.85 + progress * 0.95);
        ctx.globalAlpha = (1 - progress * 0.68) * (ctx.globalAlpha || 1);
        ctx.fillStyle = progress < 0.35 ? '#FACC15' : progress < 0.72 ? '#F97316' : '#EF4444';
        ctx.beginPath();
        ctx.arc(0, 0, puffR, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = 'rgba(255, 247, 205, 0.55)';
        ctx.beginPath();
        ctx.arc(-puffR * 0.15, -puffR * 0.15, puffR * 0.45, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
        continue;
      }
      // Bullet tracer tail
      ctx.strokeStyle = isFire
        ? 'rgba(239, 68, 68, 0.58)'
        : isExplosive
          ? 'rgba(234, 88, 12, 0.52)'
          : isGiant
            ? 'rgba(5, 150, 105, 0.48)'
            : isPiercing
              ? 'rgba(124, 58, 237, 0.4)'
              : isHeavy
                ? 'rgba(225, 77, 67, 0.35)'
                : 'rgba(37, 99, 235, 0.32)';
      ctx.lineWidth = isGiant ? Math.max(8, b.radius * 0.9) : isFire || isExplosive ? 5.5 : isHeavy ? 4.5 : 3.5;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(isGiant ? -26 : -16, 0);
      ctx.lineTo(-2, 0);
      ctx.stroke();

      ctx.fillStyle = isFire
        ? '#EF4444'
        : isExplosive
          ? '#EA580C'
          : isGiant
            ? '#10B981'
            : isPiercing
              ? '#A78BFA'
              : isHeavy
                ? '#FB923C'
                : PALETTE.bulletCore;
      ctx.beginPath();
      ctx.arc(0, 0, b.radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = isFire ? '#7F1D1D' : isExplosive ? '#7C2D12' : PALETTE.ink;
      ctx.lineWidth = isGiant ? 2.8 : 2;
      ctx.stroke();

      if (isFire || isExplosive) {
        ctx.fillStyle = '#FACC15';
        ctx.beginPath();
        ctx.arc(0, 0, b.radius * 0.46, 0, Math.PI * 2);
        ctx.fill();
      } else if (isGiant) {
        ctx.fillStyle = 'rgba(255,255,255,0.45)';
        ctx.beginPath();
        ctx.arc(-b.radius * 0.25, -b.radius * 0.25, b.radius * 0.35, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();
  }
}

function drawParticles(ctx: CanvasRenderingContext2D, state: GameState): void {
  for (const p of state.particles) {
    if (!p.active) continue;
    const t = Math.max(0, p.life / p.maxLife);
    ctx.save();
    ctx.globalAlpha = t;
    ctx.translate(p.x, p.y);
    ctx.rotate(p.angle);

    if (p.kind === 'ring') {
      ctx.beginPath();
      ctx.arc(0, 0, p.size, 0, Math.PI * 2);
      ctx.strokeStyle = p.color;
      ctx.lineWidth = 3 * t;
      ctx.stroke();
    } else if (p.kind === 'circle') {
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(0, 0, p.size * (0.4 + 0.6 * t), 0, Math.PI * 2);
      ctx.fill();
    } else if (p.kind === 'shell') {
      ctx.fillStyle = p.color;
      ctx.fillRect(-p.size * 0.7, -p.size * 0.35, p.size * 1.4, p.size * 0.7);
      ctx.strokeStyle = PALETTE.ink;
      ctx.lineWidth = 1;
      ctx.strokeRect(-p.size * 0.7, -p.size * 0.35, p.size * 1.4, p.size * 0.7);
    } else {
      const s = p.size * (0.45 + 0.55 * t);
      ctx.fillStyle = p.color;
      ctx.fillRect(-s * 0.5, -s * 0.5, s, s);
      if (p.kind === 'square' && s > 4) {
        ctx.strokeStyle = PALETTE.ink;
        ctx.lineWidth = 1.2;
        ctx.strokeRect(-s * 0.5, -s * 0.5, s, s);
      }
    }

    ctx.restore();
  }
  ctx.globalAlpha = 1;
}

function drawFloatingTexts(
  ctx: CanvasRenderingContext2D,
  state: GameState,
  theme: ThemeMode
): void {
  const dark = theme === 'dark';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  for (let i = 0; i < state.texts.length; i++) {
    const t = state.texts[i];
    if (!t.active) continue;
    const alpha = Math.min(1, (t.life / t.maxLife) * 1.8);
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(t.x, t.y);
    ctx.scale(t.scale, t.scale);
    ctx.font = '700 15px "JetBrains Mono", monospace';
    ctx.lineWidth = 4;
    ctx.strokeStyle = dark ? '#0F172A' : PALETTE.paper;
    ctx.strokeText(t.text, 0, 0);
    ctx.fillStyle = dark && t.color === PALETTE.ink ? '#F1F5F9' : t.color;
    ctx.fillText(t.text, 0, 0);
    ctx.restore();
  }
}

function drawCrosshair(
  ctx: CanvasRenderingContext2D,
  state: GameState,
  input: InputState,
  theme: ThemeMode
): void {
  if (state.phase !== 'playing') return;
  const { aimWorldX: x, aimWorldY: y } = input;
  if (x <= 0 && y <= 0) return;

  const dark = theme === 'dark' || state.debuffs.some((d) => d.kind === 'darkness' && d.timer > 0);
  const p = state.player;
  const gap = 7 + p.recoilOffset * 0.9;
  ctx.save();
  ctx.translate(x, y);

  if (p.reloading) {
    const progress = 1 - p.reloadTimer / p.reloadDuration;
    ctx.beginPath();
    ctx.arc(0, 0, 14, 0, Math.PI * 2);
    ctx.strokeStyle = dark ? 'rgba(148, 163, 184, 0.28)' : 'rgba(24, 34, 48, 0.2)';
    ctx.lineWidth = 2.5;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(0, 0, 14, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * progress);
    ctx.strokeStyle = dark ? '#60A5FA' : PALETTE.player;
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    ctx.stroke();
  } else {
    ctx.strokeStyle = dark ? '#F1F5F9' : PALETTE.ink;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-gap - 6, 0);
    ctx.lineTo(-gap, 0);
    ctx.moveTo(gap, 0);
    ctx.lineTo(gap + 6, 0);
    ctx.moveTo(0, -gap - 6);
    ctx.lineTo(0, -gap);
    ctx.moveTo(0, gap);
    ctx.lineTo(0, gap + 6);
    ctx.stroke();

    ctx.fillStyle = p.ammo <= 3 ? PALETTE.chaser : dark ? '#60A5FA' : PALETTE.player;
    ctx.beginPath();
    ctx.arc(0, 0, 2.2, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}

function drawHouse(
  ctx: CanvasRenderingContext2D,
  house: HouseState,
  theme: ThemeMode,
  visualTheme: VisualThemeId,
  elapsedTime: number
): void {
  const dark = theme === 'dark';
  const hw = house.width * 0.5;
  const hh = house.height * 0.5;
  const ratio = house.maxHp > 0 ? Math.max(0, house.hp / house.maxHp) : 0;
  const innerColor = ratio > 0.6 ? PALETTE.player : ratio > 0.3 ? '#F59E0B' : '#EF4444';
  const flashing = house.hitFlashTimer > 0;

  ctx.save();
  ctx.translate(house.x, house.y);

  // Subtle floor zone halo
  ctx.beginPath();
  ctx.ellipse(0, 5, hw + 7, hh + 5, 0, 0, Math.PI * 2);
  ctx.fillStyle = dark ? 'rgba(2, 6, 23, 0.42)' : 'rgba(24, 34, 48, 0.14)';
  ctx.fill();

  // Outer rectangle body
  const housePal = getVisualThemePalette(visualTheme, theme);
  ctx.fillStyle = flashing ? PALETTE.white : dark ? '#1E293B' : PALETTE.white;
  drawRoundedRect(ctx, -hw, -hh, house.width, house.height, 8);
  ctx.fill();
  ctx.strokeStyle = flashing ? innerColor : visualTheme !== 'classic' ? housePal.entityBorder : dark ? '#CBD5E1' : PALETTE.ink;
  ctx.lineWidth = 3;
  drawRoundedRect(ctx, -hw, -hh, house.width, house.height, 8);
  ctx.stroke();

  // Inner circle emblem (prompt: "прямоугольник с кружком внутри")
  const circleR = Math.min(house.width, house.height) * 0.32;
  ctx.beginPath();
  ctx.arc(0, 0, circleR, 0, Math.PI * 2);
  ctx.fillStyle = flashing ? PALETTE.white : innerColor;
  ctx.fill();
  ctx.strokeStyle = dark ? '#0F172A' : PALETTE.ink;
  ctx.lineWidth = 2.4;
  ctx.stroke();

  // Tactile specular dot on the inner circle
  if (!flashing) {
    ctx.beginPath();
    ctx.arc(-circleR * 0.28, -circleR * 0.28, circleR * 0.28, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.32)';
    ctx.fill();
  }

  // House defense turret mounted inside the circle
  if (house.hasTurret) {
    const turretAngle = house.turretAngle ?? -Math.PI / 2;
    const turretRecoil = house.turretRecoil ?? 0;
    const barrelLen = circleR + 9 - turretRecoil;
    ctx.save();
    ctx.rotate(turretAngle);
    if (house.turretMuzzleTimer > 0) {
      ctx.beginPath();
      ctx.arc(barrelLen + 4, 0, 6.2, 0, Math.PI * 2);
      ctx.fillStyle = '#FACC15';
      ctx.fill();
    }
    ctx.fillStyle = flashing ? PALETTE.white : dark ? '#E2E8F0' : PALETTE.ink;
    drawRoundedRect(ctx, -2, -4.4, barrelLen + 2, 8.8, 3);
    ctx.fill();
    ctx.strokeStyle = dark ? '#0F172A' : PALETTE.ink;
    ctx.lineWidth = 1.8;
    drawRoundedRect(ctx, -2, -4.4, barrelLen + 2, 8.8, 3);
    ctx.stroke();
    ctx.restore();

    // Turret pivot cap centered in the circle
    ctx.beginPath();
    ctx.arc(0, 0, 5.2, 0, Math.PI * 2);
    ctx.fillStyle = flashing ? PALETTE.white : dark ? '#0F172A' : PALETTE.white;
    ctx.fill();
    ctx.strokeStyle = dark ? '#E2E8F0' : PALETTE.ink;
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, 0, 2.2, 0, Math.PI * 2);
    ctx.fillStyle = innerColor;
    ctx.fill();
  }

  // Damage cracks when below 50% HP
  if (ratio < 0.5 && !flashing) {
    ctx.strokeStyle = dark ? 'rgba(241, 245, 249, 0.72)' : 'rgba(24, 34, 48, 0.65)';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(-hw + 5, -hh + 6);
    ctx.lineTo(-hw + 14, -hh + 13);
    ctx.lineTo(-hw + 11, -hh + 21);
    if (ratio < 0.3) {
      ctx.moveTo(hw - 6, hh - 6);
      ctx.lineTo(hw - 15, hh - 14);
      ctx.lineTo(hw - 12, hh - 22);
    }
    ctx.stroke();
  }

  // Compact HP bar underneath the house
  const bw = house.width + 6;
  const bh = 6;
  const bx = -bw * 0.5;
  const by = hh + 9;
  ctx.fillStyle = dark ? 'rgba(15, 23, 42, 0.85)' : 'rgba(24, 34, 48, 0.16)';
  ctx.fillRect(bx, by, bw, bh);
  ctx.fillStyle = innerColor;
  ctx.fillRect(bx, by, bw * ratio, bh);
  ctx.strokeStyle = visualTheme !== 'classic' ? housePal.entityBorder : dark ? '#94A3B8' : PALETTE.ink;
  ctx.lineWidth = 1.4;
  ctx.strokeRect(bx, by, bw, bh);

  drawThemedBaseTopDecor(ctx, visualTheme, hw, hh, elapsedTime, 'house');

  ctx.restore();
}

function drawEnemyBase(
  ctx: CanvasRenderingContext2D,
  base: EnemyBaseState,
  theme: ThemeMode,
  visualTheme: VisualThemeId,
  elapsedTime: number
): void {
  const dark = theme === 'dark';
  const hw = base.width * 0.5;
  const hh = base.height * 0.5;
  const ratio = base.maxHp > 0 ? Math.max(0, base.hp / base.maxHp) : 0;
  const flashing = base.hitFlashTimer > 0;
  const circleR = Math.min(base.width * 0.24, base.height * 0.13);

  ctx.save();
  ctx.translate(base.x, base.y);

  // Subtle dashed attack range ring around the red base so players can read turret aggro distance
  ctx.save();
  ctx.beginPath();
  ctx.arc(0, 0, base.turretRange, 0, Math.PI * 2);
  ctx.strokeStyle = dark ? 'rgba(239, 68, 68, 0.24)' : 'rgba(220, 38, 38, 0.18)';
  ctx.lineWidth = 1.6;
  ctx.setLineDash([10, 10]);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.restore();

  // Floor shadow ellipse
  ctx.beginPath();
  ctx.ellipse(0, 6, hw + 9, hh + 7, 0, 0, Math.PI * 2);
  ctx.fillStyle = dark ? 'rgba(2, 6, 23, 0.45)' : 'rgba(24, 34, 48, 0.16)';
  ctx.fill();

  // Outer red fortress rectangle
  ctx.fillStyle = flashing ? PALETTE.white : dark ? '#7F1D1D' : '#FEE2E2';
  drawRoundedRect(ctx, -hw, -hh, base.width, base.height, 10);
  ctx.fill();
  ctx.strokeStyle = flashing ? '#EF4444' : dark ? '#FCA5A5' : '#991B1B';
  ctx.lineWidth = 3.2;
  drawRoundedRect(ctx, -hw, -hh, base.width, base.height, 10);
  ctx.stroke();

  // Inner armor trim
  ctx.strokeStyle = dark ? 'rgba(248, 113, 113, 0.4)' : 'rgba(185, 28, 28, 0.35)';
  ctx.lineWidth = 1.5;
  drawRoundedRect(ctx, -hw + 7, -hh + 7, base.width - 14, base.height - 14, 6);
  ctx.stroke();

  // Central spawn hatch where cubes emerge on the base's difficulty-scaled interval
  const pulseWindow = Math.min(1.0, Math.max(0.35, base.spawnInterval * 0.45));
  const hatchPulse = base.spawnTimer < pulseWindow ? 1 - base.spawnTimer / pulseWindow : 0;
  ctx.beginPath();
  ctx.arc(0, 0, 13 + hatchPulse * 3, 0, Math.PI * 2);
  ctx.fillStyle = dark ? '#450A0A' : '#FCA5A5';
  ctx.fill();
  ctx.strokeStyle = hatchPulse > 0 ? '#F97316' : '#991B1B';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(0, 0, 5.5, 0, Math.PI * 2);
  ctx.fillStyle = hatchPulse > 0 ? '#FACC15' : '#7F1D1D';
  ctx.fill();

  // Two defense turrets mounted inside red base circles (same silhouette as player house turret)
  for (const t of base.turrets) {
    ctx.save();
    ctx.translate(0, t.offsetY);

    ctx.beginPath();
    ctx.arc(0, 0, circleR, 0, Math.PI * 2);
    ctx.fillStyle = flashing ? PALETTE.white : t.inRange ? '#DC2626' : '#B91C1C';
    ctx.fill();
    ctx.strokeStyle = dark ? '#0F172A' : PALETTE.ink;
    ctx.lineWidth = 2.4;
    ctx.stroke();

    if (!flashing) {
      ctx.beginPath();
      ctx.arc(-circleR * 0.28, -circleR * 0.28, circleR * 0.26, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.28)';
      ctx.fill();
    }

    const barrelLen = circleR + 10 - t.recoil;
    ctx.save();
    ctx.rotate(t.angle);
    if (t.muzzleTimer > 0) {
      ctx.beginPath();
      ctx.arc(barrelLen + 4, 0, 6.2, 0, Math.PI * 2);
      ctx.fillStyle = '#FACC15';
      ctx.fill();
    }
    ctx.fillStyle = flashing ? PALETTE.white : dark ? '#E2E8F0' : PALETTE.ink;
    drawRoundedRect(ctx, -2, -4.4, barrelLen + 2, 8.8, 3);
    ctx.fill();
    ctx.strokeStyle = dark ? '#0F172A' : PALETTE.ink;
    ctx.lineWidth = 1.8;
    drawRoundedRect(ctx, -2, -4.4, barrelLen + 2, 8.8, 3);
    ctx.stroke();
    ctx.restore();

    ctx.beginPath();
    ctx.arc(0, 0, 5, 0, Math.PI * 2);
    ctx.fillStyle = flashing ? PALETTE.white : dark ? '#0F172A' : PALETTE.white;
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

  // Health bar above the red base
  const barW = base.width + 10;
  const barH = 7;
  const bx = -barW * 0.5;
  const by = -hh - 16;
  ctx.fillStyle = dark ? 'rgba(15, 23, 42, 0.88)' : 'rgba(24, 34, 48, 0.18)';
  drawRoundedRect(ctx, bx, by, barW, barH, 3);
  ctx.fill();
  ctx.fillStyle = ratio > 0.5 ? '#DC2626' : ratio > 0.25 ? '#F97316' : '#EAB308';
  drawRoundedRect(ctx, bx, by, barW * ratio, barH, 3);
  ctx.fill();
  ctx.strokeStyle =
    visualTheme !== 'classic'
      ? getVisualThemePalette(visualTheme, theme).entityBorder
      : dark
        ? '#FCA5A5'
        : PALETTE.ink;
  ctx.lineWidth = 1.4;
  drawRoundedRect(ctx, bx, by, barW, barH, 3);
  ctx.stroke();

  drawThemedBaseTopDecor(ctx, visualTheme, hw, hh, elapsedTime, 'enemyBase');

  ctx.restore();
}

function drawRespawnIndicator(ctx: CanvasRenderingContext2D, state: GameState, theme: ThemeMode): void {
  if (state.respawnTimer <= 0 || state.phase !== 'playing') return;
  const dark = theme === 'dark';
  const anchorX = state.house ? state.house.x : state.width * 0.5;
  const anchorY = state.house ? state.house.y - state.house.height * 0.5 - 24 : state.height * 0.5 - 24;
  const label = `Возрождение · ${state.respawnTimer.toFixed(1)}с`;

  ctx.save();
  ctx.font = '700 13px "JetBrains Mono", monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const tw = ctx.measureText(label).width;
  const pw = tw + 18;
  const ph = 24;
  ctx.fillStyle = dark ? 'rgba(15, 23, 42, 0.92)' : 'rgba(255, 255, 255, 0.94)';
  drawRoundedRect(ctx, anchorX - pw * 0.5, anchorY - ph * 0.5, pw, ph, 6);
  ctx.fill();
  ctx.strokeStyle = dark ? '#60A5FA' : PALETTE.player;
  ctx.lineWidth = 2;
  drawRoundedRect(ctx, anchorX - pw * 0.5, anchorY - ph * 0.5, pw, ph, 6);
  ctx.stroke();

  ctx.fillStyle = dark ? '#E2E8F0' : PALETTE.ink;
  ctx.fillText(label, anchorX, anchorY + 0.5);
  ctx.restore();
}

export function renderGame(
  ctx: CanvasRenderingContext2D,
  state: GameState,
  input: InputState,
  theme: ThemeMode = 'light',
  hideTitlePlayer = false,
  playerStyle: PlayerStyle = DEFAULT_PLAYER_STYLE,
  visualTheme: VisualThemeId = 'classic'
): void {
  const dark = theme === 'dark';
  ctx.save();

  // Camera shake using trauma^2
  if (state.shakeTrauma > 0.001) {
    const shake = state.shakeTrauma * state.shakeTrauma * 11;
    const ox = (Math.random() * 2 - 1) * shake;
    const oy = (Math.random() * 2 - 1) * shake;
    ctx.translate(ox, oy);
  }

  drawDraftingBackground(ctx, state, theme, visualTheme);
  drawAmbientCubes(ctx, state, theme, visualTheme);
  drawThemedWeather(ctx, state.width, state.height, state.elapsedTime, visualTheme, dark);

  for (const tr of state.traps) {
    drawTrap(ctx, tr);
  }

  for (const bp of state.buffPickups) {
    drawBuffPickup(ctx, bp);
  }

  for (const pk of state.pickups) {
    drawPickup(ctx, pk, visualTheme);
  }

  drawBullets(ctx, state);

  // Rare double-vision debuff: render non-attacking slightly transparent phantom doubles behind real cubes
  const doubleDebuff = state.debuffs.find((d) => d.kind === 'doubleVision' && d.timer > 0);
  if (state.phase === 'playing' && doubleDebuff) {
    const elapsed = doubleDebuff.maxTimer - doubleDebuff.timer;
    const fade = Math.max(0, Math.min(1, elapsed / 0.25, doubleDebuff.timer / 0.45));
    for (const e of state.enemies) {
      if (!e.dying) {
        drawEnemy(ctx, e, state.player.x, state.player.y, theme, visualTheme, fade, state.elapsedTime);
      }
    }
  }

  if (state.house && state.phase !== 'title' && state.house.hp > 0) {
    drawHouse(ctx, state.house, theme, visualTheme, state.elapsedTime);
  }

  if (state.phase !== 'title') {
    for (const eb of state.enemyBases) {
      if (eb.hp > 0) {
        drawEnemyBase(ctx, eb, theme, visualTheme, state.elapsedTime);
      }
    }
  }

  for (const e of state.enemies) {
    drawEnemy(ctx, e, state.player.x, state.player.y, theme, visualTheme);
  }

  if (
    state.phase !== 'gameover' &&
    state.respawnTimer <= 0 &&
    !(state.phase === 'title' && hideTitlePlayer)
  ) {
    drawPlayer(ctx, state, theme, visualTheme, playerStyle);
  }

  drawParticles(ctx, state);
  if (state.lightningArcs.length > 0) {
    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    for (const arc of state.lightningArcs) {
      const alpha = Math.max(0, arc.life / arc.maxLife);
      const dx = arc.x2 - arc.x1;
      const dy = arc.y2 - arc.y1;
      const len = Math.hypot(dx, dy) || 1;
      const nx = -dy / len;
      const ny = dx / len;
      const segs = 5;
      const trace = () => {
        ctx.beginPath();
        ctx.moveTo(arc.x1, arc.y1);
        for (let s = 1; s < segs; s++) {
          const t = s / segs;
          const jitter = Math.sin(arc.seed + s * 7.3 + state.elapsedTime * 55) * 10;
          ctx.lineTo(arc.x1 + dx * t + nx * jitter, arc.y1 + dy * t + ny * jitter);
        }
        ctx.lineTo(arc.x2, arc.y2);
      };
      ctx.globalAlpha = alpha * 0.85;
      ctx.strokeStyle = '#38BDF8';
      ctx.lineWidth = 6.5;
      trace();
      ctx.stroke();
      ctx.globalAlpha = alpha;
      ctx.strokeStyle = '#FEF08A';
      ctx.lineWidth = 2.6;
      trace();
      ctx.stroke();
    }
    ctx.restore();
  }
  drawFloatingTexts(ctx, state, theme);
  drawRespawnIndicator(ctx, state, theme);

  // Darkness debuff: styled per visual theme (ink darkness / heavy blizzard / haunted fog / meme lag)
  const darknessDebuff = state.debuffs.find((d) => d.kind === 'darkness' && d.timer > 0);
  if (state.phase === 'playing' && darknessDebuff && state.respawnTimer <= 0) {
    const elapsed = darknessDebuff.maxTimer - darknessDebuff.timer;
    const fadeIn = Math.min(1, elapsed / 0.25);
    const fadeOut = Math.min(1, darknessDebuff.timer / 0.45);
    const fade = Math.max(0, Math.min(fadeIn, fadeOut));
    const breath = Math.sin(state.elapsedTime * 2.8) * 6;
    const radius = DARKNESS_RADIUS + breath;
    drawThemedDarknessEffect(
      ctx,
      visualTheme,
      state.width,
      state.height,
      state.player.x,
      state.player.y,
      radius,
      fade,
      state.elapsedTime
    );
  }

  // Subtle low HP peripheral vignette
  const lowPlayerHp = state.respawnTimer <= 0 && state.player.hp <= 30;
  const lowHouseHp = state.house !== null && state.house.hp > 0 && state.house.hp / state.house.maxHp <= 0.3;
  if (state.phase === 'playing' && (lowPlayerHp || lowHouseHp)) {
    const pulse = 0.14 + Math.sin(state.elapsedTime * 7) * 0.06;
    const grad = ctx.createRadialGradient(
      state.width / 2,
      state.height / 2,
      Math.min(state.width, state.height) * 0.3,
      state.width / 2,
      state.height / 2,
      Math.max(state.width, state.height) * 0.68
    );
    grad.addColorStop(0, 'rgba(225, 77, 67, 0)');
    grad.addColorStop(1, `rgba(225, 77, 67, ${pulse})`);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, state.width, state.height);
  }

  if (state.respawnTimer <= 0) {
    drawCrosshair(ctx, state, input, theme);
  }

  ctx.restore();
}

import { DEFAULT_PLAYER_STYLE, PLAYER_EYE_STYLES } from './constants';
import { PlayerEyeStyle, PlayerStyle } from './types';

const VALID_EYES = new Set<PlayerEyeStyle>(PLAYER_EYE_STYLES.map((e) => e.id));
const HEX_COLOR_RE = /^#[0-9a-fA-F]{6}$/;

export function sanitizeHexColor(value: unknown, fallback = DEFAULT_PLAYER_STYLE.color): string {
  if (typeof value !== 'string') return fallback;
  const trimmed = value.trim();
  return HEX_COLOR_RE.test(trimmed) ? trimmed.toUpperCase() : fallback;
}

export function sanitizePlayerStyle(raw: unknown): PlayerStyle {
  if (!raw || typeof raw !== 'object') {
    return { ...DEFAULT_PLAYER_STYLE };
  }
  const obj = raw as { color?: unknown; eyeStyle?: unknown };
  const color = sanitizeHexColor(obj.color, DEFAULT_PLAYER_STYLE.color);
  const eyeStyle =
    typeof obj.eyeStyle === 'string' && VALID_EYES.has(obj.eyeStyle as PlayerEyeStyle)
      ? (obj.eyeStyle as PlayerEyeStyle)
      : DEFAULT_PLAYER_STYLE.eyeStyle;
  return { color, eyeStyle };
}

function drawFourPointStar(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  outerR: number,
  innerR: number
): void {
  ctx.beginPath();
  for (let i = 0; i < 8; i++) {
    const r = i % 2 === 0 ? outerR : innerR;
    const ang = (i * Math.PI) / 4;
    const x = cx + Math.cos(ang) * r;
    const y = cy + Math.sin(ang) * r;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
}

/**
 * Draws the player's eyes in local coordinates where +X is the aiming direction.
 * Scaled cleanly for the default hero radius of 19px (pass scale = radius / 19 if different).
 */
export function drawPlayerEyes(
  ctx: CanvasRenderingContext2D,
  eyeStyle: PlayerEyeStyle,
  scale = 1
): void {
  const ink = '#182230';
  const white = '#FFFFFF';
  ctx.save();
  if (scale !== 1) ctx.scale(scale, scale);

  switch (eyeStyle) {
    case 'focused': {
      // Determined angled slant eyes facing forward
      for (const dir of [-1, 1]) {
        const ey = dir * 4.9;
        ctx.fillStyle = white;
        ctx.beginPath();
        ctx.ellipse(8.2, ey, 3.6, 2.5, dir * 0.28, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = ink;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(5.6, ey + dir * 2.5);
        ctx.lineTo(11.1, ey - dir * 1.4);
        ctx.stroke();
        ctx.fillStyle = ink;
        ctx.beginPath();
        ctx.arc(9.4, ey, 1.35, 0, Math.PI * 2);
        ctx.fill();
      }
      break;
    }

    case 'happy': {
      // Upward cheerful arc eyes
      ctx.strokeStyle = white;
      ctx.lineWidth = 3.2;
      ctx.lineCap = 'round';
      for (const dir of [-1, 1]) {
        ctx.beginPath();
        ctx.arc(7.6, dir * 4.8, 3.0, -Math.PI * 0.55, Math.PI * 0.55);
        ctx.stroke();
      }
      ctx.strokeStyle = ink;
      ctx.lineWidth = 1.5;
      for (const dir of [-1, 1]) {
        ctx.beginPath();
        ctx.arc(8.0, dir * 4.8, 2.4, -Math.PI * 0.45, Math.PI * 0.45);
        ctx.stroke();
      }
      break;
    }

    case 'sleepy': {
      // Half-lidded relaxed eyes
      for (const dir of [-1, 1]) {
        const ey = dir * 4.8;
        ctx.fillStyle = white;
        ctx.beginPath();
        ctx.arc(8.1, ey, 3.2, -Math.PI * 0.5, Math.PI * 0.5);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = ink;
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.moveTo(7.7, ey - 3.6);
        ctx.lineTo(7.7, ey + 3.6);
        ctx.stroke();
        ctx.fillStyle = ink;
        ctx.beginPath();
        ctx.arc(9.6, ey, 1.25, 0, Math.PI * 2);
        ctx.fill();
      }
      break;
    }

    case 'star': {
      // Sparkling 4-point star eyes
      for (const dir of [-1, 1]) {
        const ey = dir * 5.0;
        ctx.fillStyle = white;
        drawFourPointStar(ctx, 8.2, ey, 4.4, 1.65);
        ctx.fill();
        ctx.strokeStyle = ink;
        ctx.lineWidth = 1.1;
        ctx.stroke();
        ctx.fillStyle = '#FACC15';
        ctx.beginPath();
        ctx.arc(8.2, ey, 1.35, 0, Math.PI * 2);
        ctx.fill();
      }
      break;
    }

    case 'cross': {
      // Crisp cartoon X eyes on subtle white discs for high contrast on any body color
      for (const dir of [-1, 1]) {
        const ey = dir * 5.0;
        ctx.fillStyle = white;
        ctx.beginPath();
        ctx.arc(8.2, ey, 3.6, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = ink;
        ctx.lineWidth = 1.9;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(6.5, ey - 1.7);
        ctx.lineTo(9.9, ey + 1.7);
        ctx.moveTo(6.5, ey + 1.7);
        ctx.lineTo(9.9, ey - 1.7);
        ctx.stroke();
      }
      break;
    }

    case 'visor': {
      // Sleek curved visor strip with a glowing inner eye bar
      ctx.fillStyle = '#0F172A';
      ctx.beginPath();
      ctx.roundRect(5.2, -8.4, 6.2, 16.8, 3.2);
      ctx.fill();
      ctx.strokeStyle = white;
      ctx.lineWidth = 1.2;
      ctx.stroke();

      ctx.fillStyle = '#38BDF8';
      ctx.beginPath();
      ctx.roundRect(7.4, -5.8, 2.3, 11.6, 1.2);
      ctx.fill();

      ctx.fillStyle = white;
      ctx.beginPath();
      ctx.arc(8.6, -2.5, 1.0, 0, Math.PI * 2);
      ctx.fill();
      break;
    }

    case 'classic':
    default: {
      ctx.fillStyle = white;
      ctx.beginPath();
      ctx.arc(8, -4.5, 3.3, 0, Math.PI * 2);
      ctx.arc(8, 4.5, 3.3, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = ink;
      ctx.beginPath();
      ctx.arc(9, -4.5, 1.5, 0, Math.PI * 2);
      ctx.arc(9, 4.5, 1.5, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
  }

  ctx.restore();
}

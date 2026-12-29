import { CubeEnemy, ThemeMode, VisualThemeId } from './types';

export interface VisualThemeMeta {
  id: VisualThemeId;
  label: string;
  shortLabel: string;
  accent: string;
  darknessLabel: string;
  darknessColorLight: string;
  darknessColorDark: string;
  killWords: readonly string[];
  houseBanner?: string;
  enemyBaseLabel?: string;
  wavePrefix?: string;
}

export const VISUAL_THEME_ORDER: readonly VisualThemeId[] = [
  'classic',
  'newyear',
  'halloween',
  'meme',
];

export const VISUAL_THEMES: Record<VisualThemeId, VisualThemeMeta> = {
  classic: {
    id: 'classic',
    label: 'Обычный',
    shortLabel: 'Обычный',
    accent: '#2563EB',
    darknessLabel: 'Тьма',
    darknessColorLight: '#475569',
    darknessColorDark: '#CBD5E1',
    killWords: [],
  },
  newyear: {
    id: 'newyear',
    label: 'Новый год',
    shortLabel: 'Новый год',
    accent: '#0284C7',
    darknessLabel: 'Метель',
    darknessColorLight: '#0369A1',
    darknessColorDark: '#7DD3FC',
    killWords: ['ХО-ХО!', 'ПОДАРОК!', 'С НГ!', 'ДЗЫНЬ!'],
    wavePrefix: 'Зима · ',
  },
  halloween: {
    id: 'halloween',
    label: 'Хэллоуин',
    shortLabel: 'Хэллоуин',
    accent: '#EA580C',
    darknessLabel: 'Туман',
    darknessColorLight: '#7E22CE',
    darknessColorDark: '#D8B4FE',
    killWords: ['БУУ!', 'ЖУТЬ!', 'КОШЕЛЁК!', 'ТРИК!'],
    wavePrefix: 'Ночь · ',
  },
  meme: {
    id: 'meme',
    label: 'Мемы',
    shortLabel: 'Мемы',
    accent: '#7C3AED',
    darknessLabel: 'Лагает!',
    darknessColorLight: '#6D28D9',
    darknessColorDark: '#C4B5FD',
    killWords: ['БОНК!', 'GG!', 'СИГМА!', 'КРИНЖ!', 'STONKS!', 'ЙОУ!'],
    houseBanner: 'НЕ ТРОЖЬ',
    enemyBaseLabel: 'КРИНЖ',
    wavePrefix: 'Мем · ',
  },
};

export interface VisualThemePalette {
  paper: string;
  gridLine: string;
  gridDot: string;
  arenaBorder: string;
  cornerTick: string;
  entityBorder: string;
}

export function sanitizeVisualTheme(raw: unknown): VisualThemeId {
  if (raw === 'newyear' || raw === 'halloween' || raw === 'meme' || raw === 'classic') {
    return raw;
  }
  return 'classic';
}

export function getVisualThemePalette(
  visualTheme: VisualThemeId,
  mode: ThemeMode
): VisualThemePalette {
  const dark = mode === 'dark';
  if (visualTheme === 'newyear') {
    return dark
      ? {
          paper: '#0B192C',
          gridLine: 'rgba(186, 230, 253, 0.1)',
          gridDot: '#38BDF8',
          arenaBorder: '#38BDF8',
          cornerTick: '#BAE6FD',
          entityBorder: '#38BDF8',
        }
      : {
          paper: '#ECF5FF',
          gridLine: 'rgba(14, 116, 144, 0.08)',
          gridDot: '#93C5FD',
          arenaBorder: '#0284C7',
          cornerTick: '#DC2626',
          entityBorder: '#0C4A6E',
        };
  }
  if (visualTheme === 'halloween') {
    return dark
      ? {
          paper: '#160C24',
          gridLine: 'rgba(192, 132, 252, 0.1)',
          gridDot: '#7E22CE',
          arenaBorder: '#EA580C',
          cornerTick: '#FB923C',
          entityBorder: '#FB923C',
        }
      : {
          paper: '#F6EEF9',
          gridLine: 'rgba(126, 34, 206, 0.08)',
          gridDot: '#D8B4FE',
          arenaBorder: '#C2410C',
          cornerTick: '#7E22CE',
          entityBorder: '#581C87',
        };
  }
  if (visualTheme === 'meme') {
    return dark
      ? {
          paper: '#171321',
          gridLine: 'rgba(196, 181, 253, 0.09)',
          gridDot: '#4C3E66',
          arenaBorder: '#6D5C8A',
          cornerTick: '#F59E0B',
          entityBorder: '#A78BFA',
        }
      : {
          paper: '#F4F1FA',
          gridLine: 'rgba(76, 53, 117, 0.08)',
          gridDot: '#C4B5FD',
          arenaBorder: '#5B4B7A',
          cornerTick: '#7C3AED',
          entityBorder: '#2E2340',
        };
  }
  return dark
    ? {
        paper: '#0F172A',
        gridLine: 'rgba(148, 163, 184, 0.085)',
        gridDot: '#334155',
        arenaBorder: '#334155',
        cornerTick: '#94A3B8',
        entityBorder: '#475569',
      }
    : {
        paper: '#F2F4F7',
        gridLine: 'rgba(24, 34, 48, 0.055)',
        gridDot: '#CFD7E3',
        arenaBorder: '#B9C4D4',
        cornerTick: '#182230',
        entityBorder: '#182230',
      };
}

export function getDarknessDisplayLabel(visualTheme: VisualThemeId): string {
  return VISUAL_THEMES[visualTheme].darknessLabel;
}

export function getThemeKillFlavorText(
  _visualTheme: VisualThemeId,
  _seed: number
): string | null {
  return null;
}

export function getThemedEnemyOutline(
  visualTheme: VisualThemeId,
  kind: CubeEnemy['kind'],
  defaultOutline: string,
  mode: ThemeMode
): string {
  const dark = mode === 'dark';
  if (visualTheme === 'newyear') {
    if (kind === 'juggernaut') return '#38BDF8';
    if (kind === 'bomb') return '#FACC15';
    if (kind === 'turret') return '#BAE6FD';
    return dark ? '#7DD3FC' : '#0C4A6E';
  }
  if (visualTheme === 'halloween') {
    if (kind === 'juggernaut') return '#EA580C';
    if (kind === 'bomb') return '#FACC15';
    if (kind === 'turret') return '#C084FC';
    return dark ? '#FB923C' : '#581C87';
  }
  if (visualTheme === 'meme') {
    if (kind === 'juggernaut') return '#EAB308';
    if (kind === 'bomb') return '#EA580C';
    if (kind === 'turret') return '#0D9488';
    return dark ? '#A78BFA' : '#2E2340';
  }
  return defaultOutline;
}

export function getThemedEnemyColor(
  visualTheme: VisualThemeId,
  kind: CubeEnemy['kind'],
  defaultColor: string
): string {
  if (visualTheme === 'newyear') {
    switch (kind) {
      case 'chaser': return '#DC2626';
      case 'dasher': return '#0F766E';
      case 'heavy': return '#15803D';
      case 'ranged': return '#2563EB';
      case 'turret': return '#9F1239';
      case 'bomb': return '#1E3A8A';
      case 'juggernaut': return '#1E293B';
      case 'matryoshka': return '#166534';
      case 'matryoshkaMini': return '#4ADE80';
      default: return defaultColor;
    }
  }
  if (visualTheme === 'halloween') {
    switch (kind) {
      case 'chaser': return '#EA580C';
      case 'dasher': return '#E2E8F0';
      case 'heavy': return '#D6D3D1';
      case 'ranged': return '#6D28D9';
      case 'turret': return '#3B0764';
      case 'bomb': return '#9A3412';
      case 'juggernaut': return '#1C1917';
      case 'matryoshka': return '#4D7C0F';
      case 'matryoshkaMini': return '#A3E635';
      default: return defaultColor;
    }
  }
  if (visualTheme === 'meme') {
    switch (kind) {
      case 'chaser': return '#EF4444';
      case 'dasher': return '#06B6D4';
      case 'heavy': return '#F59E0B';
      case 'ranged': return '#A855F7';
      case 'turret': return '#EC4899';
      case 'bomb': return '#FACC15';
      case 'juggernaut': return '#1E293B';
      case 'matryoshka': return '#22C55E';
      case 'matryoshkaMini': return '#86EFAC';
      default: return defaultColor;
    }
  }
  return defaultColor;
}

function rrect(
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

export function drawThemedCornerDecor(
  ctx: CanvasRenderingContext2D,
  bounds: { left: number; right: number; top: number; bottom: number },
  visualTheme: VisualThemeId,
  dark: boolean
): void {
  if (visualTheme === 'newyear') {
    // Crisp snow caps along top arena corners & festive holly dots
    ctx.save();
    ctx.fillStyle = dark ? 'rgba(224, 242, 254, 0.72)' : '#FFFFFF';
    ctx.strokeStyle = dark ? '#38BDF8' : '#93C5FD';
    ctx.lineWidth = 1.6;
    const drawDrift = (cx: number, cy: number, flip: number) => {
      ctx.beginPath();
      ctx.moveTo(cx, cy + 4);
      ctx.quadraticCurveTo(cx + 26 * flip, cy - 8, cx + 62 * flip, cy + 2);
      ctx.quadraticCurveTo(cx + 88 * flip, cy - 4, cx + 108 * flip, cy + 5);
      ctx.lineTo(cx, cy + 5);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    };
    drawDrift(bounds.left + 8, bounds.top, 1);
    drawDrift(bounds.right - 8, bounds.top, -1);
    ctx.restore();
  } else if (visualTheme === 'halloween') {
    // Clean geometric cobwebs in all 4 arena corners
    ctx.save();
    ctx.strokeStyle = dark ? 'rgba(216, 180, 254, 0.35)' : 'rgba(88, 28, 135, 0.25)';
    ctx.lineWidth = 1.3;
    const drawWeb = (ox: number, oy: number, dx: number, dy: number) => {
      const radii = [24, 44, 64];
      for (const r of radii) {
        ctx.beginPath();
        ctx.moveTo(ox + dx * r, oy);
        ctx.quadraticCurveTo(ox + dx * r * 0.56, oy + dy * r * 0.56, ox, oy + dy * r);
        ctx.stroke();
      }
      for (const a of [0.32, 0.78, 1.24]) {
        ctx.beginPath();
        ctx.moveTo(ox, oy);
        ctx.lineTo(ox + dx * Math.cos(a) * 68, oy + dy * Math.sin(a) * 68);
        ctx.stroke();
      }
    };
    drawWeb(bounds.left, bounds.top, 1, 1);
    drawWeb(bounds.right, bounds.top, -1, 1);
    drawWeb(bounds.left, bounds.bottom, 1, -1);
    drawWeb(bounds.right, bounds.bottom, -1, -1);
    ctx.restore();
  } else if (visualTheme === 'meme') {
    // Comic starburst registration marks + subtle caption stamps in corners
    ctx.save();
    ctx.font = '800 11px "JetBrains Mono", monospace';
    ctx.fillStyle = dark ? 'rgba(196, 181, 253, 0.42)' : 'rgba(91, 75, 122, 0.36)';
    ctx.textAlign = 'left';
    ctx.fillText('STONKS ↗', bounds.left + 18, bounds.bottom - 14);
    ctx.textAlign = 'right';
    ctx.fillText('SUSSY FIELD', bounds.right - 18, bounds.bottom - 14);
    ctx.restore();
  }
}

export function drawThemedWeather(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  elapsedTime: number,
  visualTheme: VisualThemeId,
  dark: boolean
): void {
  if (visualTheme === 'classic') return;

  ctx.save();
  if (visualTheme === 'newyear') {
    // Gentle falling snowflakes across the whole drafting sheet
    const count = 42;
    ctx.fillStyle = dark ? 'rgba(240, 249, 255, 0.72)' : 'rgba(255, 255, 255, 0.92)';
    ctx.strokeStyle = dark ? 'rgba(125, 211, 252, 0.45)' : 'rgba(59, 130, 246, 0.35)';
    ctx.lineWidth = 1;
    for (let i = 0; i < count; i++) {
      const seed = (i * 9301 + 49297) % 233280;
      const fx = ((seed / 233280) * width + elapsedTime * (14 + (i % 5) * 5) + Math.sin(elapsedTime * 1.1 + i) * 18) % width;
      const fy = (((i * 73.3) % height) + elapsedTime * (26 + (i % 6) * 9)) % height;
      const r = 1.8 + (i % 4) * 0.9;
      ctx.beginPath();
      ctx.arc((fx + width) % width, fy, r, 0, Math.PI * 2);
      ctx.fill();
      if (!dark && r > 3) ctx.stroke();
    }
  } else if (visualTheme === 'halloween') {
    // Tiny drifting bats & glowing pumpkin embers
    const count = 14;
    for (let i = 0; i < count; i++) {
      const px = (((i * 197.1) % width) + elapsedTime * (18 + (i % 4) * 7)) % (width + 60) - 30;
      const py = (((i * 113.7) % height) + Math.sin(elapsedTime * 2 + i) * 16 + height) % height;
      if (i % 3 === 0) {
        // Mini bat silhouette
        const flap = Math.sin(elapsedTime * 7 + i * 2) * 3.2;
        ctx.strokeStyle = dark ? 'rgba(216, 180, 254, 0.38)' : 'rgba(88, 28, 135, 0.28)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(px - 9, py - flap);
        ctx.quadraticCurveTo(px - 4, py - 5, px, py);
        ctx.quadraticCurveTo(px + 4, py - 5, px + 9, py - flap);
        ctx.stroke();
      } else {
        // Floating amber ember / firefly
        const glow = 0.28 + Math.sin(elapsedTime * 3 + i) * 0.16;
        ctx.fillStyle = `rgba(249, 115, 22, ${glow.toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(px, py, 2.2 + (i % 2), 0, Math.PI * 2);
        ctx.fill();
      }
    }
  } else if (visualTheme === 'meme') {
    // Playful floating meme stamps in the far background
    const words = ['LOL', 'GG', '???', 'SUS', 'BRUH', 'XD', 'BONK'];
    ctx.font = '800 13px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    for (let i = 0; i < 10; i++) {
      const px = ((i * 211.3) + elapsedTime * (8 + (i % 3) * 4)) % (width + 100) - 50;
      const py = ((i * 127.9) + Math.sin(elapsedTime * 1.4 + i) * 14) % height;
      ctx.save();
      ctx.translate(px, py);
      ctx.rotate(Math.sin(elapsedTime * 0.9 + i) * 0.22);
      ctx.globalAlpha = dark ? 0.16 : 0.14;
      ctx.fillStyle = i % 3 === 0 ? '#7C3AED' : i % 3 === 1 ? '#0D9488' : '#D97706';
      ctx.fillText(words[i % words.length], 0, 0);
      ctx.restore();
    }
  }
  ctx.restore();
}

export function drawPlayerThemeHat(
  ctx: CanvasRenderingContext2D,
  visualTheme: VisualThemeId,
  radius: number,
  aimAngle: number,
  hitFlash: boolean
): void {
  if (hitFlash) return;
  const lookUp = Math.max(0, -Math.sin(aimAngle));

  if (visualTheme === 'newyear') {
    // Perched above the crown and drawn behind the eyes so aiming upward never covers them
    ctx.save();
    ctx.rotate(-aimAngle);
    ctx.translate(0, -radius * (0.86 + lookUp * 0.22));
    // Hat cone
    ctx.fillStyle = '#DC2626';
    ctx.strokeStyle = '#0C4A6E';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-13, 1);
    ctx.quadraticCurveTo(-3, -21, 16, -13);
    ctx.quadraticCurveTo(8, -5, 12, 1);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Fluffy brim
    ctx.fillStyle = '#FFFFFF';
    rrect(ctx, -14.5, -2.5, 28, 6.2, 3.2);
    ctx.fill();
    ctx.stroke();
    // Pom-pom
    ctx.beginPath();
    ctx.arc(17, -12, 4.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  } else if (visualTheme === 'halloween') {
    // Witch hat perched above the crown and drawn behind the eyes so aiming upward never covers them
    ctx.save();
    ctx.rotate(-aimAngle);
    ctx.translate(0, -radius * (0.88 + lookUp * 0.22));
    ctx.fillStyle = '#3B0764';
    ctx.strokeStyle = '#EA580C';
    ctx.lineWidth = 1.9;
    ctx.beginPath();
    ctx.ellipse(0, 1.5, 20, 4.8, -0.04, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-11, 0.5);
    ctx.lineTo(-2, -22);
    ctx.lineTo(10, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#EA580C';
    ctx.fillRect(-9.5, -4, 18, 3.6);
    ctx.fillStyle = '#FACC15';
    ctx.fillRect(-2.4, -4.8, 4.8, 5);
    ctx.restore();
  }
}

export function drawPlayerThemeAccessory(
  ctx: CanvasRenderingContext2D,
  visualTheme: VisualThemeId,
  radius: number,
  _aimAngle: number,
  hitFlash: boolean
): void {
  if (visualTheme !== 'meme' || hitFlash) return;

  // Iconic pixelated "Deal With It" black sunglasses angled with aim!
  ctx.save();
  ctx.translate(radius * 0.28, 0);
  ctx.fillStyle = '#09090B';
  // Top bar
  ctx.fillRect(-3.5, -13, 4.5, 26);
  // Left & right chunky pixel lenses (aligned along Y since player faces +X)
  ctx.fillRect(0.5, -12, 5.5, 10);
  ctx.fillRect(0.5, 2, 5.5, 10);
  ctx.fillRect(5.5, -11, 2, 8);
  ctx.fillRect(5.5, 3, 2, 8);
  // Iconic diagonal white pixel glints
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(1.5, -10.5, 1.8, 3);
  ctx.fillRect(3.2, -7.5, 1.8, 2);
  ctx.fillRect(1.5, 3.5, 1.8, 3);
  ctx.fillRect(3.2, 6.5, 1.8, 2);
  ctx.restore();
}

export function drawThemedEnemyFace(
  ctx: CanvasRenderingContext2D,
  visualTheme: VisualThemeId,
  e: CubeEnemy,
  half: number
): boolean {
  if (visualTheme === 'classic') return false;

  if (visualTheme === 'newyear') {
    if (e.kind === 'chaser' || e.kind === 'heavy' || e.kind === 'matryoshka') {
      // Wrapped Christmas gift ribbon cross + top bow (zero eyes!)
      const ribColor = e.kind === 'chaser' ? '#FACC15' : e.kind === 'heavy' ? '#EF4444' : '#FDE047';
      if (e.kind === 'matryoshka') {
        const isz = e.size * 0.58;
        const ih = isz * 0.5;
        ctx.fillStyle = '#4ADE80';
        ctx.strokeStyle = '#0C4A6E';
        ctx.lineWidth = 1.6;
        rrect(ctx, -ih, -ih, isz, isz, 4);
        ctx.fill();
        ctx.stroke();
      }
      ctx.fillStyle = ribColor;
      ctx.fillRect(-3.2, -half + 1, 6.4, e.size - 2);
      ctx.fillRect(-half + 1, -3.2, e.size - 2, 6.4);
      // Center bow
      ctx.strokeStyle = '#0C4A6E';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.ellipse(-5, -2.5, 5, 3, -0.45, 0, Math.PI * 2);
      ctx.ellipse(5, -2.5, 5, 3, 0.45, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(0, 0, 3.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      return true;
    }
    if (e.kind === 'dasher') {
      // Rudolph ornament cube with antlers, white winter band & glowing red nose (zero eyes!)
      ctx.strokeStyle = '#78350F';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(-6, -half);
      ctx.lineTo(-9, -half - 7);
      ctx.moveTo(-7.5, -half - 3.5);
      ctx.lineTo(-11, -half - 3.5);
      ctx.moveTo(6, -half);
      ctx.lineTo(9, -half - 7);
      ctx.moveTo(7.5, -half - 3.5);
      ctx.lineTo(11, -half - 3.5);
      ctx.stroke();
      // White fluffy scarf stripe
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(-half + 1.5, -5.5, e.size - 3, 4.5);
      // Glowing red Rudolph nose button
      ctx.fillStyle = '#EF4444';
      ctx.strokeStyle = '#0C4A6E';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.arc(0, 3.8, 4.6, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#FECACA';
      ctx.beginPath();
      ctx.arc(-1.4, 2.4, 1.4, 0, Math.PI * 2);
      ctx.fill();
      return true;
    }
    if (e.kind === 'ranged') {
      // Frost crystal snowflake cannon (zero eyes!)
      ctx.strokeStyle = '#BAE6FD';
      ctx.lineWidth = 2;
      for (let k = 0; k < 3; k++) {
        const a = (k * Math.PI) / 3;
        ctx.beginPath();
        ctx.moveTo(-Math.cos(a) * 6.8, -Math.sin(a) * 6.8);
        ctx.lineTo(Math.cos(a) * 6.8, Math.sin(a) * 6.8);
        ctx.stroke();
      }
      ctx.fillStyle = '#E0F2FE';
      ctx.strokeStyle = '#0C4A6E';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(0, 0, 3.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Candy-cane striped muzzle
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(half - 3, -3.6, 8, 7.2);
      ctx.fillStyle = '#DC2626';
      ctx.fillRect(half, -3.6, 2.5, 7.2);
      ctx.strokeStyle = '#0C4A6E';
      ctx.lineWidth = 1.6;
      ctx.strokeRect(half - 3, -3.6, 8, 7.2);
      return true;
    }
    if (e.kind === 'turret') {
      // Festive snow-trimmed cannon fortress (zero eyes!)
      const planted = e.state === 'windup' || e.state === 'recover';
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(half - 4, -5.5, 13, 11);
      ctx.fillStyle = '#DC2626';
      ctx.fillRect(half - 1, -5.5, 3, 11);
      ctx.fillRect(half + 5, -5.5, 3, 11);
      ctx.strokeStyle = '#0C4A6E';
      ctx.lineWidth = 1.8;
      ctx.strokeRect(half - 4, -5.5, 13, 11);
      ctx.strokeStyle = planted ? '#FEF08A' : '#BAE6FD';
      ctx.lineWidth = 2.2;
      ctx.strokeRect(-half + 6, -half + 6, e.size - 12, e.size - 12);
      // Glowing golden holiday star core
      ctx.fillStyle = planted ? '#FEF08A' : '#FACC15';
      ctx.beginPath();
      ctx.arc(0, 0, planted ? 6.8 : 5.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(0, 0, 2.3, 0, Math.PI * 2);
      ctx.fill();
      return true;
    }
    if (e.kind === 'bomb') {
      // Sparkling ornament firework bomb (zero eyes!)
      const pulse = 0.55 + Math.sin(performance.now() * 0.016 + e.id) * 0.45;
      ctx.fillStyle = '#38BDF8';
      ctx.beginPath();
      ctx.arc(0, 0, 8 + pulse * 2, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#FACC15';
      ctx.fillRect(-half + 3, -2, e.size - 6, 4);
      ctx.strokeStyle = '#E2E8F0';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(0, -half);
      ctx.lineTo(4, -half - 7);
      ctx.stroke();
      ctx.fillStyle = pulse > 0.5 ? '#FEF08A' : '#38BDF8';
      ctx.beginPath();
      ctx.arc(4.5, -half - 8, 3.4, 0, Math.PI * 2);
      ctx.fill();
      return true;
    }
    if (e.kind === 'juggernaut') {
      // Frost-golem armored gift box with glowing cyan star core (zero eyes!)
      ctx.strokeStyle = '#BAE6FD';
      ctx.lineWidth = 3;
      rrect(ctx, -half + 7, -half + 7, e.size - 14, e.size - 14, 5);
      ctx.stroke();
      ctx.fillStyle = '#DC2626';
      ctx.fillRect(-5, -half + 2, 10, e.size - 4);
      ctx.fillRect(-half + 2, -5, e.size - 4, 10);
      ctx.fillStyle = '#38BDF8';
      ctx.beginPath();
      ctx.arc(0, 0, 10, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#E0F2FE';
      ctx.beginPath();
      ctx.arc(0, 0, 4.5, 0, Math.PI * 2);
      ctx.fill();
      return true;
    }
    if (e.kind === 'matryoshkaMini') {
      // Tiny wrapped gift box with red ribbon cross & center knot (zero eyes!)
      ctx.fillStyle = '#DC2626';
      ctx.fillRect(-2, -half + 1, 4, e.size - 2);
      ctx.fillRect(-half + 1, -2, e.size - 2, 4);
      ctx.fillStyle = '#FACC15';
      ctx.strokeStyle = '#0C4A6E';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.arc(0, 0, 2.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      return true;
    }
    return false;
  }

  if (visualTheme === 'halloween') {
    if (e.kind === 'chaser' || e.kind === 'bomb') {
      // Glowing Jack-o'-lantern pumpkin face + green stem
      ctx.fillStyle = '#15803D';
      ctx.fillRect(-3, -half - 5, 6, 6);
      ctx.fillStyle = e.kind === 'bomb' ? '#FDE047' : '#FEF08A';
      // Triangle eyes
      ctx.beginPath();
      ctx.moveTo(-7.5, -1); ctx.lineTo(-4.5, -6); ctx.lineTo(-1.5, -1); ctx.closePath();
      ctx.moveTo(1.5, -1); ctx.lineTo(4.5, -6); ctx.lineTo(7.5, -1); ctx.closePath();
      ctx.fill();
      // Jagged spooky grin
      ctx.beginPath();
      ctx.moveTo(-8, 4.5);
      ctx.lineTo(-4.5, 7.5);
      ctx.lineTo(-1.5, 4.5);
      ctx.lineTo(1.5, 7.5);
      ctx.lineTo(4.5, 4.5);
      ctx.lineTo(8, 7.5);
      ctx.lineTo(6.5, 9.5);
      ctx.lineTo(-6.5, 9.5);
      ctx.closePath();
      ctx.fill();
      return true;
    }
    if (e.kind === 'dasher') {
      // Ghostly cute-spooky eyes
      ctx.fillStyle = '#0F172A';
      ctx.beginPath();
      ctx.ellipse(-4.5, -2.5, 2.6, 3.8, 0, 0, Math.PI * 2);
      ctx.ellipse(4.5, -2.5, 2.6, 3.8, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(0, 5, 2.4, 3, 0, 0, Math.PI * 2);
      ctx.fill();
      return true;
    }
    if (e.kind === 'heavy') {
      // Mummy bandage strips + glowing amber eyes
      ctx.strokeStyle = '#78716C';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(-half + 2, -6); ctx.lineTo(half - 2, -9);
      ctx.moveTo(-half + 2, 3); ctx.lineTo(half - 2, 6);
      ctx.moveTo(-half + 2, 11); ctx.lineTo(half - 2, 8);
      ctx.stroke();
      ctx.fillStyle = '#1C1917';
      ctx.fillRect(-half + 5, -5, e.size - 10, 7);
      ctx.fillStyle = '#F59E0B';
      ctx.fillRect(-6, -3, 4, 3);
      ctx.fillRect(2, -3, 4, 3);
      return true;
    }
    if (e.kind === 'matryoshka' || e.kind === 'matryoshkaMini') {
      // Frankenstein stitched lime cube
      ctx.fillStyle = '#1C1917';
      ctx.fillRect(-half + 2, -half + 2, e.size - 4, 5);
      ctx.fillRect(-5, -2, 3.4, 3.4);
      ctx.fillRect(1.6, -2, 3.4, 3.4);
      ctx.strokeStyle = '#1C1917';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(-5, 5); ctx.lineTo(5, 5);
      ctx.moveTo(-2.5, 3); ctx.lineTo(-2.5, 7);
      ctx.moveTo(2.5, 3); ctx.lineTo(2.5, 7);
      ctx.stroke();
      return true;
    }
    if (e.kind === 'juggernaut') {
      // Haunted skull visor boss
      ctx.fillStyle = '#F5F5F4';
      rrect(ctx, -13, -12, 26, 20, 6);
      ctx.fill();
      ctx.fillRect(-8, 6, 16, 8);
      ctx.fillStyle = '#EA580C';
      ctx.beginPath();
      ctx.arc(-5.5, -2, 4.2, 0, Math.PI * 2);
      ctx.arc(5.5, -2, 4.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#1C1917';
      ctx.fillRect(-3.5, 8, 2, 5);
      ctx.fillRect(1.5, 8, 2, 5);
      return true;
    }
    if (e.kind === 'ranged') {
      // Arcane potion / witch orb shooter
      ctx.fillStyle = '#C084FC';
      ctx.strokeStyle = '#1C1917';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.arc(0, 0, 6.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#A3E635';
      ctx.beginPath();
      ctx.arc(0, 0, 2.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#EA580C';
      ctx.fillRect(half - 3, -3.5, 8, 7);
      ctx.strokeStyle = '#1C1917';
      ctx.lineWidth = 1.6;
      ctx.strokeRect(half - 3, -3.5, 8, 7);
      return true;
    }
    if (e.kind === 'turret') {
      // Haunted gargoyle cannon cube
      const planted = e.state === 'windup' || e.state === 'recover';
      ctx.fillStyle = '#581C87';
      ctx.fillRect(half - 4, -5.5, 13, 11);
      ctx.strokeStyle = '#EA580C';
      ctx.lineWidth = 1.8;
      ctx.strokeRect(half - 4, -5.5, 13, 11);
      ctx.strokeStyle = planted ? '#FEF08A' : '#EA580C';
      ctx.lineWidth = 2.2;
      ctx.strokeRect(-half + 6, -half + 6, e.size - 12, e.size - 12);
      ctx.fillStyle = planted ? '#FEF08A' : '#FB923C';
      ctx.beginPath();
      ctx.arc(0, 0, planted ? 6.8 : 5.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#1C1917';
      ctx.beginPath();
      ctx.arc(1, 0, 2.4, 0, Math.PI * 2);
      ctx.fill();
      return true;
    }
    return false;
  }

  if (visualTheme === 'meme') {
    if (e.kind === 'dasher') {
      // Classic SUS visor!
      ctx.fillStyle = '#38BDF8';
      ctx.strokeStyle = '#0F172A';
      ctx.lineWidth = 2;
      rrect(ctx, -2, -6.5, half + 1, 10, 4);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#E0F2FE';
      ctx.fillRect(1, -4.5, 6, 2.8);
      return true;
    }
    if (e.kind === 'chaser') {
      // Angry Wojak / Rage face
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(-5, -3.5, 3.6, 0, Math.PI * 2);
      ctx.arc(5, -3.5, 3.6, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#09090B';
      ctx.fillRect(-6, -4.5, 2, 2);
      ctx.fillRect(4, -4.5, 2, 2);
      // Angry slanted eyebrows
      ctx.strokeStyle = '#09090B';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(-9, -8); ctx.lineTo(-2, -5.5);
      ctx.moveTo(9, -8); ctx.lineTo(2, -5.5);
      ctx.stroke();
      // Screaming gritted teeth mouth
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(-7, 2.5, 14, 6.5);
      ctx.strokeRect(-7, 2.5, 14, 6.5);
      ctx.beginPath();
      ctx.moveTo(-2.5, 2.5); ctx.lineTo(-2.5, 9);
      ctx.moveTo(2.5, 2.5); ctx.lineTo(2.5, 9);
      ctx.stroke();
      return true;
    }
    if (e.kind === 'heavy') {
      // Smug GigaChad / Doge face
      ctx.strokeStyle = '#182230';
      ctx.lineWidth = 2.4;
      // Squinting confident eyes
      ctx.beginPath();
      ctx.moveTo(-9, -4); ctx.lineTo(-2, -3);
      ctx.moveTo(2, -3); ctx.lineTo(9, -4);
      ctx.stroke();
      // Huge smirk
      ctx.beginPath();
      ctx.arc(0, 3, 7, 0.1 * Math.PI, 0.85 * Math.PI);
      ctx.stroke();
      // Chad chin line
      ctx.beginPath();
      ctx.moveTo(-4, 11); ctx.lineTo(4, 11);
      ctx.stroke();
      return true;
    }
    if (e.kind === 'bomb') {
      // Panicked "ААА!" wide-eyed face with sweat drop
      ctx.fillStyle = '#FFFFFF';
      ctx.strokeStyle = '#182230';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(-5, -3.5, 4.2, 0, Math.PI * 2);
      ctx.arc(5, -3.5, 4.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#182230';
      ctx.fillRect(-5.8, -4.2, 1.8, 1.8);
      ctx.fillRect(4.2, -4.2, 1.8, 1.8);
      ctx.beginPath();
      ctx.ellipse(0, 5.5, 4.8, 3.8, 0, 0, Math.PI * 2);
      ctx.fill();
      // Sweat drop
      ctx.fillStyle = '#38BDF8';
      ctx.beginPath();
      ctx.arc(half - 4, -half + 6, 3, 0, Math.PI * 2);
      ctx.fill();
      return true;
    }
    if (e.kind === 'matryoshka' || e.kind === 'matryoshkaMini') {
      // Pepe / ಠ_ಠ look
      ctx.fillStyle = '#FFFFFF';
      ctx.strokeStyle = '#182230';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.ellipse(-5, -3, 4.4, 3.4, 0, 0, Math.PI * 2);
      ctx.ellipse(5, -3, 4.4, 3.4, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#182230';
      ctx.fillRect(-6, -3.5, 2.5, 2.5);
      ctx.fillRect(4, -3.5, 2.5, 2.5);
      ctx.strokeStyle = '#7F1D1D';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(-6, 5.5); ctx.lineTo(6, 5.5);
      ctx.stroke();
      return true;
    }
    if (e.kind === 'juggernaut') {
      // Crowned GigaChad boss with deal-with-it shades
      ctx.fillStyle = '#FACC15';
      ctx.strokeStyle = '#09090B';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-14, -half + 2);
      ctx.lineTo(-14, -half - 10);
      ctx.lineTo(-6, -half - 4);
      ctx.lineTo(0, -half - 13);
      ctx.lineTo(6, -half - 4);
      ctx.lineTo(14, -half - 10);
      ctx.lineTo(14, -half + 2);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Shades
      ctx.fillStyle = '#09090B';
      ctx.fillRect(-17, -9, 34, 6);
      ctx.fillRect(-15, -3, 12, 7);
      ctx.fillRect(3, -3, 12, 7);
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(-12, -5, 4, 2);
      ctx.fillRect(6, -5, 4, 2);
      // Huge grin
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(-10, 9, 20, 6);
      ctx.strokeRect(-10, 9, 20, 6);
      return true;
    }
    if (e.kind === 'ranged') {
      // Laser-eye meme shooter with smug visor & chunky barrel
      ctx.fillStyle = '#FACC15';
      ctx.strokeStyle = '#09090B';
      ctx.lineWidth = 1.8;
      ctx.fillRect(-half + 5, -5.5, e.size - 10, 6);
      ctx.strokeRect(-half + 5, -5.5, e.size - 10, 6);
      ctx.fillStyle = '#EF4444';
      ctx.beginPath();
      ctx.arc(2, -2.5, 3, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#09090B';
      ctx.fillRect(half - 3, -3.5, 8, 7);
      ctx.fillStyle = '#22D3EE';
      ctx.fillRect(half + 2, -2, 3, 4);
      return true;
    }
    if (e.kind === 'turret') {
      // Hot-pink MLG heavy cannon with shades & target core
      const planted = e.state === 'windup' || e.state === 'recover';
      ctx.fillStyle = '#09090B';
      ctx.fillRect(half - 4, -5.5, 13, 11);
      ctx.fillStyle = planted ? '#FACC15' : '#22D3EE';
      ctx.fillRect(half + 4, -3, 3, 6);
      ctx.strokeStyle = '#FACC15';
      ctx.lineWidth = 2.2;
      ctx.strokeRect(-half + 6, -half + 6, e.size - 12, e.size - 12);
      // Mini MLG crosshair core
      ctx.fillStyle = planted ? '#FACC15' : '#A3E635';
      ctx.beginPath();
      ctx.arc(0, 0, planted ? 6.5 : 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#09090B';
      ctx.fillRect(-7, -1, 14, 2);
      ctx.fillRect(-1, -7, 2, 14);
      return true;
    }
    return false;
  }
  return false;
}

export function drawThemedBaseTopDecor(
  ctx: CanvasRenderingContext2D,
  visualTheme: VisualThemeId,
  hw: number,
  hh: number,
  elapsedTime: number,
  kind: 'house' | 'enemyBase'
): void {
  if (visualTheme === 'classic') return;

  if (visualTheme === 'newyear') {
    // Snowdrift roof cap + twinkling festive lights
    ctx.save();
    ctx.fillStyle = '#FFFFFF';
    ctx.strokeStyle = '#93C5FD';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(-hw - 3, -hh + 6);
    ctx.quadraticCurveTo(-hw * 0.4, -hh - 9, 0, -hh - 1);
    ctx.quadraticCurveTo(hw * 0.45, -hh - 10, hw + 3, -hh + 6);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Garland bulbs
    const bulbColors = ['#EF4444', '#FACC15', '#22C55E', '#38BDF8'];
    const n = kind === 'house' ? 5 : 4;
    for (let i = 0; i < n; i++) {
      const bx = -hw + 12 + (i * (hw * 2 - 24)) / Math.max(1, n - 1);
      const by = -hh + 4;
      const blink = Math.sin(elapsedTime * 5 + i * 1.6) > -0.2 ? 1 : 0.4;
      ctx.globalAlpha = blink;
      ctx.fillStyle = bulbColors[i % bulbColors.length];
      ctx.beginPath();
      ctx.arc(bx, by, 3.2, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  } else if (visualTheme === 'halloween') {
    // Haunted roof spikes + glowing amber windows/cobweb
    ctx.save();
    ctx.fillStyle = '#3B0764';
    ctx.strokeStyle = '#EA580C';
    ctx.lineWidth = 1.4;
    const spikes = kind === 'house' ? 4 : 3;
    const span = hw * 1.8;
    ctx.beginPath();
    ctx.moveTo(-span * 0.5, -hh);
    for (let i = 0; i < spikes; i++) {
      const x1 = -span * 0.5 + (i * span) / spikes;
      const xm = x1 + span / (spikes * 2);
      const x2 = x1 + span / spikes;
      ctx.lineTo(xm, -hh - 10);
      ctx.lineTo(x2, -hh);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  } else if (visualTheme === 'meme') {
    // Googly eyes on top of the base + tiny comic caption!
    ctx.save();
    const eyeY = -hh - 5;
    for (const ex of [-11, 11]) {
      ctx.fillStyle = '#FFFFFF';
      ctx.strokeStyle = '#182230';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.arc(ex, eyeY, 6.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      const px = Math.cos(elapsedTime * 2 + ex) * 2;
      const py = Math.sin(elapsedTime * 1.7) * 1.8;
      ctx.fillStyle = '#09090B';
      ctx.beginPath();
      ctx.arc(ex + px, eyeY + py, 2.8, 0, Math.PI * 2);
      ctx.fill();
    }
    if (kind === 'enemyBase') {
      ctx.font = '800 9px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillStyle = '#991B1B';
      ctx.fillText('КРИНЖ', 0, hh - 7);
    } else {
      ctx.font = '800 9px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillStyle = '#1D4ED8';
      ctx.fillText('НЕ ТРОЖЬ', 0, hh - 7);
    }
    ctx.restore();
  }
}

export function drawThemedDarknessEffect(
  ctx: CanvasRenderingContext2D,
  visualTheme: VisualThemeId,
  width: number,
  height: number,
  px: number,
  py: number,
  radius: number,
  fade: number,
  elapsedTime: number
): void {
  const innerR = radius * 0.62;
  const outerR = radius * 1.48;

  if (visualTheme === 'newyear') {
    // Heavy Blizzard / snowstorm ("сильная метель") — frosted veil + wind streaks across viewport AND inside the circle!
    const grad = ctx.createRadialGradient(px, py, innerR * 0.85, px, py, outerR * 1.05);
    grad.addColorStop(0, `rgba(224, 242, 254, ${(0.14 * fade).toFixed(3)})`);
    grad.addColorStop(0.55, `rgba(219, 234, 254, ${(0.64 * fade).toFixed(3)})`);
    grad.addColorStop(1, `rgba(241, 245, 249, ${(0.95 * fade).toFixed(3)})`);
    ctx.fillStyle = grad;
    ctx.fillRect(-24, -24, width + 48, height + 48);

    // Dense rushing diagonal blizzard wind streaks & snow lines across the whole viewport
    ctx.save();
    ctx.globalAlpha = fade * 0.88;
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.92)';
    ctx.lineCap = 'round';
    for (let i = 0; i < 84; i++) {
      const speed = 540 + (i % 6) * 115;
      const sx = (((i * 97.3) - elapsedTime * speed) % (width + 200) + width + 200) % (width + 200) - 100;
      const sy = (((i * 61.9) + elapsedTime * speed * 0.38) % (height + 160) + height + 160) % (height + 160) - 80;
      const len = 22 + (i % 5) * 12;
      ctx.lineWidth = 1.6 + (i % 3) * 0.85;
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.lineTo(sx - len, sy + len * 0.38);
      ctx.stroke();
    }

    // Extra dense snow lines cutting directly inside the visibility circle to hinder sightlines
    const circleSpan = outerR * 1.9;
    ctx.save();
    ctx.beginPath();
    ctx.arc(px, py, outerR * 0.94, 0, Math.PI * 2);
    ctx.clip();
    for (let i = 0; i < 42; i++) {
      const speed = 610 + (i % 5) * 120;
      const ox = (((i * 67.3) - elapsedTime * speed) % circleSpan + circleSpan) % circleSpan - outerR * 0.95;
      const oy = (((i * 53.7) + elapsedTime * speed * 0.38) % circleSpan + circleSpan) % circleSpan - outerR * 0.95;
      const len = 32 + (i % 4) * 18;
      ctx.globalAlpha = fade * (0.48 + (i % 3) * 0.16);
      ctx.strokeStyle = i % 3 === 0 ? '#BAE6FD' : '#FFFFFF';
      ctx.lineWidth = 2 + (i % 3) * 1.1;
      ctx.beginPath();
      ctx.moveTo(px + ox, py + oy);
      ctx.lineTo(px + ox - len, py + oy + len * 0.38);
      ctx.stroke();
    }
    ctx.restore();

    // Frosty swirling blue snow puffs
    for (let i = 0; i < 36; i++) {
      const fx = (((i * 157.7) - elapsedTime * 290) % (width + 120) + width + 120) % (width + 120) - 60;
      const fy = (((i * 89.3) + elapsedTime * 140) % (height + 120) + height + 120) % (height + 120) - 60;
      const d = Math.hypot(fx - px, fy - py);
      if (d < innerR * 0.55) continue;
      ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.9)' : 'rgba(186,230,253,0.75)';
      ctx.beginPath();
      ctx.arc(fx, fy, 4 + (i % 4) * 2.5, 0, Math.PI * 2);
      ctx.fill();
    }
    // Cold crisp banner whisper at top center
    ctx.font = '800 13px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    ctx.fillStyle = '#0369A1';
    ctx.fillText('СИЛЬНАЯ МЕТЕЛЬ', width * 0.5, 92);
    ctx.restore();
    return;
  }

  if (visualTheme === 'halloween') {
    // Haunted midnight fog with warm orange candlelight halo + glowing eyes peeking out
    const grad = ctx.createRadialGradient(px, py, innerR * 0.85, px, py, outerR);
    grad.addColorStop(0, 'rgba(251, 146, 60, 0.08)');
    grad.addColorStop(0.45, `rgba(59, 7, 100, ${(0.56 * fade).toFixed(3)})`);
    grad.addColorStop(1, `rgba(17, 5, 31, ${(0.96 * fade).toFixed(3)})`);
    ctx.fillStyle = grad;
    ctx.fillRect(-24, -24, width + 48, height + 48);

    // Blinking spooky eyes lurking in the haunted fog outside the player spotlight
    ctx.save();
    const eyeSpots = [
      [0.14, 0.24], [0.82, 0.2], [0.18, 0.78], [0.85, 0.74], [0.5, 0.14], [0.33, 0.84],
    ];
    for (let i = 0; i < eyeSpots.length; i++) {
      const ex = eyeSpots[i][0] * width;
      const ey = eyeSpots[i][1] * height;
      if (Math.hypot(ex - px, ey - py) < outerR * 0.78) continue;
      const blink = Math.max(0, Math.sin(elapsedTime * 1.9 + i * 2.1));
      if (blink < 0.15) continue;
      ctx.globalAlpha = fade * blink * 0.82;
      ctx.fillStyle = i % 2 === 0 ? '#FB923C' : '#A3E635';
      ctx.beginPath();
      ctx.ellipse(ex - 7, ey, 4.5, 3.2 * blink, -0.2, 0, Math.PI * 2);
      ctx.ellipse(ex + 7, ey, 4.5, 3.2 * blink, 0.2, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
    return;
  }

  if (visualTheme === 'meme') {
    // Hilarious meme "censorship / lag / loading 99%" overlay around player spotlight
    const grad = ctx.createRadialGradient(px, py, innerR, px, py, outerR);
    grad.addColorStop(0, 'rgba(24, 24, 27, 0)');
    grad.addColorStop(0.58, `rgba(46, 16, 101, ${(0.58 * fade).toFixed(3)})`);
    grad.addColorStop(1, `rgba(15, 23, 42, ${(0.95 * fade).toFixed(3)})`);
    ctx.fillStyle = grad;
    ctx.fillRect(-24, -24, width + 48, height + 48);

    // Subtle VHS scanlines outside clear area
    ctx.save();
    ctx.globalAlpha = fade * 0.18;
    ctx.fillStyle = '#EC4899';
    for (let y = (Math.floor(elapsedTime * 40) % 16); y < height; y += 16) {
      ctx.fillRect(0, y, width, 2);
    }

    // Floating giant comic captions
    const stamps = [
      { t: '???', x: 0.16, y: 0.28, c: '#FACC15' },
      { t: 'ЛАГАЕТ!', x: 0.83, y: 0.25, c: '#F472B6' },
      { t: 'ШТОШ...', x: 0.18, y: 0.78, c: '#38BDF8' },
      { t: 'ЗАГРУЗКА 99%', x: 0.8, y: 0.78, c: '#A3E635' },
    ];
    ctx.font = '800 22px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    for (let i = 0; i < stamps.length; i++) {
      const s = stamps[i];
      const sx = s.x * width + Math.sin(elapsedTime * 2 + i) * 8;
      const sy = s.y * height + Math.cos(elapsedTime * 1.7 + i) * 6;
      if (Math.hypot(sx - px, sy - py) < innerR + 30) continue;
      ctx.globalAlpha = fade * 0.78;
      ctx.fillStyle = s.c;
      ctx.save();
      ctx.translate(sx, sy);
      ctx.rotate(Math.sin(elapsedTime * 1.3 + i) * 0.08);
      ctx.fillText(s.t, 0, 0);
      ctx.restore();
    }
    ctx.restore();
    return;
  }

  // Classic ink darkness
  const grad = ctx.createRadialGradient(px, py, innerR, px, py, outerR);
  grad.addColorStop(0, 'rgba(2, 6, 23, 0)');
  grad.addColorStop(0.58, `rgba(2, 6, 23, ${(0.52 * fade).toFixed(3)})`);
  grad.addColorStop(1, `rgba(2, 6, 23, ${(0.96 * fade).toFixed(3)})`);
  ctx.fillStyle = grad;
  ctx.fillRect(-24, -24, width + 48, height + 48);
}

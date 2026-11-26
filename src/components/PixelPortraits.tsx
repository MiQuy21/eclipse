import { useEffect, useRef } from 'react';

export type PixelPortraitId =
  | 'hero'
  | 'elder_eldrin'
  | 'blacksmith_kael'
  | 'merchant_lyra'
  | 'ancient_guardian';

function px(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  color: string
) {
  ctx.fillStyle = color;
  ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
}

function ellipse(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  color: string
) {
  ctx.fillStyle = color;
  for (let y = -Math.ceil(ry); y <= Math.ceil(ry); y++) {
    for (let x = -Math.ceil(rx); x <= Math.ceil(rx); x++) {
      if ((x * x) / (rx * rx) + (y * y) / (ry * ry) <= 1) {
        ctx.fillRect(Math.round(cx + x), Math.round(cy + y), 1, 1);
      }
    }
  }
}

function drawAnimeEye(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  irisDark: string,
  irisLight: string
) {
  // Upper lash curve
  px(ctx, x - 1, y - 1, 6, 1, '#26293a');
  px(ctx, x, y, 5, 1, '#26293a');
  // Sclera & iris
  px(ctx, x, y + 1, 5, 5, '#ffffff');
  px(ctx, x + 1, y + 1, 4, 5, irisDark);
  px(ctx, x + 1, y + 4, 3, 2, irisLight);
  // Crisp anime catchlights
  px(ctx, x + 1, y + 1, 2, 2, '#ffffff');
  px(ctx, x + 3, y + 4, 1, 1, '#fef9c3');
  // Lower rim
  px(ctx, x + 1, y + 6, 3, 1, '#b8836c');
}

function drawPortraitOnCanvas(ctx: CanvasRenderingContext2D, id: PixelPortraitId): void {
  ctx.clearRect(0, 0, 64, 64);

  const O = '#24293b';
  const skin = '#ffe6cf';
  const skinShade = '#f2c19c';
  const blush = '#f59e8d';

  if (id === 'hero') {
    // Back hair & Indigo-gold Adventurer Cloak
    ellipse(ctx, 32, 29, 17, 15, O);
    ellipse(ctx, 32, 29, 16, 14, '#8db2e3');
    // Cloak & shoulders
    ellipse(ctx, 32, 57, 19, 13, O);
    ellipse(ctx, 32, 58, 18, 12, '#284599');
    ellipse(ctx, 32, 58, 11, 10, '#3a62cc');
    // Gold collar trim & astral brooch
    px(ctx, 20, 46, 24, 3, '#e8b948');
    px(ctx, 22, 47, 20, 1, '#fde68a');
    px(ctx, 30, 48, 4, 4, '#38bdf8');
    px(ctx, 31, 49, 2, 2, '#e0f2fe');
    // Neck
    px(ctx, 29, 41, 6, 6, skinShade);
    // Face
    ellipse(ctx, 32, 30, 13, 12, O);
    ellipse(ctx, 32, 30, 12, 11, skin);
    px(ctx, 24, 38, 16, 2, skinShade);
    // Rosy anime cheeks
    px(ctx, 22, 34, 3, 2, blush);
    px(ctx, 39, 34, 3, 2, blush);
    // Smile
    px(ctx, 30, 38, 4, 1, '#c97b6b');
    // Eyes
    drawAnimeEye(ctx, 23, 29, '#1e40af', '#38bdf8');
    drawAnimeEye(ctx, 36, 29, '#1e40af', '#38bdf8');
    // Silver-sky layered hair & bangs
    ellipse(ctx, 32, 18, 16, 9, O);
    ellipse(ctx, 32, 19, 15, 8, '#dce9fa');
    ellipse(ctx, 32, 16, 12, 5, '#f2f7ff');
    // Side locks
    px(ctx, 16, 21, 5, 19, O);
    px(ctx, 17, 22, 4, 17, '#c6dcf7');
    px(ctx, 43, 21, 5, 19, O);
    px(ctx, 43, 22, 4, 17, '#c6dcf7');
    // Forehead bangs
    px(ctx, 20, 20, 5, 7, '#dce9fa');
    px(ctx, 26, 20, 5, 8, '#eef5ff');
    px(ctx, 32, 20, 6, 7, '#dce9fa');
    px(ctx, 39, 20, 5, 7, '#c6dcf7');
    // Golden star hairpin
    px(ctx, 38, 15, 6, 4, O);
    px(ctx, 39, 16, 4, 2, '#facc15');
    px(ctx, 40, 14, 2, 6, '#facc15');
    px(ctx, 40, 16, 2, 2, '#fef9c3');
    return;
  }

  if (id === 'elder_eldrin') {
    // Astral Gold Halo behind Elder
    ellipse(ctx, 32, 22, 21, 9, O);
    ellipse(ctx, 32, 22, 20, 8, '#d4a656');
    ellipse(ctx, 32, 22, 16, 5, 'rgba(0,0,0,0)');
    ctx.clearRect(17, 17, 30, 10);
    // Re-fill sky crest on top
    px(ctx, 29, 9, 6, 10, O);
    px(ctx, 30, 10, 4, 8, '#e8b948');
    px(ctx, 31, 12, 2, 4, '#38bdf8');
    // Robe
    ellipse(ctx, 32, 57, 19, 13, O);
    ellipse(ctx, 32, 58, 18, 12, '#4c3575');
    px(ctx, 27, 46, 10, 16, '#eab308');
    px(ctx, 29, 47, 6, 15, '#6d4ca8');
    // Face
    ellipse(ctx, 32, 30, 13, 12, O);
    ellipse(ctx, 32, 30, 12, 11, skin);
    px(ctx, 22, 34, 3, 2, blush);
    px(ctx, 39, 34, 3, 2, blush);
    drawAnimeEye(ctx, 23, 29, '#312e81', '#818cf8');
    drawAnimeEye(ctx, 36, 29, '#312e81', '#818cf8');
    // White-silver hair & beard
    ellipse(ctx, 32, 19, 15, 8, O);
    ellipse(ctx, 32, 20, 14, 7, '#e2e8f0');
    px(ctx, 17, 22, 4, 18, '#cbd5e1');
    px(ctx, 43, 22, 4, 18, '#cbd5e1');
    // Soft neat sage beard
    px(ctx, 25, 39, 14, 7, '#f1f5f9');
    px(ctx, 28, 46, 8, 5, '#cbd5e1');
    px(ctx, 30, 38, 4, 1, '#c97b6b');
    return;
  }

  if (id === 'blacksmith_kael') {
    // Broad blacksmith shoulders & leather apron
    ellipse(ctx, 32, 57, 21, 13, O);
    ellipse(ctx, 32, 58, 20, 12, '#8b4328');
    px(ctx, 22, 47, 20, 16, '#4d2b1b');
    px(ctx, 24, 48, 16, 2, '#94a3b8');
    px(ctx, 29, 41, 6, 6, skinShade);
    // Face
    ellipse(ctx, 32, 30, 13, 12, O);
    ellipse(ctx, 32, 30, 12, 11, '#f7d5b9');
    px(ctx, 22, 34, 3, 2, '#e58e7c');
    px(ctx, 39, 34, 3, 2, '#e58e7c');
    px(ctx, 29, 37, 6, 2, '#a95b4e');
    drawAnimeEye(ctx, 23, 29, '#92400e', '#f59e0b');
    drawAnimeEye(ctx, 36, 29, '#92400e', '#f59e0b');
    // Spiky slate-brown hair & forge bandana
    ellipse(ctx, 32, 18, 15, 8, O);
    ellipse(ctx, 32, 19, 14, 7, '#4e586e');
    px(ctx, 18, 21, 14, 4, '#b45309'); // headband
    px(ctx, 32, 21, 14, 4, '#d97706');
    px(ctx, 20, 24, 5, 4, '#64748b');
    px(ctx, 38, 24, 5, 4, '#64748b');
    return;
  }

  if (id === 'merchant_lyra') {
    // Emerald cloak + golden trim
    ellipse(ctx, 32, 57, 19, 13, O);
    ellipse(ctx, 32, 58, 18, 12, '#1f7a5c');
    px(ctx, 22, 47, 20, 3, '#f2c14e');
    px(ctx, 30, 50, 4, 4, '#fb7185');
    px(ctx, 29, 41, 6, 6, skinShade);
    // Face
    ellipse(ctx, 32, 30, 13, 12, O);
    ellipse(ctx, 32, 30, 12, 11, skin);
    px(ctx, 21, 34, 4, 2, blush);
    px(ctx, 39, 34, 4, 2, blush);
    px(ctx, 30, 37, 4, 2, '#d97b70');
    drawAnimeEye(ctx, 23, 29, '#047857', '#34d399');
    drawAnimeEye(ctx, 36, 29, '#047857', '#34d399');
    // Coral-peach anime hair + emerald beret
    ellipse(ctx, 32, 19, 16, 9, O);
    ellipse(ctx, 32, 20, 15, 8, '#f6a59d');
    px(ctx, 16, 22, 5, 19, O);
    px(ctx, 17, 23, 4, 17, '#f6a59d');
    px(ctx, 43, 22, 5, 19, O);
    px(ctx, 43, 23, 4, 17, '#f6a59d');
    // Beret
    ellipse(ctx, 28, 14, 11, 5, O);
    ellipse(ctx, 28, 14, 10, 4, '#248f6b');
    px(ctx, 22, 14, 4, 2, '#fde047');
    return;
  }

  // Ancient Guardian pixel portrait
  ellipse(ctx, 32, 57, 21, 13, O);
  ellipse(ctx, 32, 58, 20, 12, '#3b1c6e');
  px(ctx, 22, 46, 20, 3, '#eab308');
  ellipse(ctx, 32, 31, 13, 12, O);
  ellipse(ctx, 32, 31, 12, 11, '#26293d');
  // Glowing violet eyes & gold crown
  px(ctx, 23, 29, 5, 3, '#e879f9');
  px(ctx, 36, 29, 5, 3, '#e879f9');
  px(ctx, 24, 30, 2, 1, '#ffffff');
  px(ctx, 37, 30, 2, 1, '#ffffff');
  px(ctx, 18, 14, 4, 12, '#94a3b8');
  px(ctx, 42, 14, 4, 12, '#94a3b8');
  px(ctx, 24, 17, 16, 4, '#eab308');
  px(ctx, 30, 12, 4, 6, '#c084fc');
}

export function PixelPortrait({
  id,
  className = 'w-14 h-14',
}: {
  id: PixelPortraitId;
  className?: string;
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const c = canvasRef.current;
    if (!c) return;
    const ctx = c.getContext('2d');
    if (!ctx) return;
    ctx.imageSmoothingEnabled = false;
    drawPortraitOnCanvas(ctx, id);
  }, [id]);

  return (
    <canvas
      ref={canvasRef}
      width={64}
      height={64}
      className={className}
      style={{ imageRendering: 'pixelated' }}
    />
  );
}

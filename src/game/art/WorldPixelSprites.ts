import Phaser from 'phaser';
import { TILE_SIZE } from '../world/ElyndraMap';
import {
  makePixelCanvas,
  pxDot,
  pxEllipse,
  pxLine,
  pxOutlinedEllipse,
  pxRect,
  registerPixelSpriteSheet,
  registerPixelTexture,
} from './PixelArtRenderer';
import { generateHeroPixelSpriteSheet } from './PlayerPixelSprites';

export function generateAllPixelGameTextures(scene: Phaser.Scene): void {
  generatePixelTileTextures(scene);
  generateAutotileBorderTextures(scene);
  generateGroundDetailTextures(scene);
  generateHeroPixelSpriteSheet(scene);
  generatePixelNpcTextures(scene);
  generatePixelEnemySpriteSheets(scene);
  generatePixelPropTextures(scene);
  generatePixelVfxTextures(scene);
}

/* ============================================================================
 * 1. 32x32 HD PIXEL-ART WORLD TILES & ANIMATED CAUSTIC WATER / WATERFALLS
 * ==========================================================================*/
function generatePixelTileTextures(scene: Phaser.Scene): void {
  const s = TILE_SIZE; // 32
  const cols = 10;
  const [canvas, ctx] = makePixelCanvas(s * cols, s);

  // 0: GRASS - Soft sunlit sage-celadon meadow with organic grass tufts
  pxRect(ctx, 0, 0, s, s, '#73a07d');
  // Subtle organic ground variation (no harsh grid checker)
  pxRect(ctx, 2, 3, 7, 5, '#6b9775');
  pxRect(ctx, 18, 12, 8, 6, '#7ba784');
  pxRect(ctx, 6, 21, 9, 5, '#7ba784');
  pxRect(ctx, 21, 2, 6, 4, '#6b9775');
  // Crisp sunlit grass blade tufts
  const tufts = [
    [5, 8],
    [15, 5],
    [24, 15],
    [10, 23],
    [25, 26],
  ];
  for (const [tx, ty] of tufts) {
    pxRect(ctx, tx, ty, 1, 3, '#588263');
    pxRect(ctx, tx + 2, ty + 1, 1, 2, '#588263');
    pxDot(ctx, tx + 1, ty - 1, '#8fb995');
  }

  // 1: PATH - Warm sandy cream-ochre path with subtle grain & pebbles
  pxRect(ctx, s, 0, s, s, '#cbb48d');
  pxRect(ctx, s + 3, 4, 8, 5, '#d5bf9a');
  pxRect(ctx, s + 17, 14, 10, 6, '#d5bf9a');
  pxRect(ctx, s + 6, 22, 9, 5, '#c1a87f');
  pxRect(ctx, s + 20, 4, 6, 4, '#c1a87f');
  pxDot(ctx, s + 8, 9, '#e0ccb0');
  pxDot(ctx, s + 22, 20, '#e0ccb0');
  pxDot(ctx, s + 13, 18, '#b39870');
  pxDot(ctx, s + 26, 9, '#b39870');

  // 2: WATER (static fallback frame 0)
  drawWaterTileFrame(ctx, 2 * s, 0);

  // 3: BRIDGE - Warm oak wooden plank bridge over cerulean caustic water
  drawWaterTileFrame(ctx, 3 * s, 0);
  pxRect(ctx, 3 * s + 1, 0, s - 2, s, '#302520');
  pxRect(ctx, 3 * s + 2, 0, s - 4, s, '#8c5d38');
  for (let py = 0; py < s; py += 6) {
    pxRect(ctx, 3 * s + 3, py, s - 6, 5, py % 12 === 0 ? '#a87449' : '#96653d');
    pxRect(ctx, 3 * s + 3, py + 5, s - 6, 1, '#4d311c');
    pxDot(ctx, 3 * s + 5, py + 2, '#cbd5e1');
    pxDot(ctx, 3 * s + s - 6, py + 2, '#cbd5e1');
  }
  pxRect(ctx, 3 * s, 0, 3, s, '#734a2b');
  pxRect(ctx, 3 * s + s - 3, 0, 3, s, '#734a2b');
  pxRect(ctx, 3 * s + 1, 0, 1, s, '#c48f5c');
  pxRect(ctx, 3 * s + s - 2, 0, 1, s, '#c48f5c');

  // 4: COBBLESTONE - Airy sunlit medieval village pavers
  const cox = 4 * s;
  pxRect(ctx, cox, 0, s, s, '#636c7a');
  const cobbles = [
    [1, 1, 14, 13],
    [17, 1, 14, 13],
    [1, 16, 18, 14],
    [21, 16, 10, 14],
  ];
  for (const [bx, by, bw, bh] of cobbles) {
    pxRect(ctx, cox + bx, by, bw, bh, '#8c96a6');
    pxRect(ctx, cox + bx, by, bw, 2, '#a7b2c2');
    pxRect(ctx, cox + bx, by + bh - 1, bw, 1, '#525a66');
  }

  // 5: RUIN_FLOOR - Dusty twilight lavender-slate stone slabs with runes
  const rox = 5 * s;
  pxRect(ctx, rox, 0, s, s, '#2e334a');
  pxRect(ctx, rox + 1, 1, 14, 14, '#474d6b');
  pxRect(ctx, rox + 17, 1, 14, 14, '#4d5475');
  pxRect(ctx, rox + 1, 17, 14, 14, '#4d5475');
  pxRect(ctx, rox + 17, 17, 14, 14, '#454b69');
  pxRect(ctx, rox + 2, 2, 12, 1, '#687199');
  pxRect(ctx, rox + 18, 2, 12, 1, '#687199');
  pxDot(ctx, rox + 8, 8, '#7dd3fc');
  pxDot(ctx, rox + 24, 24, '#c084fc');

  // 6: WALL_TREE - Sunlit dense forest border canopy
  const tox = 6 * s;
  pxRect(ctx, tox, 0, s, s, '#2f573d');
  pxEllipse(ctx, tox + 16, 17, 14, 13, '#3c704e');
  pxEllipse(ctx, tox + 14, 14, 10, 9, '#518f64');
  pxEllipse(ctx, tox + 12, 11, 5, 4, '#76b885');

  // 7: WALL_ROCK - Dusty cool slate rock cliff matching reference top-right bluff
  const wrox = 7 * s;
  pxRect(ctx, wrox, 0, s, s, '#303744');
  pxRect(ctx, wrox + 1, 1, 30, 20, '#6e7b8d');
  pxRect(ctx, wrox + 1, 21, 30, 10, '#4c5767');
  pxRect(ctx, wrox + 2, 2, 28, 3, '#8896a8');
  pxRect(ctx, wrox + 4, 21, 24, 1, '#3b4454');
  pxRect(ctx, wrox + 5, 6, 7, 3, '#7da885');

  // 8: WALL_RUIN - Carved twilight slate monolith
  const rwox = 8 * s;
  pxRect(ctx, rwox, 0, s, s, '#222638');
  pxRect(ctx, rwox + 1, 1, 30, 21, '#444b69');
  pxRect(ctx, rwox + 1, 22, 30, 9, '#31364f');
  pxRect(ctx, rwox + 2, 2, 28, 2, '#69739c');
  pxRect(ctx, rwox + 12, 8, 8, 8, '#26293d');
  pxRect(ctx, rwox + 14, 10, 4, 4, '#c084fc');

  // 9: ARENA_FLOOR - Gilded eclipse sanctuary tile
  const aox = 9 * s;
  pxRect(ctx, aox, 0, s, s, '#201a38');
  pxRect(ctx, aox + 1, 1, 30, 30, '#2d244d');
  pxRect(ctx, aox + 2, 2, 28, 1, '#c9a14a');
  pxRect(ctx, aox + 2, 29, 28, 1, '#c9a14a');
  pxRect(ctx, aox + 14, 14, 4, 4, '#6b21a8');
  pxDot(ctx, aox + 15, 15, '#fde047');

  registerPixelSpriteSheet(scene, 'world_tiles', canvas, s, s);

  // Animated 4-frame Caustic Water SpriteSheet (32x32 x 4)
  const [wCanvas, wCtx] = makePixelCanvas(s * 4, s);
  for (let f = 0; f < 4; f++) {
    drawWaterTileFrame(wCtx, f * s, f);
  }
  registerPixelSpriteSheet(scene, 'water_anim_sheet', wCanvas, s, s);

  // Animated 4-frame Waterfall Sheet (32x64 x 4)
  const [wfCanvas, wfCtx] = makePixelCanvas(s * 4, s * 2);
  for (let f = 0; f < 4; f++) {
    const ox = f * s;
    pxRect(wfCtx, ox + 2, 0, s - 4, s * 2, '#3d79ab');
    pxRect(wfCtx, ox + 5, 0, s - 10, s * 2, '#5998c8');
    for (let y = 0; y < s * 2; y += 8) {
      const sy = (y + f * 4) % (s * 2);
      pxRect(wfCtx, ox + 7, sy, 4, 5, '#8bc5eb');
      pxRect(wfCtx, ox + 17, (sy + 3) % (s * 2), 5, 4, '#bfe7fb');
      pxRect(wfCtx, ox + 12, (sy + 6) % (s * 2), 3, 4, '#f0f9ff');
    }
    const foamW = 10 + (f % 2) * 4;
    pxEllipse(wfCtx, ox + 16, s * 2 - 5, foamW, 4, '#bce7fb');
    pxEllipse(wfCtx, ox + 16, s * 2 - 4, foamW - 3, 2.5, '#f0f9ff');
  }
  registerPixelSpriteSheet(scene, 'waterfall_sheet', wfCanvas, s, s * 2);
}

/**
 * Seamless 32x32 cerulean fish-scale / scalloped caustic water tile.
 * Uses periodic 16px wave cells so adjacent tiles connect cleanly with zero seams.
 */
function drawWaterTileFrame(ctx: CanvasRenderingContext2D, ox: number, frame: number): void {
  const s = TILE_SIZE;
  pxRect(ctx, ox, 0, s, s, '#5998c8');

  const phaseX = frame === 1 ? 1 : frame === 3 ? -1 : 0;
  const phaseY = frame >= 2 ? 1 : 0;

  for (let ly = 0; ly < s; ly++) {
    for (let lx = 0; lx < s; lx++) {
      // Staggered 16x12 wave cells creating organic interconnected caustic loops
      const row = Math.floor(((ly + phaseY + s) % s) / 10);
      const xShift = (row % 2) * 8 + phaseX;
      const cx = ((lx + xShift + s) % 16) - 8;
      const cy = ((ly + phaseY + s) % 10) - 5;
      const d = (cx * cx) / 52 + (cy * cy) / 22;

      if (d >= 0.68 && d <= 1.05) {
        pxDot(ctx, ox + lx, ly, '#7cb7e0');
      }
      if (d >= 0.85 && d <= 0.98 && cy > 0) {
        pxDot(ctx, ox + lx, ly, '#a5d8f6');
      }
    }
  }
}

/* ============================================================================
 * 1B. AUTOTILE BORDER OVERLAYS (ORGANIC PATH GRASS + ROCKY SHORE + FOAM)
 * ==========================================================================*/
function generateAutotileBorderTextures(scene: Phaser.Scene): void {
  const s = TILE_SIZE; // 32

  // 1. Organic Grass Fringes encroaching on sandy PATH borders
  const pathEdgeHeights = [3, 4, 2, 5, 4, 3, 2, 4, 5, 3, 2, 4, 3, 5, 4, 2, 3, 4, 5, 3, 2, 3, 4, 3, 2, 4, 5, 3, 2, 4, 3, 3];
  const makePathEdge = (key: string, side: 'n' | 's' | 'w' | 'e') => {
    const [c, ctx] = makePixelCanvas(s, s);
    for (let i = 0; i < s; i++) {
      const depth = pathEdgeHeights[i % pathEdgeHeights.length];
      for (let d = 0; d < depth; d++) {
        const col = d === depth - 1 && i % 3 === 0 ? '#5c8566' : d === 0 ? '#6b9775' : '#73a07d';
        if (side === 'n') pxDot(ctx, i, d, col);
        else if (side === 's') pxDot(ctx, i, s - 1 - d, col);
        else if (side === 'w') pxDot(ctx, d, i, col);
        else pxDot(ctx, s - 1 - d, i, col);
      }
      // Little protruding grass blade tips
      if (i % 7 === 2) {
        if (side === 'n') pxDot(ctx, i, depth, '#87b08e');
        else if (side === 's') pxDot(ctx, i, s - 1 - depth, '#87b08e');
        else if (side === 'w') pxDot(ctx, depth, i, '#87b08e');
        else pxDot(ctx, s - 1 - depth, i, '#87b08e');
      }
    }
    registerPixelTexture(scene, key, c);
  };
  makePathEdge('autotile_path_n', 'n');
  makePathEdge('autotile_path_s', 's');
  makePathEdge('autotile_path_w', 'w');
  makePathEdge('autotile_path_e', 'e');

  // Corner grass rounding patches when two perpendicular sides of PATH border GRASS
  const makePathCorner = (key: string, cx: number, cy: number) => {
    const [c, ctx] = makePixelCanvas(s, s);
    for (let y = 0; y < s; y++) {
      for (let x = 0; x < s; x++) {
        const dist = Math.hypot(x - cx, y - cy);
        if (dist <= 6.5) {
          pxDot(ctx, x, y, dist > 5 ? '#5c8566' : '#73a07d');
        }
      }
    }
    registerPixelTexture(scene, key, c);
  };
  makePathCorner('autotile_path_nw', 0, 0);
  makePathCorner('autotile_path_ne', s - 1, 0);
  makePathCorner('autotile_path_sw', 0, s - 1);
  makePathCorner('autotile_path_se', s - 1, s - 1);

  // 2. Stepped Warm-Brown Rocky Shoreline Bank + Crisp Ice-White Water Foam
  const shoreWave = [6, 7, 7, 6, 5, 5, 6, 7, 8, 7, 6, 5, 5, 6, 6, 7, 7, 6, 5, 6, 7, 8, 7, 6, 5, 5, 6, 7, 7, 6, 5, 6];
  const makeShoreEdge = (key: string, side: 'n' | 's' | 'w' | 'e') => {
    const [c, ctx] = makePixelCanvas(s, s);
    for (let i = 0; i < s; i++) {
      const bankW = shoreWave[i % shoreWave.length];
      for (let d = 0; d < bankW + 3; d++) {
        let col = '';
        if (d < 2) col = '#9e8473'; // warm upper rim
        else if (d < bankW - 1) col = (i + d) % 4 === 0 ? '#6a5649' : '#876f60'; // earthy bank
        else if (d === bankW - 1) col = '#2d2528'; // crisp 1px dark shore outline
        else if (d === bankW || (d === bankW + 1 && i % 2 === 0)) col = '#bce7fb'; // ice-white foam
        else if (d === bankW + 1 || (d === bankW + 2 && i % 3 === 1)) col = '#8cc9ed'; // soft foam fringe

        if (!col) continue;
        if (side === 'n') pxDot(ctx, i, d, col);
        else if (side === 's') pxDot(ctx, i, s - 1 - d, col);
        else if (side === 'w') pxDot(ctx, d, i, col);
        else pxDot(ctx, s - 1 - d, i, col);
      }
    }
    registerPixelTexture(scene, key, c);
  };
  makeShoreEdge('autotile_shore_n', 'n');
  makeShoreEdge('autotile_shore_s', 's');
  makeShoreEdge('autotile_shore_w', 'w');
  makeShoreEdge('autotile_shore_e', 'e');

  // Convex diagonal corner shore caps
  const makeShoreCorner = (key: string, cx: number, cy: number) => {
    const [c, ctx] = makePixelCanvas(s, s);
    for (let y = 0; y < s; y++) {
      for (let x = 0; x < s; x++) {
        const dist = Math.hypot(x - cx, y - cy);
        if (dist <= 5) pxDot(ctx, x, y, '#876f60');
        else if (dist <= 6.2) pxDot(ctx, x, y, '#2d2528');
        else if (dist <= 7.8) pxDot(ctx, x, y, '#bce7fb');
      }
    }
    registerPixelTexture(scene, key, c);
  };
  makeShoreCorner('autotile_shore_nw', 0, 0);
  makeShoreCorner('autotile_shore_ne', s - 1, 0);
  makeShoreCorner('autotile_shore_sw', 0, s - 1);
  makeShoreCorner('autotile_shore_se', s - 1, s - 1);
}

/* ============================================================================
 * 2. GROUND DETAILS (OUTLINED WILDFLOWERS, CLOVER, PEBBLES, MOSS, RUNES)
 * ==========================================================================*/
function generateGroundDetailTextures(scene: Phaser.Scene): void {
  const makeDetail = (key: string, fn: (ctx: CanvasRenderingContext2D) => void) => {
    const [c, ctx] = makePixelCanvas(32, 32);
    fn(ctx);
    registerPixelTexture(scene, key, c);
  };

  makeDetail('detail_flower_blue', (ctx) => {
    // Outlined sky-blue meadow wildflowers
    pxRect(ctx, 6, 15, 6, 5, '#24293b');
    pxRect(ctx, 7, 16, 4, 3, '#2d6a4f');
    pxRect(ctx, 6, 12, 6, 5, '#24293b');
    pxRect(ctx, 7, 13, 4, 3, '#60a5fa');
    pxDot(ctx, 8, 14, '#fef08a');

    pxRect(ctx, 19, 8, 6, 5, '#24293b');
    pxRect(ctx, 20, 9, 4, 3, '#2d6a4f');
    pxRect(ctx, 19, 5, 6, 5, '#24293b');
    pxRect(ctx, 20, 6, 4, 3, '#93c5fd');
    pxDot(ctx, 21, 7, '#ffffff');
  });

  makeDetail('detail_flower_gold', (ctx) => {
    // Bright outlined golden wildflowers matching top-center of reference screenshot
    pxRect(ctx, 9, 17, 8, 6, '#24293b');
    pxRect(ctx, 10, 18, 6, 4, '#2d6a4f');
    pxRect(ctx, 8, 12, 6, 6, '#24293b');
    pxRect(ctx, 9, 13, 4, 4, '#facc15');
    pxDot(ctx, 10, 14, '#fef08a');
    pxRect(ctx, 14, 14, 6, 5, '#24293b');
    pxRect(ctx, 15, 15, 4, 3, '#eab308');
    pxDot(ctx, 16, 16, '#fef9c3');
  });

  makeDetail('detail_clover', (ctx) => {
    pxRect(ctx, 6, 10, 4, 2, '#477a58');
    pxRect(ctx, 7, 9, 2, 4, '#477a58');
    pxDot(ctx, 7, 10, '#8fb995');
    pxRect(ctx, 20, 21, 4, 2, '#477a58');
    pxRect(ctx, 21, 20, 2, 4, '#477a58');
  });

  makeDetail('detail_pebbles', (ctx) => {
    pxRect(ctx, 8, 11, 6, 5, '#303744');
    pxRect(ctx, 9, 12, 4, 3, '#7b8798');
    pxRect(ctx, 10, 12, 2, 1, '#a3b0c2');
    pxRect(ctx, 20, 19, 5, 4, '#303744');
    pxRect(ctx, 21, 20, 3, 2, '#647082');
  });

  makeDetail('detail_moss', (ctx) => {
    pxEllipse(ctx, 15, 17, 6, 3, 'rgba(67, 122, 86, 0.45)');
    pxEllipse(ctx, 13, 16, 3, 2, 'rgba(143, 185, 149, 0.42)');
  });

  makeDetail('detail_rune_decal', (ctx) => {
    pxRect(ctx, 11, 11, 10, 10, 'rgba(56, 189, 248, 0.18)');
    pxRect(ctx, 15, 9, 2, 14, 'rgba(168, 85, 247, 0.35)');
    pxRect(ctx, 9, 15, 14, 2, 'rgba(56, 189, 248, 0.35)');
  });
}

/* ============================================================================
 * 3. PIXEL-ART NPCS (48x64 x 2 frames idle breathing)
 * ==========================================================================*/
function generatePixelNpcTextures(scene: Phaser.Scene): void {
  const drawNpcSheet = (
    key: string,
    robe: string,
    robeHi: string,
    trim: string,
    hair: string,
    prop: 'staff' | 'hammer' | 'pack'
  ) => {
    const fw = 48;
    const fh = 64;
    const [canvas, ctx] = makePixelCanvas(fw * 2, fh);

    for (let f = 0; f < 2; f++) {
      const ox = f * fw;
      const bob = f === 1 ? -1 : 0;
      const cx = ox + 24;
      const footY = 57 + bob;

      pxEllipse(ctx, ox + 24, 58, 9.5, 3, 'rgba(20, 28, 42, 0.34)');

      // Robe / Tunic with crisp #24293b outline
      pxRect(ctx, cx - 9, footY - 26, 18, 25, '#24293b');
      pxRect(ctx, cx - 8, footY - 25, 16, 23, robe);
      pxRect(ctx, cx - 5, footY - 25, 10, 12, robeHi);
      pxRect(ctx, cx - 8, footY - 5, 16, 2, trim);
      pxRect(ctx, cx - 2, footY - 24, 4, 20, trim);

      // Chibi Anime Head with rosy cheek blush
      const hy = footY - 35;
      pxEllipse(ctx, cx, hy, 10, 9, '#24293b');
      pxEllipse(ctx, cx, hy, 9, 8, '#ffe6cf');
      pxRect(ctx, cx - 5, hy - 1, 3, 3, '#24293b');
      pxRect(ctx, cx + 2, hy - 1, 3, 3, '#24293b');
      pxDot(ctx, cx - 5, hy - 1, '#ffffff');
      pxDot(ctx, cx + 2, hy - 1, '#ffffff');
      pxRect(ctx, cx - 7, hy + 3, 2, 1, '#f59e8d');
      pxRect(ctx, cx + 5, hy + 3, 2, 1, '#f59e8d');

      // Hair
      pxEllipse(ctx, cx, hy - 4, 10.5, 6.8, '#24293b');
      pxEllipse(ctx, cx, hy - 4, 9.5, 5.8, hair);
      pxRect(ctx, cx - 9, hy - 3, 3, 7, hair);
      pxRect(ctx, cx + 6, hy - 3, 3, 7, hair);

      if (prop === 'staff') {
        pxRect(ctx, cx - 4, hy + 4, 8, 5, '#e2e8f0');
        pxRect(ctx, cx - 2, hy + 8, 4, 3, '#cbd5e1');
        pxRect(ctx, cx - 13, footY - 38, 3, 37, '#6e4226');
        pxRect(ctx, cx - 15, footY - 43, 7, 7, '#e8b948');
        pxRect(ctx, cx - 14, footY - 42, 5, 5, '#fef08a');
      } else if (prop === 'hammer') {
        pxRect(ctx, cx - 6, footY - 19, 12, 16, '#4d2b1b');
        pxRect(ctx, cx + 10, footY - 26, 3, 18, '#7a4424');
        pxRect(ctx, cx + 7, footY - 30, 9, 6, '#94a3b8');
        pxRect(ctx, cx + 8, footY - 29, 7, 2, '#e2e8f0');
      } else {
        pxRect(ctx, cx - 12, footY - 22, 5, 11, '#7a4424');
        pxRect(ctx, cx - 11, footY - 20, 3, 3, '#34d399');
        pxRect(ctx, cx + 7, footY - 19, 4, 5, '#f2c14e');
      }
    }
    registerPixelSpriteSheet(scene, key, canvas, fw, fh);
  };

  drawNpcSheet('npc_elder', '#4c3575', '#6d4ca8', '#e8b948', '#e2e8f0', 'staff');
  drawNpcSheet('npc_blacksmith', '#8b4328', '#a85232', '#94a3b8', '#4e586e', 'hammer');
  drawNpcSheet('npc_merchant', '#1f7a5c', '#299672', '#f2c14e', '#f6a59d', 'pack');
}

/* ============================================================================
 * 4. PIXEL-ART ENEMIES:
 *    - Regular (48x64 x 4): Wolf, Alpha Wolf, Goblin, Skeleton
 *    - Elite (64x80 x 4): Shadow Knight, Void Stalker
 *    - Boss (96x112 x 4): Ancient Guardian
 * ==========================================================================*/
function generatePixelEnemySpriteSheets(scene: Phaser.Scene): void {
  // Regular 48x64: Corrupted Wolf & Crimson Alpha Wolf
  const drawWolf = (key: string, bodyDark: string, bodyMid: string, crestCol: string, eyeCol: string) => {
    const fw = 48;
    const fh = 64;
    const [canvas, ctx] = makePixelCanvas(fw * 4, fh);
    for (let f = 0; f < 4; f++) {
      const ox = f * fw;
      const stride = f === 1 ? -3 : f === 2 ? 3 : 0;
      const lunge = f === 3 ? 4 : 0;
      const cx = ox + 24 + lunge;
      const fy = 56;
      pxEllipse(ctx, ox + 24, 58, 12, 4, 'rgba(3, 7, 18, 0.5)');
      // Tail
      pxLine(ctx, cx - 10, fy - 12, cx - 17, fy - 20 + stride, bodyDark, 3);
      // Legs
      pxRect(ctx, cx - 9 + stride, fy - 9, 4, 9, bodyDark);
      pxRect(ctx, cx + 4 - stride, fy - 9, 4, 9, bodyDark);
      // Body
      pxOutlinedEllipse(ctx, cx - 1, fy - 13, 12, 7, bodyMid, '#090d22');
      // Dorsal crystals
      pxRect(ctx, cx - 6, fy - 22, 3, 5, crestCol);
      pxRect(ctx, cx - 1, fy - 24, 3, 6, crestCol);
      // Head & Fangs
      pxOutlinedEllipse(ctx, cx + 9, fy - 17, 6, 5, bodyMid, '#090d22');
      pxRect(ctx, cx + 6, fy - 25, 3, 4, bodyDark);
      pxRect(ctx, cx + 13, fy - 17, 6, 4, bodyDark);
      pxDot(ctx, cx + 16, fy - 14, '#ffffff');
      pxRect(ctx, cx + 10, fy - 19, 3, 2, eyeCol);
    }
    registerPixelSpriteSheet(scene, key, canvas, fw, fh);
  };
  drawWolf('corrupted_wolf_sheet', '#1e1b4b', '#3b3296', '#c084fc', '#fb7185');
  drawWolf('crimson_alpha_wolf_sheet', '#3b0a1c', '#7f1d3a', '#fb7185', '#fde047');

  // Regular 48x64: Forest Goblin
  {
    const fw = 48;
    const fh = 64;
    const [canvas, ctx] = makePixelCanvas(fw * 4, fh);
    for (let f = 0; f < 4; f++) {
      const ox = f * fw;
      const bob = f === 1 ? -2 : f === 2 ? 1 : 0;
      const cx = ox + 24;
      const fy = 57 + bob;
      pxEllipse(ctx, ox + 24, 58, 10, 3.5, 'rgba(3, 7, 18, 0.48)');
      pxRect(ctx, cx - 6, fy - 9, 4, 9, '#14532d');
      pxRect(ctx, cx + 2, fy - 9, 4, 9, '#14532d');
      pxRect(ctx, cx - 8, fy - 23, 16, 15, '#0f172a');
      pxRect(ctx, cx - 7, fy - 22, 14, 13, '#78350f');
      pxRect(ctx, cx - 7, fy - 14, 14, 2, '#451a03');
      pxOutlinedEllipse(ctx, cx, fy - 30, 8, 7, '#16a34a', '#0f172a');
      // Pointy ears
      pxRect(ctx, cx - 13, fy - 33, 5, 3, '#16a34a');
      pxRect(ctx, cx + 8, fy - 33, 5, 3, '#16a34a');
      pxRect(ctx, cx - 4, fy - 31, 2, 2, '#facc15');
      pxRect(ctx, cx + 2, fy - 31, 2, 2, '#facc15');
      // Club
      const clubTilt = f === 3 ? 6 : -3;
      pxLine(ctx, cx + 9, fy - 18, cx + 13 + clubTilt, fy - 30 + (f === 3 ? 14 : 0), '#92400e', 4);
      pxDot(ctx, cx + 13 + clubTilt, fy - 29 + (f === 3 ? 14 : 0), '#cbd5e1');
    }
    registerPixelSpriteSheet(scene, 'forest_goblin_sheet', canvas, fw, fh);
  }

  // Regular 48x64: Arcane Skeleton
  {
    const fw = 48;
    const fh = 64;
    const [canvas, ctx] = makePixelCanvas(fw * 4, fh);
    for (let f = 0; f < 4; f++) {
      const ox = f * fw;
      const hover = f === 1 ? -2 : f === 3 ? 1 : 0;
      const cx = ox + 24;
      const fy = 56 + hover;
      pxEllipse(ctx, ox + 24, 58, 10, 3.5, 'rgba(3, 7, 18, 0.45)');
      // Purple arcane robe
      pxRect(ctx, cx - 9, fy - 24, 18, 22, '#0f0720');
      pxRect(ctx, cx - 8, fy - 23, 16, 20, '#3b0764');
      pxRect(ctx, cx - 8, fy - 6, 16, 2, '#eab308');
      // Skull
      pxOutlinedEllipse(ctx, cx, fy - 32, 7, 7, '#e2e8f0', '#1e293b');
      pxRect(ctx, cx - 4, fy - 33, 2, 2, '#c084fc');
      pxRect(ctx, cx + 2, fy - 33, 2, 2, '#c084fc');
      // Staff + pulsing orb
      pxRect(ctx, cx + 10, fy - 36, 2, 33, '#94a3b8');
      pxEllipse(ctx, cx + 11, fy - 38, f >= 2 ? 4.5 : 3.5, f >= 2 ? 4.5 : 3.5, '#a855f7');
      pxRect(ctx, cx + 10, fy - 39, 2, 2, '#fdf4ff');
    }
    registerPixelSpriteSheet(scene, 'arcane_skeleton_sheet', canvas, fw, fh);
  }

  // Elite 64x80: Shadow Knight
  {
    const fw = 64;
    const fh = 80;
    const [canvas, ctx] = makePixelCanvas(fw * 4, fh);
    for (let f = 0; f < 4; f++) {
      const ox = f * fw;
      const bob = f === 1 ? -2 : f === 2 ? 2 : 0;
      const cx = ox + 32;
      const fy = 72 + bob;
      pxEllipse(ctx, ox + 32, 74, 15, 5, 'rgba(3, 7, 18, 0.56)');
      // Dark cloak & heavy obsidian plate
      pxRect(ctx, cx - 14, fy - 34, 28, 30, '#1e1b4b');
      pxRect(ctx, cx - 11, fy - 36, 22, 26, '#0f172a');
      pxRect(ctx, cx - 10, fy - 35, 20, 24, '#334155');
      pxRect(ctx, cx - 8, fy - 24, 16, 3, '#9333ea');
      // Greaves
      pxRect(ctx, cx - 8, fy - 12, 6, 12, '#1e293b');
      pxRect(ctx, cx + 2, fy - 12, 6, 12, '#1e293b');
      // Horned Helm
      pxOutlinedEllipse(ctx, cx, fy - 45, 9, 8, '#1e293b', '#64748b');
      pxRect(ctx, cx - 12, fy - 56, 4, 8, '#cbd5e1');
      pxRect(ctx, cx + 8, fy - 56, 4, 8, '#cbd5e1');
      pxRect(ctx, cx - 5, fy - 46, 3, 2, '#e879f9');
      pxRect(ctx, cx + 2, fy - 46, 3, 2, '#e879f9');
      // Tower Shield
      pxRect(ctx, cx - 18, fy - 34, 8, 18, '#312e81');
      pxRect(ctx, cx - 18, fy - 34, 8, 2, '#eab308');
      // Dark Greatsword
      const swTilt = f === 2 ? -8 : f === 3 ? 10 : 0;
      pxLine(ctx, cx + 13, fy - 22, cx + 16 + swTilt, fy - 48 + (f === 3 ? 28 : 0), '#c084fc', 4);
      pxLine(ctx, cx + 13, fy - 22, cx + 16 + swTilt, fy - 48 + (f === 3 ? 28 : 0), '#64748b', 2);
      pxRect(ctx, cx + 10, fy - 23, 7, 2, '#eab308');
    }
    registerPixelSpriteSheet(scene, 'shadow_knight_sheet', canvas, fw, fh);
  }

  // Elite 64x80: Void Stalker
  {
    const fw = 64;
    const fh = 80;
    const [canvas, ctx] = makePixelCanvas(fw * 4, fh);
    for (let f = 0; f < 4; f++) {
      const ox = f * fw;
      const hover = f === 1 ? -3 : f === 3 ? 2 : 0;
      const cx = ox + 32 + (f === 3 ? 4 : 0);
      const fy = 71 + hover;
      pxEllipse(ctx, ox + 32, 74, 13, 4.5, 'rgba(3, 7, 18, 0.48)');
      // Tattered shadow assassin cloak
      pxRect(ctx, cx - 11, fy - 34, 22, 28, '#171130');
      pxRect(ctx, cx - 13, fy - 10, 5, 6, '#3b0764');
      pxRect(ctx, cx + 8, fy - 10, 5, 6, '#3b0764');
      pxRect(ctx, cx - 2, fy - 8, 4, 6, '#7e22ce');
      // Hood
      pxOutlinedEllipse(ctx, cx, fy - 42, 8, 8, '#0f0a21', '#7e22ce');
      pxRect(ctx, cx - 4, fy - 43, 3, 2, '#22d3ee');
      pxRect(ctx, cx + 1, fy - 43, 3, 2, '#22d3ee');
      // Twin plasma daggers
      const lunge = f === 3 ? 7 : 0;
      pxLine(ctx, cx - 11, fy - 22, cx - 18 - lunge, fy - 14, '#38bdf8', 3);
      pxLine(ctx, cx + 11, fy - 22, cx + 18 + lunge, fy - 14, '#22d3ee', 3);
    }
    registerPixelSpriteSheet(scene, 'void_stalker_sheet', canvas, fw, fh);
  }

  // Boss 96x112: Ancient Guardian
  {
    const fw = 96;
    const fh = 112;
    const [canvas, ctx] = makePixelCanvas(fw * 4, fh);
    for (let f = 0; f < 4; f++) {
      const ox = f * fw;
      const lift = f === 2 ? -4 : f === 3 ? 3 : f === 1 ? -1 : 0;
      const cx = ox + 48;
      const fy = 102 + lift;
      pxEllipse(ctx, ox + 48, 105, 28, 9, 'rgba(2, 6, 23, 0.6)');
      // Royal tattered violet eclipse mantle
      pxRect(ctx, cx - 26, fy - 52, 52, 44, '#2e1065');
      // Greaves
      pxRect(ctx, cx - 16, fy - 20, 10, 20, '#1e1b4b');
      pxRect(ctx, cx + 6, fy - 20, 10, 20, '#1e1b4b');
      pxRect(ctx, cx - 16, fy - 20, 10, 2, '#eab308');
      pxRect(ctx, cx + 6, fy - 20, 10, 2, '#eab308');
      // Obsidian & gold armor torso
      pxRect(ctx, cx - 22, fy - 56, 44, 38, '#0f172a');
      pxRect(ctx, cx - 20, fy - 54, 40, 34, '#1e293b');
      pxRect(ctx, cx - 22, fy - 56, 44, 3, '#eab308');
      pxRect(ctx, cx - 22, fy - 21, 44, 3, '#eab308');
      // Spiked Pauldrons
      pxOutlinedEllipse(ctx, cx - 24, fy - 48, 10, 8, '#334155', '#eab308');
      pxOutlinedEllipse(ctx, cx + 24, fy - 48, 10, 8, '#334155', '#eab308');
      // Faceted Eclipse Core
      const coreCol = f === 2 ? '#fb7185' : '#a855f7';
      pxEllipse(ctx, cx, fy - 38, 7, 9, coreCol);
      pxRect(ctx, cx - 2, fy - 41, 4, 6, '#fdf4ff');
      // Horned Crown Helm
      pxOutlinedEllipse(ctx, cx, fy - 69, 12, 11, '#1e293b', '#eab308');
      pxRect(ctx, cx - 18, fy - 86, 6, 14, '#64748b');
      pxRect(ctx, cx + 12, fy - 86, 6, 14, '#64748b');
      pxRect(ctx, cx - 6, fy - 70, 4, 3, f === 2 ? '#fb7185' : '#c084fc');
      pxRect(ctx, cx + 2, fy - 70, 4, 3, f === 2 ? '#fb7185' : '#c084fc');
      // Giant Rune Halberd
      const halSwing = f === 2 ? -10 : f === 3 ? 16 : 0;
      pxLine(ctx, cx + 26, fy - 12, cx + 29 + halSwing, fy - 86 + (f === 3 ? 34 : 0), '#475569', 4);
      pxRect(ctx, cx + 29 + halSwing, fy - 82 + (f === 3 ? 34 : 0), 14, 18, '#7e22ce');
      pxRect(ctx, cx + 31 + halSwing, fy - 80 + (f === 3 ? 34 : 0), 10, 3, '#e9d5ff');
    }
    registerPixelSpriteSheet(scene, 'ancient_guardian_sheet', canvas, fw, fh);
  }
}

/* ============================================================================
 * 5. PIXEL-ART ENVIRONMENT PROPS (SPLIT BASE + OCCLUDED UPPER CANOPY/ROOF)
 * ==========================================================================*/
function generatePixelPropTextures(scene: Phaser.Scene): void {
  // 1a. Tree Base (80x96, warm cinnamon-oak trunk) & 1b. Sunlit Meadow Canopy
  {
    const [bC, bX] = makePixelCanvas(80, 96);
    pxEllipse(bX, 40, 86, 20, 7, 'rgba(20, 28, 42, 0.3)');
    pxRect(bX, 32, 54, 16, 33, '#2d221c');
    pxRect(bX, 34, 54, 12, 32, '#6b4428');
    pxRect(bX, 36, 56, 4, 28, '#8a5937');
    pxRect(bX, 29, 82, 22, 5, '#593720');
    registerPixelTexture(scene, 'prop_tree_base', bC);

    const [tC, tX] = makePixelCanvas(80, 96);
    pxOutlinedEllipse(tX, 40, 42, 26, 22, '#3a7551', '#24293b');
    pxEllipse(tX, 28, 36, 17, 15, '#4b8f64');
    pxEllipse(tX, 52, 37, 16, 14, '#44855c');
    pxEllipse(tX, 40, 26, 20, 16, '#5ca676');
    pxEllipse(tX, 35, 21, 10, 6, '#8fd19e');
    registerPixelTexture(scene, 'prop_tree_top', tC);
  }

  // 2a. Crystal Tree Base & 2b. Crystal Tree Canopy
  {
    const [bC, bX] = makePixelCanvas(80, 96);
    pxEllipse(bX, 40, 86, 20, 7, 'rgba(20, 28, 42, 0.3)');
    pxRect(bX, 34, 55, 12, 31, '#362d4d');
    pxRect(bX, 36, 56, 6, 29, '#534778');
    registerPixelTexture(scene, 'prop_crystal_tree_base', bC);

    const [tC, tX] = makePixelCanvas(80, 96);
    pxOutlinedEllipse(tX, 40, 40, 25, 21, '#2f5aa8', '#24293b');
    pxEllipse(tX, 38, 30, 19, 15, '#5b399e');
    pxRect(tX, 24, 24, 6, 14, '#7dd3fc');
    pxRect(tX, 26, 21, 2, 16, '#e0f2fe');
    pxRect(tX, 49, 27, 6, 14, '#d8b4fe');
    pxRect(tX, 51, 23, 2, 16, '#fdf4ff');
    registerPixelTexture(scene, 'prop_crystal_tree_top', tC);
  }

  // 3. Dusty Slate Boulder (48x48) matching reference rock color
  {
    const [c, ctx] = makePixelCanvas(48, 48);
    pxEllipse(ctx, 24, 38, 15, 5.5, 'rgba(20, 28, 42, 0.3)');
    pxOutlinedEllipse(ctx, 24, 29, 15, 11, '#586475', '#303744');
    pxEllipse(ctx, 21, 24, 10, 6.5, '#7c8a9c');
    pxRect(ctx, 16, 20, 9, 2, '#99a7b8');
    pxRect(ctx, 16, 19, 10, 3, '#73a07d');
    registerPixelTexture(scene, 'prop_rock', c);
  }

  // 4. Warm Cozy Medieval House Base + Roof Occlusion (128x112)
  {
    const [bC, bX] = makePixelCanvas(128, 112);
    pxRect(bX, 12, 96, 104, 10, 'rgba(20, 28, 42, 0.34)');
    pxRect(bX, 15, 51, 98, 52, '#24293b');
    pxRect(bX, 16, 52, 96, 50, '#ded3c1');
    pxRect(bX, 16, 86, 96, 16, '#8c95a3');
    // Timber frames
    pxRect(bX, 16, 52, 4, 50, '#6e472b');
    pxRect(bX, 108, 52, 4, 50, '#6e472b');
    pxRect(bX, 44, 52, 4, 50, '#6e472b');
    pxRect(bX, 80, 52, 4, 50, '#6e472b');
    // Warm sunlit windows
    pxRect(bX, 25, 64, 14, 14, '#e8b948');
    pxRect(bX, 27, 66, 10, 10, '#fef08a');
    pxRect(bX, 89, 64, 14, 14, '#e8b948');
    pxRect(bX, 91, 66, 10, 10, '#fef08a');
    // Oak door
    pxRect(bX, 55, 69, 18, 33, '#4d2b16');
    pxRect(bX, 57, 71, 14, 30, '#784826');
    pxDot(bX, 68, 86, '#fde047');
    registerPixelTexture(scene, 'prop_house_base', bC);

    const [tC, tX] = makePixelCanvas(128, 112);
    pxRect(tX, 88, 12, 14, 28, '#6e7b8d');
    pxRect(tX, 86, 10, 18, 4, '#8896a8');
    for (let y = 0; y < 44; y++) {
      const w = 16 + Math.round((y / 44) * 100);
      const x = Math.round(64 - w / 2);
      const shade = y % 6 === 0 ? '#32528f' : '#426ab5';
      pxRect(tX, x, 12 + y, w, 1, shade);
      pxDot(tX, x, 12 + y, '#24293b');
      pxDot(tX, x + w - 1, 12 + y, '#24293b');
    }
    pxRect(tX, 6, 55, 116, 3, '#e8b948');
    registerPixelTexture(scene, 'prop_house_top', tC);
  }

  // 5. Warm Terracotta Medieval Tavern Base + Roof Occlusion (128x112)
  {
    const [bC, bX] = makePixelCanvas(128, 112);
    pxRect(bX, 12, 96, 104, 10, 'rgba(20, 28, 42, 0.34)');
    pxRect(bX, 13, 49, 102, 54, '#24293b');
    pxRect(bX, 14, 50, 100, 52, '#d8cab4');
    pxRect(bX, 14, 86, 100, 16, '#7b8594');
    pxRect(bX, 24, 62, 16, 14, '#f59e0b');
    pxRect(bX, 26, 64, 12, 10, '#fef08a');
    pxRect(bX, 88, 62, 16, 14, '#f59e0b');
    pxRect(bX, 90, 64, 12, 10, '#fef08a');
    pxRect(bX, 54, 68, 20, 34, '#6b3e1f');
    pxRect(bX, 46, 56, 10, 8, '#e8b948');
    pxRect(bX, 48, 58, 6, 4, '#78350f');
    registerPixelTexture(scene, 'prop_tavern_base', bC);

    const [tC, tX] = makePixelCanvas(128, 112);
    pxRect(tX, 24, 10, 14, 30, '#6e7b8d');
    for (let y = 0; y < 44; y++) {
      const w = 18 + Math.round((y / 44) * 102);
      const x = Math.round(64 - w / 2);
      const shade = y % 6 === 0 ? '#a8443a' : '#c45549';
      pxRect(tX, x, 10 + y, w, 1, shade);
      pxDot(tX, x, 10 + y, '#24293b');
      pxDot(tX, x + w - 1, 10 + y, '#24293b');
    }
    pxRect(tX, 5, 53, 118, 3, '#e8b948');
    registerPixelTexture(scene, 'prop_tavern_top', tC);
  }

  // 6. Blacksmith Forge (72x72)
  {
    const [c, ctx] = makePixelCanvas(72, 72);
    pxEllipse(ctx, 36, 62, 26, 7, 'rgba(2, 6, 23, 0.45)');
    pxRect(ctx, 10, 12, 52, 42, '#334155');
    pxRect(ctx, 12, 14, 48, 38, '#1e293b');
    pxEllipse(ctx, 36, 30, 11, 10, '#f97316');
    pxEllipse(ctx, 36, 32, 6, 5, '#fef08a');
    // Anvil
    pxRect(ctx, 24, 52, 24, 7, '#64748b');
    pxRect(ctx, 30, 59, 12, 5, '#475569');
    registerPixelTexture(scene, 'prop_forge', c);
  }

  // 7. Market Stall (72x72)
  {
    const [c, ctx] = makePixelCanvas(72, 72);
    pxRect(ctx, 10, 56, 52, 7, 'rgba(2, 6, 23, 0.45)');
    pxRect(ctx, 12, 38, 48, 22, '#78350f');
    for (let i = 0; i < 4; i++) {
      pxRect(ctx, 8 + i * 14, 14, 14, 22, i % 2 === 0 ? '#047857' : '#d97706');
    }
    pxRect(ctx, 8, 14, 56, 2, '#fbbf24');
    pxRect(ctx, 20, 34, 4, 5, '#ef4444');
    pxRect(ctx, 28, 34, 4, 5, '#38bdf8');
    registerPixelTexture(scene, 'prop_stall', c);
  }

  // 8. Village Stone Well (48x56)
  {
    const [c, ctx] = makePixelCanvas(48, 56);
    pxEllipse(ctx, 24, 48, 14, 5, 'rgba(2, 6, 23, 0.45)');
    pxRect(ctx, 12, 30, 24, 16, '#475569');
    pxRect(ctx, 14, 32, 20, 12, '#334155');
    pxEllipse(ctx, 24, 31, 10, 4, '#0284c7');
    pxRect(ctx, 13, 14, 3, 18, '#5c2d12');
    pxRect(ctx, 32, 14, 3, 18, '#5c2d12');
    pxRect(ctx, 10, 10, 28, 6, '#78350f');
    pxRect(ctx, 12, 8, 24, 3, '#92400e');
    registerPixelTexture(scene, 'prop_well', c);
  }

  // 9. Runic Pillar Base + Top (48x72)
  {
    const [bC, bX] = makePixelCanvas(48, 72);
    pxEllipse(bX, 24, 62, 14, 5, 'rgba(2, 6, 23, 0.5)');
    pxRect(bX, 13, 44, 22, 18, '#334155');
    pxRect(bX, 10, 56, 28, 7, '#475569');
    registerPixelTexture(scene, 'prop_pillar_base', bC);

    const [tC, tX] = makePixelCanvas(48, 72);
    pxRect(tX, 15, 12, 18, 34, '#334155');
    pxRect(tX, 11, 8, 26, 7, '#475569');
    pxRect(tX, 22, 18, 4, 18, '#c084fc');
    pxRect(tX, 18, 28, 12, 3, '#c084fc');
    registerPixelTexture(scene, 'prop_pillar_top', tC);
  }

  // 10. Broken Pillar (48x48) & Ruined Statue (56x76)
  {
    const [bpC, bpX] = makePixelCanvas(48, 48);
    pxEllipse(bpX, 24, 40, 14, 5, 'rgba(2, 6, 23, 0.5)');
    pxRect(bpX, 11, 34, 26, 6, '#475569');
    pxRect(bpX, 15, 20, 18, 15, '#334155');
    pxRect(bpX, 15, 18, 8, 4, '#22c55e');
    registerPixelTexture(scene, 'prop_broken_pillar', bpC);

    const [sbC, sbX] = makePixelCanvas(56, 76);
    pxEllipse(sbX, 28, 66, 16, 6, 'rgba(2, 6, 23, 0.5)');
    pxRect(sbX, 12, 46, 32, 20, '#334155');
    pxRect(sbX, 16, 48, 24, 14, '#475569');
    registerPixelTexture(scene, 'prop_statue_base', sbC);

    const [stC, stX] = makePixelCanvas(56, 76);
    pxRect(stX, 19, 18, 18, 28, '#64748b');
    pxEllipse(stX, 28, 15, 7, 7, '#64748b');
    pxRect(stX, 24, 22, 8, 16, '#38bdf8');
    registerPixelTexture(scene, 'prop_statue_top', stC);
  }

  // 11. Healing Shrine (64x64)
  {
    const [c, ctx] = makePixelCanvas(64, 64);
    pxOutlinedEllipse(ctx, 32, 36, 22, 18, '#475569', '#d4af37');
    pxEllipse(ctx, 32, 36, 16, 13, '#0284c7');
    pxEllipse(ctx, 32, 33, 8, 6, '#bae6fd');
    registerPixelTexture(scene, 'prop_shrine', c);
  }

  // 12. Lantern (32x48) & Animated 3-frame Torch (32x48 x 3)
  {
    const [c, ctx] = makePixelCanvas(32, 48);
    pxRect(ctx, 15, 18, 2, 26, '#1e293b');
    pxRect(ctx, 12, 10, 8, 9, '#fbbf24');
    pxRect(ctx, 14, 12, 4, 5, '#fef08a');
    registerPixelTexture(scene, 'prop_lantern', c);

    const [tc, tx] = makePixelCanvas(32 * 3, 48);
    for (let f = 0; f < 3; f++) {
      const ox = f * 32;
      pxRect(tx, ox + 15, 18, 3, 24, '#5c2d12');
      pxRect(tx, ox + 13, 15, 7, 4, '#334155');
      const fh = 8 + (f % 2) * 3;
      pxEllipse(tx, ox + 16, 12 - (f === 1 ? 1 : 0), 4, fh * 0.55, '#f97316');
      pxEllipse(tx, ox + 16, 13, 2, fh * 0.35, '#fef08a');
    }
    registerPixelSpriteSheet(scene, 'prop_torch_sheet', tc, 32, 48);
  }

  // 13. Glowing Mushroom (32x32) & Crystal Cluster (36x44)
  {
    const [mc, mx] = makePixelCanvas(32, 32);
    pxRect(mx, 14, 19, 4, 8, '#e2e8f0');
    pxEllipse(mx, 16, 16, 8, 5, '#0ea5e9');
    pxDot(mx, 13, 14, '#bae6fd');
    pxDot(mx, 19, 15, '#fef08a');
    registerPixelTexture(scene, 'prop_mushroom', mc);

    const [cc, cx] = makePixelCanvas(36, 44);
    pxEllipse(cx, 18, 36, 12, 4, 'rgba(2, 6, 23, 0.45)');
    pxRect(cx, 13, 10, 9, 25, '#0284c7');
    pxRect(cx, 16, 13, 4, 20, '#bae6fd');
    pxRect(cx, 7, 20, 6, 15, '#7e22ce');
    pxRect(cx, 23, 18, 6, 17, '#38bdf8');
    registerPixelTexture(scene, 'prop_crystal_cluster', cc);
  }

  // 14. Dungeon Floor Trap (32x32 x 2 frames: armed/triggered)
  {
    const [tc, tx] = makePixelCanvas(64, 32);
    for (let f = 0; f < 2; f++) {
      const ox = f * 32;
      pxRect(tx, ox + 2, 2, 28, 28, '#1e293b');
      pxRect(tx, ox + 4, 4, 24, 24, '#0f172a');
      const col = f === 1 ? '#f43f5e' : '#64748b';
      for (const [sx, sy] of [[8, 8], [20, 8], [8, 20], [20, 20]]) {
        pxRect(tx, ox + sx, sy, 4, 4, col);
        if (f === 1) pxRect(tx, ox + sx + 1, sy - 3, 2, 5, '#fda4af');
      }
    }
    registerPixelSpriteSheet(scene, 'dungeon_trap_sheet', tc, 32, 32);
  }

  // 15. Chests (32x32)
  {
    const drawChest = (open: boolean, hidden: boolean, key: string) => {
      const [c, ctx] = makePixelCanvas(32, 32);
      pxEllipse(ctx, 16, 26, 11, 4, 'rgba(2, 6, 23, 0.48)');
      const bodyCol = hidden ? '#1e1b4b' : '#78350f';
      const lidCol = hidden ? '#3730a3' : '#92400e';
      const trimCol = hidden ? '#fbbf24' : '#eab308';
      pxRect(ctx, 6, 13, 20, 12, bodyCol);
      pxRect(ctx, 6, 13, 20, 2, trimCol);
      pxRect(ctx, 6, 23, 20, 2, trimCol);
      if (open) {
        pxRect(ctx, 6, 6, 20, 7, hidden ? '#312e81' : '#451a03');
        pxRect(ctx, 6, 6, 20, 2, trimCol);
      } else {
        pxRect(ctx, 6, 9, 20, 5, lidCol);
        pxRect(ctx, 6, 9, 20, 1, trimCol);
        pxRect(ctx, 14, 13, 4, 4, hidden ? '#38bdf8' : '#facc15');
      }
      registerPixelTexture(scene, key, c);
    };
    drawChest(false, false, 'chest_closed');
    drawChest(true, false, 'chest_open');
    drawChest(false, true, 'hidden_chest_closed');
    drawChest(true, true, 'hidden_chest_open');
  }

  // 16. Collectibles (24x24)
  {
    const makeNode = (key: string, fn: (ctx: CanvasRenderingContext2D) => void) => {
      const [c, ctx] = makePixelCanvas(24, 24);
      fn(ctx);
      registerPixelTexture(scene, key, c);
    };
    makeNode('node_crystal', (x) => {
      pxRect(x, 9, 4, 6, 16, '#0284c7');
      pxRect(x, 10, 6, 4, 12, '#38bdf8');
      pxRect(x, 11, 8, 2, 8, '#e0f2fe');
    });
    makeNode('node_herb', (x) => {
      pxEllipse(x, 12, 14, 6, 5, '#10b981');
      pxRect(x, 8, 8, 3, 4, '#6ee7b7');
      pxRect(x, 13, 8, 3, 4, '#6ee7b7');
    });
    makeNode('node_ore', (x) => {
      pxOutlinedEllipse(x, 12, 14, 7, 6, '#475569', '#1e293b');
      pxRect(x, 8, 11, 3, 3, '#fb923c');
      pxRect(x, 13, 13, 3, 3, '#fb923c');
    });
    makeNode('node_sunstone', (x) => {
      pxOutlinedEllipse(x, 12, 15, 7, 5, '#334155', '#1e293b');
      pxRect(x, 10, 6, 4, 10, '#f59e0b');
      pxRect(x, 11, 8, 2, 6, '#fef08a');
    });
    makeNode('node_void', (x) => {
      pxOutlinedEllipse(x, 12, 12, 7, 7, '#6b21a8', '#2e1065');
      pxEllipse(x, 12, 12, 3, 3, '#f0abfc');
    });
    makeNode('node_starherb', (x) => {
      pxEllipse(x, 12, 14, 5, 5, '#0ea5e9');
      pxRect(x, 9, 7, 3, 3, '#fde047');
      pxRect(x, 13, 7, 3, 3, '#fde047');
      pxRect(x, 11, 5, 2, 3, '#fef08a');
    });
  }

  // 17. Ancient Locked Gate (32x96) & Dungeon Portal (72x72)
  {
    const [gc, gx] = makePixelCanvas(32, 96);
    pxRect(gx, 2, 2, 28, 92, '#1e1b4b');
    pxRect(gx, 2, 2, 28, 3, '#d4af37');
    pxRect(gx, 2, 91, 28, 3, '#d4af37');
    pxOutlinedEllipse(gx, 16, 48, 9, 9, '#312e81', '#c084fc');
    pxEllipse(gx, 16, 48, 3, 3, '#f0abfc');
    registerPixelTexture(scene, 'ancient_gate', gc);

    const [pc, px] = makePixelCanvas(72, 72);
    pxOutlinedEllipse(px, 36, 36, 30, 30, '#4c1d95', '#eab308');
    pxEllipse(px, 36, 36, 22, 22, '#0284c7');
    pxEllipse(px, 36, 36, 13, 13, '#7dd3fc');
    pxEllipse(px, 36, 36, 6, 6, '#f0f9ff');
    registerPixelTexture(scene, 'dungeon_portal', pc);
  }
}

/* ============================================================================
 * 6. PIXEL-ART VFX TEXTURES
 * ==========================================================================*/
function generatePixelVfxTextures(scene: Phaser.Scene): void {
  // Light pool radial glow (soft light overlay kept subtle)
  {
    const [canvas, ctx] = makePixelCanvas(96, 96);
    const g = ctx.createRadialGradient(48, 48, 2, 48, 48, 48);
    g.addColorStop(0, 'rgba(255, 255, 255, 0.65)');
    g.addColorStop(0.4, 'rgba(255, 255, 255, 0.22)');
    g.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 96, 96);
    registerPixelTexture(scene, 'light_pool', canvas);
  }

  // Crisp 4x4 pixel glowing particle
  {
    const [canvas, ctx] = makePixelCanvas(8, 8);
    pxRect(ctx, 2, 2, 4, 4, '#ffffff');
    pxRect(ctx, 3, 1, 2, 6, '#bae6fd');
    pxRect(ctx, 1, 3, 6, 2, '#bae6fd');
    registerPixelTexture(scene, 'particle_glow', canvas);
  }

  // Crisp pixel Slash Arc (56x56)
  {
    const [canvas, ctx] = makePixelCanvas(56, 56);
    for (let deg = -75; deg <= 75; deg += 4) {
      const r = (deg * Math.PI) / 180;
      pxRect(ctx, Math.round(16 + Math.cos(r) * 26), Math.round(28 + Math.sin(r) * 26), 4, 4, '#0284c7');
      pxRect(ctx, Math.round(18 + Math.cos(r) * 26), Math.round(28 + Math.sin(r) * 26), 3, 3, '#7dd3fc');
      if (Math.abs(deg) < 55) {
        pxRect(ctx, Math.round(19 + Math.cos(r) * 26), Math.round(28 + Math.sin(r) * 26), 2, 2, '#ffffff');
      }
    }
    registerPixelTexture(scene, 'slash_arc', canvas);
  }

  // Crisp pixel Eclipse Wave Crescent (76x76)
  {
    const [canvas, ctx] = makePixelCanvas(76, 76);
    for (let deg = -82; deg <= 82; deg += 3) {
      const r = (deg * Math.PI) / 180;
      pxRect(ctx, Math.round(20 + Math.cos(r) * 34), Math.round(38 + Math.sin(r) * 34), 6, 6, '#7e22ce');
      pxRect(ctx, Math.round(23 + Math.cos(r) * 34), Math.round(38 + Math.sin(r) * 34), 4, 4, '#38bdf8');
      if (Math.abs(deg) < 62) {
        pxRect(ctx, Math.round(25 + Math.cos(r) * 34), Math.round(38 + Math.sin(r) * 34), 2, 2, '#f0f9ff');
      }
    }
    registerPixelTexture(scene, 'eclipse_wave', canvas);
  }

  // Crisp pixel Magic Bolt (16x16)
  {
    const [canvas, ctx] = makePixelCanvas(16, 16);
    pxEllipse(ctx, 8, 8, 6, 6, '#7e22ce');
    pxEllipse(ctx, 8, 8, 4, 4, '#c084fc');
    pxRect(ctx, 7, 7, 2, 2, '#fdf4ff');
    registerPixelTexture(scene, 'magic_bolt', canvas);
  }
}

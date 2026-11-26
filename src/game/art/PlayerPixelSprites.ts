import Phaser from 'phaser';
import { CardinalDir, PlayerAnimAction } from '../../types/game';
import {
  makePixelCanvas,
  pxDot,
  pxEllipse,
  pxLine,
  pxRect,
  registerPixelSpriteSheet,
} from './PixelArtRenderer';

export const HERO_FRAME_W = 48;
export const HERO_FRAME_H = 64;

export interface ActionSheetLayout {
  action: PlayerAnimAction;
  frames: number;
  startCol: number;
}

export const HERO_ACTION_LAYOUT: ActionSheetLayout[] = [
  { action: 'idle', frames: 4, startCol: 0 },
  { action: 'walk', frames: 6, startCol: 4 },
  { action: 'run', frames: 8, startCol: 10 },
  { action: 'dodge', frames: 6, startCol: 18 },
  { action: 'attack', frames: 6, startCol: 24 },
  { action: 'heavy_attack', frames: 8, startCol: 30 },
  { action: 'skill', frames: 8, startCol: 38 },
  { action: 'hurt', frames: 2, startCol: 46 },
  { action: 'death', frames: 6, startCol: 48 },
  { action: 'interact', frames: 4, startCol: 54 },
];

export const HERO_COLS_PER_DIR = 58;
export const HERO_DIR_ROWS: Record<CardinalDir, number> = {
  south: 0,
  north: 1,
  east: 2,
  west: 3,
};

export function getHeroFrameRange(
  action: PlayerAnimAction,
  dir: CardinalDir
): number[] {
  const layout = HERO_ACTION_LAYOUT.find((a) => a.action === action)!;
  const rowOffset = HERO_DIR_ROWS[dir] * HERO_COLS_PER_DIR;
  const list: number[] = [];
  for (let i = 0; i < layout.frames; i++) {
    list.push(rowOffset + layout.startCol + i);
  }
  return list;
}

const PAL = {
  outline: '#24293b',
  skinLight: '#ffe6cf',
  skinMid: '#f2c19c',
  skinShadow: '#d99e7b',
  blush: '#f59e8d',
  hairHi: '#eef5ff',
  hairMain: '#c6dcf7',
  hairMid: '#9dbfe8',
  hairDark: '#7297c7',
  hairBlue: '#7dd3fc',
  eyeDark: '#24293b',
  eyeBlue: '#1e40af',
  eyeLight: '#38bdf8',
  eyeWhite: '#ffffff',
  tunicHi: '#3a62cc',
  tunicMain: '#284599',
  tunicDark: '#1b3175',
  cloakMain: '#23366e',
  cloakDark: '#17234a',
  gold: '#e8b948',
  goldHi: '#fde68a',
  goldDark: '#9a6b1e',
  steelHi: '#e2e8f0',
  steel: '#8fa0b5',
  steelDark: '#475569',
  leather: '#7a4424',
  leatherDark: '#4d2814',
  bladeOuter: '#0284c7',
  bladeMid: '#38bdf8',
  bladeHi: '#bae6fd',
  bladeCore: '#f0f9ff',
};

interface PoseParams {
  bobY: number;
  leanX: number;
  legL: number;
  legR: number;
  armSwing: number;
  cloakFlare: number;
  blink: boolean;
  swordMode: 'sheathed' | 'ready' | 'windup' | 'swing' | 'recover' | 'heavy_charge' | 'heavy_cleave' | 'skill_charge' | 'skill_slash';
  swordProgress: number;
  crouchY: number;
  hurtFlash: boolean;
  collapseAngle: number; // 0..1 for death
  reachOut: number;
  afterimageTrail: boolean;
}

function computePose(action: PlayerAnimAction, f: number, total: number): PoseParams {
  const p: PoseParams = {
    bobY: 0,
    leanX: 0,
    legL: 0,
    legR: 0,
    armSwing: 0,
    cloakFlare: 0,
    blink: false,
    swordMode: 'ready',
    swordProgress: 0,
    crouchY: 0,
    hurtFlash: false,
    collapseAngle: 0,
    reachOut: 0,
    afterimageTrail: false,
  };

  if (action === 'idle') {
    p.bobY = f === 1 || f === 2 ? -1 : 0;
    p.cloakFlare = f === 2 ? 1 : 0;
    p.blink = f === 3;
  } else if (action === 'walk') {
    const phases = [-2, -1, 0, 2, 1, 0];
    const bobs = [0, -1, 0, 0, -1, 0];
    p.legL = phases[f % 6];
    p.legR = -phases[f % 6];
    p.bobY = bobs[f % 6];
    p.armSwing = -phases[f % 6];
    p.cloakFlare = 1;
  } else if (action === 'run') {
    const phases = [-4, -3, -1, 2, 4, 3, 1, -2];
    const bobs = [0, -2, -1, 0, 0, -2, -1, 0];
    p.legL = phases[f % 8];
    p.legR = -phases[f % 8];
    p.bobY = bobs[f % 8];
    p.leanX = 2;
    p.armSwing = -phases[f % 8];
    p.cloakFlare = 3 + (f % 2);
  } else if (action === 'dodge') {
    p.crouchY = f >= 1 && f <= 4 ? 4 : 2;
    p.leanX = 4;
    p.cloakFlare = 5;
    p.afterimageTrail = f >= 1 && f <= 4;
    p.swordMode = 'sheathed';
  } else if (action === 'attack') {
    if (f <= 1) {
      p.swordMode = 'windup';
      p.swordProgress = f / 1;
      p.leanX = -1;
    } else if (f <= 3) {
      p.swordMode = 'swing';
      p.swordProgress = (f - 2) / 1;
      p.leanX = 3;
      p.cloakFlare = 3;
    } else {
      p.swordMode = 'recover';
      p.swordProgress = (f - 4) / Math.max(1, total - 5);
      p.leanX = 1;
    }
  } else if (action === 'heavy_attack') {
    if (f <= 2) {
      p.swordMode = 'heavy_charge';
      p.swordProgress = f / 2;
      p.crouchY = 2;
      p.leanX = -2;
      p.cloakFlare = 2;
    } else if (f <= 5) {
      p.swordMode = 'heavy_cleave';
      p.swordProgress = (f - 3) / 2;
      p.leanX = 4;
      p.cloakFlare = 5;
    } else {
      p.swordMode = 'recover';
      p.swordProgress = (f - 6) / 1;
      p.leanX = 1;
    }
  } else if (action === 'skill') {
    if (f <= 3) {
      p.swordMode = 'skill_charge';
      p.swordProgress = f / 3;
      p.bobY = -1 - (f % 2);
      p.cloakFlare = 4;
    } else {
      p.swordMode = 'skill_slash';
      p.swordProgress = (f - 4) / 3;
      p.leanX = 4;
      p.cloakFlare = 6;
    }
  } else if (action === 'hurt') {
    p.leanX = -2;
    p.bobY = -1;
    p.hurtFlash = f === 0;
  } else if (action === 'death') {
    p.collapseAngle = (f + 1) / total;
    p.crouchY = Math.round(p.collapseAngle * 14);
    p.swordMode = 'sheathed';
  } else if (action === 'interact') {
    p.crouchY = f === 1 || f === 2 ? 2 : 0;
    p.reachOut = f === 1 || f === 2 ? 3 : 1;
    p.swordMode = 'sheathed';
  }

  return p;
}

export function generateHeroPixelSpriteSheet(scene: Phaser.Scene): void {
  const dirs: CardinalDir[] = ['south', 'north', 'east', 'west'];
  const [canvas, ctx] = makePixelCanvas(HERO_COLS_PER_DIR * HERO_FRAME_W, dirs.length * HERO_FRAME_H);

  for (let row = 0; row < dirs.length; row++) {
    const dir = dirs[row];
    for (const act of HERO_ACTION_LAYOUT) {
      for (let f = 0; f < act.frames; f++) {
        const fx = (act.startCol + f) * HERO_FRAME_W;
        const fy = row * HERO_FRAME_H;
        const pose = computePose(act.action, f, act.frames);
        drawHeroFrame(ctx, fx, fy, dir, act.action, f, pose);
      }
    }
  }

  registerPixelSpriteSheet(scene, 'hero_pixel_sheet', canvas, HERO_FRAME_W, HERO_FRAME_H);
}

function drawHeroFrame(
  ctx: CanvasRenderingContext2D,
  fx: number,
  fy: number,
  dir: CardinalDir,
  action: PlayerAnimAction,
  frameIdx: number,
  pose: PoseParams
): void {
  ctx.save();
  ctx.translate(fx, fy);

  // Soft ground shadow centered around foot base (x=24, y=58)
  if (pose.collapseAngle < 0.7) {
    pxEllipse(ctx, 24, 58, 9.5, 3, 'rgba(20, 28, 42, 0.34)');
  } else {
    pxEllipse(ctx, 24, 58, 13.5, 3.8, 'rgba(20, 28, 42, 0.4)');
  }

  // Dodge cyan energy streak behind character
  if (pose.afterimageTrail) {
    const trailDir = dir === 'west' ? 1 : dir === 'east' ? -1 : 0;
    pxRect(ctx, 14 + trailDir * 6, 30, 20, 2, 'rgba(56, 189, 248, 0.45)');
    pxRect(ctx, 12 + trailDir * 9, 42, 24, 2, 'rgba(125, 211, 252, 0.35)');
  }

  // Death animation fade-collapse
  if (action === 'death' && pose.collapseAngle >= 0.65) {
    drawCollapsedHero(ctx, pose.collapseAngle);
    ctx.restore();
    return;
  }

  // Directional horizontal lean offset
  const dirLean =
    dir === 'east' ? pose.leanX : dir === 'west' ? -pose.leanX : 0;
  const dirVertLean =
    dir === 'south' ? Math.round(pose.leanX * 0.4) : dir === 'north' ? -Math.round(pose.leanX * 0.4) : 0;

  const cx = 24 + dirLean;
  const footY = 57 + pose.bobY + pose.crouchY + dirVertLean;

  // Draw mirror for west vs east
  const drawBody = () => {
    const isBack = dir === 'north';
    const isSide = dir === 'east' || dir === 'west';
    const flip = dir === 'west' ? -1 : 1;

    // 1. Boots & Greaves (y: footY - 12 .. footY)
    if (!isSide) {
      // Left leg
      const ly = footY - 11 + Math.round(pose.legL * 0.6);
      pxRect(ctx, cx - 7, ly, 5, 11, PAL.outline);
      pxRect(ctx, cx - 6, ly + 1, 3, 5, PAL.steelDark);
      pxRect(ctx, cx - 6, ly + 6, 3, 4, PAL.leather);
      // Right leg
      const ry = footY - 11 + Math.round(pose.legR * 0.6);
      pxRect(ctx, cx + 2, ry, 5, 11, PAL.outline);
      pxRect(ctx, cx + 3, ry + 1, 3, 5, PAL.steelDark);
      pxRect(ctx, cx + 3, ry + 6, 3, 4, PAL.leather);
    } else {
      // Side stride legs
      const lx = cx + flip * (-2 + pose.legL);
      const rx = cx + flip * (1 + pose.legR);
      pxRect(ctx, lx - 2, footY - 11, 5, 11, PAL.outline);
      pxRect(ctx, lx - 1, footY - 10, 3, 5, PAL.steelDark);
      pxRect(ctx, lx - 1, footY - 5, 3, 4, PAL.leather);

      pxRect(ctx, rx - 2, footY - 11, 5, 11, PAL.outline);
      pxRect(ctx, rx - 1, footY - 10, 3, 5, PAL.steel);
      pxRect(ctx, rx - 1, footY - 5, 3, 4, PAL.leatherDark);
    }

    // 2. Flowing Split Cloak (behind body in south/side, prominent in north!)
    const flare = pose.cloakFlare;
    if (!isSide) {
      pxRect(ctx, cx - 9 - flare, footY - 24, 18 + flare * 2, 16, PAL.outline);
      pxRect(ctx, cx - 8 - flare, footY - 23, 16 + flare * 2, 14, isBack ? PAL.cloakMain : PAL.cloakDark);
      // Gold embroidered lower hem
      pxRect(ctx, cx - 8 - flare, footY - 11, 16 + flare * 2, 2, PAL.gold);
      if (isBack) {
        // Back tunic crest
        pxRect(ctx, cx - 2, footY - 20, 4, 5, PAL.tunicMain);
        pxDot(ctx, cx, footY - 18, PAL.hairBlue);
      }
    } else {
      // Side billowing cape trailing opposite facing direction
      const capeX = flip > 0 ? cx - 10 - flare : cx + 3;
      pxRect(ctx, capeX, footY - 24, 8 + flare, 16, PAL.outline);
      pxRect(ctx, capeX + (flip > 0 ? 1 : 0), footY - 23, 6 + flare, 14, PAL.cloakMain);
      pxRect(ctx, capeX + (flip > 0 ? 1 : 0), footY - 11, 6 + flare, 2, PAL.gold);
    }

    // 3. Medieval Tunic, Light Armor & Belt (y: footY - 26 .. footY - 10)
    if (!isSide) {
      pxRect(ctx, cx - 8, footY - 26, 16, 16, PAL.outline);
      pxRect(ctx, cx - 7, footY - 25, 14, 14, PAL.tunicMain);
      pxRect(ctx, cx - 5, footY - 25, 10, 8, PAL.tunicHi);
      // Belt + Gold buckle
      pxRect(ctx, cx - 7, footY - 15, 14, 3, PAL.leatherDark);
      pxRect(ctx, cx - 2, footY - 15, 4, 3, PAL.gold);
      if (!isBack) {
        // Sapphire chest brooch & gold collar
        pxRect(ctx, cx - 5, footY - 25, 10, 2, PAL.gold);
        pxRect(ctx, cx - 1, footY - 22, 2, 3, PAL.bladeMid);
        pxDot(ctx, cx, footY - 21, PAL.bladeCore);
      }
      // Silver Shoulder Pauldrons
      pxRect(ctx, cx - 10, footY - 26, 5, 6, PAL.outline);
      pxRect(ctx, cx - 9, footY - 25, 3, 4, PAL.steelHi);
      pxDot(ctx, cx - 9, footY - 22, PAL.gold);

      pxRect(ctx, cx + 5, footY - 26, 5, 6, PAL.outline);
      pxRect(ctx, cx + 6, footY - 25, 3, 4, PAL.steelHi);
      pxDot(ctx, cx + 8, footY - 22, PAL.gold);

      // Arms
      const lArmY = footY - 21 + Math.round(pose.armSwing * 0.5);
      const rArmY = footY - 21 - Math.round(pose.armSwing * 0.5) - pose.reachOut;
      pxRect(ctx, cx - 10, lArmY, 4, 7, PAL.outline);
      pxRect(ctx, cx - 9, lArmY + 1, 2, 4, PAL.tunicDark);
      pxRect(ctx, cx - 9, lArmY + 5, 2, 2, PAL.skinMid);

      pxRect(ctx, cx + 6, rArmY, 4, 7, PAL.outline);
      pxRect(ctx, cx + 7, rArmY + 1, 2, 4, PAL.tunicDark);
      pxRect(ctx, cx + 7, rArmY + 5, 2, 2, PAL.skinMid);
    } else {
      // Side Torso
      pxRect(ctx, cx - 6, footY - 26, 12, 16, PAL.outline);
      pxRect(ctx, cx - 5, footY - 25, 10, 14, PAL.tunicMain);
      pxRect(ctx, cx - 3, footY - 25, 6, 8, PAL.tunicHi);
      pxRect(ctx, cx - 5, footY - 15, 10, 3, PAL.leatherDark);
      pxRect(ctx, cx + (flip > 0 ? 1 : -3), footY - 15, 2, 3, PAL.gold);
      // Side Pauldron
      pxRect(ctx, cx - 3, footY - 26, 6, 6, PAL.outline);
      pxRect(ctx, cx - 2, footY - 25, 4, 4, PAL.steelHi);
      pxRect(ctx, cx - 2, footY - 22, 4, 1, PAL.gold);
      // Side Front Arm
      const armX = cx + flip * (1 + pose.reachOut) + Math.round(pose.armSwing * 0.4);
      pxRect(ctx, armX - 2, footY - 21, 5, 7, PAL.outline);
      pxRect(ctx, armX - 1, footY - 20, 3, 4, PAL.tunicHi);
      pxRect(ctx, armX - 1, footY - 16, 3, 2, PAL.skinLight);
    }

    // 4. Chibi Anime Head (large expressive head, ~20x18 px, y: footY - 45 .. footY - 26)
    const headCy = footY - 35;
    if (!isSide) {
      // Head outline & base face
      pxEllipse(ctx, cx, headCy, 10.5, 9.2, PAL.outline);
      pxEllipse(ctx, cx, headCy, 9.5, 8.2, PAL.skinLight);
      // Soft chin shadow
      pxRect(ctx, cx - 6, headCy + 5, 12, 2, PAL.skinMid);

      if (!isBack) {
        // Expressive Deep Blue Anime Eyes
        if (pose.blink) {
          pxRect(ctx, cx - 6, headCy + 1, 3, 1, PAL.outline);
          pxRect(ctx, cx + 3, headCy + 1, 3, 1, PAL.outline);
        } else {
          // Left eye
          pxRect(ctx, cx - 6, headCy - 1, 3, 4, PAL.eyeDark);
          pxRect(ctx, cx - 6, headCy, 3, 3, PAL.eyeBlue);
          pxRect(ctx, cx - 5, headCy + 1, 2, 2, PAL.eyeLight);
          pxDot(ctx, cx - 6, headCy, PAL.eyeWhite);
          // Right eye
          pxRect(ctx, cx + 3, headCy - 1, 3, 4, PAL.eyeDark);
          pxRect(ctx, cx + 3, headCy, 3, 3, PAL.eyeBlue);
          pxRect(ctx, cx + 3, headCy + 1, 2, 2, PAL.eyeLight);
          pxDot(ctx, cx + 3, headCy, PAL.eyeWhite);
          // Rosy anime cheek blush
          pxRect(ctx, cx - 8, headCy + 3, 2, 1, PAL.blush);
          pxRect(ctx, cx + 6, headCy + 3, 2, 1, PAL.blush);
        }
      }

      // Layered Silver-Blue Anime Hair
      pxEllipse(ctx, cx, headCy - 4, 11.2, 7.5, PAL.outline);
      pxEllipse(ctx, cx, headCy - 4, 10, 6.5, PAL.hairMain);
      pxEllipse(ctx, cx - 1, headCy - 5, 7, 4, PAL.hairHi);
      // Hair side locks & layered bangs
      if (isBack) {
        pxRect(ctx, cx - 10, headCy - 4, 20, 12, PAL.outline);
        pxRect(ctx, cx - 9, headCy - 3, 18, 10, PAL.hairMain);
        pxRect(ctx, cx - 7, headCy - 5, 14, 4, PAL.hairHi);
        pxRect(ctx, cx - 8, headCy + 3, 16, 4, PAL.hairDark);
        // Spiky nape hair
        pxRect(ctx, cx - 7, headCy + 6, 3, 3, PAL.hairMid);
        pxRect(ctx, cx - 1, headCy + 6, 3, 4, PAL.hairMid);
        pxRect(ctx, cx + 4, headCy + 6, 3, 3, PAL.hairMid);
      } else {
        // Front layered spiky bangs
        pxRect(ctx, cx - 10, headCy - 4, 3, 8, PAL.hairDark);
        pxRect(ctx, cx + 7, headCy - 4, 3, 8, PAL.hairDark);
        pxRect(ctx, cx - 7, headCy - 4, 3, 4, PAL.hairMain);
        pxRect(ctx, cx - 2, headCy - 5, 4, 5, PAL.hairHi);
        pxRect(ctx, cx + 4, headCy - 4, 3, 4, PAL.hairMain);
        // Top ahoge / layered spike
        pxRect(ctx, cx - 2, headCy - 12, 5, 2, PAL.hairHi);
        pxDot(ctx, cx + 3, headCy - 11, PAL.hairBlue);
        // Blue-silver hair glint
        pxRect(ctx, cx - 5, headCy - 8, 9, 1, PAL.hairBlue);
        // Golden star hairpin crest matching PixelPortrait
        pxRect(ctx, cx + 4, headCy - 9, 3, 2, PAL.gold);
        pxDot(ctx, cx + 5, headCy - 10, PAL.goldHi);
        pxDot(ctx, cx + 5, headCy - 8, PAL.goldHi);
      }
    } else {
      // Side Profile Anime Head
      pxEllipse(ctx, cx, headCy, 9.8, 9.2, PAL.outline);
      pxEllipse(ctx, cx, headCy, 8.8, 8.2, PAL.skinLight);
      // Side eye facing direction
      const eyeX = flip > 0 ? cx + 3 : cx - 6;
      if (pose.blink) {
        pxRect(ctx, eyeX, headCy + 1, 3, 1, PAL.outline);
      } else {
        pxRect(ctx, eyeX, headCy - 1, 3, 4, PAL.eyeDark);
        pxRect(ctx, eyeX, headCy, 3, 3, PAL.eyeBlue);
        pxDot(ctx, eyeX + (flip > 0 ? 1 : 0), headCy + 1, PAL.eyeLight);
        pxDot(ctx, eyeX + (flip > 0 ? 0 : 2), headCy, PAL.eyeWhite);
        pxRect(ctx, eyeX - flip, headCy + 3, 2, 1, PAL.blush);
      }
      // Layered Silver-Blue Hair with flowing back spikes
      pxEllipse(ctx, cx - flip * 1, headCy - 4, 10.5, 7.2, PAL.outline);
      pxEllipse(ctx, cx - flip * 1, headCy - 4, 9.5, 6.2, PAL.hairMain);
      pxEllipse(ctx, cx - flip * 1, headCy - 5, 6.5, 3.8, PAL.hairHi);
      // Back spikes flowing in wind
      const spikeX = flip > 0 ? cx - 12 - Math.round(flare * 0.5) : cx + 5 + Math.round(flare * 0.5);
      pxRect(ctx, spikeX, headCy - 5, 7, 10, PAL.hairDark);
      pxRect(ctx, spikeX + (flip > 0 ? 1 : 2), headCy - 3, 5, 6, PAL.hairMain);
      // Front bang + star hairpin
      pxRect(ctx, cx + flip * 4, headCy - 4, 4, 4, PAL.hairHi);
      pxRect(ctx, cx - 2, headCy - 12, 4, 2, PAL.hairHi);
      pxRect(ctx, cx + flip * 1, headCy - 9, 3, 2, PAL.gold);
      pxDot(ctx, cx + flip * 2, headCy - 9, PAL.goldHi);
    }

    // 5. Blue Energy Sword & Attack VFX
    drawHeroSwordAndVfx(ctx, cx, footY, dir, frameIdx, pose);
  };

  drawBody();

  // Hurt white/crimson flash overlay
  if (pose.hurtFlash) {
    ctx.globalCompositeOperation = 'source-atop';
    ctx.fillStyle = 'rgba(248, 113, 113, 0.55)';
    ctx.fillRect(0, 0, HERO_FRAME_W, HERO_FRAME_H);
  }

  ctx.restore();
}

function drawHeroSwordAndVfx(
  ctx: CanvasRenderingContext2D,
  cx: number,
  footY: number,
  dir: CardinalDir,
  frameIdx: number,
  pose: PoseParams
): void {
  if (pose.swordMode === 'sheathed') return;

  const flip = dir === 'west' ? -1 : 1;

  // Determine sword vector & position per direction and state
  let hx = cx + (dir === 'west' ? -7 : dir === 'north' ? 7 : 7);
  let hy = footY - 17;
  let tx = hx + 9 * flip;
  let ty = hy - 10;

  if (pose.swordMode === 'ready') {
    if (dir === 'south') {
      hx = cx + 8;
      hy = footY - 16;
      tx = hx + 6;
      ty = hy - 14;
    } else if (dir === 'north') {
      hx = cx + 8;
      hy = footY - 18;
      tx = hx + 5;
      ty = hy - 15;
    } else {
      hx = cx + flip * 4;
      hy = footY - 16;
      tx = hx + flip * 11;
      ty = hy - 11;
    }
  } else if (pose.swordMode === 'windup' || pose.swordMode === 'heavy_charge') {
    const raise = pose.swordMode === 'heavy_charge' ? 18 : 13;
    hx = cx + (dir === 'west' ? 4 : -4);
    hy = footY - 24;
    tx = hx - flip * 8;
    ty = hy - raise;
  } else if (pose.swordMode === 'swing' || pose.swordMode === 'heavy_cleave') {
    const len = pose.swordMode === 'heavy_cleave' ? 21 : 17;
    if (dir === 'south') {
      hx = cx + (frameIdx % 2 === 0 ? 4 : -4);
      hy = footY - 12;
      tx = cx + (frameIdx % 2 === 0 ? -12 : 12);
      ty = footY - 2;
    } else if (dir === 'north') {
      hx = cx;
      hy = footY - 26;
      tx = cx + (frameIdx % 2 === 0 ? -12 : 12);
      ty = footY - 38;
    } else {
      hx = cx + flip * 6;
      hy = footY - 17;
      tx = hx + flip * len;
      ty = hy + (frameIdx % 2 === 0 ? 4 : -3);
    }
    // Crisp blue/gold energy slash arc inside frame
    const arcCol = pose.swordMode === 'heavy_cleave' ? PAL.goldHi : PAL.bladeHi;
    const outerCol = pose.swordMode === 'heavy_cleave' ? PAL.gold : PAL.bladeMid;
    if (dir === 'south') {
      pxLine(ctx, cx - 14, footY - 5, cx + 14, footY - 5, outerCol, 3);
      pxLine(ctx, cx - 11, footY - 3, cx + 11, footY - 3, arcCol, 2);
    } else if (dir === 'north') {
      pxLine(ctx, cx - 14, footY - 36, cx + 14, footY - 36, outerCol, 3);
      pxLine(ctx, cx - 11, footY - 38, cx + 11, footY - 38, arcCol, 2);
    } else {
      const ax = cx + flip * 14;
      pxLine(ctx, ax, footY - 29, ax + flip * 4, footY - 8, outerCol, 3);
      pxLine(ctx, ax + flip * 2, footY - 27, ax + flip * 5, footY - 10, arcCol, 2);
    }
  } else if (pose.swordMode === 'skill_charge') {
    hx = cx + (dir === 'west' ? -4 : 4);
    hy = footY - 24;
    tx = hx;
    ty = hy - 19;
    // Swirling blue energy motes gathering around sword
    const orbOffset = frameIdx % 2 === 0 ? 4 : 2;
    pxDot(ctx, tx - orbOffset, ty + 4, PAL.bladeCore);
    pxDot(ctx, tx + orbOffset, ty + 8, PAL.bladeMid);
    pxDot(ctx, tx, ty - 2, PAL.bladeHi);
  } else if (pose.swordMode === 'skill_slash') {
    hx = cx + (dir === 'south' || dir === 'north' ? 0 : flip * 6);
    hy = footY - 18;
    tx = dir === 'south' ? cx + 12 : dir === 'north' ? cx - 12 : hx + flip * 20;
    ty = dir === 'south' ? footY - 2 : dir === 'north' ? footY - 38 : hy;
    // Wide luminous celestial crescent
    if (dir === 'south') {
      pxLine(ctx, cx - 16, footY - 4, cx + 16, footY - 4, PAL.bladeMid, 4);
      pxLine(ctx, cx - 13, footY - 3, cx + 13, footY - 3, PAL.bladeCore, 2);
    } else if (dir === 'north') {
      pxLine(ctx, cx - 16, footY - 37, cx + 16, footY - 37, PAL.bladeMid, 4);
      pxLine(ctx, cx - 13, footY - 38, cx + 13, footY - 38, PAL.bladeCore, 2);
    } else {
      const ax = cx + flip * 16;
      pxLine(ctx, ax, footY - 32, ax + flip * 5, footY - 6, PAL.bladeMid, 4);
      pxLine(ctx, ax + flip * 2, footY - 30, ax + flip * 6, footY - 8, PAL.bladeCore, 2);
    }
  } else if (pose.swordMode === 'recover') {
    hx = cx + (dir === 'west' ? -6 : 6);
    hy = footY - 14;
    tx = hx + flip * 10;
    ty = hy + 6;
  }

  // Draw the glowing blue energy blade + gold crossguard
  pxLine(ctx, hx, hy, tx, ty, PAL.bladeOuter, 3);
  pxLine(ctx, hx, hy, tx, ty, PAL.bladeMid, 2);
  pxLine(ctx, hx, hy, tx, ty, PAL.bladeCore, 1);
  // Gold crossguard
  pxRect(ctx, hx - 2, hy - 1, 5, 2, PAL.gold);
  pxDot(ctx, hx, hy, PAL.goldHi);
}

function drawCollapsedHero(ctx: CanvasRenderingContext2D, progress: number): void {
  const y = 52 + Math.round(progress * 3);
  // Lying indigo cloak & armor silhouette
  pxRect(ctx, 10, y - 5, 26, 9, PAL.outline);
  pxRect(ctx, 11, y - 4, 15, 7, PAL.cloakMain);
  pxRect(ctx, 25, y - 4, 10, 7, PAL.tunicDark);
  pxRect(ctx, 12, y - 4, 2, 7, PAL.gold);
  // Fallen head with silver-blue hair
  pxEllipse(ctx, 35, y - 2, 7, 6, PAL.outline);
  pxEllipse(ctx, 35, y - 2, 6, 5, PAL.skinMid);
  pxEllipse(ctx, 36, y - 4, 6, 4, PAL.hairMain);
  pxRect(ctx, 34, y - 7, 5, 2, PAL.hairHi);
  // Sword resting beside hand
  pxLine(ctx, 14, y + 4, 29, y + 4, PAL.bladeMid, 2);
  pxRect(ctx, 29, y + 3, 2, 3, PAL.gold);
}

import Phaser from 'phaser';
import { CardinalDir, Direction8, PlayerAnimAction } from '../../types/game';
import { getHeroFrameRange, HERO_ACTION_LAYOUT } from '../art/PlayerPixelSprites';

export const ACTION_PRIORITY: Record<PlayerAnimAction, number> = {
  death: 100,
  hurt: 90,
  interact: 80,
  dodge: 70,
  skill: 60,
  heavy_attack: 55,
  attack: 50,
  run: 30,
  walk: 20,
  idle: 10,
};

const LOOPING_ACTIONS = new Set<PlayerAnimAction>(['idle', 'walk', 'run']);

const ACTION_FRAME_RATES: Record<PlayerAnimAction, number> = {
  idle: 6,
  walk: 10,
  run: 14,
  dodge: 22,
  attack: 18,
  heavy_attack: 16,
  skill: 18,
  hurt: 12,
  death: 9,
  interact: 10,
};

const ACTION_DURATIONS_MS: Partial<Record<PlayerAnimAction, number>> = {
  dodge: 240,
  attack: 230,
  heavy_attack: 380,
  skill: 340,
  hurt: 200,
  death: 700,
  interact: 320,
};

export function direction8ToCardinal(dir: Direction8): CardinalDir {
  switch (dir) {
    case 'N':
      return 'north';
    case 'S':
      return 'south';
    case 'E':
    case 'NE':
    case 'SE':
      return 'east';
    case 'W':
    case 'NW':
    case 'SW':
      return 'west';
  }
}

export function angleToDirection8(rad: number): Direction8 {
  const deg = Phaser.Math.RadToDeg(rad);
  const norm = ((deg % 360) + 360) % 360;
  if (norm >= 337.5 || norm < 22.5) return 'E';
  if (norm < 67.5) return 'SE';
  if (norm < 112.5) return 'S';
  if (norm < 157.5) return 'SW';
  if (norm < 202.5) return 'W';
  if (norm < 247.5) return 'NW';
  if (norm < 292.5) return 'N';
  return 'NE';
}

export function direction8ToVector(dir: Direction8): { x: number; y: number } {
  const d = 1 / Math.SQRT2;
  switch (dir) {
    case 'N':
      return { x: 0, y: -1 };
    case 'NE':
      return { x: d, y: -d };
    case 'E':
      return { x: 1, y: 0 };
    case 'SE':
      return { x: d, y: d };
    case 'S':
      return { x: 0, y: 1 };
    case 'SW':
      return { x: -d, y: d };
    case 'W':
      return { x: -1, y: 0 };
    case 'NW':
      return { x: -d, y: -d };
  }
}

export function vectorToDirection8(vx: number, vy: number, fallback: Direction8 = 'S'): Direction8 {
  if (Math.abs(vx) < 0.01 && Math.abs(vy) < 0.01) return fallback;
  return angleToDirection8(Math.atan2(vy, vx));
}

export function getAnimKey(action: PlayerAnimAction, dir: CardinalDir): string {
  return `player/${action}/${dir}`;
}

export function registerPlayerAnimations(scene: Phaser.Scene): void {
  const dirs: CardinalDir[] = ['south', 'north', 'east', 'west'];
  for (const layout of HERO_ACTION_LAYOUT) {
    const action = layout.action;
    const isLoop = LOOPING_ACTIONS.has(action);
    const frameRate = ACTION_FRAME_RATES[action];
    for (const dir of dirs) {
      const key = getAnimKey(action, dir);
      if (scene.anims.exists(key)) continue;
      scene.anims.create({
        key,
        frames: scene.anims.generateFrameNumbers('hero_pixel_sheet', {
          frames: getHeroFrameRange(action, dir),
        }),
        frameRate,
        repeat: isLoop ? -1 : 0,
      });
    }
  }
}

export class PlayerAnimationController {
  private currentAction: PlayerAnimAction = 'idle';
  private currentDir: CardinalDir = 'south';
  private lockTimerMs = 0;

  public getAction(): PlayerAnimAction {
    return this.currentAction;
  }

  public getDirection(): CardinalDir {
    return this.currentDir;
  }

  public isLocked(): boolean {
    return this.lockTimerMs > 0 || this.currentAction === 'death';
  }

  public reset(sprite?: Phaser.Physics.Arcade.Sprite): void {
    this.currentAction = 'idle';
    this.currentDir = 'south';
    this.lockTimerMs = 0;
    if (sprite) {
      sprite.setFlipX(false);
      sprite.play(getAnimKey('idle', 'south'), true);
    }
  }

  public triggerAction(
    sprite: Phaser.Physics.Arcade.Sprite,
    action: PlayerAnimAction,
    dir: CardinalDir,
    overrideDurationMs?: number,
    forceRestart = true
  ): boolean {
    if (this.currentAction === 'death' && action !== 'death') {
      return false;
    }

    const activePriority = this.lockTimerMs > 0 ? ACTION_PRIORITY[this.currentAction] : 0;
    const incomingPriority = ACTION_PRIORITY[action];

    // Dodge can cancel combat animations; Hurt/Death preempt combat
    const canInterrupt =
      incomingPriority > activePriority ||
      (action === this.currentAction && forceRestart && incomingPriority >= ACTION_PRIORITY.attack) ||
      action === 'death';

    if (this.lockTimerMs > 0 && !canInterrupt) {
      return false;
    }

    this.currentAction = action;
    this.currentDir = dir;
    this.lockTimerMs =
      action === 'death'
        ? 999999
        : overrideDurationMs ?? ACTION_DURATIONS_MS[action] ?? 0;

    sprite.setFlipX(false);
    const key = getAnimKey(action, dir);
    if (forceRestart || sprite.anims.currentAnim?.key !== key) {
      sprite.play(key, !forceRestart);
    }
    return true;
  }

  public update(
    dtMs: number,
    sprite: Phaser.Physics.Arcade.Sprite,
    locomotion: 'idle' | 'walk' | 'run',
    facingDir: CardinalDir
  ): void {
    if (this.currentAction === 'death') return;

    if (this.lockTimerMs > 0) {
      this.lockTimerMs = Math.max(0, this.lockTimerMs - dtMs);
      if (this.lockTimerMs > 0) return;
    }

    if (this.currentAction !== locomotion || this.currentDir !== facingDir) {
      this.currentAction = locomotion;
      this.currentDir = facingDir;
      sprite.setFlipX(false);
      sprite.play(getAnimKey(locomotion, facingDir), true);
    }
  }
}

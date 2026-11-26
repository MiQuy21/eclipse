import Phaser from 'phaser';
import { CardinalDir, Direction8 } from '../../types/game';
import {
  direction8ToCardinal,
  direction8ToVector,
  vectorToDirection8,
} from '../animation/PlayerAnimationController';

export const BASE_WALK_SPEED = 130;
export const BASE_RUN_SPEED = 210;
export const BASE_DODGE_SPEED = 280;

export const DODGE_DURATION_MS = 220;
export const DODGE_INVULN_MS = 300;
export const DODGE_COOLDOWN_MS = 850;
export const DODGE_STAMINA_COST = 18;

export const SPRINT_STAMINA_DRAIN_PER_SEC = 24;
export const STAMINA_REGEN_PER_SEC = 18;
export const STAMINA_REGEN_DELAY_MS = 450;

export interface MovementStepInput {
  up: boolean;
  down: boolean;
  left: boolean;
  right: boolean;
  sprintHeld: boolean;
  dodgeJustPressed: boolean;
  attackLocked: boolean;
  speedBonus: number;
  stamina: number;
  maxStamina: number;
}

export interface MovementRuntimeState {
  velX: number;
  velY: number;
  isDodging: boolean;
  dodgeTimerMs: number;
  dodgeCooldownMs: number;
  invulnTimerMs: number;
  dodgeDirX: number;
  dodgeDirY: number;
  lastDirection8: Direction8;
  lastCardinalDir: CardinalDir;
  staminaRegenDelayMs: number;
  sprintExhausted: boolean;
}

export interface MovementStepResult {
  vx: number;
  vy: number;
  locomotion: 'idle' | 'walk' | 'run';
  isSprinting: boolean;
  startedDodge: boolean;
  staminaDelta: number;
  direction8: Direction8;
  cardinalDir: CardinalDir;
}

export function createMovementState(): MovementRuntimeState {
  return {
    velX: 0,
    velY: 0,
    isDodging: false,
    dodgeTimerMs: 0,
    dodgeCooldownMs: 0,
    invulnTimerMs: 0,
    dodgeDirX: 0,
    dodgeDirY: 1,
    lastDirection8: 'S',
    lastCardinalDir: 'south',
    staminaRegenDelayMs: 0,
    sprintExhausted: false,
  };
}

export function stepPlayerMovement(
  input: MovementStepInput,
  dtMs: number,
  state: MovementRuntimeState
): MovementStepResult {
  const dt = dtMs / 1000;

  if (state.dodgeCooldownMs > 0) {
    state.dodgeCooldownMs = Math.max(0, state.dodgeCooldownMs - dtMs);
  }
  if (state.invulnTimerMs > 0) {
    state.invulnTimerMs = Math.max(0, state.invulnTimerMs - dtMs);
  }
  if (state.staminaRegenDelayMs > 0) {
    state.staminaRegenDelayMs = Math.max(0, state.staminaRegenDelayMs - dtMs);
  }

  let ix = 0;
  let iy = 0;
  if (input.left) ix -= 1;
  if (input.right) ix += 1;
  if (input.up) iy -= 1;
  if (input.down) iy += 1;

  if (ix !== 0 && iy !== 0) {
    const inv = 1 / Math.SQRT2;
    ix *= inv;
    iy *= inv;
  }

  const hasMoveInput = ix !== 0 || iy !== 0;
  if (hasMoveInput) {
    state.lastDirection8 = vectorToDirection8(ix, iy, state.lastDirection8);
    state.lastCardinalDir = direction8ToCardinal(state.lastDirection8);
  }

  let startedDodge = false;
  let staminaDelta = 0;

  if (
    input.dodgeJustPressed &&
    state.dodgeCooldownMs <= 0 &&
    !state.isDodging
  ) {
    state.isDodging = true;
    state.dodgeTimerMs = DODGE_DURATION_MS;
    state.invulnTimerMs = DODGE_INVULN_MS;
    state.dodgeCooldownMs = DODGE_COOLDOWN_MS;
    state.staminaRegenDelayMs = STAMINA_REGEN_DELAY_MS;
    startedDodge = true;

    if (hasMoveInput) {
      state.dodgeDirX = ix;
      state.dodgeDirY = iy;
    } else {
      const vec = direction8ToVector(state.lastDirection8);
      state.dodgeDirX = vec.x;
      state.dodgeDirY = vec.y;
    }
    staminaDelta -= Math.min(input.stamina, DODGE_STAMINA_COST);
  }

  const walkSpeed = BASE_WALK_SPEED + input.speedBonus;
  const runSpeed = BASE_RUN_SPEED + input.speedBonus;
  const dodgeSpeed = BASE_DODGE_SPEED + input.speedBonus;

  if (state.isDodging) {
    state.dodgeTimerMs -= dtMs;
    state.velX = state.dodgeDirX * dodgeSpeed;
    state.velY = state.dodgeDirY * dodgeSpeed;
    if (state.dodgeTimerMs <= 0) {
      state.isDodging = false;
    }
    return {
      vx: state.velX,
      vy: state.velY,
      locomotion: 'run',
      isSprinting: false,
      startedDodge,
      staminaDelta,
      direction8: state.lastDirection8,
      cardinalDir: state.lastCardinalDir,
    };
  }

  if (input.attackLocked) {
    state.velX *= 0.72;
    state.velY *= 0.72;
    if (state.staminaRegenDelayMs <= 0 && input.stamina < input.maxStamina) {
      staminaDelta += STAMINA_REGEN_PER_SEC * dt;
    }
    return {
      vx: state.velX,
      vy: state.velY,
      locomotion: 'idle',
      isSprinting: false,
      startedDodge: false,
      staminaDelta,
      direction8: state.lastDirection8,
      cardinalDir: state.lastCardinalDir,
    };
  }

  if (input.stamina <= 0.5) {
    state.sprintExhausted = true;
  } else if (!input.sprintHeld || input.stamina >= 18) {
    state.sprintExhausted = false;
  }

  const canSprint =
    hasMoveInput && input.sprintHeld && !state.sprintExhausted && input.stamina > 0.5;
  const targetSpeed = canSprint ? runSpeed : walkSpeed;

  if (canSprint) {
    staminaDelta -= SPRINT_STAMINA_DRAIN_PER_SEC * dt;
    state.staminaRegenDelayMs = STAMINA_REGEN_DELAY_MS;
  } else if (state.staminaRegenDelayMs <= 0 && input.stamina < input.maxStamina) {
    staminaDelta += STAMINA_REGEN_PER_SEC * dt;
  }

  const targetVx = ix * targetSpeed;
  const targetVy = iy * targetSpeed;
  const accel = Math.min(1, 18 * dt);
  state.velX = Phaser.Math.Linear(state.velX, targetVx, accel);
  state.velY = Phaser.Math.Linear(state.velY, targetVy, accel);

  if (!hasMoveInput && Math.hypot(state.velX, state.velY) < 6) {
    state.velX = 0;
    state.velY = 0;
  }

  const speedMag = Math.hypot(state.velX, state.velY);
  const locomotion: 'idle' | 'walk' | 'run' =
    speedMag < 18 ? 'idle' : canSprint ? 'run' : 'walk';

  return {
    vx: state.velX,
    vy: state.velY,
    locomotion,
    isSprinting: canSprint,
    startedDodge: false,
    staminaDelta,
    direction8: state.lastDirection8,
    cardinalDir: state.lastCardinalDir,
  };
}

import { ComputedPlayerStats, EnemyConfig } from '../../types/game';

export interface AttackSpec {
  id: 'combo_1' | 'combo_2' | 'combo_3' | 'heavy' | 'eclipse_close' | 'eclipse_wave';
  damageMultiplier: number;
  range: number;
  hitboxRadius: number;
  arcHalfWidthRad: number;
  knockback: number;
  hitstopMs: number;
  lockMs: number;
  activeMs: number;
  canStagger: boolean;
  shakeDuration: number;
  shakeIntensity: number;
}

export const COMBO_ATTACK_SPECS: [AttackSpec, AttackSpec, AttackSpec] = [
  {
    id: 'combo_1',
    damageMultiplier: 1.0,
    range: 56,
    hitboxRadius: 24,
    arcHalfWidthRad: 1.35,
    knockback: 120,
    hitstopMs: 28,
    lockMs: 195,
    activeMs: 110,
    canStagger: false,
    shakeDuration: 0,
    shakeIntensity: 0,
  },
  {
    id: 'combo_2',
    damageMultiplier: 1.16,
    range: 60,
    hitboxRadius: 26,
    arcHalfWidthRad: 1.4,
    knockback: 140,
    hitstopMs: 34,
    lockMs: 205,
    activeMs: 110,
    canStagger: false,
    shakeDuration: 55,
    shakeIntensity: 0.0022,
  },
  {
    id: 'combo_3',
    damageMultiplier: 1.45,
    range: 68,
    hitboxRadius: 30,
    arcHalfWidthRad: 1.65,
    knockback: 195,
    hitstopMs: 56,
    lockMs: 265,
    activeMs: 130,
    canStagger: true,
    shakeDuration: 95,
    shakeIntensity: 0.0042,
  },
];

export const HEAVY_ATTACK_SPEC: AttackSpec = {
  id: 'heavy',
  damageMultiplier: 1.95,
  range: 76,
  hitboxRadius: 34,
  arcHalfWidthRad: 1.9,
  knockback: 245,
  hitstopMs: 74,
  lockMs: 350,
  activeMs: 140,
  canStagger: true,
  shakeDuration: 145,
  shakeIntensity: 0.0065,
};

export const ECLIPSE_CLOSE_SPEC: AttackSpec = {
  id: 'eclipse_close',
  damageMultiplier: 1.65,
  range: 84,
  hitboxRadius: 38,
  arcHalfWidthRad: 2.25,
  knockback: 220,
  hitstopMs: 58,
  lockMs: 255,
  activeMs: 140,
  canStagger: true,
  shakeDuration: 195,
  shakeIntensity: 0.009,
};

export const ECLIPSE_WAVE_DAMAGE_MULT = 2.4;

export interface DamageResult {
  damage: number;
  isCrit: boolean;
}

export function normalizeAngle(angle: number): number {
  let a = angle;
  while (a > Math.PI) a -= Math.PI * 2;
  while (a < -Math.PI) a += Math.PI * 2;
  return a;
}

export function isTargetWithinArc(
  originX: number,
  originY: number,
  aimAngle: number,
  targetX: number,
  targetY: number,
  maxRange: number,
  arcHalfWidthRad: number,
  targetRadiusPad = 16
): boolean {
  const dx = targetX - originX;
  const dy = targetY - originY;
  const dist = Math.hypot(dx, dy);
  if (dist > maxRange + targetRadiusPad) return false;
  if (dist <= 26) return true;
  const angleToTarget = Math.atan2(dy, dx);
  const diff = Math.abs(normalizeAngle(angleToTarget - aimAngle));
  return diff <= arcHalfWidthRad;
}

export function computePlayerAttackDamage(
  stats: Pick<ComputedPlayerStats, 'attack' | 'critRate' | 'critDamage'>,
  enemyCfg: Pick<EnemyConfig, 'defense'>,
  multiplier: number,
  rng: () => number = Math.random
): DamageResult {
  const isCrit = rng() * 100 < stats.critRate;
  const critMult = isCrit ? stats.critDamage / 100 : 1;
  const raw = stats.attack * multiplier * critMult;
  const damage = Math.max(3, Math.round(raw - enemyCfg.defense * 0.45));
  return { damage, isCrit };
}

export function computeEnemyAttackDamage(
  rawEnemyAttack: number,
  playerDefense: number
): number {
  return Math.max(2, Math.round(rawEnemyAttack - playerDefense * 0.55));
}

import Phaser from 'phaser';

export interface OcclusionPair {
  topSprite: Phaser.GameObjects.Sprite;
  baseY: number;
  halfW: number;
  topH: number;
}

export class DepthSortSystem {
  private occluders: OcclusionPair[] = [];

  public clear(): void {
    this.occluders = [];
  }

  public registerOccluder(
    topSprite: Phaser.GameObjects.Sprite,
    baseY: number,
    halfW: number,
    topH: number
  ): void {
    this.occluders.push({ topSprite, baseY, halfW, topH });
  }

  public update(playerX: number, playerY: number, dt: number): void {
    const fadeSpeed = Math.min(1, 10 * dt);
    for (const occ of this.occluders) {
      const behind =
        playerY < occ.baseY - 4 &&
        playerY > occ.baseY - occ.topH &&
        Math.abs(playerX - occ.topSprite.x) <= occ.halfW;
      const targetAlpha = behind ? 0.56 : 1.0;
      occ.topSprite.alpha = Phaser.Math.Linear(occ.topSprite.alpha, targetAlpha, fadeSpeed);
    }
  }
}

import Phaser from 'phaser';
import { RegionId } from '../../types/game';
import { getRegionAtWorldPos } from '../world/ElyndraMap';

export class EnvironmentalEffects {
  private scene: Phaser.Scene;
  private fireflyTimer = 0;
  private leafTimer = 0;
  private mistTimer = 0;
  private lightTimer = 0;
  private moodOverlay!: Phaser.GameObjects.Rectangle;
  private lastRegion: RegionId = 'forest';

  constructor(scene: Phaser.Scene) {
    this.scene = scene;
    // Screen-fixed subtle color atmosphere tint (clear daylight in meadow & village)
    this.moodOverlay = scene.add
      .rectangle(640, 360, 1280, 720, 0x0f172a, 0)
      .setScrollFactor(0)
      .setDepth(4990);
  }

  public addPixelLight(
    x: number,
    y: number,
    tint: number,
    scale: number,
    alpha: number,
    pulse = true
  ): Phaser.GameObjects.Image {
    const light = this.scene.add
      .image(x, y, 'light_pool')
      .setTint(tint)
      .setScale(scale)
      .setAlpha(alpha)
      .setBlendMode(Phaser.BlendModes.ADD)
      .setDepth(4400);

    if (pulse) {
      this.scene.tweens.add({
        targets: light,
        alpha: { from: alpha * 0.78, to: Math.min(1, alpha * 1.25) },
        scale: { from: scale * 0.94, to: scale * 1.07 },
        duration: Phaser.Math.Between(1400, 2200),
        yoyo: true,
        repeat: -1,
        ease: 'Sine.easeInOut',
      });
    }
    return light;
  }

  public update(dtMs: number, playerX: number, playerY: number): void {
    const region = getRegionAtWorldPos(playerX, playerY);
    if (region !== this.lastRegion) {
      this.lastRegion = region;
      this.applyRegionMood(region);
    }

    const cam = this.scene.cameras.main;
    const view = cam.worldView;

    // 1. Fireflies & Arcane Motes
    this.fireflyTimer += dtMs;
    if (this.fireflyTimer >= 190) {
      this.fireflyTimer = 0;
      const fx = Phaser.Math.Between(Math.floor(view.left + 16), Math.floor(view.right - 16));
      const fy = Phaser.Math.Between(Math.floor(view.top + 16), Math.floor(view.bottom - 16));
      const r = getRegionAtWorldPos(fx, fy);
      const tint =
        r === 'forest'
          ? 0x6ee7b7
          : r === 'village'
          ? 0xfde047
          : r === 'ruins'
          ? 0xc084fc
          : 0x38bdf8;

      const dot = this.scene.add
        .sprite(fx, fy, 'particle_glow')
        .setTint(tint)
        .setAlpha(0)
        .setScale(Phaser.Math.FloatBetween(0.4, 0.75))
        .setBlendMode(Phaser.BlendModes.ADD)
        .setDepth(4950);

      this.scene.tweens.add({
        targets: dot,
        alpha: { from: 0, to: 0.78 },
        x: fx + Phaser.Math.Between(-18, 18),
        y: fy - Phaser.Math.Between(14, 32),
        duration: 1800,
        yoyo: true,
        onComplete: () => dot.destroy(),
      });
    }

    // 2. Drifting Forest Leaves (forest & village border)
    this.leafTimer += dtMs;
    if (this.leafTimer >= 360) {
      this.leafTimer = 0;
      if (region === 'forest' || region === 'village') {
        const lx = Phaser.Math.Between(Math.floor(view.left), Math.floor(view.right));
        const ly = view.top + 12;
        const col = region === 'forest' ? 0x4ade80 : 0xfbbf24;
        const leaf = this.scene.add
          .rectangle(lx, ly, 3, 2, col, 0.75)
          .setDepth(4940);
        this.scene.tweens.add({
          targets: leaf,
          x: lx + Phaser.Math.Between(24, 52),
          y: ly + Phaser.Math.Between(90, 170),
          angle: Phaser.Math.Between(-90, 90),
          alpha: 0,
          duration: Phaser.Math.Between(2200, 3200),
          onComplete: () => leaf.destroy(),
        });
      }
    }

    // 3. Twilight Mist Wisps
    this.mistTimer += dtMs;
    if (this.mistTimer >= 1200) {
      this.mistTimer = 0;
      const mx = Phaser.Math.Between(Math.floor(view.left + 40), Math.floor(view.right - 40));
      const my = Phaser.Math.Between(Math.floor(view.top + 40), Math.floor(view.bottom - 40));
      const mistTint = region === 'ruins' || region === 'dungeon' ? 0x8b5cf6 : 0x38bdf8;
      const mist = this.scene.add
        .image(mx, my, 'light_pool')
        .setTint(mistTint)
        .setScale(Phaser.Math.FloatBetween(1.6, 2.6))
        .setAlpha(0)
        .setBlendMode(Phaser.BlendModes.ADD)
        .setDepth(4390);
      this.scene.tweens.add({
        targets: mist,
        alpha: { from: 0, to: 0.08 },
        x: mx + Phaser.Math.Between(28, 64),
        duration: 3400,
        yoyo: true,
        onComplete: () => mist.destroy(),
      });
    }

    // 4. Subtle Sunbeam / Torch Sparkle Drift
    this.lightTimer += dtMs;
    if (this.lightTimer >= 850 && region === 'forest') {
      this.lightTimer = 0;
      const sx = Phaser.Math.Between(Math.floor(view.left + 40), Math.floor(view.right - 40));
      const sy = Phaser.Math.Between(Math.floor(view.top + 40), Math.floor(view.bottom - 40));
      const sun = this.scene.add
        .image(sx, sy, 'light_pool')
        .setTint(0xa7f3d0)
        .setScale(1.8)
        .setAlpha(0)
        .setBlendMode(Phaser.BlendModes.ADD)
        .setDepth(4395);
      this.scene.tweens.add({
        targets: sun,
        alpha: { from: 0, to: 0.1 },
        duration: 2400,
        yoyo: true,
        onComplete: () => sun.destroy(),
      });
    }
  }

  private applyRegionMood(region: RegionId): void {
    const moodMap: Record<RegionId, { color: number; alpha: number }> = {
      forest: { color: 0x73a07d, alpha: 0 },
      village: { color: 0xfef3c7, alpha: 0 },
      ruins: { color: 0x312e81, alpha: 0.09 },
      dungeon: { color: 0x1e1b4b, alpha: 0.14 },
    };
    const m = moodMap[region];
    this.moodOverlay.setFillStyle(m.color, m.alpha);
  }
}

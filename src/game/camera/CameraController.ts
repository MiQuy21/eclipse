import Phaser from 'phaser';
import { Direction8 } from '../../types/game';
import { direction8ToVector } from '../animation/PlayerAnimationController';
import { WORLD_HEIGHT, WORLD_WIDTH } from '../world/ElyndraMap';

export class CameraController {
  private camera: Phaser.Cameras.Scene2D.Camera;
  private lookX = 0;
  private lookY = 0;

  constructor(scene: Phaser.Scene, target: Phaser.GameObjects.GameObject) {
    this.camera = scene.cameras.main;
    this.camera.setBounds(0, 0, WORLD_WIDTH, WORLD_HEIGHT);
    this.camera.setBackgroundColor('#070b16');
    this.camera.setZoom(2);
    this.camera.setRoundPixels(true);
    this.camera.startFollow(target, true, 0.14, 0.14);
  }

  public update(dt: number, facingDir: Direction8, isMoving: boolean): void {
    const vec = direction8ToVector(facingDir);
    const maxLook = isMoving ? 18 : 8;
    const targetX = -vec.x * maxLook;
    const targetY = -vec.y * maxLook;

    const factor = Math.min(1, 5.5 * dt);
    this.lookX = Phaser.Math.Linear(this.lookX, targetX, factor);
    this.lookY = Phaser.Math.Linear(this.lookY, targetY, factor);

    // Offset follows round pixel boundary cleanly
    this.camera.setFollowOffset(Math.round(this.lookX), Math.round(this.lookY));
  }

  public shake(durationMs: number, intensity: number): void {
    this.camera.shake(durationMs, intensity);
  }
}

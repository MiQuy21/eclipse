import Phaser from 'phaser';
import { generateAllPixelGameTextures } from './WorldPixelSprites';

export function generateAllGameTextures(scene: Phaser.Scene): void {
  generateAllPixelGameTextures(scene);
}

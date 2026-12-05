import Phaser from 'phaser';
import { SaveSystem } from '../systems/SaveSystem';
export class BootScene extends Phaser.Scene {
  constructor() { super('Boot'); }
  create() { SaveSystem.load(); this.scene.start('Preload'); }
}

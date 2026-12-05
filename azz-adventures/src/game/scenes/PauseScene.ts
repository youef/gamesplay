import Phaser from 'phaser';
import { txt, button, fade } from '../ui/Menus';
export class PauseScene extends Phaser.Scene {
  constructor() { super('Pause'); }
  create(d: { level: number }) {
    this.add.rectangle(480, 270, 960, 540, 0x000000, 0.55);
    txt(this, 480, 120, 'إيقاف مؤقت', 44, '#ffd54a');
    const resume = () => { this.scene.stop(); this.scene.resume('Game'); };
    button(this, 480, 210, 300, 56, 'متابعة', resume, 0x22c55e);
    button(this, 480, 284, 300, 56, 'إعادة المرحلة', () => { this.scene.stop('Game'); this.scene.stop('UI'); this.scene.start('Game', { level: d.level }); });
    button(this, 480, 358, 300, 56, 'القائمة الرئيسية', () => { this.scene.stop('Game'); this.scene.stop('UI'); fade(this, 'Menu'); }, 0x38bdf8);
  }
}

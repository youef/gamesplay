import Phaser from 'phaser';
import { txt, button, panel, fade } from '../ui/Menus';

export class PauseScene extends Phaser.Scene {
  constructor() { super('Pause'); }
  create(d: { level: number }) {
    this.add.rectangle(480, 270, 960, 540, 0x061426, 0.72);
    panel(this, 480, 270, 510, 390, 0x102b49, 0.97);
    this.add.circle(480, 112, 43, 0xffd36b, 0.14);
    txt(this, 480, 112, 'Ⅱ', 38, '#ffe08a');
    txt(this, 480, 178, 'استراحة محارب', 38, '#ffffff');
    txt(this, 480, 218, 'خذ نفساً... المغامرة بانتظارك', 17, '#cceeff');
    const resume = () => { this.scene.stop(); this.scene.resume('Game'); };
    button(this, 480, 286, 330, 54, 'متابعة اللعب', resume, 0x239b79);
    button(this, 480, 354, 330, 50, 'إعادة المرحلة', () => {
      this.scene.stop('Game'); this.scene.stop('UI'); this.scene.stop(); this.scene.start('Game', { level: d.level });
    }, 0xe59b3b);
    button(this, 480, 418, 330, 48, 'العودة إلى الخريطة', () => {
      this.scene.stop('Game'); this.scene.stop('UI'); this.scene.stop(); fade(this, 'Menu', { levels: true });
    }, 0x536b85);
  }
}

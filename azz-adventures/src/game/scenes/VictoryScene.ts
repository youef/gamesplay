import Phaser from 'phaser';
import { txt, button, fade } from '../ui/Menus';
import { LEVELS } from '../data/levels';
import { Azz } from '../entities/Azz';
export class VictoryScene extends Phaser.Scene {
  constructor() { super('Victory'); }
  create(d: { level: number; coins: number; stars: number; total: number; win: boolean }) {
    this.add.rectangle(480, 270, 960, 540, 0x000000, 0.6);
    this.add.rectangle(480, 270, 640, 420, 0xfff3d6).setStrokeStyle(8, 0x3b2a14);
    if (!d.win) {
      txt(this, 480, 130, 'حاول مرة أخرى!', 44, '#ff8a65');
      button(this, 480, 300, 300, 60, 'إعادة المحاولة', () => { this.scene.stop('Game'); this.scene.stop('UI'); this.scene.start('Game', { level: d.level }); });
      button(this, 480, 380, 300, 56, 'القائمة الرئيسية', () => { this.scene.stop('Game'); this.scene.stop('UI'); fade(this, 'Menu'); }, 0x38bdf8); return;
    }
    Azz.anims(this); const a = this.add.sprite(300, 330, 'azz', 28).setOrigin(0.5, 1).setScale(1.6); a.play('azz-celebrate');
    txt(this, 480, 100, 'أحسنت يا عز!', 44, '#ffd54a');
    for (let i = 0; i < 3; i++) this.add.image(420 + i * 70, 190, 'star').setScale(2.6).setAlpha(i < d.stars ? 1 : 0.2);
    txt(this, 560, 265, `العملات: ${d.coins}`, 28, '#ffd54a'); txt(this, 560, 305, `النجوم: ${d.stars} / ${d.total}`, 26);
    const next = d.level + 1 < LEVELS.length;
    const go = (to: string, data?: object) => { this.scene.stop('Game'); this.scene.stop('UI'); fade(this, to, data); };
    if (next) button(this, 560, 380, 260, 54, 'المرحلة التالية', () => { this.scene.stop('Game'); this.scene.stop('UI'); this.scene.start('Game', { level: d.level + 1 }); }, 0x22c55e);
    else txt(this, 560, 380, 'انتهت مراحل هذا العالم!', 22);
    button(this, 440, 450, 170, 46, 'إعادة', () => { this.scene.stop('Game'); this.scene.stop('UI'); this.scene.start('Game', { level: d.level }); }, 0xf59e0b);
    button(this, 650, 450, 170, 46, 'القائمة', () => go('Menu', { levels: true }), 0x38bdf8);
  }
}

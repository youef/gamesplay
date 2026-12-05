import Phaser from 'phaser';
import { txt, button, panel, fade } from '../ui/Menus';
import { LEVELS } from '../data/levels';
import { Azz } from '../entities/Azz';

export class VictoryScene extends Phaser.Scene {
  constructor() { super('Victory'); }
  create(d: { level: number; coins: number; stars: number; total: number; win: boolean }) {
    this.add.rectangle(480, 270, 960, 540, 0x061426, 0.78);
    panel(this, 480, 270, 680, 450, 0x102b49, 0.98);
    const nextScene = (to: string, data?: object) => {
      this.scene.stop('Game'); this.scene.stop('UI'); fade(this, to, data);
    };
    if (!d.win) {
      this.add.circle(480, 145, 48, 0xff8a65, 0.15);
      txt(this, 480, 145, '↻', 48, '#ffb08f');
      txt(this, 480, 218, 'لا تستسلم يا عز!', 42, '#ffffff');
      txt(this, 480, 265, 'كل محاولة تقرّبك من الفوز', 19, '#cceeff');
      button(this, 480, 337, 310, 56, 'حاول من جديد', () => {
        this.scene.stop('Game'); this.scene.stop('UI'); this.scene.start('Game', { level: d.level });
      }, 0x239b79);
      button(this, 480, 408, 310, 50, 'العودة إلى الخريطة', () => nextScene('Menu', { levels: true }), 0x536b85);
      return;
    }

    Azz.anims(this);
    const a = this.add.sprite(480, 385, 'azz', 28).setOrigin(0.5, 1).setScale(1.42);
    a.play('azz-celebrate');
    this.add.circle(480, 135, 61, 0xffd36b, 0.13);
    txt(this, 480, 112, '✦', 48, '#ffe08a');
    txt(this, 480, 184, 'إنجاز رائع يا عز!', 39, '#ffffff');
    for (let i = 0; i < 3; i++) {
      const star = this.add.image(408 + i * 72, 242, 'star').setScale(2.25).setAlpha(i < d.stars ? 1 : 0.2);
      if (i < d.stars) this.tweens.add({ targets: star, angle: 12, duration: 500 + i * 100, yoyo: true, repeat: -1 });
    }
    panel(this, 480, 310, 390, 54, 0x0b2038, 0.8);
    txt(this, 480, 310, '🪙  ' + d.coins + '          ★  ' + d.stars + ' / ' + d.total, 21, '#ffe08a');
    const next = d.level + 1 < LEVELS.length;
    if (next) button(this, 480, 388, 300, 54, 'المرحلة التالية  ←', () => {
      this.scene.stop('Game'); this.scene.stop('UI'); this.scene.start('Game', { level: d.level + 1 });
    }, 0x239b79);
    else txt(this, 480, 390, 'أنهيت جميع مراحل هذا العالم!', 21, '#bcebd8');
    button(this, 480, 458, 300, 46, 'خريطة المراحل', () => nextScene('Menu', { levels: true }), 0x536b85);
  }
}

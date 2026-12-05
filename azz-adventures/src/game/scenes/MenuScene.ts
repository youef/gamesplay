import Phaser from 'phaser';
import { txt, button, fade } from '../ui/Menus';
import { SaveSystem } from '../systems/SaveSystem';
import { LEVELS } from '../data/levels';
import { Azz } from '../entities/Azz';
import { Sfx } from '../systems/AudioSystem';
export class MenuScene extends Phaser.Scene {
  constructor() { super('Menu'); }
  create(data: { levels?: boolean }) {
    this.cameras.main.fadeIn(250, 0, 0, 0);
    const bg = this.add.graphics(); bg.fillGradientStyle(0x5ab6f5, 0x5ab6f5, 0xd8f3ff, 0xd8f3ff, 1).fillRect(0, 0, 960, 540);
    const hills = this.add.tileSprite(0, 300, 960, 200, 'hills').setOrigin(0, 0);
    const clouds = [0, 1, 2].map(i => this.add.image(150 + i * 330, 90 + i * 40, 'cloud').setScale(1.5).setAlpha(0.9));
    this.add.tileSprite(0, 480, 960, 60, 'ground').setOrigin(0, 0);
    this.events.on('update', () => { hills.tilePositionX += 0.3; clouds.forEach((c, i) => { c.x += 0.2 + i * 0.1; if (c.x > 1060) c.x = -100; }); });
    Azz.anims(this);
    const azz = this.add.sprite(210, 484, 'azz', 0).setOrigin(0.5, 1).setScale(1.7); azz.play('azz-wave');
    this.tweens.add({ targets: azz, y: 478, duration: 500, yoyo: true, repeat: -1 });
    txt(this, 600, 90, 'AZZ ADVENTURES', 52, '#ffd54a'); txt(this, 600, 150, 'مغامرات عز', 40, '#ffffff');
    if (data?.levels) this.levelSelect(); else this.mainMenu();
  }
  private mainMenu() {
    const sv = SaveSystem.data; let y = 240;
    const start = (i: number) => { Sfx.unlock(); fade(this, 'Game', { level: i }); };
    if (sv.lastLevel > 0 || sv.coins > 0) { button(this, 600, y, 300, 56, 'متابعة اللعبة', () => start(Math.min(sv.lastLevel, LEVELS.length - 1)), 0x22c55e); y += 74; }
    button(this, 600, y, 300, 56, 'ابدأ اللعب', () => start(0)); y += 74;
    button(this, 600, y, 300, 56, 'اختيار المراحل', () => { Sfx.unlock(); this.scene.restart({ levels: true }); }, 0x38bdf8); y += 74;
    button(this, 600, y, 300, 50, 'إعادة ضبط اللعبة', () => { if (confirm('هل تريد مسح كل التقدم؟')) { SaveSystem.reset(); this.scene.restart(); } }, 0xef4444);
    txt(this, 600, 520, `🪙 ${sv.coins}   ⭐ ${sv.stars}`, 18);
  }
  private levelSelect() {
    const sv = SaveSystem.data;
    LEVELS.forEach((l, i) => {
      const open = i < sv.unlocked, x = 420 + (i % 3) * 170, y = 270 + Math.floor(i / 3) * 130;
      button(this, x, y, 150, 100, open ? l.id : '🔒', () => open && fade(this, 'Game', { level: i }), open ? 0xf59e0b : 0x94a3b8);
      const b = sv.best[l.id]; if (open) txt(this, x, y + 70, '⭐'.repeat(b?.stars || 0) + '☆'.repeat(3 - (b?.stars || 0)), 18);
    });
    button(this, 600, 480, 220, 46, 'رجوع', () => this.scene.restart(), 0x64748b);
  }
}

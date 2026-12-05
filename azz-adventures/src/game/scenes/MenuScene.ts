import Phaser from 'phaser';
import { txt, button, panel, fade } from '../ui/Menus';
import { SaveSystem } from '../systems/SaveSystem';
import { LEVELS } from '../data/levels';
import { WORLDS } from '../data/worlds';
import { Azz } from '../entities/Azz';
import { Sfx } from '../systems/AudioSystem';

export class MenuScene extends Phaser.Scene {
  private clouds: Phaser.GameObjects.Image[] = [];
  constructor() { super('Menu'); }

  create(data: { levels?: boolean } = {}) {
    this.cameras.main.fadeIn(350, 4, 14, 28);
    this.drawBackdrop();
    Azz.anims(this);
    const sv = SaveSystem.data;
    if (data.levels) this.levelSelect();
    else this.mainMenu();
    this.add.text(22, 518, 'AZZ ADVENTURES  •  v1.0', {
      fontFamily: 'Arial', fontSize: '11px', color: '#d7eaff',
      letterSpacing: 2
    }).setOrigin(0, 1).setAlpha(0.62).setScrollFactor(0);
    this.add.text(938, 518, 'مغامرة تبدأ بخطوة', {
      fontFamily: 'Tahoma, Arial', fontSize: '13px', color: '#eaf5ff'
    }).setOrigin(1, 1).setAlpha(0.75);
    this.events.on('update', (_t: number, dt: number) => {
      this.clouds.forEach((c, i) => { c.x += dt * (0.008 + i * 0.001); if (c.x > 1080) c.x = -140; });
    });
  }

  private drawBackdrop() {
    const bg = this.add.graphics();
    bg.fillGradientStyle(0x102d55, 0x1d4d78, 0x73b9c7, 0xc2e6d6, 1).fillRect(0, 0, 960, 540);
    this.add.circle(770, 95, 54, 0xffe5a0, 0.92);
    this.add.circle(770, 95, 72, 0xffe5a0, 0.08);
    for (let i = 0; i < 5; i++) {
      const cloud = this.add.image(80 + i * 225, 80 + (i % 3) * 42, 'soft-cloud')
        .setScale(0.72 + (i % 2) * 0.22).setAlpha(0.66).setDepth(0);
      this.clouds.push(cloud);
    }
    this.add.tileSprite(0, 290, 960, 250, 'far-mountains').setOrigin(0).setAlpha(0.82);
    this.add.tileSprite(0, 350, 960, 190, 'hills').setOrigin(0).setAlpha(0.9);
    this.add.tileSprite(0, 470, 960, 70, 'ground').setOrigin(0);
    for (let i = 0; i < 12; i++) {
      const x = i * 92 + 18;
      this.add.image(x, 470, i % 3 === 0 ? 'tree' : 'bush').setOrigin(0.5, 1)
        .setScale(i % 3 === 0 ? 0.48 : 0.7).setAlpha(0.82).setDepth(1);
    }
    const sparkle = this.add.particles(0, 0, 'spark', {
      x: { min: 20, max: 940 }, y: { min: 25, max: 360 }, speed: { min: 3, max: 18 },
      lifespan: 4200, quantity: 1, frequency: 180, scale: { start: 1.4, end: 0 }, alpha: { start: 0.7, end: 0 }
    }).setDepth(2);
    this.events.once('shutdown', () => sparkle.destroy());
  }

  private brandBlock() {
    panel(this, 665, 142, 500, 184, 0x102b49, 0.76);
    txt(this, 665, 91, 'AZZ', 66, '#ffe08a', '#49351e');
    txt(this, 665, 151, 'ADVENTURES', 26, '#ffffff', '#18314e');
    txt(this, 665, 204, 'مغامرات عز', 42, '#ffffff', '#17314d');
    txt(this, 665, 246, 'اقفز • اكتشف • واجه التحدي', 17, '#cceeff', '#17314d');
    const azz = this.add.sprite(245, 443, 'azz', 0).setOrigin(0.5, 1).setScale(2.12).setDepth(4);
    azz.play('azz-wave');
    this.tweens.add({ targets: azz, y: 435, duration: 850, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
    const pet = this.add.image(335, 447, 'pet').setOrigin(0.5, 1).setScale(1.55).setDepth(4);
    this.tweens.add({ targets: pet, y: 438, duration: 650, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
  }

  private mainMenu() {
    const sv = SaveSystem.data;
    this.brandBlock();
    panel(this, 665, 397, 500, 202, 0x102b49, 0.84);
    const hasProgress = sv.lastLevel > 0 || sv.coins > 0;
    if (hasProgress) {
      button(this, 665, 326, 340, 52, '▶  متابعة المغامرة', () => {
        Sfx.unlock(); fade(this, 'Game', { level: Math.min(sv.lastLevel, LEVELS.length - 1) });
      }, 0x239b79);
      button(this, 665, 389, 340, 48, 'ابدأ مغامرة جديدة', () => {
        Sfx.unlock(); fade(this, 'Game', { level: 0 });
      }, 0x287fba);
    } else {
      button(this, 665, 352, 340, 58, '▶  ابدأ المغامرة', () => {
        Sfx.unlock(); fade(this, 'Game', { level: 0 });
      }, 0x239b79);
    }
    button(this, 665, hasProgress ? 450 : 423, 160, 44, 'خريطة العوالم', () => {
      Sfx.unlock(); this.scene.restart({ levels: true });
    }, 0xe59b3b);
    button(this, 840, hasProgress ? 450 : 423, 160, 44, 'إعادة التقدم', () => {
      if (confirm('هل تريد مسح جميع مراحل وإنجازات اللعبة؟')) { SaveSystem.reset(); SaveSystem.save(); this.scene.restart(); }
    }, 0x536b85);
    const statsY = 496;
    txt(this, 565, statsY, '🪙  ' + sv.coins, 19, '#ffe08a');
    txt(this, 690, statsY, '★  ' + sv.stars, 19, '#fff4a8');
    txt(this, 810, statsY, 'المراحل  ' + sv.unlocked + ' / ' + LEVELS.length, 16, '#d9efff');
  }

  private levelSelect() {
    const sv = SaveSystem.data;
    const world = WORLDS[0];
    panel(this, 480, 82, 780, 112, 0x102b49, 0.84);
    txt(this, 480, 48, 'خريطة المغامرة', 35, '#ffe08a');
    txt(this, 480, 104, world.name, 24, '#ffffff');
    txt(this, 480, 137, 'اختر بوابتك التالية، واجمع النجوم لفتح الطريق', 15, '#cceeff');
    const positions = [{ x: 235, y: 290 }, { x: 480, y: 390 }, { x: 725, y: 290 }];
    const line = this.add.graphics().setDepth(1);
    line.lineStyle(9, 0x183c56, 0.72).beginPath().moveTo(positions[0].x, positions[0].y).lineTo(positions[1].x, positions[1].y).lineTo(positions[2].x, positions[2].y).strokePath();
    line.lineStyle(4, 0xb9dcae, 0.9).beginPath().moveTo(positions[0].x, positions[0].y).lineTo(positions[1].x, positions[1].y).lineTo(positions[2].x, positions[2].y).strokePath();
    LEVELS.forEach((l, i) => {
      const p = positions[i] || { x: 235 + (i % 3) * 245, y: 285 + Math.floor(i / 3) * 90 };
      const open = i < sv.unlocked;
      const best = sv.best[l.id];
      const color = open ? 0x218c72 : 0x536b85;
      const glow = this.add.circle(p.x, p.y, 53, open ? 0xffd36b : 0x8da0b4, 0.13).setDepth(2);
      this.tweens.add({ targets: glow, scale: 1.18, alpha: 0.04, duration: 1100, yoyo: true, repeat: -1 });
      const node = this.add.circle(p.x, p.y, 39, color, 1).setStrokeStyle(5, open ? 0xffe09a : 0xc1cfdb, 1).setDepth(3);
      node.setInteractive({ useHandCursor: open });
      txt(this, p.x, p.y - 5, open ? String(i + 1).padStart(2, '0') : '🔒', 24, '#ffffff').setDepth(4);
      txt(this, p.x, p.y + 67, l.name, 17, '#ffffff').setDepth(4);
      txt(this, p.x, p.y + 91, open ? '★'.repeat(best?.stars || 0) + '☆'.repeat(3 - (best?.stars || 0)) : 'مغلق', 16, '#ffe08a').setDepth(4);
      if (open) node.on('pointerup', () => { Sfx.click(); fade(this, 'Game', { level: i }); });
      if (open) node.on('pointerover', () => node.setScale(1.08));
      if (open) node.on('pointerout', () => node.setScale(1));
    });
    panel(this, 480, 500, 330, 54, 0x102b49, 0.8);
    txt(this, 480, 500, '🪙  ' + sv.coins + '      ★  ' + sv.stars, 20, '#ffe08a');
    button(this, 110, 500, 150, 42, 'رجوع', () => this.scene.restart(), 0x536b85);
  }
}

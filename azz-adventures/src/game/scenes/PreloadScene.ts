import Phaser from 'phaser';
import azzUrl from '../../assets/sprites/azz.png';
import { txt } from '../ui/Menus';
export class PreloadScene extends Phaser.Scene {
  constructor() { super('Preload'); }
  preload() {
    this.cameras.main.setBackgroundColor('#1b2a41');
    txt(this, 480, 240, 'AZZ ADVENTURES', 40, '#ffd54a'); const bar = this.add.graphics();
    this.load.on('progress', (p: number) => { bar.clear().fillStyle(0xffffff, 1).fillRect(280, 300, 400 * p, 14); });
    this.load.spritesheet('azz', azzUrl, { frameWidth: 144, frameHeight: 136 });
  }
  create() { this.makeTextures(); this.scene.start('Menu'); }
  private makeTextures() {
    const g = this.make.graphics({ x: 0, y: 0 }, false);
    const T = (k: string, w: number, h: number, fn: () => void) => { g.clear(); fn(); g.generateTexture(k, w, h); };
    const px = (c: number, x: number, y: number, w: number, h: number) => g.fillStyle(c, 1).fillRect(x, y, w, h);
    T('ground', 32, 64, () => { px(0x8d5a2b, 0, 0, 32, 64); px(0x7a4b20, 4, 20, 6, 4); px(0x7a4b20, 20, 34, 8, 4); px(0x9c6a38, 10, 46, 6, 4); px(0x4caf50, 0, 0, 32, 10); px(0x6fcf6f, 0, 0, 32, 4); px(0x388e3c, 0, 10, 32, 3); for (let i = 0; i < 32; i += 8) px(0x4caf50, i, 10, 4, 5); });
    T('plat', 32, 16, () => { px(0x6d4c2a, 0, 0, 32, 16); px(0x4caf50, 0, 0, 32, 6); px(0x6fcf6f, 0, 0, 32, 2); px(0x4e3419, 0, 14, 32, 2); px(0x8a6035, 6, 8, 8, 3); });
    T('coin', 16, 16, () => { px(0x8a5a00, 3, 0, 10, 16); px(0x8a5a00, 0, 3, 16, 10); px(0xffc107, 3, 2, 10, 12); px(0xffc107, 2, 3, 12, 10); px(0xfff59d, 5, 3, 3, 8); px(0xe69500, 9, 4, 2, 8); });
    T('star', 24, 24, () => { const pts: Phaser.Math.Vector2[] = []; for (let i = 0; i < 10; i++) { const r = i % 2 ? 5 : 12, a = -Math.PI / 2 + i * Math.PI / 5; pts.push(new Phaser.Math.Vector2(12 + Math.cos(a) * r, 12.5 + Math.sin(a) * r)); } g.fillStyle(0xffee58, 1).lineStyle(2, 0x8a5a00, 1).fillPoints(pts, true).strokePoints(pts, true); px(0xffffff, 10, 8, 3, 3); });
    T('heart', 16, 16, () => { const c = 0xe53935; px(c, 2, 2, 5, 3); px(c, 9, 2, 5, 3); px(c, 1, 4, 14, 4); px(c, 2, 8, 12, 2); px(c, 4, 10, 8, 2); px(c, 6, 12, 4, 2); px(0xffcdd2, 3, 3, 2, 2); });
    T('slime', 28, 22, () => { px(0x2e7d32, 2, 6, 24, 16); px(0x2e7d32, 6, 2, 16, 20); px(0x66bb6a, 4, 6, 20, 14); px(0x66bb6a, 8, 3, 12, 17); px(0xa5d6a7, 8, 5, 6, 3); px(0xffffff, 7, 10, 5, 5); px(0xffffff, 16, 10, 5, 5); px(0x111111, 9, 12, 3, 3); px(0x111111, 18, 12, 3, 3); });
    T('spike', 32, 16, () => { g.fillStyle(0x90a4ae, 1).lineStyle(2, 0x37474f, 1); for (let i = 0; i < 2; i++) { g.fillTriangle(i * 16, 16, i * 16 + 8, 0, i * 16 + 16, 16); g.strokeTriangle(i * 16, 16, i * 16 + 8, 0, i * 16 + 16, 16); } });
    T('flag', 24, 56, () => { px(0x5d4037, 3, 0, 4, 56); px(0xbdbdbd, 3, 0, 4, 3); px(0x9e9e9e, 7, 6, 14, 12); });
    T('flag_on', 24, 56, () => { px(0x5d4037, 3, 0, 4, 56); px(0xffd54a, 3, 0, 4, 3); px(0xff7043, 7, 6, 14, 12); px(0xffccbc, 7, 6, 14, 3); });
    T('goal', 48, 96, () => { px(0x5d4037, 0, 0, 6, 96); px(0x5d4037, 42, 0, 6, 96); px(0xfbc02d, 0, 0, 48, 8); px(0x7e57c2, 6, 8, 36, 88); px(0xb39ddb, 10, 12, 28, 80); px(0xffee58, 20, 40, 8, 8); px(0xffee58, 22, 36, 4, 16); });
    T('sign', 28, 32, () => { px(0x6d4c2a, 12, 16, 4, 16); px(0x8d6e3f, 0, 0, 28, 18); px(0xd7b377, 2, 2, 24, 14); px(0x6d4c2a, 6, 6, 16, 2); px(0x6d4c2a, 6, 10, 12, 2); });
    T('spark', 6, 6, () => { px(0xffffff, 0, 0, 6, 6); });
    T('crate', 32, 32, () => { px(0x6d3f1f, 0, 0, 32, 32); px(0xa66a35, 3, 3, 26, 26); px(0x75451f, 5, 5, 22, 22); g.lineStyle(4, 0x4e2d18, 1).strokeRect(2, 2, 28, 28); g.lineStyle(3, 0xd49a55, 1).lineBetween(5, 5, 27, 27).lineBetween(27, 5, 5, 27); px(0xe6b36b, 2, 2, 5, 5); });
    T('pet', 36, 30, () => { px(0x8d5524, 5, 10, 25, 17); px(0x8d5524, 8, 4, 8, 12); px(0x8d5524, 22, 4, 8, 12); px(0xc68642, 8, 12, 21, 13); px(0xf2c078, 12, 17, 14, 8); px(0x3e2723, 12, 14, 3, 4); px(0x3e2723, 24, 14, 3, 4); px(0xffffff, 13, 14, 1, 1); px(0xffffff, 25, 14, 1, 1); px(0x3e2723, 18, 21, 5, 3); px(0x8d5524, 0, 16, 9, 5); px(0xc68642, 0, 13, 5, 4); px(0x5d351c, 8, 25, 6, 4); px(0x5d351c, 24, 25, 6, 4); });
    T('treasure', 30, 26, () => { px(0x5d351c, 2, 10, 26, 15); px(0x9a5b22, 3, 8, 24, 14); px(0xe5a52e, 4, 9, 22, 12); px(0xffd54f, 6, 11, 18, 8); px(0x8d4b20, 2, 7, 26, 4); px(0x8d4b20, 2, 18, 26, 4); px(0xffee58, 13, 11, 4, 8); px(0x8d4b20, 14, 12, 2, 5); px(0xfff3b0, 7, 11, 4, 2); });
    T('cloud', 120, 48, () => { px(0xffffff, 10, 20, 100, 20); px(0xffffff, 24, 10, 36, 20); px(0xffffff, 56, 4, 40, 28); px(0xdff3ff, 10, 36, 100, 4); });
    T('hills', 512, 200, () => { for (let x = 0; x < 512; x++) { const h = 70 + 34 * Math.sin(x * 2 * Math.PI / 512) + 16 * Math.sin(x * 4 * Math.PI / 512 + 1); px(0x8fd18b, x, 200 - h - 40, 1, h + 40); px(0x6fbf73, x, 200 - h * 0.5 - 20, 1, h * 0.5 + 20); } });
    T('far-mountains', 512, 250, () => {
      g.fillGradientStyle(0x9dc9f5, 0x9dc9f5, 0x6e91c9, 0x6e91c9, 0.9).fillRect(0, 0, 512, 250);
      g.fillStyle(0x8299c8, 0.85).fillPoints([new Phaser.Math.Vector2(0, 190), new Phaser.Math.Vector2(72, 78), new Phaser.Math.Vector2(145, 172), new Phaser.Math.Vector2(238, 45), new Phaser.Math.Vector2(330, 175), new Phaser.Math.Vector2(420, 82), new Phaser.Math.Vector2(512, 190), new Phaser.Math.Vector2(512, 250), new Phaser.Math.Vector2(0, 250)], true);
      g.fillStyle(0xc5d8f2, 0.8).fillPoints([new Phaser.Math.Vector2(45, 120), new Phaser.Math.Vector2(72, 78), new Phaser.Math.Vector2(99, 120), new Phaser.Math.Vector2(238, 45), new Phaser.Math.Vector2(273, 104), new Phaser.Math.Vector2(238, 85), new Phaser.Math.Vector2(208, 111), new Phaser.Math.Vector2(420, 82), new Phaser.Math.Vector2(452, 122), new Phaser.Math.Vector2(420, 105), new Phaser.Math.Vector2(390, 126)], true);
    });
    T('anime-forest', 512, 190, () => {
      g.fillGradientStyle(0x8fc9b0, 0x8fc9b0, 0x397d70, 0x397d70, 0.92).fillRect(0, 0, 512, 190);
      for (let i = 0; i < 18; i++) {
        const x = i * 31 - 12, h = 54 + (i * 37 % 82), w = 25 + (i * 13 % 20);
        g.fillStyle(i % 2 ? 0x397d70 : 0x4c987d, 0.95).fillPoints([new Phaser.Math.Vector2(x + w / 2, 190 - h), new Phaser.Math.Vector2(x + w, 190), new Phaser.Math.Vector2(x, 190)], true);
        g.fillStyle(0xb5dfb6, 0.22).fillTriangle(x + w / 2, 190 - h, x + w / 2 + 5, 190 - h + 22, x + w / 2 - 4, 190 - h + 22);
      }
    });
    T('soft-cloud', 150, 64, () => {
      g.fillStyle(0xffffff, 0.5).fillEllipse(75, 40, 132, 34);
      g.fillStyle(0xffffff, 0.72).fillEllipse(54, 31, 62, 42);
      g.fillStyle(0xffffff, 0.82).fillEllipse(88, 24, 70, 48);
      g.fillStyle(0xe8f5ff, 0.75).fillEllipse(112, 37, 54, 30);
      g.fillStyle(0xffffff, 0.45).fillEllipse(76, 48, 108, 12);
    });
    T('boss', 72, 62, () => {
      g.fillStyle(0x271c55, 0.22).fillEllipse(36, 58, 62, 8);
      g.fillStyle(0x39276f, 1).fillEllipse(36, 36, 58, 48);
      g.fillStyle(0x6d4ac0, 1).fillEllipse(36, 30, 49, 39);
      g.fillStyle(0x9d7be8, 0.9).fillEllipse(27, 21, 24, 13);
      g.fillStyle(0x51328f, 1).fillTriangle(12, 22, 8, 2, 27, 17);
      g.fillStyle(0x51328f, 1).fillTriangle(60, 22, 64, 2, 45, 17);
      g.fillStyle(0xffdf8c, 1).fillEllipse(24, 33, 15, 18);
      g.fillStyle(0xffdf8c, 1).fillEllipse(48, 33, 15, 18);
      g.fillStyle(0x4b214f, 1).fillEllipse(25, 34, 7, 12);
      g.fillStyle(0x4b214f, 1).fillEllipse(47, 34, 7, 12);
      g.fillStyle(0xffffff, 1).fillCircle(23, 29, 3);
      g.fillStyle(0xffffff, 1).fillCircle(45, 29, 3);
      g.fillStyle(0xff8ac7, 0.85).fillEllipse(36, 46, 15, 7);
      g.lineStyle(2, 0xe9d9ff, 0.9).strokeEllipse(36, 36, 58, 48);
      g.fillStyle(0xfff4b0, 0.9).fillCircle(18, 13, 2);
      g.fillStyle(0xfff4b0, 0.9).fillCircle(54, 13, 2);
    });
    T('panel', 8, 8, () => { px(0xffffff, 0, 0, 8, 8); });
    g.destroy();
    for (const k of ['ground', 'plat', 'coin', 'star', 'heart', 'slime', 'spike', 'flag', 'flag_on', 'goal', 'sign', 'spark', 'crate', 'pet', 'treasure', 'cloud', 'hills', 'boss']) this.textures.get(k).setFilter(Phaser.Textures.FilterMode.NEAREST);
  }
}

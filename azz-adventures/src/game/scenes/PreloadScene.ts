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
    T('coin', 32, 32, () => { g.fillStyle(0x6d3c08, 0.22).fillEllipse(16, 29, 23, 5); g.fillStyle(0x9a5a08, 1).fillCircle(16, 15, 14); g.lineStyle(2, 0x704008, 1).strokeCircle(16, 15, 14); g.fillStyle(0xffc02e, 1).fillCircle(16, 14, 12); g.fillStyle(0xffe58a, 1).fillCircle(14, 12, 9); g.fillStyle(0xf2a900, 1).fillCircle(17, 16, 8); g.lineStyle(1.5, 0xfff1b0, 0.95).strokeCircle(16, 14, 9); g.fillStyle(0xfff8cf, 1).fillEllipse(11, 7, 6, 3); g.fillStyle(0xffffff, 0.95).fillCircle(8, 10, 2); g.fillStyle(0xb66b08, 1).fillPoints([new Phaser.Math.Vector2(16, 8), new Phaser.Math.Vector2(18, 13), new Phaser.Math.Vector2(23, 14), new Phaser.Math.Vector2(19, 17), new Phaser.Math.Vector2(20, 22), new Phaser.Math.Vector2(16, 19), new Phaser.Math.Vector2(12, 22), new Phaser.Math.Vector2(13, 17), new Phaser.Math.Vector2(9, 14), new Phaser.Math.Vector2(14, 13)], true); g.fillStyle(0xfff0a6, 1).fillCircle(15, 13, 2); });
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
    T('cloud', 120, 48, () => {
      g.fillStyle(0xffffff, 0.78).fillEllipse(58, 28, 108, 28);
      g.fillStyle(0xffffff, 0.9).fillEllipse(39, 22, 48, 31);
      g.fillStyle(0xffffff, 0.94).fillEllipse(68, 15, 50, 37);
      g.fillStyle(0xe8f6ff, 0.85).fillEllipse(91, 25, 45, 26);
      g.fillStyle(0xffffff, 0.45).fillEllipse(61, 36, 82, 9);
    });
    T('hills', 512, 200, () => { for (let x = 0; x < 512; x++) { const h = 70 + 34 * Math.sin(x * 2 * Math.PI / 512) + 16 * Math.sin(x * 4 * Math.PI / 512 + 1); px(0x8fd18b, x, 200 - h - 40, 1, h + 40); px(0x6fbf73, x, 200 - h * 0.5 - 20, 1, h * 0.5 + 20); } });
    // Transparent mountain silhouettes so the level's own sky gradient remains visible.
    T('far-mountains', 512, 265, () => {
      g.fillStyle(0x7189ad, 0.48).fillPoints([
        new Phaser.Math.Vector2(0, 205), new Phaser.Math.Vector2(58, 112), new Phaser.Math.Vector2(116, 182),
        new Phaser.Math.Vector2(206, 62), new Phaser.Math.Vector2(296, 188), new Phaser.Math.Vector2(382, 92),
        new Phaser.Math.Vector2(455, 178), new Phaser.Math.Vector2(512, 130), new Phaser.Math.Vector2(512, 265),
        new Phaser.Math.Vector2(0, 265)
      ], true);
      g.fillStyle(0x879fbe, 0.62).fillPoints([
        new Phaser.Math.Vector2(0, 224), new Phaser.Math.Vector2(58, 112), new Phaser.Math.Vector2(116, 182),
        new Phaser.Math.Vector2(206, 62), new Phaser.Math.Vector2(296, 188), new Phaser.Math.Vector2(382, 92),
        new Phaser.Math.Vector2(455, 178), new Phaser.Math.Vector2(512, 130), new Phaser.Math.Vector2(512, 265),
        new Phaser.Math.Vector2(0, 265)
      ], true);
      g.fillStyle(0xeaf3fb, 0.78).fillPoints([
        new Phaser.Math.Vector2(35, 153), new Phaser.Math.Vector2(58, 112), new Phaser.Math.Vector2(82, 145),
        new Phaser.Math.Vector2(206, 62), new Phaser.Math.Vector2(240, 108), new Phaser.Math.Vector2(206, 91),
        new Phaser.Math.Vector2(178, 112), new Phaser.Math.Vector2(382, 92), new Phaser.Math.Vector2(412, 127),
        new Phaser.Math.Vector2(382, 111), new Phaser.Math.Vector2(354, 132)
      ], true);
      g.fillStyle(0x526f98, 0.28).fillPoints([
        new Phaser.Math.Vector2(0, 240), new Phaser.Math.Vector2(130, 178), new Phaser.Math.Vector2(220, 230),
        new Phaser.Math.Vector2(340, 164), new Phaser.Math.Vector2(512, 230), new Phaser.Math.Vector2(512, 265),
        new Phaser.Math.Vector2(0, 265)
      ], true);
    });
    T('anime-forest', 512, 190, () => {
      g.fillGradientStyle(0x8fc9b0, 0x8fc9b0, 0x397d70, 0x397d70, 0.92).fillRect(0, 0, 512, 190);
      for (let i = 0; i < 18; i++) {
        const x = i * 31 - 12, h = 54 + (i * 37 % 82), w = 25 + (i * 13 % 20);
        g.fillStyle(i % 2 ? 0x397d70 : 0x4c987d, 0.95).fillPoints([new Phaser.Math.Vector2(x + w / 2, 190 - h), new Phaser.Math.Vector2(x + w, 190), new Phaser.Math.Vector2(x, 190)], true);
        g.fillStyle(0xb5dfb6, 0.22).fillTriangle(x + w / 2, 190 - h, x + w / 2 + 5, 190 - h + 22, x + w / 2 - 4, 190 - h + 22);
      }
    });
    T('soft-cloud', 190, 88, () => {
      // Feathered underside, broad body and bright upper lobes for a soft anime-sky look.
      g.fillStyle(0x9fb8d2, 0.12).fillEllipse(96, 64, 164, 30);
      g.fillStyle(0xffffff, 0.52).fillEllipse(91, 48, 176, 47);
      g.fillStyle(0xf4f9ff, 0.82).fillEllipse(48, 45, 72, 48);
      g.fillStyle(0xffffff, 0.94).fillEllipse(82, 34, 78, 62);
      g.fillStyle(0xffffff, 0.98).fillEllipse(124, 37, 82, 58);
      g.fillStyle(0xf7fbff, 0.9).fillEllipse(157, 49, 58, 39);
      g.fillStyle(0xffffff, 0.66).fillEllipse(94, 25, 76, 23);
      g.fillStyle(0xdcecff, 0.18).fillEllipse(113, 66, 112, 13);
    });
    T('tree', 88, 136, () => {
      // A layered canopy with a tapered trunk, warm bark and separate leaf clusters.
      g.fillStyle(0x513c2b, 0.2).fillEllipse(44, 132, 54, 8);
      g.fillStyle(0x68432e, 1).fillRoundedRect(36, 82, 17, 52, 5);
      g.fillStyle(0xa8794b, 0.95).fillRoundedRect(39, 86, 5, 42, 2);
      g.fillStyle(0x4a8a60, 1).fillEllipse(44, 59, 76, 79);
      g.fillStyle(0x2f7454, 1).fillEllipse(27, 65, 43, 55);
      g.fillStyle(0x397f59, 1).fillEllipse(61, 62, 44, 59);
      g.fillStyle(0x58a978, 1).fillEllipse(43, 43, 49, 57);
      g.fillStyle(0x70b982, 1).fillEllipse(22, 48, 31, 37);
      g.fillStyle(0x80c88d, 1).fillEllipse(64, 42, 31, 39);
      g.fillStyle(0xa5d99b, 0.9).fillEllipse(30, 28, 25, 18);
      g.fillStyle(0xc3e8a0, 0.82).fillEllipse(56, 24, 20, 14);
      g.fillStyle(0xd7edaa, 0.7).fillEllipse(70, 55, 12, 9);
      g.lineStyle(2, 0x245d46, 0.78).strokeEllipse(44, 59, 76, 79);
    });
    T('bush', 72, 42, () => { g.fillStyle(0x28664b, 1).fillEllipse(36, 29, 68, 24); g.fillStyle(0x3c9362, 1).fillEllipse(24, 23, 34, 27); g.fillStyle(0x58aa70, 1).fillEllipse(45, 20, 38, 28); g.fillStyle(0x9edb91, 0.85).fillEllipse(27, 14, 14, 8); g.fillStyle(0xd1efa2, 0.8).fillCircle(49, 12, 4); });
    T('flower', 24, 32, () => { g.fillStyle(0x39824c, 1).fillRect(11, 13, 3, 18); g.fillStyle(0x6fbd69, 1).fillEllipse(8, 22, 12, 6); g.fillStyle(0x6fbd69, 1).fillEllipse(16, 26, 12, 6); g.fillStyle(0xff82b2, 1).fillCircle(12, 8, 5); g.fillStyle(0xffc0d5, 1).fillCircle(12, 3, 4); g.fillStyle(0xffc0d5, 1).fillCircle(7, 8, 4); g.fillStyle(0xffc0d5, 1).fillCircle(17, 8, 4); g.fillStyle(0xffc0d5, 1).fillCircle(12, 13, 4); g.fillStyle(0xffe36e, 1).fillCircle(12, 8, 3); });
    T('rock', 42, 26, () => { g.fillStyle(0x526579, 1).fillPoints([new Phaser.Math.Vector2(2, 23), new Phaser.Math.Vector2(7, 9), new Phaser.Math.Vector2(18, 2), new Phaser.Math.Vector2(32, 6), new Phaser.Math.Vector2(40, 23)], true); g.fillStyle(0x8fa5b5, 1).fillPoints([new Phaser.Math.Vector2(7, 18), new Phaser.Math.Vector2(12, 9), new Phaser.Math.Vector2(19, 5), new Phaser.Math.Vector2(25, 10), new Phaser.Math.Vector2(20, 20)], true); g.lineStyle(1.5, 0x354b60, 1).strokePoints([new Phaser.Math.Vector2(2, 23), new Phaser.Math.Vector2(7, 9), new Phaser.Math.Vector2(18, 2), new Phaser.Math.Vector2(32, 6), new Phaser.Math.Vector2(40, 23)], true); });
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
    T('azz-scarf', 48, 30, () => {
      // A small pixel-art hero scarf, designed to sit behind the shoulder.
      px(0x8d1f2d, 5, 5, 25, 8); px(0xb52b36, 8, 3, 22, 8);
      px(0xe34a43, 12, 5, 16, 4); px(0x8d1f2d, 25, 8, 8, 7);
      px(0xb52b36, 30, 10, 8, 6); px(0xe34a43, 35, 12, 8, 5);
      px(0x8d1f2d, 40, 15, 5, 5); px(0xf6c85f, 8, 3, 4, 3);
      px(0xffe69a, 9, 4, 2, 2); px(0x6e1827, 5, 11, 20, 3);
    });
    T('azz-emblem', 16, 16, () => {
      g.fillStyle(0x8d5524, 1).fillCircle(8, 8, 7);
      g.fillStyle(0xf6c85f, 1).fillCircle(8, 8, 5);
      g.fillStyle(0xfff0ad, 1).fillPoints([
        new Phaser.Math.Vector2(8, 3), new Phaser.Math.Vector2(9.5, 6.5),
        new Phaser.Math.Vector2(13, 8), new Phaser.Math.Vector2(9.5, 9.5),
        new Phaser.Math.Vector2(8, 13), new Phaser.Math.Vector2(6.5, 9.5),
        new Phaser.Math.Vector2(3, 8), new Phaser.Math.Vector2(6.5, 6.5)
      ], true);
      g.fillStyle(0xffffff, 0.9).fillCircle(6, 5, 1);
    });
    T('panel', 8, 8, () => { px(0xffffff, 0, 0, 8, 8); });
    g.destroy();
    for (const k of ['ground', 'plat', 'coin', 'star', 'heart', 'slime', 'spike', 'flag', 'flag_on', 'goal', 'sign', 'spark', 'crate', 'pet', 'treasure', 'cloud', 'hills', 'far-mountains', 'anime-forest', 'soft-cloud', 'boss', 'tree', 'bush', 'flower', 'rock', 'azz-scarf', 'azz-emblem']) this.textures.get(k).setFilter(Phaser.Textures.FilterMode.NEAREST);
    this.textures.get('coin').setFilter(Phaser.Textures.FilterMode.LINEAR);
    this.textures.get('soft-cloud').setFilter(Phaser.Textures.FilterMode.LINEAR);
    this.textures.get('tree').setFilter(Phaser.Textures.FilterMode.LINEAR);
  }
}

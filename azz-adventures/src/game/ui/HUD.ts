import Phaser from 'phaser';
import { txt, button } from './Menus';
export class HUD {
  private coins: Phaser.GameObjects.Text; private stars: Phaser.GameObjects.Text; private hearts: Phaser.GameObjects.Image[] = [];
  constructor(s: Phaser.Scene, levelLabel: string, onPause: () => void) {
    const bar = s.add.graphics().setScrollFactor(0).setDepth(900);
    bar.fillStyle(0x000000, 0.35).fillRoundedRect(10, 10, 410, 46, 12);
    for (let i = 0; i < 3; i++) this.hearts.push(s.add.image(34 + i * 34, 33, 'heart').setScale(2).setDepth(901));
    s.add.image(150, 33, 'coin').setScale(2).setDepth(901);
    this.coins = txt(s, 200, 34, '0', 24, '#ffd54a').setDepth(901);
    s.add.image(262, 33, 'star').setScale(1.6).setDepth(901);
    this.stars = txt(s, 308, 34, '0', 24, '#fff176').setDepth(901);
    txt(s, 385, 34, levelLabel, 18).setDepth(901);
    button(s, 920, 34, 56, 46, 'II', onPause, 0x64748b).setDepth(901);
  }
  set(coins: number, stars: number, hp: number) {
    this.coins.setText(String(coins)); this.stars.setText(String(stars));
    this.hearts.forEach((h, i) => h.setAlpha(i < hp ? 1 : 0.25));
  }
}

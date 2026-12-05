import Phaser from 'phaser';
import { txt, button } from './Menus';
export class HUD {
  private coins: Phaser.GameObjects.Text; private stars: Phaser.GameObjects.Text; private hearts: Phaser.GameObjects.Image[] = [];
  constructor(s: Phaser.Scene, levelLabel: string, onPause: () => void) {
    const bar = s.add.graphics().setScrollFactor(0).setDepth(900);
    bar.fillStyle(0x14243b, 0.78).fillRoundedRect(8, 8, 414, 50, 14);
    bar.lineStyle(2, 0xffd76a, 0.72).strokeRoundedRect(8, 8, 414, 50, 14);
    bar.fillStyle(0xffffff, 0.07).fillRoundedRect(14, 12, 402, 18, 9);
    bar.fillStyle(0xffc84a, 0.14).fillRoundedRect(137, 13, 82, 40, 11);
    bar.lineStyle(1, 0xffdf8a, 0.35).strokeRoundedRect(137, 13, 82, 40, 11);
    for (let i = 0; i < 3; i++) this.hearts.push(s.add.image(34 + i * 34, 33, 'heart').setScale(2).setDepth(901));
    const coinGlow = s.add.circle(150, 33, 17, 0xffc43b, 0.12).setDepth(900.5);
    s.tweens.add({ targets: coinGlow, alpha: 0.24, scale: 1.18, duration: 900, yoyo: true, repeat: -1 });
    const coinIcon = s.add.image(150, 33, 'coin').setScale(2.25).setDepth(901);
    s.tweens.add({ targets: coinIcon, angle: 7, duration: 700, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
    this.coins = txt(s, 200, 34, '0', 25, '#ffe08a').setDepth(901).setShadow(1, 2, '#3b2500', 2, true, true);
    s.add.image(262, 33, 'star').setScale(1.6).setDepth(901);
    this.stars = txt(s, 308, 34, '0', 24, '#fff176').setDepth(901);
    txt(s, 385, 34, levelLabel, 18).setDepth(901);
    button(s, 920, 34, 56, 46, 'II', onPause, 0x64748b).setDepth(901);
  }
  set(coins: number, stars: number, hp: number) {
    const previous = Number(this.coins.text); this.coins.setText(String(coins)); this.stars.setText(String(stars));
    if (coins > previous) { this.coins.setScale(1.22); this.coins.scene.tweens.add({ targets: this.coins, scale: 1, duration: 220, ease: 'Back.Out' }); }
    this.hearts.forEach((h, i) => h.setAlpha(i < hp ? 1 : 0.25));
  }
}

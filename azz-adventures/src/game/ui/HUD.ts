import Phaser from 'phaser';
import { txt, button, panel } from './Menus';

export class HUD {
  private coins: Phaser.GameObjects.Text;
  private stars: Phaser.GameObjects.Text;
  private hearts: Phaser.GameObjects.Image[] = [];

  constructor(s: Phaser.Scene, levelLabel: string, onPause: () => void) {
    panel(s, 246, 38, 464, 58, 0x102b49, 0.82).setScrollFactor(0).setDepth(900);
    for (let i = 0; i < 3; i++) {
      const h = s.add.image(47 + i * 31, 37, 'heart').setScale(1.55).setScrollFactor(0).setDepth(902);
      this.hearts.push(h);
    }
    const coinGlow = s.add.circle(166, 37, 19, 0xffc43b, 0.13).setScrollFactor(0).setDepth(901);
    s.tweens.add({ targets: coinGlow, alpha: 0.25, scale: 1.16, duration: 900, yoyo: true, repeat: -1 });
    const coinIcon = s.add.image(166, 37, 'coin').setScale(1.8).setScrollFactor(0).setDepth(902);
    s.tweens.add({ targets: coinIcon, angle: 7, duration: 750, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
    this.coins = txt(s, 213, 38, '0', 22, '#ffe08a').setScrollFactor(0).setDepth(902);
    s.add.image(280, 37, 'star').setScale(1.45).setScrollFactor(0).setDepth(902);
    this.stars = txt(s, 319, 38, '0', 21, '#fff2a6').setScrollFactor(0).setDepth(902);
    txt(s, 385, 38, levelLabel, 17, '#d9efff').setScrollFactor(0).setDepth(902);
    button(s, 919, 38, 58, 48, 'Ⅱ', onPause, 0x536b85).setScrollFactor(0).setDepth(903);
  }

  set(coins: number, stars: number, hp: number) {
    const previous = Number(this.coins.text);
    this.coins.setText(String(coins));
    this.stars.setText(String(stars));
    if (coins > previous) {
      this.coins.setScale(1.25);
      this.coins.scene.tweens.add({ targets: this.coins, scale: 1, duration: 230, ease: 'Back.Out' });
    }
    this.hearts.forEach((h, i) => h.setAlpha(i < hp ? 1 : 0.22));
  }
}

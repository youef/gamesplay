import Phaser from 'phaser';
import { txt, button, panel } from './Menus';

export class HUD {
  private coins: Phaser.GameObjects.Text;
  private stars: Phaser.GameObjects.Text;
  private hearts: Phaser.GameObjects.Image[] = [];

  constructor(s: Phaser.Scene, levelLabel: string, onPause: () => void) {
    // Compact, consistent icon sizing: hearts 20px, coin 34px, star 25px.
    panel(s, 250, 38, 492, 58, 0x102b49, 0.88).setScrollFactor(0).setDepth(900);
    for (let i = 0; i < 3; i++) {
      const h = s.add.image(39 + i * 27, 37, 'heart')
        .setDisplaySize(21, 21).setScrollFactor(0).setDepth(902);
      this.hearts.push(h);
    }

    const coinGlow = s.add.circle(143, 37, 18, 0xffc43b, 0.12).setScrollFactor(0).setDepth(901);
    s.tweens.add({ targets: coinGlow, alpha: 0.24, scale: 1.12, duration: 1100, yoyo: true, repeat: -1 });
    const coinIcon = s.add.image(143, 37, 'coin')
      .setDisplaySize(34, 34).setScrollFactor(0).setDepth(902);
    s.tweens.add({ targets: coinIcon, angle: 5, duration: 900, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
    this.coins = txt(s, 181, 38, '0', 20, '#ffe08a').setScrollFactor(0).setDepth(902);

    s.add.image(244, 37, 'star').setDisplaySize(25, 25).setScrollFactor(0).setDepth(902);
    this.stars = txt(s, 279, 38, '0', 19, '#fff2a6').setScrollFactor(0).setDepth(902);
    txt(s, 374, 38, levelLabel, 16, '#d9efff').setScrollFactor(0).setDepth(902);
    button(s, 919, 38, 58, 48, 'Ⅱ', onPause, 0x536b85).setScrollFactor(0).setDepth(903);
  }

  set(coins: number, stars: number, hp: number) {
    const previous = Number(this.coins.text);
    this.coins.setText(String(coins));
    this.stars.setText(String(stars));
    if (coins > previous) {
      this.coins.setScale(1.2);
      this.coins.scene.tweens.add({ targets: this.coins, scale: 1, duration: 230, ease: 'Back.Out' });
    }
    this.hearts.forEach((h, i) => {
      h.setAlpha(i < hp ? 1 : 0.2);
      h.setTint(i < hp ? 0xffffff : 0x8292a5);
    });
  }
}

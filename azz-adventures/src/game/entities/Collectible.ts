import Phaser from 'phaser';
export class Collectible extends Phaser.Physics.Arcade.Sprite {
  kind: 'coin' | 'star';
  constructor(s: Phaser.Scene, x: number, y: number, kind: 'coin' | 'star') {
    super(s, x, y, kind); this.kind = kind; s.add.existing(this); s.physics.add.existing(this, true);
    s.tweens.add({ targets: this, y: y - 5, duration: 700 + Math.random() * 300, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
    if (kind === 'star') s.tweens.add({ targets: this, angle: 8, duration: 500, yoyo: true, repeat: -1 });
  }
}

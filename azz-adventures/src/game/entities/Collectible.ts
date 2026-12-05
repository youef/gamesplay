import Phaser from 'phaser';
export class Collectible extends Phaser.Physics.Arcade.Sprite {
  kind: 'coin' | 'star';
  constructor(s: Phaser.Scene, x: number, y: number, kind: 'coin' | 'star') {
    super(s, x, y, kind); this.kind = kind; s.add.existing(this); s.physics.add.existing(this, true);
    this.setScale(kind === 'coin' ? 1.12 : 1.08);
    s.tweens.add({ targets: this, y: y - 6, duration: 720 + Math.random() * 260, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
    if (kind === 'coin') { s.tweens.add({ targets: this, angle: 360, duration: 2600, repeat: -1, ease: 'Linear' }); s.tweens.add({ targets: this, scale: 1.2, duration: 650, yoyo: true, repeat: -1, ease: 'Sine.inOut' }); }
    else s.tweens.add({ targets: this, angle: 8, duration: 500, yoyo: true, repeat: -1 });
  }
}

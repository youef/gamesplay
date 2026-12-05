import Phaser from 'phaser';
export class Enemy extends Phaser.Physics.Arcade.Sprite {
  x0: number; range: number; dirn = 1; dead = false;
  constructor(s: Phaser.Scene, x: number, y: number, range: number) {
    super(s, x, y, 'slime'); s.add.existing(this); s.physics.add.existing(this);
    this.setOrigin(0.5, 1); this.x0 = x; this.range = range * 32;
    this.setCollideWorldBounds(false); (this.body as Phaser.Physics.Arcade.Body).setSize(26, 18).setOffset(1, 4);
    s.tweens.add({ targets: this, scaleY: 0.85, duration: 350, yoyo: true, repeat: -1 });
  }
  tick() {
    if (this.dead) return;
    if (this.x > this.x0 + this.range) this.dirn = -1; else if (this.x < this.x0) this.dirn = 1;
    this.setVelocityX(55 * this.dirn); this.setFlipX(this.dirn < 0);
  }
}

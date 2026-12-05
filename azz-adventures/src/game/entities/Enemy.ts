import Phaser from 'phaser';
export class Enemy extends Phaser.Physics.Arcade.Sprite {
  x0: number; range: number; dirn = 1; dead = false; readonly boss: boolean; hp: number;
  constructor(s: Phaser.Scene, x: number, y: number, range: number, boss = false) {
    super(s, x, y, boss ? 'boss' : 'slime'); s.add.existing(this); s.physics.add.existing(this);
    this.boss = boss; this.hp = boss ? 3 : 1;
    this.setOrigin(0.5, 1); this.x0 = x; this.range = range * 32;
    if (boss) this.setScale(1.45);
    this.setCollideWorldBounds(false);
    (this.body as Phaser.Physics.Arcade.Body).setSize(boss ? 42 : 26, boss ? 30 : 18).setOffset(boss ? 15 : 1, boss ? 29 : 4);
    s.tweens.add({ targets: this, scaleY: boss ? 1.4 : 0.85, duration: boss ? 700 : 350, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    if (boss) {
      const aura = s.add.circle(x, y - 34, 39, 0xb58cff, 0.08).setDepth(2);
      s.tweens.add({ targets: aura, alpha: 0.22, scale: 1.18, duration: 850, yoyo: true, repeat: -1 });
      this.on('destroy', () => aura.destroy());
    }
  }
  hit(): boolean {
    if (this.dead) return false;
    this.hp--;
    if (this.hp <= 0) {
      this.dead = true;
      (this.body as Phaser.Physics.Arcade.Body).enable = false;
      return true;
    }
    this.setTint(0xffffff);
    this.scene.time.delayedCall(100, () => { if (this.active) this.clearTint(); });
    this.scene.tweens.add({ targets: this, x: this.x + (this.dirn > 0 ? -9 : 9), duration: 65, yoyo: true, repeat: 1 });
    return false;
  }
  tick() {
    if (this.dead) return;
    if (this.x > this.x0 + this.range) this.dirn = -1; else if (this.x < this.x0) this.dirn = 1;
    this.setVelocityX((this.boss ? 42 : 55) * this.dirn); this.setFlipX(this.dirn < 0);
  }
}

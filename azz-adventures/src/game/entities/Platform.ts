import Phaser from 'phaser';
export function addGround(s: Phaser.Scene, g: Phaser.Physics.Arcade.StaticGroup, x: number, y: number, w: number, h: number) {
  const t = s.add.tileSprite(x, y, w, h, 'ground').setOrigin(0, 0); s.physics.add.existing(t, true); g.add(t); return t;
}
export function addOneWay(s: Phaser.Scene, g: Phaser.Physics.Arcade.StaticGroup, x: number, y: number, w: number) {
  const t = s.add.tileSprite(x, y, w, 16, 'plat').setOrigin(0, 0); s.physics.add.existing(t, true); g.add(t);
  const b = t.body as Phaser.Physics.Arcade.StaticBody; b.checkCollision.down = false; b.checkCollision.left = false; b.checkCollision.right = false; return t;
}

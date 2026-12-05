import Phaser from 'phaser';
import { Cmd } from '../systems/InputSystem';
import { Sfx } from '../systems/AudioSystem';
import { SaveSystem } from '../systems/SaveSystem';
import { getSkin } from '../data/cosmetics';
const A: Record<string, { f: number[]; r: number; loop?: boolean }> = {
  idle: { f: [0, 1, 0, 3], r: 3, loop: true }, walk: { f: [11, 12, 13, 14], r: 8, loop: true }, run: { f: [11, 12, 13, 14, 15, 16, 17, 18], r: 14, loop: true },
  jump: { f: [33], r: 1 }, djump: { f: [34], r: 1 }, fall: { f: [19], r: 1 }, land: { f: [26], r: 1 }, sit: { f: [23], r: 1 }, sleep: { f: [25], r: 1 },
  eat: { f: [10], r: 1 }, wave: { f: [2, 0], r: 4, loop: true }, celebrate: { f: [28, 2], r: 5, loop: true }, hurt: { f: [6], r: 1 }, interact: { f: [30], r: 1 },
};
export class Azz extends Phaser.Physics.Arcade.Sprite {
  hp = 3; private runSpeed = 230; private jumpPower = 560; private dashCooldown = 1.05; invul = 0; stun = 0; private coyote = 0; private buf = 0; private jumps = 0; private dashT = 0; private dashCd = 0; private shieldT = 0; private shieldCd = 0; private shielded = false; private groundPound = false; private idleT = 0; private landT = 0; private wasAir = false; private act = 0; private visualClock = 0; private scarf: Phaser.GameObjects.Image; private emblem: Phaser.GameObjects.Image; private skinTint = 0xffffff; face = 1; frozen = false;
  get isFireDashing() { return this.dashT > 0; }
  get hasShield() { return this.shielded; }
  get isGroundPounding() { return this.groundPound; }
  get jumpCount() { return this.jumps; }
  get dashReady() { return this.dashCd <= 0; }
  get shieldReady() { return this.shieldCd <= 0 && !this.shielded; }
  static anims(s: Phaser.Scene) {
    for (const k of Object.keys(A)) if (!s.anims.exists('azz-' + k)) s.anims.create({ key: 'azz-' + k, frames: A[k].f.map(f => ({ key: 'azz', frame: f })), frameRate: A[k].r, repeat: A[k].loop ? -1 : 0 });
  }
  constructor(s: Phaser.Scene, x: number, y: number) {
    super(s, x, y, 'azz', 0); s.add.existing(this); s.physics.add.existing(this);
    this.setOrigin(0.5, 1).setScale(0.62).setDepth(10);\n    const upgrades = SaveSystem.data.upgrades || { speed: 0, jump: 0, dash: 0 };\n    this.runSpeed = 230 + upgrades.speed * 24; this.jumpPower = 560 + upgrades.jump * 35; this.dashCooldown = Math.max(0.72, 1.05 - upgrades.dash * 0.11);
    const skin = getSkin(SaveSystem.data.equippedSkin || 'classic'); this.skinTint = skin.tint; this.setTint(skin.tint); (this.body as Phaser.Physics.Arcade.Body).setSize(46, 112).setOffset(49, 22); this.setMaxVelocity(600, 900);
    this.scarf = s.add.image(x - 12, y - 58, 'azz-scarf').setOrigin(0.12, 0.45).setScale(0.62).setDepth(9.85);
    this.emblem = s.add.image(x + 3, y - 44, 'azz-emblem').setScale(0.62).setTint(skin.emblem).setDepth(10.2);
    this.scarf.setTint(skin.scarf);
    Azz.anims(s);
  }
  play2(k: string) { this.anims.play('azz-' + k, true); }
  hurt(fromX: number): boolean {
    if (this.invul > 0 || this.dashT > 0) return false;
    if (this.shielded) { this.shielded = false; this.shieldT = 0; this.invul = 0.9; this.applySkinTint(); Sfx.dash(); this.emit('shield-break'); return false; }
    this.hp--; this.invul = 1.3; this.stun = 0.35; this.setTint(0xff8a78); Sfx.hurt();
    this.setVelocity(this.x < fromX ? -220 : 220, -300); this.dashT = 0; (this.body as Phaser.Physics.Arcade.Body).allowGravity = true; return true;
  }
  bounce() { this.setVelocityY(-420); this.jumps = 1; }
  doAction(a: number) { this.act = a; }
  tick(c: Cmd, dt: number) {
    const b = this.body as Phaser.Physics.Arcade.Body; const ground = b.blocked.down || b.touching.down; const landed = ground && this.wasAir;
    this.invul = Math.max(0, this.invul - dt); this.setAlpha(this.invul > 0 && Math.floor(this.invul * 16) % 2 ? 0.35 : 1);
    this.dashCd -= dt; this.shieldCd -= dt; this.act -= dt;
    this.shieldT = Math.max(0, this.shieldT - dt);
    if (this.shielded && this.shieldT <= 0) { this.shielded = false; this.applySkinTint(); }
    if (this.frozen) { this.setVelocityX(0); this.syncAccessories(); return; }
    if (this.stun > 0) { this.stun -= dt; this.play2('hurt'); if (this.stun <= 0 && !this.shielded) this.applySkinTint(); this.setScale(0.62 * 0.92, 0.62 * 1.08); this.visualClock += dt; this.syncAccessories(); return; }
    if (ground) { this.coyote = 0.1; this.jumps = 0; if (landed) { this.landT = 0.17; if (this.groundPound) { this.groundPound = false; this.emit('ground-pound'); } } } else this.coyote -= dt;
    this.wasAir = !ground; this.landT -= dt;
    this.buf = c.jumpPressed ? 0.12 : this.buf - dt;
    if (c.dir) this.face = c.dir;
    if (c.shieldPressed && this.shieldCd <= 0 && !this.shielded) { this.shielded = true; this.shieldT = 5; this.shieldCd = 7; this.setTint(0x8be9ff); this.emit('shield-on'); }
    if (c.slamPressed && !ground && !this.groundPound) { this.groundPound = true; this.dashT = 0; b.allowGravity = true; this.setVelocityX(0); this.setVelocityY(780); }
    if (c.dashPressed && this.dashCd <= 0 && !this.groundPound) { this.dashT = 0.26; this.dashCd = this.dashCooldown; if (!this.shielded) this.setTint(0xffa13b); b.allowGravity = false; this.setVelocityY(0); this.setVelocityX(this.face * 620); this.invul = Math.max(this.invul, 0.28); Sfx.dash(); this.emit('fire-dash'); }
    if (this.dashT > 0) { this.dashT -= dt; this.setVelocityX(this.face * 620); if (this.dashT <= 0) { b.allowGravity = true; if (!this.shielded) this.applySkinTint(); this.emit('fire-dash-end'); } }
    else {
      const run = Math.abs(b.velocity.x) > 150; const target = c.dir * this.runSpeed; const acc = ground ? 1900 : 1100;
      const vx = b.velocity.x; const dv = target - vx; this.setVelocityX(vx + Math.sign(dv) * Math.min(Math.abs(dv), acc * dt)); void run;
      if (this.buf > 0 && this.coyote > 0) { this.setVelocityY(-this.jumpPower); this.jumps = 1; this.coyote = 0; this.buf = 0; Sfx.jump(); }
      else if (c.jumpPressed && !ground && this.jumps < 3 && this.coyote <= 0) { const next = this.jumps + 1; this.setVelocityY(next === 3 ? -this.jumpPower : -(this.jumpPower - 50)); this.jumps = next; Sfx.jump2(); this.emit(next === 3 ? 'triple-jump' : 'djump'); }
      if (!c.jumpHeld && b.velocity.y < -200) this.setVelocityY(-200);
    }
    this.setFlipX(this.face > 0);
    this.syncAccessories();
    const idle = ground && !c.dir && this.dashT <= 0;
    this.idleT = idle && this.act <= 0 ? this.idleT + dt : 0;
    if (this.act > 0 && idle) this.play2('interact');
    else if (this.dashT > 0) this.play2('djump');
    else if (!ground) this.play2(b.velocity.y < 0 ? (this.jumps >= 2 ? 'djump' : 'jump') : 'fall');
    else if (this.landT > 0) this.play2('land');
    else if (c.dir) this.play2(Math.abs(b.velocity.x) > 200 ? 'run' : 'walk');
    else this.play2(this.idleT > 9 ? 'sleep' : this.idleT > 5 ? 'sit' : 'idle');

    // Expressive squash-and-stretch makes the existing pixel-art hero feel alive.
    this.visualClock += dt;
    let sx = 1, sy = 1;
    if (this.dashT > 0) { sx = 1.28; sy = 0.78; }
    else if (this.groundPound) { sx = 0.82; sy = 1.24; }
    else if (!ground && b.velocity.y < -80) { sx = 0.88; sy = 1.16; }
    else if (!ground && b.velocity.y > 100) { sx = 1.08; sy = 0.91; }
    else if (this.landT > 0) { sx = 1.18; sy = 0.82; }
    else if (ground && c.dir) {
      const bounce = Math.abs(Math.sin(this.visualClock * (Math.abs(b.velocity.x) > 200 ? 17 : 12))) * 0.055;
      sx = 1 - bounce * 0.45; sy = 1 + bounce;
    } else if (ground) {
      const breath = Math.sin(this.visualClock * 3.2) * 0.018;
      sx = 1 - breath; sy = 1 + breath;
    }
    this.setScale(0.62 * Phaser.Math.Linear(this.scaleX / 0.62, sx, Math.min(1, dt * 13)),
      0.62 * Phaser.Math.Linear(this.scaleY / 0.62, sy, Math.min(1, dt * 13)));
  }
  private applySkinTint() { if (this.skinTint === 0xffffff) this.clearTint(); else this.setTint(this.skinTint); }
  private syncAccessories() {
    // Signature scarf and chest crest follow the hero with a light wind sway.
    const scarfX = this.x - this.face * 13;
    this.scarf.setPosition(scarfX, this.y - 57 + Math.sin(this.visualClock * 8) * 1.8)
      .setFlipX(this.face < 0).setRotation(Math.sin(this.visualClock * 6 + this.face) * 0.055 + (this.dashT > 0 ? -this.face * 0.18 : 0));
    this.emblem.setPosition(this.x + this.face * 3, this.y - 44).setFlipX(this.face < 0);
  }

}

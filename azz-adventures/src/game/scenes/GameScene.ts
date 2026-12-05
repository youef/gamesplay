import Phaser from 'phaser';
import { LEVELS, LevelDef } from '../data/levels';
import { Azz } from '../entities/Azz';
import { Enemy } from '../entities/Enemy';
import { Collectible } from '../entities/Collectible';
import { addGround, addOneWay } from '../entities/Platform';
import { InputSystem } from '../systems/InputSystem';
import { SaveSystem } from '../systems/SaveSystem';
import { Sfx } from '../systems/AudioSystem';
import { txt } from '../ui/Menus';
const TS = 32, GY = 480;
export class GameScene extends Phaser.Scene {
  private li = 0; private def!: LevelDef; private player!: Azz; private inp!: InputSystem;
  private coins = 0; private stars = 0; private enemies: Enemy[] = []; private breakables!: Phaser.Physics.Arcade.StaticGroup; private treasures!: Phaser.Physics.Arcade.StaticGroup; private treasureChests: Phaser.GameObjects.Image[] = []; private pet!: Phaser.GameObjects.Image; private petSignal!: Phaser.GameObjects.Text; private signs: { x: number; y: number; t: string }[] = [];
  private respawn = { x: 64, y: 440 }; private done = false; private fireTrailAt = 0; private hills!: Phaser.GameObjects.TileSprite; private farMountains!: Phaser.GameObjects.TileSprite; private forestLayer!: Phaser.GameObjects.TileSprite; private clouds: Phaser.GameObjects.Image[] = []; private playerOutline!: Phaser.GameObjects.Sprite; private playerShadow!: Phaser.GameObjects.Ellipse;
  private bubble?: Phaser.GameObjects.Container; private onPauseReq = () => this.doPause(); private onHidden = () => { SaveSystem.save(); this.doPause(); };
  constructor() { super('Game'); }
  init(d: { level: number }) { this.li = d?.level ?? 0; this.coins = 0; this.stars = 0; this.enemies = []; this.signs = []; this.treasureChests = []; this.done = false; this.clouds = []; this.pendingCoins = []; }
  create() {
    const def = (this.def = LEVELS[this.li]); const W = def.width * TS;
    this.cameras.main.fadeIn(250, 0, 0, 0);
    // Simple clean sky: remove the triangular mountain/forest layers that were rendering as dark shapes.
    const sky = this.add.graphics().setScrollFactor(0).setDepth(-21);
    sky.fillGradientStyle(def.sky[0], def.sky[0], def.sky[1], def.sky[1], 1).fillRect(0, 0, 960, 540);
    const sunlight = this.add.graphics().setScrollFactor(0).setDepth(-20);
    sunlight.fillStyle(0xfff2c2, 0.08).fillCircle(780, 108, 100);
    sunlight.fillStyle(0xfff5d6, 0.14).fillCircle(780, 108, 66);
    sunlight.fillStyle(0xfff8df, 0.9).fillCircle(780, 108, 31);
    this.hills = this.add.tileSprite(0, 335, 960, 205, 'hills')
      .setOrigin(0, 0).setScrollFactor(0).setDepth(-19).setTint(0xffffff);
    // Layered drifting clouds with varied silhouettes, scale and altitude.
    for (let i = 0; i < 8; i++) {
      const cloud = this.add.image(24 + i * 142, 52 + ((i * 37) % 5) * 25, 'soft-cloud')
        .setScrollFactor(0).setDepth(-18).setAlpha(0.28 + (i % 4) * 0.09)
        .setScale(0.48 + ((i * 3) % 5) * 0.105, 0.58 + (i % 3) * 0.12)
        .setTint(i % 3 === 0 ? 0xf3f8ff : 0xffffff);
      cloud.setData('drift', 5 + (i % 4) * 2.2);
      cloud.setData('baseY', cloud.y);
      cloud.setData('phase', i * 0.9);
      this.clouds.push(cloud);
    }
    // Natural tree groups along safe ground, with varied spacing, size and depth.
    for (let tile = 5, index = 0; tile < def.width - 3; index++) {
      const gap = 8 + ((index * 7 + this.li * 3) % 8);
      tile += gap;
      if (!def.ground.some(([a, b]) => tile >= a && tile < b)) continue;
      const x = tile * TS + 16;
      const scale = 0.78 + ((index * 13 + this.li * 5) % 7) * 0.085;
      const tree = this.add.image(x, GY - 4, 'tree').setOrigin(0.5, 1)
        .setScale(scale).setAlpha(0.78).setDepth(-17.4);
      tree.setScrollFactor(0.84);
      // Occasional smaller companion tree creates a natural grove instead of a straight row.
      if (index % 3 === 1 && tile + 3 < def.width - 2 &&
          def.ground.some(([a, b]) => tile + 3 >= a && tile + 3 < b)) {
        this.add.image(x + 3 * TS, GY - 3, 'tree').setOrigin(0.5, 1)
          .setScale(scale * 0.68).setAlpha(0.66).setDepth(-17.5).setScrollFactor(0.78);
      }
    }
    // Small foreground details make each stretch of ground feel intentionally composed.
    for (let tile = 3; tile < def.width - 2; tile += 4) {
      if (!def.ground.some(([a, b]) => tile >= a && tile < b)) continue;
      const pattern = (tile + this.li * 3) % 7;
      if (pattern === 0 || pattern === 4) {
        this.add.image(tile * TS + 16, GY - 7, 'bush').setOrigin(0.5, 1)
          .setScale(0.56 + (tile % 2) * 0.12).setAlpha(0.9).setDepth(2.7);
      } else if (pattern === 2 || pattern === 6) {
        this.add.image(tile * TS + 16, GY - 7, 'flower').setOrigin(0.5, 1)
          .setScale(0.8 + (tile % 3) * 0.12).setDepth(2.7);
      } else if (pattern === 3) {
        this.add.image(tile * TS + 16, GY - 7, 'rock').setOrigin(0.5, 1)
          .setScale(0.7 + (tile % 2) * 0.12).setAlpha(0.86).setDepth(2.7);
      }
    }
    this.physics.world.setBounds(0, 0, W, 800); this.physics.world.setBoundsCollision(true, true, false, false);
    const solids = this.physics.add.staticGroup();
    this.breakables = this.physics.add.staticGroup();
    const crateTiles = this.li === 0 ? [15, 40, 60, 88] : this.li === 1 ? [10, 27, 47, 80] : [7, 35, 66, 105];
    crateTiles.forEach(tile => this.breakables.create(tile * TS + 16, GY - 16, 'crate').setDepth(3));
    def.ground.forEach(([a, b]) => addGround(this, solids, a * TS, GY, (b - a) * TS, 64));
    def.platforms.forEach(([x, y, w]) => { addOneWay(this, solids, x * TS, y * TS, w * TS); for (let i = 0; i < w; i++) this.coinAt(x * TS + i * TS + 16, y * TS - 22); });
    def.coins.forEach(([x, y]) => this.coinAt(x * TS + 16, y * TS + 16));
    const items = this.physics.add.staticGroup(); const collect = this.add.group();
    this.itemsRef = { items, collect };
    // spikes
    const hazards = this.physics.add.staticGroup();
    def.spikes.forEach(([x, w]) => { this.add.tileSprite(x * TS, GY - 16, w * TS, 16, 'spike').setOrigin(0, 0).setDepth(2); const z = this.add.zone(x * TS + 4, GY - 12, w * TS - 8, 12).setOrigin(0, 0); this.physics.add.existing(z, true); hazards.add(z); });
    // checkpoints / goal / signs
    const flags: Phaser.GameObjects.Image[] = [];
    def.checkpoints.forEach(x => { const f = this.add.image(x * TS + 16, GY, 'flag').setOrigin(0.5, 1).setDepth(1); this.physics.add.existing(f, true); flags.push(f); });
    def.signs.forEach(([x, t]) => { this.add.image(x * TS + 16, GY, 'sign').setOrigin(0.5, 1).setDepth(1); this.signs.push({ x: x * TS + 16, y: GY - 32, t }); });
    const goal = this.add.image(def.goal * TS, GY, 'goal').setOrigin(0.5, 1).setDepth(1); this.physics.add.existing(goal, true);
    this.tweens.add({ targets: goal, alpha: 0.8, duration: 600, yoyo: true, repeat: -1 });
    this.spawnItems();
    // enemies
    const eg = this.physics.add.group(); def.enemies.forEach(([x, y, r], i) => { const e = new Enemy(this, x * TS + 16, y, r, i === def.enemies.length - 1); this.enemies.push(e); eg.add(e); });
    // player
    this.player = new Azz(this, 2 * TS, GY - 40); this.respawn = { x: 2 * TS, y: GY - 40 };
    this.playerShadow = this.add.ellipse(this.player.x, this.player.y - 3, 38, 10, 0x14243a, 0.28).setDepth(9.4);
    this.playerOutline = this.add.sprite(this.player.x, this.player.y, 'azz', this.player.frame.name).setOrigin(0.5, 1).setScale(0.67).setTintFill(0x28345c).setAlpha(0.3).setDepth(9.7);
    this.pet = this.add.image(this.player.x - 38, this.player.y - 3, 'pet').setOrigin(0.5, 1).setScale(1.1).setDepth(9);
    this.petSignal = this.add.text(this.pet.x, this.pet.y - 42, '', { fontFamily: 'Arial', fontSize: '25px', color: '#ffe45c', stroke: '#39230f', strokeThickness: 4 }).setOrigin(0.5).setDepth(16).setVisible(false);
    this.treasures = this.physics.add.staticGroup();
    const treasureTiles = this.li === 0 ? [12, 52, 90] : this.li === 1 ? [8, 43, 100] : [5, 35, 105];
    treasureTiles.forEach(tile => { const chest = this.treasures.create(tile * TS + 16, GY - 2, 'treasure') as Phaser.GameObjects.Image; chest.setOrigin(0.5, 1).setDepth(3).setVisible(false); const body = chest.body as Phaser.Physics.Arcade.StaticBody; body.enable = false; this.treasureChests.push(chest); });
    this.inp = new InputSystem(this);
    this.physics.add.collider(this.player, solids); this.physics.add.collider(this.player, this.breakables); this.physics.add.collider(eg, solids);
    this.player.on('fire-dash', () => { this.burst(this.player.x, this.player.y - 28, 0xff6d00, 20); this.breakNearbyCrates(82, 0xff7a18); this.fireTrailAt = 0; });
    this.player.on('triple-jump', () => { this.burst(this.player.x, this.player.y - 35, 0x8be9ff, 18); this.cameras.main.shake(90, 0.002); });
    this.player.on('shield-on', () => this.burst(this.player.x, this.player.y - 35, 0x8be9ff, 12));
    this.player.on('shield-break', () => { this.burst(this.player.x, this.player.y - 35, 0x8be9ff, 24); this.cameras.main.shake(120, 0.003); });
    this.player.on('ground-pound', () => { this.breakNearbyCrates(145, 0xc58a4b); this.shockwaveEnemies(); });
    this.physics.add.overlap(this.player, this.itemsRef.items, (_p, o) => this.pick(o as Collectible));
    this.physics.add.overlap(this.player, this.treasures, (_p, o) => this.collectTreasure(o as Phaser.GameObjects.Image));
    this.physics.add.overlap(this.player, eg, (_p, e) => this.touchEnemy(e as Enemy));
    this.physics.add.overlap(this.player, hazards, () => { if (this.player.hurt(this.player.x)) this.afterHit(); });
    flags.forEach(f => this.physics.add.overlap(this.player, f, () => { if (f.texture.key !== 'flag_on') { f.setTexture('flag_on'); this.respawn = { x: f.x, y: GY - 40 }; Sfx.check(); this.burst(f.x, f.y - 40, 0xffd54a, 12); } }));
    this.physics.add.overlap(this.player, goal, () => this.win());
    this.cameras.main.setBounds(0, 0, W, 540).startFollow(this.player, true, 0.1, 0.1, 0, 30).setDeadzone(90, 40);
    this.input.keyboard!.on('keydown-P', this.onPauseReq); this.input.keyboard!.on('keydown-ESC', this.onPauseReq);
    this.game.events.on('pause-request', this.onPauseReq); this.game.events.on('hidden', this.onHidden);
    this.events.once('shutdown', () => { this.game.events.off('pause-request', this.onPauseReq); this.game.events.off('hidden', this.onHidden); this.input.keyboard?.off('keydown-P', this.onPauseReq); this.input.keyboard?.off('keydown-ESC', this.onPauseReq); });
    this.scene.launch('UI', { level: this.li }); this.emitHud();
    if (this.signs[0]) this.time.delayedCall(700, () => this.say(this.signs[0].x, this.signs[0].y, this.signs[0].t, 4200));
    SaveSystem.data.lastLevel = this.li; SaveSystem.save();
  }
  private itemsRef!: { items: Phaser.Physics.Arcade.StaticGroup; collect: Phaser.GameObjects.Group };
  private pendingStars: [number, number][] = [];
  private coinAt(x: number, y: number) { this.pendingCoins.push([x, y]); }
  private pendingCoins: [number, number][] = [];
  private spawnItems() {
    this.pendingCoins.forEach(([x, y]) => this.itemsRef.items.add(new Collectible(this, x, y, 'coin').setDepth(3)));
    this.def.stars.forEach(([x, y]) => this.itemsRef.items.add(new Collectible(this, x * TS + 16, y * TS + 16, 'star').setDepth(3)));
    this.itemsRef.items.refresh();
  }
  private pick(o: Collectible) {
    if (!o.active) return; const k = o.kind; this.burst(o.x, o.y, k === 'coin' ? 0xffd54a : 0xfff176, k === 'coin' ? 6 : 14); o.destroy();
    if (k === 'coin') { this.coins++; Sfx.coin(); } else { this.stars++; Sfx.star(); this.cameras.main.shake(120, 0.003); }
    this.emitHud();
  }
  private collectTreasure(chest: Phaser.GameObjects.Image) {
    if (!chest.active || !chest.visible) return;
    this.treasures.remove(chest, true, true); this.coins += 5; this.burst(chest.x, chest.y - 10, 0xffd54a, 24); Sfx.star(); this.emitHud();
    this.petSignal.setText('♥').setColor('#ff6688').setVisible(true);
  }
  private touchEnemy(e: Enemy) {
    if (e.dead) return;
    if (this.player.isFireDashing) { const killed = e.hit(); this.burst(e.x, e.y, e.boss ? 0xb58cff : 0xff6d00, e.boss ? 24 : 18); Sfx.stomp(); if (killed) this.tweens.add({ targets: e, scale: 0, alpha: 0, duration: 220, onComplete: () => e.destroy() }); return; }
    const pb = this.player.body as Phaser.Physics.Arcade.Body;
    if (pb.velocity.y > 40 && pb.bottom < (e.body as Phaser.Physics.Arcade.Body).center.y + 8) {
      e.dead = true; (e.body as Phaser.Physics.Arcade.Body).enable = false; this.player.bounce(); Sfx.stomp(); this.burst(e.x, e.y - 10, 0x66bb6a, 10);
      this.tweens.add({ targets: e, scaleY: 0.1, alpha: 0, duration: 200, onComplete: () => e.destroy() });
    } else if (this.player.hurt(e.x)) this.afterHit();
  }
  private afterHit() { this.cameras.main.shake(150, 0.006); this.emitHud(); if (this.player.hp <= 0) this.lose(); }
  private breakNearbyCrates(radius = 125, tint = 0xc58a4b) {
    this.cameras.main.shake(180, 0.008); this.burst(this.player.x, this.player.y, tint, 22);
    const nearby = this.breakables.getChildren().filter(o => o.active && Phaser.Math.Distance.Between(this.player.x, this.player.y, (o as Phaser.GameObjects.Sprite).x, (o as Phaser.GameObjects.Sprite).y) < radius);
    nearby.forEach(o => { const crate = o as Phaser.GameObjects.Sprite; this.breakables.remove(crate, true, true); this.burst(crate.x, crate.y, 0xffc078, 12); Sfx.stomp(); });
  }
  private shockwaveEnemies() {
    this.burst(this.player.x, this.player.y - 8, 0xb58cff, 30);
    this.enemies.forEach(e => {
      if (!e.active || e.dead || Math.abs(e.x - this.player.x) > 150 || Math.abs(e.y - this.player.y) > 105) return;
      e.dead = true; (e.body as Phaser.Physics.Arcade.Body).enable = false; this.burst(e.x, e.y, 0xb58cff, 16); Sfx.stomp();
      this.tweens.add({ targets: e, scale: 0, alpha: 0, duration: 220, onComplete: () => e.destroy() });
    });
  }
  private burst(x: number, y: number, tint: number, n: number) {
    const p = this.add.particles(x, y, 'spark', { speed: { min: 50, max: 190 }, lifespan: 450, scale: { start: 1.25, end: 0 }, tint, quantity: n, emitting: false, gravityY: 300 }).setDepth(20); p.explode(n); this.time.delayedCall(600, () => p.destroy());
    if (n >= 16) { const ring = this.add.circle(x, y, 13, tint, 0.08).setStrokeStyle(3, tint, 0.9).setDepth(19); this.tweens.add({ targets: ring, scale: 2.8, alpha: 0, duration: 260, onComplete: () => ring.destroy() }); }
  }
  private say(x: number, y: number, t: string, ms = 2600) {
    this.bubble?.destroy(); const tx = txt(this, 0, 0, t, 20, '#2b1d0e', '#fff3d6'); const w = tx.width + 28, h = tx.height + 20;
    const bg = this.add.rectangle(0, 0, w, h, 0xfff3d6).setStrokeStyle(4, 0x3b2a14); this.bubble = this.add.container(x, y - 40, [bg, tx]).setDepth(50); Sfx.talk();
    const b = this.bubble; this.time.delayedCall(ms, () => b.destroy());
  }
  private emitHud() { this.game.events.emit('hud', this.coins, this.stars, this.player?.hp ?? 3); }
  private doPause() { if (this.done || this.scene.isPaused()) return; this.scene.pause(); this.scene.launch('Pause', { level: this.li }); }
  private lose() { if (this.done) return; this.done = true; this.player.frozen = true; this.time.delayedCall(500, () => { this.scene.pause(); this.scene.launch('Victory', { level: this.li, win: false }); }); }
  private win() {
    if (this.done) return; this.done = true; this.player.frozen = true; this.player.play2('celebrate'); Sfx.win(); this.burst(this.player.x, this.player.y - 60, 0xffd54a, 30);
    const sv = SaveSystem.data, id = this.def.id, best = sv.best[id] || { stars: 0, coins: 0 };
    sv.stars += Math.max(0, this.stars - best.stars); sv.coins += this.coins; sv.best[id] = { stars: Math.max(best.stars, this.stars), coins: Math.max(best.coins, this.coins) };
    sv.unlocked = Math.max(sv.unlocked, Math.min(LEVELS.length, this.li + 2)); sv.lastLevel = Math.min(LEVELS.length - 1, this.li + 1); SaveSystem.save();
    this.time.delayedCall(1300, () => { this.scene.pause(); this.scene.launch('Victory', { level: this.li, win: true, coins: this.coins, stars: this.stars, total: this.def.stars.length }); });
  }
  update(_t: number, dms: number) {
    const dt = Math.min(dms / 1000, 0.05); const c = this.inp.read();
    if (!this.done && c.interactPressed) { const s = this.signs.find(s => Math.abs(s.x - this.player.x) < 90); if (s) this.say(s.x, s.y, s.t); this.player.doAction(0.4); }
    this.player.tick(c, dt); this.enemies.forEach(e => e.active && e.tick());
    this.playerOutline.setPosition(this.player.x, this.player.y).setFrame(this.player.frame.name).setFlipX(this.player.flipX).setScale(this.player.scaleX * 1.08, this.player.scaleY * 1.08).setAlpha(this.player.alpha * 0.3);
    this.playerShadow.setPosition(this.player.x, this.player.y - 3).setScale(1, Phaser.Math.Clamp(1 - Math.max(0, GY - this.player.y) / 260, 0.45, 1));
    if (this.player.isFireDashing && this.time.now >= this.fireTrailAt) { this.fireTrailAt = this.time.now + 65; this.burst(this.player.x - this.player.face * 24, this.player.y - 24, 0xff6d00, 5); }
    const petX = this.player.x - (this.player.face || 1) * 34, petY = this.player.y - 3;
    this.pet.x = Phaser.Math.Linear(this.pet.x, petX, Math.min(1, dt * 7)); this.pet.y = Phaser.Math.Linear(this.pet.y, petY, Math.min(1, dt * 7)); this.pet.setFlipX(this.player.face < 0);
    this.treasureChests.forEach(chest => { if (!chest.active || chest.visible) return; if (Phaser.Math.Distance.Between(this.pet.x, this.pet.y, chest.x, chest.y) < 175) { chest.setVisible(true); (chest.body as Phaser.Physics.Arcade.StaticBody).enable = true; (chest.body as Phaser.Physics.Arcade.StaticBody).updateFromGameObject(); this.burst(chest.x, chest.y - 10, 0xffd54a, 12); this.tweens.add({ targets: chest, scale: 1.12, duration: 180, yoyo: true }); } });
    const treasureNearby = this.treasureChests.some(chest => chest.active && chest.visible && Phaser.Math.Distance.Between(this.player.x, this.player.y, chest.x, chest.y) < 145);
    const enemyNearby = this.enemies.some(e => e.active && !e.dead && Phaser.Math.Distance.Between(this.pet.x, this.pet.y, e.x, e.y) < 185 && Math.abs(this.pet.y - e.y) < 100);
    this.petSignal.setPosition(this.pet.x, this.pet.y - 42);
    if (enemyNearby) this.petSignal.setText('!').setColor('#ff4b4b').setVisible(true);
    else if (treasureNearby) this.petSignal.setText('★').setColor('#ffe45c').setVisible(true);
    else this.petSignal.setVisible(false);
    const sx = this.cameras.main.scrollX;
    this.hills.tilePositionX = sx * 0.16;
    this.clouds.forEach(cl => {
      cl.x += dt * (cl.getData('drift') as number);
      if (cl.x > 1080 + cl.displayWidth / 2) cl.x = -cl.displayWidth / 2 - 20;
      const phase = (cl.getData('phase') as number) + dt * 0.32;
      cl.setData('phase', phase);
      cl.y = (cl.getData('baseY') as number) + Math.sin(phase) * 3;
    });
    if (!this.done && this.player.y > 640) { this.player.hp = Math.max(0, this.player.hp - 1); this.emitHud(); Sfx.hurt(); if (this.player.hp <= 0) this.lose(); else { this.player.setPosition(this.respawn.x, this.respawn.y); this.player.setVelocity(0, 0); this.player.invul = 1.5; } }
  }
}

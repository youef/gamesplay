import Phaser from 'phaser';
import { HUD } from '../ui/HUD';
import { TouchControls } from '../ui/TouchControls';
import { LEVELS } from '../data/levels';
export class UIScene extends Phaser.Scene {
  private hud!: HUD; private tc!: TouchControls;
  constructor() { super('UI'); }
  create(d: { level: number }) {
    const l = LEVELS[d.level];
    this.hud = new HUD(this, l.id, () => this.game.events.emit('pause-request'));
    this.tc = new TouchControls(this);
    const f = (c: number, s: number, hp: number) => this.hud.set(c, s, hp);
    this.game.events.on('hud', f);
    this.events.once('shutdown', () => this.game.events.off('hud', f));
  }
  update() { this.tc.update(); }
}

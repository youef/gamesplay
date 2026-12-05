import Phaser from 'phaser';
import { Sfx } from '../systems/AudioSystem';
export const FONT = 'Tahoma, Arial, sans-serif';
export function txt(s: Phaser.Scene, x: number, y: number, t: string, size = 24, color = '#ffffff', stroke = '#2b1d0e') {
  return s.add.text(x, y, t, { fontFamily: FONT, fontSize: size + 'px', color, stroke, strokeThickness: Math.max(3, size / 6), fontStyle: 'bold', align: 'center', resolution: 2 }).setOrigin(0.5);
}
export function button(s: Phaser.Scene, x: number, y: number, w: number, h: number, label: string, cb: () => void, color = 0xf59e0b) {
  const c = s.add.container(x, y);
  const g = s.add.graphics();
  const draw = (down: boolean) => {
    g.clear(); g.fillStyle(0x3b2a14, 1).fillRect(-w / 2 - 4, -h / 2 - 4 + (down ? 4 : 0), w + 8, h + 8);
    g.fillStyle(color, 1).fillRect(-w / 2, -h / 2 + (down ? 4 : 0), w, h);
    g.fillStyle(0xffffff, 0.35).fillRect(-w / 2, -h / 2 + (down ? 4 : 0), w, 6);
    g.fillStyle(0x000000, 0.2).fillRect(-w / 2, h / 2 - 6 + (down ? 4 : 0), w, 6);
  };
  draw(false);
  const t = txt(s, 0, 0, label, Math.min(28, h * 0.5));
  c.add([g, t]); c.setSize(w, h).setInteractive({ useHandCursor: true });
  c.on('pointerdown', () => { draw(true); t.y = 4; });
  c.on('pointerout', () => { draw(false); t.y = 0; });
  c.on('pointerup', () => { draw(false); t.y = 0; Sfx.click(); cb(); });
  return c;
}
export function fade(s: Phaser.Scene, to: string, data?: object) {
  s.cameras.main.fadeOut(220, 0, 0, 0);
  s.cameras.main.once('camerafadeoutcomplete', () => s.scene.start(to, data));
}

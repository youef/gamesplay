import Phaser from 'phaser';
import { Sfx } from '../systems/AudioSystem';

export const FONT = 'Tahoma, Arial, sans-serif';

export function txt(s: Phaser.Scene, x: number, y: number, t: string, size = 24, color = '#ffffff', stroke = '#172b46') {
  return s.add.text(x, y, t, {
    fontFamily: FONT, fontSize: size + 'px', color, stroke, strokeThickness: Math.max(2, size / 9),
    fontStyle: 'bold', align: 'center', resolution: 2, rtl: true,
    shadow: { offsetX: 0, offsetY: 3, color: '#10243b', blur: 5, fill: true }
  }).setOrigin(0.5).setDepth(100);
}

export function panel(s: Phaser.Scene, x: number, y: number, w: number, h: number, fill = 0x102b49, alpha = 0.88) {
  const g = s.add.graphics();
  g.fillStyle(0x07172b, 0.22).fillRoundedRect(x - w / 2 + 3, y - h / 2 + 7, w, h, 22);
  g.fillStyle(fill, alpha).fillRoundedRect(x - w / 2, y - h / 2, w, h, 22);
  g.lineStyle(2, 0xffffff, 0.18).strokeRoundedRect(x - w / 2 + 1, y - h / 2 + 1, w - 2, h - 2, 21);
  g.fillStyle(0xffffff, 0.055).fillRoundedRect(x - w / 2 + 9, y - h / 2 + 8, w - 18, 15, 8);
  return g;
}

export function button(s: Phaser.Scene, x: number, y: number, w: number, h: number, label: string, cb: () => void, color = 0xf59e0b) {
  const c = s.add.container(x, y);
  const g = s.add.graphics();
  const draw = (down: boolean, hover = false) => {
    const yy = down ? 4 : 0;
    g.clear();
    g.fillStyle(0x07172b, 0.5).fillRoundedRect(-w / 2, -h / 2 + 5, w, h, 15);
    g.fillStyle(Phaser.Display.Color.GetColor(
      Math.min(255, ((color >> 16) & 255) + (hover ? 16 : 0)),
      Math.min(255, ((color >> 8) & 255) + (hover ? 16 : 0)),
      Math.min(255, (color & 255) + (hover ? 16 : 0))), 1).fillRoundedRect(-w / 2, -h / 2 + yy, w, h, 15);
    g.fillStyle(0xffffff, 0.25).fillRoundedRect(-w / 2 + 5, -h / 2 + 5 + yy, w - 10, 7, 4);
    g.lineStyle(2, 0xffffff, hover ? 0.42 : 0.2).strokeRoundedRect(-w / 2 + 1, -h / 2 + 1 + yy, w - 2, h - 2, 14);
  };
  draw(false);
  const t = txt(s, 0, 0, label, Math.min(25, h * 0.43), '#ffffff', '#17314d');
  c.add([g, t]); c.setSize(w, h).setDepth(100).setInteractive({ useHandCursor: true });
  c.on('pointerover', () => { draw(false, true); });
  c.on('pointerout', () => { draw(false); t.y = 0; });
  c.on('pointerdown', () => { draw(true); t.y = 4; });
  c.on('pointerup', (p: Phaser.Input.Pointer) => {
    draw(false); t.y = 0;
    if (p.getDistance() < 12) { Sfx.click(); cb(); }
  });
  return c;
}

export function fade(s: Phaser.Scene, to: string, data?: object) {
  s.cameras.main.fadeOut(240, 4, 14, 28);
  s.cameras.main.once('camerafadeoutcomplete', () => s.scene.start(to, data));
}

import Phaser from 'phaser';
import { Sfx } from '../systems/AudioSystem';

export const FONT = 'Cairo, Tahoma, sans-serif';

export function txt(s: Phaser.Scene, x: number, y: number, t: string, size = 24, color = '#ffffff', stroke = '#10243b') {
  const text = s.add.text(x, y, t, {
    fontFamily: FONT, fontSize: size + 'px', color, stroke,
    strokeThickness: Math.max(3, size / 7), fontStyle: 'bold',
    align: 'center', resolution: 3,
    shadow: { offsetX: 0, offsetY: 3, color: '#07182a', blur: 4, fill: true }
  }).setOrigin(0.5);
  text.setDepth(500);
  return text;
}

export function panel(s: Phaser.Scene, x: number, y: number, w: number, h: number, fill = 0x102b49, alpha = 0.94) {
  const g = s.add.graphics().setDepth(400);
  g.fillStyle(0x061426, 0.34).fillRoundedRect(x - w / 2 + 4, y - h / 2 + 8, w, h, 24);
  g.fillStyle(fill, alpha).fillRoundedRect(x - w / 2, y - h / 2, w, h, 24);
  g.lineStyle(2, 0xffffff, 0.3).strokeRoundedRect(x - w / 2 + 1, y - h / 2 + 1, w - 2, h - 2, 23);
  return g;
}

export function button(s: Phaser.Scene, x: number, y: number, w: number, h: number, label: string, cb: () => void, color = 0xf59e0b) {
  const c = s.add.container(x, y).setDepth(600);
  const g = s.add.graphics();
  const draw = (down: boolean, hover = false) => {
    const yy = down ? 3 : 0;
    g.clear();
    g.fillStyle(0x061426, 0.55).fillRoundedRect(-w / 2, -h / 2 + 6, w, h, 16);
    const tint = Phaser.Display.Color.IntegerToColor(color);
    const boost = hover ? 18 : 0;
    g.fillStyle(Phaser.Display.Color.GetColor(Math.min(255,tint.red+boost),Math.min(255,tint.green+boost),Math.min(255,tint.blue+boost)), 1)
      .fillRoundedRect(-w / 2, -h / 2 + yy, w, h, 16);
    g.fillStyle(0xffffff, 0.24).fillRoundedRect(-w / 2 + 7, -h / 2 + 5 + yy, w - 14, 7, 4);
    g.lineStyle(2, 0xffffff, 0.35).strokeRoundedRect(-w / 2 + 1, -h / 2 + 1 + yy, w - 2, h - 2, 15);
  };
  draw(false);
  const t = txt(s, 0, 0, label, Math.min(25, h * 0.43), '#ffffff', '#17314d');
  c.add([g, t]).setSize(w, h).setInteractive({ useHandCursor: true });
  c.on('pointerover', () => draw(false, true));
  c.on('pointerout', () => { draw(false); t.y = 0; });
  c.on('pointerdown', () => { draw(true); t.y = 3; });
  c.on('pointerup', (p: Phaser.Input.Pointer) => { draw(false); t.y = 0; if (p.getDistance() < 12) { Sfx.click(); cb(); } });
  return c;
}

export function fade(s: Phaser.Scene, to: string, data?: object) {
  s.cameras.main.fadeOut(240, 4, 14, 28);
  s.cameras.main.once('camerafadeoutcomplete', () => s.scene.start(to, data));
}

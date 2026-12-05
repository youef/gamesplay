import Phaser from 'phaser';
import { touch } from '../systems/InputSystem';
import { SaveSystem } from '../systems/SaveSystem';
import { FONT } from './Menus';

interface Btn {
  key: keyof typeof touch; x: number; y: number; r: number;
  label?: string; arrow?: number; color: number; g?: Phaser.GameObjects.Graphics;
}
export class TouchControls {
  private btns: Btn[];
  private container: Phaser.GameObjects.Container;
  enabled: boolean;

  constructor(private scene: Phaser.Scene) {
    const st = SaveSystem.data.settings, sc = st.touchScale;
    const isTouch = scene.sys.game.device.input.touch;
    this.enabled = st.touch === 'on' || (st.touch === 'auto' && isTouch);
    scene.input.addPointer(4);
    const W = 960, H = 540, m = 22;
    this.btns = [
      { key: 'left', x: m + 58 * sc, y: H - m - 59 * sc, r: 53 * sc, arrow: -1, color: 0x327eaa },
      { key: 'right', x: m + 58 * sc + 126 * sc, y: H - m - 59 * sc, r: 53 * sc, arrow: 1, color: 0x327eaa },
      { key: 'jump', x: W - m - 62 * sc, y: H - m - 62 * sc, r: 62 * sc, label: 'قفز', color: 0x239b79 },
      { key: 'dash', x: W - m - 62 * sc - 137 * sc, y: H - m - 43 * sc, r: 43 * sc, label: 'اندفاع', color: 0xd87535 },
      { key: 'interact', x: W - m - 62 * sc - 137 * sc, y: H - m - 43 * sc - 103 * sc, r: 37 * sc, label: 'تفاعل', color: 0xb68a35 },
      { key: 'shield', x: W - m - 62 * sc, y: H - m - 62 * sc - 143 * sc, r: 39 * sc, label: 'درع', color: 0x287eaa },
      { key: 'slam', x: W - m - 62 * sc - 137 * sc, y: H - m - 43 * sc - 204 * sc, r: 39 * sc, label: 'ضربة', color: 0x7955a7 },
    ];
    this.container = scene.add.container(0, 0).setScrollFactor(0).setDepth(1000)
      .setAlpha(st.touchAlpha).setVisible(this.enabled);
    for (const b of this.btns) {
      const g = scene.add.graphics(); b.g = g; this.container.add(g); this.draw(b, false);
      if (b.label) {
        const label = scene.add.text(b.x, b.y, b.label, {
          fontFamily: FONT, fontSize: Math.round(b.r * 0.38) + 'px',
          color: '#ffffff', stroke: '#10243b', strokeThickness: 4,
          fontStyle: 'bold', resolution: 2
        }).setOrigin(0.5);
        this.container.add(label);
      }
    }
    scene.events.once('shutdown', () => Object.keys(touch).forEach(k => ((touch as any)[k] = false)));
  }

  private draw(b: Btn, down: boolean) {
    const g = b.g!; g.clear();
    const r = b.r;
    g.fillStyle(0x061426, 0.32).fillCircle(b.x + 3, b.y + 5, r + 2);
    g.fillStyle(0x102b49, 0.82).fillCircle(b.x, b.y, r + 4);
    g.fillStyle(down ? 0xffffff : b.color, 0.94).fillCircle(b.x, b.y, r);
    g.fillStyle(0xffffff, down ? 0.32 : 0.19).fillEllipse(b.x - r * 0.12, b.y - r * 0.38, r * 1.25, r * 0.48);
    g.lineStyle(3, 0xffffff, 0.55).strokeCircle(b.x, b.y, r - 1);
    g.lineStyle(2, 0x10243b, 0.48).strokeCircle(b.x, b.y, r + 3);
    if (b.arrow) {
      const s = r * 0.42, d = b.arrow;
      g.fillStyle(down ? b.color : 0xffffff, 1).fillTriangle(
        b.x + d * s, b.y,
        b.x - d * s * 0.7, b.y - s * 0.78,
        b.x - d * s * 0.7, b.y + s * 0.78
      );
    }
  }

  update() {
    if (!this.enabled) return;
    const down: Record<string, boolean> = {};
    const ptrs = this.scene.input.manager.pointers;
    for (const p of ptrs) {
      if (!p.isDown) continue;
      for (const b of this.btns) {
        const dx = p.x - b.x, dy = p.y - b.y;
        if (dx * dx + dy * dy <= (b.r * 1.25) ** 2) down[b.key] = true;
      }
    }
    for (const b of this.btns) {
      const d = !!down[b.key];
      if (touch[b.key] !== d) { touch[b.key] = d; this.draw(b, d); }
    }
  }
}

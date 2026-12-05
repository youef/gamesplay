import Phaser from 'phaser';
import { touch } from '../systems/InputSystem';
import { SaveSystem } from '../systems/SaveSystem';
import { FONT } from './Menus';
interface Btn { key: keyof typeof touch; x: number; y: number; r: number; label?: string; arrow?: number; color: number; g?: Phaser.GameObjects.Graphics; }
export class TouchControls {
  private btns: Btn[]; private container: Phaser.GameObjects.Container; enabled: boolean;
  constructor(private scene: Phaser.Scene) {
    const st = SaveSystem.data.settings; const sc = st.touchScale;
    const isTouch = scene.sys.game.device.input.touch;
    this.enabled = st.touch === 'on' || (st.touch === 'auto' && isTouch);
    scene.input.addPointer(4);
    const W = 960, H = 540, m = 20;
    this.btns = [
      { key: 'left', x: m + 62 * sc, y: H - m - 62 * sc, r: 58 * sc, arrow: -1, color: 0x38bdf8 },
      { key: 'right', x: m + 62 * sc + 140 * sc, y: H - m - 62 * sc, r: 58 * sc, arrow: 1, color: 0x38bdf8 },
      { key: 'jump', x: W - m - 66 * sc, y: H - m - 66 * sc, r: 66 * sc, label: 'قفز', color: 0x22c55e },
      { key: 'dash', x: W - m - 66 * sc - 150 * sc, y: H - m - 44 * sc, r: 46 * sc, label: 'اندفاع', color: 0xf97316 },
      { key: 'interact', x: W - m - 66 * sc - 150 * sc, y: H - m - 44 * sc - 112 * sc, r: 40 * sc, label: 'تفاعل', color: 0xfacc15 },
      { key: 'shield', x: W - m - 66 * sc, y: H - m - 66 * sc - 150 * sc, r: 42 * sc, label: 'درع', color: 0x06b6d4 },
      { key: 'slam', x: W - m - 66 * sc - 150 * sc, y: H - m - 44 * sc - 224 * sc, r: 42 * sc, label: 'أرضية', color: 0xa855f7 },
    ];
    this.container = scene.add.container(0, 0).setScrollFactor(0).setDepth(1000).setAlpha(st.touchAlpha).setVisible(this.enabled);
    for (const b of this.btns) {
      const g = scene.add.graphics(); b.g = g; this.container.add(g); this.draw(b, false);
      if (b.label) this.container.add(scene.add.text(b.x, b.y, b.label, { fontFamily: FONT, fontSize: Math.round(b.r * 0.42) + 'px', color: '#fff', stroke: '#222', strokeThickness: 4, fontStyle: 'bold', resolution: 2 }).setOrigin(0.5));
    }
    scene.events.once('shutdown', () => Object.keys(touch).forEach(k => ((touch as any)[k] = false)));
  }
  private draw(b: Btn, down: boolean) {
    const g = b.g!; g.clear();
    g.fillStyle(0x000000, 0.35).fillCircle(b.x + 3, b.y + 5, b.r);
    g.fillStyle(down ? 0xffffff : b.color, 1).fillCircle(b.x, b.y, b.r);
    g.lineStyle(5, 0x2b1d0e, 1).strokeCircle(b.x, b.y, b.r);
    if (b.arrow) { const s = b.r * 0.42, d = b.arrow; g.fillStyle(down ? b.color : 0xffffff, 1).fillTriangle(b.x + d * s, b.y, b.x - d * s * 0.7, b.y - s, b.x - d * s * 0.7, b.y + s); }
  }
  update() {
    if (!this.enabled) return;
    const down: Record<string, boolean> = {};
    const ptrs = this.scene.input.manager.pointers;
    for (const p of ptrs) {
      if (!p.isDown) continue;
      for (const b of this.btns) { const dx = p.x - b.x, dy = p.y - b.y; if (dx * dx + dy * dy <= (b.r * 1.25) ** 2) down[b.key] = true; }
    }
    for (const b of this.btns) { const d = !!down[b.key]; if (touch[b.key] !== d) { touch[b.key] = d; this.draw(b, d); } }
  }
}

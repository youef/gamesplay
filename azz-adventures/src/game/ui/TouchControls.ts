import Phaser from 'phaser';
import { touch } from '../systems/InputSystem';
import { SaveSystem } from '../systems/SaveSystem';
import { FONT } from './Menus';

interface Btn {
  key: keyof typeof touch; x: number; y: number; r: number;
  label?: string; arrow?: number; color: number;
  anchorX: number; anchorY: number; radius: number;
  g?: Phaser.GameObjects.Graphics; text?: Phaser.GameObjects.Text;
}
export class TouchControls {
  private btns: Btn[];
  private container: Phaser.GameObjects.Container;
  enabled: boolean;
  private scaleFactor = 1;
  private readonly touchScale: number;

  constructor(private scene: Phaser.Scene) {
    const st = SaveSystem.data.settings;
    this.touchScale = st.touchScale;
    const isTouch = scene.sys.game.device.input.touch;
    this.enabled = st.touch === 'on' || (st.touch === 'auto' && isTouch);
    scene.input.addPointer(4);

    // Positions are anchored to the live game viewport, not a fixed 960x540 canvas.
    this.btns = [
      { key: 'left', anchorX: 0, anchorY: 1, x: 0, y: 0, r: 0, radius: 52, arrow: -1, color: 0x327eaa },
      { key: 'right', anchorX: 0, anchorY: 1, x: 0, y: 0, r: 0, radius: 52, arrow: 1, color: 0x327eaa },
      { key: 'jump', anchorX: 1, anchorY: 1, x: 0, y: 0, r: 0, radius: 60, label: 'قفز', color: 0x239b79 },
      { key: 'dash', anchorX: 1, anchorY: 1, x: 0, y: 0, r: 0, radius: 43, label: 'اندفاع', color: 0xd87535 },
      { key: 'interact', anchorX: 1, anchorY: 1, x: 0, y: 0, r: 0, radius: 37, label: 'تفاعل', color: 0xb68a35 },
      { key: 'shield', anchorX: 1, anchorY: 1, x: 0, y: 0, r: 0, radius: 39, label: 'درع', color: 0x287eaa },
      { key: 'slam', anchorX: 1, anchorY: 1, x: 0, y: 0, r: 0, radius: 39, label: 'ضربة', color: 0x7955a7 },
    ];

    this.container = scene.add.container(0, 0).setScrollFactor(0).setDepth(1000)
      .setAlpha(st.touchAlpha).setVisible(this.enabled);
    for (const b of this.btns) {
      b.g = scene.add.graphics();
      this.container.add(b.g);
      if (b.label) {
        b.text = scene.add.text(0, 0, b.label, {
          fontFamily: FONT, fontSize: '17px', color: '#ffffff',
          stroke: '#10243b', strokeThickness: 4, fontStyle: 'bold',
          resolution: 2, align: 'center'
        }).setOrigin(0.5);
        this.container.add(b.text);
      }
    }
    this.layout();
    scene.scale.on('resize', this.layout, this);
    scene.events.once('shutdown', () => {
      scene.scale.off('resize', this.layout, this);
      Object.keys(touch).forEach(k => ((touch as any)[k] = false));
    });
  }

  private layout = () => {
    const W = this.scene.scale.width || 960;
    const H = this.scene.scale.height || 540;
    const base = Math.min(W / 960, H / 540);
    this.scaleFactor = Phaser.Math.Clamp(base, 0.82, 1.22) * this.touchScale;
    const s = this.scaleFactor;
    const m = 22 * s;
    const leftBase = m + 54 * s;
    const rightBase = W - m - 60 * s;
    const bottom = H - m - 58 * s;
    const positions: Record<string, [number, number]> = {
      left: [leftBase, bottom],
      right: [leftBase + 116 * s, bottom],
      jump: [rightBase, bottom],
      dash: [rightBase - 124 * s, H - m - 42 * s],
      interact: [rightBase - 124 * s, H - m - 142 * s],
      shield: [rightBase, H - m - 145 * s],
      slam: [rightBase - 124 * s, H - m - 242 * s],
    };
    for (const b of this.btns) {
      const [x, y] = positions[b.key];
      b.x = x; b.y = y; b.r = b.radius * s;
      this.draw(b, !!touch[b.key]);
      b.text?.setPosition(x, y).setFontSize(Math.max(13, Math.round(b.r * 0.36)));
    }
  };

  private draw(b: Btn, down: boolean) {
    const g = b.g!;
    g.clear();
    const r = b.r;
    // Soft shadow, deep outer ring, glossy face and a bright active rim.
    g.fillStyle(0x061426, 0.38).fillCircle(b.x + 3, b.y + 6, r + 5);
    g.fillStyle(0x102b49, 0.92).fillCircle(b.x, b.y, r + 5);
    g.fillStyle(down ? 0xf4fbff : b.color, 0.98).fillCircle(b.x, b.y, r);
    g.fillStyle(0xffffff, down ? 0.38 : 0.2)
      .fillEllipse(b.x - r * 0.1, b.y - r * 0.38, r * 1.24, r * 0.46);
    g.lineStyle(down ? 5 : 3, down ? 0xffdf75 : 0xffffff, down ? 0.95 : 0.62)
      .strokeCircle(b.x, b.y, r - 1);
    g.lineStyle(2, 0x10243b, 0.5).strokeCircle(b.x, b.y, r + 4);
    if (b.arrow) {
      const s = r * 0.43, d = b.arrow;
      g.fillStyle(down ? b.color : 0xffffff, 1).fillTriangle(
        b.x + d * s, b.y,
        b.x - d * s * 0.72, b.y - s * 0.8,
        b.x - d * s * 0.72, b.y + s * 0.8
      );
    }
  }

  update() {
    if (!this.enabled) return;
    const down: Partial<Record<keyof typeof touch, boolean>> = {};
    const ptrs = this.scene.input.manager.pointers;
    for (const p of ptrs) {
      if (!p.isDown) continue;
      for (const b of this.btns) {
        const dx = p.x - b.x, dy = p.y - b.y;
        // A generous hit area keeps controls comfortable on smaller touch screens.
        if (dx * dx + dy * dy <= (b.r * 1.3) ** 2) down[b.key] = true;
      }
    }
    for (const b of this.btns) {
      const pressed = !!down[b.key];
      if (touch[b.key] !== pressed) {
        touch[b.key] = pressed;
        this.draw(b, pressed);
      }
    }
  }
}

import Phaser from 'phaser';
import { touch } from '../systems/InputSystem';
import { SaveSystem } from '../systems/SaveSystem';
import { createSvgIcon, SVG_ICONS } from './SvgIcon';

type TouchKey = keyof typeof touch;
interface Btn {
  key: TouchKey; x: number; y: number; r: number; radius: number;
  icon: string; label: string; color: number; iconImage?: Phaser.GameObjects.Image;
  g?: Phaser.GameObjects.Graphics;
  caption?: Phaser.GameObjects.Text;
}
const ICONS: Record<TouchKey, string> = {
  left: SVG_ICONS.left, right: SVG_ICONS.right, jump: SVG_ICONS.jump,
  dash: SVG_ICONS.dash, interact: SVG_ICONS.interact,
  shield: SVG_ICONS.shield, slam: SVG_ICONS.slam
};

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

    this.btns = [
      { key:'left', x:0, y:0, r:0, radius:48, icon:ICONS.left, label:'يسار', color:0x287da8 },
      { key:'right',x:0, y:0, r:0, radius:48, icon:ICONS.right,label:'يمين',color:0x287da8 },
      { key:'jump', x:0, y:0, r:0, radius:56, icon:ICONS.jump, label:'قفز', color:0x159b78 },
      { key:'dash', x:0, y:0, r:0, radius:42, icon:ICONS.dash, label:'اندفاع', color:0xe17b32 },
      { key:'interact',x:0,y:0,r:0,radius:35,icon:ICONS.interact,label:'تفاعل',color:0xb78a35 },
      { key:'shield',x:0,y:0,r:0,radius:37,icon:ICONS.shield,label:'درع',color:0x287eaa },
      { key:'slam',x:0,y:0,r:0,radius:37,icon:ICONS.slam,label:'ضربة',color:0x7955a7 },
    ];

    this.container = scene.add.container(0,0).setScrollFactor(0).setDepth(1000)
      .setAlpha(st.touchAlpha).setVisible(this.enabled);

    for (const b of this.btns) {
      b.g = scene.add.graphics();
      this.container.add(b.g);
      b.iconImage = createSvgIcon(scene, 'touch-icon-' + b.key, b.icon, 34);
      this.container.add(b.iconImage);
      b.caption = scene.add.text(0,0,b.label,{
        fontFamily:'Cairo, Tahoma, sans-serif',fontSize:'11px',fontStyle:'bold',
        color:'#f5fbff',stroke:'#10243b',strokeThickness:3,resolution:2
      }).setOrigin(0.5);
      this.container.add(b.caption);
    }

    this.layout();


    scene.scale.on('resize',this.layout,this);
    scene.events.once('shutdown',() => {
      scene.scale.off('resize',this.layout,this);
      Object.keys(touch).forEach(k => ((touch as any)[k] = false));
    });
  }

  private layout = () => {
    const W = this.scene.scale.width || 960;
    const H = this.scene.scale.height || 540;
    const base = Math.min(W/960,H/540);
    this.scaleFactor = Phaser.Math.Clamp(base,0.78,1.18) * this.touchScale;
    const s = this.scaleFactor;
    const margin = Phaser.Math.Clamp(22*s,16,30);
    const left = margin + 53*s;
    const bottom = H - margin - 59*s;
    const right = W - margin - 61*s;
    const compact = H < 470*s;

    // Wider spacing keeps the hit zones from competing with neighboring buttons.
    const actionGapX = 142*s;
    const actionGapY = (compact ? 108 : 126)*s;
    const positions: Record<TouchKey,[number,number]> = {
      left: [left,bottom],
      right: [left+126*s,bottom],
      jump: [right,bottom],
      dash: [right-actionGapX,bottom-8*s],
      interact: [right-actionGapX,bottom-actionGapY],
      shield: [right-4*s,bottom-actionGapY],
      slam: [right-actionGapX,bottom-actionGapY*2]
    };

    for (const b of this.btns) {
      const [x,y] = positions[b.key];
      b.x = x;
      b.y = y;
      b.r = b.radius*s;
      this.draw(b,!!touch[b.key]);
      b.iconImage?.setPosition(x,y-5*s).setDisplaySize(Math.max(20,b.r*.72),Math.max(20,b.r*.72));
      b.caption?.setPosition(x,y+b.r*.55).setFontSize(Math.max(9,Math.round(10*s)));
    }
  };

  private draw(b:Btn,down:boolean) {
    const g = b.g!;
    g.clear();
    const r = b.r;
    // Soft shadow, separated outer ring, colored face and glossy top highlight.
    g.fillStyle(0x061426,.40).fillCircle(b.x+3,b.y+6,r+8);
    g.fillStyle(0x0a2038,.96).fillCircle(b.x,b.y,r+7);
    g.lineStyle(2,0xffffff,down?.85:.24).strokeCircle(b.x,b.y,r+5);
    g.fillStyle(down?0xffedbd:b.color,.98).fillCircle(b.x,b.y,r);
    g.fillStyle(0xffffff,down?.34:.20).fillEllipse(
      b.x-r*.10,b.y-r*.39,r*1.18,r*.40
    );
    g.lineStyle(down?4:2.5,down?0xffdf75:0xffffff,down?.98:.66)
      .strokeCircle(b.x,b.y,r-1);
    g.lineStyle(1.5,0x10243b,.55).strokeCircle(b.x,b.y,r+2);
    if (down) {
      g.fillStyle(0xffdf75,.20).fillCircle(b.x,b.y,r-7);
    }
  }

  update() {
    if (!this.enabled) return;
    const down: Partial<Record<TouchKey,boolean>> = {};

    for (const p of this.scene.input.manager.pointers) {
      if (!p.isDown) continue;
      for (const b of this.btns) {
        const dx = p.x-b.x;
        const dy = p.y-b.y;
        // Keep a generous touch target without making neighboring targets overlap.
        if (dx*dx+dy*dy <= (b.r*1.18)**2) down[b.key] = true;
      }
    }

    for (const b of this.btns) {
      const pressed = !!down[b.key];
      if (touch[b.key] !== pressed) {
        touch[b.key] = pressed;
        this.draw(b,pressed);
        if (b.iconImage) {
          b.iconImage.setScale(pressed?.88:1);
          if (pressed) this.scene.tweens.add({targets:b.iconImage,scale:1,duration:115,ease:'Back.Out'});
        }
      }
    }
  }
}

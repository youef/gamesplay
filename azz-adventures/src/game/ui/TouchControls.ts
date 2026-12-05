import Phaser from 'phaser';
import { touch } from '../systems/InputSystem';
import { SaveSystem } from '../systems/SaveSystem';

type TouchKey = keyof typeof touch;
interface Btn {
  key: TouchKey; x: number; y: number; r: number; radius: number;
  icon: string; label: string; color: number;
  g?: Phaser.GameObjects.Graphics; iconText?: Phaser.GameObjects.Text;
  caption?: Phaser.GameObjects.Text;
}
const ICON_FONT = '"Font Awesome 6 Free"';
const ICONS: Record<TouchKey, string> = {
  left: '\uf053', right: '\uf054', jump: '\uf062', dash: '\uf0e7',
  interact: '\uf25a', shield: '\uf3ed', slam: '\uf06d'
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
      { key:'left', x:0,y:0,r:0,radius:49,icon:ICONS.left,label:'يسار',color:0x287da8 },
      { key:'right',x:0,y:0,r:0,radius:49,icon:ICONS.right,label:'يمين',color:0x287da8 },
      { key:'jump',x:0,y:0,r:0,radius:57,icon:ICONS.jump,label:'قفز',color:0x159b78 },
      { key:'dash',x:0,y:0,r:0,radius:43,icon:ICONS.dash,label:'اندفاع',color:0xe17b32 },
      { key:'interact',x:0,y:0,r:0,radius:36,icon:ICONS.interact,label:'تفاعل',color:0xb78a35 },
      { key:'shield',x:0,y:0,r:0,radius:38,icon:ICONS.shield,label:'درع',color:0x287eaa },
      { key:'slam',x:0,y:0,r:0,radius:38,icon:ICONS.slam,label:'ضربة',color:0x7955a7 },
    ];
    this.container = scene.add.container(0,0).setScrollFactor(0).setDepth(1000)
      .setAlpha(st.touchAlpha).setVisible(this.enabled);
    for (const b of this.btns) {
      b.g = scene.add.graphics();
      this.container.add(b.g);
      b.iconText = scene.add.text(0,0,b.icon,{
        fontFamily:ICON_FONT,fontSize:'29px',fontStyle:'bold',color:'#fff',
        stroke:'#10243b',strokeThickness:2,resolution:3
      }).setOrigin(0.5);
      b.caption = scene.add.text(0,0,b.label,{
        fontFamily:'Cairo, Tahoma, sans-serif',fontSize:'11px',fontStyle:'bold',
        color:'#f5fbff',stroke:'#10243b',strokeThickness:3,resolution:2
      }).setOrigin(0.5);
      this.container.add([b.iconText,b.caption]);
    }
    this.layout();
    // Font Awesome is loaded from the external stylesheet in index.html.
    if (typeof document !== 'undefined') {
      void document.fonts.load('900 28px "Font Awesome 6 Free"').then(() => {
        this.btns.forEach(b => b.iconText?.setText(b.icon));
      }).catch(() => {});
    }
    scene.scale.on('resize',this.layout,this);
    scene.events.once('shutdown',()=>{
      scene.scale.off('resize',this.layout,this);
      Object.keys(touch).forEach(k=>((touch as any)[k]=false));
    });
  }

  private layout = () => {
    const W=this.scene.scale.width||960, H=this.scene.scale.height||540;
    const base=Math.min(W/960,H/540);
    this.scaleFactor=Phaser.Math.Clamp(base,0.78,1.18)*this.touchScale;
    const s=this.scaleFactor, margin=Phaser.Math.Clamp(20*s,14,28);
    const left=margin+52*s, bottom=H-margin-57*s, right=W-margin-57*s;
    const compact=H<470*s;
    const positions:Record<TouchKey,[number,number]>={
      left:[left,bottom],right:[left+108*s,bottom],jump:[right,bottom],
      dash:[right-112*s,H-margin-40*s],
      interact:[right-112*s,H-margin-(compact?111:132)*s],
      shield:[right,H-margin-(compact?112:134)*s],
      slam:[right-112*s,H-margin-(compact?182:210)*s]
    };
    for(const b of this.btns){
      const [x,y]=positions[b.key]; b.x=x;b.y=y;b.r=b.radius*s;
      this.draw(b,!!touch[b.key]);
      b.iconText?.setPosition(x,y-5*s).setFontSize(Math.max(20,Math.round(b.r*.72)));
      b.caption?.setPosition(x,y+b.r*.54).setFontSize(Math.max(9,Math.round(10*s)));
    }
  };

  private draw(b:Btn,down:boolean){
    const g=b.g!;g.clear();const r=b.r;
    g.fillStyle(0x061426,.42).fillCircle(b.x+3,b.y+6,r+6);
    g.fillStyle(0x0a2038,.94).fillCircle(b.x,b.y,r+5);
    g.fillStyle(down?0xfff4d2:b.color,.98).fillCircle(b.x,b.y,r);
    g.fillStyle(0xffffff,down?.32:.19).fillEllipse(b.x-r*.1,b.y-r*.38,r*1.22,r*.43);
    g.lineStyle(down?5:2.5,down?0xffdf75:0xffffff,down?.98:.68).strokeCircle(b.x,b.y,r-1);
    g.lineStyle(2,0x10243b,.65).strokeCircle(b.x,b.y,r+4);
    if(down) g.fillStyle(0xffdf75,.22).fillCircle(b.x,b.y,r-7);
  }

  update(){
    if(!this.enabled)return;
    const down:Partial<Record<TouchKey,boolean>>={};
    for(const p of this.scene.input.manager.pointers){
      if(!p.isDown)continue;
      for(const b of this.btns){
        const dx=p.x-b.x,dy=p.y-b.y;
        if(dx*dx+dy*dy<=(b.r*1.32)**2)down[b.key]=true;
      }
    }
    for(const b of this.btns){
      const pressed=!!down[b.key];
      if(touch[b.key]!==pressed){touch[b.key]=pressed;this.draw(b,pressed);}
    }
  }
}

import Phaser from 'phaser';
import { txt, button, panel, fade } from '../ui/Menus';
import { SaveSystem } from '../systems/SaveSystem';
import { LEVELS } from '../data/levels';
import { WORLDS } from '../data/worlds';
import { Azz } from '../entities/Azz';
import { Sfx } from '../systems/AudioSystem';

export class MenuScene extends Phaser.Scene {
  private clouds: Phaser.GameObjects.Image[] = [];
  constructor() { super('Menu'); }

  create(data: { levels?: boolean } = {}) {
    this.cameras.main.fadeIn(300, 4, 14, 28);
    this.drawBackdrop();
    Azz.anims(this);
    if (data.levels) this.levelSelect(); else this.mainMenu();
    this.events.on('update', (_t: number, dt: number) => {
      this.clouds.forEach((c, i) => { c.x += dt * (0.008 + i * 0.001); if (c.x > 1080) c.x = -140; });
    });
  }

  private drawBackdrop() {
    this.add.graphics().fillGradientStyle(0x102b49, 0x1b5272, 0x66aeb7, 0xc5e6cf, 1).fillRect(0, 0, 960, 540).setDepth(-20);
    this.add.circle(790, 92, 48, 0xffe5a0, 0.95).setDepth(-19);
    for (let i = 0; i < 4; i++) this.clouds.push(this.add.image(70 + i * 260, 78 + (i % 2) * 46, 'soft-cloud').setScale(0.75).setAlpha(0.65).setDepth(-18));
    this.add.tileSprite(0, 300, 960, 240, 'far-mountains').setOrigin(0).setDepth(-17);
    this.add.tileSprite(0, 390, 960, 150, 'hills').setOrigin(0).setDepth(-16);
    this.add.tileSprite(0, 470, 960, 70, 'ground').setOrigin(0).setDepth(-15);
    for (let i = 0; i < 11; i++) this.add.image(i * 96 + 28, 470, i % 3 === 0 ? 'tree' : 'bush').setOrigin(0.5,1).setScale(i % 3 === 0 ? 0.48 : 0.68).setDepth(-14);
  }

  private mainMenu() {
    const sv = SaveSystem.data;
    const upgrades = sv.upgrades || { speed: 0, jump: 0, dash: 0 };
    const rank = 1 + upgrades.speed + upgrades.jump + upgrades.dash;
    panel(this,480,278,850,458,0x102b49,0.91);
    txt(this,480,65,'AZZ  •  ADVENTURES',20,'#cceeff');
    txt(this,480,112,'مغامرات عز',48,'#ffe08a','#49351e');
    txt(this,480,157,'رحلتك تبدأ هنا… اكتشف عوالم جديدة واصنع بطولتك',17,'#eaf7ff');
    panel(this,480,205,720,48,0x071a2e,0.72);
    txt(this,265,205,'🪙  '+sv.coins,17,'#ffe08a');
    txt(this,475,205,'★  '+sv.stars,17,'#fff2a6');
    txt(this,690,205,'🏁  '+sv.unlocked+' / '+LEVELS.length,16,'#d9efff');
    panel(this,270,365,310,230,0x173d5c,0.92);
    const azz=this.add.sprite(270,410,'azz',0).setOrigin(0.5,1).setScale(1.45).setDepth(550);
    azz.play('azz-wave');
    const pet=this.add.image(365,414,'pet').setOrigin(0.5,1).setScale(0.9).setDepth(550);
    this.tweens.add({targets:[azz,pet],y:'-=8',duration:900,yoyo:true,repeat:-1,ease:'Sine.inOut'});
    txt(this,270,430,'المستوى '+rank,18,'#ffe08a');
    txt(this,270,458,'سرعة '+upgrades.speed+'  •  قفز '+upgrades.jump+'  •  اندفاع '+upgrades.dash,12,'#d9efff');
    txt(this,270,485,'المظهر: '+(sv.equippedSkin==='classic'?'البطل الأصلي':sv.equippedSkin),13,'#ffffff');
    panel(this,665,365,390,230,0x173d5c,0.92);
    const hasProgress=sv.lastLevel>0||sv.coins>0||sv.unlocked>1;
    button(this,665,294,320,48,hasProgress?'▶  متابعة المغامرة':'▶  ابدأ المغامرة',()=>{
      Sfx.unlock();fade(this,'Game',{level:Math.min(sv.lastLevel,LEVELS.length-1)});
    },0x218c72);
    button(this,665,350,320,42,'⚔  تطوير الشخصية',()=>{Sfx.click();fade(this,'Upgrades');},0x287fba);
    button(this,665,400,154,40,'🎨 متجر المظاهر',()=>{Sfx.unlock();fade(this,'Shop');},0x8b68c8);
    button(this,827,400,154,40,'🗺 خريطة العوالم',()=>{Sfx.unlock();this.scene.restart({levels:true});},0xe59b3b);
    button(this,665,448,320,34,'إعادة ضبط التقدم',()=>{
      if(confirm('هل تريد مسح جميع مراحل وإنجازات اللعبة؟')){SaveSystem.reset();SaveSystem.save();this.scene.restart();}
    },0x536b85);
    txt(this,480,518,'مغامرة تبدأ بخطوة  •  AZZ ADVENTURES',13,'#eaf5ff');
  }

  private levelSelect() {
    const sv = SaveSystem.data;
    panel(this, 480, 270, 760, 420, 0x102b49, 0.92);
    txt(this, 480, 95, 'خريطة المغامرة', 42, '#ffe08a');
    txt(this, 480, 150, WORLDS[0].name, 25, '#ffffff');
    txt(this, 480, 188, 'اختر المرحلة لبدء المغامرة', 17, '#cceeff');
    const positions = [{x:245,y:300},{x:480,y:365},{x:715,y:300}];
    const line = this.add.graphics().setDepth(410);
    line.lineStyle(8,0xb9dcae,0.8).beginPath().moveTo(positions[0].x,positions[0].y).lineTo(positions[1].x,positions[1].y).lineTo(positions[2].x,positions[2].y).strokePath();
    LEVELS.forEach((l,i) => {
      const p=positions[i] || {x:245+(i%3)*235,y:285+Math.floor(i/3)*90};
      const open=i<sv.unlocked, color=open?0x218c72:0x536b85;
      this.add.circle(p.x,p.y,43,0x061426,0.28).setDepth(420);
      const node=this.add.circle(p.x,p.y,35,color,1).setStrokeStyle(4,open?0xffe09a:0xc1cfdb,1).setDepth(430);
      node.setInteractive({useHandCursor:open});
      txt(this,p.x,p.y-5,open?String(i+1).padStart(2,'0'):'×',25,'#ffffff').setDepth(520);
      txt(this,p.x,p.y+57,l.name,17,'#ffffff').setDepth(520);
      const best=sv.best[l.id];
      txt(this,p.x,p.y+81,open?'★'.repeat(best?.stars||0)+'☆'.repeat(3-(best?.stars||0)):'مغلقة',15,'#ffe08a').setDepth(520);
      if(open) node.on('pointerup',()=>{Sfx.click();fade(this,'Game',{level:i});});
      if(open) node.on('pointerover',()=>node.setScale(1.08));
      if(open) node.on('pointerout',()=>node.setScale(1));
    });
    txt(this,480,465,'العملات  '+sv.coins+'      ★  '+sv.stars,19,'#ffe08a');
    button(this,480,505,170,42,'رجوع',()=>this.scene.restart(),0x536b85);
  }
}

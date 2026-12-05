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
    panel(this, 480, 275, 690, 400, 0x102b49, 0.9);
    txt(this, 480, 105, 'AZZ ADVENTURES', 25, '#cceeff');
    txt(this, 480, 158, 'مغامرات عز', 54, '#ffe08a', '#49351e');
    txt(this, 480, 208, 'عالم من القفز والاكتشاف والتحديات', 20, '#eaf7ff');
    const azz = this.add.sprite(190, 454, 'azz', 0).setOrigin(0.5,1).setScale(1.9).setDepth(550);
    azz.play('azz-wave');
    const pet = this.add.image(292, 458, 'pet').setOrigin(0.5,1).setScale(1.3).setDepth(550);
    this.tweens.add({ targets: [azz,pet], y: 447, duration: 850, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
    const hasProgress = sv.lastLevel > 0 || sv.coins > 0;
    if (hasProgress) {
      button(this, 480, 286, 420, 56, 'متابعة المغامرة', () => { Sfx.unlock(); fade(this,'Game',{level:Math.min(sv.lastLevel,LEVELS.length-1)}); }, 0x218c72);
      button(this, 480, 354, 420, 52, 'بدء مغامرة جديدة', () => { Sfx.unlock(); fade(this,'Game',{level:0}); }, 0x287fba);
    } else {
      button(this, 480, 320, 420, 60, 'ابدأ المغامرة', () => { Sfx.unlock(); fade(this,'Game',{level:0}); }, 0x218c72);
    }
    button(this, 250, 424, 190, 48, 'متجر المظاهر', () => { Sfx.unlock(); fade(this, 'Shop'); }, 0x8b68c8);
    button(this, 455, 424, 190, 48, 'خريطة العوالم', () => { Sfx.unlock(); this.scene.restart({levels:true}); }, 0xe59b3b);
    button(this, 660, 424, 190, 48, 'إعادة التقدم', () => {
      if (confirm('هل تريد مسح جميع مراحل وإنجازات اللعبة؟')) { SaveSystem.reset(); SaveSystem.save(); this.scene.restart(); }
    }, 0x536b85);
    txt(this, 480, 480, 'العملات  ' + sv.coins + '     ★  ' + sv.stars + '     المراحل  ' + sv.unlocked + ' / ' + LEVELS.length, 18, '#fff0b4');
    txt(this, 480, 520, 'AZZ ADVENTURES  •  مغامرة تبدأ بخطوة', 13, '#eaf5ff');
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

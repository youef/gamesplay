import Phaser from 'phaser';
import { txt, button, panel, fade } from '../ui/Menus';
import { SaveSystem } from '../systems/SaveSystem';
import { Azz } from '../entities/Azz';
import { Sfx } from '../systems/AudioSystem';

const upgrades = [
  { id: 'speed' as const, name: 'سرعة الحركة', icon: '⚡', desc: 'زيادة سرعة الجري والتحكم', values: [100, 180, 280], benefit: ['+24 سرعة', '+48 سرعة', '+72 سرعة'] },
  { id: 'jump' as const, name: 'قفزة أقوى', icon: '🚀', desc: 'ارتفاع أكبر في القفزات', values: [120, 210, 320], benefit: ['+35 قوة', '+70 قوة', '+105 قوة'] },
  { id: 'dash' as const, name: 'اندفاع أسرع', icon: '🔥', desc: 'تقليل وقت انتظار الاندفاع', values: [140, 240, 360], benefit: ['انتظار أقل', 'انتظار أقل', 'أسرع مستوى'] },
];

export class UpgradeScene extends Phaser.Scene {
  constructor() { super('Upgrades'); }
  create() {
    this.cameras.main.fadeIn(220, 5, 17, 34);
    this.add.graphics().fillGradientStyle(0x102b49, 0x17476a, 0x276b78, 0xc5e6cf, 1).fillRect(0,0,960,540).setDepth(-10);
    this.add.circle(820,80,56,0xffe5a0,0.75).setDepth(-9);
    panel(this,480,278,850,458,0x102b49,0.94);
    txt(this,480,68,'تطوير عز',39,'#ffe08a');
    txt(this,480,108,'طوّر مهاراتك بالعملات واجعل كل مغامرة أسهل',17,'#d9efff');
    txt(this,480,145,'🪙  '+SaveSystem.data.coins+' عملة متاحة',20,'#ffe08a');
    const hero=this.add.sprite(480,230,'azz',0).setScale(1.05).setDepth(520);
    hero.play('azz-idle');
    this.tweens.add({targets:hero,y:220,duration:950,yoyo:true,repeat:-1,ease:'Sine.inOut'});
    const positions=[210,480,750];
    upgrades.forEach((item,index)=>{
      const x=positions[index], level=SaveSystem.data.upgrades[item.id]||0, max=level>=3;
      panel(this,x,365,238,220,0x173d5c,0.98);
      txt(this,x,285,item.icon+'  '+item.name,19,'#ffffff');
      txt(this,x,315,item.desc,12,'#cce5f4');
      for(let n=0;n<3;n++){
        this.add.rectangle(x-54+n*54,350,43,8, n<level?0xffd45c:0x536b85,1).setDepth(520);
      }
      txt(this,x,383,'المستوى '+level+' / 3',16,level===3?'#ffe08a':'#ffffff');
      txt(this,x,410,level===3?'اكتمل التطوير':item.benefit[level],14,'#9de8c0');
      const price=item.values[level]||0, enough=SaveSystem.data.coins>=price;
      button(this,x,455,184,38,max?'مكتمل':('تطوير · '+price+' 🪙'),()=>{
        if(max)return;
        if(SaveSystem.data.coins<price){Sfx.click();return;}
        SaveSystem.data.coins-=price;
        SaveSystem.data.upgrades[item.id]=level+1;
        SaveSystem.save();Sfx.unlock();this.scene.restart();
      },max?0x536b85:enough?0x218c72:0x536b85);
    });
    txt(this,480,493,'التطوير محفوظ تلقائياً ويُطبّق داخل المراحل القادمة',13,'#cceeff');
    button(this,480,520,170,36,'رجوع للقائمة',()=>fade(this,'Menu'),0x536b85);
  }
}

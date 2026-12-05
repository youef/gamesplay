import Phaser from 'phaser';

const ICON_FONT = '"Font Awesome 6 Free"';
export class HUD {
  private coins: Phaser.GameObjects.Text;
  private stars: Phaser.GameObjects.Text;
  private hearts: Phaser.GameObjects.Text[] = [];
  private panel: Phaser.GameObjects.Graphics;
  private pause: Phaser.GameObjects.Container;
  private coinIcon: Phaser.GameObjects.Text;
  private starIcon: Phaser.GameObjects.Text;
  private level: Phaser.GameObjects.Text;
  private W=960; private H=540; private s=1;

  constructor(private scene: Phaser.Scene, levelLabel: string, onPause: () => void) {
    this.panel=scene.add.graphics().setScrollFactor(0).setDepth(900);
    this.hearts=Array.from({length:3},()=>scene.add.text(0,0,'\uf004',{
      fontFamily:ICON_FONT,fontSize:'20px',fontStyle:'bold',color:'#ff647c',
      stroke:'#571e3a',strokeThickness:2,resolution:3
    }).setOrigin(.5).setScrollFactor(0).setDepth(902));
    this.coinIcon=scene.add.text(0,0,'\uf51e',{
      fontFamily:ICON_FONT,fontSize:'25px',fontStyle:'bold',color:'#ffd45b',
      stroke:'#594018',strokeThickness:2,resolution:3
    }).setOrigin(.5).setScrollFactor(0).setDepth(902);
    this.coins=scene.add.text(0,0,'0',{fontFamily:'Cairo,Tahoma,sans-serif',fontSize:'19px',fontStyle:'bold',color:'#ffe08a',stroke:'#10243b',strokeThickness:3}).setOrigin(.5).setScrollFactor(0).setDepth(902);
    this.starIcon=scene.add.text(0,0,'\uf005',{fontFamily:ICON_FONT,fontSize:'22px',fontStyle:'bold',color:'#fff08a',stroke:'#594018',strokeThickness:2}).setOrigin(.5).setScrollFactor(0).setDepth(902);
    this.stars=scene.add.text(0,0,'0',{fontFamily:'Cairo,Tahoma,sans-serif',fontSize:'18px',fontStyle:'bold',color:'#fff2a6',stroke:'#10243b',strokeThickness:3}).setOrigin(.5).setScrollFactor(0).setDepth(902);
    this.level=scene.add.text(0,0,levelLabel,{fontFamily:'Cairo,Tahoma,sans-serif',fontSize:'15px',fontStyle:'bold',color:'#e7f6ff',stroke:'#10243b',strokeThickness:3}).setOrigin(.5).setScrollFactor(0).setDepth(902);
    this.pause=scene.add.container(0,0).setScrollFactor(0).setDepth(905).setSize(48,44).setInteractive({useHandCursor:true});
    const pg=scene.add.graphics();
    pg.fillStyle(0x07182a,.76).fillRoundedRect(-24,-22,48,44,14);
    pg.fillStyle(0x52718f,.98).fillRoundedRect(-21,-20,42,38,12);
    pg.lineStyle(2,0xffffff,.42).strokeRoundedRect(-21,-20,42,38,12);
    const pi=scene.add.text(0,0,'\uf04c',{fontFamily:ICON_FONT,fontSize:'19px',fontStyle:'bold',color:'#fff'}).setOrigin(.5);
    this.pause.add([pg,pi]);
    this.pause.on('pointerdown',onPause);
    this.pause.on('pointerover',()=>this.pause.setScale(1.08));
    this.pause.on('pointerout',()=>this.pause.setScale(1));
    scene.scale.on('resize',this.layout,this);
    scene.events.once('shutdown',()=>scene.scale.off('resize',this.layout,this));
    if(typeof document!=='undefined'){
      void document.fonts.load('900 24px "Font Awesome 6 Free"').then(()=>{
        [this.coinIcon,this.starIcon,this.pause.getAt(1) as Phaser.GameObjects.Text,...this.hearts].forEach(t=>t.setText(t.text));
      }).catch(()=>{});
    }
    this.layout();
  }

  private layout=()=>{
    this.W=this.scene.scale.width||960;this.H=this.scene.scale.height||540;
    this.s=Phaser.Math.Clamp(Math.min(this.W/960,this.H/540),.78,1.2);
    const s=this.s, x=18*s, y=17*s, h=52*s;
    const panelW=Math.min(470*s,this.W-86*s);
    this.panel.clear();
    this.panel.fillStyle(0x061426,.35).fillRoundedRect(x+3*s,y+5*s,panelW,h,16*s);
    this.panel.fillStyle(0x102b49,.88).fillRoundedRect(x,y,panelW,h,16*s);
    this.panel.lineStyle(1.5*s,0xffffff,.28).strokeRoundedRect(x+1,y+1,panelW-2*s,h-2*s,15*s);
    this.hearts.forEach((heart,i)=>heart.setPosition(x+(20+i*24)*s,y+h/2).setFontSize(19*s));
    this.coinIcon.setPosition(x+112*s,y+h/2).setFontSize(24*s);
    this.coins.setPosition(x+151*s,y+h/2).setFontSize(18*s);
    this.starIcon.setPosition(x+207*s,y+h/2).setFontSize(21*s);
    this.stars.setPosition(x+240*s,y+h/2).setFontSize(17*s);
    this.level.setPosition(x+panelW-54*s,y+h/2).setFontSize(14*s);
    this.pause.setPosition(this.W-39*s,y+h/2);
    const compact=this.W<760*s;
    this.level.setVisible(!compact);
    this.panel.setAlpha(1);
  };

  set(coins:number,stars:number,hp:number){
    const previous=Number(this.coins.text);
    this.coins.setText(String(coins));this.stars.setText(String(stars));
    if(coins>previous){
      this.coins.setScale(1.2);
      this.scene.tweens.add({targets:this.coins,scale:1,duration:230,ease:'Back.Out'});
    }
    this.hearts.forEach((heart,i)=>{
      heart.setAlpha(i<hp?1:.2);
      heart.setColor(i<hp?'#ff647c':'#91a1b3');
    });
  }
}

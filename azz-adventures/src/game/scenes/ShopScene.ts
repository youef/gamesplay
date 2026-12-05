import Phaser from 'phaser';
import { txt, button, panel, fade } from '../ui/Menus';
import { SaveSystem } from '../systems/SaveSystem';
import { SKINS, SkinDef } from '../data/cosmetics';
import { Sfx } from '../systems/AudioSystem';
import { Azz } from '../entities/Azz';

export class ShopScene extends Phaser.Scene {
  constructor() { super('Shop'); }

  create() {
    Azz.anims(this);
    this.cameras.main.fadeIn(220, 4, 14, 28);
    this.add.graphics().fillGradientStyle(0x102b49, 0x1b5272, 0x477f91, 0xc5e6cf, 1).fillRect(0, 0, 960, 540).setDepth(-20);
    this.add.circle(820, 72, 54, 0xffe5a0, 0.78).setDepth(-19);
    panel(this, 480, 278, 850, 460, 0x102b49, 0.94);
    txt(this, 480, 78, 'متجر مظاهر عز', 40, '#ffe08a');
    txt(this, 480, 121, 'اجمع العملات، افتح المظاهر، واختر هويتك في المغامرة', 17, '#d8efff');
    this.add.circle(810, 121, 17, 0xffd54a, 1).setDepth(510);
    txt(this, 810, 121, 'C', 16, '#70420b', '#ffe9a6');
    txt(this, 866, 121, String(SaveSystem.data.coins), 20, '#ffe08a');
    const positions = [{x:245,y:235},{x:480,y:235},{x:715,y:235},{x:365,y:380},{x:595,y:380}];
    SKINS.forEach((skin, i) => this.drawSkinCard(skin, positions[i].x, positions[i].y));
    button(this, 480, 500, 210, 42, 'العودة للقائمة', () => fade(this, 'Menu'), 0x536b85);
  }

  private drawSkinCard(skin: SkinDef, x: number, y: number) {
    const owned = SaveSystem.data.ownedSkins.includes(skin.id);
    const equipped = SaveSystem.data.equippedSkin === skin.id;
    const card = this.add.graphics().setDepth(410);
    card.fillStyle(0x061426, 0.3).fillRoundedRect(x - 108, y - 59, 216, 122, 15);
    card.fillStyle(equipped ? 0x285c58 : 0x173d5c, 0.96).fillRoundedRect(x - 111, y - 63, 216, 122, 15);
    card.lineStyle(2, equipped ? 0xffdf87 : 0xffffff, equipped ? 0.9 : 0.22).strokeRoundedRect(x - 110, y - 62, 214, 120, 14);
    const hero = this.add.sprite(x - 70, y - 6, 'azz', 0).setScale(0.62).setTint(skin.tint).setDepth(430);
    this.add.image(x - 70, y + 1, 'azz-scarf').setScale(0.58).setTint(skin.scarf).setDepth(431);
    this.add.image(x - 60, y - 17, 'azz-emblem').setScale(0.42).setTint(skin.emblem).setDepth(432);
    hero.play('azz-idle');
    txt(this, x + 25, y - 37, skin.name, 18, '#ffffff').setDepth(520);
    txt(this, x + 25, y - 12, skin.desc, 11, '#cce5f4').setDepth(520);
    const status = equipped ? 'مجهز الآن' : owned ? 'مفتوح' : 'السعر: ' + skin.price + ' عملة';
    txt(this, x + 25, y + 13, status, 13, equipped ? '#ffe08a' : '#d9eaff').setDepth(520);
    if (equipped) {
      txt(this, x + 25, y + 40, '✓ المظهر الحالي', 14, '#ffe08a').setDepth(520);
    } else if (owned) {
      button(this, x + 25, y + 40, 126, 28, 'تجهيز المظهر', () => {
        SaveSystem.data.equippedSkin = skin.id; SaveSystem.save(); Sfx.unlock(); this.scene.restart();
      }, 0x218c72);
    } else {
      const canBuy = SaveSystem.data.coins >= skin.price;
      button(this, x + 25, y + 40, 126, 28, canBuy ? 'شراء المظهر' : 'عملات غير كافية', () => {
        if (SaveSystem.data.coins < skin.price) { Sfx.click(); return; }
        SaveSystem.data.coins -= skin.price;
        SaveSystem.data.ownedSkins.push(skin.id);
        SaveSystem.data.equippedSkin = skin.id;
        SaveSystem.save(); Sfx.unlock(); this.scene.restart();
      }, canBuy ? 0x9b6bc8 : 0x536b85);
    }
  }
}

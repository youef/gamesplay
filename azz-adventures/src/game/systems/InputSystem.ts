import Phaser from 'phaser';
export const touch = { left: false, right: false, jump: false, dash: false, interact: false, shield: false, slam: false };
export interface Cmd { dir: number; jumpHeld: boolean; jumpPressed: boolean; dashPressed: boolean; interactPressed: boolean; shieldPressed: boolean; slamPressed: boolean; }
export class InputSystem {
  private k: Record<string, Phaser.Input.Keyboard.Key> = {};
  private prev = { jump: false, dash: false, interact: false, shield: false, slam: false };
  constructor(private scene: Phaser.Scene) {
    const kb = scene.input.keyboard!;
    const add = (n: string, c: number) => (this.k[n] = kb.addKey(c, true));
    const K = Phaser.Input.Keyboard.KeyCodes;
    add('L', K.LEFT); add('R', K.RIGHT); add('A', K.A); add('D', K.D); add('U', K.UP); add('W', K.W); add('SP', K.SPACE);
    add('X', K.X); add('SH', K.SHIFT); add('E', K.E); add('Z', K.Z); add('C', K.C); add('V', K.V);
  }
  read(): Cmd {
    const k = this.k; let dir = 0;
    if (k.L.isDown || k.A.isDown || touch.left) dir -= 1;
    if (k.R.isDown || k.D.isDown || touch.right) dir += 1;
    let jump = k.U.isDown || k.W.isDown || k.SP.isDown || touch.jump;
    let dash = k.X.isDown || k.SH.isDown || touch.dash;
    let inter = k.E.isDown || k.Z.isDown || touch.interact; let shield = k.C.isDown || touch.shield; let slam = k.V.isDown || touch.slam;
    const pad = this.scene.input.gamepad?.getPad(0);
    if (pad) {
      const ax = pad.leftStick.x; if (Math.abs(ax) > 0.3) dir = ax > 0 ? 1 : -1; else if (pad.left) dir = -1; else if (pad.right) dir = 1;
      jump = jump || pad.A; dash = dash || pad.X || pad.B; inter = inter || pad.Y; shield = shield || pad.leftShoulder; slam = slam || pad.rightShoulder;
    }
    const c = { dir, jumpHeld: jump, jumpPressed: jump && !this.prev.jump, dashPressed: dash && !this.prev.dash, interactPressed: inter && !this.prev.interact, shieldPressed: shield && !this.prev.shield, slamPressed: slam && !this.prev.slam };
    this.prev = { jump, dash, interact: inter, shield, slam };
    return c;
  }
}

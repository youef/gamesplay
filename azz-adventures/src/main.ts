import Phaser from 'phaser';
import './styles/main.css';
import { BootScene } from './game/scenes/BootScene';
import { PreloadScene } from './game/scenes/PreloadScene';
import { MenuScene } from './game/scenes/MenuScene';
import { GameScene } from './game/scenes/GameScene';
import { UIScene } from './game/scenes/UIScene';
import { PauseScene } from './game/scenes/PauseScene';
import { VictoryScene } from './game/scenes/VictoryScene';
import { SaveSystem } from './game/systems/SaveSystem';

const game = new Phaser.Game({
  type: Phaser.AUTO, parent: 'game', width: 960, height: 540, backgroundColor: '#1b2a41', pixelArt: true, roundPixels: true,
  scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
  physics: { default: 'arcade', arcade: { gravity: { x: 0, y: 1100 }, debug: false } },
  input: { activePointers: 5, gamepad: true },
  scene: [BootScene, PreloadScene, MenuScene, GameScene, UIScene, PauseScene, VictoryScene],
});
// save when the page goes to the background / closes
const flush = () => SaveSystem.save();
document.addEventListener('visibilitychange', () => { if (document.hidden) flush(); });
window.addEventListener('pagehide', flush);
document.addEventListener('gesturestart', e => e.preventDefault());
document.addEventListener('dblclick', e => e.preventDefault());
if ('serviceWorker' in navigator && location.protocol.startsWith('http') && !location.hostname.startsWith('localhost')) navigator.serviceWorker.register('./sw.js').catch(() => {});
(window as any).__game = game;

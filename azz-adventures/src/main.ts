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
import { ShopScene } from './game/scenes/ShopScene';
import { ThreeWorld } from './game/three/ThreeWorld';
import { UpgradeScene } from './game/scenes/UpgradeScene';

const game = new Phaser.Game({
  // Canvas renderer avoids WebGL-specific text texture issues on some mobile browsers.
  type: Phaser.CANVAS, parent: 'game', width: 960, height: 540, backgroundColor: '#102b49',
  pixelArt: true, roundPixels: true,
  // FIT keeps the complete 16:9 interface visible instead of cropping it on phones.
  scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
  physics: { default: 'arcade', arcade: { gravity: { x: 0, y: 1100 }, debug: false } },
  input: { activePointers: 5, gamepad: true },
  scene: [BootScene, PreloadScene, MenuScene, ShopScene, UpgradeScene, GameScene, UIScene, PauseScene, VictoryScene],
});
void ThreeWorld.attach(game);
const isStandalone = () =>
  window.matchMedia('(display-mode: standalone)').matches ||
  window.matchMedia('(display-mode: fullscreen)').matches ||
  (navigator as any).standalone === true;
const enterImmersiveMode = async () => {
  try { if (!isStandalone() && !document.fullscreenElement && document.documentElement.requestFullscreen) await document.documentElement.requestFullscreen(); } catch {}
  try { const orientation = (screen as any).orientation; if (orientation?.lock) await orientation.lock('landscape'); } catch {}
};
const preventBrowserGestures = (event: Event) => event.preventDefault();
document.addEventListener('contextmenu', preventBrowserGestures);
document.addEventListener('copy', preventBrowserGestures);
document.addEventListener('cut', preventBrowserGestures);
document.addEventListener('paste', preventBrowserGestures);
document.addEventListener('selectstart', preventBrowserGestures);
document.addEventListener('dragstart', preventBrowserGestures);
document.addEventListener('gesturestart', preventBrowserGestures as EventListener, { passive: false });
document.addEventListener('gesturechange', preventBrowserGestures as EventListener, { passive: false });
document.addEventListener('gestureend', preventBrowserGestures as EventListener, { passive: false });
document.addEventListener('touchmove', event => { if (event.touches.length > 1) event.preventDefault(); }, { passive: false });
document.addEventListener('wheel', event => { if (event.ctrlKey || event.metaKey) event.preventDefault(); }, { passive: false });
document.addEventListener('keydown', event => {
  const key = event.key.toLowerCase();
  if ((event.ctrlKey || event.metaKey) && ['a','c','v','x','+','-','=','0'].includes(key)) event.preventDefault();
});
window.addEventListener('pointerdown', () => { void enterImmersiveMode(); }, { once: true, passive: true });
const refreshGameViewport = () => { requestAnimationFrame(() => game.scale.refresh()); };
window.addEventListener('resize', refreshGameViewport, { passive: true });
window.addEventListener('orientationchange', refreshGameViewport, { passive: true });
window.visualViewport?.addEventListener('resize', refreshGameViewport, { passive: true });
const flush = () => SaveSystem.save();
document.addEventListener('visibilitychange', () => { if (document.hidden) flush(); });
window.addEventListener('pagehide', flush);
document.addEventListener('dblclick', e => e.preventDefault());
if ('serviceWorker' in navigator && location.protocol.startsWith('http') && !location.hostname.startsWith('localhost')) navigator.serviceWorker.register('./sw.js').catch(() => {});
(window as any).__game = game;

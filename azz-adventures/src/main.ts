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
  scale: { mode: Phaser.Scale.ENVELOP, autoCenter: Phaser.Scale.CENTER_BOTH },
  physics: { default: 'arcade', arcade: { gravity: { x: 0, y: 1100 }, debug: false } },
  input: { activePointers: 5, gamepad: true },
  scene: [BootScene, PreloadScene, MenuScene, GameScene, UIScene, PauseScene, VictoryScene],
});
// Immersive mobile/PWA behavior. iOS standalone mode already hides Safari chrome;
// Fullscreen and orientation APIs are best-effort on browsers that support them.
const isStandalone = () =>
  window.matchMedia('(display-mode: standalone)').matches ||
  window.matchMedia('(display-mode: fullscreen)').matches ||
  (navigator as any).standalone === true;

const enterImmersiveMode = async () => {
  try {
    if (!isStandalone() && !document.fullscreenElement && document.documentElement.requestFullscreen) {
      await document.documentElement.requestFullscreen();
    }
  } catch { /* iOS Safari may not expose the Fullscreen API for web pages. */ }
  try {
    const orientation = (screen as any).orientation;
    if (orientation?.lock) await orientation.lock('landscape');
  } catch { /* iOS controls orientation from device settings / app behavior. */ }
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
document.addEventListener('touchmove', event => {
  if (event.touches.length > 1) event.preventDefault();
}, { passive: false });
document.addEventListener('wheel', event => {
  if (event.ctrlKey || event.metaKey) event.preventDefault();
}, { passive: false });
document.addEventListener('keydown', event => {
  const key = event.key.toLowerCase();
  if ((event.ctrlKey || event.metaKey) && ['a','c','v','x','+','-','=','0'].includes(key)) event.preventDefault();
});
window.addEventListener('pointerdown', () => { void enterImmersiveMode(); }, { once: true, passive: true });

// Recalculate Phaser's FIT canvas after iOS Safari changes the visible viewport
// (orientation changes, standalone launch, and browser chrome transitions).
const refreshGameViewport = () => {
  requestAnimationFrame(() => game.scale.refresh());
};
window.addEventListener('resize', refreshGameViewport, { passive: true });
window.addEventListener('orientationchange', refreshGameViewport, { passive: true });
window.visualViewport?.addEventListener('resize', refreshGameViewport, { passive: true });


// save when the page goes to the background / closes
const flush = () => SaveSystem.save();
document.addEventListener('visibilitychange', () => { if (document.hidden) flush(); });
window.addEventListener('pagehide', flush);
document.addEventListener('gesturestart', e => e.preventDefault());
document.addEventListener('dblclick', e => e.preventDefault());
if ('serviceWorker' in navigator && location.protocol.startsWith('http') && !location.hostname.startsWith('localhost')) navigator.serviceWorker.register('./sw.js').catch(() => {});
(window as any).__game = game;

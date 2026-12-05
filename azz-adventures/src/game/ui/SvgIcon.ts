import Phaser from 'phaser';

/** Creates an icon from embedded SVG markup. No icon font, CDN, or network request is used. */
export function createSvgIcon(scene: Phaser.Scene, key: string, paths: string, size: number): Phaser.GameObjects.Image {
  const svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">' +
    '<g fill="none" stroke="#ffffff" stroke-width="5" stroke-linecap="round" stroke-linejoin="round">' + paths + '</g></svg>';
  const encoded = btoa(unescape(encodeURIComponent(svg)));
  const image = scene.add.image(0, 0, '__WHITE').setDisplaySize(size, size).setAlpha(0);
  const show = () => {
    if (image.active && scene.textures.exists(key)) image.setTexture(key).setDisplaySize(size, size).setAlpha(1);
  };
  if (scene.textures.exists(key)) show();
  else {
    const onAdded = (addedKey: string) => {
      if (addedKey !== key) { scene.textures.once('addtexture', onAdded); return; }
      show();
    };
    scene.textures.once('addtexture', onAdded);
    scene.textures.addBase64(key, 'data:image/svg+xml;base64,' + encoded);
  }
  scene.events.once('shutdown', () => image.destroy());
  return image;
}

export const SVG_ICONS = {
  left: '<path d="M38 12 18 32l20 20"/>',
  right: '<path d="m26 12 20 20-20 20"/>',
  jump: '<path d="M32 52V12M15 29l17-17 17 17"/>',
  dash: '<path d="m36 5-22 31h17l-3 23 22-34H33z"/>',
  interact: '<path d="M22 31V14a5 5 0 0 1 10 0v14-7a5 5 0 0 1 10 0v8-5a5 5 0 0 1 10 0v17c0 11-7 18-18 18h-3c-7 0-11-4-15-10l-7-10a5 5 0 0 1 8-6l5 6"/>',
  shield: '<path d="M32 6 51 14v15c0 13-8 22-19 29C21 51 13 42 13 29V14z"/><path d="m23 32 6 6 13-14"/>',
  slam: '<path d="M35 5 14 35h15l-3 24 24-34H34z"/>',
  heart: '<path d="M32 54 10 32C-2 17 17 3 32 18 47 3 66 17 54 32z" fill="#ff647c" stroke="#ff647c"/>',
  coin: '<circle cx="32" cy="32" r="23" fill="#ffd45b" stroke="#ffd45b"/><path d="M38 20c-3-4-14-4-14 3 0 8 16 4 16 13 0 8-13 11-20 5M32 14v36" stroke="#80551a"/>',
  star: '<path d="m32 5 8 18 19 2-14 13 4 20-17-10-17 10 4-20L5 25l19-2z" fill="#fff08a" stroke="#fff08a"/>',
  pause: '<path d="M22 16v32M42 16v32" stroke-width="8"/>'
} as const;

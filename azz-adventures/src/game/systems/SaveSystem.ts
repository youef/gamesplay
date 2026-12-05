export interface Settings { music: number; sfx: number; touch: 'auto' | 'on' | 'off'; touchScale: number; touchAlpha: number; }
export interface CharacterUpgrades { speed: number; jump: number; dash: number; }\nexport interface SaveData { v: 3; upgrades: CharacterUpgrades; ownedSkins: string[]; equippedSkin: string; coins: number; stars: number; unlocked: number; best: Record<string, { stars: number; coins: number }>; settings: Settings; lastLevel: number; }
const KEY = 'azz-adventures-save-v1';
const def = (): SaveData => ({ v: 3, upgrades: { speed: 0, jump: 0, dash: 0 }, ownedSkins: ['classic'], equippedSkin: 'classic', coins: 0, stars: 0, unlocked: 1, best: {}, lastLevel: 0,
  settings: { music: 0.6, sfx: 0.8, touch: 'auto', touchScale: 1, touchAlpha: 0.55 } });
const num = (x: unknown, a: number, lo = 0, hi = 1e9) => (typeof x === 'number' && isFinite(x) ? Math.min(hi, Math.max(lo, x)) : a);
export const SaveSystem = {
  data: def(),
  load() {
    try {
      const raw = localStorage.getItem(KEY); if (!raw) return;
      const j = JSON.parse(raw); const d = def();
      d.ownedSkins = Array.isArray(j.ownedSkins) ? Array.from(new Set(['classic', ...j.ownedSkins.filter((x: unknown) => typeof x === 'string')])) : ['classic'];
      d.equippedSkin = typeof j.equippedSkin === 'string' && d.ownedSkins.includes(j.equippedSkin) ? j.equippedSkin : 'classic';
      d.upgrades = { speed: num(j.upgrades?.speed, 0, 0, 3), jump: num(j.upgrades?.jump, 0, 0, 3), dash: num(j.upgrades?.dash, 0, 0, 3) };\n      d.coins = num(j.coins, 0); d.stars = num(j.stars, 0); d.unlocked = num(j.unlocked, 1, 1, 999); d.lastLevel = num(j.lastLevel, 0);
      if (j.best && typeof j.best === 'object') for (const k of Object.keys(j.best)) d.best[k] = { stars: num(j.best[k]?.stars, 0, 0, 3), coins: num(j.best[k]?.coins, 0) };
      const s = j.settings || {};
      d.settings = { music: num(s.music, 0.6, 0, 1), sfx: num(s.sfx, 0.8, 0, 1), touch: ['auto', 'on', 'off'].includes(s.touch) ? s.touch : 'auto', touchScale: num(s.touchScale, 1, 0.6, 1.6), touchAlpha: num(s.touchAlpha, 0.55, 0.2, 1) };
      this.data = d;
    } catch (e) { console.warn('save load failed', e); this.data = def(); }
  },
  save() { try { localStorage.setItem(KEY, JSON.stringify(this.data)); } catch (e) { console.warn('save failed', e); } },
  reset() { this.data = def(); try { localStorage.removeItem(KEY); } catch { /* ignore */ } },
};

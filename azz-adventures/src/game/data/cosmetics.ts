export interface SkinDef { id: string; name: string; desc: string; price: number; tint: number; scarf: number; emblem: number; accent: string; }
export const SKINS: SkinDef[] = [
  { id: 'classic', name: 'البطل الأصلي', desc: 'هوية عز الأساسية والوشاح الأحمر', price: 0, tint: 0xffffff, scarf: 0xffffff, emblem: 0xffffff, accent: '#e64b4b' },
  { id: 'desert', name: 'حارس الصحراء', desc: 'ألوان رملية ولمسة ذهبية', price: 80, tint: 0xffd7a0, scarf: 0xd69b45, emblem: 0xffdf79, accent: '#d69b45' },
  { id: 'forest', name: 'حامي الغابة', desc: 'درجات خضراء للمغامر الهادئ', price: 140, tint: 0xb8efc4, scarf: 0x4da875, emblem: 0xc6f28b, accent: '#4da875' },
  { id: 'royal', name: 'الفارس الملكي', desc: 'هيبة بنفسجية وتفاصيل ملكية', price: 220, tint: 0xd8c5ff, scarf: 0x8156c9, emblem: 0xffdc72, accent: '#9870dc' },
  { id: 'ember', name: 'لهيب التنين', desc: 'مظهر ناري بلون اللهب', price: 320, tint: 0xffb18b, scarf: 0xf05b2d, emblem: 0xffd15c, accent: '#f05b2d' },
];
export const getSkin = (id: string) => SKINS.find(s => s.id === id) || SKINS[0];

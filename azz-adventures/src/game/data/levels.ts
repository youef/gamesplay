export interface LevelDef {
  id: string; world: number; name: string; width: number; // width in tiles
  ground: [number, number][];            // [fromTile, toTile) ground segments
  platforms: [number, number, number][]; // [x, y, w] tiles (one-way)
  coins: [number, number][];             // extra coins (tile coords)
  stars: [number, number][];
  enemies: [number, number, number][];   // [x, y, patrolTiles]
  spikes: [number, number][];            // [x, w]
  checkpoints: number[];
  signs: [number, string][];
  goal: number;
  sky: [number, number];                 // gradient top/bottom colors
}
const G = 15; // ground row
export const LEVELS: LevelDef[] = [
  {
    id: '1-1', world: 1, name: 'بداية الحديقة', width: 100,
    ground: [[0, 20], [24, 42], [46, 64], [68, 100]],
    platforms: [[10, 11, 4], [17, 9, 3], [28, 11, 4], [33, 8, 3], [38, 11, 3], [49, 11, 5], [56, 9, 4], [60, 12, 3], [72, 11, 4], [78, 9, 4], [84, 11, 4]],
    coins: [[5, 14], [6, 14], [7, 14], [22, 12], [22, 11], [44, 10], [44, 9], [90, 14], [91, 14], [92, 14]],
    stars: [[18, 6], [57, 6], [95, 13]],
    enemies: [[30, G, 4], [52, G, 4], [80, G, 5]],
    spikes: [], checkpoints: [48, 70], goal: 97,
    signs: [[4, 'اختفت نجوم الطاقة!\nساعدني يا عز!']],
    sky: [0x6ec6ff, 0xd8f3ff],
  },
  {
    id: '1-2', world: 1, name: 'تلال الأشواك', width: 110,
    ground: [[0, 14], [18, 30], [35, 50], [55, 62], [67, 85], [90, 110]],
    platforms: [[14, 12, 3], [22, 11, 3], [26, 8, 3], [30, 12, 4], [51, 12, 3], [62, 12, 4], [86, 12, 3], [45, 9, 4], [72, 10, 4], [78, 7, 3]],
    coins: [[6, 14], [7, 14], [8, 14], [20, 14], [21, 14], [38, 14], [39, 14], [58, 14], [59, 14], [100, 14]],
    stars: [[27, 5], [46, 6], [79, 4]],
    enemies: [[40, G, 5], [70, G, 6], [95, G, 5]],
    spikes: [[41, 2], [75, 2], [20, 2]], checkpoints: [36, 68], goal: 106,
    signs: [[3, 'احذر الأشواك!\nاقفز فوقها بحذر.']],
    sky: [0x7fd0ff, 0xfff1c9],
  },
  {
    id: '1-3', world: 1, name: 'جسور السحاب', width: 120,
    ground: [[0, 10], [31, 40], [62, 68], [100, 120]],
    platforms: [[12, 12, 3], [17, 10, 3], [22, 12, 3], [27, 10, 3], [43, 12, 3], [48, 10, 3], [53, 8, 3], [58, 10, 3], [70, 12, 3], [75, 10, 3], [80, 8, 3], [85, 10, 3], [90, 12, 3], [95, 13, 3]],
    coins: [[4, 14], [5, 14], [34, 14], [35, 14], [64, 14], [65, 14], [105, 14], [106, 14]],
    stars: [[27, 7], [53, 5], [85, 7]],
    enemies: [[36, G, 3], [105, G, 6]],
    spikes: [[33, 2]], checkpoints: [32, 63], goal: 116,
    signs: [[3, 'اقفز من سحابة لسحابة!\nاستخدم القفز المزدوج.']],
    sky: [0x5ab6f5, 0xe6f7ff],
  },
];

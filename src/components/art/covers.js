// Capas da Biblioteca: o mesmo pato (traço, óculos e lenço rouge), cena diferente em cada título.
//   categoria → 4 cenários próprios · posição na coleção → cenário e pose · título → objeto
// A capa sai da ordem fixa da coleção, não do acaso: a mesma história tem sempre a mesma capa, e dois
// vizinhos nunca dividem cenário, pose nem objeto.
// Cores: só as que as cenas já usavam (illustration.js). No escuro, marinho e luz âmbar.
import { STORY_LIST, NEWS_LIST } from '../../content/stories';
import { ADVENTURES } from '../../content/adventures';
import { SONGS } from '../../content/music';
import { CEFR } from '../../content/levels';
import { artFor } from './motifs';

export const COVER_W = 320, COVER_H = 240;
const GY = 194; // linha do chão

// ─── CORES ────────────────────────────────────────────────
// s céu/parede · m forma do fundo · g chão · l luz · p papel · d forma escura
const LIGHT = {
  paris: { s: '#DDEBF4', m: '#B9CEDD', g: '#CFE3C4', l: '#FCE3A6', p: '#F7FBFD', d: '#9DB8CB' },
  cafe: { s: '#F7E7DA', m: '#EFD2BA', g: '#E9C6A8', l: '#FCE3A6', p: '#FDF6EF', d: '#E59C6C' },
  home: { s: '#DEEFEA', m: '#C2E1D7', g: '#B2D6CA', l: '#FCE3A6', p: '#F5FBF9', d: '#8FC2B3' },
  studio: { s: '#ECE5F3', m: '#DDD2EA', g: '#D2C5E3', l: '#FCE3A6', p: '#F8F5FB', d: '#B7A5D3' },
  rest: { s: '#F3EEE4', m: '#E8DFCC', g: '#DED2B8', l: '#FCE3A6', p: '#FBF8F2', d: '#C9B992' },
  parque: { s: '#E4F0DC', m: '#CBE2BA', g: '#B8D7A3', l: '#FCE3A6', p: '#F6FAF2', d: '#9CC584' },
};
const NIGHT = { s: '#1B2A4A', m: '#2E4373', g: '#22325A', l: '#FFC24D', p: '#3A4F85', d: '#3A4F85' };

// ─── PEÇAS DE CENÁRIO ─────────────────────────────────────
const R = (x, y, w, h, f, rx = 0) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${f}"/>`;
const C = (x, y, r, f) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}"/>`;
const P = (d, f) => `<path d="${d}" fill="${f}"/>`;
const L = (d, f, w = 4) => `<path d="${d}" fill="none" stroke="${f}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const floor = (c, y = GY) => R(0, y, COVER_W, COVER_H - y, c.g);
const cloud = (x, y, k, f) => `<g transform="translate(${x} ${y}) scale(${k})">${P('M0 24 Q0 10 14 10 Q18 -4 34 0 Q46 -8 56 6 Q72 6 72 24 Z', f)}</g>`;
const lamp = (x, y, c) => L(`M${x} 0 V${y}`, c.d, 3) + P(`M${x - 22} ${y + 20} Q${x - 18} ${y} ${x} ${y} Q${x + 18} ${y} ${x + 22} ${y + 20} Z`, c.d) + C(x, y + 22, 7, c.l);
const tree = (x, y, k, c) => `<g transform="translate(${x} ${y}) scale(${k})">${R(-4, 0, 8, 34, c.d)}${C(0, -14, 26, c.m)}${C(-16, -2, 18, c.m)}${C(16, -2, 18, c.m)}</g>`;
const win = (x, y, w, h, c) => R(x, y, w, h, c.p, 8) + L(`M${x + w / 2} ${y} V${y + h} M${x} ${y + h / 2} H${x + w}`, c.m, 5);

// ─── CENÁRIOS: 7 CATEGORIAS × 4 ───────────────────────────
const SETS = {
  viagem: [
    ['paris', (c) => C(54, 48, 22, c.l) + P('M236 200 L252 104 L258 34 L264 104 L280 200 Z', c.m) + P(`M0 198 Q90 176 190 196 T320 188 V240 H0 Z`, c.g)],
    ['cafe', (c) => P('M62 194 V96 Q62 22 160 22 Q258 22 258 96 V194 Z', c.p) + L('M160 22 V194 M62 100 H258 M110 34 V194 M210 34 V194', c.m, 5) + floor(c) + L('M0 212 H320 M0 230 H320', c.d, 4)],
    ['home', (c) => C(246, 62, 30, c.l) + R(0, 126, 320, 114, c.m) + P('M34 124 H92 L82 142 H46 Z', c.p) + P('M62 118 V70 L92 116 Z', c.p) + L('M120 150 q10 -8 20 0 t20 0 M216 164 q10 -8 20 0 t20 0', c.p, 3) + P('M0 206 Q80 188 170 202 T320 196 V240 H0 Z', c.g)],
    ['rest', (c) => cloud(18, 34, 1.1, c.p) + cloud(222, 78, 1, c.p) + `<path d="M24 150 Q110 44 204 60 T310 22" fill="none" stroke="${c.d}" stroke-width="4" stroke-linecap="round" stroke-dasharray="2 13"/>` + floor(c, 200)],
  ],
  casa: [
    ['home', (c) => win(204, 26, 84, 92, c) + R(196, 116, 100, 8, c.d, 3) + R(26, 40, 44, 56, c.m, 6) + floor(c)],
    ['cafe', (c) => R(18, 82, 124, 8, c.d, 3) + R(28, 50, 24, 32, c.m, 5) + C(76, 68, 14, c.m) + R(102, 44, 26, 38, c.m, 5) + lamp(244, 46, c) + floor(c)],
    ['studio', (c) => R(34, 24, 96, 104, c.d, 8) + C(98, 58, 17, c.l) + P('M24 18 H60 Q58 90 34 138 H24 Z', c.m) + P('M140 18 H104 Q106 90 130 138 H140 Z', c.m) + R(210, 122, 110, 80, c.m, 18) + floor(c)],
    ['rest', (c) => R(26, 34, 56, 70, c.d, 5) + R(33, 41, 42, 56, c.p, 3) + R(206, 26, 88, 56, c.d, 5) + R(213, 33, 74, 42, c.p, 3) + R(118, 22, 42, 42, c.m, 21) + R(0, 178, 320, 8, c.m) + floor(c, 186)],
  ],
  comida: [
    ['cafe', (c) => [58, 108].map((y) => R(0, y, 320, 7, c.d)).join('') + [16, 60, 210, 256].map((x) => R(x, 36, 36, 22, c.m, 11)).join('') + [36, 232, 276].map((x) => R(x, 86, 30, 22, c.m, 11)).join('') + floor(c)],
    ['rest', (c) => lamp(48, 28, c) + lamp(160, 14, c) + lamp(272, 28, c) + R(0, 158, 320, 82, c.m) + R(0, 150, 320, 10, c.d) + floor(c, 206)],
    ['parque', (c) => C(262, 50, 24, c.l) + P('M0 150 Q80 110 170 140 T320 122 V240 H0 Z', c.m) + P('M0 196 H320 V240 H0 Z', c.p) + [0, 1, 2, 3, 4, 5, 6, 7].map((i) => R(i * 40, 196 + (i % 2) * 22, 20, 22, c.d)).join('')],
    ['home', (c) => [0, 1, 2, 3].map((r) => [0, 1, 2, 3, 4, 5, 6].map((k) => ((r + k) % 2 ? R(k * 46 + 2, r * 40 + 4, 42, 36, c.m, 5) : '')).join('')).join('') + R(0, 160, 320, 10, c.d) + floor(c, 170)],
  ],
  escola: [
    ['home', (c, n) => R(24, 22, 150, 88, n ? c.p : '#2F5D52', 7) + L('M42 48 H112 M42 70 H92', c.m, 5) + win(222, 34, 66, 70, c) + floor(c)],
    ['cafe', (c) => [66, 134].map((y) => R(0, y, 320, 8, c.d)).join('') + [10, 28, 46, 70, 226, 246, 270, 290].map((x, i) => R(x, 24 + (i % 3) * 6, 14, 42 - (i % 3) * 6, i % 2 ? c.m : c.p, 2)).join('') + [16, 36, 60, 236, 258, 282].map((x, i) => R(x, 92 + (i % 2) * 8, 16, 42 - (i % 2) * 8, i % 2 ? c.p : c.m, 2)).join('') + floor(c)],
    ['paris', (c) => C(58, 66, 36, c.m) + L('M22 66 H94 M58 30 Q36 66 58 102 M58 30 Q80 66 58 102', c.p, 4) + L('M58 102 V118 M38 118 H78', c.d, 6) + R(210, 30, 92, 74, c.p, 6) + L('M224 52 H288 M224 70 H270 M224 88 H282', c.m, 5) + floor(c)],
    ['studio', (c) => C(262, 58, 34, c.p) + L('M262 58 V36 M262 58 H278', c.d, 5) + R(20, 40, 120, 8, c.d, 3) + R(34, 14, 18, 26, c.m, 2) + R(56, 8, 14, 32, c.d, 2) + R(92, 18, 32, 22, c.m, 4) + R(0, 160, 320, 12, c.d) + floor(c, 172)],
  ],
  cidade: [
    ['studio', (c) => [[8, 70, 52], [66, 38, 46], [214, 54, 44], [262, 86, 50]].map(([x, y, w]) => R(x, y, w, 194 - y, c.m, 3) + [0, 1, 2].map((i) => R(x + 9, y + 14 + i * 26, 10, 13, c.l, 2) + R(x + w - 19, y + 14 + i * 26, 10, 13, c.p, 2)).join('')).join('') + floor(c)],
    ['paris', (c) => C(262, 44, 19, c.l) + P('M0 112 H320 V170 H296 Q288 134 256 134 Q224 134 216 170 H188 Q180 134 160 134 Q140 134 132 170 H104 Q96 134 64 134 Q32 134 24 170 H0 Z', c.m) + R(0, 104, 320, 9, c.d) + R(0, 170, 320, 70, c.d) + L('M30 186 q10 -7 20 0 t20 0 M230 184 q10 -7 20 0 t20 0', c.p, 3) + floor(c, 204)],
    ['cafe', (c) => R(196, 24, 124, 176, c.m) + [214, 268].map((x) => R(x, 42, 34, 52, c.p, 4) + R(x, 114, 34, 52, c.p, 4)).join('') + L('M52 200 V62', c.d, 7) + R(38, 28, 28, 36, c.l, 6) + L('M34 64 H70', c.d, 6) + floor(c)],
    ['rest', (c) => R(52, 38, 216, 160, c.m, 4) + R(42, 26, 236, 16, c.d, 3) + P('M118 198 V118 Q118 76 160 76 Q202 76 202 118 V198 Z', c.s) + R(68, 60, 34, 40, c.p, 3) + R(218, 60, 34, 40, c.p, 3) + floor(c)],
  ],
  natureza: [
    ['parque', (c) => C(260, 50, 25, c.l) + P('M0 160 Q90 110 180 148 T320 130 V240 H0 Z', c.m) + P('M0 200 Q130 180 320 202 V240 H0 Z', c.g)],
    ['paris', (c) => P('M-20 200 L78 62 L168 200 Z', c.m) + P('M130 200 L238 34 L350 200 Z', c.d) + P('M78 62 L56 93 L70 88 L80 98 L90 87 L98 93 Z', c.p) + P('M238 34 L212 74 L228 68 L240 80 L254 68 L265 74 Z', c.p) + floor(c)],
    ['home', (c) => tree(40, 160, 1.5, c) + tree(286, 160, 1.7, c) + tree(154, 158, 1, c) + cloud(92, 22, 1, c.p) + floor(c)],
    ['cafe', (c) => C(160, 134, 74, c.l) + P('M0 168 Q80 130 160 160 T320 146 V240 H0 Z', c.m) + P('M0 204 Q150 184 320 200 V240 H0 Z', c.g)],
  ],
  musica: [
    ['studio', (c) => C(246, 74, 50, c.d) + C(246, 74, 34, c.m) + C(246, 74, 12, c.p) + R(20, 34, 70, 70, c.m, 6) + floor(c)],
    ['cafe', (c) => P('M0 0 H92 Q88 96 22 178 H0 Z', c.d) + P('M320 0 H228 Q232 96 298 178 H320 Z', c.d) + R(0, 0, 320, 18, c.m) + [50, 105, 160, 215, 270].map((x) => C(x, 188, 6, c.l)).join('') + floor(c)],
    ['home', (c) => [34, 66, 110, 82, 128, 62, 98, 134, 72, 104, 58, 88].map((v, i) => R(10 + i * 26, 170 - v, 14, v, i % 2 ? c.m : c.d, 7)).join('') + floor(c)],
    ['paris', (c) => P('M52 0 L4 196 H132 Z', c.p) + P('M268 0 L188 196 H316 Z', c.p) + R(36, 0, 32, 14, c.d, 4) + R(252, 0, 32, 14, c.d, 4) + C(160, 46, 14, c.l) + floor(c)],
  ],
};

// Poses de óculos e lenço (nunca as que tiram os óculos do rosto). side: lado do pato na capa.
const POSES = [
  { mood: 'happy', accessory: 'beret', side: 'L' }, { mood: 'speaking', side: 'R' }, { mood: 'proud', side: 'L' },
  { mood: 'encouraging', side: 'R' }, { mood: 'host', accessory: 'beret', side: 'L' }, { mood: 'teaching', side: 'R' },
  { mood: 'cheer', side: 'L' }, { mood: 'thinking', accessory: 'beret', side: 'R' }, { mood: 'happy', side: 'L' },
];
// Reserva de objetos da categoria, para quando o objeto do título já apareceu na capa ao lado.
const POOL = {
  viagem: ['suitcase', 'train', 'map', 'plane', 'compass', 'bike', 'globe', 'bus'],
  casa: ['house', 'key', 'gift', 'frame', 'door', 'letter', 'cat', 'cake'],
  comida: ['croissant', 'baguette', 'cup', 'cheese', 'fruit', 'cart', 'plate', 'cake'],
  escola: ['book', 'pen', 'backpack', 'clock', 'laptop', 'idea', 'school', 'chat'],
  cidade: ['eiffel', 'newspaper', 'building', 'museum', 'bell', 'palette', 'camera', 'mic'],
  natureza: ['tree', 'flower', 'sun', 'leaf', 'mountain', 'tent', 'moon', 'ball'],
  musica: ['note', 'guitar', 'mic', 'headphones', 'bell'],
};
const SAME = { coffee: 'cup', mobile: 'phone', books: 'book' };

const byLevel = (a, b) => CEFR.indexOf(a.level) - CEFR.indexOf(b.level);
let plan = null;
function build() {
  plan = {};
  const lists = [
    ['stories', STORY_LIST, (a, b) => a.unit - b.unit || byLevel(a, b), 0],
    ['adventures', ADVENTURES, byLevel, 2],
    ['news', NEWS_LIST, byLevel, 1],
    ['music', SONGS, byLevel, 0],
  ];
  lists.forEach(([kind, raw, order, start]) => {
    const at = new Map(raw.map((it, i) => [it.id, i]));
    const seen = {}; // por categoria: quantas já saíram e os últimos objetos
    let near = []; // últimas capas da coleção inteira, de qualquer categoria
    [...raw].sort(order).forEach((it) => {
      // Quem fica ao lado na grade "tudo junto", que segue a ordem do conteúdo e não a das prateleiras.
      const i0 = at.get(it.id);
      const side = [-2, -1, 1, 2].map((d) => raw[i0 + d] && plan[`${kind}:${raw[i0 + d].id}`]).filter(Boolean);
      const nb = [...near, ...side];
      const a = kind === 'music' ? { theme: 'musica', motif: POOL.musica[0] } : artFor(it);
      const th = SETS[a.theme] ? a.theme : 'cidade';
      const s = (seen[th] = seen[th] || { k: start + Object.keys(SETS).indexOf(th), objs: [] });
      const own = SAME[a.motif] || a.motif;
      const used = [...s.objs.slice(-3), ...nb.map((x) => x.obj)];
      const obj = !used.includes(own) && kind !== 'music' ? own : POOL[th].map((_, i) => POOL[th][(s.k + i) % POOL[th].length]).find((o) => !used.includes(o)) || own;
      // Pose diferente também de quem está ao lado na coleção inteira, onde as categorias se misturam.
      let pose = s.k % POSES.length;
      for (let n = 0; n < POSES.length && (nb.some((x) => x.pose === pose) || s.poses?.includes(pose)); n++) pose = (pose + 1) % POSES.length;
      let bg = s.k % 4;
      for (let n = 0; n < 4 && (s.bgs?.includes(bg) || nb.some((x) => x.theme === th && x.bg === bg)); n++) bg = (bg + 1) % 4;
      const cover = { theme: th, bg, pose, obj };
      s.k += 1; s.bgs = [...(s.bgs || []), bg].slice(-2); s.objs.push(obj); s.poses = [...(s.poses || []), pose].slice(-3);
      near = [...near, cover].slice(-2);
      plan[`${kind}:${it.id}`] = cover;
    });
  });
}
export function coverOf(kind, id) {
  if (!plan) build();
  return plan[`${kind}:${id}`] || { theme: 'cidade', bg: 0, pose: 0, obj: 'eiffel' };
}
export const coverBase = (cover) => LIGHT[SETS[cover.theme][cover.bg][0]].s;

// Monta a capa. duck(opts) e prop(nome, cx, base, tamanho) vêm de illustration.js, que é dono do traço.
export function coverStr(cover, dark, { duck, prop, halo, rim }) {
  const [base, draw] = SETS[cover.theme][cover.bg];
  const c = dark ? NIGHT : LIGHT[base];
  const p = POSES[cover.pose];
  const left = p.side === 'L';
  const stars = dark ? [[40, 22], [118, 14], [196, 30], [300, 18]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2" fill="#FFF3D6" opacity="0.7"/>`).join('') : '';
  const cx = left ? 104 : 216;
  const obj = prop(cover.obj, left ? 250 : 70, 222, 100);
  return `${R(0, 0, COVER_W, COVER_H, c.s)}${stars}${draw(c, dark)}${dark ? halo(cx, 134, 104) : ''}${dark ? rim(obj) : obj}${duck({ cx, base: 228, mood: p.mood, accessory: p.accessory, flip: !left })}`;
}

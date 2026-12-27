// ─── ILUSTRAÇÃO NO TRAÇO DO PATO (Le Canard 3.0, Fase 2) ──────────
// Uma linguagem só para tudo que é desenho: contorno marrom #2E2723 de 3,4 (na grade de 240), cores chapadas,
// um segundo tom sem contorno para dar volume. Fundo de cena sem contorno; pato e objetos com contorno.
//
//   <DuckIllustration mood="listening" accessory="headphones" sceneTheme="paris" size={160} />
//   <SceneIllustration name="aprender" size={200} />
//   <MotifIcon name="suitcase" size={48} />
//
// Identidade "o pato tem um café": um pato só, o anfitrião. Óculos escuros + lenço rouge por padrão (duckArt.signatureWear),
// tamanhos por contexto (DESIGN.md) e nenhum pato entre 41 e 71dp: ou é protagonista (72+) ou é selo (40−, só a cabeça).
// Tema escuro: cena vira noite em Paris (marinho #14213D→#1B2A4A) com halo âmbar atrás do pato; nada de prato creme
// flutuando, e o pato não apaga: quem apaga é o fundo.
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { View, Animated } from 'react-native';
import { SvgXml } from 'react-native-svg';
import { useTheme, radius, motion } from '../../theme';
import { a11y } from '../../services/a11y';
import { duckLayers, nodeStr, DUCK_TRANSFORM, signatureWear, ANCHORS, SCENES as SHOP_SCENES } from '../duckArt';
import { SHOP } from '../../store/logic';
import { MOTIFS, MOTIF_THEME } from './motifs';
import { coverStr, coverBase, COVER_W, COVER_H } from './covers';

const O = '#2E2723';
const W = 3.4;
const st = `stroke="${O}" stroke-width="${W}" stroke-linejoin="round" stroke-linecap="round"`;

// ─── O PATO ───────────────────────────────────────────────
// Humores → rosto que o pato já tem + pose. Nenhum humor é triste: o erro inclina a cabeça e torce junto.
// semOculos/oculosNoTopo: os únicos motivos para os óculos saírem do lugar (escritos aqui, como pede o documento).
export const MOODS = {
  happy: { face: 'happy' },
  proud: { face: 'proud' },
  encouraging: { face: 'wave' },
  speaking: { face: 'speak' },
  thinking: { face: 'think' },
  teaching: { face: 'teach' },
  listening: { face: 'listenClosed', oculosNoTopo: 'ouvindo de olhos fechados' },
  resting: { face: 'sleep', semOculos: 'dormindo' },
  host: { face: 'happy', props: ['cupWing'] }, // recebe de manhã: de pé, xícara na asa
  hostNight: { face: 'happy', oculosNoTopo: 'noite: óculos no topo da cabeça', props: ['chair'] }, // recebe à noite: sentado
  cheer: { face: 'celebrate', wingUp: true }, // acertou: pulinho, asa para cima
  tilt: { face: 'wave', tilt: true }, // errou: cabeça inclinada, torcendo
  stamping: { face: 'proud', wingUp: true, props: ['stamp'] }, // fim de lição: carimbando o bilhete
  toast: { face: 'celebrate', wingUp: true, props: ['cupRaised'] }, // meta do dia: brinde com a xícara
  sleepingChair: { face: 'sleep', semOculos: 'dormindo na cadeira', props: ['chair', 'suitcase', 'zzz'] }, // sem revisão pendente
  streak: { face: 'proud', wingUp: true, wind: true, props: ['chairStand'] }, // ofensiva nova: lenço ao vento, de pé na cadeira
};
// Humores antigos (Duck.js) → os do anfitrião. Triste, aflito e offline viram rosto amigo.
export const LEGACY_MOOD = { wave: 'encouraging', teach: 'teaching', celebrate: 'cheer', think: 'thinking', comfort: 'tilt', listen: 'listening', speak: 'speaking', sleep: 'resting', offline: 'thinking', sad: 'encouraging', worried: 'encouraging' };
const moodOf = (m) => MOODS[m] || MOODS[LEGACY_MOOD[m]] || MOODS.happy;
// Acessórios extras (por cima da assinatura).
const ACCESSORY = { beret: { head: 'boina' }, scarf: {}, sunglasses: {}, headphones: {} };

// Peças de pose, na grade do pato (dentro de DUCK_TRANSFORM).
const CHAIR_BACK = `<path d="M60 214 L52 252 M184 214 L192 252" stroke="#5A3A26" stroke-width="6" stroke-linecap="round"/><ellipse cx="122" cy="210" rx="70" ry="11" fill="#8A5A3C" ${'stroke="#2E2723" stroke-width="3.4"'}/><path d="M54 208 Q36 152 54 112 Q72 88 104 94" fill="none" stroke="#5A3A26" stroke-width="7" stroke-linecap="round"/>`;
const CHAIR_STAND = `<ellipse cx="124" cy="226" rx="76" ry="10" fill="#8A5A3C" stroke="#2E2723" stroke-width="3.4"/><path d="M62 232 L56 262 M186 232 L192 262" stroke="#5A3A26" stroke-width="6" stroke-linecap="round"/>`;
const STAMP = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})"><rect x="14" y="0" width="16" height="26" rx="7" fill="#8A5A3C" stroke="#2E2723" stroke-width="3.4"/><rect x="4" y="24" width="36" height="10" rx="3" fill="#5A3A26" stroke="#2E2723" stroke-width="3.4"/><rect x="2" y="34" width="40" height="8" rx="2" fill="#C93B2E" stroke="#2E2723" stroke-width="3.4"/></g>`;
const ZZZ = `<path d="M196 40 H214 L196 60 H214 M220 16 H232 L220 30 H232" fill="none" stroke="#8A8478" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/>`;
function poseParts(m) {
  const p = m.props || [];
  const behind = (p.includes('chair') ? CHAIR_BACK : '') + (p.includes('chairStand') ? CHAIR_STAND : '');
  let front = '';
  if (p.includes('cupWing')) front += OBJ.cup.draw(98, 152, 0.46);
  if (p.includes('cupRaised')) front += OBJ.cup.draw(14, 48, 0.46);
  if (p.includes('stamp')) front += STAMP(16, 50, 0.9);
  if (p.includes('suitcase')) front += OBJ.suitcase.draw(186, 176, 0.62);
  if (p.includes('zzz')) front += ZZZ;
  return { behind, front };
}

function duckStr({ x = 0, y = 0, s = 1, mood = 'happy', accessory, flip = false, wear: baseWear, semOculos }) {
  const m = moodOf(mood);
  const extra = ACCESSORY[accessory] || {};
  const wear = signatureWear({ ...(baseWear || {}), ...extra, ...(m.wind ? { neck: 'scarfWind' } : null) }, { semOculos: semOculos || m.semOculos, oculosNoTopo: m.oculosNoTopo });
  const { behind, front } = poseParts(m);
  const body = duckLayers({ mood: m.face, wear, pose: { wingUp: m.wingUp, tilt: m.tilt } }).map(nodeStr).join('');
  const f = flip ? 'translate(240 0) scale(-1 1)' : '';
  const phones = accessory === 'headphones' ? phonesOn(0, 0, 1) : '';
  return `<g transform="translate(${x} ${y}) scale(${s})"><g transform="${f}"><g transform="${DUCK_TRANSFORM}">${behind}${body}${front}</g>${phones}</g></g>`;
}
// Fone na cabeça: centro da cabeça = (126,4; 94,6) na grade do pato já transformada, raio 40,5.
function phonesOn(dx, dy, sc) {
  const cx = dx + 126.4 * sc, cy = dy + 94.6 * sc, r = 40.5 * sc;
  const k = (2 * r + 16) / 88;
  return OBJ.headphones.draw(cx - 50 * k, cy - 51 * k + 6 * sc, k);
}

// ─── OBJETOS ──────────────────────────────────────────────
// 12 objetos da Onda 1: os 4 ladrilhos de Praticar + 8 temas. Cada um tem a cor de prato (plate) que o acompanha
// quando aparece sozinho. `draw(x, y, s)` desenha na posição; o ícone (MotifIcon) centraliza numa grade de 100.
const g = (x, y, s, inner) => `<g transform="translate(${x} ${y}) scale(${s})">${inner}</g>`;
const OBJ = {
  // Praticar
  bolt: { plate: '#F6EDD3', box: [64, 80], draw: (x, y, s = 1) => g(x, y, s, `<path d="M36 0 L6 46 H30 L22 80 L58 30 H34 Z" fill="#F2B84B" ${st}/><path d="M30 46 L26 66 L44 40 H36 Z" fill="#E09A2E"/><path d="M36 0 L6 46 H30 L22 80 L58 30 H34 Z" fill="none" ${st}/>`) },
  target: { plate: '#F7E7DA', box: [74, 74], draw: (x, y, s = 1) => g(x, y, s, `<circle cx="36" cy="38" r="34" fill="#fff" ${st}/><circle cx="36" cy="38" r="22" fill="#E0505A" ${st}/><circle cx="36" cy="38" r="10" fill="#fff" ${st}/><path d="M36 38 L68 8" ${st}/><path d="M62 4 L70 4 L70 12" fill="none" ${st}/>`) },
  headphones: { plate: '#E2ECF4', box: [112, 70], draw: (x, y, s = 1) => g(x, y, s, `<path d="M6 44 Q6 0 50 0 Q94 0 94 44" fill="none" stroke="${O}" stroke-width="7" stroke-linecap="round"/><path d="M6 44 Q6 0 50 0 Q94 0 94 44" fill="none" stroke="#C93B2E" stroke-width="3.4" stroke-linecap="round"/><rect x="-6" y="36" width="20" height="30" rx="9" fill="#C93B2E" ${st}/><rect x="86" y="36" width="20" height="30" rx="9" fill="#C93B2E" ${st}/>`), ox: 6 },
  mic: { plate: '#ECE5F3', box: [60, 84], draw: (x, y, s = 1) => g(x, y, s, `<rect x="14" y="0" width="32" height="52" rx="16" fill="#E0505A" ${st}/><rect x="18" y="30" width="24" height="18" rx="9" fill="#C43C46"/><rect x="14" y="0" width="32" height="52" rx="16" fill="none" ${st}/><path d="M2 34 Q2 66 30 66 Q58 66 58 34 M30 66 V80 M16 82 H44" fill="none" ${st}/>`) },
  // Temas
  suitcase: { plate: '#F7E7DA', box: [74, 86], oy: 20, draw: (x, y, s = 1) => g(x, y, s, `<path d="M22 0 V-12 Q22 -18 28 -18 H46 Q52 -18 52 -12 V0" fill="none" ${st}/><rect x="0" y="0" width="74" height="56" rx="10" fill="#E59C6C" ${st}/><rect x="3" y="34" width="68" height="20" rx="8" fill="#D2814F"/><rect x="0" y="0" width="74" height="56" rx="10" fill="none" ${st}/><path d="M18 2 V54 M56 2 V54" ${st}/><circle cx="14" cy="62" r="5" fill="#fff" ${st}/><circle cx="60" cy="62" r="5" fill="#fff" ${st}/>`) },
  croissant: { plate: '#F6EDD3', box: [72, 40], oy: 4, draw: (x, y, s = 1) => g(x, y, s, `<path d="M0 30 Q4 12 18 12 Q22 0 36 -2 Q50 0 54 12 Q68 12 72 30 Q62 38 54 30 Q48 22 36 22 Q24 22 18 30 Q10 38 0 30 Z" fill="#F2B84B" ${st}/><path d="M20 24 Q30 18 36 22 Q42 18 52 24 Q46 30 36 28 Q26 30 20 24 Z" fill="#E09A2E"/><path d="M18 13 Q22 22 18 30 M54 13 Q50 22 54 30 M30 2 Q34 12 30 22 M42 2 Q38 12 42 22" fill="none" ${st} stroke-width="2.6"/>`) },
  cup: { plate: '#F7E7DA', box: [84, 82], oy: 16, ox: 6, draw: (x, y, s = 1) => g(x, y, s, `<ellipse cx="34" cy="58" rx="40" ry="8" fill="#fff" ${st}/><path d="M58 22 Q76 22 76 34 Q76 46 58 46" fill="none" ${st}/><path d="M4 14 H62 V38 Q62 58 33 58 Q4 58 4 38 Z" fill="#fff" ${st}/><path d="M8 40 Q8 54 33 54 Q58 54 58 40 Z" fill="#EFE7DA"/><path d="M4 14 H62 V38 Q62 58 33 58 Q4 58 4 38 Z" fill="none" ${st}/><ellipse cx="33" cy="14" rx="29" ry="6" fill="#8A5A3C" ${st}/><path d="M22 4 Q18 -6 24 -14 M38 4 Q34 -6 40 -14" fill="none" stroke="#B8AFA4" stroke-width="3" stroke-linecap="round"/>`) },
  book: { plate: '#DEEFEA', box: [80, 66], draw: (x, y, s = 1) => g(x, y, s, `<path d="M40 10 Q22 0 2 6 V62 Q22 56 40 66 Q58 56 78 62 V6 Q58 0 40 10 Z" fill="#fff" ${st}/><path d="M40 10 V66" ${st}/><path d="M12 22 H30 M12 32 H30 M50 22 H68 M50 32 H64" stroke="#B8AFA4" stroke-width="3" stroke-linecap="round"/><path d="M58 0 V20 L63 15 L68 20 V0" fill="#E0505A" ${st}/>`) },
  phone: { plate: '#DEEFEA', box: [40, 64], draw: (x, y, s = 1) => g(x, y, s, `<rect x="3" y="2" width="34" height="60" rx="8" fill="#1F2A2B" ${st}/><rect x="8" y="10" width="24" height="40" rx="3" fill="#7FD1D8"/><rect x="12" y="16" width="14" height="6" rx="3" fill="#fff"/><rect x="14" y="26" width="14" height="6" rx="3" fill="#C93B2E"/><rect x="12" y="36" width="12" height="6" rx="3" fill="#fff"/>`) },
  eiffel: { plate: '#DDEBF4', box: [64, 90], draw: (x, y, s = 1) => g(x, y, s, `<path d="M32 0 L36 18 L40 40 L46 58 L62 90 H44 Q38 72 32 72 Q26 72 20 90 H2 L18 58 L24 40 L28 18 Z" fill="#B9845A" ${st}/><path d="M32 22 L36 40 L42 58 L50 76 H46 Q40 66 32 66 Z" fill="#9C6B45"/><path d="M32 0 L36 18 L40 40 L46 58 L62 90 H44 Q38 72 32 72 Q26 72 20 90 H2 L18 58 L24 40 L28 18 Z" fill="none" ${st}/><path d="M22 40 H42 M16 58 H48 M27 20 H37" ${st}/>`) },
  house: { plate: '#DEEFEA', box: [80, 76], draw: (x, y, s = 1) => g(x, y, s, `<rect x="10" y="32" width="60" height="42" rx="4" fill="#F7E7DA" ${st}/><path d="M14 54 H66 V70 H14 Z" fill="#EFD2BA"/><rect x="10" y="32" width="60" height="42" rx="4" fill="none" ${st}/><path d="M2 36 L40 4 L78 36 Z" fill="#E0505A" ${st}/><rect x="32" y="48" width="16" height="26" rx="3" fill="#0F4C5C" ${st}/><rect x="52" y="42" width="12" height="12" rx="2" fill="#DDEBF4" ${st}/><rect x="16" y="42" width="12" height="12" rx="2" fill="#DDEBF4" ${st}/>`) },
  medal: { plate: '#F6EDD3', box: [80, 92], oy: 4, draw: (x, y, s = 1) => g(x, y, s, `<path d="M10 -2 L30 -2 L40 26 L22 34 Z" fill="#0F4C5C" ${st}/><path d="M70 -2 L50 -2 L40 26 L58 34 Z" fill="#E0505A" ${st}/><circle cx="40" cy="58" r="30" fill="#F2B84B" ${st}/><circle cx="40" cy="58" r="20" fill="#F7CE6E"/><circle cx="40" cy="58" r="20" fill="none" stroke="#D89A2A" stroke-width="3"/><path d="M40 46 L43.5 53 L51 54 L45.5 59 L47 66.5 L40 63 L33 66.5 L34.5 59 L29 54 L36.5 53 Z" fill="#fff" ${st} stroke-width="2.4"/>`) },
  // Itens da loja sem desenho na coleção: bandeirinha e foguete.
  flag: { plate: '#E2ECF4', box: [70, 86], draw: (x, y, s = 1) => g(x, y, s, `<path d="M8 4 V86" ${st}/><path d="M8 6 H24 V46 H8 Z" fill="#2D5BD7"/><path d="M24 6 H44 V46 H24 Z" fill="#FFFFFF"/><path d="M44 6 H66 V46 H44 Z" fill="#C93B2E"/><path d="M8 6 H66 V46 H8 Z" fill="none" ${st}/>`) },
  rocket: { plate: '#ECE5F3', box: [64, 90], draw: (x, y, s = 1) => g(x, y, s, `<path d="M32 0 Q52 18 50 56 H14 Q12 18 32 0 Z" fill="#FFFFFF" ${st}/><circle cx="32" cy="28" r="8" fill="#7FD1D8" ${st}/><path d="M14 40 L2 62 L14 58 Z M50 40 L62 62 L50 58 Z" fill="#C93B2E" ${st}/><path d="M22 56 Q32 86 42 56 Z" fill="#FFB03A" ${st}/>`) },
  tree: { plate: '#E4F0DC', box: [76, 88], draw: (x, y, s = 1) => g(x, y, s, `<path d="M32 50 H44 V88 H32 Z" fill="#9C6B45" ${st}/><path d="M38 2 Q60 2 64 22 Q76 28 72 44 Q70 58 52 58 H24 Q6 58 4 44 Q0 28 12 22 Q16 2 38 2 Z" fill="#7CBF6A" ${st}/><path d="M12 44 Q20 54 34 52 Q50 56 62 46 Q66 52 56 56 H22 Q12 54 12 44 Z" fill="#5FA351"/><path d="M38 2 Q60 2 64 22 Q76 28 72 44 Q70 58 52 58 H24 Q6 58 4 44 Q0 28 12 22 Q16 2 38 2 Z" fill="none" ${st}/>`) },
};
export const MOTIF_NAMES = Object.keys(OBJ);

// ─── ONDA 2: OS OUTROS 46 ASSUNTOS ────────────────────────
// Os desenhos de linha do motifs.js redesenhados na linguagem do pato: contorno marrom #2E2723 no lugar da tinta
// cinza-azulada, papel branco chapado, cor do tema chapada e um segundo tom (mais escuro, sem contorno) no lugar do
// fundo pastel. Nomes com versão feita à mão (OBJ) usam a versão à mão.
const ALIAS = { coffee: 'cup', mobile: 'phone', books: 'book' };
// Cores chapadas por tema, as mesmas famílias da Onda 1 (acento + segundo acento).
const THEME_INK = {
  viagem: ['#6FA3D0', '#C93B2E'], casa: ['#E59C6C', '#5FA39A'], comida: ['#F2B84B', '#E0505A'],
  escola: ['#62B39E', '#F2B84B'], cidade: ['#A088CB', '#C93B2E'], natureza: ['#7CBF6A', '#F2B84B'],
};
const THEME_PLATE = { viagem: '#E2ECF4', casa: '#F7E7DA', comida: '#F6EDD3', escola: '#DEEFEA', cidade: '#ECE5F3', natureza: '#E4F0DC' };
const shadeOf = (hex, k = 0.18) => '#' + [1, 3, 5].map((i) => Math.round(parseInt(hex.slice(i, i + 2), 16) * (1 - k)).toString(16).padStart(2, '0')).join('');
function restyle(name) {
  const body = MOTIFS[name];
  if (!body) return null;
  const [acc, acc2] = THEME_INK[MOTIF_THEME[name]] || THEME_INK.cidade;
  const tok = { INK: O, PAPER: '#FFFFFF', ACC: acc, ACC2: acc2, MID: shadeOf(acc) };
  const fix = (v) => (typeof v === 'string' && tok[v]) || v;
  const node = ([tag, a, third]) => {
    const attrs = Object.entries(a).map(([k, v]) => `${k.replace(/[A-Z]/g, (m) => '-' + m.toLowerCase())}="${fix(v)}"`).join(' ');
    if (tag === 'g') return `<g ${attrs}>${(third || []).map(node).join('')}</g>`;
    return `<${tag} ${attrs}${third === 'dash' ? ' stroke-dasharray="3 4"' : ''}/>`;
  };
  // sombra chapada no chão (segundo tom), depois o desenho com o contorno do pato
  return `<ellipse cx="32" cy="56" rx="17" ry="3" fill="${shadeOf(THEME_PLATE[MOTIF_THEME[name]] || '#F3EEE4', 0.1)}"/><g stroke="${O}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" fill="none">${body.map(node).join('')}</g>`;
}
export const WAVE2_NAMES = Object.keys(MOTIFS).filter((n) => !OBJ[n] && !OBJ[ALIAS[n]]);
export const plateOf = (name) => (OBJ[ALIAS[name] || name]?.plate) || THEME_PLATE[MOTIF_THEME[name]] || '#F3EEE4';

// ─── FUNDOS DE CENA (sem contorno) ────────────────────────
const BG = {
  paris: (w, h) => `<rect width="${w}" height="${h}" fill="#DDEBF4"/><circle cx="${w * 0.18}" cy="${h * 0.22}" r="${h * 0.09}" fill="#FCE3A6"/><path d="M${w * 0.8} ${h * 0.86} L${w * 0.84} ${h * 0.45} L${w * 0.855} ${h * 0.18} L${w * 0.87} ${h * 0.45} L${w * 0.91} ${h * 0.86} Z" fill="#B9CEDD"/><path d="M0 ${h * 0.82} Q${w * 0.3} ${h * 0.76} ${w * 0.6} ${h * 0.82} T${w} ${h * 0.8} V${h} H0 Z" fill="#CFE3C4"/>`,
  cafe: (w, h) => `<rect width="${w}" height="${h}" fill="#F7E7DA"/><path d="M${w * 0.06} 0 V${h * 0.28} Q${w * 0.2} ${h * 0.36} ${w * 0.34} ${h * 0.28} V0" fill="#EFD2BA"/><path d="M${w * 0.06} ${h * 0.28} Q${w * 0.2} ${h * 0.36} ${w * 0.34} ${h * 0.28}" fill="none" stroke="#E59C6C" stroke-width="4"/><rect x="0" y="${h * 0.74}" width="${w}" height="${h * 0.26}" fill="#EFD2BA"/>`,
  home: (w, h) => `<rect width="${w}" height="${h}" fill="#DEEFEA"/><rect x="${w * 0.62}" y="${h * 0.16}" width="${w * 0.26}" height="${h * 0.3}" rx="8" fill="#C2E1D7"/><path d="M${w * 0.75} ${h * 0.16} V${h * 0.46} M${w * 0.62} ${h * 0.31} H${w * 0.88}" stroke="#DEEFEA" stroke-width="4"/><rect x="0" y="${h * 0.78}" width="${w}" height="${h * 0.22}" fill="#C2E1D7"/>`,
  studio: (w, h) => `<rect width="${w}" height="${h}" fill="#ECE5F3"/><circle cx="${w * 0.78}" cy="${h * 0.3}" r="${h * 0.16}" fill="#DDD2EA"/><circle cx="${w * 0.78}" cy="${h * 0.3}" r="${h * 0.09}" fill="#ECE5F3"/><rect x="0" y="${h * 0.78}" width="${w}" height="${h * 0.22}" fill="#DDD2EA"/>`,
  rest: (w, h) => `<rect width="${w}" height="${h}" fill="#F3EEE4"/><circle cx="${w * 0.8}" cy="${h * 0.2}" r="${h * 0.08}" fill="#E8DFCC"/><rect x="0" y="${h * 0.8}" width="${w}" height="${h * 0.2}" fill="#E8DFCC"/>`,
  classe: (w, h) => `<rect width="${w}" height="${h}" fill="#DEEFEA"/><rect x="${w * 0.1}" y="${h * 0.12}" width="${w * 0.5}" height="${h * 0.3}" rx="6" fill="#2F5D52"/><path d="M${w * 0.16} ${h * 0.22} H${w * 0.4} M${w * 0.16} ${h * 0.3} H${w * 0.32}" stroke="#C2E1D7" stroke-width="4" stroke-linecap="round"/><rect x="0" y="${h * 0.78}" width="${w}" height="${h * 0.22}" fill="#C2E1D7"/>`,
  parque: (w, h) => `<rect width="${w}" height="${h}" fill="#E4F0DC"/><circle cx="${w * 0.8}" cy="${h * 0.2}" r="${h * 0.09}" fill="#FCE3A6"/><path d="M0 ${h * 0.7} Q${w * 0.25} ${h * 0.6} ${w * 0.5} ${h * 0.68} T${w} ${h * 0.64} V${h} H0 Z" fill="#CBE2BA"/><path d="M0 ${h * 0.82} Q${w * 0.4} ${h * 0.76} ${w} ${h * 0.84} V${h} H0 Z" fill="#B8D7A3"/>`,
  night: (w, h) => `<rect width="${w}" height="${h}" fill="#1B2A4A"/>${[[0.1, 0.12], [0.3, 0.2], [0.6, 0.08], [0.85, 0.3], [0.15, 0.35], [0.45, 0.14], [0.7, 0.22]].map(([a, b]) => `<circle cx="${w * a}" cy="${h * b}" r="2.2" fill="#FFF7D6"/>`).join('')}<circle cx="${w * 0.82}" cy="${h * 0.12}" r="16" fill="#FFF3C4"/><circle cx="${w * 0.84}" cy="${h * 0.1}" r="14" fill="#1B2A4A"/><path d="M${-w * 0.1} ${h} L${w * 0.5} ${h * 0.34} L${w * 1.1} ${h} Z" fill="#2E4373"/><path d="M${w * 0.5} ${h * 0.34} L${w * 0.42} ${h * 0.44} L${w * 0.47} ${h * 0.42} L${w * 0.5} ${h * 0.46} L${w * 0.54} ${h * 0.42} L${w * 0.58} ${h * 0.44} Z" fill="#F4F1EA"/>`,
};
export const SCENE_THEMES = Object.keys(BG);
// Tom de prato de cada fundo (para quando a cena vira cartão sem desenho de fundo).
const BG_PLATE = { paris: '#DDEBF4', cafe: '#F7E7DA', home: '#DEEFEA', studio: '#ECE5F3', rest: '#F3EEE4', night: '#1B2A4A', classe: '#DEEFEA', parque: '#E4F0DC' };

// ─── AS 6 CENAS-HERÓI ─────────────────────────────────────
// Cada cena é uma composição fixa numa grade 240×240 (a "noite" é vertical, 240×300).
const SCENES = {
  // Aprender: o pato de boina, mala pronta, Paris ao fundo.
  aprender: { bg: 'paris', w: 240, h: 240, alt: 'Pato de boina com uma mala, em Paris', draw: () => duckStr({ x: -8, y: 30, s: 0.86, mood: 'happy', accessory: 'beret' }) + OBJ.suitcase.draw(150, 160, 0.9) },
  // Praticar: o pato torcendo ao lado do alvo.
  praticar: { bg: 'home', w: 240, h: 240, alt: 'Pato animado ao lado de um alvo', draw: () => duckStr({ x: -10, y: 34, s: 0.84, mood: 'encouraging' }) + OBJ.target.draw(150, 120, 1) },
  // História da semana: lendo no café.
  historia: { bg: 'cafe', w: 240, h: 240, alt: 'Pato lendo um livro num café', draw: () => duckStr({ x: -6, y: 30, s: 0.84, mood: 'happy', accessory: 'scarf' }) + OBJ.book.draw(130, 150, 0.95) + OBJ.cup.draw(176, 92, 0.62) },
  // Falar: pato falando no microfone, de lenço.
  falar: { bg: 'studio', w: 240, h: 240, alt: 'Pato falando ao microfone', draw: () => duckStr({ x: 30, y: 34, s: 0.84, mood: 'speaking', accessory: 'scarf', flip: true }) + OBJ.mic.draw(8, 128, 0.92) },
  // Sequência noturna: a bandeira no topo do morro, o pato de cachecol comemorando.
  noite: { bg: 'night', w: 240, h: 300, alt: 'Pato de cachecol sob o céu da noite, com uma bandeira no alto do morro', draw: (w, h) => `<g transform="translate(${w * 0.5 + 4} ${h * 0.34 - 2})"><path d="M0 0 V-46" ${st}/><path d="M0 -46 L30 -38 L0 -30 Z" fill="#C93B2E" ${st}/></g>` + duckStr({ x: w * 0.5 - 86, y: h * 0.48, s: 0.66, mood: 'proud', accessory: 'scarf' }) },
  // Estado vazio: o pato descansando ao lado da mala fechada.
  vazio: { bg: 'rest', w: 240, h: 240, alt: 'Pato cochilando ao lado de uma mala', draw: () => duckStr({ x: -4, y: 40, s: 0.82, mood: 'resting' }) + OBJ.suitcase.draw(152, 166, 0.8) + `<path d="M176 60 H194 L176 80 H194 M200 40 H212 L200 54 H212" fill="none" stroke="#8A8478" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/>` },
};
// Entrada de cada treino: a mesma cozinha (pato + objeto do traço + fundo), uma pose e um objeto por tipo.
// Sem a sombrinha do ícone solto: na cena o chão já é o do fundo.
const motifAt = (name, x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})">${restyle(name).replace(/^<ellipse[^>]*\/>/, '')}</g>`;
const TW = 320, TH = 304; // proporção do cartão-herói de entrada (38% da altura numa tela de 800)
const trainScene = (bg, alt, duck, prop) => ({ bg, w: TW, h: TH, alt, draw: () => prop() + duckStr({ x: 62, y: 146, s: 0.52, ...duck }) });
Object.assign(SCENES, {
  'treino-listening': trainScene('studio', 'Pato de fone, ouvindo de olhos fechados', { mood: 'listening', accessory: 'headphones' }, () => motifAt('note', 196, 96, 1.1) + motifAt('note', 232, 58, 0.8) + motifAt('note', 178, 52, 0.6)),
  'treino-writing': trainScene('classe', 'Pato escrevendo num caderno', { mood: 'teaching' }, () => OBJ.book.draw(200, 204, 0.95) + motifAt('pen', 206, 142, 1.1)),
  'treino-speaking': trainScene('studio', 'Pato falando ao microfone', { x: 132, mood: 'speaking', flip: true }, () => OBJ.mic.draw(64, 168, 1.15) + motifAt('chat', 46, 86, 1)),
  'treino-verbs': trainScene('classe', 'Pato professor na porta da escola', { mood: 'teaching', accessory: 'beret' }, () => motifAt('school', 178, 156, 1.85)),
  'treino-marathon': trainScene('parque', 'Pato comemorando ao lado da bandeira', { mood: 'cheer' }, () => OBJ.flag.draw(212, 150, 1.3)),
  'treino-test': trainScene('cafe', 'Pato carimbando a prova', { mood: 'stamping' }, () => OBJ.medal.draw(200, 176, 1.1)),
  'treino-dictation': trainScene('home', 'Pato de fone com carta e lápis', { mood: 'listening', accessory: 'headphones' }, () => motifAt('letter', 184, 190, 1.4) + motifAt('pen', 206, 124, 1.1)),
  'treino-pairs': trainScene('studio', 'Pato comparando dois sons', { mood: 'speaking' }, () => motifAt('chat', 184, 82, 1.4) + motifAt('note', 198, 190, 1.2)),
  'treino-timed': trainScene('home', 'Pato torcendo ao lado do despertador', { mood: 'encouraging' }, () => motifAt('clock', 178, 168, 1.8)),
  'treino-daily': trainScene('parque', 'Pato orgulhoso com um raio', { mood: 'proud' }, () => OBJ.bolt.draw(202, 158, 1.35)),
  'treino-tcf': trainScene('classe', 'Pato pensando diante dos livros', { mood: 'thinking' }, () => motifAt('books', 180, 172, 1.7)),
  'treino-song': trainScene('cafe', 'Pato de fone com violão', { mood: 'listening', accessory: 'headphones' }, () => motifAt('guitar', 180, 156, 1.85)),
  'treino-weekly': trainScene('paris', 'Pato com a mala da semana', { mood: 'proud', accessory: 'beret' }, () => OBJ.suitcase.draw(196, 196, 1.05)),
  'treino-unit': trainScene('home', 'Pato torcendo ao lado do alvo', { mood: 'encouraging' }, () => OBJ.target.draw(192, 172, 1.25)),
  'treino-wordquiz': trainScene('cafe', 'Pato com a frase do dia', { mood: 'speaking' }, () => OBJ.cup.draw(192, 186, 1.05) + motifAt('chat', 186, 92, 1.2)),
});
export const SCENE_NAMES = Object.keys(SCENES);

// Escuro: a cena vira noite em Paris (marinho #14213D→#1B2A4A, algumas luzes) com halo âmbar atrás do pato.
const NAVY = (w, h) => `<defs><linearGradient id="lcNavy" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#14213D"/><stop offset="1" stop-color="#1B2A4A"/></linearGradient></defs><rect width="${w}" height="${h}" fill="url(#lcNavy)"/>${[[0.12, 0.14], [0.34, 0.08], [0.62, 0.16], [0.86, 0.1]].map(([a, b]) => `<circle cx="${w * a}" cy="${h * b}" r="1.8" fill="#FFF3D6" opacity="0.7"/>`).join('')}<rect x="0" y="${h * 0.82}" width="${w}" height="${h * 0.18}" fill="#22325A"/>`;
export const HALO = (cx, cy, r) => `<defs><radialGradient id="lcHalo"><stop offset="0" stop-color="#FFC24D" stop-opacity="0.42"/><stop offset="0.6" stop-color="#FFC24D" stop-opacity="0.14"/><stop offset="1" stop-color="#FFC24D" stop-opacity="0"/></radialGradient></defs><circle cx="${cx}" cy="${cy}" r="${r}" fill="url(#lcHalo)"/>`;
const sceneBgStr = (bg, w, h, dark) => (dark && bg !== 'night' ? NAVY(w, h) : BG[bg](w, h));
// Faixa larga (fit="contain"): céu e chão seguem para os dois lados, senão a cena termina num corte reto.
// [cor do chão, altura à esquerda, altura à direita] em fração da altura da cena.
const GROUND = { paris: [['#CFE3C4', 0.82, 0.8]], cafe: [['#EFD2BA', 0.74, 0.74]], home: [['#C2E1D7', 0.78, 0.78]], studio: [['#DDD2EA', 0.78, 0.78]], rest: [['#E8DFCC', 0.8, 0.8]], classe: [['#C2E1D7', 0.78, 0.78]], parque: [['#CBE2BA', 0.7, 0.64], ['#B8D7A3', 0.82, 0.84]] };
const sidesStr = (bg, w, h, dark) => {
  if (bg === 'night') return '';
  const band = (x, y, fill) => `<rect x="${x}" y="${h * y}" width="${w + 1}" height="${h * (1 - y)}" fill="${fill}"/>`;
  if (dark) return `<defs><linearGradient id="lcNavySide" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#14213D"/><stop offset="1" stop-color="#1B2A4A"/></linearGradient></defs><rect x="${-w}" y="0" width="${w * 3}" height="${h}" fill="url(#lcNavySide)"/>${band(-w, 0.82, '#22325A')}${band(w - 1, 0.82, '#22325A')}`;
  return GROUND[bg].map(([c, l, rr]) => band(-w, l, c) + band(w - 1, rr, c)).join('');
};
const svgWrap = (w, h, inner) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}">${inner}</svg>`;

// ─── COMPONENTES ──────────────────────────────────────────
// Prato atrás do objeto isolado. Claro: o próprio tom de papel. Escuro: marinho de cena (nunca prato creme).
export function ScenePlate({ size = 64, tint = '#F3EEE4', shape = 'rounded', style, children }) {
  const t = useTheme();
  const bg = t.mode === 'dark' ? t.sceneBg : tint;
  return (
    <View style={[{ width: size, height: size, borderRadius: shape === 'circle' ? size / 2 : Math.max(radius.sm, Math.round(size * 0.22)), backgroundColor: bg, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }, style]}>
      {children}
    </View>
  );
}

// Tamanho permitido: nenhum pato entre 41 e 71dp. Abaixo de 56 vira selo (40); de 56 a 71 sobe para 72.
export const mascotSize = (n) => (n > 40 && n < 72 ? (n < 56 ? 40 : 72) : n);
const HEAD_VB = '58 2 136 136';

// Itens da loja que o pato segura ou põe no chão: desenho no traço do app (nunca emoji de sistema).
export const ITEM_ART = { rose: 'flower', baguette: 'baguette', croissant: 'croissant', wine: 'wine', palette: 'palette', guitar: 'guitar', camera: 'camera', book: 'book', flag: 'flag', leaf: 'leaf', tower: 'eiffel', bike: 'bike', luggage: 'suitcase', rocket: 'rocket' };
export function ItemArt({ id, size = 40, style }) {
  const name = ITEM_ART[id];
  return name ? <MotifIcon name={name} size={size} plate={false} style={style} /> : null;
}
function ItemEmoji({ slot, id, size }) {
  const item = id && SHOP.find((x) => x.id === id);
  const a = ANCHORS[slot];
  if (!item || !a || !ITEM_ART[id]) return null;
  const px = (12 + 0.88 * a.x) / 240, py = (26 + 0.88 * a.y) / 240;
  const box = ((a.s * 0.88) / 240) * size * 1.5;
  return (
    <View pointerEvents="none" style={{ position: 'absolute', left: px * size - box / 2, top: py * size - box / 2, width: box, height: box, alignItems: 'center', justifyContent: 'center', transform: [{ rotate: `${a.r}deg` }] }}>
      <ItemArt id={id} size={box} />
    </View>
  );
}

// O pato (o único). Óculos + lenço por padrão; `outfit` = roupa da loja (item no mesmo lugar substitui);
// `semOculos` = motivo escrito para tirar os óculos. Pisca a cada 3–6 s; `hop` dá um pulinho de 8dp (360 ms, sem quique).
// No escuro: halo âmbar atrás (a partir de 96dp, ou sempre com cena). ≤ 40dp: só a cabeça, de óculos (selo).
export function DuckIllustration({ mood = 'happy', accessory, sceneTheme, shopScene, size: asked = 120, outfit, semOculos, hop, halo, accessibilityLabel, style }) {
  const t = useTheme();
  const dark = t.mode === 'dark';
  const size = mascotSize(asked);
  const head = size <= 40;
  const m = moodOf(mood);
  const [blink, setBlink] = useState(false);
  useEffect(() => {
    if (a11y.reduceMotion || head || m.face === 'sleep' || m.face === 'listenClosed') return undefined;
    let t1, t2;
    const next = () => { t1 = setTimeout(() => { setBlink(true); t2 = setTimeout(() => { setBlink(false); next(); }, 130); }, 3000 + Math.random() * 3000); };
    next();
    return () => { clearTimeout(t1); clearTimeout(t2); };
  }, [head, m.face]);
  const y = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (!hop || a11y.reduceMotion) return;
    Animated.sequence([
      Animated.timing(y, { toValue: 1, duration: 160, easing: motion.enter, useNativeDriver: true }),
      Animated.timing(y, { toValue: 0, duration: 200, easing: motion.standard, useNativeDriver: true }),
    ]).start();
  }, [hop]);
  const withHalo = dark && (halo != null ? halo : !!sceneTheme || size >= 96);
  const xml = useMemo(() => {
    const bg = sceneTheme && BG[sceneTheme] ? sceneBgStr(sceneTheme, 240, 240, dark) : shopScene && SHOP_SCENES[shopScene] ? SHOP_SCENES[shopScene].map(nodeStr).join('') : '';
    const glow = withHalo ? HALO(122, 128, 116) : '';
    let duck = duckStr({ mood, accessory, wear: outfit, semOculos });
    if (blink) duck = duck.replace(/<ellipse cx="117" cy="72"[^>]*><\/ellipse><circle[^>]*><\/circle><ellipse cx="148" cy="70"[^>]*><\/ellipse><circle[^>]*><\/circle>/, '<path d="M110 72 Q117 78 124 72" fill="none" stroke="#2E2723" stroke-width="3.2" stroke-linecap="round"></path><path d="M141 70 Q148 76 155 70" fill="none" stroke="#2E2723" stroke-width="3.2" stroke-linecap="round"></path>');
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${head ? HEAD_VB : '0 0 240 240'}">${bg}${glow}${duck}</svg>`;
  }, [mood, accessory, sceneTheme, shopScene, dark, blink, head, withHalo, JSON.stringify(outfit || null), semOculos]);
  const a11yProps = accessibilityLabel ? { accessible: true, accessibilityRole: 'image', accessibilityLabel } : { accessibilityElementsHidden: true, importantForAccessibility: 'no-hide-descendants' };
  return (
    <Animated.View {...a11yProps} style={[{ width: size, height: size, borderRadius: sceneTheme ? Math.round(size * 0.2) : 0, overflow: sceneTheme ? 'hidden' : 'visible', transform: [{ translateY: y.interpolate({ inputRange: [0, 1], outputRange: [0, -8] }) }] }, style]}>
      <SvgXml xml={xml} width={size} height={size} />
      {!head && outfit ? <><ItemEmoji slot="held" id={outfit.held} size={size} /><ItemEmoji slot="ground" id={outfit.ground} size={size} /></> : null}
    </Animated.View>
  );
}

// Uma das cenas. `width`/`height` livres: a cena preenche cortando as bordas (slice), sem distorcer.
// fit="contain": a cena inteira cabe na altura e o resto da faixa fica na cor do fundo da cena (para faixas largas).
// Escuro: fundo marinho com halo âmbar atrás do pato.
export function SceneIllustration({ name, width = 200, height, rounded = true, decorative = false, fit = 'cover', style }) {
  const t = useTheme();
  const dark = t.mode === 'dark';
  const sc = SCENES[name] || SCENES.aprender;
  const h = height || Math.round((width * sc.h) / sc.w);
  const xml = useMemo(() => svgWrap(sc.w, sc.h, (fit === 'contain' ? sidesStr(sc.bg, sc.w, sc.h, dark) : '') + sceneBgStr(sc.bg, sc.w, sc.h, dark) + (dark || sc.bg === 'night' ? HALO(sc.w * 0.5, sc.h * 0.62, sc.w * 0.46) : '') + sc.draw(sc.w, sc.h)), [name, dark, fit]);
  const a11yProps = decorative ? { accessibilityElementsHidden: true, importantForAccessibility: 'no-hide-descendants' } : { accessible: true, accessibilityRole: 'image', accessibilityLabel: sc.alt };
  return (
    <View {...a11yProps} style={[{ width, height: h, borderRadius: rounded ? radius.lg : 0, overflow: 'hidden', backgroundColor: dark ? t.sceneBg : BG_PLATE[sc.bg] }, style]}>
      {fit === 'contain' ? <SvgXml xml={xml} width="100%" height={h} /> : <SvgXml xml={xml} width={width} height={h} preserveAspectRatio="xMidYMid slice" />}
    </View>
  );
}

// Objeto isolado no traço do pato, centralizado numa grade de 100. `plate` põe o prato de cor por trás
// (obrigatório no tema escuro, para o contorno não sumir; no claro é opcional).
// Ícone de lista (≤ 48) no escuro: contorno creme e papel marinho, senão o traço marrom some no fundo.
export const nightInk = (xml) => xml.replace(/#2E2723/gi, '#F4EFE6').replace(/#FFFFFF|#fff(?=")/gi, '#263453');
export function MotifIcon({ name, size = 48, plate, accessibilityLabel, style }) {
  const t = useTheme();
  const key = OBJ[name] ? name : ALIAS[name] && OBJ[ALIAS[name]] ? ALIAS[name] : null;
  const withPlate = plate != null ? plate : t.mode === 'dark';
  const xml = useMemo(() => {
    if (!key) {
      const r = restyle(name) || restyle('book');
      return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="2 2 60 60">${r}</svg>`;
    }
    const o = OBJ[key];
    const [bw, bh] = o.box;
    const k = 76 / Math.max(bw, bh);
    const x = (100 - bw * k) / 2 + (o.ox || 0) * k;
    const y = (100 - bh * k) / 2 + (o.oy || 0) * k;
    return svgWrap(100, 100, o.draw(x, y, k));
  }, [name]);
  const a11y = accessibilityLabel ? { accessible: true, accessibilityRole: 'image', accessibilityLabel } : { accessibilityElementsHidden: true, importantForAccessibility: 'no-hide-descendants' };
  const night = size <= 48 && t.mode === 'dark';
  const art = <SvgXml xml={night ? nightInk(xml) : xml} width={withPlate ? size * 0.82 : size} height={withPlate ? size * 0.82 : size} />;
  if (!withPlate) return <View {...a11y} style={[{ width: size, height: size }, style]}>{art}</View>;
  return <ScenePlate size={size} tint={plateOf(name)} style={style}><View {...a11y}>{art}</View></ScenePlate>;
}

// ─── ONDA 2: 18 CENAS DE ASSUNTO ──────────────────────────
// 6 temas × 3 composições (o pato + os objetos do tema no fundo do tema). Nome: "<tema>-<1..3>".
const THEME_BG = { viagem: 'paris', casa: 'home', comida: 'cafe', escola: 'classe', cidade: 'studio', natureza: 'parque' };
const THEME_OBJS = {
  viagem: ['suitcase', 'eiffel', 'phone'], casa: ['house', 'cup', 'book'], comida: ['croissant', 'cup', 'suitcase'],
  escola: ['book', 'phone', 'medal'], cidade: ['eiffel', 'mic', 'headphones'], natureza: ['tree', 'book', 'cup'],
};
const LAYOUTS = [
  (a, b) => duckStr({ x: -8, y: 34, s: 0.84, mood: 'happy', accessory: 'beret' }) + a(150, 140, 0.9),
  (a, b) => duckStr({ x: 34, y: 34, s: 0.84, mood: 'speaking', accessory: 'scarf', flip: true }) + a(14, 140, 0.85),
  (a, b) => duckStr({ x: 30, y: 40, s: 0.8, mood: 'proud', accessory: 'sunglasses' }) + a(6, 156, 0.7) + b(170, 164, 0.6),
];
const objAt = (n) => (x, y, k) => { const o = OBJ[n]; const kk = (k * 80) / Math.max(...o.box); return o.draw(x + (o.ox || 0) * kk, y + (o.oy || 0) * kk, kk); };
Object.entries(THEME_OBJS).forEach(([th, objs]) => {
  LAYOUTS.forEach((lay, i) => {
    SCENES[`${th}-${i + 1}`] = { bg: THEME_BG[th], w: 240, h: 240, alt: `Pato num cenário de ${th}`, draw: () => lay(objAt(objs[i % objs.length]), objAt(objs[(i + 1) % objs.length])) };
  });
});
// ─── CAPA DA BIBLIOTECA ───────────────────────────────────
// Pato de 72 a 96dp na capa de 108 (nunca na faixa proibida de 41 a 71) e o objeto do título ao lado.
const COVER_DUCK = 0.885;
// No escuro o objeto ganha um fio claro por fora: o contorno marrom sozinho some no marinho.
const rim = (svg) => `<g opacity="0.5">${svg.replace(/#2E2723/gi, '#F4EFE6').replace(/stroke-width="3\.4"/g, 'stroke-width="8"').replace(/stroke-width="2\.4"/g, 'stroke-width="5"')}</g>${svg}`;
const coverKit = {
  rim,
  halo: HALO,
  duck: ({ cx, base, ...o }) => duckStr({ x: cx - 120 * COVER_DUCK, y: base - 240 * COVER_DUCK, s: COVER_DUCK, ...o }),
  prop: (name, cx, base, size) => {
    const o = OBJ[ALIAS[name] || name];
    if (o) { const k = Math.min(size / o.box[1], size / o.box[0]); return o.draw(cx - (o.box[0] * k) / 2 + (o.ox || 0) * k, base - o.box[1] * k + (o.oy || 0) * k, k); }
    const k = size / 52;
    return motifAt(name, cx - 32 * k, base - 57 * k, k);
  },
};
export function CoverArt({ cover, height = 108 }) {
  const t = useTheme();
  const dark = t.mode === 'dark';
  const xml = useMemo(() => svgWrap(COVER_W, COVER_H, coverStr(cover, dark, coverKit)), [cover, dark]);
  return (
    <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={{ width: '100%', height, backgroundColor: dark ? t.sceneBg : coverBase(cover) }}>
      <SvgXml xml={xml} width="100%" height={height} preserveAspectRatio="xMidYMax slice" />
    </View>
  );
}
export const THEME_SCENE_NAMES = Object.keys(SCENES).filter((n) => n.includes('-') && !n.startsWith('treino-'));

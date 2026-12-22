// Carinhas do Le Canard: emoção e cortesia no traço do pato (contorno #2E2723 de 3,4, cabeça branca, bico laranja,
// bochecha rosada, rouge e âmbar de recompensa nos detalhes). Substituem TODO emoji de sistema nos exercícios.
// Fundo transparente: no escuro o desenho é o mesmo, só o cartão muda.
//
//   <EmotionIcon name="emotion-merci" size={48} />
//   wordArt({ fr: 'Merci', emoji: '🙏' })  →  { emotion: 'emotion-merci' } | { motif: 'coffee' } | null
//
// Para crescer o conjunto: acrescente uma entrada em EMOTIONS (nome por significado, "emotion-<palavra>") e as
// frases francesas que ela ilustra em WORDS. Nunca volte ao emoji de sistema como reserva: sem desenho, só texto.
import React, { useMemo } from 'react';
import { View } from 'react-native';
import { SvgXml } from 'react-native-svg';
import { wordMotif } from './motifs';
import { MotifIcon } from './illustration';

const O = '#2E2723';
const ROUGE = '#C93B2E';
const AMBER = '#FFB03A';
const BEAK = '#F7A531';
const BEAK2 = '#E5861A';
const st = `stroke="${O}" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"`;
// Traços soltos fora da cabeça (zzz, onda, movimento) usam um cinza médio legível no claro e no escuro.
const MID = '#8A8478';
const free = (d, w = 3) => `<path d="${d}" fill="none" stroke="${MID}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const line = (d, w = 3) => `<path d="${d}" fill="none" stroke="${O}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;

// Cabeça-base (grade 100): tufo, cabeça, bochechas e bico de frente. `tilt` inclina; `mouth` abre o bico.
function head({ eyes, mouth = 'closed', tilt = 0, cheeks = true, extraBack = '', extraFront = '' }) {
  const beak = mouth === 'open'
    ? `<path d="M37 62 Q50 56 63 62 Q50 66 37 62 Z" fill="${BEAK}" ${st}/><path d="M40 64 Q50 77 60 64 Q50 68 40 64 Z" fill="${BEAK2}" ${st}/>`
    : mouth === 'small'
      ? `<path d="M42 62 Q50 58 58 62 Q50 68 42 62 Z" fill="${BEAK}" ${st}/>`
      : `<path d="M37 61 Q50 55 63 61 Q50 70 37 61 Z" fill="${BEAK}" ${st}/>`;
  const blush = cheeks ? `<ellipse cx="29" cy="58" rx="6" ry="3.6" fill="#F7B2B2" opacity="0.8"/><ellipse cx="71" cy="58" rx="6" ry="3.6" fill="#F7B2B2" opacity="0.8"/>` : '';
  return `${extraBack}<g transform="rotate(${tilt} 50 54)">${line('M48 22 Q45 12 52 10 Q49 16 54 19', 2.8)}<circle cx="50" cy="54" r="33" fill="#FFFFFF" ${st}/>${blush}${eyes}${beak}</g>${extraFront}`;
}
const dotEyes = `<ellipse cx="38" cy="47" rx="4" ry="5.5" fill="${O}"/><ellipse cx="62" cy="47" rx="4" ry="5.5" fill="${O}"/><circle cx="39.5" cy="45" r="1.5" fill="#fff"/><circle cx="63.5" cy="45" r="1.5" fill="#fff"/>`;
const happyEyes = line('M32 49 Q38 41 44 49') + line('M56 49 Q62 41 68 49');
const closedEyes = line('M32 47 Q38 52 44 47') + line('M56 47 Q62 52 68 47');
const flatEyes = line('M32 48 H44') + line('M56 48 H68');
const wing = (x, y, r = 0) => `<path d="M${x} ${y} q-10 -6 -12 -18 q6 2 9 0 q-2 -6 2 -10 q4 6 10 8 q4 8 -9 20 z" fill="#F8F3EB" ${st} transform="rotate(${r} ${x} ${y})"/>`;
const heart = (x, y, s = 1, c = ROUGE) => `<path transform="translate(${x} ${y}) scale(${s})" d="M0 4 C0 -2 8 -2 8 4 C8 -2 16 -2 16 4 C16 10 8 14 8 16 C8 14 0 10 0 4 Z" fill="${c}" ${st} stroke-width="2.4"/>`;
const spark = (x, y, s = 1, c = AMBER) => `<path transform="translate(${x} ${y}) scale(${s})" d="M0 -8 L2 -2 L8 0 L2 2 L0 8 L-2 2 L-8 0 L-2 -2 Z" fill="${c}" ${st} stroke-width="2"/>`;

export const EMOTIONS = {
  // Tudo bem? / Ça va ? — sorriso de olhos fechados.
  'emotion-ca-va': { label: 'Tudo bem', draw: () => head({ eyes: happyEyes, mouth: 'open' }) },
  // Muito bem / Très bien — de óculos escuros (a assinatura) com brilho âmbar.
  'emotion-tres-bien': { label: 'Muito bem', draw: () => head({ eyes: `<rect x="27" y="40" width="20" height="13" rx="6" fill="#111827" ${st}/><rect x="53" y="40" width="20" height="13" rx="6" fill="#111827" ${st}/>${line('M47 45 H53', 2.6)}`, mouth: 'open', extraFront: spark(84, 22, 1.1) }) },
  // Nada mal / Pas mal — asa de positivo.
  'emotion-pas-mal': { label: 'Nada mal', draw: () => head({ eyes: dotEyes, extraFront: wing(84, 86, -20) }) },
  // Não muito bem / Pas très bien — olhar baixo e uma nuvenzinha (sem pato triste: só nublado).
  'emotion-pas-bien': { label: 'Não muito bem', draw: () => head({ eyes: flatEyes, mouth: 'small', cheeks: false, extraFront: `<path d="M70 18 q0 -8 8 -8 q3 -6 10 -3 q8 0 8 8 q4 2 2 7 H72 q-4 0 -2 -4 z" fill="#E6E9EF" ${st} stroke-width="2.4"/>` }) },
  // Mais ou menos / Comme ci, comme ça / Bof — um olho acima do outro e a linha ondulada.
  'emotion-comme-ci': { label: 'Mais ou menos', draw: () => head({ eyes: `${line('M32 45 H44')}<ellipse cx="62" cy="48" rx="4" ry="5.5" fill="${O}"/>`, mouth: 'small', tilt: -8, extraFront: free('M10 90 q6 -6 12 0 t12 0 t12 0', 3) }) },
  // Obrigado / Merci — olhos fechados de gratidão e coração rouge.
  'emotion-merci': { label: 'Obrigado', draw: () => head({ eyes: closedEyes, extraFront: heart(74, 14, 1.3) }) },
  // De nada / De rien — piscadinha e brilho.
  'emotion-de-rien': { label: 'De nada', draw: () => head({ eyes: `${line('M32 48 Q38 43 44 48')}<ellipse cx="62" cy="47" rx="4" ry="5.5" fill="${O}"/><circle cx="63.5" cy="45" r="1.5" fill="#fff"/>`, mouth: 'open', extraFront: spark(16, 22, 1) }) },
  // Por favor / S'il vous plaît — olhos grandes e as asas juntas.
  'emotion-svp': { label: 'Por favor', draw: () => head({ eyes: `<circle cx="38" cy="47" r="6.5" fill="${O}"/><circle cx="62" cy="47" r="6.5" fill="${O}"/><circle cx="40" cy="44" r="2.4" fill="#fff"/><circle cx="64" cy="44" r="2.4" fill="#fff"/>`, mouth: 'small', extraFront: `<path d="M40 96 Q42 80 50 76 Q58 80 60 96 Z" fill="#F8F3EB" ${st}/>${line('M50 77 V95', 2.4)}` }) },
  // Desculpa / Pardon / Désolé — cabeça inclinada, gotinha bleu canard.
  'emotion-pardon': { label: 'Desculpa', draw: () => head({ eyes: closedEyes, mouth: 'small', tilt: 10, extraFront: `<path d="M18 30 Q12 40 16 44 Q21 47 23 41 Q24 36 18 30 Z" fill="#7FD1D8" ${st} stroke-width="2.2"/>` }) },
  // Com licença / Excusez-moi — asa levantada, pedindo a vez.
  'emotion-excusez-moi': { label: 'Com licença', draw: () => head({ eyes: dotEyes, mouth: 'small', extraFront: wing(16, 40, 20) }) },
  // Tchau / Au revoir / Salut — asa acenando com traços de movimento.
  'emotion-au-revoir': { label: 'Tchau', draw: () => head({ eyes: happyEyes, mouth: 'open', extraFront: `${wing(88, 44, 30)}${free('M92 16 q4 4 4 10', 2.4)}${free('M86 12 q6 2 8 8', 2.4)}` }) },
  // Bom dia / Bonjour — sol âmbar nascendo atrás.
  'emotion-bonjour': { label: 'Bom dia', draw: () => head({ eyes: dotEyes, mouth: 'open', extraBack: `<circle cx="78" cy="26" r="16" fill="${AMBER}" ${st}/>${[0, 45, 90, 135, 180, 225, 270, 315].map((a) => `<path d="M78 6 V1" transform="rotate(${a} 78 26)" stroke="${O}" stroke-width="2.6" stroke-linecap="round"/>`).join('')}` }) },
  // Boa tarde / Boa noite (Bonsoir) — lua e estrela.
  'emotion-bonsoir': { label: 'Boa noite', draw: () => head({ eyes: dotEyes, extraBack: `<path d="M74 10 A16 16 0 1 0 92 30 A12 12 0 1 1 74 10 Z" fill="${AMBER}" ${st} stroke-width="2.6"/>${spark(16, 18, 0.8)}` }) },
  // Boa noite (de dormir) / Bonne nuit — olhos fechados e zzz.
  'emotion-bonne-nuit': { label: 'Bonne nuit', draw: () => head({ eyes: closedEyes, mouth: 'small', extraFront: free('M74 14 H86 L74 26 H86', 2.8) + free('M88 2 H96 L88 10 H96', 2.4) }) },
};
export const EMOTION_NAMES = Object.keys(EMOTIONS);

// Frase francesa (sem acento, minúscula, só letras) → carinha. A primeira que casar vence (as mais longas antes).
const WORDS = [
  [/^pas (tres|trop) bien|^ca ne va pas|^mal$|^pas bien/, 'emotion-pas-bien'],
  [/^comme ci|^bof|^couci/, 'emotion-comme-ci'],
  [/^tres bien|^super|^genial|^ca va bien|^je vais bien|^bien$/, 'emotion-tres-bien'],
  [/^pas mal/, 'emotion-pas-mal'],
  [/^ca va|^comment allez|^comment vas|^comment ca va/, 'emotion-ca-va'],
  [/^merci/, 'emotion-merci'],
  [/^de rien|^je vous en prie|^je t en prie|^avec plaisir|^il n y a pas de quoi/, 'emotion-de-rien'],
  [/^s il (vous|te) plait/, 'emotion-svp'],
  [/^pardon|^desole|^je suis desole/, 'emotion-pardon'],
  [/^excuse/, 'emotion-excusez-moi'],
  [/^au revoir|^salut|^a bientot|^a plus|^a demain|^ciao/, 'emotion-au-revoir'],
  [/^bonjour|^bon matin/, 'emotion-bonjour'],
  [/^bonsoir|^bonne soiree/, 'emotion-bonsoir'],
  [/^bonne nuit|^dors bien/, 'emotion-bonne-nuit'],
];
const norm = (s) => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[’']/g, ' ').replace(/[^a-z ]+/g, ' ').replace(/\s+/g, ' ').trim();
export function emotionFor(fr) {
  const n = norm(fr);
  const hit = WORDS.find(([re]) => re.test(n));
  return hit ? hit[1] : null;
}

// Ilustração de uma palavra: carinha do conjunto, senão desenho de objeto, senão nada (só texto).
export function wordArt(item) {
  const e = emotionFor(item?.fr);
  if (e) return { emotion: e };
  const m = wordMotif(item?.emoji);
  return m ? { motif: m } : null;
}

// Desenho de uma palavra (carinha ou objeto), ou nada.
export function WordArt({ word, size = 48 }) {
  const a = wordArt(word);
  if (a?.emotion) return <EmotionIcon name={a.emotion} size={size} />;
  if (a?.motif) return <MotifIcon name={a.motif} size={size} plate={false} />;
  return null;
}

export function EmotionIcon({ name, size = 48, accessibilityLabel, style }) {
  const e = EMOTIONS[name];
  const xml = useMemo(() => (e ? `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">${e.draw()}</svg>` : null), [name]);
  if (!xml) return null;
  const a11y = accessibilityLabel ? { accessible: true, accessibilityRole: 'image', accessibilityLabel } : { accessibilityElementsHidden: true, importantForAccessibility: 'no-hide-descendants' };
  return <View {...a11y} style={[{ width: size, height: size }, style]}><SvgXml xml={xml} width={size} height={size} /></View>;
}

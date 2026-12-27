// Ícones dos temas de treino, no traço do pato (contorno #2E2723 de 3,4, papel branco, rouge e âmbar nos detalhes) —
// o mesmo acabamento das carinhas (emotions.js) e do mascote. Substituem os emojis de sistema do "Treino por tema".
// Fundo transparente: o desenho é o mesmo no claro e no escuro; só o quadro suave do tema muda.
//
//   <TopicIcon topic="partitifs" size={36} />      // pelo tema (chave de BANK_TOPICS)
//   <TopicIcon name="topic-fromage" size={36} />    // pelo desenho
//
// Para crescer: um desenho novo em TOPIC_ICONS ("topic-<coisa>") e as chaves de tema que ele ilustra em BY_TOPIC.
// Tema sem desenho → monograma (a inicial do tema em Fraunces), nunca ícone genérico.
import React, { useMemo } from 'react';
import { View, Text } from 'react-native';
import { SvgXml } from 'react-native-svg';
import { fonts } from '../../theme';
import { nightInk } from './illustration';

const O = '#2E2723';
const ROUGE = '#C93B2E';
const AMBER = '#FFB03A';
const BLEU = '#0F4C5C';
const GREY = '#B8AFA4';
const st = `stroke="${O}" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"`;
const ln = (d, w = 3.4, c = O) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const band = (d, c) => `${ln(d, 10)}${ln(d, 5, c)}`; // traço grosso colorido com contorno (como a haste do fone do pato)

export const TOPIC_ICONS = {
  // Ter / avoir: a mala (o que a gente tem e leva).
  'topic-mala': () => `${ln('M38 28 V20 Q38 15 43 15 H57 Q62 15 62 20 V28')}<rect x="16" y="28" width="68" height="52" rx="10" fill="#E59C6C" ${st}/><rect x="19" y="62" width="62" height="16" rx="7" fill="#D2814F"/><rect x="16" y="28" width="68" height="52" rx="10" fill="none" ${st}/>${ln('M34 30 V78 M66 30 V78')}`,
  // Ser/estar / être: o crachá "je suis".
  'topic-cracha': () => `<rect x="12" y="24" width="76" height="56" rx="10" fill="#fff" ${st}/><path d="M12 34 Q12 24 22 24 H78 Q88 24 88 34 V42 H12 Z" fill="${ROUGE}" ${st}/>${ln('M26 56 H74', 4.5, GREY)}${ln('M26 67 H58', 4.5, GREY)}`,
  // Escolher entre dois / comparar: a balança.
  'topic-balanca': () => `${ln('M50 22 V80 M30 84 H70 M18 32 H82')}<path d="M6 56 Q18 68 30 56 Z" fill="${AMBER}" ${st}/><path d="M70 56 Q82 68 94 56 Z" fill="${AMBER}" ${st}/>${ln('M18 32 L8 56 M18 32 L28 56 M82 32 L72 56 M82 32 L92 56', 2.4)}<circle cx="50" cy="20" r="6" fill="${ROUGE}" ${st}/>`,
  // Completar / escrever: o lápis.
  'topic-lapis': () => `<g transform="rotate(-38 50 50)"><rect x="40" y="8" width="20" height="62" rx="3" fill="${AMBER}" ${st}/><path d="M40 70 L50 90 L60 70 Z" fill="#F4E2C4" ${st}/><path d="M46.5 83 L50 90 L53.5 83 Z" fill="${O}"/><rect x="40" y="8" width="20" height="12" rx="3" fill="${ROUGE}" ${st}/></g>`,
  // Números: três dados de 1, 2 e 3.
  'topic-numeros': () => [[8, 44, 1], [37, 30, 2], [66, 44, 3]].map(([x, y, n]) => `<rect x="${x}" y="${y}" width="26" height="26" rx="6" fill="#fff" ${st}/>${[[13, 13], [7, 7, 19, 19], [7, 7, 13, 13, 19, 19]][n - 1].reduce((a, v, i, arr) => (i % 2 ? a : a + `<circle cx="${x + v}" cy="${y + arr[i + 1]}" r="2.8" fill="${n === 2 ? ROUGE : O}"/>`), '')}`).join(''),
  // Pronúncia / imperativo (falar alto): a boca.
  'topic-boca': () => `<path d="M10 50 Q28 28 50 40 Q72 28 90 50 Q72 78 50 78 Q28 78 10 50 Z" fill="${ROUGE}" ${st}/><path d="M16 51 Q50 62 84 51 Q50 56 16 51 Z" fill="#fff" ${st} stroke-width="2.4"/>`,
  // Artigos / gênero (le, la): o jornal.
  'topic-jornal': () => `<path d="M16 16 H72 L84 28 V84 H16 Z" fill="#fff" ${st}/><path d="M72 16 V28 H84" fill="#EFE7DA" ${st}/><rect x="25" y="28" width="38" height="12" rx="2" fill="${ROUGE}"/>${ln('M25 52 H75 M25 62 H75 M25 72 H58', 4, GREY)}`,
  // Partitivos (du fromage): o queijo.
  'topic-queijo': () => `<path d="M10 62 L78 26 L90 62 Z" fill="#F7CE6E" ${st}/><path d="M10 62 H90 V78 H10 Z" fill="#E3AC3F" ${st}/><circle cx="58" cy="50" r="5" fill="#D89A2A"/><circle cx="74" cy="56" r="3" fill="#D89A2A"/><circle cx="36" cy="70" r="3.5" fill="#C98A20"/><circle cx="64" cy="70" r="3" fill="#C98A20"/>`,
  // Negação: a placa de "non".
  'topic-non': () => `<path d="M34 10 H66 L90 34 V66 L66 90 H34 L10 66 V34 Z" fill="${ROUGE}" ${st}/><rect x="26" y="43" width="48" height="14" rx="5" fill="#fff" ${st} stroke-width="2.4"/>`,
  // Perguntas / discurso: o balão com "?".
  'topic-pergunta': () => `<path d="M18 16 H82 Q90 16 90 24 V62 Q90 70 82 70 H46 L28 86 V70 H18 Q10 70 10 62 V24 Q10 16 18 16 Z" fill="#fff" ${st}/>${ln('M40 34 Q40 24 50 24 Q60 24 60 34 Q60 41 50 44 V50', 4.5, ROUGE)}<circle cx="50" cy="59" r="3.6" fill="${ROUGE}"/>`,
  // Preposições (à, de, lugares): o alfinete do mapa.
  'topic-lugar': () => `<path d="M50 90 Q20 58 20 40 Q20 12 50 12 Q80 12 80 40 Q80 58 50 90 Z" fill="${ROUGE}" ${st}/><circle cx="50" cy="40" r="12" fill="#fff" ${st}/>`,
  // Possessivos e demonstrativos (mon sac): a bolsa.
  'topic-bolsa': () => `${ln('M34 36 Q34 16 50 16 Q66 16 66 36')}<path d="M16 36 H84 L78 86 H22 Z" fill="#A088CB" ${st}/><path d="M18 50 H82" stroke="#8C74B8" stroke-width="4"/><rect x="43" y="46" width="14" height="10" rx="3" fill="${AMBER}" ${st} stroke-width="2.4"/>`,
  // Pronomes, voz passiva, relativos, conectores: as setas que trocam de lugar.
  'topic-setas': () => `${band('M20 44 Q22 20 50 20 Q70 20 78 36', BLEU)}<path d="M68 34 L82 40 L86 26 Z" fill="${BLEU}" ${st} stroke-width="2.6"/>${band('M80 58 Q78 80 50 80 Q30 80 22 64', ROUGE)}<path d="M32 66 L18 60 L14 74 Z" fill="${ROUGE}" ${st} stroke-width="2.6"/>`,
  // Passado (passé composé, mais-que-perfeito) / gerúndio: a ampulheta.
  'topic-ampulheta': () => `<path d="M32 14 Q32 40 50 50 Q32 60 32 86 H68 Q68 60 50 50 Q68 40 68 14 Z" fill="#fff" ${st}/><path d="M40 22 H60 Q58 34 50 40 Q42 34 40 22 Z" fill="${AMBER}"/><path d="M38 82 Q42 68 50 64 Q58 68 62 82 Z" fill="${AMBER}"/>${ln('M24 14 H76 M24 86 H76', 6)}`,
  // Futuro e condicional: a nuvem de pensamento com um brilho.
  'topic-nuvem': () => `<path d="M26 66 Q8 66 10 52 Q12 38 28 40 Q30 20 52 22 Q70 16 76 34 Q92 34 90 50 Q90 66 74 66 Z" fill="#fff" ${st}/><circle cx="24" cy="80" r="6" fill="#fff" ${st}/><circle cx="12" cy="91" r="3.5" fill="#fff" ${st}/><path transform="translate(54 44)" d="M0 -12 L3 -3 L12 0 L3 3 L0 12 L-3 3 L-12 0 L-3 -3 Z" fill="${AMBER}" ${st} stroke-width="2.4"/>`,
  // Subjuntivo (desejo, intenção): o alvo.
  'topic-alvo': () => `<circle cx="50" cy="50" r="38" fill="#fff" ${st}/><circle cx="50" cy="50" r="25" fill="${ROUGE}" ${st}/><circle cx="50" cy="50" r="11" fill="#fff" ${st}/>${ln('M50 50 L84 16')}${ln('M76 12 L86 12 L86 22')}`,
  // Datas e clima: o calendário.
  'topic-calendario': () => `<rect x="12" y="20" width="76" height="68" rx="9" fill="#fff" ${st}/><path d="M12 30 Q12 20 22 20 H78 Q88 20 88 30 V40 H12 Z" fill="${ROUGE}" ${st}/>${ln('M32 12 V28 M68 12 V28')}${[0, 1, 2, 3].map((c) => [0, 1].map((r) => `<rect x="${22 + c * 16}" y="${50 + r * 16}" width="9" height="9" rx="2" fill="${c === 2 && r === 0 ? AMBER : GREY}"/>`).join('')).join('')}`,
  // As horas: o relógio.
  'topic-relogio': () => `${ln('M24 22 L16 14 M76 22 L84 14', 5)}<circle cx="50" cy="54" r="34" fill="#fff" ${st}/>${ln('M50 32 V54 L66 62', 4.4)}<circle cx="50" cy="54" r="4" fill="${ROUGE}" ${st} stroke-width="2"/>`,
  // Gírias, expressões, francês culto: a boina com os óculos escuros do pato.
  'topic-boina': () => `<path d="M12 50 Q12 20 50 18 Q88 20 88 44 Q66 56 50 56 Q30 56 12 50 Z" fill="#1F2937" ${st}/>${ln('M50 18 Q50 10 57 8', 4)}<rect x="20" y="62" width="26" height="18" rx="8" fill="#111827" ${st}/><rect x="54" y="62" width="26" height="18" rx="8" fill="#111827" ${st}/>${ln('M46 68 H54', 3)}`,
  // Adjetivos (descrever, colorir): a paleta.
  'topic-paleta': () => `<path d="M50 12 Q88 12 90 46 Q92 68 70 66 Q58 64 62 76 Q66 90 46 88 Q10 86 10 50 Q10 12 50 12 Z" fill="#F7E7DA" ${st}/><circle cx="32" cy="38" r="7" fill="${ROUGE}" ${st} stroke-width="2.4"/><circle cx="54" cy="28" r="7" fill="${AMBER}" ${st} stroke-width="2.4"/><circle cx="74" cy="42" r="7" fill="${BLEU}" ${st} stroke-width="2.4"/><circle cx="30" cy="62" r="7" fill="#7CBF6A" ${st} stroke-width="2.4"/>`,
};
export const TOPIC_ICON_NAMES = Object.keys(TOPIC_ICONS);

// Tema (chave de BANK_TOPICS) → desenho.
export const BY_TOPIC = {
  avoir: 'topic-mala', etre: 'topic-cracha', avoir_etre: 'topic-balanca', comparatif: 'topic-balanca',
  fill_in: 'topic-lapis', numbers: 'topic-numeros', pronon: 'topic-boca', imperatif: 'topic-boca',
  articles: 'topic-jornal', genre: 'topic-jornal', partitifs: 'topic-queijo', negation: 'topic-non',
  questions: 'topic-pergunta', discours: 'topic-pergunta', prepositions: 'topic-lugar', possessifs: 'topic-bolsa',
  pronoms: 'topic-setas', passive: 'topic-setas', relatifs: 'topic-setas', connecteurs: 'topic-setas', pronominaux: 'topic-setas',
  passe: 'topic-ampulheta', pqp: 'topic-ampulheta', gerondif: 'topic-ampulheta',
  futur: 'topic-nuvem', conditionnel: 'topic-nuvem', subjonctif: 'topic-alvo',
  temps: 'topic-calendario', heure: 'topic-relogio',
  accord_pp: 'topic-lapis', faux_amis: 'topic-pergunta', imparfait_pc: 'topic-ampulheta', pronoms_y_en: 'topic-setas', si_hypo: 'topic-nuvem',
  argot: 'topic-boina', expressions: 'topic-boina', nuances: 'topic-boina', adjectifs: 'topic-paleta',
};

// Quadro suave do tema (48–64dp). No claro, a cor do tema bem leve; no escuro, um papel morno com um toque da cor,
// para o contorno escuro do desenho continuar legível (o desenho não muda entre os temas).
export function topicPlate(color, mode) {
  const c = /^#[0-9a-f]{6}$/i.test(color || '') ? color : '#0F4C5C';
  if (mode !== 'dark') return c + '26';
  const mix = (i) => Math.round(parseInt(c.slice(i, i + 2), 16) * 0.22 + parseInt('E4DACB'.slice(i - 1, i + 1), 16) * 0.78).toString(16).padStart(2, '0');
  return '#' + mix(1) + mix(3) + mix(5);
}

// Desenho do tema; sem desenho, o monograma (inicial em Fraunces, na tinta do app).
// night = contorno claro sobre quadro marinho (listas no tema escuro).
export function TopicIcon({ topic, name, title, size = 36, night }) {
  const key = name || BY_TOPIC[topic];
  const draw = TOPIC_ICONS[key];
  const xml = useMemo(() => (draw ? `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">${night ? nightInk(draw()) : draw()}</svg>` : null), [key, night]);
  if (!xml) {
    const letter = String(title || topic || '?').trim().replace(/^(les?|la|l'|l’|un|une|des|du|de la|à la|au)\s*/i, '').charAt(0).toUpperCase() || '?';
    return (
      <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={{ width: size, height: size, borderRadius: size / 2, borderWidth: 2.4, borderColor: O, backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center' }}>
        <Text style={{ fontFamily: fonts.display, fontSize: size * 0.52, lineHeight: size * 0.66, color: O }}>{letter}</Text>
      </View>
    );
  }
  return <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={{ width: size, height: size }}><SvgXml xml={xml} width={size} height={size} /></View>;
}

import React, { createContext, useContext, useMemo } from 'react';
import { useColorScheme, Easing, Platform } from 'react-native';

// Identidade "papel e tinta": papel creme, tinta escura, um azul de caneta-tinteiro
// como cor principal, tijolo para ofensiva/erro e mostarda (o bico do Canard) para recompensas.
// Nada de azul/roxo de template: cada cor tem um papel e aparece pouco.
export const palette = {
  navy: '#0B4A50', // bleu canard
  navyDark: '#083A3F',
  sky: '#0D5E64',
  skySoft: '#DCEBE8',
  red: '#B5442F', // brique
  redDark: '#8E3322',
  redSoft: '#F5E1DA',
  gold: '#E3AC3F', // moutarde
  goldDark: '#B9862A',
  goldSoft: '#F7EAD0',
  green: '#2F6F5A', // sauge
  greenDark: '#24564A',
  greenSoft: '#DDEAE2',
  coral: '#C2553F',
  coralDark: '#9C412F',
  coralSoft: '#F5E1DA',
  purple: '#6B3F63', // prune
  purpleSoft: '#EEE2EA',
  white: '#FFFFFF',
  cream: '#F6F2EA',
};

// Identidade "O pato tem um café" (dez. 2026, PDF "Identidade visual do Le Canard").
// Cor-assinatura: o rouge bistrot do toldo e do lenço (`accent`, e o botão primário). O bleu canard desce para tinta
// (`primary`/`link`/`icon`/`ink`: link, ícone, placa, progresso secundário). Âmbar é recompensa (XP, ofensiva, marco).
// Verde só em acerto e em cena desenhada. Escuro = noite em Paris: marinho com luz de café, nunca verde
// (em todo fundo escuro o canal azul é maior que o verde).
// Os NOMES dos tokens não mudam: nenhuma tela precisa ser reescrita por causa de cor.
const light = {
  mode: 'light',
  bg: '#FBF3E4', // papel creme quente
  surface: '#FFFDF7', // cartão
  surface2: '#F1E4CC', // campo, trilho, prato de cena
  surface3: '#E6D5B5',
  border: '#ECDFC6',
  borderStrong: '#CDBB98',
  inputBorder: '#857865', // contorno de campo: ≥ 3:1 no papel e no cartão (WCAG 1.4.11)
  text: '#1D1A16', // tinta quente, 15,7:1 no papel
  text2: '#5A5148', // 7,0:1
  text3: '#6C6153', // 4,8:1 no prato, 5,5:1 no papel (metadado)
  link: '#0F4C5C', // bleu canard como tinta
  icon: '#0F4C5C',
  successText: '#1F7A4D',
  goldText: '#8A5A00',
  // Chama e XP como TEXTO (número da ofensiva, "+20 XP"): ≥ 4.5:1 no papel e no branco. streak/xp seguem para ícones.
  streakText: '#A9440B',
  xpText: '#8A5A00', // âmbar escuro: 5,4:1
  warnSoft: '#FBEFD3', // âmbar suave (palavra tocada na leitura)
  primary: '#0F4C5C', // bleu canard: link, ícone, placa, progresso secundário (8,6:1 no papel)
  primaryDark: '#0B3A47',
  primarySoft: '#DDE8EA',
  onPrimary: '#FFFDF7',
  accent: '#C93B2E', // rouge bistrot: botão primário, "você está aqui", toldo, lenço, carimbo
  onAccent: '#FFF6E9', // 4,7:1 sobre o rouge
  accentSoft: '#F9E3DC', // botão secundário tonal rouge
  // Verde e vermelho também viram texto ("Resposta certa", palavras da pronúncia): ≥ 4.5:1 no branco e no papel.
  success: '#1F7A4D', // 4,8:1
  successSoft: '#E0F1E6',
  error: '#B42A38', // 5,7:1 (erro tem o vermelho dele, mais fechado que o rouge)
  errorSoft: '#F8E3E3',
  gold: '#FFB03A', // âmbar de recompensa (forma); texto usa xpText/goldText
  goldSoft: '#FBEFD3',
  sky: '#0F4C5C',
  skySoft: '#DDE8EA',
  streak: '#C4511A', // chama
  xp: '#FFB03A', // âmbar de recompensa
  heart: '#D8434B',
  hero: '#14213D', // tinta azul-marinho: lição do dia, abertura e fim da aula (nos dois temas)
  heroText: '#FFF6E9', // 13,9:1 no marinho
  heroText2: 'rgba(255,246,233,0.80)',
  heroTrack: 'rgba(255,246,233,0.22)',
  heroLine: 'rgba(255,246,233,0.10)',
  // Véus sobre o marinho da lição e sobre o bleu canard (chip, brilho da barra, luz do cartão).
  heroChip: 'rgba(255,255,255,0.14)',
  heroChipPressed: 'rgba(255,255,255,0.25)',
  heroGlow: ['rgba(255,255,255,0.10)', 'rgba(255,255,255,0)'],
  barShine: 'rgba(255,255,255,0.28)',
  liftShadow: '0px 16px 40px -16px rgba(0,0,0,0.35)', // cartaz e celebração
  currentRing: 'rgba(201,59,46,0.22)', // anel de "você está aqui"
  textRgb: '29,26,22',
  ink: '#0F4C5C',
  inkRgb: '15,76,92',
  onInk: '#FFFDF7',
  line: '#ECDFC6',
  hairline: 'rgba(29, 26, 22, 0.09)', // contorno de cartão
  pressed: 'rgba(29, 26, 22, 0.05)', // véu de toque sobre superfícies
  shadowRgb: '29, 26, 22',
  shadow: 'rgba(29, 26, 22, 0.08)',
  accentText: '#B02E22', // rouge como texto pequeno: 5,8:1 no papel
  overlay: 'rgba(20, 16, 12, 0.5)',
  // Superfície de gaveta, diálogo e comemoração (acima de tudo).
  raised: '#FFFDF7',
  raisedBorder: 'transparent',
  scrim: 'rgba(0,0,0,0.6)', // fundo de modal: preto 60% desde o primeiro frame
  // Botão desabilitado: visível (3:1 contra o fundo) e com texto legível (≥ 4,5:1), só sem a cor da ação.
  disabledBg: '#6E6A62',
  disabledFg: '#FFFFFF',
  progressTrack: '#BBA882', // trilho da barra de progresso
  sceneBg: '#F1E4CC', // fundo de cena sem cenário (prato de papel no claro)
  halo: 'rgba(255,176,58,0.0)', // halo âmbar atrás do pato: só no escuro
  tabBar: '#FFFDF7',
  tabActive: '#B02E22', // aba ativa em rouge ("você está aqui")
  tabPill: '#F9E3DC',
  statusBar: 'dark',
  btn: {
    primary: { bg: '#C93B2E', ledge: '#9E2A20', fg: '#FFF6E9' }, // rouge, borda inferior 3dp
    secondary: { bg: '#F9E3DC', ledge: '#EBC9BE', fg: '#B02E22' }, // tonal rouge suave
    inverse: { bg: '#FFF6E9', ledge: '#E6D5B5', fg: '#14213D' },
    accent: { bg: '#C93B2E', ledge: '#9E2A20', fg: '#FFF6E9' },
    success: { bg: '#1F7A4D', ledge: '#17603C', fg: '#FFFFFF' },
    danger: { bg: '#B42A38', ledge: '#8F212C', fg: '#FFFFFF' },
    gold: { bg: '#C93B2E', ledge: '#9E2A20', fg: '#FFF6E9' },
    error: { bg: '#B42A38', ledge: '#8F212C', fg: '#FFFFFF' },
  },
};

const dark = {
  mode: 'dark',
  bg: '#0E1526', // tinta azul-marinho profunda
  surface: '#182238', // cartão
  surface2: '#222F4A', // campo e trilho
  surface3: '#2B3A5A',
  border: '#26324D',
  borderStrong: '#3A4A6E',
  inputBorder: '#7180A3',
  text: '#F4EFE6', // creme: 15,9:1 no fundo
  text2: '#B9C2D6', // 10,2:1
  text3: '#97A2BC', // 4,8:1 na gaveta, 7:1 no fundo
  link: '#7FD1D8', // bleu canard claro, só link e ícone
  icon: '#7FD1D8',
  successText: '#5FD69A',
  goldText: '#FFC24D',
  streakText: '#FF9B5E',
  xpText: '#FFC24D',
  warnSoft: '#33282E', // âmbar apagado com o azul por cima do verde
  primary: '#7FD1D8', // 10,4:1; nunca fundo no escuro
  primaryDark: '#5FB8C2',
  primarySoft: '#1D3150', // fundo suave de marca: marinho, nunca verde
  onPrimary: '#0E1526',
  accent: '#FF7A59', // o mesmo rouge clareado para a noite
  onAccent: '#1D1206', // 7,1:1 nos dois sentidos
  accentSoft: '#3A2129',
  success: '#3DCB82', // 8,7:1
  successSoft: '#13261D', // único fundo verde: acerto
  error: '#FF7580', // 4,8:1 na gaveta, 7:1 no fundo
  errorSoft: '#3A1E28',
  gold: '#FFC24D', // âmbar aceso, luz de café: 11,3:1
  goldSoft: '#33282E',
  sky: '#7FD1D8',
  skySoft: '#1D3150',
  streak: '#FF7A2F',
  xp: '#FFC24D',
  heart: '#FF5A65',
  hero: '#14213D', // marinho da lição (um tom acima do fundo, com borda)
  heroText: '#F4EFE6',
  heroText2: 'rgba(244,239,230,0.80)',
  heroTrack: 'rgba(244,239,230,0.22)',
  heroLine: 'rgba(244,239,230,0.08)',
  // Véus sobre o marinho da lição e sobre o bleu canard (chip, brilho da barra, luz do cartão).
  heroChip: 'rgba(255,255,255,0.14)',
  heroChipPressed: 'rgba(255,255,255,0.25)',
  heroGlow: ['rgba(255,255,255,0.10)', 'rgba(255,255,255,0)'],
  barShine: 'rgba(255,255,255,0.28)',
  liftShadow: '0px 16px 40px -16px rgba(0,0,0,0.35)', // cartaz e celebração
  currentRing: 'rgba(255,122,89,0.25)',
  textRgb: '244,239,230',
  ink: '#7FD1D8',
  inkRgb: '127,209,216',
  onInk: '#0E1526',
  line: '#26324D',
  hairline: 'rgba(244, 239, 230, 0.09)', // no escuro a borda clara faz o papel da sombra
  pressed: 'rgba(244, 239, 230, 0.06)',
  shadowRgb: '0, 0, 0',
  shadow: 'rgba(0,0,0,0.4)',
  accentText: '#FF7A59',
  overlay: 'rgba(0, 0, 0, 0.65)',
  raised: '#263453', // gaveta, diálogo, celebração
  raisedBorder: '#34466B',
  scrim: 'rgba(0,0,0,0.6)',
  disabledBg: '#9AA3B8', // 7:1 contra o fundo, sem verde
  disabledFg: '#0E1526',
  progressTrack: '#3A4766',
  sceneBg: '#1B2A4A', // fundo de cena no escuro: marinho #14213D→#1B2A4A, nunca prato creme
  halo: 'rgba(255,194,77,0.22)', // halo âmbar atrás do pato
  tabBar: '#0B1120',
  tabActive: '#FF7A59', // aba ativa em rouge, nunca verde-água
  tabPill: '#2A1E22', // pílula quente
  statusBar: 'light',
  btn: {
    primary: { bg: '#FF7A59', ledge: '#D85E3F', fg: '#1D1206' },
    secondary: { bg: '#3A2129', ledge: '#2A171E', fg: '#FF9B82' },
    inverse: { bg: '#F4EFE6', ledge: '#D9D0C0', fg: '#14213D' },
    accent: { bg: '#FF7A59', ledge: '#D85E3F', fg: '#1D1206' },
    success: { bg: '#3DCB82', ledge: '#2EA56A', fg: '#0E1526' },
    danger: { bg: '#FF6B76', ledge: '#D9505B', fg: '#0E1526' },
    gold: { bg: '#FF7A59', ledge: '#D85E3F', fg: '#1D1206' },
    error: { bg: '#FF6B76', ledge: '#D9505B', fg: '#0E1526' },
  },
};


// As três cores da faixa tricolor (assinatura, aparece pequena no topo dos destaques)
export const tricolore = ['#2D5BD7', '#F5F1E8', '#E8473F'];

export const fonts = {
  // Títulos em Fraunces: serifa editorial, com cara de cartaz de Paris. É a voz do app.
  // A Fraunces itálica marca o francês; a Nunito fica para o texto corrido e os rótulos.
  display: 'Fraunces_700Bold',
  displaySemi: 'Fraunces_600SemiBold',
  displayItalic: 'Fraunces_600SemiBold_Italic',
  body: 'Nunito_500Medium',
  bodyRegular: 'Nunito_500Medium', // o 400 saiu: corpo é 500
  bodySemi: 'Nunito_600SemiBold',
  bodyBold: 'Nunito_700Bold',
  // Dois pesos de Nunito no app inteiro (Skill 2.0): 500 para ler, 700 para dar ênfase.
  // O 800 deixava botões e rótulos com cara de app infantil; bodyHeavy agora é o mesmo 700.
  bodyHeavy: 'Nunito_700Bold',
  // Número-herói (ofensiva, placar final): o único lugar do 800.
  stat: 'Nunito_800ExtraBold',
  // Letreiro (placa, estação, bilhete). A Barlow Condensed saiu: no máximo 2 famílias (Fraunces + Nunito).
  // As chaves ficam para não quebrar quem usa; agora apontam para a Nunito.
  sign: 'Nunito_700Bold',
  signSemi: 'Nunito_700Bold',
};

// ─── PARIS ────────────────────────────────────────────────
// A trilha é o metrô: cada unidade é uma linha com a cor de uma linha real do metrô de Paris;
// cada lição, uma estação. As cores são fixas nos dois temas (é sinalização, como na rua).
// Cor cheia de bloco grande (canhoto de bilhete, placa): no escuro mistura 22% com o fundo. Fica menos
// saturada e mais funda (Material: superfícies grandes não usam cor forte no escuro), sem mudar o tom; o branco
// em cima ganha contraste. No claro devolve a cor como está.
export function solidFor(t, hex, amt = 0.22) {
  if (!t || t.mode !== 'dark' || typeof hex !== 'string' || hex[0] !== '#') return hex;
  const p = (h) => [0, 2, 4].map((i) => parseInt(h.replace('#', '').slice(i, i + 2), 16));
  const a = p(hex), b = p(t.bg);
  return '#' + a.map((v, i) => Math.round(v * (1 - amt) + b[i] * amt).toString(16).padStart(2, '0')).join('');
}
export const METRO = ['#FFCD00', '#003CA6', '#837902', '#CF009E', '#FF7E2E', '#6ECA97', '#FA9ABA', '#E19BDF', '#B6BD00', '#C9910D', '#704B1C', '#007852', '#6EC4E8', '#62259D'];
// Texto sobre a cor da linha: escuro nas linhas claras, branco nas escuras (contraste ≥ 4.5:1).
export function onLine(hex) {
  const h = hex.replace('#', '');
  const [r, g, b] = [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16) / 255).map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  const L = 0.2126 * r + 0.7152 * g + 0.0722 * b;
  return (1.05) / (L + 0.05) >= 4.5 ? '#FFFFFF' : '#14181F';
}
// Placa de rua de Paris: esmalte azul, filete branco por dentro, moldura verde.
// Letreiro de plataforma: fundo grafite, texto branco, minutos em âmbar. Fixo nos dois temas.
export const BOARD = { bg: '#12171E', band: '#1B222C', edge: '#2A3340', text: '#F5F3EE', dim: '#A9B1BC', amber: '#FFB81C', track: '#3A4452' };
export const PLAQUE = { bg: '#1F3A5F', frame: '#14213D', line: 'rgba(255,255,255,0.92)', text: '#FFFFFF', text2: 'rgba(255,255,255,0.86)' };

// Botões e campos usam `btn` (14): retângulo macio, não pílula. Destaques usam `xl` (28).
// Escala única 8 · 12 · 16 · 24 · pílula (Le Canard 3.0). Chaves antigas mantidas como apelidos.
// Tamanhos de fonte (roadmap 2.5/2.7): nenhuma tela escreve número solto; usa um destes nomes.
// A escala base é 12 · 14 · 16 · 20 · 24 · 32; os intermediários existem por motivo registrado (13 metadado,
// 15 rótulo de botão pequeno, 17/18 francês corrido, 22 opção de exercício, 28 enunciado, 36+ arte/números grandes).
export const fs = { x11: 12, // nada abaixo de 12 (identidade): a chave antiga aponta para 12
   xs: 12, meta: 13, sm: 14, btn: 15, md: 16, fr: 17, read: 18, lg: 20, opt: 22, xl: 24, frq: 26, prompt: 28, num: 30, xxl: 32, intro: 34, hero: 36, big: 40, score: 44, huge: 46, stat: 48, giant: 56, max: 60 };

export const radius = { xs: 8, sm: 8, md: 12, btn: 12, lg: 16, xl: 24, pill: 999, full: 999 };
// Números alinhados (XP, dias, placar, %): use em qualquer Text que mostre número.
export const tnum = { fontVariant: ['tabular-nums'] };
export const space = (n) => n * 4;
// Texto legível sobre uma cor de fundo qualquer: branco se passar 4.5:1, senão tinta escura.
export function readableOn(hex, fallback = '#FFFFFF') {
  const m = /^#?([0-9a-f]{6})$/i.exec(String(hex || '').trim());
  if (!m) return fallback;
  const n = parseInt(m[1], 16);
  const lin = (c) => { c /= 255; return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4); };
  const L = 0.2126 * lin((n >> 16) & 255) + 0.7152 * lin((n >> 8) & 255) + 0.0722 * lin(n & 255);
  return 1.05 / (L + 0.05) >= 4.5 ? '#FFFFFF' : '#1C1F1D';
}

// Área mínima de toque (Android 48dp / iOS 44pt). Use com hitSlop quando o visual for menor.
export const minTouch = 48;

// Escala tipográfica única: o componente <T v="..."> lê daqui.
export const type = {
  // Identidade "francês é o maior texto da tela" (PDF, Tipografia): Fraunces e Nunito ficam, muda a hierarquia.
  // Título de aba Fraunces 700 32 (30–36) com o francês em itálico 16 acima · saudação 30 (28–34) · título de cartão
  // Fraunces 600 20 (20–24) · número-herói 40 (36–48, teto 44 fora de celebração) · botão Nunito 700 16 (15–17) ·
  // corpo Nunito 500 16/24 · metadado 600 13 · nada abaixo de 12. Frase em francês: Fraunces itálico 28 (24–32).
  tabTitle: { fontFamily: fonts.display, fontSize: 32, lineHeight: 38, letterSpacing: -0.6 },
  greeting: { fontFamily: fonts.display, fontSize: 30, lineHeight: 36, letterSpacing: -0.5 },
  screenTitle: { fontFamily: fonts.display, fontSize: 24, lineHeight: 30, letterSpacing: -0.4 },
  sectionTitle: { fontFamily: fonts.display, fontSize: 20, lineHeight: 26, letterSpacing: -0.2 },
  cardTitle: { fontFamily: fonts.displaySemi, fontSize: 20, lineHeight: 26, letterSpacing: -0.2 },
  button: { fontFamily: fonts.bodyBold, fontSize: 16, lineHeight: 22 },
  heroStat: { fontFamily: fonts.stat, fontSize: 40, lineHeight: 46, fontVariant: ['lining-nums', 'tabular-nums'] },
  // Apelidos antigos, agora na escala nova (o componente <T v="..."> e as telas continuam funcionando).
  display: { fontFamily: fonts.display, fontSize: 24, lineHeight: 30, letterSpacing: -0.4 },
  h1: { fontFamily: fonts.display, fontSize: 24, lineHeight: 30, letterSpacing: -0.4 },
  h2: { fontFamily: fonts.display, fontSize: 20, lineHeight: 26, letterSpacing: -0.2 },
  h3: { fontFamily: fonts.bodyBold, fontSize: 16, lineHeight: 22 },
  title: { fontFamily: fonts.bodyBold, fontSize: 16, lineHeight: 22 },
  body: { fontFamily: fonts.body, fontSize: 16, lineHeight: 24 },
  bodyBold: { fontFamily: fonts.bodyBold, fontSize: 16, lineHeight: 24 },
  small: { fontFamily: fonts.body, fontSize: 14, lineHeight: 20 },
  label: { fontFamily: fonts.bodyBold, fontSize: 14, lineHeight: 20 },
  caption: { fontFamily: fonts.bodySemi, fontSize: 12, lineHeight: 16 },
  fr: { fontFamily: fonts.displayItalic, fontSize: 20, lineHeight: 26 },
  frBig: { fontFamily: fonts.displayItalic, fontSize: 28, lineHeight: 34, letterSpacing: -0.3 }, // frase do exercício: o maior texto
  // Leitura longa em francês (leitor de histórias): serifa 18/28.
  reading: { fontFamily: fonts.displaySemi, fontSize: 18, lineHeight: 28 },
  num: { fontFamily: fonts.display, fontSize: 20, lineHeight: 24, letterSpacing: -0.2, fontVariant: ['lining-nums', 'tabular-nums'] },
  // Rótulo pequeno acima de título: maiúsculo e discreto.
  eyebrow: { fontFamily: fonts.bodyBold, fontSize: 12, lineHeight: 16, letterSpacing: 0.8, textTransform: 'uppercase' },
  meta: { fontFamily: fonts.bodySemi, fontSize: 13, lineHeight: 18 },
};

// Tamanho do texto do app (A / A+ / A++, Configurações → Aparência). Vale para TODO texto que usa os tokens
// `type.*` (kit, telas novas), não só o componente <T>: os tamanhos-base ficam guardados e são multiplicados.
const TYPE_BASE = JSON.parse(JSON.stringify(type));
let textScaleNow = 1;
export function applyTextScale(k = 1) {
  if (k === textScaleNow) return;
  textScaleNow = k;
  Object.keys(TYPE_BASE).forEach((key) => {
    const b = TYPE_BASE[key];
    type[key].fontSize = Math.round(b.fontSize * k);
    if (b.lineHeight) type[key].lineHeight = Math.round(b.lineHeight * k);
  });
}
export const textScale = () => textScaleNow;

// Seis tons de tinta que se repetem pela trilha: variam sem virar arco-íris.
// Todas passam 4.5:1 com texto branco (o cartão da unidade e o “Continuar” usam branco por cima).
// A trilha não muda de cor por unidade: tudo é tinta, e a cor de ação marca só onde você está.
const unitInk = { main: '#0F4C5C', soft: '#DDE8EA', dark: '#0B3A47' };
export const unitColors = [unitInk, unitInk, unitInk, unitInk, unitInk, unitInk];

// ─── TOKENS PRÓPRIOS (Le Canard 3, 3 e 6.2) ────────────────
// Cores que não são de interface e por isso não mudam com o tema: identidade de categoria, de divisão,
// de habilidade, marcas de terceiros, o cartão de mostrar frase e confete. Ficam aqui, com nome por papel,
// para nenhuma tela declarar hex. Interface (fundo, texto, ação, feedback) continua nas paletas light/dark.
export const ART = {
  // Fundo escuro fixo de selo/ícone cheio com ícone branco por cima (canhoto de bilhete).
  solid: { brand: '#0F4C5C', success: '#2F7A45', xp: '#94620F', streak: '#B5442F', error: '#B3261E', neutral: '#5B6470' },
  onSolid: '#FFFFFF',
  // Categorias de treino da unidade, habilidades do gráfico e divisões do Clube.
  practice: { vocab: '#8A5A14', listen: '#22606B', write: '#2F6F5A', grammar: '#0F4C5C', speak: '#B5442F', dialog: '#6B3F63', mix: '#9E3D5B' },
  skill: { xp: '#8A5A14', listen: '#22606B', written: '#3D7A4E', spoken: '#B5442F', lessons: '#0F4C5C', stories: '#6B3F63' },
  league: { bronze: '#B87333', prata: '#9A9284', ouro: '#8A5A14', safira: '#26407A', rubi: '#E11D48', eiffel: '#26407A' },
  // Pares (escuro, claro) dos atalhos coloridos da home: o escuro no tema claro, o claro no escuro.
  tones: { blue: ['#0F4C5C', '#7FD1D8'], teal: ['#17736B', '#6FD3C6'], green: ['#2F7A45', '#86D69B'], coral: ['#C2462E', '#FF9A85'], ocre: ['#94620F', '#F2C36B'], plum: ['#7A3F8C', '#D49BE6'] },
  // Carimbo VALIDÉ e selo de marco: tinta rouge (cor-assinatura).
  stamp: { light: '#C93B2E', dark: '#FF7A59' },
  // Toldo do café (Awning): faixas rouge e creme; no escuro, mais baixas para não acender demais.
  awning: { light: ['#C93B2E', '#FFF6E9'], dark: ['#B23A2C', '#E8DCC4'], ink: '#2E2723' },
  // Cartão "mostrar a frase para alguém": sempre claro, como papel, nos dois temas.
  poster: { bg: '#FFFDF8', text: '#14130F', muted: '#6B655C' },
  // Marcas de terceiros (cor oficial do serviço), prato do avatar do pato e bandeira.
  brands: { youtube: '#B5442F', spotify: '#1DB954' },
  duckPlate: '#F4EFE6',
  flagWhite: '#FFFFFF',
  confetti: ['#C93B2E', '#FFF6E9', '#FFB03A', '#FF7A59', '#FFC24D'], // só faixas rouge, creme e âmbar
};

// Interruptor no navegador e no app de PC: sem isto a bolinha ligada sai verde (padrão do react-native-web).
export const WEB_THUMB = Platform.OS === 'web' ? { activeThumbColor: ART.onSolid } : null;

// Paletas cruas, para o que roda antes do tema (o esqueleto de abertura).
export const palettes = { light, dark };

const ThemeCtx = createContext(light);

export function ThemeProvider({ preference = 'light', children }) {
  const system = useColorScheme();
  const value = useMemo(() => {
    const m = preference === 'system' ? (system === 'dark' ? 'dark' : 'light') : preference;
    return m === 'dark' ? dark : light;
  }, [preference, system]);
  return <ThemeCtx.Provider value={value}>{children}</ThemeCtx.Provider>;
}

export const useTheme = () => useContext(ThemeCtx);

// Sombra quase imperceptível: a separação vem do espaço e da cor da superfície, não de sombra borrada.
export function shadow() {
  return {}; // legado: use elevation(t, n)
}

// ─── ELEVAÇÃO ─────────────────────────────────────────────
// Três níveis, sempre com luz de cima: 0 = chapado no fundo; 1 = cartão (contorno fino + sombra curta em duas camadas);
// 2 = o que flutua (folha, segmento ativo, barra fixa). No escuro a sombra some e o contorno claro faz o trabalho.
// Minimalista: superfícies chapadas. Nível 1 = só um fio de contorno (nada de sombra em cartão comum);
// nível 2 (gaveta, diálogo, botão flutuante) = uma sombra bem suave. Quem separa é o espaço, não a sombra.
export function elevation(t, level = 1) {
  if (!level) return null;
  const border = { borderWidth: 1, borderColor: t.hairline };
  if (level < 2) return border;
  if (t.mode === 'dark') return { ...border, boxShadow: '0px 12px 32px -12px rgba(0,0,0,0.6)' };
  return { ...border, boxShadow: `0px 8px 24px -12px rgba(${t.shadowRgb},0.18)` };
}

// ─── MOVIMENTO ────────────────────────────────────────────
// Durações e curvas únicas (PDF de identidade, Movimento): toque 100–140 · entrada de componente 200–280 (base 240) ·
// cascata 45 por item, teto 300 · barra e anel 360–520 (slow 360, só transform) · carimbo 220–300 · pulinho 320–420.
// Entrar desacelera, sair acelera, dentro da tela usa a padrão. Nada em loop infinito; Animated, sem Reanimated.
export const motion = {
  instant: 100, // toque, troca de ícone
  fast: 120, // estados de componente
  base: 240, // componentes que entram
  slow: 360, // telas, painéis
  stagger: 45, // atraso entre itens de uma cascata
  standard: Easing.bezier(0.2, 0, 0, 1),
  enter: Easing.bezier(0.05, 0.7, 0.1, 1),
  exit: Easing.bezier(0.3, 0, 0.8, 0.15),
  // Mola curta e firme para o toque: volta rápido, sem quicar.
  spring: { speed: 28, bounciness: 0 },
};

// Raios aninhados: raio de dentro = raio de fora − espaço entre eles (nunca o mesmo raio dentro e fora).
export const inner = (outer, gap) => Math.max(4, outer - gap);

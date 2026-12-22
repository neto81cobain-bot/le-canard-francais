import React, { createContext, useContext, useMemo } from 'react';
import { useColorScheme, Easing } from 'react-native';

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

// Repaginada "Bleu canard" (dez. 2026).
// Assinatura: o azul-petróleo que os franceses chamam de "bleu canard" (a cor da cabeça do pato) como cor dominante,
// papel creme como fundo, a Fraunces (serifa com personalidade) em todos os títulos e uma textura de ondas nos destaques.
// Papéis fixos: canard = ação e progresso; bico laranja = onde você está agora (lição atual); chama = ofensiva;
// ouro = XP; verde = acerto; tijolo = erro. Nada de cor "porque sim".
const light = {
  mode: 'light',
  bg: '#F3EFE6',
  surface: '#FFFDF8',
  surface2: '#E9E3D6',
  surface3: '#DDD5C5',
  border: '#E3DCCD',
  borderStrong: '#C9BFAC',
  inputBorder: '#857C6B', // contorno de campo: 3.4:1 no papel, 3.8:1 no branco (WCAG 1.4.11)
  text: '#10292C', // 13:1 no papel
  text2: '#3F5457', // 7:1
  text3: '#566768', // 4.9:1 no papel, 4.6:1 no campo
  link: '#0D5E64',
  icon: '#0D5E64',
  successText: '#1F7A4D',
  goldText: '#8A5A00',
  // Chama e XP como TEXTO (número da ofensiva, "+20 XP"): ≥ 4.5:1 no papel e no branco. streak/xp seguem para ícones (3:1).
  streakText: '#A9440B', // 5.2:1 no papel
  xpText: '#8A5A00',
  warnSoft: '#FBEBD6',
  primary: '#0D5E64', // bleu canard: botão principal, 7.4:1 com o texto creme
  primaryDark: '#0B4A50',
  primarySoft: '#DCEBE8',
  onPrimary: '#FFFDF8',
  accent: '#F39A3D', // bico do Canard: só a lição atual e o "você está aqui"
  onAccent: '#1E1206',
  // Verde e vermelho também viram texto ("Resposta certa", palavras da pronúncia): ≥ 4.5:1 no branco, no papel e no fundo suave.
  success: '#1F7A4D',
  successSoft: '#E0F1E6',
  error: '#B42A38',
  errorSoft: '#F8E3E3',
  gold: '#E0A000',
  goldSoft: '#FBEFD3',
  sky: '#0D5E64',
  skySoft: '#DCEBE8',
  streak: '#C4511A', // chama: 4:1 no papel (ícone que informa pede 3:1)
  xp: '#9C6B00', // 4.6:1 no branco
  heart: '#D8434B',
  hero: '#0B4A50',
  heroText: '#F6F1E6', // 8.8:1 no canard
  heroText2: 'rgba(246,241,230,0.78)',
  heroTrack: 'rgba(246,241,230,0.2)',
  heroLine: 'rgba(246,241,230,0.10)',
  ink: '#0D5E64',
  inkRgb: '13,94,100',
  onInk: '#FFFDF8',
  line: '#E3DCCD',
  hairline: 'rgba(16, 41, 44, 0.09)', // contorno de cartão: some no papel, desenha a borda no branco
  pressed: 'rgba(16, 41, 44, 0.05)', // véu de toque sobre superfícies
  shadowRgb: '16, 41, 44',
  shadow: 'rgba(16, 41, 44, 0.08)',
  accentText: '#A4500C', // laranja escurecido para texto pequeno (5:1 no papel)
  overlay: 'rgba(8, 24, 26, 0.5)',
  // Superfície de gaveta, diálogo e comemoração (acima de tudo). No claro a sombra separa; no escuro, não há
  // sombra visível, então a elevação vem de um tom mais claro + borda (Material 3: mais alto = mais claro).
  raised: '#FFFDF8',
  raisedBorder: 'transparent',
  scrim: 'rgba(0,0,0,0.6)', // fundo de modal: preto 60% desde o primeiro frame (cap. 3)
  // Botão desabilitado: visível (3:1 contra o fundo) e com texto legível, só sem a cor da ação.
  disabledBg: '#6E6A62', // 4,7:1 contra o fundo
  disabledFg: '#FFFFFF', // 5,4:1
  progressTrack: '#B8AE9A', // trilho da barra de progresso: visível contra o fundo, sem competir com o preenchimento
  tabBar: '#FFFDF8',
  tabActive: '#0D5E64',
  tabPill: '#DCEBE8',
  statusBar: 'dark',
  btn: {
    primary: { bg: '#0D5E64', ledge: '#0B4A50', fg: '#FFFDF8' },
    inverse: { bg: '#F6F1E6', ledge: '#E3DCCD', fg: '#0B4A50' },
    accent: { bg: '#F39A3D', ledge: '#D9802A', fg: '#1E1206' },
    success: { bg: '#1F7A4D', ledge: '#17603C', fg: '#FFFFFF' },
    danger: { bg: '#B42A38', ledge: '#8F212C', fg: '#FFFFFF' },
    gold: { bg: '#0D5E64', ledge: '#0B4A50', fg: '#FFFDF8' },
    error: { bg: '#B42A38', ledge: '#8F212C', fg: '#FFFFFF' },
  },
};

const dark = {
  mode: 'dark',
  bg: '#0D1415',
  surface: '#152022',
  surface2: '#1C2B2D',
  surface3: '#273739',
  border: '#22302F',
  borderStrong: '#354546',
  inputBorder: '#6E8382',
  text: '#EEF1EC',
  text2: '#B5C2C0',
  text3: '#9FB3AB',
  link: '#8EDCD8',
  icon: '#74CFCB',
  successText: '#5FD69A',
  goldText: '#FFC94D',
  streakText: '#FF9B5E',
  xpText: '#FFC94D',
  warnSoft: '#2A2216',
  primary: '#74CFCB', // canard clareado: no escuro a cor saturada "vibra"
  primaryDark: '#5BB8B4',
  primarySoft: '#173638',
  onPrimary: '#062224',
  accent: '#FFA24C',
  onAccent: '#1E1206',
  success: '#3DCB82',
  successSoft: '#13261D',
  error: '#FF6B76',
  errorSoft: '#33191D',
  gold: '#FFC23D',
  goldSoft: '#2A2416',
  sky: '#74CFCB',
  skySoft: '#173638',
  streak: '#FF7A2F',
  xp: '#FFC23D',
  heart: '#FF5A65',
  hero: '#11393D',
  heroText: '#F1EEE4',
  heroText2: 'rgba(241,238,228,0.78)',
  heroTrack: 'rgba(241,238,228,0.2)',
  heroLine: 'rgba(241,238,228,0.08)',
  ink: '#74CFCB',
  inkRgb: '116,207,203',
  onInk: '#062224',
  line: '#22302F',
  hairline: 'rgba(238, 241, 236, 0.08)', // no escuro a borda clara faz o papel da sombra
  pressed: 'rgba(238, 241, 236, 0.06)',
  shadowRgb: '0, 0, 0',
  shadow: 'rgba(0,0,0,0.4)',
  accentText: '#FFA24C',
  overlay: 'rgba(0, 0, 0, 0.65)',
  raised: '#1F2E30',
  raisedBorder: '#33464A',
  scrim: 'rgba(0,0,0,0.6)', // fundo de modal: preto 60% desde o primeiro frame (cap. 3)
  // Botão desabilitado: visível (3:1 contra o fundo) e com texto legível, só sem a cor da ação.
  disabledBg: '#9AA6A4', // 7,4:1 contra o fundo
  disabledFg: '#0D1415', // 7,4:1
  progressTrack: '#3F5152', // trilho da barra de progresso: visível contra o fundo, sem competir com o preenchimento
  tabBar: '#111A1B',
  tabActive: '#8EDCD8',
  tabPill: '#173638',
  statusBar: 'light',
  btn: {
    primary: { bg: '#74CFCB', ledge: '#5BB8B4', fg: '#062224' },
    inverse: { bg: '#F1EEE4', ledge: '#D5D1C6', fg: '#0B3A3E' },
    accent: { bg: '#FFA24C', ledge: '#E58A35', fg: '#1E1206' },
    success: { bg: '#3DCB82', ledge: '#2EA56A', fg: '#0D1415' },
    danger: { bg: '#FF6B76', ledge: '#D9505B', fg: '#0D1415' },
    gold: { bg: '#74CFCB', ledge: '#5BB8B4', fg: '#062224' },
    error: { bg: '#FF6B76', ledge: '#D9505B', fg: '#0D1415' },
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
export const PLAQUE = { bg: '#1F3A5F', frame: '#2F5D46', line: 'rgba(255,255,255,0.92)', text: '#FFFFFF', text2: 'rgba(255,255,255,0.86)' };

// Botões e campos usam `btn` (14): retângulo macio, não pílula. Destaques usam `xl` (28).
// Escala única 8 · 12 · 16 · 24 · pílula (Le Canard 3.0). Chaves antigas mantidas como apelidos.
// Tamanhos de fonte (roadmap 2.5/2.7): nenhuma tela escreve número solto; usa um destes nomes.
// A escala base é 12 · 14 · 16 · 20 · 24 · 32; os intermediários existem por motivo registrado (13 metadado,
// 15 rótulo de botão pequeno, 17/18 francês corrido, 22 opção de exercício, 28 enunciado, 36+ arte/números grandes).
export const fs = { x11: 11, xs: 12, meta: 13, sm: 14, btn: 15, md: 16, fr: 17, read: 18, lg: 20, opt: 22, xl: 24, frq: 26, prompt: 28, num: 30, xxl: 32, intro: 34, hero: 36, big: 40, huge: 46, stat: 48, giant: 56, max: 60 };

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
  // Escala Le Canard 3.0: 12 · 14 · 16 · 20 · 24 · 32. Fraunces só em título de tela e de seção; o resto é Nunito
  // em dois pesos (500 ler, 700 ênfase), 600 só na legenda e 800 só no número-herói. Corpo 16/24 (iOS 17, Android 16).
  screenTitle: { fontFamily: fonts.display, fontSize: 24, lineHeight: 30, letterSpacing: -0.4 },
  sectionTitle: { fontFamily: fonts.display, fontSize: 20, lineHeight: 26, letterSpacing: -0.2 },
  cardTitle: { fontFamily: fonts.bodyBold, fontSize: 16, lineHeight: 22 },
  heroStat: { fontFamily: fonts.stat, fontSize: 32, lineHeight: 36, fontVariant: ['lining-nums', 'tabular-nums'] },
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
  frBig: { fontFamily: fonts.displayItalic, fontSize: 24, lineHeight: 30, letterSpacing: -0.2 },
  // Leitura longa em francês (leitor de histórias): serifa 18/28.
  reading: { fontFamily: fonts.displaySemi, fontSize: 18, lineHeight: 28 },
  num: { fontFamily: fonts.display, fontSize: 20, lineHeight: 24, letterSpacing: -0.2, fontVariant: ['lining-nums', 'tabular-nums'] },
  // Rótulo pequeno acima de título: maiúsculo e discreto.
  eyebrow: { fontFamily: fonts.bodyBold, fontSize: 12, lineHeight: 16, letterSpacing: 0.8, textTransform: 'uppercase' },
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
const unitInk = { main: '#0B4A50', soft: '#DCEBE8', dark: '#083A3F' };
export const unitColors = [unitInk, unitInk, unitInk, unitInk, unitInk, unitInk];

// ─── TOKENS PRÓPRIOS (Le Canard 3, 3 e 6.2) ────────────────
// Cores que não são de interface e por isso não mudam com o tema: identidade de categoria, de divisão,
// de habilidade, marcas de terceiros, o cartão de mostrar frase e confete. Ficam aqui, com nome por papel,
// para nenhuma tela declarar hex. Interface (fundo, texto, ação, feedback) continua nas paletas light/dark.
export const ART = {
  // Fundo escuro fixo de selo/ícone cheio com ícone branco por cima (canhoto de bilhete).
  solid: { brand: '#0B4A50', success: '#2F7A45', xp: '#94620F', streak: '#B5442F', error: '#B3261E', neutral: '#5B6470' },
  onSolid: '#FFFFFF',
  // Categorias de treino da unidade, habilidades do gráfico e divisões do Clube.
  practice: { vocab: '#8A5A14', listen: '#22606B', write: '#2F6F5A', grammar: '#0B4A50', speak: '#B5442F', dialog: '#6B3F63', mix: '#9E3D5B' },
  skill: { xp: '#8A5A14', listen: '#22606B', written: '#3D7A4E', spoken: '#B5442F', lessons: '#0B4A50', stories: '#6B3F63' },
  league: { bronze: '#B87333', prata: '#9A9284', ouro: '#8A5A14', safira: '#26407A', rubi: '#E11D48', eiffel: '#26407A' },
  // Pares (escuro, claro) dos atalhos coloridos da home: o escuro no tema claro, o claro no escuro.
  tones: { blue: ['#0D5E64', '#74CFCB'], teal: ['#17736B', '#6FD3C6'], green: ['#2F7A45', '#86D69B'], coral: ['#C2462E', '#FF9A85'], ocre: ['#94620F', '#F2C36B'], plum: ['#7A3F8C', '#D49BE6'] },
  // Carimbo VALIDÉ (tinta roxa de validador de metrô).
  stamp: { light: '#5B3E9E', dark: '#B9A3F0' },
  // Cartão "mostrar a frase para alguém": sempre claro, como papel, nos dois temas.
  poster: { bg: '#FFFDF8', text: '#14130F', muted: '#6B655C' },
  // Marcas de terceiros (cor oficial do serviço), prato do avatar do pato, QR do PIX e bandeira.
  brands: { youtube: '#B5442F', spotify: '#1DB954' },
  duckPlate: '#F4EFE6',
  qrBg: '#FFFFFF',
  qrFg: '#111111',
  flagWhite: '#FFFFFF',
  confetti: ['#0D5E64', '#F39A3D', '#E0A000', '#2F7A57', '#C2553F', '#F6F1E6', '#74CFCB'],
};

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
// Durações e curvas únicas (Material 3 / Skill 2.0). Entrar desacelera, sair acelera, dentro da tela usa a padrão.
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

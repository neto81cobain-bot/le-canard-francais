import React, { createContext, useContext, useMemo } from 'react';
import { useColorScheme } from 'react-native';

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
  shadow: 'rgba(16, 41, 44, 0.08)',
  overlay: 'rgba(8, 24, 26, 0.5)',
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
  text3: '#8C9B99',
  link: '#8EDCD8',
  icon: '#74CFCB',
  successText: '#5FD69A',
  goldText: '#FFC94D',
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
  shadow: 'rgba(0,0,0,0.4)',
  overlay: 'rgba(0, 0, 0, 0.65)',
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
  bodyRegular: 'Nunito_400Regular',
  bodySemi: 'Nunito_600SemiBold',
  bodyBold: 'Nunito_700Bold',
  bodyHeavy: 'Nunito_800ExtraBold',
};

// Botões e campos usam `btn` (16): retângulo macio, não pílula. Destaques usam `xl` (28).
export const radius = { sm: 8, md: 12, btn: 16, lg: 18, xl: 28, pill: 999 };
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
  h1: { fontFamily: fonts.display, fontSize: 34, lineHeight: 40, letterSpacing: -0.6 },
  h2: { fontFamily: fonts.display, fontSize: 26, lineHeight: 32, letterSpacing: -0.4 },
  h3: { fontFamily: fonts.display, fontSize: 21, lineHeight: 27, letterSpacing: -0.2 },
  title: { fontFamily: fonts.bodyHeavy, fontSize: 17, lineHeight: 23 },
  body: { fontFamily: fonts.body, fontSize: 16, lineHeight: 23 },
  bodyBold: { fontFamily: fonts.bodyBold, fontSize: 16, lineHeight: 23 },
  small: { fontFamily: fonts.bodySemi, fontSize: 14, lineHeight: 20 },
  caption: { fontFamily: fonts.bodyBold, fontSize: 13, lineHeight: 18 },
  label: { fontFamily: fonts.bodyBold, fontSize: 14, lineHeight: 19 },
  fr: { fontFamily: fonts.displayItalic, fontSize: 22, lineHeight: 30 },
  frBig: { fontFamily: fonts.displayItalic, fontSize: 28, lineHeight: 36 },
  num: { fontFamily: fonts.display, fontSize: 24, lineHeight: 28, fontVariant: ['lining-nums', 'tabular-nums'] },
  eyebrow: { fontFamily: fonts.bodyHeavy, fontSize: 12, lineHeight: 16, letterSpacing: 1.2 },
};

// Seis tons de tinta que se repetem pela trilha: variam sem virar arco-íris.
// Todas passam 4.5:1 com texto branco (o cartão da unidade e o “Continuar” usam branco por cima).
// A trilha não muda de cor por unidade: tudo é tinta, e a cor de ação marca só onde você está.
const unitInk = { main: '#0B4A50', soft: '#DCEBE8', dark: '#083A3F' };
export const unitColors = [unitInk, unitInk, unitInk, unitInk, unitInk, unitInk];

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
  return {}; // DESIGN.md: sem sombra. A separação vem do espaço e das linhas.
}

import React, { createContext, useContext, useMemo } from 'react';
import { useColorScheme } from 'react-native';

// Identidade "papel e tinta": papel creme, tinta escura, um azul de caneta-tinteiro
// como cor principal, tijolo para ofensiva/erro e mostarda (o bico do Canard) para recompensas.
// Nada de azul/roxo de template: cada cor tem um papel e aparece pouco.
export const palette = {
  navy: '#26407A', // encre (azul de tinta)
  navyDark: '#1B2F5C',
  sky: '#3F5C9C',
  skySoft: '#E4E8F1',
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

// Assinatura do Le Canard: azul da noite de Paris + o laranja do bico do pato.
// Laranja = ação (botão, progresso, aba ativa). Azul claro = ícones. Vermelho = ofensiva/vidas. Ouro = XP.
// O cartão de destaque ("hero") é azul noite em qualquer modo, com a faixa tricolor no topo.
// No escuro o fundo é um quase-preto neutro (nem azul, nem marrom): assim o azul do destaque aparece sem puxar para o amarelo.
const light = {
  mode: 'light',
  bg: '#F7F3EC',
  surface: '#FFFFFF',
  surface2: '#EFE9DF',
  surface3: '#E3DCCF',
  border: '#E8E1D5',
  borderStrong: '#CEC5B4',
  text: '#121A33',
  text2: '#454E68',
  text3: '#5E6780',
  link: '#2E4FC7',
  icon: '#2E4FC7',
  successText: '#1F7A4D',
  goldText: '#8A5A00',
  warnSoft: '#FFF1DC',
  primary: '#FF9F2E',
  primaryDark: '#E5861A',
  primarySoft: '#FFF1DC',
  onPrimary: '#1A1206',
  accent: '#FF9F2E',
  success: '#1F9D5C',
  successSoft: '#E1F4EA',
  error: '#D93D4A',
  errorSoft: '#FCE6E8',
  gold: '#E0A000',
  goldSoft: '#FFF3DA',
  sky: '#2E4FC7',
  skySoft: '#E8EDFB',
  streak: '#E8473F',
  xp: '#E0A000',
  heart: '#E5484D',
  hero: '#17244D',
  heroText: '#F7F3EC',
  heroText2: 'rgba(247,243,236,0.72)',
  heroTrack: 'rgba(255,255,255,0.16)',
  ink: '#2E4FC7',
  inkRgb: '46,79,199',
  onInk: '#FFFFFF',
  line: '#E8E1D5',
  shadow: 'rgba(18, 26, 51, 0.06)',
  overlay: 'rgba(10, 14, 28, 0.45)',
  tabBar: '#FFFFFF',
  tabActive: '#121A33',
  statusBar: 'dark',
  btn: {
    primary: { bg: '#FF9F2E', ledge: '#E5861A', fg: '#1A1206' },
    success: { bg: '#1F7A4D', ledge: '#17603C', fg: '#FFFFFF' },
    danger: { bg: '#C9303E', ledge: '#A42532', fg: '#FFFFFF' },
    gold: { bg: '#FF9F2E', ledge: '#E5861A', fg: '#1A1206' },
    error: { bg: '#C9303E', ledge: '#A42532', fg: '#FFFFFF' },
  },
};

const dark = {
  mode: 'dark',
  bg: '#0F1115',
  surface: '#191C22',
  surface2: '#22262E',
  surface3: '#2F343E',
  border: '#262A33',
  borderStrong: '#3B414D',
  text: '#F3F4F7',
  text2: '#B9BEC9',
  text3: '#8F95A2',
  link: '#AFC0FF',
  icon: '#8FA8FF',
  successText: '#5FD69A',
  goldText: '#FFC94D',
  warnSoft: '#2A2216',
  primary: '#FF9F2E',
  primaryDark: '#E5861A',
  primarySoft: '#2A2216',
  onPrimary: '#1A1206',
  accent: '#FF9F2E',
  success: '#3DCB82',
  successSoft: '#13261D',
  error: '#FF6B76',
  errorSoft: '#33191D',
  gold: '#FFC23D',
  goldSoft: '#2A2416',
  sky: '#8FA8FF',
  skySoft: '#1E2747',
  streak: '#FF5E54',
  xp: '#FFC23D',
  heart: '#FF5A65',
  hero: '#22357A',
  heroText: '#F3F4F7',
  heroText2: 'rgba(245,241,232,0.78)',
  heroTrack: 'rgba(255,255,255,0.18)',
  ink: '#7C9BFF',
  inkRgb: '124,155,255',
  onInk: '#0F1115',
  line: '#262A33',
  shadow: 'rgba(0,0,0,0.4)',
  overlay: 'rgba(0, 0, 0, 0.65)',
  tabBar: '#14161B',
  tabActive: '#F3F4F7',
  statusBar: 'light',
  btn: {
    primary: { bg: '#FF9F2E', ledge: '#E5861A', fg: '#1A1206' },
    success: { bg: '#3DCB82', ledge: '#2EA56A', fg: '#0F1115' },
    danger: { bg: '#FF6B76', ledge: '#D9505B', fg: '#0F1115' },
    gold: { bg: '#FF9F2E', ledge: '#E5861A', fg: '#1A1206' },
    error: { bg: '#FF6B76', ledge: '#D9505B', fg: '#0F1115' },
  },
};

// Cor de ação. Versão "laranja": o laranja do bico fica só no botão principal e na lição atual.
// Versão "azul": o azul da noite de Paris vira a cor de ação, sem laranja nenhum (o bico do pato continua laranja).
export const ACCENT = process.env.EXPO_PUBLIC_ACCENT === 'azul' ? 'azul' : 'laranja';
if (ACCENT === 'azul') {
  Object.assign(light, {
    primary: '#2D50D6', primaryDark: '#2141B5', primarySoft: '#E8EDFB', onPrimary: '#FFFFFF', accent: '#2D50D6',
    warnSoft: '#FFF3DA', link: '#2D50D6',
  });
  light.btn = { ...light.btn, primary: { bg: '#2D50D6', ledge: '#2141B5', fg: '#FFFFFF' }, gold: { bg: '#2D50D6', ledge: '#2141B5', fg: '#FFFFFF' } };
  Object.assign(dark, {
    primary: '#4A6CF0', primaryDark: '#3A58D0', primarySoft: '#1C2547', onPrimary: '#FFFFFF', accent: '#4A6CF0',
  });
  dark.btn = { ...dark.btn, primary: { bg: '#4A6CF0', ledge: '#3A58D0', fg: '#FFFFFF' }, gold: { bg: '#4A6CF0', ledge: '#3A58D0', fg: '#FFFFFF' } };
}

// As três cores da faixa tricolor (assinatura, aparece pequena no topo dos destaques)
export const tricolore = ['#3A63E0', '#F5F1E8', '#E8473F'];

export const fonts = {
  // Títulos em Nunito Black: arredondado e amigável, como os apps de idioma premium.
  // A Fraunces itálica fica só para as frases em francês.
  display: 'Nunito_900Black',
  displaySemi: 'Nunito_800ExtraBold',
  displayItalic: 'Fraunces_600SemiBold_Italic',
  body: 'Nunito_500Medium',
  bodyRegular: 'Nunito_400Regular',
  bodySemi: 'Nunito_600SemiBold',
  bodyBold: 'Nunito_700Bold',
  bodyHeavy: 'Nunito_800ExtraBold',
};

export const radius = { sm: 10, md: 14, lg: 20, xl: 24, pill: 999 };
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
  h1: { fontFamily: fonts.display, fontSize: 30, lineHeight: 36, letterSpacing: -0.3 },
  h2: { fontFamily: fonts.display, fontSize: 24, lineHeight: 30, letterSpacing: -0.2 },
  h3: { fontFamily: fonts.displaySemi, fontSize: 20, lineHeight: 26 },
  title: { fontFamily: fonts.bodyHeavy, fontSize: 17, lineHeight: 23 },
  body: { fontFamily: fonts.body, fontSize: 16, lineHeight: 23 },
  bodyBold: { fontFamily: fonts.bodyBold, fontSize: 16, lineHeight: 23 },
  small: { fontFamily: fonts.bodySemi, fontSize: 14, lineHeight: 20 },
  caption: { fontFamily: fonts.bodyBold, fontSize: 13, lineHeight: 18 },
  label: { fontFamily: fonts.bodyBold, fontSize: 14, lineHeight: 19 },
  fr: { fontFamily: fonts.displayItalic, fontSize: 22, lineHeight: 30 },
  frBig: { fontFamily: fonts.displayItalic, fontSize: 28, lineHeight: 36 },
  num: { fontFamily: fonts.bodyHeavy, fontSize: 22, lineHeight: 26, fontVariant: ['tabular-nums'] },
};

// Seis tons de tinta que se repetem pela trilha: variam sem virar arco-íris.
// Todas passam 4.5:1 com texto branco (o cartão da unidade e o “Continuar” usam branco por cima).
// A trilha não muda de cor por unidade: tudo é tinta, e a cor de ação marca só onde você está.
const unitInk = { main: '#17244D', soft: '#E8EDFB', dark: '#0F1836' };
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

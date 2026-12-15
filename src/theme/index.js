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

// Premium escuro-primeiro (referências: Headspace, Speak, CapWords).
// Fundo quase preto azulado, superfícies em degraus de luminância, um azul vivo como única cor de ação.
// Cores semânticas só onde têm significado: fogo da ofensiva, raio do XP, coração das vidas.
const light = {
  mode: 'light',
  bg: '#F5F4F0',
  surface: '#FFFFFF',
  surface2: '#EDECE7',
  surface3: '#E2E0DA',
  border: '#E6E4DE',
  borderStrong: '#CBC8BF',
  text: '#15171C',
  text2: '#4A4F5A',
  text3: '#666B76',
  link: '#2F5BEA',
  successText: '#1F7A4D',
  goldText: '#8A5A00',
  warnSoft: '#FFF3DA',
  primary: '#2F5BEA',
  primaryDark: '#2449C4',
  primarySoft: '#E6ECFD',
  onPrimary: '#FFFFFF',
  accent: '#2F5BEA',
  success: '#1F9D5C',
  successSoft: '#E1F4EA',
  error: '#D93D4A',
  errorSoft: '#FCE6E8',
  gold: '#E8A300',
  goldSoft: '#FFF3DA',
  sky: '#2F5BEA',
  skySoft: '#E6ECFD',
  streak: '#F26B1D',
  xp: '#E8A300',
  heart: '#E5484D',
  ink: '#2F5BEA',
  line: '#E6E4DE',
  shadow: 'rgba(21, 23, 28, 0.06)',
  overlay: 'rgba(10, 12, 16, 0.45)',
  tabBar: '#FFFFFF',
  tabActive: '#2F5BEA',
  statusBar: 'dark',
  btn: {
    primary: { bg: '#2F5BEA', ledge: '#2449C4', fg: '#FFFFFF' },
    success: { bg: '#1F7A4D', ledge: '#17603C', fg: '#FFFFFF' },
    danger: { bg: '#C9303E', ledge: '#A42532', fg: '#FFFFFF' },
    gold: { bg: '#2F5BEA', ledge: '#2449C4', fg: '#FFFFFF' },
    error: { bg: '#C9303E', ledge: '#A42532', fg: '#FFFFFF' },
  },
};

const dark = {
  mode: 'dark',
  bg: '#0E1014',
  surface: '#181B21',
  surface2: '#22262E',
  surface3: '#2D323B',
  border: '#262A32',
  borderStrong: '#3A404B',
  text: '#F2F2EF',
  text2: '#AAB0BA',
  text3: '#868C97',
  link: '#8AA6FF',
  successText: '#5FD69A',
  goldText: '#FFC94D',
  warnSoft: '#2A2416',
  primary: '#3A66F5', // branco por cima passa 4.5:1
  primaryDark: '#2B52D6',
  primarySoft: '#1C2540',
  onPrimary: '#FFFFFF',
  accent: '#8AA6FF',
  success: '#3DCB82',
  successSoft: '#14291F',
  error: '#FF6B76',
  errorSoft: '#341A1E',
  gold: '#FFC23D',
  goldSoft: '#2A2416',
  sky: '#8AA6FF',
  skySoft: '#1C2540',
  streak: '#FF8A3D',
  xp: '#FFC23D',
  heart: '#FF5A65',
  ink: '#5B82FF',
  line: '#262A32',
  shadow: 'rgba(0,0,0,0.4)',
  overlay: 'rgba(0, 0, 0, 0.65)',
  tabBar: '#12151A',
  tabActive: '#8AA6FF',
  statusBar: 'light',
  btn: {
    primary: { bg: '#3A66F5', ledge: '#2B52D6', fg: '#FFFFFF' },
    success: { bg: '#3DCB82', ledge: '#2EA56A', fg: '#0E1014' },
    danger: { bg: '#FF6B76', ledge: '#D9505B', fg: '#0E1014' },
    gold: { bg: '#3A66F5', ledge: '#2B52D6', fg: '#FFFFFF' },
    error: { bg: '#FF6B76', ledge: '#D9505B', fg: '#0E1014' },
  },
};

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
  label: { fontFamily: fonts.bodyHeavy, fontSize: 12, lineHeight: 16, letterSpacing: 0.8, textTransform: 'uppercase' },
  fr: { fontFamily: fonts.displayItalic, fontSize: 22, lineHeight: 30 },
  frBig: { fontFamily: fonts.displayItalic, fontSize: 28, lineHeight: 36 },
  num: { fontFamily: fonts.bodyHeavy, fontSize: 22, lineHeight: 26, fontVariant: ['tabular-nums'] },
};

// Seis tons de tinta que se repetem pela trilha: variam sem virar arco-íris.
// Todas passam 4.5:1 com texto branco (o cartão da unidade e o “Continuar” usam branco por cima).
// A trilha não muda de cor por unidade: tudo é tinta, e a cor de ação marca só onde você está.
const unitInk = { main: '#2F5BEA', soft: '#E6ECFD', dark: '#2449C4' };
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

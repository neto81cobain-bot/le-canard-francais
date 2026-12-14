import React, { createContext, useContext, useMemo } from 'react';
import { useColorScheme } from 'react-native';

export const palette = {
  navy: '#1E3A8A',
  navyDark: '#172E6E',
  sky: '#3B82F6',
  skySoft: '#DBEAFE',
  red: '#E63946',
  redDark: '#B92D38',
  redSoft: '#FDE2E4',
  gold: '#F4A261',
  goldDark: '#D9822B',
  goldSoft: '#FDEBD9',
  green: '#2A9D8F',
  greenDark: '#1F7A6F',
  greenSoft: '#D5F0EC',
  coral: '#EF6F6C',
  coralDark: '#D4504D',
  coralSoft: '#FDE4E3',
  purple: '#7C5CFC',
  purpleSoft: '#ECE7FF',
  white: '#FFFFFF',
  cream: '#FBF7F0',
};

const light = {
  mode: 'light',
  bg: '#FBF7F0',
  surface: '#FFFFFF',
  surface2: '#F4EFE6',
  surface3: '#EBE4D7',
  border: '#E7DFD0',
  borderStrong: '#D6CCB9',
  text: '#1F2937',
  text2: '#5B6472',
  text3: '#636B78', // ≥4.5:1 sobre bg, surface e surface2 (era #8C93A0, 2.9:1)
  link: '#1D4ED8', // texto clicável; o sky (#3B82F6) só passava 3.7:1
  successText: '#1B6E64',
  goldText: '#9A5710',
  warnSoft: '#FFF4DC',
  primary: palette.navy,
  primaryDark: palette.navyDark,
  primarySoft: '#E3E9F7',
  onPrimary: '#FFFFFF',
  accent: palette.red,
  success: palette.green,
  successSoft: palette.greenSoft,
  error: palette.coral,
  errorSoft: palette.coralSoft,
  gold: palette.gold,
  goldSoft: palette.goldSoft,
  sky: palette.sky,
  skySoft: palette.skySoft,
  shadow: 'rgba(31, 41, 55, 0.08)',
  overlay: 'rgba(15, 23, 42, 0.45)',
  tabBar: '#FFFFFF',
  statusBar: 'dark',
  // Cores dos botões 3D: cada par fundo/texto passa 4.5:1
  btn: {
    primary: { bg: palette.navy, ledge: palette.navyDark, fg: '#FFFFFF' },
    success: { bg: '#1F7A6F', ledge: '#165C53', fg: '#FFFFFF' },
    danger: { bg: '#D62F3D', ledge: palette.redDark, fg: '#FFFFFF' },
    gold: { bg: palette.gold, ledge: palette.goldDark, fg: '#3B2208' },
    error: { bg: '#BE3A37', ledge: '#962C2A', fg: '#FFFFFF' },
  },
};

const dark = {
  mode: 'dark',
  bg: '#0F172A',
  surface: '#1E293B',
  surface2: '#253248',
  surface3: '#2E3C55',
  border: '#334155',
  borderStrong: '#46566F',
  text: '#F1F5F9',
  text2: '#AAB6C8',
  text3: '#7A879B',
  link: '#60A5FA',
  successText: '#34B3A3',
  goldText: '#F6B27A',
  warnSoft: '#3B2A12',
  primary: '#3B82F6',
  primaryDark: '#2563EB',
  primarySoft: '#1E3A5F',
  onPrimary: '#FFFFFF',
  accent: '#F25C66',
  success: '#34B3A3',
  successSoft: '#123A37',
  error: '#F27F7C',
  errorSoft: '#3D1F23',
  gold: '#F6B27A',
  goldSoft: '#3A2A1A',
  sky: '#60A5FA',
  skySoft: '#1B2F4F',
  shadow: 'rgba(0,0,0,0.35)',
  overlay: 'rgba(0, 0, 0, 0.6)',
  tabBar: '#16213A',
  statusBar: 'light',
  btn: {
    primary: { bg: '#2563EB', ledge: '#1D4ED8', fg: '#FFFFFF' },
    success: { bg: '#34B3A3', ledge: '#23877A', fg: '#0B2420' },
    danger: { bg: '#F25C66', ledge: '#C2414B', fg: '#2A0E0E' },
    gold: { bg: '#F6B27A', ledge: '#D9822B', fg: '#3B2208' },
    error: { bg: '#F27F7C', ledge: '#D4504D', fg: '#2A0E0E' },
  },
};

export const fonts = {
  display: 'Fraunces_700Bold',
  displaySemi: 'Fraunces_600SemiBold',
  displayItalic: 'Fraunces_600SemiBold_Italic',
  body: 'Nunito_500Medium',
  bodyRegular: 'Nunito_400Regular',
  bodySemi: 'Nunito_600SemiBold',
  bodyBold: 'Nunito_700Bold',
  bodyHeavy: 'Nunito_800ExtraBold',
};

export const radius = { sm: 10, md: 14, lg: 20, xl: 28, pill: 999 };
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
  h1: { fontFamily: fonts.display, fontSize: 30, lineHeight: 36 },
  h2: { fontFamily: fonts.display, fontSize: 24, lineHeight: 30 },
  h3: { fontFamily: fonts.displaySemi, fontSize: 19, lineHeight: 25 },
  title: { fontFamily: fonts.bodyHeavy, fontSize: 17, lineHeight: 23 },
  body: { fontFamily: fonts.body, fontSize: 16, lineHeight: 23 },
  bodyBold: { fontFamily: fonts.bodyBold, fontSize: 16, lineHeight: 23 },
  small: { fontFamily: fonts.bodySemi, fontSize: 14, lineHeight: 20 },
  caption: { fontFamily: fonts.bodyBold, fontSize: 13, lineHeight: 18 },
  label: { fontFamily: fonts.bodyHeavy, fontSize: 12, lineHeight: 16, letterSpacing: 1.1, textTransform: 'uppercase' },
  fr: { fontFamily: fonts.displayItalic, fontSize: 22, lineHeight: 30 },
  frBig: { fontFamily: fonts.displayItalic, fontSize: 28, lineHeight: 36 },
  num: { fontFamily: fonts.bodyHeavy, fontSize: 22, lineHeight: 26 },
};

// Each unit gets its own colour so the trail feels alive.
// Todas passam 4.5:1 com texto branco (o cartão da unidade e o “Continuar” usam branco por cima).
export const unitColors = [
  { main: '#1E3A8A', soft: '#E3E9F7', dark: '#152B66' },
  { main: '#D62F3D', soft: '#FDE2E4', dark: '#A8242F' },
  { main: '#1F7A6F', soft: '#D5F0EC', dark: '#165C53' },
  { main: '#A85F12', soft: '#FDEBD9', dark: '#83490D' },
  { main: '#6E4FE8', soft: '#ECE7FF', dark: '#5236C4' },
  { main: '#0E7490', soft: '#D7EFF5', dark: '#0A5A70' },
  { main: '#C2417B', soft: '#F9E1EC', dark: '#9C2F60' },
  { main: '#4D7C0F', soft: '#E5F0D3', dark: '#3A5E0B' },
  { main: '#B45309', soft: '#FBE8D2', dark: '#8C3F06' },
  { main: '#4338CA', soft: '#E3E1FA', dark: '#3329A0' },
  { main: '#BE123C', soft: '#FADDE4', dark: '#940E2E' },
  { main: '#0F766E', soft: '#D3EEEB', dark: '#0B5A54' },
];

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

export function shadow(t, level = 1) {
  return {
    shadowColor: '#1F2937',
    shadowOpacity: t.mode === 'dark' ? 0.4 : 0.08 * level,
    shadowRadius: 6 * level,
    shadowOffset: { width: 0, height: 2 * level },
    elevation: 2 * level,
  };
}

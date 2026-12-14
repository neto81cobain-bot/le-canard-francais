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

const light = {
  mode: 'light',
  bg: '#F6F2EA',
  surface: '#FFFDF8',
  surface2: '#EFE9DE',
  surface3: '#E4DCCD',
  border: '#E4DBCB',
  borderStrong: '#CFC4AF',
  text: '#1D1B17',
  text2: '#55504A',
  text3: '#6B655C', // ≥4.5:1 sobre bg, surface e surface2
  link: '#26407A',
  successText: '#2E6B4E',
  goldText: '#8A5A0B',
  warnSoft: '#F7EAD0',
  primary: palette.navy,
  primaryDark: palette.navyDark,
  primarySoft: '#E4E8F1',
  onPrimary: '#FFFFFF',
  accent: palette.red,
  success: '#2F6F5A',
  successSoft: palette.greenSoft,
  error: '#B5442F',
  errorSoft: palette.redSoft,
  gold: palette.gold,
  goldSoft: palette.goldSoft,
  sky: palette.sky,
  skySoft: palette.skySoft,
  shadow: 'rgba(29, 27, 23, 0.06)',
  overlay: 'rgba(20, 19, 15, 0.45)',
  tabBar: '#FFFDF8',
  statusBar: 'dark',
  // Cores dos botões: cada par fundo/texto passa 4.5:1
  btn: {
    primary: { bg: palette.navy, ledge: palette.navyDark, fg: '#FFFFFF' },
    success: { bg: '#2F6F5A', ledge: '#24564A', fg: '#FFFFFF' },
    danger: { bg: palette.red, ledge: palette.redDark, fg: '#FFFFFF' },
    gold: { bg: palette.gold, ledge: palette.goldDark, fg: '#2B2416' },
    error: { bg: palette.red, ledge: palette.redDark, fg: '#FFFFFF' },
  },
};

const dark = {
  mode: 'dark',
  bg: '#14130F',
  surface: '#1D1B17',
  surface2: '#26231E',
  surface3: '#302C26',
  border: '#34302A',
  borderStrong: '#4A443B',
  text: '#F1ECE2',
  text2: '#BDB5A7',
  text3: '#9A9284',
  link: '#A3B5E0',
  successText: '#7FBF9C',
  goldText: '#F0B85A',
  warnSoft: '#33281A',
  primary: '#5470B2', // branco por cima passa 4.5:1; como ícone sobre o fundo passa 3:1 (texto longo usa link)
  primaryDark: '#3F5A9C',
  primarySoft: '#252C3D',
  onPrimary: '#FFFFFF',
  accent: '#E88B72',
  success: '#7FBF9C',
  successSoft: '#1E2C25',
  error: '#E88B72',
  errorSoft: '#3A221C',
  gold: '#E3AC3F',
  goldSoft: '#33281A',
  sky: '#A3B5E0',
  skySoft: '#232A38',
  shadow: 'rgba(0,0,0,0.3)',
  overlay: 'rgba(0, 0, 0, 0.6)',
  tabBar: '#1D1B17',
  statusBar: 'light',
  btn: {
    primary: { bg: '#5470B2', ledge: '#3F5A9C', fg: '#FFFFFF' },
    success: { bg: '#7FBF9C', ledge: '#5E9C7B', fg: '#14130F' },
    danger: { bg: '#E88B72', ledge: '#C26A53', fg: '#14130F' },
    gold: { bg: '#E3AC3F', ledge: '#B9862A', fg: '#14130F' },
    error: { bg: '#E88B72', ledge: '#C26A53', fg: '#14130F' },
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
  bodyHeavy: 'Nunito_700Bold', // o 800 deixava tudo com cara de botão de jogo
};

export const radius = { sm: 8, md: 12, lg: 16, xl: 20, pill: 999 };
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
  label: { fontFamily: fonts.bodyBold, fontSize: 13, lineHeight: 18, letterSpacing: 0.2 },
  fr: { fontFamily: fonts.displayItalic, fontSize: 22, lineHeight: 30 },
  frBig: { fontFamily: fonts.displayItalic, fontSize: 28, lineHeight: 36 },
  num: { fontFamily: fonts.bodyHeavy, fontSize: 22, lineHeight: 26 },
};

// Seis tons de tinta que se repetem pela trilha: variam sem virar arco-íris.
// Todas passam 4.5:1 com texto branco (o cartão da unidade e o “Continuar” usam branco por cima).
export const unitColors = [
  { main: '#26407A', soft: '#E4E8F1', dark: '#1B2F5C' }, // encre
  { main: '#A94A36', soft: '#F5E1DA', dark: '#843826' }, // brique
  { main: '#2F6F5A', soft: '#DDEAE2', dark: '#24564A' }, // sauge
  { main: '#8A5A14', soft: '#F7EAD0', dark: '#6C460F' }, // ocre
  { main: '#6B3F63', soft: '#EEE2EA', dark: '#53304C' }, // prune
  { main: '#22606B', soft: '#DCEAEC', dark: '#1A4B54' }, // pétrole
]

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
export function shadow(t, level = 1) {
  if (t.mode === 'dark') return {};
  return {
    shadowColor: '#1D1B17',
    shadowOpacity: 0.04 * level,
    shadowRadius: 3 * level,
    shadowOffset: { width: 0, height: level },
    elevation: level,
  };
}

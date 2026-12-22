// O toldo do café: o elemento-assinatura do Le Canard (PDF de identidade, "O toldo do café").
// Componente ÚNICO: nenhuma tela desenha o seu. Faixas verticais alternadas rouge e creme (18–24dp cada), borda de baixo
// ondulada com um semicírculo por faixa (raio 6–8dp) e contorno de tinta 1,5dp só na onda. Sem sombra, sem gradiente.
//
//   <Awning />                       destaque (hero): 18dp, no topo do cartão de destaque da aba
//   <Awning variant="divider" />     divisor entre seções: 12dp
//   <Awning variant="end" />         fim de lição (o único lugar acima de 24dp): 28dp
//
// Onde aparece: topo do destaque de Hoje, Praticar, Falar e Ler; divisor da home; fim de lição; onboarding; cartaz do
// Clube; ícone e splash. Onde NÃO: configurações, listas, formulários, dentro de exercício, fundo de cartão comum.
// Máximo 2 por tela. No escuro as faixas baixam (#B23A2C / #E8DCC4) para não acender demais.
import React, { useEffect, useRef, useState } from 'react';
import { View, Animated } from 'react-native';
import Svg, { Rect, Path } from 'react-native-svg';
import { useTheme, ART, motion } from '../theme';
import { a11y } from '../services/a11y';

const HEIGHTS = { hero: [14, 20, 18], divider: [10, 14, 12], end: [24, 32, 28] };
const clamp = (v, [lo, hi]) => Math.max(lo, Math.min(hi, v));

export function awningGeometry(width, variant = 'hero', height) {
  const h = clamp(height || HEIGHTS[variant][2], HEIGHTS[variant] || HEIGHTS.hero);
  const n = Math.max(1, Math.round(width / 21)); // faixas de 18 a 24dp
  const sw = width / n;
  const r = Math.max(6, Math.min(8, sw / 2 - 2)); // semicírculo de 6 a 8dp, um por faixa
  return { h, n, sw, r };
}

export default function Awning({ variant = 'hero', height, style, animate = variant !== 'divider' }) {
  const t = useTheme();
  const [w, setW] = useState(0);
  const [c1, c2] = ART.awning[t.mode === 'dark' ? 'dark' : 'light'];
  // O toldo do destaque desce 8dp ao chegar (240 ms, curva de entrada); com "reduzir movimento", já está no lugar.
  const y = useRef(new Animated.Value(animate && !a11y.reduceMotion ? -8 : 0)).current;
  useEffect(() => {
    if (!animate || a11y.reduceMotion) return;
    Animated.timing(y, { toValue: 0, duration: motion.base, easing: motion.enter, useNativeDriver: true }).start();
  }, []);
  const { h, n, sw, r } = awningGeometry(w || 1, variant, height);
  let wave = `M0 ${h}`;
  const scallops = [];
  for (let i = 0; i < n; i++) {
    const cx = sw * i + sw / 2;
    wave += ` L${cx - r} ${h} A${r} ${r} 0 0 0 ${cx + r} ${h}`;
    scallops.push(<Path key={`s${i}`} d={`M${cx - r} ${h - 0.5} A${r} ${r} 0 0 0 ${cx + r} ${h - 0.5} Z`} fill={i % 2 ? c2 : c1} />);
  }
  wave += ` L${w} ${h}`;
  return (
    <Animated.View
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      onLayout={(e) => setW(Math.round(e.nativeEvent.layout.width))}
      style={[{ alignSelf: 'stretch', height: h + r + 1, transform: [{ translateY: y }] }, style]}>
      {w ? (
        <Svg width={w} height={h + r + 1}>
          {Array.from({ length: n }, (_, i) => <Rect key={i} x={sw * i} y={0} width={sw + 0.5} height={h} fill={i % 2 ? c2 : c1} />)}
          {scallops}
          <Path d={wave} fill="none" stroke={ART.awning.ink} strokeWidth={1.5} strokeLinejoin="round" />
        </Svg>
      ) : <View style={{ height: h + r + 1 }} />}
    </Animated.View>
  );
}

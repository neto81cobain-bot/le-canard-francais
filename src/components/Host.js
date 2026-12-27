// O anfitrião da home (identidade "o pato tem um café"): pato de 120–160dp fora de cartão, sobre o papel, com um balão
// de fala. A fala reconhece o que já foi feito antes de pedir o próximo passo; nunca cobra, nunca ameaça a ofensiva.
// Uma fala por tela, no máximo 8 palavras, numa linha: francês em Fraunces itálico, português em Nunito.
import React, { useEffect, useRef } from 'react';
import { View, Text, Animated, useWindowDimensions } from 'react-native';
import { useTheme, fonts, fs, radius, motion, tnum } from '../theme';
import { DuckIllustration } from './art/illustration';
import { dayKey } from '../store/dates';
import { a11y } from '../services/a11y';
import { pl } from '../services/plural';

// Momento → pose + fala (as falas fixas do documento; a de progresso usa os números reais).
export function hostLine(state, goalXP, now = new Date()) {
  const night = now.getHours() >= 18;
  const today = dayKey();
  const xp = state.xp || 0;
  const n = state.streak?.count || 0;
  if (goalXP && (state.daily?.xp || 0) >= goalXP) return { mood: 'toast', parts: [{ t: 'Meta do dia servida. ' }, { t: 'Santé !', fr: true }] };
  if (n > 0 && state.streak?.lastDay === today) return { mood: 'streak', parts: [{ t: 'Dia novo na conta. ' }, { t: 'On continue !', fr: true }] };
  if (xp > 0) {
    const did = n > 0 ? `${pl(n, 'dia seguido', 'dias seguidos')}, ${xp.toLocaleString('pt-BR')} XP. ` : `${xp.toLocaleString('pt-BR')} XP na conta. `;
    return { mood: night ? 'hostNight' : 'host', parts: [{ t: did }, { t: 'On continue ?', fr: true }] };
  }
  return night
    ? { mood: 'hostNight', parts: [{ t: 'Bonsoir.', fr: true }, { t: ' Uma rodada curta?' }] }
    : { mood: 'host', parts: [{ t: 'Bonjour !', fr: true }, { t: ' Café e uma lição?' }] };
}

// Maior corpo em que a palavra mais comprida cabe inteira em `w` (com o " !" do fim): o texto quebra entre palavras,
// nunca no meio do nome. 0,55 = largura média da letra na Fraunces itálica. O balão grande cresce até 1,5×.
export function balloonFit(text, w, fontScale) {
  const k = Math.min(1.5, globalThis.__lcFontScale || fontScale || 1);
  const longest = Math.max(1, ...String(text).split(/[ \n]+/).map((x) => x.replace(/\u00A0!$/, '').length));
  return w / ((longest + 2) * 0.55 * k);
}

// Balão de papel com cauda. tail="left" aponta para o pato ao lado; "bottom" aponta para o pato embaixo.
// A fala cabe numa linha (máx. 8 palavras); com fonte grande ela reduz um pouco em vez de quebrar.
// large: a fala é o título da tela (Perfil).
export function SpeechBalloon({ parts, tail = 'left', large, style }) {
  const t = useTheme();
  const label = parts.map((p) => p.t).join('');
  const { width, fontScale } = useWindowDimensions();
  const fit = large ? balloonFit(label, width - 70, fontScale) : 0;
  const lg = fit >= fs.xl ? fs.xl : fit >= fs.lg ? fs.lg : fs.fr;
  return (
    <View accessible accessibilityRole="text" accessibilityLabel={label} style={[{ flexShrink: 1, justifyContent: 'center' }, style]}>
      <View style={[{ position: 'absolute', width: 14, height: 14, backgroundColor: t.surface, borderLeftWidth: 1, borderBottomWidth: 1, borderColor: t.hairline }, tail === 'top' ? { left: large ? 40 : 72, top: -7, transform: [{ rotate: '135deg' }] } : tail === 'bottom' ? { left: 56, bottom: -6, transform: [{ rotate: '-45deg' }] } : { left: -6, top: '50%', marginTop: -7, transform: [{ rotate: '45deg' }] }]} />
      <View style={{ backgroundColor: t.surface, borderRadius: radius.lg, borderWidth: 1, borderColor: t.hairline, paddingVertical: 12, paddingHorizontal: 14 }}>
        <Text maxFontSizeMultiplier={large ? 1.5 : undefined} style={{ fontFamily: fonts.body, fontSize: fs.btn, lineHeight: 24, color: t.text }}>
          {parts.map((p, i) => (p.fr
            ? <Text key={i} accessibilityLanguage="fr-FR" style={{ fontFamily: fonts.displayItalic, fontSize: large ? lg : fs.fr, lineHeight: large ? 30 : undefined, color: t.text }}>{p.t}</Text>
            : <Text key={i} style={tnum}>{p.t}</Text>))}
        </Text>
      </View>
    </View>
  );
}

// Chegada do anfitrião: sobe 16dp com fade, uma vez por abertura do app (240 ms, curva de entrada).
// Composição da home: o pato (120–160dp, fora de cartão) ao lado da saudação, e a fala logo abaixo, apontando para ele.
let arrived = false;
export function HostGreeting({ state, goalXP, size = 120, header, style }) {
  const line = hostLine(state, goalXP);
  const a = useRef(new Animated.Value(arrived || a11y.reduceMotion ? 1 : 0)).current;
  useEffect(() => {
    if (arrived) return;
    arrived = true;
    if (a11y.reduceMotion) return;
    Animated.timing(a, { toValue: 1, duration: motion.base, easing: motion.enter, useNativeDriver: true }).start();
  }, []);
  return (
    <View style={style}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
        <Animated.View style={{ opacity: a, transform: [{ translateY: a.interpolate({ inputRange: [0, 1], outputRange: [16, 0] }) }] }}>
          <DuckIllustration mood={line.mood} size={size} accessibilityLabel="O Canard, seu anfitrião" />
        </Animated.View>
        <View style={{ flex: 1, minWidth: 0 }}>{header}</View>
      </View>
      <Animated.View style={{ opacity: a, marginTop: 12 }}>
        <SpeechBalloon parts={line.parts} tail="top" style={{ alignSelf: 'flex-start', maxWidth: '100%' }} />
      </Animated.View>
    </View>
  );
}

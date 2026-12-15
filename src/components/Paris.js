// Peças de identidade parisiense reutilizadas em mais de uma tela.
import React, { useEffect, useRef } from 'react';
import { View, Text, Animated } from 'react-native';
import { fonts, tnum, onLine, PLAQUE, BOARD, radius, useTheme, motion } from '../theme';
import { Button } from './ui';
import Duck from './Duck';
import { a11y } from '../services/a11y';
import { LEVEL_INFO } from '../content';

// Placa de rua de Paris para o nome da unidade: esmalte azul, filete branco, moldura verde.
// O número da unidade vira o selo da linha do metrô, na cor da linha.
export function Plaque({ unit, line, locked, prog, children }) {
  const fg = onLine(line);
  return (
    <View style={{ borderRadius: 14, backgroundColor: locked ? '#5B6470' : PLAQUE.bg, borderWidth: 3, borderColor: locked ? '#46505B' : PLAQUE.frame, padding: 4 }}>
      <View style={{ borderRadius: 10, borderWidth: 1.5, borderColor: PLAQUE.line, padding: 16, gap: 14 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
          <View accessibilityLabel={`Linha ${unit.number}`} style={{ width: 48, height: 48, borderRadius: 24, backgroundColor: locked ? '#8C96A1' : line, borderWidth: 2, borderColor: '#FFFFFF', alignItems: 'center', justifyContent: 'center' }}>
            <Text style={[{ fontFamily: fonts.sign, fontSize: 26, lineHeight: 30, color: locked ? '#FFFFFF' : fg }, tnum]}>{unit.number}</Text>
          </View>
          <View style={{ flex: 1 }}>
            <Text style={{ fontFamily: fonts.signSemi, fontSize: 14, letterSpacing: 1.4, color: PLAQUE.text2 }}>{LEVEL_INFO[unit.level].name.toUpperCase()} · UNITÉ {unit.number}</Text>
            <Text numberOfLines={2} style={{ fontFamily: fonts.sign, fontSize: 30, lineHeight: 33, letterSpacing: 0.4, color: PLAQUE.text, textTransform: 'uppercase' }}>{unit.title}</Text>
          </View>
        </View>
        <Text style={[{ fontFamily: fonts.bodySemi, fontSize: 14, color: PLAQUE.text2 }, tnum]}>{unit.pt} · {prog.done} de {prog.total} estações</Text>
        {children}
      </View>
    </View>
  );
}


// Painel de partidas da plataforma (o letreiro escuro com texto âmbar): a lição do dia é o "próximo trem".
// É o único painel escuro do app nos dois temas, por isso é o primeiro lugar que o olho procura (Von Restorff).
export function DepartureBoard({ line, unit, title, goal, done, total, cta, onPress }) {
  const fg = onLine(line);
  const blink = useRef(new Animated.Value(1)).current;
  useEffect(() => {
    if (a11y.reduceMotion) return;
    // "à quai" pisca 3 vezes, devagar, e para (nada piscando mais de 3x por segundo).
    const l = Animated.loop(Animated.sequence([
      Animated.timing(blink, { toValue: 0.25, duration: 600, useNativeDriver: true }),
      Animated.timing(blink, { toValue: 1, duration: 600, useNativeDriver: true }),
    ]), { iterations: 3 });
    l.start();
    return () => l.stop();
  }, []);
  return (
    <View style={{ marginTop: 16, borderRadius: radius.xl, backgroundColor: BOARD.bg, borderWidth: 1, borderColor: BOARD.edge, overflow: 'hidden' }}>
      {/* faixa da linha, como no topo do letreiro da plataforma */}
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 18, paddingVertical: 12, backgroundColor: BOARD.band }}>
        <View style={{ width: 32, height: 32, borderRadius: 16, backgroundColor: line, alignItems: 'center', justifyContent: 'center' }}>
          <Text style={[{ fontFamily: fonts.sign, fontSize: 19, lineHeight: 22, color: fg }, tnum]}>{unit.number}</Text>
        </View>
        <Text numberOfLines={1} style={{ flex: 1, fontFamily: fonts.signSemi, fontSize: 15, letterSpacing: 1.2, color: BOARD.dim }}>DIRECTION <Text style={{ fontFamily: fonts.sign, color: BOARD.text }}>{unit.title.toUpperCase()}</Text></Text>
      </View>
      <View style={{ paddingHorizontal: 18, paddingTop: 16, paddingBottom: 18 }}>
        <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 10 }}>
          <View style={{ flex: 1 }}>
            <Text style={{ fontFamily: fonts.sign, fontSize: 14, letterSpacing: 1.6, color: BOARD.amber }}>PROCHAIN DÉPART · LIÇÃO DO DIA</Text>
            <Text numberOfLines={2} style={{ fontFamily: fonts.sign, fontSize: 40, lineHeight: 42, letterSpacing: 0.2, color: BOARD.text, marginTop: 4, textTransform: 'uppercase' }}>{title}</Text>
            <Text numberOfLines={2} style={{ fontFamily: fonts.body, fontSize: 15, lineHeight: 21, color: BOARD.dim, marginTop: 6 }}>{goal}</Text>
          </View>
          <View style={{ alignItems: 'flex-end' }}>
            <Animated.Text style={{ fontFamily: fonts.sign, fontSize: 18, letterSpacing: 1, color: BOARD.amber, opacity: blink }}>À QUAI</Animated.Text>
            <Duck size={64} mood="wave" noBadge />
          </View>
        </View>
        {/* as estações da unidade, em linha: feitas na cor da linha, a próxima em âmbar */}
        <View accessibilityLabel={`${done} de ${total} estações da unidade`} style={{ marginTop: 18, height: 16, justifyContent: 'center' }}>
          <View style={{ position: 'absolute', left: 6, right: 6, height: 4, borderRadius: 2, backgroundColor: BOARD.track }} />
          <View style={{ position: 'absolute', left: 6, width: total > 1 ? `${(Math.min(done, total - 1) / (total - 1)) * 100}%` : 0, maxWidth: '97%', height: 4, borderRadius: 2, backgroundColor: line }} />
          <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
            {Array.from({ length: total }, (_, i) => (
              <View key={i} style={{ width: i === done ? 18 : 12, height: i === done ? 18 : 12, borderRadius: 9, backgroundColor: i < done ? line : i === done ? BOARD.text : BOARD.bg, borderWidth: i < done ? 0 : i === done ? 4 : 2, borderColor: i === done ? BOARD.amber : BOARD.track }} />
            ))}
          </View>
        </View>
        <Text style={[{ fontFamily: fonts.signSemi, fontSize: 14, letterSpacing: 0.6, color: BOARD.dim, marginTop: 8 }, tnum]}>ESTAÇÃO {Math.min(done + 1, total)} DE {total}</Text>
        <Button title={cta} icon="play" variant="accent" onPress={onPress} style={{ marginTop: 18 }} />
      </View>
    </View>
  );
}

// Progresso da aula como trecho de linha de metrô: cada questão é uma estação. As já feitas ficam na cor da
// linha, a atual é a bolinha laranja do bico ("vous êtes ici"). Com muitas questões, as estações somem e fica
// só a linha, para não virar uma fileira de pontinhos.
export function MetroProgress({ value = 0, count = 0, line, style }) {
  const t = useTheme();
  const c = line || t.ink;
  const v = Math.max(0, Math.min(1, value));
  const w = useRef(new Animated.Value(v)).current;
  useEffect(() => {
    if (a11y.reduceMotion) w.setValue(v);
    else Animated.timing(w, { toValue: v, duration: motion.slow, easing: motion.standard, useNativeDriver: false }).start();
  }, [v]);
  const dots = count > 1 && count <= 16;
  const cur = Math.round(v * (count - 1));
  return (
    <View accessibilityRole="progressbar" accessibilityValue={{ min: 0, max: 100, now: Math.round(v * 100) }} style={[{ height: 20, justifyContent: 'center' }, style]}>
      <View style={{ position: 'absolute', left: 0, right: 0, height: 6, borderRadius: 3, backgroundColor: t.surface3 }} />
      <Animated.View style={{ position: 'absolute', left: 0, height: 6, borderRadius: 3, backgroundColor: c, width: w.interpolate({ inputRange: [0, 1], outputRange: ['0%', '100%'] }) }} />
      {dots ? (
        <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
          {Array.from({ length: count }, (_, i) => {
            const passed = i / (count - 1) <= v + 0.001;
            const here = i === cur && v < 1;
            return <View key={i} style={{ width: here ? 16 : 10, height: here ? 16 : 10, borderRadius: 8, backgroundColor: here ? t.accent : passed ? t.surface : t.surface, borderWidth: here ? 3 : 2.5, borderColor: here ? t.surface : passed ? c : t.surface3 }} />;
          })}
        </View>
      ) : null}
    </View>
  );
}

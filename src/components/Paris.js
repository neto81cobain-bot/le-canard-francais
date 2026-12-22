// Peças de identidade parisiense reutilizadas em mais de uma tela.
import React, { useEffect, useRef } from 'react';
import { View, Text, Animated } from 'react-native';
import { fonts, tnum, onLine, radius, useTheme, motion, fs } from '../theme';
import { Button, Tap } from './ui';
import Icon from './Icon';
import { a11y } from '../services/a11y';

// Cabeçalho de unidade na trilha (antes: placa azul com moldura dupla de ~170 px). Minimalista: bolinha da linha
// com o número, nível e progresso em cinza, o nome da unidade, e as ações como links pequenos embaixo.
export function Plaque({ unit, line, locked, prog, children }) {
  const t = useTheme();
  return (
    <View style={{ gap: 6 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
        <View accessibilityLabel={`Linha ${unit.number}`} style={{ width: 28, height: 28, borderRadius: 14, backgroundColor: locked ? 'transparent' : line, borderWidth: locked ? 1.5 : 0, borderColor: t.borderStrong, alignItems: 'center', justifyContent: 'center' }}>
          <Text style={[{ fontFamily: fonts.bodyBold, fontSize: fs.meta, color: locked ? t.text3 : onLine(line) }, tnum]}>{unit.number}</Text>
        </View>
        <View style={{ flex: 1 }}>
          <Text style={[{ fontFamily: fonts.bodySemi, fontSize: fs.xs, lineHeight: 16, color: t.text3 }, tnum]}>{unit.level} · Unidade {unit.number} · {prog.done} de {prog.total}</Text>
          <Text numberOfLines={2} style={{ fontFamily: fonts.bodyBold, fontSize: fs.fr, lineHeight: 22, color: locked ? t.text2 : t.text }}>{unit.title}</Text>
        </View>
      </View>
      {children}
    </View>
  );
}

// Próxima lição (antes: painel de partidas escuro de ~330 px). Minimalista: cartão liso, uma linha de contexto,
// o título, o objetivo e as estações da unidade como uma linha fina de metrô, o único toque Paris que fica.
export function DepartureBoard({ line, unit, title, goal, done, total, cta, onPress }) {
  const t = useTheme();
  return (
    <View style={{ marginTop: 16, borderRadius: radius.lg, backgroundColor: t.surface, borderWidth: 1, borderColor: t.hairline, padding: 16 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
        <View style={{ width: 20, height: 20, borderRadius: 10, backgroundColor: line, alignItems: 'center', justifyContent: 'center' }}>
          <Text style={[{ fontFamily: fonts.bodyBold, fontSize: fs.x11, color: onLine(line) }, tnum]}>{unit.number}</Text>
        </View>
        <Text numberOfLines={2} style={{ flex: 1, fontFamily: fonts.bodySemi, fontSize: fs.meta, color: t.text2 }}>{unit.title}</Text>
        <Text style={[{ fontFamily: fonts.bodySemi, fontSize: fs.meta, color: t.text3 }, tnum]}>{Math.min(done + 1, total)} de {total}</Text>
      </View>
      <Text numberOfLines={2} style={{ fontFamily: fonts.display, fontSize: fs.opt, lineHeight: 28, letterSpacing: -0.3, color: t.text, marginTop: 10 }}>{title}</Text>
      {goal ? <Text numberOfLines={2} style={{ fontFamily: fonts.body, fontSize: fs.sm, lineHeight: 20, color: t.text2, marginTop: 2 }}>{goal}</Text> : null}
      {/* estações da unidade: feitas na cor da linha, a próxima com anel laranja */}
      <View accessibilityLabel={`${done} de ${total} estações da unidade`} style={{ marginTop: 14, height: 10, justifyContent: 'center' }}>
        <View style={{ position: 'absolute', left: 4, right: 4, height: 2, backgroundColor: t.border }} />
        <View style={{ position: 'absolute', left: 4, width: total > 1 ? `${(Math.min(done, total - 1) / (total - 1)) * 100}%` : 0, maxWidth: '98%', height: 2, backgroundColor: line }} />
        <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
          {Array.from({ length: total }, (_, i) => (
            <View key={i} style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: i < done ? line : t.surface, borderWidth: i < done ? 0 : 2, borderColor: i === done ? t.accent : t.border }} />
          ))}
        </View>
      </View>
      <Button title={cta} variant="primary" onPress={onPress} style={{ marginTop: 16 }} />
    </View>
  );
}

// Progresso da aula como trecho de linha de metrô: cada questão é uma estação. As já feitas ficam na cor da
// linha, a atual é a bolinha laranja do bico ("vous êtes ici"). Com muitas questões, as estações somem e fica
// só a linha, para não virar uma fileira de pontinhos.
// Progresso do exercício (cap. 3): barra de 8, segmentos = nº de questões com 3 de vão, preenchimento na
// cor da ação. A questão atual pulsa de leve. Sem bolinhas. Com mais de 24 questões vira barra contínua.
export function SegmentedProgress({ value = 0, count = 0, style }) {
  const t = useTheme();
  const v = Math.max(0, Math.min(1, value));
  const n = Math.max(1, count);
  const filled = Math.round(v * n);
  const pulse = useRef(new Animated.Value(1)).current;
  useEffect(() => {
    if (a11y.reduceMotion) { pulse.setValue(1); return undefined; }
    // A estação atual respira no máximo 3 vezes e para (nada em loop infinito).
    const loop = Animated.loop(Animated.sequence([
      Animated.timing(pulse, { toValue: 0.45, duration: 700, easing: motion.standard, useNativeDriver: true }),
      Animated.timing(pulse, { toValue: 1, duration: 700, easing: motion.standard, useNativeDriver: true }),
    ]), { iterations: 3 });
    loop.start();
    return () => loop.stop();
  }, [filled]);
  const track = t.progressTrack;
  const a11yProps = { accessibilityRole: 'progressbar', accessibilityLabel: `Questão ${Math.min(n, filled + 1)} de ${n}`, accessibilityValue: { min: 0, max: n, now: filled } };
  if (n > 24) {
    return (
      <View {...a11yProps} style={[{ height: 6, borderRadius: 3, backgroundColor: track, overflow: 'hidden' }, style]}>
        <View style={{ width: `${v * 100}%`, height: 6, backgroundColor: t.primary }} />
      </View>
    );
  }
  return (
    // Trecho de linha de metrô: o percorrido em tinta (bleu canard), a estação atual em rouge ("você está aqui").
    <View {...a11yProps} style={[{ flexDirection: 'row', gap: 4, height: 12, alignItems: 'center' }, style]}>
      {Array.from({ length: n }, (_, i) => {
        const done = i < filled;
        const cur = i === filled && v < 1;
        return (
          // Todos iguais: base 0 + cresce 1 (nenhum segmento herda largura do conteúdo).
          <View key={i} style={{ flexGrow: 1, flexShrink: 1, flexBasis: 0, minWidth: 0, height: 12, justifyContent: 'center' }}>
            <View style={{ height: 6, borderRadius: 3, backgroundColor: done ? t.primary : track, overflow: 'hidden' }}>
              {cur ? <Animated.View style={{ position: 'absolute', left: 0, right: 0, top: 0, bottom: 0, backgroundColor: t.accent, opacity: pulse.interpolate({ inputRange: [0.45, 1], outputRange: [0.35, 0.6] }) }} /> : null}
            </View>
            {cur ? <View style={{ position: 'absolute', left: -2, width: 12, height: 12, borderRadius: 6, backgroundColor: t.accent, borderWidth: 2, borderColor: t.bg }} /> : null}
          </View>
        );
      })}
    </View>
  );
}

export function MetroProgress({ value = 0, count = 0, line, style }) {
  const t = useTheme();
  const c = line || t.ink;
  const v = Math.max(0, Math.min(1, value));
  const w = useRef(new Animated.Value(v)).current;
  useEffect(() => {
    if (a11y.reduceMotion) w.setValue(v);
    else Animated.timing(w, { toValue: v, duration: motion.slow, easing: motion.enter, useNativeDriver: false }).start();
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
            return <View key={i} style={{ width: here ? 16 : 10, height: here ? 16 : 10, borderRadius: radius.sm, backgroundColor: here ? t.accent : passed ? t.surface : t.surface, borderWidth: here ? 3 : 2.5, borderColor: here ? t.surface : passed ? c : t.surface3 }} />;
          })}
        </View>
      ) : null}
    </View>
  );
}

// Itinerário: uma lista de paradas numa linha vertical. Feito = estação cheia com check; a próxima não feita
// leva o anel laranja ("vous êtes ici"). A linha inteira é o alvo do toque.
export function Itinerary({ items, line }) {
  const t = useTheme();
  const c = line || t.ink;
  const grey = t.mode === 'dark' ? t.surface3 : t.borderStrong;
  const nextIdx = items.findIndex((i) => !i.done);
  return (
    <View>
      {items.map((it, i) => {
        const first = i === 0, last = i === items.length - 1;
        const here = i === nextIdx;
        return (
          <Tap key={it.id || i} onPress={it.onPress} scaleTo={0.99} accessibilityLabel={it.done ? `${it.label}, feito` : it.label} style={{ flexDirection: 'row', minHeight: 48 }}>
            <View style={{ width: 28, alignItems: 'center' }}>
              <View style={{ position: 'absolute', top: 0, height: '50%', width: 4, backgroundColor: first ? 'transparent' : items[i - 1].done ? c : grey }} />
              <View style={{ position: 'absolute', bottom: 0, height: '50%', width: 4, backgroundColor: last ? 'transparent' : it.done ? c : grey }} />
              <View style={{ flex: 1, justifyContent: 'center' }}>
                <View style={{ width: here ? 16 : 12, height: here ? 16 : 12, borderRadius: radius.sm, backgroundColor: here ? t.accent : it.done ? c : t.bg, borderWidth: here || it.done ? 0 : 2, borderColor: grey }} />
              </View>
            </View>
            <View style={{ flex: 1, flexDirection: 'row', alignItems: 'center', gap: 10, paddingLeft: 10 }}>
              <Text numberOfLines={2} style={{ flex: 1, fontFamily: here ? fonts.bodyBold : fonts.bodySemi, fontSize: fs.btn, lineHeight: 20, color: it.done ? t.text3 : t.text, textDecorationLine: it.done ? 'line-through' : 'none' }}>{it.label}</Text>
              {!it.done ? <Icon name="chevron" size={14} color={t.text3} /> : null}
            </View>
          </Tap>
        );
      })}
    </View>
  );
}

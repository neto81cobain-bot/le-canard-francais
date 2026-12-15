// Peças de identidade parisiense reutilizadas em mais de uma tela.
import React, { useEffect, useRef } from 'react';
import { View, Text, Animated } from 'react-native';
import { fonts, tnum, onLine, PLAQUE, BOARD as BOARD_LIGHT, radius, useTheme, motion, solidFor } from '../theme';
const BOARD_DARK = { ...BOARD_LIGHT, bg: '#18212C', band: '#212B38', edge: '#3A4757', track: '#465264' };
import { Button, Tap } from './ui';
import Icon from './Icon';
import Duck from './Duck';
import { a11y } from '../services/a11y';
import { LEVEL_INFO } from '../content';

// Placa de rua de Paris para o nome da unidade: esmalte azul, filete branco, moldura verde.
// O número da unidade vira o selo da linha do metrô, na cor da linha.
// Placa bloqueada: no claro, cinza-ardósia; no escuro, um cinza bem mais fundo, senão vira um bloco claro
// gritando no meio da trilha escura (e o texto branco perde contraste).
const LOCKED = { light: { bg: '#5B6470', frame: '#46505B', dot: '#8C96A1' }, dark: { bg: '#262E37', frame: '#38424D', dot: '#56616D' } };

// Cabeçalho de unidade na trilha (antes: placa azul com moldura dupla de ~170 px). Minimalista: bolinha da linha
// com o número, nível e progresso em cinza, o nome da unidade, e as ações como links pequenos embaixo.
export function Plaque({ unit, line, locked, prog, children }) {
  const t = useTheme();
  return (
    <View style={{ gap: 6 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
        <View accessibilityLabel={`Linha ${unit.number}`} style={{ width: 28, height: 28, borderRadius: 14, backgroundColor: locked ? 'transparent' : line, borderWidth: locked ? 1.5 : 0, borderColor: t.borderStrong, alignItems: 'center', justifyContent: 'center' }}>
          <Text style={[{ fontFamily: fonts.bodyBold, fontSize: 13, color: locked ? t.text3 : onLine(line) }, tnum]}>{unit.number}</Text>
        </View>
        <View style={{ flex: 1 }}>
          <Text style={[{ fontFamily: fonts.bodySemi, fontSize: 12, lineHeight: 16, color: t.text3 }, tnum]}>{unit.level} · Unidade {unit.number} · {prog.done} de {prog.total}</Text>
          <Text numberOfLines={1} style={{ fontFamily: fonts.bodyBold, fontSize: 17, lineHeight: 22, color: locked ? t.text2 : t.text }}>{unit.title}</Text>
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
          <Text style={[{ fontFamily: fonts.bodyBold, fontSize: 11, color: onLine(line) }, tnum]}>{unit.number}</Text>
        </View>
        <Text numberOfLines={1} style={{ flex: 1, fontFamily: fonts.bodySemi, fontSize: 13, color: t.text2 }}>{unit.title}</Text>
        <Text style={[{ fontFamily: fonts.bodySemi, fontSize: 13, color: t.text3 }, tnum]}>{Math.min(done + 1, total)} de {total}</Text>
      </View>
      <Text numberOfLines={2} style={{ fontFamily: fonts.display, fontSize: 22, lineHeight: 28, letterSpacing: -0.3, color: t.text, marginTop: 10 }}>{title}</Text>
      {goal ? <Text numberOfLines={2} style={{ fontFamily: fonts.body, fontSize: 14, lineHeight: 20, color: t.text2, marginTop: 2 }}>{goal}</Text> : null}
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
      <Button title={cta} variant="accent" onPress={onPress} style={{ marginTop: 16 }} />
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

// Bilhete na horizontal: canhoto à esquerda (cor + conteúdo curto), picote vertical, corpo à direita.
// Usado para números do dia (meta de XP, sequência, euros): o mesmo objeto dos treinos, deitado.
export function TicketRow({ color, stub, children, onPress, label, style }) {
  const t = useTheme();
  const notch = { position: 'absolute', left: 81, width: 14, height: 14, borderRadius: 7, backgroundColor: t.bg };
  const Wrap = onPress ? Tap : View;
  return (
    <Wrap onPress={onPress} scaleTo={0.99} accessibilityLabel={label} style={[{ flexDirection: 'row', minHeight: 84, borderRadius: radius.sm, backgroundColor: t.surface, overflow: 'hidden', ...(t.mode === 'light' ? { boxShadow: `0px 1px 2px rgba(${t.shadowRgb},0.08), 0px 4px 12px -4px rgba(${t.shadowRgb},0.12)` } : { borderWidth: 1, borderColor: t.border }) }, style]}>
      <View style={{ width: 88, backgroundColor: solidFor(t, color), alignItems: 'center', justifyContent: 'center', paddingVertical: 10 }}>{stub}</View>
      <View style={{ width: 0, borderLeftWidth: 2, borderStyle: 'dashed', borderColor: t.border }} />
      <View pointerEvents="none" style={[notch, { top: -7 }]} />
      <View pointerEvents="none" style={[notch, { bottom: -7 }]} />
      <View style={{ flex: 1, flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 16, paddingVertical: 12 }}>{children}</View>
    </Wrap>
  );
}

// Rótulo de letreiro (maiúsculas condensadas) para o topo de seções e cartões.
export function SignLabel({ children, color, style }) {
  const t = useTheme();
  return <Text style={[{ fontFamily: fonts.sign, fontSize: 14, lineHeight: 18, letterSpacing: 1.4, color: color || t.link }, style]}>{String(children).toUpperCase()}</Text>;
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
                <View style={{ width: here ? 16 : 12, height: here ? 16 : 12, borderRadius: 8, backgroundColor: here ? t.accent : it.done ? c : t.bg, borderWidth: here || it.done ? 0 : 2, borderColor: grey }} />
              </View>
            </View>
            <View style={{ flex: 1, flexDirection: 'row', alignItems: 'center', gap: 10, paddingLeft: 10 }}>
              {it.icon ? <Icon name={it.icon} size={16} color={it.done ? t.text3 : t.text2} /> : null}
              <Text numberOfLines={1} style={{ flex: 1, fontFamily: here ? fonts.bodyBold : fonts.bodySemi, fontSize: 15, lineHeight: 20, color: it.done ? t.text3 : t.text, textDecorationLine: it.done ? 'line-through' : 'none' }}>{it.label}</Text>
              {!it.done ? <Icon name="chevron" size={14} color={t.text3} /> : null}
            </View>
          </Tap>
        );
      })}
    </View>
  );
}

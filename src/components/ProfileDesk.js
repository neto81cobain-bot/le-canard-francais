// Perfil = a mesa do aluno: o pato recebe, os carimbos contam o que já foi feito, e a semana se carimba dia a dia.
// Regra da casa: zero nunca vira número nem barra; onde não há dado, uma frase de convite.
import React from 'react';
import { View, Text, Pressable, useWindowDimensions } from 'react-native';
import { useTheme, fonts, radius, tnum, elevation, fs, ART } from '../theme';
import { T } from './ui';
import Icon from './Icon';
import Duck from './Duck';
import { SpeechBalloon, balloonFit } from './Host';
import { mondayKey, addDays, dayKey } from '../store/dates';

// Topo: pato de 96 e a fala com o nome inteiro (quebra entre palavras, nunca corta).
// Se a maior palavra não cabe ao lado do pato (nome comprido, fonte grande do sistema), a fala desce para baixo
// dele, na largura toda.
export function DeskHost({ name, right }) {
  const { width, fontScale } = useWindowDimensions();
  const below = balloonFit(name, width - 226, fontScale) < fs.xl; // 226: margens, pato, engrenagem e borda do balão
  const balloon = (
    <View accessible accessibilityRole="header" accessibilityLabel={`Bonjour, ${name}`} style={below ? { alignSelf: 'stretch' } : { flex: 1, minWidth: 0 }}>
      {/* Espaço fixo antes do "!": ele nunca cai sozinho na linha de baixo. */}
      <SpeechBalloon parts={[{ t: 'Bonjour, ', fr: true }, { t: `${name}\u00A0!`, fr: true }]} large tail={below ? 'top' : 'left'} style={{ alignSelf: 'flex-start', maxWidth: '100%' }} />
    </View>
  );
  return (
    <View style={{ gap: 12 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
        <Duck mood="host" size={96} />
        {below ? <View style={{ flex: 1 }} /> : balloon}
        {right ? <View style={{ alignSelf: 'flex-start' }}>{right}</View> : null}
      </View>
      {below ? balloon : null}
    </View>
  );
}

// Selos de identidade (nível, liga, desde quando): carimbo com contorno, texto 13, leve inclinação.
export function Seals({ items }) {
  const t = useTheme();
  const tilt = ['-2deg', '1.5deg', '-1deg'];
  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
      {items.map((s, i) => (
        <View key={s} style={{ minHeight: 28, justifyContent: 'center', paddingHorizontal: 10, paddingVertical: 4, borderRadius: radius.xs, borderWidth: 1.5, borderColor: i === 0 ? ART.stamp[t.mode] : t.ink, transform: [{ rotate: tilt[i % 3] }] }}>
          <Text style={[{ fontFamily: fonts.bodyBold, fontSize: fs.meta, lineHeight: 18, color: i === 0 ? t.accentText : t.link }, tnum]}>{s}</Text>
        </View>
      ))}
    </View>
  );
}

// Três carimbos redondos no mesmo cartão: número grande (28), rótulo pequeno (12). O toque explica cada um.
export function StampCard({ items, onPress, style }) {
  const t = useTheme();
  const tilt = ['-5deg', '3deg', '-3deg'];
  return (
    <View style={[{ ...elevation(t, 1), flexDirection: 'row', justifyContent: 'space-evenly', paddingVertical: 14, paddingHorizontal: 8, borderRadius: radius.lg, backgroundColor: t.surface }, style]}>
      {items.map((s, i) => {
        const two = s.label.includes('\n');
        const len = String(s.value).length;
        const size = len > 6 ? fs.md : len > 5 ? fs.read : len > 4 ? fs.lg : two && len > 2 ? fs.xl : fs.prompt;
        return (
          <Pressable key={s.id} onPress={() => onPress(s.id)} accessibilityRole="button" accessibilityLabel={`${s.value} ${s.label.replace('\n', ' ')}. Toque para entender`} style={{ width: 92, height: 92, padding: 3, borderRadius: 46, borderWidth: 2, borderColor: s.color, transform: [{ rotate: tilt[i % 3] }] }}>
            <View style={{ flex: 1, borderRadius: 43, borderWidth: 1, borderColor: s.color, alignItems: 'center', justifyContent: 'center' }}>
              {/* O carimbo tem tamanho fixo: o texto cresce só até onde o anel deixa. Rótulo de duas linhas sobe um pouco,
                  porque embaixo o círculo estreita. O valor inteiro é lido em voz alta e no toque. */}
              <View style={{ alignItems: 'center', marginTop: two ? -7 : 0 }}>
                <Text maxFontSizeMultiplier={1.05} style={[{ fontFamily: fonts.display, fontSize: size, lineHeight: size + (two ? 0 : 4), color: s.color }, tnum]}>{s.value}</Text>
                <Text maxFontSizeMultiplier={1.1} style={{ fontFamily: fonts.bodySemi, fontSize: fs.xs, lineHeight: 13, color: t.text2, textAlign: 'center' }}>{s.label}</Text>
              </View>
            </View>
          </Pressable>
        );
      })}
    </View>
  );
}

// Semana atual em 7 dias, 48dp no total: dia feito leva o carimbo, dia vazio só o contorno.
// Sem nenhum dia feito não há grade: o pato convida numa frase.
const DAYS = ['seg', 'ter', 'qua', 'qui', 'sex', 'sáb', 'dom'];
export function WeekStrip({ history, style }) {
  const t = useTheme();
  const mon = mondayKey(dayKey());
  const days = DAYS.map((d, i) => { const k = addDays(mon, i); return { d, k, done: (history?.[k] || 0) > 0, today: k === dayKey() }; });
  const n = days.filter((x) => x.done).length;
  if (!n) {
    return (
      <View style={[{ flexDirection: 'row', alignItems: 'center', gap: 12 }, style]}>
        <Duck head size={40} />
        <T v="body" color={t.text2} style={{ flex: 1 }}>Estude hoje e eu carimbo o primeiro dia da semana.</T>
      </View>
    );
  }
  return (
    <View style={[{ gap: 8 }, style]}>
      <T v="h3">Sua semana</T>
      <View accessible accessibilityLabel={`${n} de 7 dias feitos: ${days.filter((x) => x.done).map((x) => x.d).join(', ')}`} style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
        {days.map((x) => (
          <View key={x.k} style={{ alignItems: 'center', height: 48 }}>
            <View style={{ width: 30, height: 30, borderRadius: 15, alignItems: 'center', justifyContent: 'center', borderWidth: x.done || x.today ? 2 : 1, borderColor: x.done ? ART.stamp[t.mode] : x.today ? t.text2 : t.borderStrong, transform: [{ rotate: x.done ? '-6deg' : '0deg' }] }}>
              {x.done ? <Icon name="check" size={16} color={ART.stamp[t.mode]} stroke={3.2} /> : null}
            </View>
            <Text maxFontSizeMultiplier={1.2} style={{ fontFamily: x.today ? fonts.bodyBold : fonts.bodySemi, fontSize: fs.xs, lineHeight: 18, color: x.today ? t.text : t.text2 }}>{x.d}</Text>
          </View>
        ))}
      </View>
    </View>
  );
}

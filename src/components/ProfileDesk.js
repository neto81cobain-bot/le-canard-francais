// Perfil = a mesa do aluno: o pato recebe, os carimbos contam o que já foi feito, e a semana se carimba dia a dia.
// Regra da casa: zero nunca vira número nem barra; onde não há dado, uma frase de convite.
import React from 'react';
import { View, Text, Pressable } from 'react-native';
import { useTheme, fonts, radius, tnum, elevation, fs, ART } from '../theme';
import { T } from './ui';
import Icon from './Icon';
import Duck from './Duck';
import { SpeechBalloon } from './Host';
import { mondayKey, addDays, dayKey } from '../store/dates';

// Topo: pato de 96 e a fala com o nome inteiro (quebra em vez de cortar).
export function DeskHost({ name, right }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
      <Duck mood="host" size={96} />
      <View accessible accessibilityRole="header" accessibilityLabel={`Bonjour, ${name}`} style={{ flex: 1, minWidth: 0 }}>
        <SpeechBalloon parts={[{ t: 'Bonjour, ', fr: true }, { t: `${name} !`, fr: true }]} large style={{ alignSelf: 'flex-start', maxWidth: '100%' }} />
      </View>
      {right ? <View style={{ alignSelf: 'flex-start' }}>{right}</View> : null}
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
        const long = String(s.value).length > 4;
        return (
          <Pressable key={s.id} onPress={() => onPress(s.id)} accessibilityRole="button" accessibilityLabel={`${s.value} ${s.label.replace('\n', ' ')}. Toque para entender`} style={{ width: 92, height: 92, padding: 3, borderRadius: 46, borderWidth: 2, borderColor: s.color, transform: [{ rotate: tilt[i % 3] }] }}>
            <View style={{ flex: 1, borderRadius: 43, borderWidth: 1, borderColor: s.color, alignItems: 'center', justifyContent: 'center' }}>
              <Text maxFontSizeMultiplier={1.2} style={[{ fontFamily: fonts.display, fontSize: long ? fs.lg : fs.prompt, lineHeight: long ? 26 : 32, color: s.color }, tnum]}>{s.value}</Text>
              <Text maxFontSizeMultiplier={1.2} style={{ fontFamily: fonts.bodySemi, fontSize: fs.xs, lineHeight: 14, color: t.text2, textAlign: 'center' }}>{s.label}</Text>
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

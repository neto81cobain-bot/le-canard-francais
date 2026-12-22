// Sound map: every tricky French sound contrast, with a mouth tip and its own training.
import React, { useState } from 'react';
import { View, Text, Pressable } from 'react-native';
import { router } from 'expo-router';
import { useTheme, fonts, radius, elevation } from '../theme';
import { T, Screen, Tap, Chip } from '../components/ui';
import Icon from '../components/Icon';
import Duck from '../components/Duck';
import { AudioButton } from '../components/extras';
import Mouth from '../components/Mouth';

const MOUTH = { 'u-ou': 'rounded', 'in-an': 'nasal', 'in-on': 'nasal', 'an-on': 'nasal', 'o-on': 'nasal', 'e-é': 'spread', 'é-è': 'spread', 'eu-é': 'rounded', 'eu-è': 'rounded', 'eu-u': 'rounded', 'ch-j': 'rounded', 's-z': 'spread' };
import { SOUND_GROUPS, MINIMAL_PAIRS } from '../content/skills';
import { pl } from '../services/plural';


export default function Sounds() {
  const t = useTheme();
  const [mouth, setMouth] = useState(null);
  const groups = Object.entries(SOUND_GROUPS).map(([id, g]) => ({ id, ...g, pairs: MINIMAL_PAIRS.filter((p) => p.group === id) })).filter((g) => g.pairs.length);
  return (
    <Screen title="Mapa de sons">
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 10 }}>
        <Duck mood="listen" size={80} />
        <T v="bodyBold" style={{ flex: 1 }}>Os sons que mais confundem brasileiros. Leia a dica de boca, ouça os exemplos e treine só aquele som.</T>
      </View>
      <View style={{ gap: 12 }}>
        {groups.map((g, i) => {
          const ex = g.pairs[0];
          // Uma cor só (7.5): a cor por card não codificava nada e quebrava a paridade dos temas.
          const c = t.mode === 'dark' ? t.link : t.primary;
          return (
            <View key={g.id} style={{ ...elevation(t, 1), backgroundColor: t.surface, borderRadius: radius.lg, borderWidth: 1, borderColor: t.border, padding: 14, gap: 10 }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                <View style={{ paddingHorizontal: 12, paddingVertical: 6, borderRadius: 12, backgroundColor: t.primary }}>
                  <Text style={{ fontFamily: fonts.display, fontSize: 17, color: t.onPrimary }}>{g.title}</Text>
                </View>
                <View style={{ flex: 1 }} />
                <Chip label={`${pl(g.pairs.length, 'par', 'pares')}`} />
              </View>
              <T v="small" color={t.text}>{g.tip}</T>
              <Pressable onPress={() => setMouth(mouth === g.id ? null : g.id)} accessibilityRole="button" style={{ minHeight: 44, justifyContent: 'center', alignSelf: 'flex-start' }}>
                <Text style={{ fontFamily: fonts.bodyHeavy, fontSize: 13, color: c }}>{mouth === g.id ? 'Esconder a boca' : 'Ver a posição da boca'}</Text>
              </Pressable>
              {mouth === g.id ? <Mouth shape={MOUTH[g.id] || 'neutral'} color={c} /> : null}
              <View style={{ flexDirection: 'row', gap: 10 }}>
                {[[ex.a, ex.pa], [ex.b, ex.pb]].map(([w, pt]) => (
                  <View key={w} style={{ flex: 1, flexDirection: 'row', alignItems: 'center', gap: 8, padding: 8, borderRadius: 12, backgroundColor: t.bg }}>
                    <AudioButton text={w} size={34} />
                    <View style={{ flex: 1 }}>
                      <T v="bodyBold">{w}</T>
                      <T v="caption">{pt}</T>
                    </View>
                  </View>
                ))}
              </View>
              <Tap onPress={() => router.push({ pathname: '/practice/[mode]', params: { mode: 'pairs', group: g.id } })} style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, paddingVertical: 10, borderRadius: 12, backgroundColor: c + '22' }}>
                <Icon name="headphones" size={18} color={c} />
                <Text style={{ fontFamily: fonts.bodyHeavy, color: c, fontSize: 14 }}>Treinar este som</Text>
              </Tap>
            </View>
          );
        })}
      </View>
    </Screen>
  );
}

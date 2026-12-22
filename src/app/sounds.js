// Sound map: every tricky French sound contrast, with a mouth tip and its own training.
import React, { useState } from 'react';
import { View, Text, Pressable, ScrollView } from 'react-native';
import { router } from 'expo-router';
import { useTheme, fonts, radius, elevation, fs } from '../theme';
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
  const [more, setMore] = useState({});
  const groups = Object.entries(SOUND_GROUPS).map(([id, g]) => ({ id, ...g, pairs: MINIMAL_PAIRS.filter((p) => p.group === id) })).filter((g) => g.pairs.length);
  return (
    <Screen title="Mapa de sons">
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 10 }}>
        <Duck mood="listen" size={80} />
        <T v="bodyBold" style={{ flex: 1 }}>Os sons que mais confundem brasileiros. Leia a dica de boca, ouça os exemplos e treine só aquele som.</T>
      </View>
      <View style={{ gap: 12 }}>
        {groups.map((g, i) => {
          // Uma cor só (7.5): a cor por card não codificava nada e quebrava a paridade dos temas.
          const c = t.mode === 'dark' ? t.link : t.primary;
          return (
            <View key={g.id} style={{ ...elevation(t, 1), backgroundColor: t.surface, borderRadius: radius.lg, borderWidth: 1, borderColor: t.border, padding: 14, gap: 10 }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                <View style={{ paddingHorizontal: 12, paddingVertical: 6, borderRadius: radius.md, backgroundColor: t.primary }}>
                  <Text style={{ fontFamily: fonts.display, fontSize: fs.fr, color: t.onPrimary }}>{g.title}</Text>
                </View>
                <View style={{ flex: 1 }} />
                <Chip label={`${pl(g.pairs.length, 'par', 'pares')}`} />
              </View>
              {/* 7.5: explicação recolhida em 2 linhas com "mais" (o card estava denso demais). */}
              <T v="small" color={t.text}>{more[g.id] ? g.tip : (String(g.tip).match(/^[^.!?]*[.!?]/) || [g.tip])[0]}</T>
              {!more[g.id] && String(g.tip || '').length > 90 ? (
                <Pressable onPress={() => setMore((m) => ({ ...m, [g.id]: true }))} accessibilityRole="button" accessibilityLabel={`Ler mais sobre ${g.title}`} style={{ minHeight: 40, justifyContent: 'center', alignSelf: 'flex-start' }}>
                  <Text style={{ fontFamily: fonts.bodyBold, fontSize: fs.meta, color: c }}>mais</Text>
                </Pressable>
              ) : null}
              <Pressable onPress={() => setMouth(mouth === g.id ? null : g.id)} accessibilityRole="button" style={{ minHeight: 44, justifyContent: 'center', alignSelf: 'flex-start' }}>
                <Text style={{ fontFamily: fonts.bodyHeavy, fontSize: fs.meta, color: c }}>{mouth === g.id ? 'Esconder a boca' : 'Ver a posição da boca'}</Text>
              </Pressable>
              {mouth === g.id ? <Mouth shape={MOUTH[g.id] || 'neutral'} color={c} /> : null}
              {/* Pares em linha única rolável: todos os pares do som, não só um. */}
              <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginHorizontal: -14 }} contentContainerStyle={{ paddingHorizontal: 14, gap: 10 }}>
                {g.pairs.flatMap((p) => [[p.a, p.pa], [p.b, p.pb]]).map(([w, pt], k) => (
                  <View key={w + k} style={{ minWidth: 132, flexDirection: 'row', alignItems: 'center', gap: 8, padding: 8, borderRadius: radius.md, backgroundColor: t.bg }}>
                    <AudioButton text={w} size={40} />
                    <View>
                      <Text accessibilityLanguage="fr-FR" style={{ fontFamily: fonts.displayItalic, fontSize: fs.fr, color: t.text }}>{w}</Text>
                      <T v="caption">{pt}</T>
                    </View>
                  </View>
                ))}
              </ScrollView>
              <Tap onPress={() => router.push({ pathname: '/practice/[mode]', params: { mode: 'pairs', group: g.id } })} style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, paddingVertical: 10, borderRadius: radius.md, backgroundColor: c + '22' }}>
                <Icon name="headphones" size={18} color={c} />
                <Text style={{ fontFamily: fonts.bodyHeavy, color: c, fontSize: fs.sm }}>Treinar este som</Text>
              </Tap>
            </View>
          );
        })}
      </View>
    </Screen>
  );
}

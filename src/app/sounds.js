// Sound map: every tricky French sound contrast, with a mouth tip and its own training.
import React, { useState } from 'react';
import { View, Text, Pressable } from 'react-native';
import { router } from 'expo-router';
import { useTheme, fonts, radius, elevation, fs } from '../theme';
import { T, Screen, Chip, Button } from '../components/ui';
import { ChipScroll } from '../components/kit';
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
          // Uma cor só (7.5): a cor por card não codificava nada e quebrava a paridade dos temas.
          const c = t.mode === 'dark' ? t.link : t.primary;
          return (
            <View key={g.id} style={{ ...elevation(t, 1), backgroundColor: t.surface, borderRadius: radius.lg, borderWidth: 1, borderColor: t.border, padding: 12, gap: 6 }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                <View style={{ paddingHorizontal: 12, paddingVertical: 6, borderRadius: radius.md, backgroundColor: t.primary }}>
                  <Text style={{ fontFamily: fonts.display, fontSize: fs.fr, color: t.onPrimary }}>{g.title}</Text>
                </View>
                <Chip label={`${pl(g.pairs.length, 'par', 'pares')}`} style={{ flex: 1 }} />
                <Button title="Treinar" icon="headphones" small variant="outline" onPress={() => router.push({ pathname: '/practice/[mode]', params: { mode: 'pairs', group: g.id } })} />
              </View>
              {/* Uma frase da dica; "Dica de boca" abre a explicação inteira e o desenho. */}
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
                <T v="small" color={t.text} style={{ flex: 1 }}>{mouth === g.id ? g.tip : (String(g.tip).match(/^[^.!?]*[.!?]/) || [g.tip])[0]}</T>
                <Pressable onPress={() => setMouth(mouth === g.id ? null : g.id)} accessibilityRole="button" accessibilityState={{ expanded: mouth === g.id }} accessibilityLabel={`Dica de boca para ${g.title}`} style={{ minHeight: 44, justifyContent: 'center' }}>
                  <Text style={{ fontFamily: fonts.bodyBold, fontSize: fs.meta, color: c }}>{mouth === g.id ? 'Fechar' : 'Dica de boca'}</Text>
                </Pressable>
              </View>
              {mouth === g.id ? <Mouth shape={MOUTH[g.id] || 'neutral'} color={c} /> : null}
              {/* Pares em linha única rolável: todos os pares do som, não só um. */}
              <ChipScroll bleed={12} pad={12} fade={t.surface}>
                {g.pairs.flatMap((p) => [[p.a, p.pa], [p.b, p.pb]]).map(([w, pt], k) => (
                  <View key={w + k} style={{ minWidth: 132, flexDirection: 'row', alignItems: 'center', gap: 8, padding: 8, borderRadius: radius.md, backgroundColor: t.bg }}>
                    <AudioButton text={w} size={40} />
                    <View>
                      <Text accessibilityLanguage="fr-FR" style={{ fontFamily: fonts.displayItalic, fontSize: fs.fr, color: t.text }}>{w}</Text>
                      <T v="caption">{pt}</T>
                    </View>
                  </View>
                ))}
              </ChipScroll>
            </View>
          );
        })}
      </View>
    </Screen>
  );
}

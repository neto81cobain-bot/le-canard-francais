// Vocabulary trails by subject: browse words (gender colours) and train each theme.
import React, { useState } from 'react';
import { View, Text, Pressable } from 'react-native';
import { router } from 'expo-router';
import { useStore } from '../store';
import { useTheme, fonts, radius } from '../theme';
import { T, Screen, Tap, Chip, Button, Sheet, ProgressBar } from '../components/ui';
import Duck from '../components/Duck';
import Icon from '../components/Icon';
import { AudioButton } from '../components/extras';
import { VOCAB_THEMES, genderColor, GENDER_COLORS } from '../content/vocab';

export default function Vocab() {
  const { state, actions } = useStore();
  const t = useTheme();
  const [open, setOpen] = useState(null);
  const theme = VOCAB_THEMES.find((v) => v.id === open);
  const known = (th) => th.words.filter((w) => state.srs?.[w.key]).length;

  return (
    <Screen title="Trilhas de vocabulário">
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 6 }}>
        <Duck mood="teach" size={80} />
        <View style={{ flex: 1, gap: 4 }}>
          <T v="bodyBold">Palavras por assunto, com imagem e som.</T>
          <View style={{ flexDirection: 'row', gap: 16, flexWrap: 'wrap' }}>
            <Text style={{ fontFamily: fonts.bodyBold, fontSize: 14, color: GENDER_COLORS.m }}>le · masculino</Text>
            <Text style={{ fontFamily: fonts.bodyBold, fontSize: 14, color: GENDER_COLORS.f }}>la · feminino</Text>
          </View>
        </View>
      </View>
      <View style={{ marginTop: 24 }}>
        {VOCAB_THEMES.map((th, i) => {
          const k = known(th);
          return (
            <Tap key={th.id} onPress={() => setOpen(th.id)} scaleTo={0.99} style={{ paddingVertical: 14, gap: 8, borderTopWidth: i ? 1 : 0, borderTopColor: t.border }}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 12 }}>
                <T v="bodyBold" style={{ flex: 1 }}>{th.title}</T>
                <Chip label={`${k}/${th.words.length}`} />
                <Icon name="chevron" size={18} color={t.text3} />
              </View>
              <ProgressBar value={k / th.words.length} />
            </Tap>
          );
        })}
      </View>

      <Sheet visible={!!theme} onClose={() => setOpen(null)}>
        {theme ? (
          <>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 10 }}>
              <T v="h3" style={{ flex: 1 }}>{theme.title}</T>
            </View>
            <Button title="Treinar esta trilha" onPress={() => { setOpen(null); router.push({ pathname: '/practice/[mode]', params: { mode: 'vocab', key: theme.id } }); }} />
            <View style={{ gap: 6, marginTop: 12 }}>
              {theme.words.map((w) => (
                <View key={w.fr} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 8 }}>
                  <Text style={{ fontSize: 22, width: 30, textAlign: 'center' }}>{w.emoji}</Text>
                  <View style={{ flex: 1 }}>
                    <Text style={{ fontFamily: fonts.bodyHeavy, fontSize: 16, color: genderColor(w.fr, t.text) }}>{w.fr}</Text>
                    <T v="small">{w.pt}</T>
                  </View>
                  <AudioButton text={w.fr} size={34} />
                  <Pressable onPress={() => actions.toggleSaved({ fr: w.fr, pt: w.pt })} hitSlop={8}>
                    <Text style={{ fontSize: 18, opacity: state.saved.find((c) => c.fr === w.fr) ? 1 : 0.35 }}>🔖</Text>
                  </Pressable>
                </View>
              ))}
            </View>
          </>
        ) : null}
      </Sheet>
    </Screen>
  );
}

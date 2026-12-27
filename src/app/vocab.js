// Vocabulary trails by subject: browse words (gender colours) and train each theme.
import React, { useState } from 'react';
import { View, Text, Pressable } from 'react-native';
import { router } from 'expo-router';
import { useStore } from '../store';
import { useTheme, fonts, fs } from '../theme';
import { T, Screen, Button, Sheet } from '../components/ui';
import { ArtRow } from '../components/kit';
import { MotifIcon } from '../components/art/illustration';
import { artFor } from '../components/art/motifs';
import { pl } from '../services/plural';
import Duck from '../components/Duck';
import Icon from '../components/Icon';
import { AudioButton } from '../components/extras';
import { VOCAB_THEMES, genderColor, genderColors } from '../content/vocab';

// Um desenho por assunto, sem repetir.
const VOCAB_ART = { comida: 'croissant', casa: 'house', corpo: 'yoga', roupa: 'dress', trabalho: 'briefcase', natureza: 'tree', cidade: 'building', emocoes: 'balloons', animais: 'dog', familia: 'baby', escola: 'backpack', esportes: 'ball', tempo: 'sun', tecnologia: 'laptop', ambiente: 'leaf', viagem: 'suitcase', tempo2: 'clock', cozinha: 'plate', verbos1: 'pen', cores: 'palette', musica: 'guitar', compras: 'cart', medico: 'pill', hotel: 'bed', restaurante: 'wine', escritorio: 'phone', verbos2: 'bike', personalidade: 'idea', sociedade: 'newspaper', conectores: 'chat' };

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
            <Text style={{ fontFamily: fonts.bodyBold, fontSize: fs.sm, color: genderColors(t).m }}>le · masculino</Text>
            <Text style={{ fontFamily: fonts.bodyBold, fontSize: fs.sm, color: genderColors(t).f }}>la · feminino</Text>
          </View>
        </View>
      </View>
      <View style={{ marginTop: 24 }}>
        {VOCAB_THEMES.map((th, i) => {
          const k = known(th);
          return (
            // Sem progresso, só o total; com progresso, "3 de 20" e a barra.
            <ArtRow key={th.id} divider={!!i} onPress={() => setOpen(th.id)} title={th.title} subtitle={k ? `${k} de ${pl(th.words.length, 'palavra', 'palavras')}` : pl(th.words.length, 'palavra', 'palavras')}
              progress={k / th.words.length} art={<MotifIcon name={VOCAB_ART[th.id] || artFor(th).motif} size={44} plate />} />
          );
        })}
      </View>

      <Sheet visible={!!theme} onClose={() => setOpen(null)} title={theme?.title}>
        {theme ? (
          <>
            <Button title="Treinar esta trilha" onPress={() => { setOpen(null); router.push({ pathname: '/practice/[mode]', params: { mode: 'vocab', key: theme.id } }); }} />
            <View style={{ gap: 6, marginTop: 12 }}>
              {theme.words.map((w) => (
                <View key={w.fr} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 8 }}>
                  <View style={{ flex: 1 }}>
                    <Text style={{ fontFamily: fonts.bodyHeavy, fontSize: fs.md, color: genderColor(w.fr, t.text, t) }}>{w.fr}</Text>
                    <T v="small">{w.pt}</T>
                  </View>
                  <AudioButton text={w.fr} size={34} />
                  <Pressable onPress={() => actions.toggleSaved({ fr: w.fr, pt: w.pt })} hitSlop={12} accessibilityRole="button" accessibilityLabel={`Salvar ${w.fr}`}>
                    <Icon name="bookmark" size={20} color={t.text} fill={state.saved.find((c) => c.fr === w.fr) ? t.text : 'none'} />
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

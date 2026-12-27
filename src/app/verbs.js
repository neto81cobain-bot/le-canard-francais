import React, { useMemo, useState } from 'react';
import { FRENCH_INPUT, ChipScroll, ArtRow } from '../components/kit';
import { View, Text, TextInput, FlatList, Pressable } from 'react-native';
import { router } from 'expo-router';
import { useTheme, fonts, radius, fs } from '../theme';
import { Screen, Chip, Button } from '../components/ui';
import Icon from '../components/Icon';
import { VERBS, MODEL_LABEL, VERB_LEVELS } from '../content/verbs';
import { TopicTile } from '../components/art/SubjectIcon';
import { pl } from '../services/plural';


const VERB_ART = { er: 'topic-lapis', ir: 'topic-relogio', re: 'topic-jornal', irr: 'topic-boina' };

export default function Verbs() {
  const t = useTheme();
  const [q, setQ] = useState('');
  const [lvl, setLvl] = useState(null);
  const [kind, setKind] = useState(null);
  const list = useMemo(() => {
    const norm = (s) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
    return VERBS.filter((v) => (!lvl || v.level === lvl) && (!kind || (kind === 'top' ? v.top : kind === 'refl' ? v.refl : v.m === kind)) && (!q || norm(v.inf).includes(norm(q)) || norm(v.pt).includes(norm(q))))
      .sort((a, b) => a.inf.replace(/^(se |s')/, '').localeCompare(b.inf.replace(/^(se |s')/, ''), 'fr'));
  }, [q, lvl, kind]);

  return (
    <Screen title="Conjugador" scroll={false} padded={false}>
      <View style={{ paddingHorizontal: 20, gap: 10, paddingBottom: 10 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: t.surface, borderRadius: radius.md, borderWidth: 1, borderColor: t.border, paddingHorizontal: 14 }}>
          <Icon name="search" size={20} color={t.text3} />
          <TextInput {...FRENCH_INPUT} accessibilityLanguage={undefined} value={q} onChangeText={setQ} placeholder={`Buscar entre ${pl(VERBS.length, 'verbo', 'verbos')}`} placeholderTextColor={t.text3} style={{ flex: 1, minWidth: 0, paddingVertical: 12, fontFamily: fonts.bodySemi, fontSize: fs.md, color: t.text }} />
        </View>
        <ChipScroll bleed={20} pad={20}>
          {VERB_LEVELS.map((l) => (
            <Pressable key={l} onPress={() => setLvl(lvl === l ? null : l)}>
              <Chip label={l} big bg={lvl === l ? t.skySoft : t.surface2} />
            </Pressable>
          ))}
          {[['top', 'Essenciais'], ['irr', 'Irregulares'], ['refl', 'Pronominais']].map(([k, l]) => (
            <Pressable key={k} onPress={() => setKind(kind === k ? null : k)}>
              <Chip label={l} big bg={kind === k ? t.skySoft : t.surface2} />
            </Pressable>
          ))}
        </ChipScroll>
        <Button title="Treinar conjugação" icon="dumbbell" small onPress={() => router.push({ pathname: '/practice/[mode]', params: { mode: 'verbs', level: lvl || '' } })} />
      </View>
      <FlatList
        data={list}
        keyExtractor={(v) => v.inf}
        contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 40 }}
        ItemSeparatorComponent={() => <View style={{ height: 8 }} />}
        renderItem={({ item: v }) => (
          // Desenho pelo tipo de verbo (grupo, irregular, pronominal); nível no apoio, em texto.
          <ArtRow title={v.inf} titleFr subtitle={`${v.pt} · ${v.level} · ${v.refl ? 'pronominal' : MODEL_LABEL[v.m].split(' (')[0].toLowerCase()}`} accessibilityLabel={`${v.inf}, ${v.pt}, nível ${v.level}`}
            onPress={() => router.push({ pathname: '/verb/[inf]', params: { inf: v.inf } })} style={{ paddingHorizontal: 12, backgroundColor: t.surface, borderRadius: radius.md, borderWidth: 1, borderColor: t.hairline }}
            art={<TopicTile name={v.refl ? 'topic-setas' : VERB_ART[v.m]} />} />
        )}
      />
    </Screen>
  );
}

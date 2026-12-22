import React, { useMemo, useState } from 'react';
import { FRENCH_INPUT } from '../components/kit';
import { View, Text, TextInput, FlatList, Pressable } from 'react-native';
import { router } from 'expo-router';
import { useTheme, fonts, radius, fs } from '../theme';
import { Screen, T, Chip, Button } from '../components/ui';
import Icon from '../components/Icon';
import { VERBS, MODEL_LABEL, VERB_LEVELS } from '../content/verbs';
import { pl } from '../services/plural';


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
        <View style={{ flexDirection: 'row', gap: 6, flexWrap: 'wrap' }}>
          {VERB_LEVELS.map((l) => (
            <Pressable key={l} onPress={() => setLvl(lvl === l ? null : l)}>
              <Chip label={l} big bg={lvl === l ? t.skySoft : t.surface2} />
            </Pressable>
          ))}
          {[['top', '⭐ Essenciais'], ['irr', 'Irregulares'], ['refl', 'Pronominais']].map(([k, l]) => (
            <Pressable key={k} onPress={() => setKind(kind === k ? null : k)}>
              <Chip label={l} big bg={kind === k ? t.skySoft : t.surface2} />
            </Pressable>
          ))}
        </View>
        <Button title="Treinar conjugação" icon="dumbbell" small onPress={() => router.push({ pathname: '/practice/[mode]', params: { mode: 'verbs', level: lvl || '' } })} />
      </View>
      <FlatList
        data={list}
        keyExtractor={(v) => v.inf}
        contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 40 }}
        ItemSeparatorComponent={() => <View style={{ height: 8 }} />}
        renderItem={({ item: v }) => (
          <Pressable onPress={() => router.push({ pathname: '/verb/[inf]', params: { inf: v.inf } })} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: t.surface, borderRadius: radius.md, borderWidth: 1, borderColor: t.border, padding: 14 }}>
            {/* Nível por FORMA, não por cor: selo tonal único com degraus que enchem (A1 = 1 ... C1 = 5).
                As cinco cores de antes colidiam com os papéis fixos (B2 era vermelho = erro). */}
            <View accessibilityLabel={`Nível ${v.level}`} style={{ width: 44, height: 44, borderRadius: radius.md, backgroundColor: t.primarySoft, alignItems: 'center', justifyContent: 'center', gap: 3 }}>
              <Text style={{ fontFamily: fonts.bodyBold, color: t.mode === 'dark' ? t.link : t.primaryDark, fontSize: fs.meta, lineHeight: 16 }}>{v.level}</Text>
              <View style={{ flexDirection: 'row', gap: 2 }}>
                {[0, 1, 2, 3, 4].map((i) => <View key={i} style={{ width: 4, height: 4, borderRadius: 2, backgroundColor: i <= VERB_LEVELS.indexOf(v.level) ? t.ink : `rgba(${t.inkRgb},0.25)` }} />)}
              </View>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={{ fontFamily: fonts.displayItalic, fontSize: fs.read, color: t.text }}>{v.inf}{v.top ? ' ⭐' : ''}</Text>
              <T v="small" numberOfLines={2}>{v.pt} · {MODEL_LABEL[v.m]}</T>
            </View>
            <Icon name="chevron" size={20} color={t.text3} />
          </Pressable>
        )}
      />
    </Screen>
  );
}

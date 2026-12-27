import React, { useMemo, useState } from 'react';
import { FRENCH_INPUT, ChipScroll } from '../components/kit';
import { View, Text, TextInput, FlatList, Pressable } from 'react-native';
import { pl } from '../services/plural';
import { useStore } from '../store';
import { useTheme, fonts, radius, fs } from '../theme';
import { Screen, T, Empty, ProgressBar } from '../components/ui';
import Icon from '../components/Icon';
import { genderColor } from '../content/vocab';
import { AudioButton } from '../components/extras';
import { strength } from '../store/logic';
import { router } from 'expo-router';
import { exportWords } from '../services/export';
import { toast, Alert } from '../services/dialog';

// Força com rótulo, não só cor: nova (nunca revisada), fraca, forte.
function levelOf(item, s) {
  if (!item || !item.last) return 'nova';
  return s > 0.6 ? 'forte' : 'fraca';
}

export default function Dictionary() {
  const { state } = useStore();
  const t = useTheme();
  const doExport = async () => {
    try {
      const n = await exportWords(state);
      if (!n) toast('Ainda não há palavras para exportar.');
    } catch (e) {
      Alert.alert('Não deu para exportar', e.message);
    }
  };
  const [q, setQ] = useState('');
  const [force, setForce] = useState('all');
  // 5.6: "para revisar hoje" primeiro, depois alfabética; filtro por força com rótulo (nova/fraca/forte).
  const list = useMemo(() => {
    const norm = (s) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
    const now = Date.now();
    const all = Object.entries(state.words).map(([fr, v]) => {
      const item = state.srs['w:' + fr];
      const s = strength(item);
      return { fr, ...v, s, level: levelOf(item, s), due: !!item && (item.due || 0) <= now };
    });
    const f = all.filter((w) => (force === 'all' || w.level === force) && (!q || norm(w.fr).includes(norm(q)) || norm(w.pt).includes(norm(q))));
    const bare = (x) => x.fr.replace(/^(le |la |les |l'|un |une )/i, '');
    return f.sort((a, b) => (b.due - a.due) || bare(a).localeCompare(bare(b), 'fr'));
  }, [q, force, state.words, state.srs]);
  const total = Object.keys(state.words).length;
  const dueN = list.filter((w) => w.due).length;

  return (
    <Screen title="Minhas palavras" scroll={false} padded={false} right={!total ? null : <Pressable onPress={doExport} accessibilityRole="button" accessibilityLabel="Exportar minhas palavras" style={{ width: 48, height: 48, alignItems: 'center', justifyContent: 'center' }}><Icon name="upload" size={22} color={t.text2} /></Pressable>}>
      {/* Busca e filtros só existem quando há palavra para procurar. */}
      {total ? (
      <View style={{ paddingHorizontal: 20, paddingBottom: 12 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: t.surface, borderRadius: radius.md, borderWidth: 1, borderColor: t.border, paddingHorizontal: 14 }}>
          <Icon name="search" size={20} color={t.text3} />
          <TextInput {...FRENCH_INPUT} accessibilityLanguage={undefined} value={q} onChangeText={setQ} placeholder="Buscar em francês ou português" placeholderTextColor={t.text3} style={{ flex: 1, minWidth: 0, paddingVertical: 12, fontFamily: fonts.bodySemi, fontSize: fs.md, color: t.text }} />
        </View>
        <ChipScroll style={{ paddingTop: 10 }}>
          {[['all', 'Todas'], ['nova', 'Novas'], ['fraca', 'Fracas'], ['forte', 'Fortes']].map(([k, l]) => (
            <Pressable key={k} onPress={() => setForce(k)} accessibilityRole="button" accessibilityState={{ selected: force === k }}
              style={{ minHeight: 44, paddingHorizontal: 14, borderRadius: radius.pill, flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: force === k ? t.accent : 'transparent', borderWidth: 1, borderColor: force === k ? t.accent : t.borderStrong }}>
              {force === k ? <Icon name="check" size={14} color={t.onAccent} stroke={2.6} /> : null}
              <Text style={{ fontFamily: fonts.bodyBold, fontSize: fs.sm, color: force === k ? t.onAccent : t.text }}>{l}</Text>
            </Pressable>
          ))}
        </ChipScroll>
        <T v="caption" style={{ marginTop: 8 }}>{pl(list.length, 'palavra', 'palavras')}{dueN ? ` · ${dueN} para revisar hoje (no topo)` : ''}</T>
      </View>
      ) : null}
      {!list.length ? (
        <View style={{ paddingHorizontal: 20 }}><Empty fill={total ? 150 : true} scene={total ? null : 'historia'} emoji="📖" title={q || force !== 'all' ? 'Essa palavra não está aqui' : 'Sua primeira palavra vem na lição'} text={total ? 'Tente outra palavra ou troque o filtro.' : 'Cada palavra que você aprende nas lições aparece aqui, com áudio.'} action={total ? null : 'Começar uma lição'} onAction={() => router.replace('/(tabs)')} /></View>
      ) : (
        <FlatList
          data={list}
          keyExtractor={(w) => w.fr}
          contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 40 }}
          ItemSeparatorComponent={() => <View style={{ height: 8 }} />}
          renderItem={({ item: w }) => (
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 64, backgroundColor: t.surface, borderRadius: radius.md, borderWidth: 1, borderColor: t.inputBorder, paddingHorizontal: 14, paddingVertical: 10 }}>
              <View style={{ flex: 1, gap: 3 }}>
                <Text style={{ fontFamily: fonts.displayItalic, fontSize: fs.fr, color: genderColor(w.fr, t.text, t) }}>{w.fr}</Text>
                <T v="small">{w.pt}</T>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                  <View style={{ flex: 1 }}><ProgressBar value={Math.max(0.05, w.s)} height={5} color={w.level === 'forte' ? t.success : w.level === 'fraca' ? t.gold : t.text3} /></View>
                  <T v="caption" color={t.text2}>{w.due ? 'revisar hoje' : w.level}</T>
                </View>
              </View>
              <AudioButton text={w.fr} size={40} />
            </View>
          )}
        />
      )}
    </Screen>
  );
}

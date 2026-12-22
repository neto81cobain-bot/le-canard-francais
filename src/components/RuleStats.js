// “Onde você mais erra”: acertos e erros por regra de gramática, com atalhos.
import { View, Text, Pressable } from 'react-native';
import { router } from 'expo-router';
import { useStore } from '../store';
import { useTheme, fonts, fs } from '../theme';
import { T, ProgressBar } from './ui';
import { GRAMMAR } from '../content/grammar';

const BY_ID = Object.fromEntries(GRAMMAR.map((g) => [g.id, g]));

export function ruleRanking(state, min = 3) {
  return Object.entries(state.ruleStats || {})
    .map(([id, r]) => ({ id, g: BY_ID[id], total: r.ok + r.wrong, rate: r.ok / Math.max(1, r.ok + r.wrong), ...r }))
    .filter((x) => x.g && x.total >= min)
    .sort((a, b) => a.rate - b.rate || b.wrong - a.wrong);
}

export default function RuleStats({ style, limit = 5, hideEmpty = false }) {
  const { state } = useStore();
  const t = useTheme();
  const list = ruleRanking(state).slice(0, limit);
  if (hideEmpty && !list.length) return null;
  return (
    <View style={[{ gap: 4 }, style]}>
      <T v="h3">Onde você mais erra</T>
      {!list.length ? (
        <T v="small" style={{ marginTop: 4 }}>Faça algumas lições e treinos de gramática. Aqui vai aparecer, regra por regra, o que mais pega para você.</T>
      ) : (
        list.map((x, i) => {
          const pct = Math.round(x.rate * 100);
          return (
            <View key={x.id} style={{ gap: 8, paddingVertical: 12, borderBottomWidth: i === list.length - 1 ? 0 : 1, borderBottomColor: t.border }}>
              <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 8 }}>
                <Text numberOfLines={2} style={{ flex: 1, fontFamily: fonts.bodySemi, fontSize: fs.md, color: t.text }}>{x.g.title}</Text>
                <Text style={{ fontFamily: fonts.bodyBold, fontSize: fs.sm, color: pct < 60 ? t.error : t.text2, fontVariant: ['tabular-nums'] }}>{pct}%</Text>
              </View>
              <ProgressBar value={x.rate} />
              <View style={{ flexDirection: 'row', gap: 20 }}>
                <T v="caption" style={{ flex: 1, fontVariant: ['tabular-nums'] }}>{x.ok} acertos · {x.wrong} erros</T>
                <Pressable hitSlop={10} accessibilityRole="button" onPress={() => router.push({ pathname: '/grammar', params: { open: x.id } })}>
                  <Text style={{ fontFamily: fonts.bodyBold, fontSize: fs.meta, color: t.text, textDecorationLine: 'underline' }}>Rever regra</Text>
                </Pressable>
                {x.g.bank || x.g.verbs ? (
                  <Pressable hitSlop={10} accessibilityRole="button" onPress={() => router.push({ pathname: '/practice/[mode]', params: x.g.verbs ? { mode: 'verbs' } : { mode: 'bank', key: x.g.bank } })}>
                    <Text style={{ fontFamily: fonts.bodyBold, fontSize: fs.meta, color: t.text, textDecorationLine: 'underline' }}>Treinar</Text>
                  </Pressable>
                ) : null}
              </View>
            </View>
          );
        })
      )}
    </View>
  );
}

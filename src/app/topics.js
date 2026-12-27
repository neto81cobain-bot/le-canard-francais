// All "Treino por tema" topics: hand-made topics + one topic per lesson.
import React, { useState } from 'react';
import { View, Text } from 'react-native';
import { router } from 'expo-router';
import { useStore } from '../store';
import { useTheme, fonts, radius, fs } from '../theme';
import { T, Screen, Tap, Chip } from '../components/ui';
import Icon from '../components/Icon';
import { BANK_TOPICS, LESSON_TOPICS, UNITS } from '../content';
import { toast } from '../services/dialog';
import { TopicIcon, topicPlate } from '../components/art/topicIcons';
import { MotifIcon } from '../components/art/illustration';
import { wordMotif } from '../components/art/motifs';

function TopicTile({ b, locked, best }) {
  const t = useTheme();
  return (
    <Tap onPress={() => (locked ? toast(`Libera na unidade ${b.unit}`) : router.push({ pathname: '/practice/[mode]', params: { mode: 'bank', key: b.key } }))} style={{ width: '48%', flexGrow: 1, alignItems: 'flex-start', gap: 8, padding: 12, minHeight: 104, borderRadius: radius.lg, backgroundColor: locked ? t.surface2 : t.surface, borderWidth: 1, borderColor: t.border }}>
      {/* Desenho próprio do tema (36dp, faixa 28–40) num quadro suave do tema de 56 (48–64). Temas: topicIcons.js;
          lições: o desenho do assunto (motifs). Mesmo desenho nos dois temas; só o quadro muda. */}
      <View style={{ width: 56, height: 56, borderRadius: radius.md, backgroundColor: locked ? t.surface3 : topicPlate(b.color, t.mode), alignItems: 'center', justifyContent: 'center' }}>
        {locked ? <Icon name="lock" size={20} color={t.text3} /> : String(b.key).startsWith('l:') ? (wordMotif(b.emoji) ? <MotifIcon name={wordMotif(b.emoji)} size={40} plate={false} /> : <TopicIcon title={b.title} size={36} />) : <TopicIcon topic={b.key} title={b.title} size={36} />}
      </View>
      {/* Texto embaixo do ícone, com a largura toda do cartão: o título quebra inteiro, nunca no meio da palavra. */}
      <View style={{ alignSelf: 'stretch' }}>
        <Text style={{ fontFamily: fonts.bodyHeavy, fontSize: fs.sm, color: locked ? t.text2 : t.text }}>{b.title}</Text>
        <Text style={{ fontFamily: fonts.bodySemi, fontSize: fs.xs, color: t.text2 }}>{best ? `Melhor: ${best}%` : b.level || b.sub}</Text>
      </View>
    </Tap>
  );
}

export default function Topics() {
  const { state } = useStore();
  const t = useTheme();
  const [tab, setTab] = useState('temas');
  return (
    <Screen title="Treino por tema">
      <View style={{ flexDirection: 'row', gap: 6, padding: 4, borderRadius: radius.lg, backgroundColor: t.surface2, marginBottom: 14 }}>
        {[['temas', `Temas (${BANK_TOPICS.length})`], ['licoes', `Por lição (${LESSON_TOPICS.length})`]].map(([id, l]) => (
          <Tap key={id} onPress={() => setTab(id)} style={{ flex: 1, alignItems: 'center', justifyContent: 'center', minHeight: 44, borderRadius: radius.md, backgroundColor: tab === id ? t.surface : 'transparent' }}>
            <Text style={{ fontFamily: fonts.bodyHeavy, fontSize: fs.meta, color: tab === id ? t.text : t.text2 }}>{l}</Text>
          </Tap>
        ))}
      </View>
      {tab === 'temas' ? (
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
          {BANK_TOPICS.map((b) => <TopicTile key={b.key} b={b} best={state.bankBest[b.key]} />)}
        </View>
      ) : (
        UNITS.map((u) => {
          const list = LESSON_TOPICS.filter((x) => x.unit === u.number);
          if (!list.length) return null;
          const locked = u.number > state.unlockedUnit;
          return (
            <View key={u.id} style={{ marginBottom: 16 }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 8 }}>
                <T v="label" style={{ flex: 1 }}>Unidade {u.number} · {u.title}</T>
                <Chip label={u.level} />
              </View>
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
                {list.map((b) => <TopicTile key={b.key} b={b} locked={locked} best={state.bankBest[b.key]} />)}
              </View>
            </View>
          );
        })
      )}
    </Screen>
  );
}

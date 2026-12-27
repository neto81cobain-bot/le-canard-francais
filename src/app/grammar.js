// Pocket grammar: quick cards with a table, examples, a tip and a practice button.
import React, { useState } from 'react';
import { View, Text, Pressable } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { useStore } from '../store';
import { useTheme, fonts, radius, elevation, fs } from '../theme';
import { ArtRow, ChipScroll } from '../components/kit';
import { TopicTile } from '../components/art/SubjectIcon';
import { pl } from '../services/plural';
import { T, Screen, Chip, Button } from '../components/ui';
import Duck from '../components/Duck';
import { AudioButton } from '../components/extras';
import { GRAMMAR } from '../content/grammar';
import { speak } from '../services/speech';

const RULE_ART = { 'etre-avoir': 'topic-cracha', articles: 'topic-jornal', partitifs: 'topic-queijo', negation: 'topic-non', present: 'topic-calendario', questions: 'topic-pergunta', possessifs: 'topic-bolsa', prepositions: 'topic-lugar', passe: 'topic-ampulheta', imparfait: 'topic-balanca', futur: 'topic-nuvem', pronoms: 'topic-setas', conditionnel: 'topic-paleta', subjonctif: 'topic-alvo', relatifs: 'topic-lapis', oral: 'topic-boca' };
const LV = ['A1', 'A2', 'B1', 'B2'];

export default function Grammar() {
  const t = useTheme();
  const { open: openParam } = useLocalSearchParams();
  const [open, setOpen] = useState(openParam || null);
  const [lv, setLv] = useState(openParam ? GRAMMAR.find((g) => g.id === openParam)?.level || 'all' : 'all');
  const { state } = useStore();
  const best = (g) => (g.bank && state.bankBest?.[g.bank]) || 0;
  const list = GRAMMAR.filter((g) => lv === 'all' || g.level === lv);
  return (
    <Screen title="Gramática de bolso">
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 10 }}>
        <Duck mood="teach" size={76} />
        <T v="bodyBold" style={{ flex: 1 }}>O essencial de cada regra em 1 minuto, com tabela, exemplos e treino.</T>
      </View>
      <ChipScroll style={{ marginBottom: 12 }} bleed={20} pad={20}>
        {['all', ...LV].map((l) => (
          <Pressable key={l} onPress={() => setLv(l)}>
            <Chip label={l === 'all' ? 'Todas' : l} big bg={lv === l ? t.primary : t.surface2} color={lv === l ? t.onPrimary : t.text2} />
          </Pressable>
        ))}
      </ChipScroll>
      <View style={{ gap: 10 }}>
        {list.map((g) => {
          const isOpen = open === g.id;
          return (
            <View key={g.id} style={{ ...elevation(t, 1), backgroundColor: t.surface, borderRadius: radius.lg, borderWidth: 1, borderColor: isOpen ? t.text : t.border, overflow: 'hidden' }}>
              <ArtRow onPress={() => setOpen(isOpen ? null : g.id)} expanded={isOpen} title={g.title} right={isOpen ? 'down' : 'chevron'} style={{ paddingHorizontal: 12 }}
                subtitle={best(g) ? `${g.level} · melhor nota ${best(g)}%` : `${g.level} · ${pl(g.ex.length, 'exemplo', 'exemplos')}`} progress={best(g) / 100}
                art={<TopicTile name={RULE_ART[g.id]} title={g.title} />} />
              {isOpen ? (
                <View style={{ paddingHorizontal: 14, paddingBottom: 14, gap: 10 }}>
                  <T v="body" color={t.text}>{g.rule}</T>
                  {g.rows?.length ? (
                    <View style={{ borderRadius: radius.md, borderWidth: 1, borderColor: t.border, overflow: 'hidden' }}>
                      {g.head ? (
                        <View style={{ flexDirection: 'row', backgroundColor: t.surface2 }}>
                          {g.head.map((h, i) => <Text key={i} style={{ flex: i === 0 ? 1.1 : 1, padding: 8, fontFamily: fonts.bodyHeavy, fontSize: fs.xs, color: t.text2 }}>{h}</Text>)}
                        </View>
                      ) : null}
                      {g.rows.map((r, i) => (
                        <View key={i} style={{ flexDirection: 'row', borderTopWidth: 1, borderTopColor: t.border }}>
                          {r.map((c, j) => (
                            <Text key={j} onPress={j > 0 ? () => speak(c) : undefined} style={{ flex: j === 0 ? 1.1 : 1, padding: 8, fontFamily: j === 0 ? fonts.bodySemi : fonts.bodyBold, fontSize: fs.sm, color: j === 0 ? t.text2 : t.text }}>{c}</Text>
                          ))}
                        </View>
                      ))}
                    </View>
                  ) : null}
                  {g.ex.map((e) => {
                    const [fr, pt] = e.split('|');
                    return (
                      <View key={e} style={{ flexDirection: 'row', gap: 10, alignItems: 'center', padding: 8, borderRadius: radius.md, backgroundColor: t.bg }}>
                        <AudioButton text={fr.replace(/\(.*?\)/g, '')} size={32} />
                        <View style={{ flex: 1 }}>
                          <T v="bodyBold">{fr}</T>
                          <T v="small">{pt}</T>
                        </View>
                      </View>
                    );
                  })}
                  {g.tip ? (
                    <View style={{ flexDirection: 'row', gap: 8, paddingLeft: 12, paddingVertical: 2, borderLeftWidth: 2, borderLeftColor: t.text }}>
                      
                      <T v="small" color={t.text} style={{ flex: 1 }}>{g.tip}</T>
                    </View>
                  ) : null}
                  {g.bank || g.verbs ? (
                    <Button title="Praticar esta regra" small onPress={() => router.push({ pathname: '/practice/[mode]', params: g.verbs ? { mode: 'verbs' } : { mode: 'bank', key: g.bank } })} />
                  ) : null}
                </View>
              ) : null}
            </View>
          );
        })}
      </View>
    </Screen>
  );
}

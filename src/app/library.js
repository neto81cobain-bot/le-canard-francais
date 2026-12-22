// Biblioteca: tudo para ler e ouvir, em prateleiras por tema (Viagem, Casa e família, Comida...).
// Cada conteúdo é um cartão com o desenho do seu assunto. "Ver tudo" abre a coleção em grade (/colecao).
import React, { useState } from 'react';
import { View, Text, Pressable, ScrollView } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { useStore } from '../store';
import { useTheme, fonts, type, radius, space } from '../theme';
import { SceneIllustration } from '../components/art/illustration';
import { TactileActionButton } from '../components/kit';
import { weekKey } from '../store/dates';
import { T, Screen, Tap } from '../components/ui';
import { storiesRead, STORY_LIST } from '../content/stories';
import { userLevel } from '../content/levels';
import { Shelf, ItemCard } from '../components/art/Cover';
import { itemsOf, shelvesByTheme, shelvesByTier, readNext } from '../components/art/collections';
import { SongSheet } from '../components/SongList';
import { pl } from '../services/plural';

const TABS = [
  ['stories', 'Histórias'],
  ['adventures', 'Aventuras'],
  ['news', 'Notícias'],
  ['music', 'Música'],
];

export default function Library() {
  const { tab: tabParam } = useLocalSearchParams();
  const { state } = useStore();
  const t = useTheme();
  const [tab, setTab] = useState(tabParam || 'stories');
  const [song, setSong] = useState(null);
  const [level, setLevel] = useState('all'); // filtro CEFR
  const all = itemsOf(tab, state, setSong);
  const levels = [...new Set(all.map((i) => i.level).filter(Boolean))].sort();
  const items = level === 'all' ? all : all.filter((i) => i.level === level);
  const shelves = tab === 'music' ? shelvesByTier(items) : shelvesByTheme(items);
  // HISTÓRIA DA SEMANA: uma história liberada e ainda não lida, a mesma a semana toda (escolha pela semana do ano).
  const pool = tab === 'stories' ? all.filter((i) => !i.locked && !i.done) : [];
  const wk = weekKey();
  const week = pool.length ? pool[[...wk].reduce((n, c) => n + c.charCodeAt(0), 0) % pool.length] : null;
  const next = tab === 'stories' ? readNext(state) : [];
  const seeAll = (shelf) => router.push({ pathname: '/colecao', params: { kind: tab, shelf } });

  return (
    <Screen title="Biblioteca">
      <T v="small" style={{ marginBottom: 12 }}>{`Seu nível: ${userLevel(state)}. ${storiesRead(state)} de ${pl(STORY_LIST.length, 'história', 'histórias')} lidas. Você pode espiar um nível acima.`}</T>
      {/* Abas em texto com sublinhado (padrão da plataforma) */}
      <View accessibilityRole="tablist" style={{ flexDirection: 'row', gap: 20, borderBottomWidth: 1, borderBottomColor: t.border }}>
        {TABS.map(([id, l]) => (
          <Tap key={id} onPress={() => setTab(id)} accessibilityRole="tab" accessibilityState={{ selected: tab === id }} style={{ minHeight: 44, justifyContent: 'center', borderBottomWidth: 2, borderBottomColor: tab === id ? t.ink : 'transparent', marginBottom: -1 }}>
            <Text style={{ fontFamily: tab === id ? fonts.bodyBold : fonts.bodySemi, fontSize: 15, color: tab === id ? t.text : t.text3 }}>{l}</Text>
          </Tap>
        ))}
      </View>

      {week ? (
        <View style={{ marginTop: 24, borderRadius: radius.xl, overflow: 'hidden', backgroundColor: t.surface, borderWidth: 1, borderColor: t.hairline }}>
          <SceneIllustration name={`${week.theme || 'viagem'}-${(week.title.length % 3) + 1}`} width={400} height={160} rounded={false} decorative fit="contain" style={{ width: '100%' }} />
          <View style={{ padding: space(5), gap: space(2) }}>
            <Text style={[type.eyebrow, { color: t.accentText }]}>História da semana</Text>
            <Text accessibilityRole="header" accessibilityLanguage="fr-FR" style={[type.sectionTitle, { color: t.text }]}>{week.title}</Text>
            <Text style={[type.small, { color: t.text2 }]}>{week.sub}</Text>
            <TactileActionButton title="Ler agora" icon="book" onPress={week.open} style={{ marginTop: space(2) }} />
          </View>
        </View>
      ) : null}

      {levels.length > 1 ? (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginTop: 20, marginHorizontal: -20 }} contentContainerStyle={{ paddingHorizontal: 20, gap: space(2) }}>
          {['all', ...levels].map((l) => (
            <Pressable key={l} onPress={() => setLevel(l)} accessibilityRole="button" accessibilityState={{ selected: level === l }} accessibilityLabel={l === 'all' ? 'Todos os níveis' : `Nível ${l}`}
              style={{ minHeight: 40, minWidth: 48, paddingHorizontal: space(4), borderRadius: radius.full, alignItems: 'center', justifyContent: 'center', backgroundColor: level === l ? t.primary : t.surface2 }}>
              <Text style={[type.label, { color: level === l ? t.onPrimary : t.text2 }]}>{l === 'all' ? 'Todos' : l}</Text>
            </Pressable>
          ))}
        </ScrollView>
      ) : null}

      {next.length && level === 'all' ? (
        <Shelf title="Para ler agora" style={{ marginTop: 24 }}>
          {next.map((it) => <ItemCard key={it.id} it={it} />)}
        </Shelf>
      ) : null}
      {shelves.map((sh) => (
        <Shelf key={sh.id} title={sh.title} count={sh.items.length} onSeeAll={sh.items.length > 4 ? () => seeAll(sh.id) : null} style={{ marginTop: 28 }}>
          {sh.items.slice(0, 10).map((it) => <ItemCard key={it.id} it={it} />)}
        </Shelf>
      ))}
      {tab === 'music' ? <T v="caption" center style={{ marginTop: 20 }}>As letras não ficam no app. Ouça e leia no serviço de música de sua preferência.</T> : null}
      <SongSheet song={song} onClose={() => setSong(null)} />
    </Screen>
  );
}

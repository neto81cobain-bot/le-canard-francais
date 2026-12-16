// Biblioteca: tudo para ler e ouvir, em prateleiras por tema (Viagem, Casa e família, Comida...).
// Cada conteúdo é um cartão com o desenho do seu assunto. "Ver tudo" abre a coleção em grade (/colecao).
import React, { useState } from 'react';
import { View, Text } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { useStore } from '../store';
import { useTheme, fonts } from '../theme';
import { T, Screen, Tap } from '../components/ui';
import { storiesRead } from '../content/stories';
import { STORY_LIST } from '../content/stories';
import { userLevel } from '../content/levels';
import { Shelf, ItemCard } from '../components/art/Cover';
import { itemsOf, shelvesByTheme, shelvesByTier, readNext } from '../components/art/collections';
import { SongSheet } from '../components/SongList';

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
  const items = itemsOf(tab, state, setSong);
  const shelves = tab === 'music' ? shelvesByTier(items) : shelvesByTheme(items);
  const next = tab === 'stories' ? readNext(state) : [];
  const seeAll = (shelf) => router.push({ pathname: '/colecao', params: { kind: tab, shelf } });

  return (
    <Screen title="Biblioteca">
      <T v="small" style={{ marginBottom: 12 }}>{`Seu nível: ${userLevel(state)}. ${storiesRead(state)} de ${STORY_LIST.length} histórias lidas. Você pode espiar um nível acima.`}</T>
      {/* Abas em texto com sublinhado (padrão da plataforma) */}
      <View accessibilityRole="tablist" style={{ flexDirection: 'row', gap: 20, borderBottomWidth: 1, borderBottomColor: t.border }}>
        {TABS.map(([id, l]) => (
          <Tap key={id} onPress={() => setTab(id)} accessibilityRole="tab" accessibilityState={{ selected: tab === id }} style={{ minHeight: 44, justifyContent: 'center', borderBottomWidth: 2, borderBottomColor: tab === id ? t.ink : 'transparent', marginBottom: -1 }}>
            <Text style={{ fontFamily: tab === id ? fonts.bodyBold : fonts.bodySemi, fontSize: 15, color: tab === id ? t.text : t.text3 }}>{l}</Text>
          </Tap>
        ))}
      </View>

      {next.length ? (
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

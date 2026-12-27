// "Ver tudo" de uma prateleira: a coleção inteira em grade de 2 colunas, numa tela cheia.
import React, { useState } from 'react';
import { useLocalSearchParams } from 'expo-router';
import { useStore } from '../store';
import { T, Screen } from '../components/ui';
import { FlatList, View } from 'react-native';
import { ItemCard } from '../components/art/Cover';
import { itemsOf, shelvesByTheme, shelvesByTier, KIND_LABEL } from '../components/art/collections';
import { SongSheet } from '../components/SongList';

export default function Colecao() {
  const { kind = 'stories', shelf } = useLocalSearchParams();
  const { state } = useStore();
  const [song, setSong] = useState(null);
  const items = itemsOf(kind, state, setSong);
  const shelves = kind === 'music' ? shelvesByTier(items) : shelvesByTheme(items);
  const sh = shelves.find((x) => x.id === shelf) || { title: KIND_LABEL[kind], items };
  const open = sh.items.filter((i) => !i.locked).length;
  return (
    <Screen title={sh.title} scroll={false} padded={false}>
      {/* Lista virtual: só as capas à vista são desenhadas (uma coleção passa de 50 cenas). */}
      <FlatList data={sh.items} numColumns={2} keyExtractor={(it) => it.id} initialNumToRender={8} windowSize={5}
        contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 40, gap: 20 }} columnWrapperStyle={{ gap: 14 }}
        ListHeaderComponent={<T v="small">{`${KIND_LABEL[kind]} · ${sh.items.length} no total, ${open} liberadas`}</T>}
        renderItem={({ item }) => <View style={{ flex: 1, maxWidth: '48%' }}><ItemCard it={item} width={null} /></View>} />
      <SongSheet song={song} onClose={() => setSong(null)} />
    </Screen>
  );
}

// "Ver tudo" de uma prateleira: a coleção inteira em grade de 2 colunas, numa tela cheia.
import React, { useState } from 'react';
import { useLocalSearchParams } from 'expo-router';
import { useStore } from '../store';
import { T, Screen } from '../components/ui';
import { CoverGrid, ItemCard } from '../components/art/Cover';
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
    <Screen title={sh.title}>
      <T v="small" style={{ marginBottom: 16 }}>{`${KIND_LABEL[kind]} · ${sh.items.length} no total, ${open} liberadas`}</T>
      <CoverGrid>
        {sh.items.map((it) => <ItemCard key={it.id} it={it} width={null} />)}
      </CoverGrid>
      <SongSheet song={song} onClose={() => setSong(null)} />
    </Screen>
  );
}

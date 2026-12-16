// Learn with French songs: focus, key words and a link to listen.
import React, { useState } from 'react';
import { View } from 'react-native';
import { T, Screen } from '../components/ui';
import Duck from '../components/Duck';
import { SONGS } from '../content/music';
import { tierOf } from '../content/levels';
import { SongList, SONG_TIERS } from '../components/SongList';
import TierTabs from '../components/TierTabs';

export default function Music() {
  const [tier, setTier] = useState('facil');
  return (
    <Screen title="Música francesa">
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 12 }}>
        <Duck mood="listen" size={76} />
        <T v="bodyBold" style={{ flex: 1 }}>{SONGS.length} canções. Veja o que prestar atenção, aprenda as palavras-chave e ouça no app que preferir.</T>
      </View>
      <TierTabs tiers={SONG_TIERS} value={tier} onChange={setTier} counts={Object.fromEntries(SONG_TIERS.map((x) => [x.id, SONGS.filter((s) => tierOf(s.level).id === x.id).length]))} />
      <View style={{ height: 12 }} />
      <SongList tier={tier} />
    </Screen>
  );
}

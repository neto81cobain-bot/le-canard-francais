// Lista das conversas guiadas (funcionam sem IA e sem internet).
import { useState } from 'react';
import { View } from 'react-native';
import { router } from 'expo-router';
import { useStore } from '../../store';
import { fonts } from '../../theme';
import { T, Screen, Card } from '../../components/ui';
import { ArtRow } from '../../components/kit';
import SubjectIcon from '../../components/art/SubjectIcon';
import Duck from '../../components/Duck';
import TierTabs from '../../components/TierTabs';
import { GUIDED } from '../../content/guided';
import { TIERS, tierOf, levelOpen, unlockAt, CEFR } from '../../content/levels';
import { toast } from '../../services/dialog';

export default function GuidedList() {
  const { state } = useStore();
  const [tier, setTier] = useState(tierOf(CEFR[0]).id);
  const list = GUIDED.filter((g) => tierOf(g.level).id === tier);
  return (
    <Screen title="Conversas guiadas">
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 14 }}>
        <Duck mood="speak" size={72} />
        <T v="small" style={{ flex: 1 }}>O Canard fala, você responde <T v="small" style={{ fontFamily: fonts.bodyHeavy }}>em francês</T> a partir de uma dica. Funciona sem internet e sem IA: a correção compara com respostas-modelo.</T>
      </View>
      <TierTabs tiers={TIERS} value={tier} onChange={setTier} counts={Object.fromEntries(TIERS.map((x) => [x.id, GUIDED.filter((g) => tierOf(g.level).id === x.id).length]))} />
      <View style={{ height: 10 }} />
      <Card padded={false}>
        {list.map((g, i) => {
          const open = levelOpen(g.level, state);
          const best = state.guided?.[g.id];
          return (
            <ArtRow key={g.id} divider={!!i} locked={!open} style={{ paddingHorizontal: 12 }} title={g.title}
              subtitle={best != null ? `${best} de ${g.turns.length} certas · ${g.level}` : g.setting} progress={best != null ? best / g.turns.length : 0}
              art={<SubjectIcon item={g} />}
              onPress={() => (open ? router.push({ pathname: '/guided/[id]', params: { id: g.id } }) : toast(`Libera no nível ${unlockAt(g.level)}`))} />
          );
        })}
      </Card>
    </Screen>
  );
}

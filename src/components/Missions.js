// Missões do dia com o baú. Mora no Clube, junto das outras metas e recompensas (antes ficava na aba Aprender,
// competindo com a lição do dia).
import React, { useState } from 'react';
import { View, Text, Pressable } from 'react-native';
import { useStore } from '../store';
import { useTheme, fonts, radius, tnum, elevation } from '../theme';
import { T, Chip, Button, Sheet, ProgressBar, IconTile } from './ui';
import Icon from './Icon';
import { SignLabel } from './Paris';
import { missionProgress } from '../store/logic';
import { fx } from '../services/feedback';
import { toast } from '../services/dialog';

export function MissionsCard({ style }) {
  const t = useTheme();
  const { state, actions } = useStore();
  const [chest, setChest] = useState(null);
  const missions = missionProgress(state.daily);
  const allMissions = missions.every((m) => m.done);
  return (
    <View style={style}>
          <View>
            <View style={{ flexDirection: 'row', alignItems: 'baseline', marginBottom: 12 }}>
              <View style={{ flex: 1 }}>
                <SignLabel>Missions</SignLabel>
                <T v="h3">Missões do dia</T>
              </View>
              <Pressable
                onPress={() => {
                  if (state.daily.chestOpened) return;
                  if (!allMissions) return toast('Complete as missões de hoje para abrir o baú.');
                  const r = actions.openDailyChest();
                  fx.chest();
                  setChest(r);
                }}
                hitSlop={12}
                accessibilityRole="button"
                accessibilityLabel={state.daily.chestOpened ? 'Baú das missões já aberto' : allMissions ? 'Abrir baú das missões' : 'Baú das missões, complete as missões para abrir'}
                style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}
              >
                <Icon name="gift" size={16} color={allMissions && !state.daily.chestOpened ? t.xp : t.text3} stroke={2} />
                <Text style={{ fontFamily: fonts.bodyBold, fontSize: 14, color: allMissions && !state.daily.chestOpened ? t.link : t.text3 }}>{state.daily.chestOpened ? 'Baú aberto' : allMissions ? 'Abrir o baú' : 'Baú'}</Text>
              </Pressable>
            </View>
            <View style={{ ...elevation(t, 1), borderRadius: radius.lg, backgroundColor: t.surface, paddingHorizontal: 16 }}>
            {missions.map((m, i) => (
              <View key={m.id} accessible accessibilityLabel={`${m.title}, ${m.value} de ${m.target}${m.done ? ', concluída' : ''}`} style={{ flexDirection: 'row', alignItems: 'center', gap: 14, paddingVertical: 14, borderBottomWidth: i === missions.length - 1 ? 0 : 1, borderBottomColor: t.hairline }}>
                {/* furo do picotador: quadrado cheio na cor do XP, ícone branco (mesma peça do canhoto dos bilhetes) */}
                <View style={{ width: 36, height: 36, borderRadius: 6, backgroundColor: m.done ? '#2F7A45' : '#94620F', alignItems: 'center', justifyContent: 'center' }}>
                  <Icon name={m.done ? 'check' : m.icon} size={18} color="#FFFFFF" stroke={2.4} />
                </View>
                <View style={{ flex: 1, gap: 8 }}>
                  <T v="bodyBold" color={m.done ? t.text3 : t.text} numberOfLines={2}>{m.title}</T>
                  {!m.done ? <ProgressBar value={m.value / Math.max(1, m.target)} height={6} color={t.xp} /> : null}
                </View>
                <Text style={[{ fontFamily: fonts.bodyBold, fontSize: 14, lineHeight: 20, color: m.done ? t.success : t.text2, minWidth: 36, textAlign: 'right' }, tnum]}>{m.done ? 'Feita' : `${m.value}/${m.target}`}</Text>
              </View>
            ))}
            </View>
          </View>
      <Sheet visible={!!chest} onClose={() => setChest(null)}>
        <View style={{ alignItems: 'center', gap: 10 }}>
          <IconTile icon="gift" size={72} tone="xp" />
          <T v="h2" center>Baú aberto</T>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 10, marginTop: 4 }}>
            <Chip icon="bolt" label={`+${chest?.xp || 0} XP`} big />
            <Chip icon="gem" label={`+${chest?.coins || 0} moedas`} big />
            {chest?.freeze ? <Chip label="+1 proteção de ofensiva" big /> : null}
          </View>
          {chest?.freeze ? <T v="small" center>Você ganhou um Croissant de reserva: ele protege sua ofensiva num dia sem estudo.</T> : null}
          <Button title="Pegar" onPress={() => setChest(null)} style={{ alignSelf: 'stretch', marginTop: 8 }} />
        </View>
      </Sheet>
    </View>
  );
}

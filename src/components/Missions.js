// Missões do dia com o baú. Mora no Clube, junto das outras metas e recompensas (antes ficava na aba Aprender,
// competindo com a lição do dia).
import React, { useState } from 'react';
import { View, Text, Pressable } from 'react-native';
import { useStore } from '../store';
import { useTheme, fonts, radius, tnum, fs, ART, palettes } from '../theme';
import { T, Chip, Button, Sheet, ProgressBar, IconTile } from './ui';
import Icon from './Icon';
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
                {/* Baú âmbar (recompensa). */}
                <Icon name="gift" size={18} color={state.daily.chestOpened ? t.text3 : t.xp} fill={allMissions && !state.daily.chestOpened ? t.xp : 'none'} stroke={2} />
                <Text style={{ fontFamily: fonts.bodyBold, fontSize: fs.sm, color: allMissions && !state.daily.chestOpened ? t.xpText : t.text3 }}>{state.daily.chestOpened ? 'Baú aberto' : allMissions ? 'Abrir o baú' : 'Baú'}</Text>
              </Pressable>
            </View>
            {/* Missões como bilhetes: canhoto âmbar com o ícone, picote tracejado; missão feita ganha o carimbo VALIDÉ. */}
            <View style={{ gap: 8 }}>
            {missions.map((m) => (
              <View key={m.id} accessible accessibilityLabel={`${m.title}, ${m.value} de ${m.target}${m.done ? ', concluída' : ''}`} style={{ flexDirection: 'row', minHeight: 68, borderRadius: radius.md, backgroundColor: t.surface, borderWidth: 1, borderColor: t.hairline, overflow: 'hidden' }}>
                <View style={{ width: 48, backgroundColor: m.done ? t.surface2 : t.xp, alignItems: 'center', justifyContent: 'center' }}>
                  <Icon name={m.icon} size={22} color={m.done ? t.text3 : palettes.light.text} stroke={2.4} />
                </View>
                <View style={{ width: 1, marginVertical: 8, borderLeftWidth: 1.5, borderStyle: 'dashed', borderColor: t.borderStrong }} />
                <View style={{ flex: 1, gap: 8, justifyContent: 'center', paddingHorizontal: 14, paddingVertical: 12 }}>
                  <T v="bodyBold" color={m.done ? t.text3 : t.text} numberOfLines={2}>{m.title}</T>
                  {!m.done ? <ProgressBar value={m.value / Math.max(1, m.target)} height={6} color={t.xp} /> : null}
                </View>
                <View style={{ justifyContent: 'center', paddingRight: 14 }}>
                  {m.done ? (
                    <View style={{ paddingHorizontal: 6, paddingVertical: 2, borderWidth: 2, borderColor: ART.stamp[t.mode], borderRadius: radius.xs, transform: [{ rotate: '-6deg' }] }}>
                      <Text style={{ fontFamily: fonts.stat, fontSize: fs.xs, letterSpacing: 0.6, color: ART.stamp[t.mode] }}>VALIDÉ</Text>
                    </View>
                  ) : <Text style={[{ fontFamily: fonts.bodyBold, fontSize: fs.sm, lineHeight: 20, color: t.text2, minWidth: 36, textAlign: 'right' }, tnum]}>{`${m.value}/${m.target}`}</Text>}
                </View>
              </View>
            ))}
            </View>
          </View>
      <Sheet visible={!!chest} onClose={() => setChest(null)} title="Baú aberto">
        <View style={{ alignItems: 'center', gap: 10 }}>
          <IconTile icon="gift" size={72} tone="xp" />
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 10, marginTop: 4 }}>
            <Chip icon="bolt" label={`+${chest?.xp || 0} XP`} big />
            <Chip icon="euro" label={`+${chest?.coins || 0} euros`} big />
            {chest?.freeze ? <Chip label="+1 proteção de ofensiva" big /> : null}
          </View>
          {chest?.freeze ? <T v="small" center>Você ganhou um Croissant de reserva: ele protege sua ofensiva num dia sem estudo.</T> : null}
          <Button title="Pegar" onPress={() => setChest(null)} style={{ alignSelf: 'stretch', marginTop: 8 }} />
        </View>
      </Sheet>
    </View>
  );
}

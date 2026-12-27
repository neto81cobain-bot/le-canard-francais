// Smart mistakes notebook: mistakes grouped by kind, with targeted training.
import React, { useMemo, useState } from 'react';
import { View, Pressable } from 'react-native';
import { router } from 'expo-router';
import { useStore } from '../store';
import { useTheme, radius, elevation } from '../theme';
import { T, Screen, Button, Empty } from '../components/ui';
import Icon from '../components/Icon';
import Duck from '../components/Duck';
import { SceneIllustration } from '../components/art/illustration';
import { Alert } from '../services/dialog';
import RuleStats from '../components/RuleStats';
import { MISTAKE_GROUPS, mistakeGroupOf } from '../engine/exercises';
import { pl } from '../services/plural';

const ago = (ts) => {
  const d = Math.floor((Date.now() - (ts || 0)) / 86400000);
  return d <= 0 ? 'hoje' : d === 1 ? 'ontem' : `há ${pl(d, 'dia', 'dias')}`;
};

export default function Mistakes() {
  const { state, actions } = useStore();
  const t = useTheme();
  const [open, setOpen] = useState(undefined);
  const groups = useMemo(() => MISTAKE_GROUPS.map((g) => ({ ...g, items: state.mistakes.filter((m) => mistakeGroupOf(m) === g.id) })).filter((g) => g.items.length), [state.mistakes]);
  const train = (group) => router.push({ pathname: '/practice/[mode]', params: group ? { mode: 'mistakes', group } : { mode: 'mistakes' } });

  if (!state.mistakes.length) {
    return (
      <Screen title="Meus erros">
        <Empty fill scene="praticar" emoji="🎉" title="Conta zerada de erros" text="O que escapar entra aqui, por tipo, para treinar depois." action="Fazer o treino de 5 min" onAction={() => router.replace({ pathname: '/practice/[mode]', params: { mode: 'quick' } })} />
      </Screen>
    );
  }

  return (
    <Screen title="Meus erros">
      {groups.length < 3 ? <SceneIllustration name="praticar" width={400} height={200} fit="contain" decorative style={{ width: '100%', marginBottom: 12 }} /> : null}
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 12 }}>
        {groups.length < 3 ? null : <Duck mood="comfort" size={80} />}
        <View style={{ flex: 1 }}>
          <T v="bodyBold">{pl(state.mistakes.length, 'erro guardado', 'erros guardados')}</T>
          <T v="small">Acertou no treino? O erro sai daqui sozinho.</T>
        </View>
      </View>
      <Button title="Treinar todos" icon="target" onPress={() => train(null)} />
      <RuleStats style={{ marginTop: 14 }} limit={3} hideEmpty />
      <View style={{ gap: 10, marginTop: 14 }}>
        {groups.map((g) => {
          // Com um ou dois tipos, o primeiro já vem aberto (a tela mostra os erros, não só títulos).
          const isOpen = open === undefined ? groups.length < 3 && g === groups[0] : open === g.id;
          return (
            <View key={g.id} style={{ ...elevation(t, 1), backgroundColor: t.surface, borderRadius: radius.lg, borderWidth: 1, borderColor: t.border, overflow: 'hidden' }}>
              {/* 5.6: categoria com contagem e barra de proporção (quanto do total é deste tipo). */}
              <Pressable onPress={() => setOpen(isOpen ? null : g.id)} accessibilityRole="button" accessibilityState={{ expanded: isOpen }} accessibilityLabel={`${g.title}: ${pl(g.items.length, 'erro', 'erros')}`} style={{ padding: 14, gap: 8, minHeight: 64 }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
                  <T v="bodyBold" style={{ flex: 1 }}>{g.title}</T>
                  <T v="bodyBold" color={t.text2}>{g.items.length}</T>
                  <Icon name={isOpen ? 'down' : 'chevron'} size={18} color={t.text3} />
                </View>
                <View style={{ height: 6, borderRadius: 3, backgroundColor: t.progressTrack, overflow: 'hidden' }}>
                  <View style={{ width: `${Math.round((g.items.length / state.mistakes.length) * 100)}%`, height: 6, backgroundColor: t.error }} />
                </View>
              </Pressable>
              {isOpen ? (
                <View style={{ paddingHorizontal: 14, paddingBottom: 14, gap: 8 }}>
                  {g.items.slice(0, 15).map((m) => (
                    <View key={m.id} style={{ flexDirection: 'row', gap: 10, alignItems: 'center', padding: 10, borderRadius: radius.md, backgroundColor: t.bg }}>
                      <View style={{ flex: 1 }}>
                        <T v="small">{String(m.prompt || '').replace(/\n/g, ' ')}</T>
                        <T v="bodyBold" color={t.success}>✓ {String(m.answer || '')}</T>
                      </View>
                      <T v="caption">{ago(m.at)}</T>
                      <Pressable hitSlop={14} accessibilityRole="button" accessibilityLabel="Tirar de Meus erros" onPress={() => actions.clearMistake(m.id)}><Icon name="close" size={16} color={t.text3} /></Pressable>
                    </View>
                  ))}
                  {g.items.length > 15 ? <T v="caption">+ {g.items.length - 15} outros</T> : null}
                  <Button title={`Treinar ${g.title.toLowerCase()}`} variant="outline" small onPress={() => train(g.id)} />
                </View>
              ) : null}
            </View>
          );
        })}
      </View>
      {/* Destrutivo como texto, com confirmação (5.6). */}
      <Pressable
        accessibilityRole="button"
        style={{ alignSelf: 'center', minHeight: 48, justifyContent: 'center', paddingHorizontal: 16, marginTop: 16 }}
        onPress={() => Alert.alert(`Apagar ${pl(state.mistakes.length, 'erro', 'erros')}?`, 'Eles não voltam para o treino.', [
          { text: 'Manter', style: 'cancel' },
          { text: 'Apagar todos', style: 'destructive', onPress: () => actions.set({ mistakes: [] }) },
        ])}
      >
        <T v="bodyBold" color={t.error}>Apagar todos os erros</T>
      </Pressable>
    </Screen>
  );
}

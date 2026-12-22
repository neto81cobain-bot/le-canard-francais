import React, { useState, useMemo } from 'react';
import { View, Text, Pressable } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { useStore } from '../../store';
import { useTheme, fonts, unitColors, tnum } from '../../theme';
import { Screen, T, Button, ProgressBar } from '../../components/ui';
import Icon from '../../components/Icon';
import { TeachCard } from '../../components/Rich';
import { getUnit, lessonState, unitProgress, LEVEL_INFO } from '../../content';
import { PRACTICE_FOCUS, PRACTICE_ROUNDS, unitBank } from '../../engine/exercises';
import { pl } from '../../services/plural';

export default function UnitGuide() {
  const { id } = useLocalSearchParams();
  const { state } = useStore();
  const t = useTheme();
  const unit = getUnit(id);
  const [open, setOpen] = useState(null);
  const doneIds = Object.keys(state.lessons || {}).filter((k) => state.lessons[k]?.done);
  const bankSize = useMemo(() => (unit ? unitBank(unit, { only: new Set(doneIds) }).length : 0), [id, doneIds.length]);
  if (!unit) return null;
  const color = unitColors[(unit.number - 1) % unitColors.length];
  const prog = unitProgress(state, unit);
  const unitLocked = unit.number > state.unlockedUnit;

  return (
    <Screen title={`Unidade ${unit.number}`}>
      <View style={{ gap: 8 }}>
        <T v="label">{LEVEL_INFO[unit.level].name}</T>
        <T v="h1">{unit.title}</T>
        <T v="body" color={t.text2}>{unit.desc}</T>
        <View style={{ marginTop: 16, gap: 8 }}>
          <T v="small" style={tnum}>
            {prog.done} de {prog.total} lições · {prog.tested ? `teste: ${state.unitTests[unit.id]}%` : 'teste pendente'}
          </T>
          <ProgressBar value={prog.total ? prog.done / prog.total : 0} />
        </View>
      </View>

      <T v="h3" style={{ marginTop: 32, marginBottom: 4 }}>Lições</T>
      <View>
        {unit.lessons.map((l, i) => {
          const st = lessonState(state, unit, l);
          const locked = st === 'locked';
          return (
            <Pressable
              key={l.id}
              disabled={locked}
              onPress={() => router.push({ pathname: '/lesson/[id]', params: { id: l.id } })}
              accessibilityLabel={l.title}
              style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 64, paddingVertical: 12, borderTopWidth: i ? 1 : 0, borderTopColor: t.border, opacity: locked ? 0.5 : pressed ? 0.7 : 1 })}
            >
              <Text style={[{ width: 24, fontFamily: fonts.bodyBold, fontSize: 15, color: t.text3 }, tnum]}>{i + 1}</Text>
              <View style={{ flex: 1, gap: 2 }}>
                <T v="bodyBold">{l.title}</T>
                <T v="small" numberOfLines={2}>{l.goal}</T>
              </View>
              {st === 'done' ? (
                <Icon name="check" size={20} color={t.text} stroke={2.4} />
              ) : locked ? (
                <Icon name="lock" size={18} color={t.text3} />
              ) : (
                <Icon name="chevron" size={20} color={t.text2} />
              )}
            </Pressable>
          );
        })}
      </View>

      <T v="h3" style={{ marginTop: 32, marginBottom: 4 }}>Treinos da unidade</T>
      <T v="small" style={{ marginBottom: 8 }}>{PRACTICE_FOCUS.length * PRACTICE_ROUNDS} treinos extras. Cada rodada sorteia exercícios diferentes do banco de {bankSize} questões, que cresce a cada lição que você termina.</T>
      {unitLocked ? (
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, paddingVertical: 12 }}>
          <Icon name="lock" size={18} color={t.text3} />
          <T v="small">Os treinos liberam junto com a unidade.</T>
        </View>
      ) : (
        <View>
          {PRACTICE_FOCUS.map((f, fi) => (
            <View key={f.id} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 56, paddingVertical: 10, borderTopWidth: fi ? 1 : 0, borderTopColor: t.border }}>
              <T v="bodyBold" style={{ flex: 1 }} numberOfLines={1}>{f.title}</T>
              <View style={{ flexDirection: 'row', gap: 8 }}>
                {Array.from({ length: PRACTICE_ROUNDS }).map((_, i) => {
                  const score = state.unitPractice?.[`${unit.id}:${f.id}:${i + 1}`];
                  const done = score != null;
                  const good = done && score >= 0.8;
                  return (
                    <Pressable
                      key={i}
                      onPress={() => router.push({ pathname: '/practice/[mode]', params: { mode: 'unit', unit: unit.id, focus: f.id, round: String(i + 1) } })}
                      hitSlop={4}
                      accessibilityLabel={`${f.title}, rodada ${i + 1}${done ? `, ${Math.round(score * 100)}%` : ''}`}
                      style={{ width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center', backgroundColor: good ? t.ink : 'transparent', borderWidth: 1, borderColor: done ? t.text : t.border }}
                    >
                      {good ? (
                        <Icon name="check" size={16} color={t.onInk} stroke={2.4} />
                      ) : (
                        <Text style={[{ fontFamily: fonts.bodyBold, fontSize: 13, color: done ? t.text : t.text2 }, tnum]}>{i + 1}</Text>
                      )}
                    </Pressable>
                  );
                })}
              </View>
            </View>
          ))}
          <Button title={`Banco da unidade · 20 de ${pl(bankSize, 'questão', 'questões')}`} icon="refresh" variant="secondary" style={{ marginTop: 16 }} onPress={() => router.push({ pathname: '/practice/[mode]', params: { mode: 'unitbank', unit: unit.id } })} />
        </View>
      )}

      <T v="h3" style={{ marginTop: 32, marginBottom: 4 }}>Resumo da gramática</T>
      <T v="small" style={{ marginBottom: 8 }}>Toque num tópico para abrir a explicação.</T>
      <View>
        {unit.lessons.filter((l) => !l.story).flatMap((l) => l.teach.map((c, ci) => ({ c, key: l.id + ci, lesson: l }))).map(({ c, key, lesson }, i) => (
          <View key={key} style={{ borderTopWidth: i ? 1 : 0, borderTopColor: t.border }}>
            <Pressable onPress={() => setOpen(open === key ? null : key)} style={{ flexDirection: 'row', alignItems: 'center', minHeight: 52, paddingVertical: 12, gap: 12 }}>
              <T v="bodyBold" style={{ flex: 1 }}>{c.title || lesson.title}</T>
              <Icon name={open === key ? 'down' : 'chevron'} size={18} color={t.text3} />
            </Pressable>
            {open === key ? <View style={{ paddingBottom: 16 }}><TeachCard card={{ ...c, title: null }} color={color} /></View> : null}
          </View>
        ))}
      </View>

      <Button title={prog.tested ? 'Refazer o teste da unidade' : 'Fazer o teste da unidade'} icon="target" style={{ marginTop: 32 }} onPress={() => router.push({ pathname: '/practice/[mode]', params: { mode: 'test', unit: unit.id } })} />
    </Screen>
  );
}

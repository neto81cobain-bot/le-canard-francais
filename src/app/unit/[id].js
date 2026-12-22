import React, { useState, useMemo } from 'react';
import { View, Text, Pressable } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { useStore } from '../../store';
import { useTheme, fonts, unitColors, tnum, fs } from '../../theme';
import { Screen, T, Button, ProgressBar } from '../../components/ui';
import Icon from '../../components/Icon';
import { TeachCard } from '../../components/Rich';
import { getUnit, lessonState, unitProgress, LEVEL_INFO } from '../../content';
import { PRACTICE_FOCUS, PRACTICE_ROUNDS, unitBank } from '../../engine/exercises';
import { pl } from '../../services/plural';

export default function UnitGuide() {
  const { id } = useLocalSearchParams();
  const { state, actions } = useStore();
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
              <Text style={[{ width: 24, fontFamily: fonts.bodyBold, fontSize: fs.btn, color: t.text3 }, tnum]}>{i + 1}</Text>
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
          {PRACTICE_FOCUS.map((f, fi) => {
            const key = (i) => `${unit.id}:${f.id}:${i + 1}`;
            const doneN = Array.from({ length: PRACTICE_ROUNDS }).filter((_, i) => state.unitPractice?.[key(i)] != null).length;
            const current = doneN < PRACTICE_ROUNDS ? Array.from({ length: PRACTICE_ROUNDS }).findIndex((_, i) => state.unitPractice?.[key(i)] == null) : -1;
            return (
            <View key={f.id} style={{ paddingVertical: 12, borderTopWidth: fi ? 1 : 0, borderTopColor: t.border, gap: 10 }}>
              <View>
                <T v="bodyBold">{f.title}</T>
                <T v="caption" color={t.text3}>{f.desc} · {doneN} de {PRACTICE_ROUNDS} rodadas</T>
              </View>
              {/* Estado por forma + cor + ícone (7.8): feita = check cheio; atual = anel maior com play; próximas = número apagado. */}
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                {Array.from({ length: PRACTICE_ROUNDS }).map((_, i) => {
                  const score = state.unitPractice?.[key(i)];
                  const done = score != null;
                  const isCur = i === current;
                  const size = isCur ? 44 : 36;
                  return (
                    <Pressable
                      key={i}
                      onPress={() => router.push({ pathname: '/practice/[mode]', params: { mode: 'unit', unit: unit.id, focus: f.id, round: String(i + 1) } })}
                      hitSlop={isCur ? 2 : 6}
                      accessibilityRole="button"
                      accessibilityLabel={`${f.title}, rodada ${i + 1}: ${done ? `feita, ${Math.round(score * 100)}%` : isCur ? 'próxima' : 'ainda não feita'}`}
                      style={{ width: size, height: size, borderRadius: size / 2, alignItems: 'center', justifyContent: 'center',
                        backgroundColor: done ? t.ink : 'transparent',
                        borderWidth: isCur ? 2 : 1, borderColor: done ? t.ink : isCur ? t.primary : t.border }}
                    >
                      {done ? (
                        <Icon name="check" size={16} color={t.onInk} stroke={2.6} />
                      ) : isCur ? (
                        <Icon name="play" size={16} color={t.primary} fill={t.primary} />
                      ) : (
                        <Text style={[{ fontFamily: fonts.bodyBold, fontSize: fs.meta, color: t.text3 }, tnum]}>{i + 1}</Text>
                      )}
                    </Pressable>
                  );
                })}
              </View>
            </View>
            );
          })}
          {/* Rótulo curto no botão; o contador vai numa linha própria e nunca é cortado (7.8). */}
          <Button title="Banco da unidade" icon="refresh" variant="secondary" style={{ marginTop: 16 }} onPress={() => router.push({ pathname: '/practice/[mode]', params: { mode: 'unitbank', unit: unit.id } })} />
          <T v="caption" color={t.text3} style={{ textAlign: 'center', marginTop: 6 }}>Sorteia 20 das {pl(bankSize, 'questão', 'questões')} que você já liberou</T>
        </View>
      )}

      {(() => {
        // 7.8: cada tópico marca "lido" ao abrir, diz de qual lição vem e o resumo mostra o progresso.
        const studied = unit.lessons.filter((l) => !l.story);
        const topics = studied.flatMap((l, li) => l.teach.map((c, ci) => ({ c, key: l.id + ci, lesson: l, n: li + 1 })));
        const read = state.grammarRead || {};
        const readN = topics.filter((x) => read[x.key]).length;
        const toggle = (key) => {
          setOpen(open === key ? null : key);
          if (!read[key]) actions.set((s) => ({ grammarRead: { ...(s.grammarRead || {}), [key]: 1 } }));
        };
        return (
          <>
            <View style={{ flexDirection: 'row', alignItems: 'baseline', marginTop: 32, marginBottom: 4 }}>
              <T v="h3" style={{ flex: 1 }}>Resumo da gramática</T>
              <T v="caption" color={t.text3}>{readN} de {pl(topics.length, 'lido', 'lidos')}</T>
            </View>
            <T v="small" style={{ marginBottom: 8 }}>Toque num tópico para abrir a explicação.</T>
            <View>
              {topics.map(({ c, key, lesson, n }, i) => (
                <View key={key} style={{ borderTopWidth: i ? 1 : 0, borderTopColor: t.border }}>
                  <Pressable onPress={() => toggle(key)} accessibilityRole="button" accessibilityState={{ expanded: open === key }}
                    accessibilityLabel={`${c.title || lesson.title}, da lição ${n}${read[key] ? ', lido' : ''}`}
                    style={{ flexDirection: 'row', alignItems: 'center', minHeight: 52, paddingVertical: 12, gap: 12 }}>
                    <View style={{ width: 22, alignItems: 'center' }}>
                      {read[key] ? <Icon name="check" size={18} color={t.success} stroke={2.4} /> : <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: t.border }} />}
                    </View>
                    <View style={{ flex: 1 }}>
                      <T v="bodyBold">{c.title || lesson.title}</T>
                      <T v="caption" color={t.text3}>Lição {n} · {lesson.title}</T>
                    </View>
                    <Icon name={open === key ? 'down' : 'chevron'} size={18} color={t.text3} />
                  </Pressable>
                  {open === key ? <View style={{ paddingBottom: 16 }}><TeachCard card={{ ...c, title: null }} color={color} /></View> : null}
                </View>
              ))}
            </View>
          </>
        );
      })()}

      <Button title={prog.tested ? 'Refazer o teste da unidade' : 'Fazer o teste da unidade'} icon="target" style={{ marginTop: 32 }} onPress={() => router.push({ pathname: '/practice/[mode]', params: { mode: 'test', unit: unit.id } })} />
    </Screen>
  );
}

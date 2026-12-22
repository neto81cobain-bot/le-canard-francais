// Weekly themed challenge (with medal) + last week's summary (shareable).
import React, { useEffect, useState } from 'react';
import { View, Text, Share } from 'react-native';
import { useStore } from '../store';
import { useTheme, fonts, tnum, fs } from '../theme';
import { T, ProgressBar, Button } from './ui';
import Icon from './Icon';
import { weeklyProgress, weeklyChallenge, SHOP } from '../store/logic';
import { mondayKey, addDays, dayKey } from '../store/dates';
import { Alert, toast } from '../services/dialog';
import { fx } from '../services/feedback';
import { ShareSheet } from './ShareCard';
import { pl } from '../services/plural';

export function WeeklyChallengeCard({ style }) {
  const { state, actions } = useStore();
  const t = useTheme();
  const p = weeklyProgress(state.week);
  const claimed = !!state.medals?.[state.week?.key];
  useEffect(() => {
    if (p.done && !claimed) {
      actions.claimMedal(p);
      fx.complete();
      toast(`Medalha da semana! +${p.coins} euros`, 'success');
    }
  }, [p.done, claimed]);
  return (
    <View style={[{ gap: 8 }, style]}>
      <T v="label">Desafio da semana</T>
      <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 8 }}>
        <T v="h3" style={{ flex: 1 }}>{p.title}</T>
        <Text style={[{ fontFamily: fonts.bodyBold, fontSize: fs.sm, color: t.text2 }, tnum]}>{claimed ? 'Feito' : `+${p.coins} euros`}</Text>
      </View>
      <T v="small">{p.desc}</T>
      <ProgressBar value={p.pct} style={{ marginTop: 4 }} />
      <T v="caption" style={tnum}>{Math.min(p.value, p.target)}/{p.target}{claimed ? ' · medalha garantida' : ''}</T>
    </View>
  );
}

export function summarize(w) {
  if (!w) return null;
  return [
    ['⭐', 'XP', w.xp || 0],
    ['📘', 'Lições', w.lessons || 0],
    ['✅', 'Acertos', w.correct || 0],
    ['👂', 'Escuta', w.listen || 0],
    ['✍️', 'Frases escritas', w.written || 0],
    ['🗣️', 'Frases faladas', w.spoken || 0],
    ['📖', 'Histórias', w.stories || 0],
    ['⏱️', 'Minutos', w.minutes || 0],
  ];
}

export function WeeklySummaryCard({ week, title = 'Resumo da semana passada', style }) {
  const { state } = useStore();
  const t = useTheme();
  const [open, setOpen] = useState(false);
  if (!week || !(week.xp || week.correct)) return null;
  const rows = summarize(week);
  const medal = state.medals?.[week.key];
  const ch = weeklyChallenge(week.key);
  const isNow = week.key === state.week?.key;
  const share = () => {
    if (isNow) return setOpen(true);
    const text = `🦆 Minha semana no Le Canard (${week.key}):\n` + rows.filter((r) => r[2]).map((r) => `${r[0]} ${r[1]}: ${r[2]}`).join('\n') + (medal ? `\n🏅 Medalha: ${ch.title}` : '') + `\n🔥 Streak: ${pl(state.streak.count, 'dia', 'dias')}\nBora aprender francês junto?`;
    Share.share({ message: text }).catch(() => {});
  };
  return (
    <View style={[{ gap: 8 }, style]}>
      <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 8 }}>
        <T v="h3" style={{ flex: 1 }}>{title}</T>
        {medal ? <T v="caption">Medalha conquistada</T> : null}
      </View>
      {rows.map(([e, l, v], i) => (
        <View key={l} style={{ flexDirection: 'row', alignItems: 'center', minHeight: 40, borderBottomWidth: i === rows.length - 1 ? 0 : 1, borderBottomColor: t.border }}>
          <T v="body" color={t.text2} style={{ flex: 1 }}>{l}</T>
          <Text style={[{ fontFamily: fonts.bodyBold, fontSize: fs.md, color: t.text }, tnum]}>{v}</Text>
        </View>
      ))}
      <Button title={isNow ? 'Compartilhar imagem' : 'Compartilhar'} icon="send" small variant="secondary" onPress={share} style={{ marginTop: 8 }} />
      {isNow ? <ShareSheet visible={open} onClose={() => setOpen(false)} initial="semana" /> : null}
    </View>
  );
}

export function activeDaysThisWeek(history) {
  const mon = mondayKey(dayKey());
  let n = 0;
  for (let i = 0; i < 7; i++) if ((history || {})[addDays(mon, i)] > 0) n++;
  return n;
}

// Surprise chest: unlocked by studying on 3 different days of the week.
export function WeeklyChestCard({ style }) {
  const { state, actions } = useStore();
  const t = useTheme();
  const days = activeDaysThisWeek(state.history);
  const opened = state.weekChest === state.week?.key;
  const ready = days >= 3 && !opened;
  if (opened) return null;
  const open = () => {
    const r = actions.openWeeklyChest();
    if (!r) return;
    fx.complete();
    const item = r.item && SHOP.find((x) => x.id === r.item);
    Alert.alert(item ? 'Item raro!' : 'Baú da semana!', item ? `Você ganhou: ${item.title}! Vista o Canard na Loja. Mais ${r.coins} euros e ${r.xp} XP.` : `Mais ${r.coins} euros e ${r.xp} XP. Semana que vem tem mais!`);
  };
  return (
    <View style={[{ flexDirection: 'row', alignItems: 'center', gap: 16 }, style]}>
      <Icon name="gift" size={24} color={ready ? t.text : t.text3} stroke={1.8} />
      <View style={{ flex: 1, gap: 4 }}>
        <T v="bodyBold">Baú surpresa da semana</T>
        <T v="small" style={tnum}>{ready ? 'Pronto para abrir. Pode ter um item raro.' : `Estude em 3 dias diferentes da semana · ${days}/3`}</T>
        {!ready ? <ProgressBar value={days / 3} style={{ marginTop: 4 }} /> : null}
      </View>
      {ready ? <Button title="Abrir" small variant="secondary" onPress={open} /> : null}
    </View>
  );
}

// Study plan for the week: four goals, with extra weight on the weakest skill (placement test).
const PLAN = {
  lessons: { emoji: '📘', label: 'lições', base: 4 },
  listen: { emoji: '👂', label: 'acertos de escuta', base: 30, skill: 'listening' },
  written: { emoji: '✍️', label: 'frases escritas', base: 10, skill: 'grammar' },
  spoken: { emoji: '🗣️', label: 'frases faladas', base: 15, skill: 'speaking' },
  stories: { emoji: '📖', label: 'histórias', base: 2, skill: 'vocab' },
};
export function weeklyPlan(state) {
  const sk = state.placement?.skills || {};
  const weakest = Object.entries(sk).sort((a, b) => a[1] - b[1])[0]?.[0];
  return Object.entries(PLAN).map(([field, p]) => {
    const boost = p.skill && p.skill === weakest;
    const target = Math.round(p.base * (boost ? 1.6 : 1));
    const value = state.week?.[field] || 0;
    return { field, ...p, target, value, boost, done: value >= target };
  });
}

export function WeeklyPlanCard({ style }) {
  const { state } = useStore();
  const t = useTheme();
  const plan = weeklyPlan(state);
  const done = plan.filter((p) => p.done).length;
  return (
    <View style={[{ gap: 4 }, style]}>
      <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 8, marginBottom: 4 }}>
        <T v="h3" style={{ flex: 1 }}>Seu plano da semana</T>
        <Text style={[{ fontFamily: fonts.bodyBold, fontSize: fs.sm, color: t.text2 }, tnum]}>{done}/{plan.length}</Text>
      </View>
      {plan.map((p, i) => (
        <View key={p.field} style={{ gap: 8, paddingVertical: 12, borderBottomWidth: i === plan.length - 1 ? 0 : 1, borderBottomColor: t.border }}>
          <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 8 }}>
            <T v="body" color={p.done ? t.text3 : t.text} style={{ flex: 1 }}>{p.label.charAt(0).toUpperCase() + p.label.slice(1)}{p.boost ? ' · seu foco' : ''}</T>
            {/* Feito: check âmbar. Barra em bleu canard (progresso secundário). */}
            {p.done ? <Icon name="check" size={18} color={t.xpText} stroke={3} /> : <Text style={[{ fontFamily: fonts.bodyBold, fontSize: fs.sm, color: t.text2 }, tnum]}>{Math.min(p.value, p.target)}/{p.target}</Text>}
          </View>
          <ProgressBar value={Math.min(1, p.value / p.target)} color={t.primary} />
        </View>
      ))}
      {!state.placement ? <T v="caption" style={{ marginTop: 4 }}>Faça o teste de nível para o plano focar no seu ponto fraco.</T> : null}
    </View>
  );
}

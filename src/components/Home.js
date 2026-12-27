// Home building blocks: tabs, shortcuts, daily plan, next milestone, night mode, Sunday review, Explore.
import React from 'react';
import { View, Text, Pressable } from 'react-native';
import { router } from 'expo-router';
import { useStore } from '../store';
import { useTheme, fonts, radius, tnum, elevation, ART, fs } from '../theme';
import { Itinerary } from './Paris';
import { T, Tap, ProgressBar, Eyebrow, IconTile } from './ui';
import Icon from './Icon';
import Duck from './Duck';
import { dayKey } from '../store/dates';
import { dueItems, goalXP } from '../store/logic';
import { nextLesson, UNITS } from '../content';
import { PRACTICE_FOCUS, PRACTICE_ROUNDS } from '../engine/exercises';
import { pl } from '../services/plural';

const P = (mode, params = {}) => () => router.push({ pathname: '/practice/[mode]', params: { mode, ...params } });

// As atividades não têm mais cor própria (DESIGN.md): o ícone de linha e o nome bastam.
const ENCRE = null, BRIQUE = null, PETROLE = null, PRUNE = null, OCRE = null, SAUGE = null;

// Every activity in the app (used by shortcuts, the daily plan and Explorar)
export const ACTIVITIES = {
  quick: { icon: 'bolt', emoji: '⚡', label: '5 minutos', color: ENCRE, go: P('quick'), kind: 'quick' },
  review: { icon: 'refresh', emoji: '🧠', label: 'Revisão', color: ENCRE, go: P('review'), kind: 'review' },
  listening: { icon: 'headphones', emoji: '👂', label: 'Escuta', color: PETROLE, go: P('listening'), kind: 'listening' },
  speaking: { icon: 'mic', emoji: '🗣️', label: 'Pronúncia', color: PETROLE, go: P('speaking'), kind: 'speaking' },
  writing: { icon: 'edit', emoji: '✍️', label: 'Escrita', color: PETROLE, go: P('writing'), kind: 'writing' },
  dictation: { icon: 'keyboard', emoji: '📝', label: 'Ditado', color: PETROLE, go: P('dictation'), kind: 'dictation' },
  marathon: { icon: 'flag', emoji: '🏃', label: 'Maratona', color: ENCRE, go: P('marathon'), kind: 'marathon' },
  timed: { icon: 'clock', emoji: '⏱️', label: 'Relógio', color: ENCRE, go: P('timed'), kind: 'timed' },
  daily: { icon: 'flame', emoji: '🔥', label: 'Desafio', color: BRIQUE, go: P('daily'), kind: 'daily' },
  verbs: { icon: 'swap', emoji: '🔁', label: 'Verbos', color: PETROLE, go: P('verbs'), kind: 'verbs' },
  mistakes: { icon: 'target', emoji: '🎯', label: 'Erros', color: BRIQUE, go: () => router.push('/mistakes'), kind: 'mistakes' },
  flashcards: { icon: 'cards', emoji: '🃏', label: 'Flashcards', color: OCRE, go: () => router.push('/flashcards'), kind: 'flashcards' },
  library: { icon: 'book', emoji: '📚', label: 'Biblioteca', color: PRUNE, go: () => router.push('/library'), kind: 'story' },
  adventure: { icon: 'map', emoji: '🎮', label: 'Aventura', color: PRUNE, go: () => router.push({ pathname: '/library', params: { tab: 'adventures' } }), kind: 'adventure' },
  news: { icon: 'newspaper', emoji: '📰', label: 'Notícia', color: PRUNE, go: () => router.push({ pathname: '/library', params: { tab: 'news' } }), kind: 'story' },
  music: { icon: 'music', emoji: '🎵', label: 'Música', color: PRUNE, go: () => router.push({ pathname: '/library', params: { tab: 'music' } }), kind: 'music' },
  vocab: { icon: 'layers', emoji: '🗂️', label: 'Vocabulário', color: OCRE, go: () => router.push('/vocab'), kind: 'vocab' },
  grammar: { icon: 'list', emoji: '📐', label: 'Gramática', color: OCRE, go: () => router.push('/grammar'), kind: 'grammar' },
  sounds: { icon: 'wave', emoji: '🎧', label: 'Sons', color: PETROLE, go: () => router.push('/sounds'), kind: 'pairs' },
  handsfree: { icon: 'car', emoji: '🚗', label: 'Mãos-livres', color: PRUNE, go: () => router.push('/handsfree'), kind: 'handsfree' },
  travel: { icon: 'plane', emoji: '✈️', label: 'Viagem', color: SAUGE, go: () => router.push('/travel'), kind: 'travel' },
  diary: { icon: 'notebook', emoji: '📓', label: 'Diário', color: SAUGE, go: () => router.push('/diary'), kind: 'diary' },
  conversation: { icon: 'chat', emoji: '💬', label: 'Conversa', color: SAUGE, go: () => router.push('/(tabs)/falar'), kind: 'conversation' },
  translate: { icon: 'globe', emoji: '🔁', label: 'Tradutor', color: SAUGE, go: () => router.push('/translate'), kind: 'translate' },
  wordquiz: { icon: 'sparkles', emoji: '💬', label: 'Frase do dia', color: PRUNE, go: P('wordquiz'), kind: 'wordquiz' },
};
// ─── CARDS ────────────────────────────────────────────────
// Uma cor suave por família de treino: escuta, escrita, fala, palavras, leitura, rapidez.
const TONES = {
  ...ART.tones,
};
export function toneOf(t, tone) {
  const [l, d] = TONES[tone] || TONES.blue;
  const fg = t.mode === 'dark' ? d : l;
  const h = fg.replace('#', '');
  const rgb = [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16)).join(',');
  return { fg, bg: `rgba(${rgb},${t.mode === 'dark' ? 0.16 : 0.12})` };
}
// Nome em francês de cada atividade: aparece em itálico embaixo do nome em português.
export const FR = {
  quick: 'Vite fait', review: 'Révision', listening: "L'écoute", speaking: 'Prononcer', writing: 'Écrire', dictation: 'La dictée',
  marathon: 'Marathon', timed: 'Chrono', daily: 'Le défi', verbs: 'Les verbes', mistakes: 'Mes erreurs', flashcards: 'Les cartes',
  library: 'Bibliothèque', adventure: "L'aventure", news: 'Les infos', music: 'La musique', vocab: 'Les mots', grammar: 'Grammaire',
  sounds: 'Les sons', handsfree: 'Mains libres', travel: 'Le voyage', diary: 'Le journal', conversation: 'Bavarder', translate: 'Traduire', wordquiz: 'Le mot du jour',
};

// Daily plan: 5 varied activities, different every day
function seededPick(arr, n, seed) {
  let h = 0;
  for (let i = 0; i < seed.length; i++) h = (h * 31 + seed.charCodeAt(i)) >>> 0;
  const a = [...arr];
  const out = [];
  while (out.length < n && a.length) {
    h = (h * 1103515245 + 12345) >>> 0;
    out.push(a.splice(h % a.length, 1)[0]);
  }
  return out;
}

export function dailyPlan(state) {
  const due = dueItems(state.srs, Date.now(), 999).length;
  const next = nextLesson(state);
  const unit = UNITS[Math.min(UNITS.length, state.unlockedUnit || 1) - 1];
  const items = [];
  if (next) items.push({ id: 'lesson', icon: next.test ? 'trophy' : 'play', emoji: next.test ? '🏆' : next.lesson.emoji, label: next.test ? 'Teste da unidade' : `Lição: ${next.lesson.title}`, kind: 'lesson', go: () => router.push(next.test ? { pathname: '/practice/[mode]', params: { mode: 'test', unit: next.unit.id } } : { pathname: '/lesson/[id]', params: { id: next.lesson.id } }) });
  items.push(due ? { id: 'review', icon: 'refresh', emoji: '🧠', label: `Revisar ${pl(Math.min(due, 99), 'item', 'itens')}`, kind: 'review', go: ACTIVITIES.review.go } : { id: 'unit', icon: 'target', emoji: '🎯', label: `Treino da unidade ${unit.number}`, kind: 'unit', go: P('unit', { unit: unit.id, focus: 'mix', round: '1' }) });
  // 7.9: o desafio diário não é um terceiro objetivo do dia, é um item do plano com XP em dobro.
  items.push({ id: 'daily', icon: 'flame', emoji: '🔥', label: 'Desafio diário · XP em dobro hoje', kind: 'daily', go: ACTIVITIES.daily.go });
  const rot = seededPick(['listening', 'speaking', 'writing', 'dictation', 'library', 'adventure', 'vocab', 'wordquiz', 'marathon', 'handsfree', 'news', 'verbs'], 2, dayKey());
  rot.forEach((id) => items.push({ id, icon: ACTIVITIES[id].icon, emoji: ACTIVITIES[id].emoji, label: ACTIVITIES[id].label, kind: ACTIVITIES[id].kind, go: ACTIVITIES[id].go }));
  return items.map((i) => ({ ...i, done: i.kind === 'lesson' ? (state.daily.lessons || 0) > 0 : i.kind === 'daily' ? !!state.daily.challengeDone : (state.daily.kinds || []).includes(i.kind) }));
}

export function DailyPlanCard({ style }) {
  const { state } = useStore();
  const t = useTheme();
  // A lição já está no destaque lá em cima: o plano mostra só o resto do dia.
  const plan = dailyPlan(state).filter((p) => p.kind !== 'lesson');
  const goal = goalXP(state.profile.dailyMinutes);
  const xp = Math.min(state.daily.xp || 0, goal);
  return (
    <View style={style}>
      <View style={{ flexDirection: 'row', alignItems: 'flex-end', gap: 8, marginBottom: 8 }}>
        {/* 7.7: um objetivo do dia só. A home mostra o resumo (XP da meta); aqui está o que leva até ela. */}
        <View style={{ flex: 1 }}>
          <T v="h3">Meta do dia</T>
          <T v="caption" color={t.text3}>Cada item soma XP para a meta</T>
        </View>
        <Text style={[{ fontFamily: fonts.bodySemi, fontSize: fs.meta, color: xp >= goal ? t.successText : t.text3 }, tnum]}>{xp >= goal ? 'Meta batida' : `${xp} de ${goal} XP`}</Text>
      </View>
      {/* O plano do dia é um itinerário: as atividades são paradas numa linha. Sem caixa em volta; o espaço separa. */}
      <Itinerary items={plan.map((p) => ({ id: p.id, label: p.label, done: p.done, icon: p.icon, onPress: p.go }))} />
    </View>
  );
}

// The closest next milestone, with progress
export function nextMilestone(state) {
  const s = state.streak?.best || 0;
  const cur = state.streak?.count || 0;
  const read = Object.keys(state.stories || {}).filter((k) => /^s\d/.test(k)).length;
  const medals = Object.keys(state.medals || {}).length;
  // 6.5: o primeiro marco cabe na primeira semana — terminar a Unidade 1 — antes dos marcos distantes.
  const u1 = UNITS[0];
  const u1done = (state.unlockedUnit || 1) > 1;
  const u1lessons = u1 ? u1.lessons.filter((l) => state.lessons?.[l.id]?.done).length : 0;
  if (!u1done && u1) {
    return { icon: 'trophy', emoji: '🎯', title: 'Terminar a Unidade 1', sub: u1.lessons.length - u1lessons > 0 ? `${u1.lessons.length - u1lessons === 1 ? 'Falta 1 lição' : `Faltam ${u1.lessons.length - u1lessons} lições`} e o teste da unidade.` : 'Só falta o teste da unidade.', v: u1lessons, max: u1.lessons.length };
  }
  const cands = [
    cur < 7 && { icon: 'moon', emoji: '🌙', title: 'Cenário Noite estrelada', sub: `Faltam ${pl(7 - cur, 'dia', 'dias')} de ofensiva`, v: cur, max: 7, show: s < 7 },
    cur < 30 && { icon: 'star', emoji: '👑', title: 'Coroa exclusiva', sub: `Faltam ${pl(30 - cur, 'dia', 'dias')} de ofensiva`, v: cur, max: 30, show: s < 30 && cur >= 7 },
    read < 10 && { icon: 'eye', emoji: '🧐', title: 'Monóculo exclusivo', sub: `Leia mais ${pl(10 - read, 'história', 'histórias')}`, v: read, max: 10, show: true },
    medals < 1 && { icon: 'medal', emoji: '🥇', title: 'Medalha de ouro', sub: 'Complete um desafio semanal', v: 0, max: 1, show: true },
    (state.unlockedUnit || 1) < 10 && { icon: 'trophy', emoji: '🎓', title: 'Capelo do B1 (o chapéu de formatura do pato)', sub: `Chegue à unidade 10 (faltam ${10 - (state.unlockedUnit || 1)})`, v: state.unlockedUnit || 1, max: 10, show: true },
  ].filter((c) => c && c.show);
  if (!cands.length) return null;
  return cands.sort((a, b) => b.v / b.max - a.v / a.max)[0];
}

export function MilestoneCard({ style }) {
  const { state } = useStore();
  const t = useTheme();
  const m = nextMilestone(state);
  if (!m) return null;
  return (
    <Tap onPress={() => router.push('/shop')} scaleTo={0.99} accessibilityLabel={`Próximo marco: ${m.title}, ${m.sub}${m.v >= m.max ? ', completo' : ''}`} style={[{ ...elevation(t, 1), gap: 12, padding: 16, borderRadius: radius.lg, backgroundColor: t.surface }, style]}>
      {/* Marco completo ganha o carimbo rouge (selo de marco). */}
      {m.v >= m.max ? (
        <View pointerEvents="none" style={{ position: 'absolute', right: 14, top: 12, paddingHorizontal: 8, paddingVertical: 2, borderWidth: 2, borderColor: ART.stamp[t.mode], borderRadius: radius.xs, transform: [{ rotate: '-6deg' }] }}>
          <Text style={{ fontFamily: fonts.stat, fontSize: fs.xs, letterSpacing: 0.6, color: ART.stamp[t.mode] }}>VALIDÉ</Text>
        </View>
      ) : null}
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
        <Duck head size={40} mood="proud" />
        <View style={{ flex: 1, minWidth: 0 }}>
          <Eyebrow>Próximo marco</Eyebrow>
          <T v="h3">{m.title}</T>
          <T v="small">{m.sub}</T>
        </View>
      </View>
      {m.v > 0 ? <ProgressBar value={m.v / m.max} height={8} color={t.xp} /> : null}
    </Tap>
  );
}

// After 21h with the day done: calm mode
export function NightCard({ style }) {
  const t = useTheme();
  return (
    <View style={[{ flexDirection: 'row', alignItems: 'center', gap: 16 }, style]}>
      <Duck head size={40} mood="sleep" />
      <View style={{ flex: 1, gap: 4 }}>
        <T v="title">Revise antes de dormir</T>
        <T v="small">O cérebro fixa melhor o que você revisa à noite.</T>
        <View style={{ flexDirection: 'row', gap: 20, marginTop: 4 }}>
          <Pressable onPress={ACTIVITIES.review.go} hitSlop={10} accessibilityRole="button" style={{ minHeight: 44, justifyContent: 'center' }}><Text style={{ fontFamily: fonts.bodyBold, fontSize: fs.btn, color: t.text, textDecorationLine: 'underline' }}>Revisão</Text></Pressable>
          <Pressable onPress={ACTIVITIES.handsfree.go} hitSlop={10} accessibilityRole="button" style={{ minHeight: 44, justifyContent: 'center' }}><Text style={{ fontFamily: fonts.bodyBold, fontSize: fs.btn, color: t.text, textDecorationLine: 'underline' }}>Só ouvir</Text></Pressable>
        </View>
      </View>
    </View>
  );
}

export function SundayCard({ style }) {
  const { state } = useStore();
  const t = useTheme();
  if (new Date().getDay() !== 0) return null;
  const done = state.weeklyReview === state.week?.key;
  return (
    <Tap onPress={P('weekly')} scaleTo={0.99} accessibilityLabel={done ? 'Revisão da semana, feita' : 'Revisão da semana, mais 50 euros'} style={[{ flexDirection: 'row', alignItems: 'center', gap: 16, paddingVertical: 8 }, style]}>
      <IconTile icon={done ? 'check' : 'calendar'} size={40} tone={done ? 'success' : 'xp'} done={done} />
      <View style={{ flex: 1 }}>
        <T v="bodyBold">Revisão da semana</T>
        <T v="small">{done ? 'Feita! Pode refazer para fixar mais.' : 'Domingo é dia de revisar a semana · +50 euros'}</T>
      </View>
      <Icon name="chevron" size={18} color={t.text3} />
    </Tap>
  );
}

// Explorar = o conteúdo da unidade atual. Os treinos gerais ficam só no Praticar.
// Uma linha no Praticar em vez da placa + 6 bilhetes: os treinos completos já moram na página da unidade.
// O canhoto mostra o número da linha; o texto, quantas rodadas faltam.
export function UnitDrillsRow({ style }) {
  const { state } = useStore();
  const t = useTheme();
  const unit = UNITS[Math.min(UNITS.length, state.unlockedUnit || 1) - 1];
  const total = PRACTICE_FOCUS.length * PRACTICE_ROUNDS;
  const done = PRACTICE_FOCUS.reduce((n, f) => n + Array.from({ length: PRACTICE_ROUNDS }, (_, i) => state.unitPractice?.[`${unit.id}:${f.id}:${i + 1}`] != null).filter(Boolean).length, 0);
  return (
    <Pressable onPress={() => router.push({ pathname: '/unit/[id]', params: { id: unit.id } })} accessibilityRole="button" accessibilityLabel={`Treinos da unidade ${unit.number}, ${unit.title}: ${done} de ${pl(total, 'rodada', 'rodadas')}. Abrir`} style={({ pressed }) => [{ flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14, borderRadius: radius.lg, backgroundColor: t.surface, borderWidth: 1, borderColor: t.hairline, opacity: pressed ? 0.7 : 1 }, style]}>
      {/* Selo com rótulo (7.8): "UNIDADE 1" em vez de um "1" solto. */}
      <View style={{ flex: 1 }}>
        <Text style={{ fontFamily: fonts.bodyBold, fontSize: fs.xs, letterSpacing: 0.8, color: t.text3 }}>UNIDADE {unit.number}</Text>
        <Text style={{ fontFamily: fonts.bodyBold, fontSize: fs.btn, lineHeight: 20, color: t.text }}>Treinos da unidade · {unit.title}</Text>
        <Text style={[{ fontFamily: fonts.body, fontSize: fs.meta, color: t.text3 }, tnum]}>{done} de {pl(total, 'rodada', 'rodadas')}</Text>
      </View>
      <Icon name="chevron" size={14} color={t.text3} />
    </Pressable>
  );
}

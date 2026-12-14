// Home building blocks: tabs, shortcuts, daily plan, next milestone, night mode, Sunday review, Explore.
import React, { useState } from 'react';
import { View, Text, Pressable } from 'react-native';
import { router } from 'expo-router';
import { useStore } from '../store';
import { useTheme, fonts, radius, palette, shadow } from '../theme';
import { T, Card, Tap, Chip, ProgressBar, Sheet, Button } from './ui';
import Icon from './Icon';
import Duck from './Duck';
import { dayKey } from '../store/dates';
import { dueItems, SHOP } from '../store/logic';
import { nextLesson, UNITS } from '../content';
import { STORY_LIST, NEWS_LIST } from '../content/stories';
import { levelOpen } from '../content/levels';

const P = (mode, params = {}) => () => router.push({ pathname: '/practice/[mode]', params: { mode, ...params } });

// Seis famílias de cor, as mesmas da trilha: treino (tinta), desafio (tijolo), habilidades (petróleo),
// leitura e escuta (ameixa), palavras e regras (ocre), vida real (sálvia).
const ENCRE = '#26407A', BRIQUE = '#A94A36', PETROLE = '#22606B', PRUNE = '#6B3F63', OCRE = '#8A5A14', SAUGE = '#2F6F5A';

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
  news: { icon: 'info', emoji: '📰', label: 'Notícia', color: PRUNE, go: () => router.push({ pathname: '/library', params: { tab: 'news' } }), kind: 'story' },
  music: { icon: 'volume', emoji: '🎵', label: 'Música', color: PRUNE, go: () => router.push({ pathname: '/library', params: { tab: 'music' } }), kind: 'music' },
  vocab: { icon: 'layers', emoji: '🗂️', label: 'Vocabulário', color: OCRE, go: () => router.push('/vocab'), kind: 'vocab' },
  grammar: { icon: 'list', emoji: '📐', label: 'Gramática', color: OCRE, go: () => router.push('/grammar'), kind: 'grammar' },
  sounds: { icon: 'wave', emoji: '🎧', label: 'Sons', color: PETROLE, go: () => router.push('/sounds'), kind: 'pairs' },
  handsfree: { icon: 'play', emoji: '🚗', label: 'Mãos-livres', color: PRUNE, go: () => router.push('/handsfree'), kind: 'handsfree' },
  travel: { icon: 'send', emoji: '✈️', label: 'Viagem', color: SAUGE, go: () => router.push('/travel'), kind: 'travel' },
  diary: { icon: 'bookmark', emoji: '📓', label: 'Diário', color: SAUGE, go: () => router.push('/diary'), kind: 'diary' },
  conversation: { icon: 'chat', emoji: '💬', label: 'Conversa', color: SAUGE, go: () => router.push('/(tabs)/falar'), kind: 'conversation' },
  translate: { icon: 'globe', emoji: '🔁', label: 'Tradutor', color: SAUGE, go: () => router.push('/translate'), kind: 'translate' },
  wordquiz: { icon: 'sparkles', emoji: '💬', label: 'Frase do dia', color: PRUNE, go: P('wordquiz'), kind: 'wordquiz' },
};
export const DEFAULT_SHORTCUTS = ['quick', 'review', 'marathon', 'library'];

export function HomeTabs({ value, onChange }) {
  const t = useTheme();
  const tabs = [['hoje', 'Hoje'], ['trilha', 'Trilha'], ['explorar', 'Explorar']];
  return (
    <View accessibilityRole="tablist" style={{ flexDirection: 'row', gap: 4, padding: 4, borderRadius: radius.md, backgroundColor: t.surface2 }}>
      {tabs.map(([id, l]) => {
        const on = value === id;
        return (
          <Pressable key={id} onPress={() => onChange(id)} accessibilityRole="tab" accessibilityLabel={l} accessibilityState={{ selected: on }} style={{ flex: 1, minWidth: 0, minHeight: 44, alignItems: 'center', justifyContent: 'center', paddingVertical: 9, paddingHorizontal: 4, borderRadius: radius.sm, backgroundColor: on ? t.surface : 'transparent', borderWidth: on ? 1 : 0, borderColor: t.border }}>
            <Text numberOfLines={1} style={{ fontFamily: on ? fonts.bodyBold : fonts.bodySemi, fontSize: 15, lineHeight: 20, color: on ? t.text : t.text2 }}>{l}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

// Quadrado de atividade: ícone de linha sobre um tom claro da cor da família
export function ActIcon({ a, size = 54, done }) {
  const t = useTheme();
  const dark = t.mode === 'dark';
  return (
    <View style={{ width: size, height: size, borderRadius: Math.round(size * 0.3), backgroundColor: a.color + (dark ? '40' : '1A'), alignItems: 'center', justifyContent: 'center' }}>
      <Icon name={a.icon} size={Math.round(size * 0.44)} color={dark ? t.text : a.color} stroke={2.2} />
      {done ? <View style={{ position: 'absolute', right: -4, top: -4, width: 20, height: 20, borderRadius: 10, backgroundColor: t.btn.success.bg, borderWidth: 2, borderColor: t.bg, alignItems: 'center', justifyContent: 'center' }}><Icon name="check" size={11} color={t.btn.success.fg} stroke={3} /></View> : null}
    </View>
  );
}

function ActTile({ id, size = 'md', done }) {
  const t = useTheme();
  const a = ACTIVITIES[id];
  if (!a) return null;
  return (
    <Tap onPress={a.go} accessibilityLabel={done ? `${a.label}, feito hoje` : a.label} style={{ flex: 1, alignItems: 'center', gap: 6, paddingVertical: size === 'md' ? 12 : 10 }}>
      <ActIcon a={a} done={done} />
      <Text numberOfLines={1} style={{ fontFamily: fonts.bodySemi, fontSize: 13, color: t.text2 }}>{a.label}</Text>
    </Tap>
  );
}

// 4 shortcuts chosen by the user
export function Shortcuts() {
  const { state, actions } = useStore();
  const t = useTheme();
  const [edit, setEdit] = useState(false);
  const list = (state.settings.shortcuts || DEFAULT_SHORTCUTS).filter((x) => ACTIVITIES[x]).slice(0, 4);
  const [draft, setDraft] = useState(list);
  return (
    <View style={{ marginTop: 14 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center' }}>
        <T v="label" style={{ flex: 1 }}>Seus atalhos</T>
        <Pressable onPress={() => { setDraft(list); setEdit(true); }} hitSlop={16} accessibilityRole="button" accessibilityLabel="Editar atalhos"><Text style={{ fontFamily: fonts.bodyBold, fontSize: 14, color: t.link }}>Editar</Text></Pressable>
      </View>
      <View style={{ flexDirection: 'row', gap: 4, marginTop: 4 }}>
        {list.map((id) => <ActTile key={id} id={id} done={(state.daily.kinds || []).includes(ACTIVITIES[id].kind)} />)}
      </View>
      <Sheet visible={edit} onClose={() => setEdit(false)}>
        <Text style={{ fontFamily: fonts.display, fontSize: 21, color: t.text }}>Escolha 4 atalhos</Text>
        <T v="small" style={{ marginBottom: 12 }}>Eles aparecem no topo da tela inicial. {draft.length}/4</T>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
          {Object.entries(ACTIVITIES).map(([id, a]) => {
            const on = draft.includes(id);
            return (
              <Pressable key={id} onPress={() => setDraft(on ? draft.filter((x) => x !== id) : draft.length < 4 ? [...draft, id] : [...draft.slice(1), id])} accessibilityRole="checkbox" accessibilityLabel={a.label} accessibilityState={{ checked: on }} style={{ flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 12, paddingVertical: 8, minHeight: 44, borderRadius: 99, borderWidth: 1, borderColor: on ? t.primary : t.border, backgroundColor: on ? t.primarySoft : t.surface }}>
                <Icon name={a.icon} size={16} color={on ? t.link : t.text2} />
                <Text style={{ fontFamily: fonts.bodyBold, fontSize: 13, color: t.text }}>{a.label}</Text>
              </Pressable>
            );
          })}
        </View>
        <Button title="Salvar atalhos" style={{ marginTop: 16 }} disabled={draft.length !== 4} onPress={() => { actions.setSettings({ shortcuts: draft }); setEdit(false); }} />
      </Sheet>
    </View>
  );
}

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
  items.push(due ? { id: 'review', icon: 'refresh', emoji: '🧠', label: `Revisar ${Math.min(due, 99)} itens`, kind: 'review', go: ACTIVITIES.review.go } : { id: 'unit', icon: 'target', emoji: '🎯', label: `Treino da unidade ${unit.number}`, kind: 'unit', go: P('unit', { unit: unit.id, focus: 'mix', round: '1' }) });
  const rot = seededPick(['listening', 'speaking', 'writing', 'dictation', 'library', 'adventure', 'vocab', 'wordquiz', 'marathon', 'handsfree', 'news', 'verbs'], 3, dayKey());
  rot.forEach((id) => items.push({ id, icon: ACTIVITIES[id].icon, emoji: ACTIVITIES[id].emoji, label: ACTIVITIES[id].label, kind: ACTIVITIES[id].kind, go: ACTIVITIES[id].go }));
  return items.map((i) => ({ ...i, done: i.kind === 'lesson' ? (state.daily.lessons || 0) > 0 : (state.daily.kinds || []).includes(i.kind) }));
}

export function DailyPlanCard({ style }) {
  const { state } = useStore();
  const t = useTheme();
  const plan = dailyPlan(state);
  const done = plan.filter((p) => p.done).length;
  return (
    <Card style={[{ gap: 10 }, style]}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
        <T v="title" style={{ flex: 1 }}>Plano de hoje</T>
        <Chip label={done === plan.length ? 'Completo' : `${done} de ${plan.length}`} color={done === plan.length ? t.success : t.text2} bg={done === plan.length ? t.successSoft : t.surface2} />
      </View>
      <ProgressBar value={done / plan.length} color={done === plan.length ? t.success : t.sky} height={8} />
      {plan.map((p, i) => (
        <Tap key={p.id} onPress={p.go} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 4 }}>
          <View style={{ width: 36, height: 36, borderRadius: 12, backgroundColor: p.done ? t.successSoft : t.surface2, alignItems: 'center', justifyContent: 'center' }}>
            <Icon name={p.done ? 'check' : p.icon} size={18} color={p.done ? t.success : t.text2} stroke={2.4} />
          </View>
          <Text numberOfLines={1} style={{ flex: 1, fontFamily: fonts.bodyBold, fontSize: 15, color: p.done ? t.text3 : t.text, textDecorationLine: p.done ? 'line-through' : 'none' }}>{p.label}</Text>
          {!p.done ? <Icon name="chevron" size={18} color={t.text3} /> : null}
        </Tap>
      ))}
    </Card>
  );
}

// The closest next milestone, with progress
export function nextMilestone(state) {
  const s = state.streak?.best || 0;
  const cur = state.streak?.count || 0;
  const read = Object.keys(state.stories || {}).filter((k) => /^s\d/.test(k)).length;
  const medals = Object.keys(state.medals || {}).length;
  const cands = [
    cur < 7 && { icon: 'moon', emoji: '🌙', title: 'Cenário Noite estrelada', sub: `${7 - cur} dias de streak`, v: cur, max: 7, show: s < 7 },
    cur < 30 && { icon: 'star', emoji: '👑', title: 'Coroa exclusiva', sub: `${30 - cur} dias de streak`, v: cur, max: 30, show: s < 30 && cur >= 7 },
    read < 10 && { icon: 'eye', emoji: '🧐', title: 'Monóculo exclusivo', sub: `Leia mais ${10 - read} histórias`, v: read, max: 10, show: true },
    medals < 1 && { icon: 'medal', emoji: '🥇', title: 'Medalha de ouro', sub: 'Complete um desafio semanal', v: 0, max: 1, show: true },
    (state.unlockedUnit || 1) < 10 && { icon: 'trophy', emoji: '🎓', title: 'Capelo do B1', sub: `Chegue à unidade 10 (faltam ${10 - (state.unlockedUnit || 1)})`, v: state.unlockedUnit || 1, max: 10, show: true },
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
    <Tap onPress={() => router.push('/shop')} style={[{ flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14, borderRadius: radius.lg, backgroundColor: t.surface, borderWidth: 1, borderColor: t.border }, style]}>
      <View style={{ width: 50, height: 50, borderRadius: 25, backgroundColor: t.goldSoft, alignItems: 'center', justifyContent: 'center' }}>
        <Icon name={m.icon} size={22} color={t.goldText} stroke={2.2} />
      </View>
      <View style={{ flex: 1, gap: 4 }}>
        <T v="caption">Próximo marco</T>
        <T v="bodyBold">{m.title}</T>
        <ProgressBar value={m.v / m.max} color={palette.gold} height={6} />
        <T v="caption">{m.sub}</T>
      </View>
    </Tap>
  );
}

// After 21h with the day done: calm mode
export function NightCard({ style }) {
  const t = useTheme();
  return (
    <View style={[{ borderRadius: radius.xl, padding: 16, backgroundColor: '#1B2F5C', flexDirection: 'row', alignItems: 'center', gap: 12 }, style]}>
      <Duck size={70} mood="sleep" noBadge />
      <View style={{ flex: 1, gap: 6 }}>
        <Text style={{ fontFamily: fonts.display, fontSize: 18, color: '#fff' }}>Revise antes de dormir</Text>
        <Text style={{ fontFamily: fonts.bodySemi, fontSize: 13, color: 'rgba(255,255,255,0.85)' }}>O cérebro fixa melhor o que você revisa à noite.</Text>
        <View style={{ flexDirection: 'row', gap: 8 }}>
          <Pressable onPress={ACTIVITIES.review.go} style={{ paddingHorizontal: 14, minHeight: 36, justifyContent: 'center', borderRadius: 99, backgroundColor: 'rgba(255,255,255,0.15)' }}><Text style={{ fontFamily: fonts.bodyBold, fontSize: 12, color: '#fff' }}>Revisão</Text></Pressable>
          <Pressable onPress={ACTIVITIES.handsfree.go} style={{ paddingHorizontal: 14, minHeight: 36, justifyContent: 'center', borderRadius: 99, backgroundColor: 'rgba(255,255,255,0.15)' }}><Text style={{ fontFamily: fonts.bodyBold, fontSize: 12, color: '#fff' }}>Só ouvir</Text></Pressable>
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
    <Tap onPress={P('weekly')} style={[{ flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14, borderRadius: radius.lg, backgroundColor: done ? t.surface : t.goldSoft, borderWidth: 1, borderColor: done ? t.border : palette.gold }, style]}>
      <Icon name={done ? 'check' : 'calendar'} size={26} color={done ? t.success : t.goldText} stroke={2.2} />
      <View style={{ flex: 1 }}>
        <T v="bodyBold">Revisão da semana</T>
        <T v="small">{done ? 'Feita! Pode refazer para fixar mais.' : 'Domingo é dia de revisar a semana · +50 moedas'}</T>
      </View>
      <Icon name="chevron" size={18} color={t.text3} />
    </Tap>
  );
}

// Explorar: every activity, grouped
const GROUPS = [
  ['Treinar agora', ['quick', 'marathon', 'timed', 'daily', 'review', 'mistakes']],
  ['Habilidades', ['listening', 'speaking', 'writing', 'dictation', 'sounds', 'verbs']],
  ['Ler, ouvir e jogar', ['library', 'adventure', 'news', 'music', 'handsfree', 'wordquiz']],
  ['Palavras e regras', ['vocab', 'grammar', 'flashcards']],
  ['Vida real', ['conversation', 'travel', 'diary', 'translate']],
];
export function ExploreTab() {
  const { state } = useStore();
  const t = useTheme();
  const unit = UNITS[Math.min(UNITS.length, state.unlockedUnit || 1) - 1];
  const newsOpen = NEWS_LIST.filter((n) => levelOpen(n.level, state)).length;
  return (
    <View style={{ gap: 14 }}>
      <Tap onPress={() => router.push({ pathname: '/unit/[id]', params: { id: unit.id } })} style={[{ borderRadius: radius.xl, padding: 16, backgroundColor: t.btn.primary.bg, flexDirection: 'row', alignItems: 'center', gap: 12 }]}>
        <View style={{ width: 48, height: 48, borderRadius: 24, backgroundColor: 'rgba(255,255,255,0.16)', alignItems: 'center', justifyContent: 'center' }}><Icon name="target" size={24} color="#fff" /></View>
        <View style={{ flex: 1 }}>
          <Text style={{ fontFamily: fonts.bodySemi, fontSize: 13, color: 'rgba(255,255,255,0.85)' }}>Unidade {unit.number} · {unit.level}</Text>
          <Text style={{ fontFamily: fonts.display, fontSize: 19, color: '#fff' }}>35 treinos extras da unidade</Text>
          <Text style={{ fontFamily: fonts.bodySemi, fontSize: 13, color: 'rgba(255,255,255,0.9)' }}>Vocabulário, escuta, escrita, gramática, fala, conversa e mistão</Text>
        </View>
      </Tap>
      {GROUPS.map(([title, ids]) => (
        <View key={title}>
          <T v="label" style={{ marginBottom: 2 }}>{title}</T>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
            {ids.map((id) => (
              <View key={id} style={{ width: '25%' }}><ActTile id={id} size="sm" done={(state.daily.kinds || []).includes(ACTIVITIES[id].kind)} /></View>
            ))}
          </View>
        </View>
      ))}
      <T v="caption" center>{STORY_LIST.length} histórias · {newsOpen}/{NEWS_LIST.length} notícias abertas · {SHOP.filter((i) => i.kind === 'outfit').length} itens para o Canard</T>
    </View>
  );
}

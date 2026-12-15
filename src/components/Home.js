// Home building blocks: tabs, shortcuts, daily plan, next milestone, night mode, Sunday review, Explore.
import React, { useState } from 'react';
import { View, Text, Pressable } from 'react-native';
import { router } from 'expo-router';
import { useStore } from '../store';
import { useTheme, fonts, radius, tnum } from '../theme';
import { T, Card, Tap, Chip, ProgressBar, Sheet, Button } from './ui';
import Icon from './Icon';
import Duck from './Duck';
import { dayKey } from '../store/dates';
import { dueItems, SHOP } from '../store/logic';
import { nextLesson, UNITS } from '../content';
import { STORY_LIST, NEWS_LIST } from '../content/stories';
import { levelOpen } from '../content/levels';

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
const SHORTCUT_POOL = ['quick', 'flashcards', 'mistakes', 'timed', 'grammar', 'sounds', 'review', 'marathon'];

export function HomeTabs({ value, onChange }) {
  const t = useTheme();
  const tabs = [['hoje', 'Hoje'], ['trilha', 'Trilha'], ['explorar', 'Explorar']];
  // Controle segmentado: uma pílula clara marca a aba ativa.
  return (
    <View accessibilityRole="tablist" style={{ flexDirection: 'row', gap: 24, borderBottomWidth: 1, borderBottomColor: t.border }}>
      {tabs.map(([id, l]) => {
        const on = value === id;
        return (
          <Pressable key={id} onPress={() => onChange(id)} accessibilityRole="tab" accessibilityLabel={l} accessibilityState={{ selected: on }} style={{ minHeight: 44, justifyContent: 'center', borderBottomWidth: 3, borderBottomColor: on ? t.primary : 'transparent', marginBottom: -1 }}>
            <Text numberOfLines={1} style={{ fontFamily: on ? fonts.bodyHeavy : fonts.bodyBold, fontSize: 17, color: on ? t.text : t.text3 }}>{l}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

// Ícone de atividade: traço solto, sem caixinha colorida
export function ActIcon({ a, size = 54, done }) {
  const t = useTheme();
  return (
    <View style={{ width: size, height: Math.round(size * 0.6), alignItems: 'center', justifyContent: 'center' }}>
      <Icon name={done ? 'check' : a.icon} size={Math.round(size * 0.46)} color={done ? t.success : t.icon} stroke={2} />
    </View>
  );
}

// Nome em francês de cada atividade: aparece em itálico embaixo do nome em português.
const FR = {
  quick: 'Vite fait', review: 'Révision', listening: "L'écoute", speaking: 'Prononcer', writing: 'Écrire', dictation: 'La dictée',
  marathon: 'Marathon', timed: 'Chrono', daily: 'Le défi', verbs: 'Les verbes', mistakes: 'Mes erreurs', flashcards: 'Les cartes',
  library: 'Bibliothèque', adventure: "L'aventure", news: 'Les infos', music: 'La musique', vocab: 'Les mots', grammar: 'Grammaire',
  sounds: 'Les sons', handsfree: 'Mains libres', travel: 'Le voyage', diary: 'Le journal', conversation: 'Bavarder', translate: 'Traduire', wordquiz: 'Le mot du jour',
};

// Atalho em formato de bilhete: ícone num círculo, nome em português e o nome em francês em itálico.
function ActTile({ id, done }) {
  const t = useTheme();
  const a = ACTIVITIES[id];
  if (!a) return null;
  return (
    <Tap onPress={a.go} accessibilityLabel={done ? `${a.label}, feito hoje` : a.label} style={{ width: '48.5%', flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12, paddingHorizontal: 12, borderRadius: radius.lg, backgroundColor: t.surface }}>
      <View style={{ width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center', backgroundColor: done ? t.successSoft : t.skySoft }}>
        <Icon name={done ? 'check' : a.icon} size={20} color={done ? t.success : t.icon} stroke={2.2} />
      </View>
      <View style={{ flex: 1 }}>
        <Text numberOfLines={1} style={{ fontFamily: fonts.bodyHeavy, fontSize: 15, color: done ? t.text3 : t.text }}>{a.label}</Text>
        <Text numberOfLines={1} style={{ fontFamily: fonts.displayItalic, fontSize: 13, lineHeight: 17, color: t.text3 }}>{done ? 'Feito hoje' : FR[id] || ''}</Text>
      </View>
    </Tap>
  );
}

// Linha de atividade para listas (Explorar)
function ActRow({ id, done, last }) {
  const t = useTheme();
  const a = ACTIVITIES[id];
  if (!a) return null;
  return (
    <Tap onPress={a.go} scaleTo={0.99} accessibilityLabel={done ? `${a.label}, feito hoje` : a.label} style={{ flexDirection: 'row', alignItems: 'center', gap: 16, minHeight: 52, borderBottomWidth: last ? 0 : 1, borderBottomColor: t.border }}>
      <Icon name={a.icon} size={22} color={t.icon} stroke={2} />
      <Text style={{ flex: 1, fontFamily: fonts.bodyBold, fontSize: 16, color: t.text }}>{a.label}</Text>
      {done ? <Text style={{ fontFamily: fonts.bodySemi, fontSize: 13, color: t.text3 }}>Feito hoje</Text> : <Icon name="chevron" size={18} color={t.text3} />}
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
  // O que já está no plano de hoje não se repete nos atalhos: entra outra atividade no lugar.
  const inPlan = new Set(dailyPlan(state).map((p) => p.kind));
  const shown = [...list, ...SHORTCUT_POOL].filter((id, i, arr) => ACTIVITIES[id] && arr.indexOf(id) === i && !inPlan.has(ACTIVITIES[id].kind)).slice(0, 4);
  return (
    <View style={{ marginTop: 28 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 12 }}>
        <T v="label" style={{ flex: 1 }}>Atalhos</T>
        <Pressable onPress={() => { setDraft(list); setEdit(true); }} hitSlop={16} accessibilityRole="button" accessibilityLabel="Editar atalhos"><Text style={{ fontFamily: fonts.bodyBold, fontSize: 14, color: t.link }}>Editar</Text></Pressable>
      </View>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', rowGap: 10 }}>
        {shown.map((id) => <ActTile key={id} id={id} done={(state.daily.kinds || []).includes(ACTIVITIES[id].kind)} />)}
      </View>
      <Sheet visible={edit} onClose={() => setEdit(false)}>
        <Text style={{ fontFamily: fonts.display, fontSize: 21, color: t.text }}>Escolha 4 atalhos</Text>
        <T v="small" style={{ marginBottom: 12 }}>Eles aparecem no topo da tela inicial. {draft.length}/4</T>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
          {Object.entries(ACTIVITIES).map(([id, a]) => {
            const on = draft.includes(id);
            return (
              <Pressable key={id} onPress={() => setDraft(on ? draft.filter((x) => x !== id) : draft.length < 4 ? [...draft, id] : [...draft.slice(1), id])} accessibilityRole="checkbox" accessibilityLabel={a.label} accessibilityState={{ checked: on }} style={{ flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 12, paddingVertical: 8, minHeight: 44, borderRadius: radius.pill, borderWidth: 1, borderColor: on ? t.primary : t.border, backgroundColor: on ? t.primarySoft : 'transparent' }}>
                <Icon name={on ? 'check' : a.icon} size={16} color={on ? t.link : t.text2} />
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
  // A lição já está no destaque lá em cima: o plano mostra só o resto do dia.
  const plan = dailyPlan(state).filter((p) => p.kind !== 'lesson');
  const done = plan.filter((p) => p.done).length;
  return (
    <View style={style}>
      <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 8, marginBottom: 12 }}>
        <Text style={{ flex: 1, fontFamily: fonts.bodyHeavy, fontSize: 18, color: t.text }}>Plano de hoje</Text>
        <Text style={[{ fontFamily: fonts.bodyBold, fontSize: 14, color: done === plan.length ? t.successText : t.text2 }, tnum]}>{done === plan.length ? 'Completo' : `${done} de ${plan.length}`}</Text>
      </View>
      <View style={{ backgroundColor: t.surface, borderRadius: radius.lg, paddingHorizontal: 16 }}>
        {plan.map((p, i) => (
          <Tap key={p.id} onPress={p.go} scaleTo={0.99} accessibilityLabel={p.done ? `${p.label}, feito` : p.label} style={{ flexDirection: 'row', alignItems: 'center', gap: 14, minHeight: 60, borderBottomWidth: i === plan.length - 1 ? 0 : 1, borderBottomColor: t.border }}>
            <View style={{ width: 28, height: 28, borderRadius: 14, alignItems: 'center', justifyContent: 'center', backgroundColor: p.done ? t.success : 'transparent', borderWidth: p.done ? 0 : 2, borderColor: t.borderStrong }}>
              {p.done ? <Icon name="check" size={16} color={t.mode === 'dark' ? t.bg : '#fff'} stroke={3} /> : null}
            </View>
            <Text numberOfLines={1} style={{ flex: 1, fontFamily: fonts.bodyBold, fontSize: 16, color: p.done ? t.text3 : t.text, textDecorationLine: p.done ? 'line-through' : 'none' }}>{p.label}</Text>
            {!p.done ? <Icon name="chevron" size={18} color={t.text3} /> : null}
          </Tap>
        ))}
      </View>
    </View>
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
    <Tap onPress={() => router.push('/shop')} scaleTo={0.99} accessibilityLabel={`Próximo marco: ${m.title}, ${m.sub}`} style={[{ gap: 10, padding: 20, borderRadius: radius.lg, backgroundColor: t.surface }, style]}>
      <T v="label">Próximo marco</T>
      <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 8 }}>
        <T v="title" style={{ flex: 1 }}>{m.title}</T>
        <Text style={[{ fontFamily: fonts.bodyBold, fontSize: 14, color: t.text2 }, tnum]}>{m.v}/{m.max}</Text>
      </View>
      <ProgressBar value={m.v / m.max} color={t.xp} />
      <T v="small">{m.sub}</T>
    </Tap>
  );
}

// After 21h with the day done: calm mode
export function NightCard({ style }) {
  const t = useTheme();
  return (
    <View style={[{ flexDirection: 'row', alignItems: 'center', gap: 16 }, style]}>
      <Duck size={64} mood="sleep" noBadge />
      <View style={{ flex: 1, gap: 4 }}>
        <T v="title">Revise antes de dormir</T>
        <T v="small">O cérebro fixa melhor o que você revisa à noite.</T>
        <View style={{ flexDirection: 'row', gap: 20, marginTop: 4 }}>
          <Pressable onPress={ACTIVITIES.review.go} hitSlop={10} accessibilityRole="button" style={{ minHeight: 32, justifyContent: 'center' }}><Text style={{ fontFamily: fonts.bodyBold, fontSize: 15, color: t.text, textDecorationLine: 'underline' }}>Revisão</Text></Pressable>
          <Pressable onPress={ACTIVITIES.handsfree.go} hitSlop={10} accessibilityRole="button" style={{ minHeight: 32, justifyContent: 'center' }}><Text style={{ fontFamily: fonts.bodyBold, fontSize: 15, color: t.text, textDecorationLine: 'underline' }}>Só ouvir</Text></Pressable>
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
    <Tap onPress={P('weekly')} scaleTo={0.99} style={[{ flexDirection: 'row', alignItems: 'center', gap: 16, paddingVertical: 8 }, style]}>
      <Icon name={done ? 'check' : 'calendar'} size={22} color={t.text2} stroke={2} />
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
    <View style={{ gap: 32 }}>
      <Tap onPress={() => router.push({ pathname: '/unit/[id]', params: { id: unit.id } })} scaleTo={0.99} accessibilityLabel={`35 treinos extras da unidade ${unit.number}`} style={{ gap: 4, paddingTop: 8 }}>
        <T v="label">Unidade {unit.number} · {unit.level}</T>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
          <T v="h2" style={{ flex: 1 }}>35 treinos extras da unidade</T>
          <Icon name="chevron" size={22} color={t.text2} />
        </View>
        <T v="small">Vocabulário, escuta, escrita, gramática, fala, conversa e mistão</T>
      </Tap>
      {GROUPS.map(([title, ids]) => (
        <View key={title}>
          <T v="label" style={{ marginBottom: 4 }}>{title}</T>
          {ids.map((id, i) => <ActRow key={id} id={id} last={i === ids.length - 1} done={(state.daily.kinds || []).includes(ACTIVITIES[id].kind)} />)}
        </View>
      ))}
      <T v="caption" center style={tnum}>{STORY_LIST.length} histórias · {newsOpen}/{NEWS_LIST.length} notícias abertas · {SHOP.filter((i) => i.kind === 'outfit').length} itens para o Canard</T>
    </View>
  );
}

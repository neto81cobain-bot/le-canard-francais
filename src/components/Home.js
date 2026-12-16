// Home building blocks: tabs, shortcuts, daily plan, next milestone, night mode, Sunday review, Explore.
import React, { useState, useRef, useEffect } from 'react';
import { View, Text, Pressable, ScrollView, Animated } from 'react-native';
import { router } from 'expo-router';
import { useStore } from '../store';
import { useTheme, fonts, radius, tnum, elevation, motion, METRO, PLAQUE, solidFor, onLine } from '../theme';
import { Plaque, Itinerary, SignLabel, TicketRow } from './Paris';
import { a11y } from '../services/a11y';
import { T, Card, Tap, Chip, ProgressBar, Sheet, Button, Hero, Waves, Eyebrow, IconTile, surface } from './ui';
import Icon from './Icon';
import Duck from './Duck';
import { dayKey } from '../store/dates';
import { dueItems, SHOP } from '../store/logic';
import { nextLesson, UNITS, unitProgress, LEVEL_INFO } from '../content';
import { PRACTICE_FOCUS, PRACTICE_ROUNDS } from '../engine/exercises';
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
export const DEFAULT_SHORTCUTS = ['quick', 'review', 'marathon', 'library'];
const SHORTCUT_POOL = ['quick', 'flashcards', 'mistakes', 'timed', 'grammar', 'sounds', 'review', 'marathon'];

export function HomeTabs({ value, onChange }) {
  const t = useTheme();
  const tabs = [['hoje', 'Hoje'], ['trilha', 'Trilha'], ['explorar', 'Explorar']];
  const idx = Math.max(0, tabs.findIndex(([id]) => id === value));
  const [w, setW] = useState(0);
  const x = useRef(new Animated.Value(idx)).current;
  useEffect(() => {
    if (a11y.reduceMotion) return x.setValue(idx);
    Animated.timing(x, { toValue: idx, duration: motion.base, easing: motion.standard, useNativeDriver: true }).start();
  }, [idx]);
  const seg = w ? w / tabs.length : 0;
  // Abas de texto com sublinhado que desliza (continuidade). Antes era uma caixa segmentada: parecia uma segunda
  // barra de navegação dentro da aba e pesava tanto quanto o destaque. Agora é leve e fica colada no conteúdo.
  return (
    <View accessibilityRole="tablist" onLayout={(e) => setW(e.nativeEvent.layout.width)} style={{ flexDirection: 'row', borderBottomWidth: 1, borderBottomColor: t.hairline }}>
      {seg ? (
        <Animated.View pointerEvents="none" style={{ position: 'absolute', bottom: -1, left: 0, width: seg, height: 3, alignItems: 'center', transform: [{ translateX: x.interpolate({ inputRange: [0, 1], outputRange: [0, seg] }) }] }}>
          <View style={{ width: 40, height: 3, borderRadius: 2, backgroundColor: t.ink }} />
        </Animated.View>
      ) : null}
      {tabs.map(([id, l]) => {
        const on = value === id;
        return (
          <Pressable key={id} onPress={() => onChange(id)} accessibilityRole="tab" accessibilityLabel={l} accessibilityState={{ selected: on }} style={({ pressed }) => ({ flex: 1, minHeight: 48, alignItems: 'center', justifyContent: 'center', opacity: pressed && !on ? 0.6 : 1 })}>
            <Text numberOfLines={1} style={{ fontFamily: fonts.bodyBold, fontSize: 16, color: on ? t.text : t.text3 }}>{l}</Text>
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
      <Icon name={done ? 'check' : a.icon} size={Math.round(size * 0.46)} color={done ? t.success : t.icon} stroke={2.2} />
    </View>
  );
}

// ─── CARDS ────────────────────────────────────────────────
// Uma cor suave por família de treino: escuta, escrita, fala, palavras, leitura, rapidez.
const TONES = {
  blue: ['#0D5E64', '#74CFCB'],
  teal: ['#17736B', '#6FD3C6'],
  green: ['#2F7A45', '#86D69B'],
  coral: ['#C2462E', '#FF9A85'],
  ocre: ['#94620F', '#F2C36B'],
  plum: ['#7A3F8C', '#D49BE6'],
};
export function toneOf(t, tone) {
  const [l, d] = TONES[tone] || TONES.blue;
  const fg = t.mode === 'dark' ? d : l;
  const h = fg.replace('#', '');
  const rgb = [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16)).join(',');
  return { fg, bg: `rgba(${rgb},${t.mode === 'dark' ? 0.16 : 0.12})` };
}
// Cartão de grade: ícone num círculo, nome, e uma linha curta embaixo (francês em itálico ou o progresso).
// Bilhete de metrô: cada treino é um "ticket" com canhoto colorido (a família do treino), picote e o nome
// em letreiro. Antes era o ícone num quadradinho tingido + título: o padrão de grade que todo template usa.
export function GridCard({ icon, emoji, title, sub, fr, onPress, badge, done, dim, tone }) {
  // Minimalista: cartão liso, ícone na cor da família, título em texto normal. Antes cada cartão tinha um
  // canhoto de cor cheia + picote; numa grade de 10 cartões isso virava um mosaico de blocos coloridos.
  const t = useTheme();
  const tn = toneOf(t, tone);
  return (
    <Tap onPress={onPress} scaleTo={0.97} accessibilityLabel={[title, sub, done ? 'feito hoje' : null, badge ? `${badge} pendentes` : null].filter(Boolean).join(', ')} style={[{ flex: 1, minHeight: 116, borderRadius: radius.md, backgroundColor: t.surface, padding: 16, gap: 10, opacity: dim ? 0.55 : 1 }, elevation(t, 1)]}>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        {icon ? <Icon name={icon} size={24} color={tn.fg} stroke={2.2} /> : <Text style={{ fontSize: 22 }}>{emoji}</Text>}
        {done ? (
          <Icon name="check" size={18} color={t.successText} stroke={3} />
        ) : badge ? (
          <View style={{ minWidth: 22, height: 22, paddingHorizontal: 6, borderRadius: 11, backgroundColor: t.btn.error.bg, alignItems: 'center', justifyContent: 'center' }}>
            <Text style={[{ fontFamily: fonts.bodyBold, fontSize: 12, color: '#FFFFFF' }, tnum]}>{badge > 99 ? '99+' : badge}</Text>
          </View>
        ) : null}
      </View>
      <View style={{ gap: 2 }}>
        <Text numberOfLines={2} style={{ fontFamily: fonts.bodyBold, fontSize: 16, lineHeight: 21, color: t.text }}>{title}</Text>
        {fr ? <Text numberOfLines={1} style={{ fontFamily: fonts.displayItalic, fontSize: 14, lineHeight: 19, color: t.text2 }}>{fr}</Text> : null}
        {sub ? <Text numberOfLines={2} style={[{ fontFamily: fonts.body, fontSize: 13, lineHeight: 18, color: t.text3 }, tnum]}>{sub}</Text> : null}
      </View>
    </Tap>
  );
}

// Grade de duas colunas: as linhas ficam com a mesma altura.
export function CardGrid({ children, style }) {
  const items = React.Children.toArray(children).filter(Boolean);
  const rows = [];
  for (let i = 0; i < items.length; i += 2) rows.push(items.slice(i, i + 2));
  return (
    <View style={[{ gap: 12 }, style]}>
      {rows.map((r, i) => (
        <View key={i} style={{ flexDirection: 'row', gap: 12 }}>
          {r}
          {r.length === 1 ? <View style={{ flex: 1 }} /> : null}
        </View>
      ))}
    </View>
  );
}

// Capas largas que deslizam para o lado (Biblioteca).
export const COVER_COLORS = ['#0B4A50', '#7A2E3A', '#2F4F6B', '#5A3A7A', '#7A5A1F', '#1F5C57'];
export function CoverCarousel({ items, style }) {
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} style={[{ marginHorizontal: -20 }, style]} contentContainerStyle={{ paddingHorizontal: 20, gap: 12 }}>
      {items.map((it, i) => (
        <Tap key={it.title} onPress={it.onPress} scaleTo={0.97} accessibilityLabel={[it.title, it.sub].filter(Boolean).join(', ')} style={{ width: 196, height: 116, borderRadius: radius.lg, backgroundColor: it.color || COVER_COLORS[i % COVER_COLORS.length], padding: 18, justifyContent: 'space-between', overflow: 'hidden' }}>
          <Waves color="rgba(255,255,255,0.10)" />
          <IconTile icon={it.icon} size={40} tone="hero" />
          <View>
            {it.fr ? <Text numberOfLines={1} style={{ fontFamily: fonts.displayItalic, fontSize: 14, color: 'rgba(255,255,255,0.75)' }}>{it.fr}</Text> : null}
            <Text numberOfLines={1} style={{ fontFamily: fonts.display, fontSize: 20, lineHeight: 26, color: '#FFFFFF' }}>{it.title}</Text>
            {it.sub ? <Text numberOfLines={1} style={[{ fontFamily: fonts.bodySemi, fontSize: 13, color: 'rgba(255,255,255,0.8)' }, tnum]}>{it.sub}</Text> : null}
          </View>
        </Tap>
      ))}
    </ScrollView>
  );
}

// Nome em francês de cada atividade: aparece em itálico embaixo do nome em português.
export const FR = {
  quick: 'Vite fait', review: 'Révision', listening: "L'écoute", speaking: 'Prononcer', writing: 'Écrire', dictation: 'La dictée',
  marathon: 'Marathon', timed: 'Chrono', daily: 'Le défi', verbs: 'Les verbes', mistakes: 'Mes erreurs', flashcards: 'Les cartes',
  library: 'Bibliothèque', adventure: "L'aventure", news: 'Les infos', music: 'La musique', vocab: 'Les mots', grammar: 'Grammaire',
  sounds: 'Les sons', handsfree: 'Mains libres', travel: 'Le voyage', diary: 'Le journal', conversation: 'Bavarder', translate: 'Traduire', wordquiz: 'Le mot du jour',
};

// Atalho em pílula: ícone e nome numa linha só, os quatro cabem numa faixa que rola de lado.
// Atalho = bilhete pequeno. A cor do canhoto vem da atividade (fixa), para a pessoa reconhecer pelo lugar e pela cor.
const ACT_TONE = { quick: 'blue', review: 'teal', marathon: 'plum', daily: 'ocre', listening: 'teal', speaking: 'coral', writing: 'green', dictation: 'green', vocab: 'ocre', timed: 'blue', mistakes: 'coral' };
function ActTile({ id, done }) {
  const t = useTheme();
  const a = ACTIVITIES[id];
  if (!a) return null;
  const keys = Object.keys(TONES);
  const tone = ACT_TONE[id] || keys[[...id].reduce((h, c) => h + c.charCodeAt(0), 0) % keys.length];
  const solid = solidFor(t, TONES[tone][0]);
  const notch = { position: 'absolute', top: 41, width: 12, height: 12, borderRadius: 6, backgroundColor: t.bg };
  return (
    <Tap onPress={a.go} scaleTo={0.96} accessibilityLabel={done ? `${a.label}, feito hoje` : a.label} style={[{ width: 124, minHeight: 128, borderRadius: radius.sm, backgroundColor: t.surface, overflow: 'hidden', opacity: done ? 0.6 : 1 }, elevation(t, 1)]}>
      <View style={{ height: 46, backgroundColor: solid, paddingHorizontal: 12, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <Icon name={a.icon} size={22} color="#FFFFFF" stroke={2.2} />
        {done ? <Icon name="check" size={16} color="#FFFFFF" stroke={3} /> : null}
      </View>
      <View style={{ height: 0, borderTopWidth: 2, borderStyle: 'dashed', borderColor: t.border }} />
      <View pointerEvents="none" style={[notch, { left: -6 }]} />
      <View pointerEvents="none" style={[notch, { right: -6 }]} />
      <View style={{ flex: 1, paddingHorizontal: 12, paddingTop: 8, paddingBottom: 10 }}>
        <Text numberOfLines={2} style={{ fontFamily: fonts.sign, fontSize: 18, lineHeight: 20, textTransform: 'uppercase', color: t.text }}>{a.label}</Text>
        {FR[id] ? <Text numberOfLines={1} style={{ fontFamily: fonts.displayItalic, fontSize: 13, lineHeight: 17, color: t.text2, marginTop: 2 }}>{FR[id]}</Text> : null}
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
    <Tap onPress={a.go} scaleTo={0.99} accessibilityLabel={done ? `${a.label}, feito hoje` : a.label} style={{ flexDirection: 'row', alignItems: 'center', gap: 14, minHeight: 60, borderBottomWidth: last ? 0 : 1, borderBottomColor: t.border }}>
      <IconTile icon={a.icon} size={36} done={done} />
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
    <View style={{ marginTop: 32 }}>
      <View style={{ flexDirection: 'row', alignItems: 'baseline', marginBottom: 12 }}>
        <T v="h3" style={{ flex: 1 }}>Atalhos</T>
        <Pressable onPress={() => { setDraft(list); setEdit(true); }} hitSlop={16} accessibilityRole="button" accessibilityLabel="Editar atalhos"><Text style={{ fontFamily: fonts.bodyBold, fontSize: 14, color: t.link }}>Editar</Text></Pressable>
      </View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginHorizontal: -20 }} contentContainerStyle={{ paddingHorizontal: 20, paddingVertical: 6, gap: 12 }}>
        {shown.map((id) => <ActTile key={id} id={id} done={(state.daily.kinds || []).includes(ACTIVITIES[id].kind)} />)}
      </ScrollView>
      <Sheet visible={edit} onClose={() => setEdit(false)} title="Escolha 4 atalhos">
        <T v="small" style={{ marginBottom: 12 }}>Eles aparecem no topo da tela inicial. {draft.length}/4</T>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
          {Object.entries(ACTIVITIES).map(([id, a]) => {
            const on = draft.includes(id);
            return (
              <Pressable key={id} onPress={() => setDraft(on ? draft.filter((x) => x !== id) : draft.length < 4 ? [...draft, id] : [...draft.slice(1), id])} accessibilityRole="checkbox" accessibilityLabel={a.label} accessibilityState={{ checked: on }} style={{ flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 12, paddingVertical: 8, minHeight: 44, borderRadius: radius.pill, borderWidth: on ? 1.5 : 1, borderColor: on ? t.ink : t.borderStrong, backgroundColor: on ? t.skySoft : 'transparent' }}>
                <Icon name={on ? 'check' : a.icon} size={16} color={on ? t.link : t.text2} />
                <Text style={{ fontFamily: fonts.bodyBold, fontSize: 13, color: t.text }}>{a.label}</Text>
              </Pressable>
            );
          })}
        </View>
        <Button title={draft.length === 4 ? 'Salvar atalhos' : `Escolha mais ${4 - draft.length}`} style={{ marginTop: 16 }} disabled={draft.length !== 4} onPress={() => { actions.setSettings({ shortcuts: draft }); setEdit(false); }} />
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
      <View style={{ flexDirection: 'row', alignItems: 'flex-end', gap: 8, marginBottom: 8 }}>
        <View style={{ flex: 1 }}>
          <T v="h3">Plano de hoje</T>
        </View>
        <Text style={[{ fontFamily: fonts.bodySemi, fontSize: 13, color: done === plan.length ? t.successText : t.text3 }, tnum]}>{done === plan.length ? 'Tudo feito' : `${done} de ${plan.length}`}</Text>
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
  const cands = [
    cur < 7 && { icon: 'moon', emoji: '🌙', title: 'Cenário Noite estrelada', sub: `Faltam ${7 - cur} dias de ofensiva`, v: cur, max: 7, show: s < 7 },
    cur < 30 && { icon: 'star', emoji: '👑', title: 'Coroa exclusiva', sub: `Faltam ${30 - cur} dias de ofensiva`, v: cur, max: 30, show: s < 30 && cur >= 7 },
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
    <Tap onPress={() => router.push('/shop')} scaleTo={0.99} accessibilityLabel={`Próximo marco: ${m.title}, ${m.sub}`} style={[{ ...elevation(t, 1), gap: 10, padding: 20, borderRadius: radius.lg, backgroundColor: t.surface }, style]}>
      <Eyebrow>Próximo marco</Eyebrow>
      <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 8 }}>
        <T v="h3" style={{ flex: 1 }}>{m.title}</T>
        <Text style={[{ fontFamily: fonts.bodyBold, fontSize: 14, lineHeight: 20, color: t.text2 }, tnum]}>{m.v}/{m.max}</Text>
      </View>
      <ProgressBar value={m.v / m.max} height={8} color={t.xp} />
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
          <Pressable onPress={ACTIVITIES.review.go} hitSlop={10} accessibilityRole="button" style={{ minHeight: 44, justifyContent: 'center' }}><Text style={{ fontFamily: fonts.bodyBold, fontSize: 15, color: t.text, textDecorationLine: 'underline' }}>Revisão</Text></Pressable>
          <Pressable onPress={ACTIVITIES.handsfree.go} hitSlop={10} accessibilityRole="button" style={{ minHeight: 44, justifyContent: 'center' }}><Text style={{ fontFamily: fonts.bodyBold, fontSize: 15, color: t.text, textDecorationLine: 'underline' }}>Só ouvir</Text></Pressable>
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
    <Tap onPress={P('weekly')} scaleTo={0.99} accessibilityLabel={done ? 'Revisão da semana, feita' : 'Revisão da semana, mais 50 moedas'} style={[{ flexDirection: 'row', alignItems: 'center', gap: 16, paddingVertical: 8 }, style]}>
      <IconTile icon={done ? 'check' : 'calendar'} size={40} tone={done ? 'success' : 'xp'} done={done} />
      <View style={{ flex: 1 }}>
        <T v="bodyBold">Revisão da semana</T>
        <T v="small">{done ? 'Feita! Pode refazer para fixar mais.' : 'Domingo é dia de revisar a semana · +50 moedas'}</T>
      </View>
      <Icon name="chevron" size={18} color={t.text3} />
    </Tap>
  );
}

// Explorar: every activity, grouped
const COVER_SUB = {
  library: () => `${STORY_LIST.length} histórias`,
  news: (st) => `${NEWS_LIST.filter((n) => levelOpen(n.level, st)).length} textos abertos`,
  adventure: () => 'Você escolhe o final',
  music: () => 'Cante junto',
  handsfree: () => 'Revise só ouvindo',
  wordquiz: () => '3 perguntas',
};
const GROUPS = [
  ['Treinar agora', ['quick', 'marathon', 'timed', 'daily', 'review', 'mistakes']],
  ['Habilidades', ['listening', 'speaking', 'writing', 'dictation', 'sounds', 'verbs']],
  ['Ler, ouvir e jogar', ['library', 'adventure', 'news', 'music', 'handsfree', 'wordquiz']],
  ['Palavras e regras', ['vocab', 'grammar', 'flashcards']],
  ['Vida real', ['conversation', 'travel', 'diary', 'translate']],
];
const FOCUS_LOOK = {
  vocab: ['layers', 'ocre'], listen: ['headphones', 'teal'], write: ['edit', 'green'], grammar: ['list', 'blue'],
  speak: ['mic', 'coral'], dialog: ['chat', 'plum'], mix: ['sparkles', 'blue'],
};
// Explorar = o conteúdo da unidade atual. Os treinos gerais ficam só no Praticar.
// Uma linha no Praticar em vez da placa + 6 bilhetes: os treinos completos já moram na página da unidade.
// O canhoto mostra o número da linha; o texto, quantas rodadas faltam.
export function UnitDrillsRow({ style }) {
  const { state } = useStore();
  const t = useTheme();
  const unit = UNITS[Math.min(UNITS.length, state.unlockedUnit || 1) - 1];
  const total = PRACTICE_FOCUS.length * PRACTICE_ROUNDS;
  const done = PRACTICE_FOCUS.reduce((n, f) => n + Array.from({ length: PRACTICE_ROUNDS }, (_, i) => state.unitPractice?.[`${unit.id}:${f.id}:${i + 1}`] != null).filter(Boolean).length, 0);
  const line = METRO[(unit.number - 1) % METRO.length];
  return (
    <Pressable onPress={() => router.push({ pathname: '/unit/[id]', params: { id: unit.id } })} accessibilityRole="button" accessibilityLabel={`Treinos da unidade ${unit.number}, ${unit.title}: ${done} de ${total} rodadas. Abrir`} style={({ pressed }) => [{ flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14, borderRadius: radius.lg, backgroundColor: t.surface, borderWidth: 1, borderColor: t.hairline, opacity: pressed ? 0.7 : 1 }, style]}>
      <View style={{ width: 24, height: 24, borderRadius: 12, backgroundColor: line, alignItems: 'center', justifyContent: 'center' }}>
        <Text style={[{ fontFamily: fonts.bodyBold, fontSize: 12, color: onLine(line) }, tnum]}>{unit.number}</Text>
      </View>
      <View style={{ flex: 1 }}>
        <Text numberOfLines={1} style={{ fontFamily: fonts.bodyBold, fontSize: 15, lineHeight: 20, color: t.text }}>Treinos da unidade · {unit.title}</Text>
        <Text style={[{ fontFamily: fonts.body, fontSize: 13, color: t.text3 }, tnum]}>{done} de {total} rodadas</Text>
      </View>
      <Icon name="chevron" size={14} color={t.text3} />
    </Pressable>
  );
}

export function ExploreTab() {
  const { state } = useStore();
  const t = useTheme();
  const unit = UNITS[Math.min(UNITS.length, state.unlockedUnit || 1) - 1];
  const prog = unitProgress(state, unit);
  const roundsDone = (f) => Array.from({ length: PRACTICE_ROUNDS }, (_, i) => state.unitPractice?.[`${unit.id}:${f}:${i + 1}`] != null).filter(Boolean).length;
  return (
    <View style={{ paddingTop: 12 }}>
      <Plaque unit={unit} line={METRO[(unit.number - 1) % METRO.length]} prog={prog}>
        <View style={{ flexDirection: 'row', gap: 10 }}>
          <Tap onPress={() => router.push({ pathname: '/unit/[id]', params: { id: unit.id } })} scaleTo={0.97} accessibilityLabel="Guia da unidade" style={{ flex: 1, minHeight: 48, borderRadius: radius.btn, borderWidth: 1.5, borderColor: PLAQUE.line, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6 }}>
            <Icon name="book" size={17} color={PLAQUE.text} />
            <Text style={{ fontFamily: fonts.bodyBold, fontSize: 15, color: PLAQUE.text }}>Guia</Text>
          </Tap>
          <Tap onPress={() => router.push({ pathname: '/practice/[mode]', params: { mode: 'test', unit: unit.id } })} scaleTo={0.97} accessibilityLabel="Teste da unidade" style={{ flex: 1, minHeight: 48, borderRadius: radius.btn, borderWidth: 1.5, borderColor: PLAQUE.line, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6 }}>
            <Icon name="target" size={17} color={PLAQUE.text} />
            <Text style={[{ fontFamily: fonts.bodyBold, fontSize: 15, color: PLAQUE.text }, tnum]}>{prog.tested ? `Teste · ${state.unitTests[unit.id]}%` : 'Teste'}</Text>
          </Tap>
        </View>
      </Plaque>

      <T v="h3" style={{ marginTop: 32 }}>Treinos da unidade</T>
      <T v="caption" style={{ marginTop: 2, marginBottom: 12 }}>5 rodadas de cada, só com o que você já estudou</T>
      <CardGrid>
        {PRACTICE_FOCUS.map((f) => {
          const n = roundsDone(f.id);
          const [icon, tone] = FOCUS_LOOK[f.id] || ['sparkles', 'blue'];
          return (
            <GridCard
              key={f.id}
              icon={icon}
              tone={tone}
              title={f.title}
              sub={`${n} de ${PRACTICE_ROUNDS} rodadas`}
              done={n === PRACTICE_ROUNDS}
              onPress={() => router.push({ pathname: '/practice/[mode]', params: { mode: 'unit', unit: unit.id, focus: f.id, round: String(Math.min(PRACTICE_ROUNDS, n + 1)) } })}
            />
          );
        })}
      </CardGrid>
      <Button title="Todas as questões da unidade" icon="refresh" variant="secondary" style={{ marginTop: 16 }} onPress={() => router.push({ pathname: '/practice/[mode]', params: { mode: 'unitbank', unit: unit.id } })} />
    </View>
  );
}

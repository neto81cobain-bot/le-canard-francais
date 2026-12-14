// Praticar: organised in "drawers" (gavetas) that open and close — the app remembers which are open.
import React, { useMemo } from 'react';
import { View, Text, ScrollView, Pressable, LayoutAnimation, Platform, UIManager } from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useStore } from '../../store';
import { useTheme, fonts, radius, palette, shadow } from '../../theme';
import { T, Tap, Chip } from '../../components/ui';
import Icon from '../../components/Icon';
import Duck from '../../components/Duck';
import { Appear } from '../../components/extras';
import { dueItems } from '../../store/logic';
import { BANK_TOPICS, LESSON_TOPICS } from '../../content';
import { VERBS } from '../../content/verbs';
import { STORY_LIST, NEWS_LIST, storiesRead } from '../../content/stories';
import { SONGS } from '../../content/music';
import { ADVENTURES } from '../../content/adventures';
import { VOCAB_THEMES } from '../../content/vocab';
import { GRAMMAR } from '../../content/grammar';

if (Platform.OS === 'android' && UIManager.setLayoutAnimationEnabledExperimental) UIManager.setLayoutAnimationEnabledExperimental(true);

// Um ícone de linha por atividade; emoji só sobra para temas que vêm do conteúdo.
const ICON = { '👂': 'headphones', '✍️': 'edit', '🗣️': 'mic', '📝': 'keyboard', '🎧': 'headphones', '📓': 'bookmark', '📖': 'book', '🎮': 'map', '📰': 'info', '🎵': 'volume', '🗂️': 'layers', '📐': 'list', '🃏': 'cards', '📘': 'search', '🔁': 'refresh', '🎭': 'eye', '🎯': 'target', '⏱️': 'clock', '🔥': 'flame', '🩻': 'chart', '🎓': 'trophy', '✈️': 'send', '🥖': 'coffee', '💬': 'chat', '🗨️': 'chat', '📚': 'book', '🧠': 'refresh', '🔤': 'layers', '🌍': 'globe', '🧩': 'layers', '⚡': 'bolt' };
function Glyph({ emoji, size = 20, color }) {
  const name = ICON[emoji];
  return name ? <Icon name={name} size={size} color={color} stroke={2.1} /> : <Text style={{ fontSize: size - 2 }}>{emoji}</Text>;
}

function Tile({ emoji, title, sub, color, onPress, badge }) {
  const t = useTheme();
  return (
    <Tap onPress={onPress} style={{ width: '48%', flexGrow: 1, flexDirection: 'row', alignItems: 'center', gap: 8, paddingVertical: 11, paddingHorizontal: 10, borderRadius: radius.lg, backgroundColor: t.surface, borderWidth: 1, borderColor: t.border }}>
      <View style={{ width: 38, height: 38, borderRadius: 10, backgroundColor: t.surface2, alignItems: 'center', justifyContent: 'center' }}>
        <Glyph emoji={emoji} size={19} color={t.text2} />
      </View>
      <View style={{ flex: 1, minWidth: 0 }}>
        {/* até 2 linhas: nada de “Teste de n…” cortado */}
        <Text numberOfLines={2} style={{ fontFamily: fonts.bodyBold, fontSize: 14, lineHeight: 18, color: t.text }}>{title}</Text>
        {sub ? <Text numberOfLines={2} style={{ fontFamily: fonts.bodySemi, fontSize: 12.5, lineHeight: 16, color: t.text2 }}>{sub}</Text> : null}
      </View>
      {badge ? (
        <View style={{ position: 'absolute', top: -6, right: -4, minWidth: 22, height: 22, paddingHorizontal: 6, borderRadius: 11, backgroundColor: palette.red, alignItems: 'center', justifyContent: 'center' }}>
          <Text style={{ fontFamily: fonts.bodyBold, fontSize: 11, color: '#fff' }}>{badge}</Text>
        </View>
      ) : null}
    </Tap>
  );
}

function Drawer({ id, emoji, title, sub, color, children }) {
  const { state, actions } = useStore();
  const t = useTheme();
  const open = (state.ui?.drawers || {})[id] ?? ['skills', 'library'].includes(id);
  const toggle = () => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    actions.set((s) => ({ ui: { ...(s.ui || {}), drawers: { ...((s.ui || {}).drawers || {}), [id]: !open } } }));
  };
  return (
    <View style={{ marginTop: 14, borderRadius: radius.xl, backgroundColor: t.surface2, overflow: 'hidden' }}>
      <Pressable onPress={toggle} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14 }}>
        <View style={{ width: 40, height: 40, borderRadius: 12, backgroundColor: t.surface, alignItems: 'center', justifyContent: 'center' }}>
          <Glyph emoji={emoji} size={20} color={t.text} />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={{ fontFamily: fonts.display, fontSize: 18, color: t.text }}>{title}</Text>
          <T v="caption">{sub}</T>
        </View>
        <View style={{ transform: [{ rotate: open ? '90deg' : '0deg' }] }}>
          <Icon name="chevron" size={20} color={t.text3} />
        </View>
      </Pressable>
      {open ? <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10, paddingHorizontal: 12, paddingBottom: 14 }}>{children}</View> : null}
    </View>
  );
}

export default function Practice() {
  const { state } = useStore();
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const due = useMemo(() => dueItems(state.srs, Date.now(), 999).length, [state.srs]);
  const words = Object.keys(state.words).length;
  const go = (mode, params = {}) => router.push({ pathname: '/practice/[mode]', params: { mode, ...params } });
  const lib = (tab) => router.push({ pathname: '/library', params: { tab } });

  return (
    <ScrollView style={{ flex: 1, backgroundColor: t.bg }} contentContainerStyle={{ padding: 20, paddingTop: insets.top + 16, paddingBottom: 50 }}>
      <T v="h1">Praticar</T>
      <T v="body" color={t.text2}>Tudo organizado em gavetas. Abra a que quiser.</T>

      {/* SMART REVIEW HERO */}
      <Appear>
        <Tap onPress={() => go('review')} style={{ marginTop: 18, borderRadius: radius.xl, backgroundColor: t.btn.primary.bg, padding: 18, flexDirection: 'row', alignItems: 'center', gap: 12 }}>
          <View style={{ flex: 1 }}>
            <Text style={{ fontFamily: fonts.bodySemi, color: 'rgba(255,255,255,0.85)', fontSize: 14 }}>Revisão inteligente</Text>
            <Text style={{ fontFamily: fonts.display, color: '#fff', fontSize: 23, marginTop: 2 }}>{due ? `${due} itens para revisar` : 'Tudo em dia'}</Text>
            <Text style={{ fontFamily: fonts.bodySemi, color: 'rgba(255,255,255,0.9)', fontSize: 13, marginTop: 2 }}>{due ? 'O que você está quase esquecendo' : 'Treine os itens mais fracos mesmo assim'}</Text>
          </View>
          <Duck mood="think" size={80} />
        </Tap>
      </Appear>

      {/* QUICK ROW */}
      <View style={{ flexDirection: 'row', gap: 10, marginTop: 12 }}>
        {[
          { e: '⚡', l: '5 minutos', c: t.goldText, on: () => go('quick') },
          { e: '🎯', l: 'Meus erros', c: t.accent, on: () => router.push('/mistakes'), b: state.mistakes.length },
          { e: '🔥', l: state.daily.challengeDone ? 'Feito hoje' : 'Desafio', c: t.accent, on: () => go('daily') },
        ].map((x) => (
          <Tap key={x.l} onPress={x.on} style={{ flex: 1, alignItems: 'center', gap: 6, paddingVertical: 14, borderRadius: radius.lg, backgroundColor: t.surface, borderWidth: 1, borderColor: t.border }}>
            <Glyph emoji={x.e} size={22} color={x.c} />
            <Text style={{ fontFamily: fonts.bodyBold, fontSize: 14, color: t.text }}>{x.l}</Text>
            {x.b ? <View style={{ position: 'absolute', top: 6, right: 8, backgroundColor: t.btn.danger.bg, borderRadius: 9, paddingHorizontal: 6 }}><Text style={{ fontFamily: fonts.bodyBold, fontSize: 11, color: t.btn.danger.fg }}>{x.b}</Text></View> : null}
          </Tap>
        ))}
      </View>

      <Drawer id="skills" emoji="🎯" title="As 4 habilidades" sub="Ler, ouvir, escrever e falar" color="#E4E8F1">
        <Tile emoji="👂" title="Escuta" sub="Pares de sons e ditado" color="#DCEAEC" onPress={() => go('listening')} />
        <Tile emoji="✍️" title="Escrita" sub="Frases em francês" color="#DDEAE2" onPress={() => go('writing')} />
        <Tile emoji="🗣️" title="Pronúncia" sub="Grave e receba nota" color="#F5E1DA" onPress={() => go('speaking')} />
        <Tile emoji="📝" title="Ditado longo" sub="Frases inteiras" color="#DCEAEC" onPress={() => go('dictation')} />
        <Tile emoji="🎧" title="Mapa de sons" sub="Som por som" color="#F2E0E6" onPress={() => router.push('/sounds')} />
        <Tile emoji="📓" title="Diário" sub="Escreva e seja corrigido" color="#F7EAD0" onPress={() => router.push('/diary')} />
      </Drawer>

      <Drawer id="library" emoji="📚" title="Biblioteca" sub="Histórias, aventuras, notícias e música" color="#EEE2EA">
        <Tile emoji="📖" title="Histórias" sub={`${storiesRead(state)}/${STORY_LIST.length} lidas`} color="#EEE2EA" onPress={() => lib('stories')} />
        <Tile emoji="🎮" title="Aventuras" sub={`${ADVENTURES.length} interativas`} color="#E4E8F1" onPress={() => lib('adventures')} />
        <Tile emoji="📰" title="Notícias fáceis" sub={`${NEWS_LIST.length} textos`} color="#DCEAEC" onPress={() => lib('news')} />
        <Tile emoji="🎵" title="Música" sub={`${SONGS.length} canções`} color="#F2E0E6" onPress={() => lib('music')} />
      </Drawer>

      <Drawer id="words" emoji="🔤" title="Vocabulário e gramática" sub="Palavras, regras e verbos" color="#F7EAD0">
        <Tile emoji="🗂️" title="Trilhas" sub={`${VOCAB_THEMES.length} assuntos`} color="#F7EAD0" onPress={() => router.push('/vocab')} />
        <Tile emoji="📐" title="Gramática" sub={`${GRAMMAR.length} regras de bolso`} color="#E4E8F1" onPress={() => router.push('/grammar')} />
        <Tile emoji="🃏" title="Flashcards" sub={`${words + state.saved.length} cartões`} color="#DDEAE2" onPress={() => router.push('/flashcards')} />
        <Tile emoji="📘" title="Dicionário" sub={`${words} palavras`} color="#E4E8F1" onPress={() => router.push('/dictionary')} />
        <Tile emoji="📖" title="Conjugador" sub={`${VERBS.length} verbos`} color="#EEE2EA" onPress={() => router.push('/verbs')} />
        <Tile emoji="🔁" title="Treino de verbos" sub="Conjugue digitando" color="#DCEAEC" onPress={() => go('verbs')} />
        <Tile emoji="🎭" title="Falsos cognatos" sub="Palavras que enganam" color="#F5E1DA" onPress={() => router.push('/false-friends')} />
      </Drawer>

      <Drawer id="review" emoji="🧠" title="Revisar e desafiar" sub="Memória, velocidade e recordes" color="#F7EAD0">
        <Tile emoji="🎯" title="Caderno de erros" sub="Separado por tipo" color="#F5E1DA" badge={state.mistakes.length || null} onPress={() => router.push('/mistakes')} />
        <Tile emoji="⏱️" title="Contra o relógio" sub={`Recorde: ${state.stats.timedBest}`} color="#F7EAD0" onPress={() => go('timed')} />
        <Tile emoji="🎧" title="Mãos-livres" sub="Revise só ouvindo" color="#EFE9DE" onPress={() => router.push('/handsfree')} />
        <Tile emoji="🔥" title="Desafio diário" sub={state.daily.challengeDone ? 'Feito hoje' : 'XP em dobro'} color="#F5E1DA" onPress={() => go('daily')} />
      </Drawer>

      <Drawer id="exams" emoji="🎓" title="Provas e simulados" sub="Teste de nível e treino no estilo TCF" color="#E4E8F1">
        <Tile emoji="🩻" title="Teste de nível" sub={state.placement?.v === 3 ? `Nível ${state.placement.level || 'A1'} · refazer` : 'Estilo TCF, por blocos'} color="#EEE2EA" onPress={() => router.push('/placement')} />
        {['A1', 'A2', 'B1', 'B2', 'C1'].map((l) => (
          <Tile key={l} emoji="🎓" title={`Simulado ${l}`} sub={state.tcfBest?.[l] != null ? `Melhor: ${state.tcfBest[l]}%` : '15 questões comentadas'} color="#E4E8F1" onPress={() => go('tcf', { key: l })} />
        ))}
      </Drawer>

      <Drawer id="real" emoji="🌍" title="Vida real" sub="Viagem, cultura e conversa" color="#DDEAE2">
        <Tile emoji="✈️" title="Modo viagem" sub="Frases por situação" color="#E4E8F1" onPress={() => router.push('/travel')} />
        <Tile emoji="🥖" title="Cultura" sub="Costumes da França" color="#F7EAD0" onPress={() => router.push('/culture')} />
        <Tile emoji="💬" title="Conversa" sub="Fale com o Canard" color="#F5E1DA" onPress={() => router.push('/(tabs)/falar')} />
        <Tile emoji="🗨️" title="Conversas guiadas" sub="Sem IA, offline" color="#EEE2EA" onPress={() => router.push('/guided')} />
      </Drawer>

      <Drawer id="topics" emoji="🧩" title="Treino por tema" sub={`${BANK_TOPICS.length + LESSON_TOPICS.length} temas · gramática e lições`} color="#E4E8F1">
        <Tile emoji="📚" title="Ver todos os temas" sub={`${BANK_TOPICS.length} temas + ${LESSON_TOPICS.length} por lição`} color="#E4E8F1" onPress={() => router.push('/topics')} />
        {BANK_TOPICS.slice(0, 9).map((b) => (
          <Tile key={b.key} emoji={b.emoji} title={b.title} sub={state.bankBest[b.key] ? `Melhor: ${state.bankBest[b.key]}%` : b.level || b.sub} color={b.color + '33'} onPress={() => go('bank', { key: b.key })} />
        ))}
      </Drawer>
    </ScrollView>
  );
}

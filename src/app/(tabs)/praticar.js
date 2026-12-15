// Praticar: organised in "drawers" (gavetas) that open and close — the app remembers which are open.
import React, { useMemo } from 'react';
import { View, Text, ScrollView, Pressable, LayoutAnimation, Platform, UIManager } from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useStore } from '../../store';
import { useTheme, fonts, radius, tnum } from '../../theme';
import { T, Tap, Button, Tricolore } from '../../components/ui';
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

// Item de gaveta: linha com ícone solto, sem caixa (DESIGN.md)
function Tile({ emoji, title, sub, onPress, badge }) {
  const t = useTheme();
  return (
    <Tap onPress={onPress} scaleTo={0.99} accessibilityLabel={[title, sub, badge ? `${badge} pendentes` : null].filter(Boolean).join(', ')} style={{ flexDirection: 'row', alignItems: 'center', gap: 14, minHeight: 60, paddingVertical: 10, borderTopWidth: 1, borderTopColor: t.border }}>
      <View style={{ width: 24, alignItems: 'center' }}><Glyph emoji={emoji} size={21} color={t.icon} /></View>
      <View style={{ flex: 1, minWidth: 0 }}>
        <Text numberOfLines={2} style={{ fontFamily: fonts.bodyBold, fontSize: 16, lineHeight: 22, color: t.text }}>{title}</Text>
        {sub ? <Text numberOfLines={2} style={[{ fontFamily: fonts.bodySemi, fontSize: 13, lineHeight: 18, color: t.text3 }, tnum]}>{sub}</Text> : null}
      </View>
      {badge ? <Text style={[{ fontFamily: fonts.bodyBold, fontSize: 14, color: t.error }, tnum]}>{badge}</Text> : null}
      <Icon name="chevron" size={18} color={t.text3} />
    </Tap>
  );
}

// Grupo de linhas num cartão: a primeira linha esconde o traço de cima.
function Group({ children, style }) {
  const t = useTheme();
  return (
    <View style={[{ backgroundColor: t.surface, borderRadius: radius.lg, paddingHorizontal: 16, overflow: 'hidden' }, style]}>
      <View style={{ marginTop: -1 }}>{children}</View>
    </View>
  );
}

function Drawer({ id, emoji, title, sub, children }) {
  const { state, actions } = useStore();
  const t = useTheme();
  const open = (state.ui?.drawers || {})[id] ?? ['skills', 'library'].includes(id);
  const toggle = () => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    actions.set((s) => ({ ui: { ...(s.ui || {}), drawers: { ...((s.ui || {}).drawers || {}), [id]: !open } } }));
  };
  // Gaveta = título de seção que abre e fecha. Sem fundo, sem caixa.
  return (
    <View style={{ marginTop: open ? 32 : 8 }}>
      <Pressable onPress={toggle} accessibilityRole="button" accessibilityState={{ expanded: open }} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 56, paddingVertical: 8 }}>
        <View style={{ flex: 1 }}>
          <T v="h3">{title}</T>
          <T v="caption" style={{ marginTop: 2 }}>{sub}</T>
        </View>
        <View style={{ transform: [{ rotate: open ? '90deg' : '0deg' }] }}>
          <Icon name="chevron" size={20} color={t.text3} />
        </View>
      </Pressable>
      {open ? <Group style={{ marginTop: 8 }}>{children}</Group> : null}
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
      <T v="body" color={t.text2} style={{ marginTop: 4 }}>Tudo organizado em gavetas. Abra a que quiser.</T>

      {/* REVISÃO: o único CTA da tela */}
      <Appear>
        <View style={{ marginTop: 24, padding: 20, borderRadius: radius.xl, backgroundColor: t.hero }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 16 }}>
          <View style={{ flex: 1, gap: 4 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}><Tricolore /><Text style={{ fontFamily: fonts.bodyBold, fontSize: 13, color: t.heroText2 }}>Revisão inteligente</Text></View>
            <Text style={[{ fontFamily: fonts.display, fontSize: 28, lineHeight: 34, color: t.heroText, marginTop: 8 }, tnum]}>{due ? `${due} itens para revisar` : 'Tudo em dia'}</Text>
            <Text style={{ fontFamily: fonts.bodySemi, fontSize: 15, lineHeight: 21, color: t.heroText2 }}>{due ? 'O que você está quase esquecendo' : 'Treine os itens mais fracos mesmo assim'}</Text>
          </View>
          <Duck mood="think" size={80} />
        </View>
        <Button title={due ? 'Revisar agora' : 'Treinar os mais fracos'} onPress={() => go('review')} style={{ marginTop: 18 }} />
        </View>
      </Appear>

      {/* ATALHOS: linhas de texto, sem tiles */}
      <Group style={{ marginTop: 16 }}>
        {[
          { e: '⚡', l: '5 minutos', s: 'Treino rápido', on: () => go('quick') },
          { e: '🎯', l: 'Meus erros', s: 'O que você errou recentemente', on: () => router.push('/mistakes'), b: state.mistakes.length },
          { e: '🔥', l: 'Desafio diário', s: state.daily.challengeDone ? 'Feito hoje' : 'XP em dobro', on: () => go('daily') },
        ].map((x) => <Tile key={x.l} emoji={x.e} title={x.l} sub={x.s} badge={x.b || null} onPress={x.on} />)}
      </Group>

      <Drawer id="skills" emoji="🎯" title="As 4 habilidades" sub="Ler, ouvir, escrever e falar">
        <Tile emoji="👂" title="Escuta" sub="Pares de sons e ditado" onPress={() => go('listening')} />
        <Tile emoji="✍️" title="Escrita" sub="Frases em francês" onPress={() => go('writing')} />
        <Tile emoji="🗣️" title="Pronúncia" sub="Grave e receba nota" onPress={() => go('speaking')} />
        <Tile emoji="📝" title="Ditado longo" sub="Frases inteiras" onPress={() => go('dictation')} />
        <Tile emoji="🎧" title="Mapa de sons" sub="Som por som" onPress={() => router.push('/sounds')} />
        <Tile emoji="📓" title="Diário" sub="Escreva e seja corrigido" onPress={() => router.push('/diary')} />
      </Drawer>

      <Drawer id="library" emoji="📚" title="Biblioteca" sub="Histórias, aventuras, notícias e música">
        <Tile emoji="📖" title="Histórias" sub={`${storiesRead(state)}/${STORY_LIST.length} lidas`} onPress={() => lib('stories')} />
        <Tile emoji="🎮" title="Aventuras" sub={`${ADVENTURES.length} interativas`} onPress={() => lib('adventures')} />
        <Tile emoji="📰" title="Notícias fáceis" sub={`${NEWS_LIST.length} textos`} onPress={() => lib('news')} />
        <Tile emoji="🎵" title="Música" sub={`${SONGS.length} canções`} onPress={() => lib('music')} />
      </Drawer>

      <Drawer id="words" emoji="🔤" title="Vocabulário e gramática" sub="Palavras, regras e verbos">
        <Tile emoji="🗂️" title="Trilhas" sub={`${VOCAB_THEMES.length} assuntos`} onPress={() => router.push('/vocab')} />
        <Tile emoji="📐" title="Gramática" sub={`${GRAMMAR.length} regras de bolso`} onPress={() => router.push('/grammar')} />
        <Tile emoji="🃏" title="Flashcards" sub={`${words + state.saved.length} cartões`} onPress={() => router.push('/flashcards')} />
        <Tile emoji="📘" title="Dicionário" sub={`${words} palavras`} onPress={() => router.push('/dictionary')} />
        <Tile emoji="📖" title="Conjugador" sub={`${VERBS.length} verbos`} onPress={() => router.push('/verbs')} />
        <Tile emoji="🔁" title="Treino de verbos" sub="Conjugue digitando" onPress={() => go('verbs')} />
        <Tile emoji="🎭" title="Falsos cognatos" sub="Palavras que enganam" onPress={() => router.push('/false-friends')} />
      </Drawer>

      <Drawer id="review" emoji="🧠" title="Revisar e desafiar" sub="Memória, velocidade e recordes">
        <Tile emoji="🎯" title="Caderno de erros" sub="Separado por tipo" badge={state.mistakes.length || null} onPress={() => router.push('/mistakes')} />
        <Tile emoji="⏱️" title="Contra o relógio" sub={`Recorde: ${state.stats.timedBest}`} onPress={() => go('timed')} />
        <Tile emoji="🎧" title="Mãos-livres" sub="Revise só ouvindo" onPress={() => router.push('/handsfree')} />
        <Tile emoji="🔥" title="Desafio diário" sub={state.daily.challengeDone ? 'Feito hoje' : 'XP em dobro'} onPress={() => go('daily')} />
      </Drawer>

      <Drawer id="exams" emoji="🎓" title="Provas e simulados" sub="Teste de nível e treino no estilo TCF">
        <Tile emoji="🩻" title="Teste de nível" sub={state.placement?.v === 3 ? `Nível ${state.placement.level || 'A1'} · refazer` : 'Estilo TCF, por blocos'} onPress={() => router.push('/placement')} />
        {['A1', 'A2', 'B1', 'B2', 'C1'].map((l) => (
          <Tile key={l} emoji="🎓" title={`Simulado ${l}`} sub={state.tcfBest?.[l] != null ? `Melhor: ${state.tcfBest[l]}%` : '15 questões comentadas'} onPress={() => go('tcf', { key: l })} />
        ))}
      </Drawer>

      <Drawer id="real" emoji="🌍" title="Vida real" sub="Viagem, cultura e conversa">
        <Tile emoji="✈️" title="Modo viagem" sub="Frases por situação" onPress={() => router.push('/travel')} />
        <Tile emoji="🥖" title="Cultura" sub="Costumes da França" onPress={() => router.push('/culture')} />
        <Tile emoji="💬" title="Conversa" sub="Fale com o Canard" onPress={() => router.push('/(tabs)/falar')} />
        <Tile emoji="🗨️" title="Conversas guiadas" sub="Sem IA, offline" onPress={() => router.push('/guided')} />
      </Drawer>

      <Drawer id="topics" emoji="🧩" title="Treino por tema" sub={`${BANK_TOPICS.length + LESSON_TOPICS.length} temas · gramática e lições`}>
        <Tile emoji="📚" title="Ver todos os temas" sub={`${BANK_TOPICS.length} temas + ${LESSON_TOPICS.length} por lição`} onPress={() => router.push('/topics')} />
        {BANK_TOPICS.slice(0, 9).map((b) => (
          <Tile key={b.key} emoji={b.emoji} title={b.title} sub={state.bankBest[b.key] ? `Melhor: ${state.bankBest[b.key]}%` : b.level || b.sub} onPress={() => go('bank', { key: b.key })} />
        ))}
      </Drawer>
    </ScrollView>
  );
}

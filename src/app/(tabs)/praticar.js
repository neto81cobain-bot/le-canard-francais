// Praticar: organised in "drawers" (gavetas) that open and close — the app remembers which are open.
import React, { useMemo, useRef, useEffect } from 'react';
import { View, Text, ScrollView, Pressable, LayoutAnimation, Platform, UIManager, Animated } from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useStore } from '../../store';
import { useTheme, fonts, radius, tnum, elevation, motion, type, space } from '../../theme';
import { T, TabTitle } from '../../components/ui';
import { QuickPracticeTile, IllustrationListRow, TactileActionButton, TileGrid, useLargeText } from '../../components/kit';
import { SceneIllustration, MotifIcon } from '../../components/art/illustration';
import Icon from '../../components/Icon';
import { Appear } from '../../components/extras';
import { a11y } from '../../services/a11y';
import { DailyPlanCard, UnitDrillsRow } from '../../components/Home';
import { PhraseCard } from '../../components/Phrase';
import { Shelf, ItemCard } from '../../components/art/Cover';
import { readNext } from '../../components/art/collections';
import { dueItems } from '../../store/logic';
import { BANK_TOPICS, LESSON_TOPICS } from '../../content';
import { VERBS } from '../../content/verbs';
import { NEWS_LIST } from '../../content/stories';
import { SONGS } from '../../content/music';
import { ADVENTURES } from '../../content/adventures';
import { VOCAB_THEMES } from '../../content/vocab';
import { GRAMMAR } from '../../content/grammar';
import { pl } from '../../services/plural';

if (Platform.OS === 'android' && UIManager.setLayoutAnimationEnabledExperimental) UIManager.setLayoutAnimationEnabledExperimental(true);

// Linha de lista (56 px): nome, uma linha curta e a seta. Sem ícone: ele só repetia o nome ao lado (Occam). Antes era um cartão de grade
// de ~120 px; uma lista agrupada mostra o dobro de opções por tela e lê de cima a baixo, como Ajustes do iOS.
function Tile({ emoji, title, sub, onPress, badge, done }) {
  const t = useTheme();
  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={[title, sub, done ? 'feito hoje' : null, badge ? `${badge} pendentes` : null].filter(Boolean).join(', ')} style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', gap: 14, minHeight: 56, paddingVertical: 8, borderTopWidth: 1, borderTopColor: t.hairline || t.border, opacity: pressed ? 0.6 : 1 })}>
      <View style={{ flex: 1 }}>
        <Text numberOfLines={2} style={{ fontFamily: fonts.bodyBold, fontSize: 16, lineHeight: 21, color: t.text }}>{title}</Text>
        {sub ? <Text numberOfLines={2} style={[{ fontFamily: fonts.body, fontSize: 13, lineHeight: 18, color: t.text3 }, tnum]}>{sub}</Text> : null}
      </View>
      {done ? <Icon name="check" size={18} color={t.successText} stroke={3} /> : badge ? (
        <View style={{ minWidth: 22, height: 22, paddingHorizontal: 6, borderRadius: 11, backgroundColor: t.btn.error.bg, alignItems: 'center', justifyContent: 'center' }}>
          <Text style={[{ fontFamily: fonts.bodyBold, fontSize: 12, color: t.btn.error.fg }, tnum]}>{badge > 99 ? '99+' : badge}</Text>
        </View>
      ) : <Icon name="chevron" size={16} color={t.text3} />}
    </Pressable>
  );
}

// Grupo de linhas num cartão: a primeira linha esconde o traço de cima.
function Group({ children, style }) {
  const t = useTheme();
  return (
    <View style={[{ ...elevation(t, 1), backgroundColor: t.surface, borderRadius: radius.lg, paddingHorizontal: 16, overflow: 'hidden' }, style]}>
      <View style={{ marginTop: -1 }}>{children}</View>
    </View>
  );
}

// A seta gira junto com a gaveta (antes pulava de 0 para 90 graus sem transição).
function Chevron({ open }) {
  const t = useTheme();
  const r = useRef(new Animated.Value(open ? 1 : 0)).current;
  useEffect(() => {
    if (a11y.reduceMotion) { r.setValue(open ? 1 : 0); return; }
    Animated.timing(r, { toValue: open ? 1 : 0, duration: motion.base, easing: motion.standard, useNativeDriver: true }).start();
  }, [open]);
  return (
    <Animated.View style={{ width: 32, height: 32, borderRadius: 16, backgroundColor: t.surface2, alignItems: 'center', justifyContent: 'center', transform: [{ rotate: r.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '90deg'] }) }] }}>
      <Icon name="chevron" size={18} color={t.text2} />
    </Animated.View>
  );
}

function Drawer({ id, emoji, title, sub, children }) {
  const { state, actions } = useStore();
  const open = (state.ui?.drawers || {})[id] ?? ['skills', 'library'].includes(id);
  const toggle = () => {
    if (!a11y.reduceMotion) LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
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
        <Chevron open={open} />
      </Pressable>
      {open ? <Group style={{ marginTop: 8 }}>{children}</Group> : null}
    </View>
  );
}

export default function Practice() {
  const { state } = useStore();
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const large = useLargeText();
  const due = useMemo(() => dueItems(state.srs, Date.now(), 999).length, [state.srs]);
  const words = Object.keys(state.words).length;
  const go = (mode, params = {}) => router.push({ pathname: '/practice/[mode]', params: { mode, ...params } });
  const lib = (tab) => router.push({ pathname: '/library', params: { tab } });

  return (
    <ScrollView style={{ flex: 1, backgroundColor: t.bg }} contentContainerStyle={{ padding: 20, paddingTop: insets.top + 16, paddingBottom: 50 }}>
      <TabTitle title="Praticar" fr="S'entraîner" />

      {/* DESTAQUE (Le Canard 3.0): o ponto de partida do dia — revisão vencida, senão os erros, senão 5 minutos.
          Cena no traço do pato + uma frase + o único botão laranja da tela. */}
      {(() => {
        const errs = state.mistakes.length;
        const f = due
          ? { label: 'Revisão do dia', n: due, unit: due === 1 ? 'item para revisar' : 'itens para revisar', cta: 'Revisar agora', go: () => go('review') }
          : errs
          ? { label: 'Meus erros', n: errs, unit: errs === 1 ? 'erro para refazer' : 'erros para refazer', cta: 'Refazer meus erros', go: () => router.push('/mistakes') }
          : { label: 'Revisão em dia', n: null, unit: 'Que tal 5 minutos para manter o ritmo?', cta: 'Treinar 5 minutos', go: () => go('quick') };
        return (
          <Appear>
            <View style={{ marginTop: 16, borderRadius: radius.xl, backgroundColor: t.surface, borderWidth: 1, borderColor: t.hairline, padding: space(5), gap: space(4) }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: space(4) }}>
                <View style={{ flex: 1, minWidth: 0 }}>
                  <Text style={[type.eyebrow, { color: t.text3 }]}>{f.label}</Text>
                  <Text style={[type.sectionTitle, tnum, { color: t.text, marginTop: 2 }]}>{f.n != null ? `${f.n} ${f.unit}` : f.unit}</Text>
                </View>
                {!large ? <SceneIllustration name="praticar" width={88} height={88} decorative /> : null}
              </View>
              <TactileActionButton title={f.cta} onPress={f.go} />
            </View>
          </Appear>
        );
      })()}

      {/* GRADE 2×2: os quatro treinos mais usados, com desenho (Pareto). */}
      <TileGrid style={{ marginTop: 16 }}>
          <QuickPracticeTile art={<MotifIcon name="bolt" size={56} />} title="5 minutos" subtitle="Treino rápido" onPress={() => go('quick')} />
          <QuickPracticeTile art={<MotifIcon name="target" size={56} />} title="Meus erros" subtitle={state.mistakes.length ? 'Refaça o que errou' : 'Nenhum erro guardado'} badge={state.mistakes.length || null} onPress={() => router.push('/mistakes')} />
          <QuickPracticeTile art={<MotifIcon name="headphones" size={56} />} title="Escuta" subtitle="Pares de sons e ditado" onPress={() => go('listening')} />
          <QuickPracticeTile art={<MotifIcon name="mic" size={56} />} title="Pronúncia" subtitle="Grave e receba nota" onPress={() => go('speaking')} />
      </TileGrid>

      {/* CARNET DE MOTS: o caderno do que você já aprendeu e do que errou. Vazio = explica e manda para a lição. */}
      <Text accessibilityRole="header" style={[type.sectionTitle, { color: t.text, marginTop: 32 }]}>Carnet de mots</Text>
      {words || state.saved.length ? (
        <View style={{ marginTop: space(2) }}>
          <IllustrationListRow art={<MotifIcon name="book" size={48} />} title="Minhas palavras" subtitle={`${words + state.saved.length} no caderno${due ? ` · ${due} para revisar hoje` : ' · revisão em dia'}`} onPress={() => router.push('/flashcards')} />
          <IllustrationListRow art={<MotifIcon name="target" size={48} />} title="Caderno de erros" subtitle={state.mistakes.length ? `${state.mistakes.length} para refazer` : 'Vazio por enquanto: ótimo sinal'} onPress={() => router.push('/mistakes')} />
          <IllustrationListRow art={<MotifIcon name="phone" size={48} />} title="Dicionário" subtitle={`${pl(words, 'palavra', 'palavras')} com áudio`} onPress={() => router.push('/dictionary')} />
        </View>
      ) : (
        <View style={{ marginTop: space(3), alignItems: 'center', gap: space(2), padding: space(5), borderRadius: radius.lg, backgroundColor: t.surface, borderWidth: 1, borderColor: t.hairline }}>
          <SceneIllustration name="vazio" width={120} height={120} decorative />
          <Text style={[type.cardTitle, { color: t.text, textAlign: 'center' }]}>Seu caderno ainda está vazio</Text>
          <Text style={[type.small, { color: t.text2, textAlign: 'center', maxWidth: 300 }]}>As palavras de cada lição entram aqui sozinhas, prontas para revisar.</Text>
          <Pressable onPress={() => router.push('/(tabs)')} accessibilityRole="button" style={{ minHeight: 48, justifyContent: 'center' }}>
            <Text style={[type.label, { color: t.link }]}>Fazer a próxima lição</Text>
          </Pressable>
        </View>
      )}

      {/* Itinerário do dia: veio da aba Aprender. Aqui é sugestão para quem quer mais, não cobrança na tela de estudar. */}
      <DailyPlanCard style={{ marginTop: 32 }} />

      {/* Desafios: os dois treinos com regra própria (XP em dobro, contra o tempo). */}
      <Group style={{ marginTop: 16 }}>
        <Tile emoji="🔥" title="Desafio diário" sub={state.daily.challengeDone ? 'Feito hoje · volta amanhã' : '15 questões difíceis · ~5 min · XP em dobro'} done={!!state.daily.challengeDone} onPress={() => go('daily')} />
        <Tile emoji="⏱️" title="Contra o relógio" sub={`90 segundos · 2 XP por acerto${state.stats.timedBest ? ` · recorde ${state.stats.timedBest}` : ''}`} onPress={() => go('timed')} />
      </Group>

      {/* Treinos da unidade atual: uma linha que abre a página da unidade (lá estão as 6 famílias de treino). */}
      <UnitDrillsRow style={{ marginTop: 24 }} />

      <T v="h3" style={{ marginTop: 28 }}>Escrever e ouvir mais</T>
      <T v="caption" style={{ marginTop: 2, marginBottom: 8 }}>Escrita, ditado, sons e diário</T>
      <Group>
        <Tile emoji="✍️" title="Escrita" sub="Frases em francês" onPress={() => go('writing')} />
        <Tile emoji="📝" title="Ditado longo" sub="Frases inteiras" onPress={() => go('dictation')} />
        <Tile emoji="🎧" title="Mapa de sons" sub="Som por som" onPress={() => router.push('/sounds')} />
        <Tile emoji="📓" title="Diário" sub="Escreva e seja corrigido" onPress={() => router.push('/diary')} />
      </Group>

      {/* Biblioteca: prateleira de leitura com os desenhos (as próximas histórias para o seu nível).
          "Ver tudo" abre a Biblioteca inteira, já organizada em prateleiras por tema. */}
      <Shelf title="Para ler agora" onSeeAll={() => lib('stories')} style={{ marginTop: 28 }}>
        {readNext(state).map((it) => <ItemCard key={it.id} it={it} />)}
      </Shelf>
      <Group style={{ marginTop: 16 }}>
        <Tile emoji="🎮" title="Aventuras" sub={`${ADVENTURES.length} interativas`} onPress={() => lib('adventures')} />
        <Tile emoji="📰" title="Notícias fáceis" sub={`${NEWS_LIST.length} textos`} onPress={() => lib('news')} />
        <Tile emoji="🎵" title="Música" sub={`${SONGS.length} canções`} onPress={() => lib('music')} />
      </Group>

      <Drawer id="words" emoji="🔤" title="Vocabulário e gramática" sub="Palavras, regras e verbos">
        <Tile emoji="🗂️" title="Trilhas" sub={`${VOCAB_THEMES.length} assuntos`} onPress={() => router.push('/vocab')} />
        <Tile emoji="📐" title="Gramática" sub={`${GRAMMAR.length} regras de bolso`} onPress={() => router.push('/grammar')} />
        <Tile emoji="🃏" title="Flashcards" sub={`${words + state.saved.length} cartões`} onPress={() => router.push('/flashcards')} />
        <Tile emoji="📘" title="Dicionário" sub={`${pl(words, 'palavra', 'palavras')}`} onPress={() => router.push('/dictionary')} />
        <Tile emoji="📖" title="Conjugador" sub={`${pl(VERBS.length, 'verbo', 'verbos')}`} onPress={() => router.push('/verbs')} />
        <Tile emoji="🔁" title="Treino de verbos" sub="Conjugue digitando" onPress={() => go('verbs')} />
        <Tile emoji="🎭" title="Falsos cognatos" sub="Palavras que enganam" onPress={() => router.push('/false-friends')} />
      </Drawer>

      <Drawer id="review" emoji="🧠" title="Revisar" sub="Revisão espaçada e revisão só ouvindo">
        <Tile emoji="🧠" title="Revisão espaçada" sub={due ? `${due} para hoje` : 'Em dia'} badge={due || null} onPress={() => go('review')} />
        <Tile emoji="🎧" title="Mãos-livres" sub="Revise só ouvindo" onPress={() => router.push('/handsfree')} />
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
      <PhraseCard style={{ marginTop: 32 }} />
    </ScrollView>
  );
}

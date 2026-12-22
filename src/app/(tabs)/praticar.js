// Praticar: organised in "drawers" (gavetas) that open and close — the app remembers which are open.
import React, { useMemo, useRef, useEffect } from 'react';
import { View, Text, ScrollView, Pressable, LayoutAnimation, Platform, UIManager, Animated } from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useStore } from '../../store';
import { useTheme, fonts, radius, tnum, elevation, motion, type, space, fs } from '../../theme';
import { T, TabTitle } from '../../components/ui';
import { QuickPracticeTile, IllustrationListRow, TactileActionButton, TileGrid, useLargeText } from '../../components/kit';
import { SceneIllustration, MotifIcon, DuckIllustration } from '../../components/art/illustration';
import Icon from '../../components/Icon';
import Awning from '../../components/Awning';
import { Appear } from '../../components/extras';
import { a11y } from '../../services/a11y';
import { DailyPlanCard, UnitDrillsRow } from '../../components/Home';
import { dueItems } from '../../store/logic';
import { BANK_TOPICS, LESSON_TOPICS } from '../../content';
import { VERBS } from '../../content/verbs';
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
        <Text numberOfLines={2} style={{ fontFamily: fonts.bodyBold, fontSize: fs.md, lineHeight: 21, color: t.text }}>{title}</Text>
        {sub ? <Text numberOfLines={2} style={[{ fontFamily: fonts.body, fontSize: fs.meta, lineHeight: 18, color: t.text3 }, tnum]}>{sub}</Text> : null}
      </View>
      {done ? <Icon name="check" size={18} color={t.successText} stroke={3} /> : badge ? (
        <View style={{ minWidth: 22, height: 22, paddingHorizontal: 6, borderRadius: 11, backgroundColor: t.btn.error.bg, alignItems: 'center', justifyContent: 'center' }}>
          <Text style={[{ fontFamily: fonts.bodyBold, fontSize: fs.xs, color: t.btn.error.fg }, tnum]}>{badge > 99 ? '99+' : badge}</Text>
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

// Título de seção do hub (Revisar · Treinar · Explorar).
function SectionTitle({ title, first }) {
  const t = useTheme();
  return <Text accessibilityRole="header" style={[type.sectionTitle, { color: t.text, marginTop: first ? 16 : 32 }]}>{title}</Text>;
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

  return (
    <ScrollView style={{ flex: 1, backgroundColor: t.bg }} contentContainerStyle={{ padding: 20, paddingTop: insets.top + 16, paddingBottom: 50 }}>
      <TabTitle title="Praticar" fr="S'entraîner" />

      {/* 5.6: três seções com título — Revisar, Treinar, Explorar. Pronúncia mora só no Falar;
          leitura mora na aba Ler. Ícones da família do app, sem emoji. */}

      {/* ── REVISAR ── */}
      <SectionTitle title="Revisar" first />
      {due ? (
        // Card de revisão com número e tempo; sem revisão pendente ele some (não mostra zero).
        <Appear>
          // Revisão pendente: número do dia em Fraunces 44 âmbar e faixa rouge de 5dp à esquerda, sob o toldo.
          <View style={{ marginTop: 8, borderRadius: radius.xl, backgroundColor: t.surface, borderWidth: 1, borderColor: t.hairline, borderLeftWidth: 5, borderLeftColor: t.accent, padding: space(5), paddingTop: 0, gap: space(4), overflow: 'hidden' }}>
            <Awning style={{ marginLeft: -space(5), marginRight: -space(5), marginBottom: -space(1) }} />
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: space(4) }}>
              <View style={{ flex: 1, minWidth: 0 }}>
                <Text style={[type.eyebrow, { color: t.text3 }]}>Revisão do dia</Text>
                <Text style={[{ fontFamily: fonts.display, fontSize: fs.huge, lineHeight: 52, color: t.xpText, marginTop: 2 }, tnum]}>{due}</Text>
                <Text style={[type.small, tnum, { color: t.text2 }]}>{due === 1 ? 'item' : 'itens'} · ~{Math.max(1, Math.round(due / 3))} min</Text>
              </View>
              {!large ? <SceneIllustration name="praticar" width={96} height={96} decorative /> : null}
            </View>
            <TactileActionButton title="Revisar agora" onPress={() => go('review')} />
          </View>
        </Appear>
      ) : null}
      {words || state.saved.length || state.mistakes.length ? (
        <View style={{ marginTop: space(2) }}>
          <IllustrationListRow art={<MotifIcon name="target" size={48} />} title="Meus erros" subtitle={state.mistakes.length ? `${pl(state.mistakes.length, 'erro', 'erros')} para refazer` : 'Vazio por enquanto: ótimo sinal'} badge={state.mistakes.length || null} onPress={() => router.push('/mistakes')} />
          {/* Carnet de mots com capa de caderno: lombada rouge de 10dp e o título em itálico francês. */}
          <Pressable onPress={() => router.push('/dictionary')} accessibilityRole="button" accessibilityLabel={`Carnet de mots, minhas palavras: ${pl(words, 'palavra', 'palavras')}`}
            style={({ pressed }) => ({ marginVertical: space(2), flexDirection: 'row', minHeight: 88, borderRadius: radius.md, backgroundColor: pressed ? t.surface2 : t.surface, borderWidth: 1, borderColor: t.hairline, overflow: 'hidden' })}>
            <View style={{ width: 10, backgroundColor: t.accent }} />
            <View style={{ flex: 1, justifyContent: 'center', paddingHorizontal: space(4), paddingVertical: space(3), gap: 2 }}>
              <Text accessibilityLanguage="fr-FR" style={{ fontFamily: fonts.displayItalic, fontSize: fs.lg, lineHeight: 26, color: t.text }}>Carnet de mots</Text>
              <Text style={[type.small, tnum, { color: t.text2 }]}>{`Minhas palavras · ${pl(words, 'palavra', 'palavras')}${due ? ` · ${due} para revisar hoje` : ' · revisão em dia'}`}</Text>
            </View>
            <View style={{ justifyContent: 'center', paddingRight: space(4) }}><Icon name="chevron" size={18} color={t.text3} /></View>
          </Pressable>
          <IllustrationListRow art={<MotifIcon name="frame" size={48} />} title="Cartões" subtitle={`${pl(words + state.saved.length, 'cartão', 'cartões')} para virar e lembrar`} onPress={() => router.push('/flashcards')} />
        </View>
      ) : (
        // Vazio convida: o pato dormindo na cadeira fora de cartão (112–144dp), título serifado, um porquê e o botão rouge.
        <View style={{ marginTop: space(2), alignItems: 'center', gap: space(3) }}>
          <Awning style={{ marginBottom: space(1) }} />
          <DuckIllustration mood="sleepingChair" size={128} accessibilityLabel="O Canard cochilando na cadeira do café" />
          <Text accessibilityRole="header" style={{ fontFamily: fonts.display, fontSize: fs.xl, lineHeight: 30, color: t.text, textAlign: 'center' }}>A mesa está livre</Text>
          <Text style={[type.body, { color: t.text2, textAlign: 'center', maxWidth: 300 }]}>Suas palavras entram aqui depois da lição.</Text>
          <TactileActionButton title="Fazer a próxima lição" onPress={() => router.push('/(tabs)')} style={{ alignSelf: 'stretch' }} />
        </View>
      )}

      {/* ── TREINAR ── grade 2×2 só nos quatro treinos principais (Pareto). */}
      <SectionTitle title="Treinar" />
      <TileGrid style={{ marginTop: 8 }}>
        <QuickPracticeTile icon="bolt" title="5 minutos" subtitle="Um pouco de tudo" onPress={() => go('quick')} />
        <QuickPracticeTile icon="headphones" title="Escuta" subtitle="Ouvir e entender" onPress={() => go('listening')} />
        <QuickPracticeTile icon="edit" title="Escrita" subtitle="Frases em francês" onPress={() => go('writing')} />
        <QuickPracticeTile icon="keyboard" title="Ditado" subtitle="Frases inteiras" onPress={() => go('dictation')} />
      </TileGrid>

      {/* A meta do dia detalhada: os itens que somam o XP da home. */}
      <DailyPlanCard style={{ marginTop: 24 }} />

      <Group style={{ marginTop: 16 }}>
        <Tile title="Contra o relógio" sub={`90 segundos · 2 XP por acerto${state.stats.timedBest ? ` · recorde ${state.stats.timedBest}` : ''}`} onPress={() => go('timed')} />
        <Tile title="Maratona" sub={`Até ${pl(60, 'questão', 'questões')} seguidas · ~10 min · 2 XP por acerto${state.stats.marathonBest ? ` · recorde ${state.stats.marathonBest}` : ''}`} onPress={() => go('marathon')} />
      </Group>
      <UnitDrillsRow style={{ marginTop: 16 }} />

      {/* Atalho cruzado rotulado (7.2): pronúncia e sons moram no Falar; aqui só o caminho. */}
      <Pressable onPress={() => router.push('/(tabs)/falar')} accessibilityRole="button" style={{ marginTop: 12, minHeight: 48, flexDirection: 'row', alignItems: 'center', gap: 8 }}>
        <Icon name="mic" size={18} color={t.link} />
        <Text style={[type.label, { color: t.link, flex: 1 }]}>Pronúncia e sons do francês ficam no Falar</Text>
        <Icon name="chevron" size={16} color={t.link} />
      </Pressable>

      {/* ── EXPLORAR ── */}
      <SectionTitle title="Explorar" />
      <Group style={{ marginTop: 8 }}>
        <Tile title="Diário" sub="Escreva e seja corrigido" onPress={() => router.push('/diary')} />
        <Tile title="Ler" sub="Histórias, aventuras, notícias e música" onPress={() => router.push('/(tabs)/ler')} />
      </Group>

      <Drawer id="words" emoji="🔤" title="Vocabulário e gramática" sub="Palavras, regras e verbos">
        <Tile emoji="🗂️" title="Trilhas" sub={`${VOCAB_THEMES.length} assuntos`} onPress={() => router.push('/vocab')} />
        <Tile emoji="📐" title="Gramática" sub={`${GRAMMAR.length} regras de bolso`} onPress={() => router.push('/grammar')} />
        <Tile emoji="📖" title="Conjugador" sub={`${pl(VERBS.length, 'verbo', 'verbos')}`} onPress={() => router.push('/verbs')} />
        <Tile emoji="🔁" title="Treino de verbos" sub="Conjugue digitando" onPress={() => go('verbs')} />
        <Tile emoji="🎭" title="Falsos cognatos" sub="Palavras que enganam" onPress={() => router.push('/false-friends')} />
      </Drawer>

      <Drawer id="review" emoji="🧠" title="Revisar ouvindo" sub="Revisão só com áudio, sem olhar a tela">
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

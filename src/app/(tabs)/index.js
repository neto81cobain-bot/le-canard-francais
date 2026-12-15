import React, { useMemo, useRef, useState, useEffect } from 'react';
import { View, ScrollView, Text, Pressable, Animated, Easing } from 'react-native';
import { Alert } from '../../services/dialog';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useStore } from '../../store';
import { useTheme, fonts, radius, tnum, elevation, motion, METRO, onLine, PLAQUE } from '../../theme';
import { T, Card, Chip, Ring, Button, Tap, Sheet, ProgressBar, Tricolore, Hero, Eyebrow, IconTile } from '../../components/ui';
import Icon from '../../components/Icon';
import Duck, { DuckAvatar, autoMood } from '../../components/Duck';
import { Plaque } from '../../components/Paris';
import { AudioButton, Appear } from '../../components/extras';
import { WeeklyChallengeCard, WeeklySummaryCard, WeeklyChestCard, WeeklyPlanCard } from '../../components/Weekly';
import { ShareSheet } from '../../components/ShareCard';
import { HomeTabs, Shortcuts, DailyPlanCard, MilestoneCard, NightCard, SundayCard, ExploreTab } from '../../components/Home';
import { avatarOf } from '../../services/photo';
import { UNITS, lessonState, unitProgress, nextLesson, LEVEL_INFO } from '../../content';
import { DAILY_PHRASES, CULTURE } from '../../content/extras';
import { STORY_LIST } from '../../content/stories';
import { goalXP, missionProgress, dueItems } from '../../store/logic';
import { dayKey } from '../../store/dates';
import { fx } from '../../services/feedback';
import { a11y } from '../../services/a11y';

const WEEKDAYS = ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado'];
const MONTHS = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
function todayLabel() {
  const d = new Date();
  return `${WEEKDAYS[d.getDay()]}, ${d.getDate()} de ${MONTHS[d.getMonth()]}`;
}

// Progresso da unidade em degraus (uma lição = um degrau): mostra quanto falta (gradiente de meta) e onde você está.
function Steps({ done, total, style }) {
  const t = useTheme();
  return (
    <View accessibilityRole="progressbar" accessibilityLabel={`${done} de ${total} lições`} accessibilityValue={{ min: 0, max: total, now: done }} style={[{ flexDirection: 'row', gap: 4 }, style]}>
      {Array.from({ length: total }, (_, i) => (
        <View key={i} style={{ flex: 1, height: 6, borderRadius: 3, backgroundColor: i < done ? t.heroText : i === done ? t.accent : t.heroTrack }} />
      ))}
    </View>
  );
}

function dayIndex() {
  const d = new Date();
  return Math.floor((d - new Date(d.getFullYear(), 0, 0)) / 86400000);
}

// ─── TRAIL NODE ───────────────────────────────────────────
function Node({ lesson, status, color, offset, onPress, needsReview, stars, index }) {
  const t = useTheme();
  const pulse = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (status !== 'current' || a11y.reduceMotion) return;
    // Três respirações e para: chama o olho para a próxima lição sem ficar piscando para sempre.
    const l = Animated.loop(Animated.sequence([
      Animated.timing(pulse, { toValue: 1, duration: 1000, easing: motion.standard, useNativeDriver: true }),
      Animated.timing(pulse, { toValue: 0, duration: 1000, easing: motion.standard, useNativeDriver: true }),
    ]), { iterations: 3 });
    l.start();
    return () => l.stop();
  }, [status]);
  const done = status === 'done';
  const locked = status === 'locked';
  const current = status === 'current';
  // Nó plano: atual = cor de ação, feito = tinta, bloqueado = só contorno.
  // Como no Speak: feito = azul cheio, atual = azul maior com anel pulsando, bloqueado = superfície apagada.
  const size = current ? 84 : 72;
  const bg = current ? t.accent : done ? t.hero : t.surface2;
  const fg = t.heroText;
  return (
    <View style={{ alignItems: 'center', transform: [{ translateX: offset }], marginVertical: 0 }}>
      {current ? (
        <Animated.View style={{ position: 'absolute', top: -8, width: size + 16, height: size + 16, borderRadius: (size + 16) / 2, borderWidth: 3, borderColor: t.accent, opacity: pulse.interpolate({ inputRange: [0, 1], outputRange: [0.35, 0.8] }), transform: [{ scale: pulse.interpolate({ inputRange: [0, 1], outputRange: [1, 1.06] }) }] }} />
      ) : null}
      {current ? (
        <View pointerEvents="none" style={{ position: 'absolute', top: -6, [offset > 0 ? 'right' : 'left']: '50%', [offset > 0 ? 'marginRight' : 'marginLeft']: size / 2 + 18, alignItems: 'center' }}>
          <View style={{ paddingHorizontal: 10, paddingVertical: 4, borderRadius: radius.md, borderBottomRightRadius: radius.xs, backgroundColor: t.hero, marginBottom: 2, ...elevation(t, 1), borderWidth: 0 }}>
            <Text style={{ fontFamily: fonts.displayItalic, fontSize: 14, color: t.heroText }}>À toi !</Text>
          </View>
          <Duck size={56} />
        </View>
      ) : null}
      <Pressable
        onPress={onPress}
        accessibilityRole="button"
        accessibilityLabel={[lesson.title, done ? `concluída${stars ? `, ${stars} de 3 estrelas` : ''}` : locked ? 'bloqueada' : 'próxima lição', needsReview ? 'precisa revisar' : null].filter(Boolean).join(', ')}
      >
        {({ pressed }) => (
          <View style={{ width: size, height: size, borderRadius: size / 2, backgroundColor: bg, borderWidth: locked ? 2 : 0, borderColor: t.borderStrong, alignItems: 'center', justifyContent: 'center', transform: [{ scale: pressed ? 0.96 : 1 }], ...(locked || t.mode === 'dark' ? null : { boxShadow: `0px 6px 14px -6px rgba(${t.shadowRgb}, ${current ? 0.45 : 0.3})` }) }}>
            {locked ? <Icon name="lock" size={22} color={t.text2} stroke={2.2} /> : done ? (lesson.story ? <Icon name="book" size={24} color={fg} stroke={2.2} /> : <Text style={[{ fontFamily: fonts.display, fontSize: 28, lineHeight: 34, color: fg }, tnum]}>{index}</Text>) : lesson.story ? <Icon name="book" size={24} color={t.onAccent} stroke={2.2} /> : <Text style={[{ fontFamily: fonts.display, fontSize: 32, lineHeight: 38, color: t.onAccent }, tnum]}>{index}</Text>}
            {done ? (
              <View style={{ position: 'absolute', right: -2, bottom: -2, width: 24, height: 24, borderRadius: 12, backgroundColor: t.btn.success.bg, borderWidth: 3, borderColor: t.bg, alignItems: 'center', justifyContent: 'center' }}>
                <Icon name="check" size={12} color={t.btn.success.fg} stroke={2.8} />
              </View>
            ) : null}
          </View>
        )}
      </Pressable>
      <Text numberOfLines={2} style={{ marginTop: 8, maxWidth: 170, textAlign: 'center', fontFamily: current ? fonts.displaySemi : fonts.bodyBold, fontSize: current ? 18 : 14, lineHeight: current ? 24 : 20, color: current ? t.text : t.text2 }}>{lesson.title}</Text>
      {needsReview ? <T v="caption" center color={t.error} style={{ marginTop: 2 }}>Revisar</T> : done && stars ? <Text importantForAccessibility="no" accessibilityElementsHidden style={[{ fontFamily: fonts.bodyBold, fontSize: 12, color: t.goldText, marginTop: 2, letterSpacing: 1 }]}>{'★'.repeat(stars)}{'☆'.repeat(3 - stars)}</Text> : null}
    </View>
  );
}

// Pontinhos entre as lições: desenham o caminho de uma bolinha à outra. Onde você já passou, na cor do progresso (ink, ≥ 5:1);
// o laranja sobre o papel dava 1.9:1 e quase não se distinguia do cinza.
function PathDots({ from, to, reached }) {
  const t = useTheme();
  return (
    <View style={{ height: 22, justifyContent: 'space-evenly' }}>
      {[0.25, 0.5, 0.75].map((k) => (
        <View key={k} style={{ alignSelf: 'center', width: 6, height: 6, borderRadius: 3, backgroundColor: reached ? t.ink : t.borderStrong, transform: [{ translateX: from + (to - from) * k }] }} />
      ))}
    </View>
  );
}

function ChestNode({ open, available, offset, onPress }) {
  const t = useTheme();
  return (
    <View style={{ alignItems: 'center', transform: [{ translateX: offset }], marginVertical: 0 }}>
      <Tap onPress={onPress} disabled={open} accessibilityLabel={open ? 'Baú já aberto' : available ? 'Abrir baú' : 'Baú bloqueado'} style={{ width: 48, height: 48, alignItems: 'center', justifyContent: 'center' }}>
        <Icon name="gift" size={28} color={available && !open ? t.xp : t.text3} stroke={2} />
      </Tap>
    </View>
  );
}

// ─── MÉTRO ────────────────────────────────────────────────
// Cada lição é uma estação na linha da unidade. A linha corre na vertical à esquerda (como no mapa
// pendurado dentro do vagão) e o nome da estação fica ao lado, em letreiro. A linha inteira é tocável
// (alvo grande, Fitts), não só a bolinha.
function Station({ name, sub, status, line, first, last, reachedAbove, reachedBelow, onPress, label, stars, needsReview, icon }) {
  const t = useTheme();
  const done = status === 'done';
  const locked = status === 'locked';
  const current = status === 'current';
  const grey = t.mode === 'dark' ? t.surface3 : t.borderStrong;
  const size = current ? 34 : 24;
  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={label} style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'stretch', minHeight: current ? 92 : 64, opacity: pressed ? 0.7 : 1 })}>
      <View style={{ width: 64, alignItems: 'center' }}>
        <View style={{ position: 'absolute', top: 0, height: '50%', width: 10, backgroundColor: first ? 'transparent' : reachedAbove ? line : grey }} />
        <View style={{ position: 'absolute', bottom: 0, height: '50%', width: 10, backgroundColor: last ? 'transparent' : reachedBelow ? line : grey }} />
        <View style={{ flex: 1, justifyContent: 'center' }}>
          <View style={{ width: size, height: size, borderRadius: size / 2, backgroundColor: current ? t.accent : t.surface, borderWidth: current ? 5 : 4, borderColor: current ? t.surface : locked ? grey : line, alignItems: 'center', justifyContent: 'center', ...(current ? { boxShadow: `0px 0px 0px 3px ${t.accent}` } : null) }}>
            {icon ? <Icon name={icon} size={12} color={locked ? t.text3 : t.text} stroke={2.6} /> : done ? <Icon name="check" size={12} color={t.text} stroke={3} /> : null}
          </View>
        </View>
      </View>
      <View style={{ flex: 1, justifyContent: 'center', paddingVertical: 8, paddingRight: 8 }}>
        {current ? <Text style={{ fontFamily: fonts.sign, fontSize: 13, letterSpacing: 1.2, color: t.link }}>VOUS ÊTES ICI · PRÓXIMA LIÇÃO</Text> : null}
        <Text numberOfLines={2} style={{ fontFamily: current ? fonts.sign : fonts.signSemi, fontSize: current ? 26 : 20, lineHeight: current ? 30 : 24, letterSpacing: 0.2, color: locked ? t.text3 : t.text }}>{name}</Text>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
          {sub ? <Text numberOfLines={1} style={{ fontFamily: fonts.bodySemi, fontSize: 13, lineHeight: 18, color: locked ? t.text3 : t.text2 }}>{sub}</Text> : null}
          {needsReview ? <Text style={{ fontFamily: fonts.bodyBold, fontSize: 13, color: t.error }}>Revisar</Text> : done && stars ? <Text importantForAccessibility="no" accessibilityElementsHidden style={{ fontFamily: fonts.bodyBold, fontSize: 12, color: t.goldText, letterSpacing: 1 }}>{'★'.repeat(stars)}{'☆'.repeat(3 - stars)}</Text> : null}
        </View>
      </View>
      {current ? <View pointerEvents="none" style={{ justifyContent: 'center', paddingRight: 4 }}><Duck size={64} /></View> : null}
    </Pressable>
  );
}

export default function Learn() {
  const { state, actions } = useStore();
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const scrollRef = useRef(null);
  const unitY = useRef({});
  const [reveal, setReveal] = useState(false);
  const [chest, setChest] = useState(null);
  const [shareOpen, setShareOpen] = useState(false);
  const [homeTab, setHomeTab] = useState('hoje');
  const [lockedInfo, setLockedInfo] = useState(null);
  const [peek, setPeek] = useState(null);
  const [awayFromCurrent, setAwayFromCurrent] = useState(0);
  const [stickyUnit, setStickyUnit] = useState(null);

  const next = useMemo(() => nextLesson(state), [state.lessons, state.unitTests, state.unlockedUnit]);
  const goal = goalXP(state.profile.dailyMinutes);
  const missions = missionProgress(state.daily);
  const allMissions = missions.every((m) => m.done);
  const phrase = DAILY_PHRASES[dayIndex() % DAILY_PHRASES.length];
  const due = useMemo(() => dueItems(state.srs, Date.now(), 200), [state.srs]);
  const nextStory = useMemo(() => STORY_LIST.find((s) => s.unit <= state.unlockedUnit && !state.stories?.[s.id]), [state.stories, state.unlockedUnit]);
  const dueByLesson = useMemo(() => {
    const m = {};
    due.forEach((d) => d.lessonId && (m[d.lessonId] = (m[d.lessonId] || 0) + 1));
    return m;
  }, [due]);
  const firstName = (state.profile.name || 'mon ami').split(' ')[0];
  const hour = new Date().getHours();
  const greet = hour < 12 ? 'Bonjour' : hour < 18 ? 'Bon après-midi' : 'Bonsoir';

  useEffect(() => {
    const cur = next?.unit?.id;
    if (!cur || homeTab !== 'trilha') return;
    const id = setTimeout(() => {
      const y = unitY.current[cur];
      if (y && y > 400) scrollRef.current?.scrollTo({ y: y - 120, animated: true });
    }, 500);
    return () => clearTimeout(id);
  }, [homeTab]);

  const startNext = () => {
    if (!next) return;
    if (next.test) router.push({ pathname: '/practice/[mode]', params: { mode: 'test', unit: next.unit.id } });
    else router.push({ pathname: '/lesson/[id]', params: { id: next.lesson.id } });
  };

  const openChest = (id) => {
    const r = actions.openChest(id);
    fx.chest();
    setChest(r);
  };

  const offsets = [0, 60, 85, 60, 0, -60, -85, -60];

  const duckMood = autoMood('happy', state);
  return (
    <View style={{ flex: 1, backgroundColor: t.bg }}>
      {/* HEADER */}
      <View style={{ paddingTop: insets.top + 8, paddingHorizontal: 20, paddingBottom: 8, backgroundColor: t.bg, flexDirection: 'row', alignItems: 'center', gap: 10 }}>
        <Pressable onPress={() => router.push('/(tabs)/perfil')} hitSlop={4} accessibilityRole="button" accessibilityLabel="Abrir perfil">
          <DuckAvatar size={40} photo={avatarOf(state)} mood={duckMood} />
        </Pressable>
        <View style={{ flex: 1, minWidth: 0 }}>
          <Text numberOfLines={1} style={{ fontFamily: fonts.displayItalic, fontSize: 18, lineHeight: 24, color: t.text }}>Le Canard</Text>
        </View>
        {/* Contadores juntos numa pílula compacta: sobra espaço para o nome */}
        <Pressable
          onPress={() => router.push('/(tabs)/perfil')}
          hitSlop={6}
          accessibilityRole="button"
          accessibilityLabel={`Ofensiva de ${state.streak.count} dias, ${state.xp} XP${state.settings.hearts ? `, ${state.hearts.count} vidas` : ''}. Abrir perfil`}
          style={{ flexDirection: 'row', alignItems: 'center', minHeight: 44, gap: 6 }}>
          {[
            ['flame', String(state.streak.count), state.streak.lastDay === dayKey() ? t.streak : t.text3, state.streak.lastDay === dayKey() ? t.streak : t.text3],
            ['bolt', String(state.xp), t.xp, t.xp],
            ...(state.settings.hearts ? [['heart', String(state.hearts.count), t.heart, t.heart]] : []),
          ].map(([ic, v, c, fill]) => (
            <View key={ic} style={{ flexDirection: 'row', alignItems: 'center', gap: 6, height: 36, paddingHorizontal: 12, borderRadius: radius.pill, backgroundColor: t.surface, borderWidth: 1, borderColor: t.hairline }}>
              <Icon name={ic} size={16} color={c} fill={fill} stroke={2} />
              <Text style={[{ fontFamily: fonts.bodyBold, fontSize: 15, lineHeight: 20, color: t.text }, tnum]}>{v}</Text>
            </View>
          ))}
        </Pressable>
      </View>

      <View style={{ flex: 1 }}>
      <ScrollView
        ref={scrollRef}
        scrollEventThrottle={64}
        onScroll={(e) => {
          if (homeTab !== 'trilha') return;
          const y = e.nativeEvent.contentOffset.y;
          // Nome da unidade fixo no topo: a última unidade cujo cabeçalho já passou
          let su = null;
          for (const u of UNITS) { const uy = unitY.current[u.id]; if (uy != null && uy + 110 <= y) su = u.id; }
          if (su !== stickyUnit) setStickyUnit(su);
          const target = unitY.current[next?.unit?.id];
          if (target == null) return;
          const dir = y > target + 500 ? -1 : y < target - 700 ? 1 : 0;
          if (dir !== awayFromCurrent) setAwayFromCurrent(dir);
        }}
        contentContainerStyle={{ paddingHorizontal: 20, paddingTop: 4, paddingBottom: 40 }} showsVerticalScrollIndicator={false}>
        {homeTab === 'hoje' ? (
          <View style={{ marginTop: 4, marginBottom: 8 }}>
            <Eyebrow>{todayLabel()}</Eyebrow>
            {/* Saudação numa linha (quebra só se o nome for longo): o destaque da lição sobe para a primeira dobra. */}
            <Text accessibilityRole="header" style={{ fontFamily: fonts.display, fontSize: 30, lineHeight: 36, letterSpacing: -0.7, color: t.text, marginTop: 2 }}>
              {duckMood === 'sad' ? 'Que bom te ver,' : duckMood === 'sleep' ? 'Bonne nuit,' : greet + ','}{' '}
              <Text style={{ fontFamily: fonts.displayItalic, color: t.link }}>{firstName}.</Text>
            </Text>
          </View>
        ) : null}
        <HomeTabs value={homeTab} onChange={setHomeTab} />
        {homeTab === 'hoje' ? (
          <>
        {/* CHEERS & DUEL INVITES */}
        {(state.cheers || []).length ? (() => {
          const duelsIn = state.cheers.filter((c) => c.kind === 'duel');
          const cheers = state.cheers.filter((c) => c.kind !== 'duel');
          return (
            <Tap scaleTo={0.99} style={{ marginTop: 16, gap: 8, paddingBottom: 16, borderBottomWidth: 1, borderBottomColor: t.border }} onPress={() => { actions.set({ cheers: [] }); if (duelsIn.length) router.push('/(tabs)/liga'); }}>
              {cheers.length ? (
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
                  <Icon name="bell" size={20} color={t.text2} />
                  <T v="bodyBold" style={{ flex: 1 }}>{[...new Set(cheers.map((c) => c.name))].join(', ')} mandou “Bon courage !” pra você</T>
                </View>
              ) : null}
              {duelsIn.length ? (
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
                  <Icon name="medal" size={20} color={t.text2} />
                  <T v="bodyBold" style={{ flex: 1 }}>{[...new Set(duelsIn.map((c) => c.name))].join(', ')} te desafiou para um duelo esta semana! Toque para ver.</T>
                </View>
              ) : null}
            </Tap>
          );
        })() : null}

        {/* CONTINUE */}
        {next ? (
          <Appear i={0}>
            {(() => {
              const up = unitProgress(state, next.unit);
              return (
                <Hero style={{ marginTop: 16 }} padding={22}>
                  <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 12 }}>
                    <View style={{ flex: 1 }}>
                      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                        <Tricolore width={24} />
                        <Eyebrow color={t.heroText2}>{next.test ? 'Fim da unidade' : 'Lição do dia'} · Unidade {next.unit.number}</Eyebrow>
                      </View>
                      <Text numberOfLines={2} style={{ fontFamily: fonts.display, fontSize: 32, lineHeight: 38, letterSpacing: -0.7, color: t.heroText, marginTop: 12 }}>{next.test ? 'Teste da unidade' : next.lesson.title}</Text>
                      <Text numberOfLines={2} style={{ fontFamily: fonts.body, fontSize: 16, lineHeight: 22, color: t.heroText2, marginTop: 6 }}>{next.test ? 'Passe com 80% para liberar a próxima unidade' : next.lesson.goal}</Text>
                    </View>
                    <View style={{ alignItems: 'center', marginTop: -4, marginRight: -6 }}>
                      <View style={{ backgroundColor: t.heroText, borderRadius: radius.md, borderBottomRightRadius: radius.xs, paddingHorizontal: 10, paddingVertical: 4, marginBottom: 2 }}>
                        <Text style={{ fontFamily: fonts.displayItalic, fontSize: 13, color: t.hero }}>{up.done ? 'On continue ?' : 'On y va ?'}</Text>
                      </View>
                      <Duck size={72} mood="wave" noBadge />
                    </View>
                  </View>
                  <Steps done={up.done} total={up.total} style={{ marginTop: 18 }} />
                  <Text style={[{ fontFamily: fonts.bodySemi, fontSize: 13, lineHeight: 18, color: t.heroText2, marginTop: 8 }, tnum]}>{up.done} de {up.total} lições da unidade</Text>
                  <Button
                    title={state.lastLessonId ? 'Continuar a lição' : 'Começar'}
                    icon="play"
                    variant="inverse"
                    onPress={startNext}
                    style={{ marginTop: 20 }}
                  />
                </Hero>
              );
            })()}
          </Appear>
        ) : (
          <View style={{ marginTop: 24, alignItems: 'center', gap: 8 }}>
            <Duck mood="proud" size={100} />
            <T v="h3" center>Você completou todo o curso</T>
            <T v="small" center>Continue revisando na aba Praticar para não esquecer.</T>
          </View>
        )}

        {/* META DO DIA numa faixa só: anel, XP e missões, sem rolar */}
        <Appear i={1}>
          <View style={{ ...elevation(t, 1), marginTop: 12, flexDirection: 'row', alignItems: 'center', gap: 14, paddingVertical: 14, paddingHorizontal: 16, borderRadius: radius.lg, backgroundColor: t.surface }}>
            <Ring value={state.daily.xp / goal} size={52} stroke={6} color={state.daily.goalHit ? t.success : t.xp}>
              <Icon name={state.daily.goalHit ? 'check' : 'bolt'} size={18} color={state.daily.goalHit ? t.success : t.xp} fill={state.daily.goalHit ? 'none' : t.xp} stroke={2.4} />
            </Ring>
            <View style={{ flex: 1 }}>
              <Text style={[{ fontFamily: fonts.display, fontSize: 20, lineHeight: 26, color: t.text }, tnum]}>{Math.min(state.daily.xp, goal)} de {goal} XP hoje</Text>
              <T v="caption" numberOfLines={2}>{state.daily.goalHit ? 'Meta cumprida, ofensiva garantida' : `Faltam ${goal - state.daily.xp} XP para a ofensiva`}</T>
            </View>
            <View style={{ alignItems: 'center', paddingLeft: 12, borderLeftWidth: 1, borderLeftColor: t.hairline }}>
              <Text style={[{ fontFamily: fonts.display, fontSize: 20, lineHeight: 26, color: t.text }, tnum]}>{missions.filter((m) => m.done).length}/{missions.length}</Text>
              <T v="caption">missões</T>
            </View>
            {state.daily.goalHit ? (
              <Pressable onPress={() => setShareOpen(true)} hitSlop={13} accessibilityRole="button" accessibilityLabel="Compartilhar meu dia"><Icon name="send" size={18} color={t.link} /></Pressable>
            ) : null}
          </View>
        </Appear>

        <Shortcuts />
        {duckMood === 'worried' ? (
          <Appear i={2}>
            <Tap onPress={() => router.push({ pathname: '/practice/[mode]', params: { mode: 'quick' } })} scaleTo={0.99} style={{ marginTop: 24, flexDirection: 'row', alignItems: 'center', gap: 16, padding: 16, borderRadius: radius.lg, backgroundColor: t.warnSoft }}>
              <IconTile icon="flame" size={44} tone="streak" />
              <View style={{ flex: 1, gap: 2 }}>
                <T v="bodyBold">{state.streak.count > 0 ? `Mantenha seus ${state.streak.count} dias seguidos` : 'Comece sua ofensiva hoje'}</T>
                <T v="small" color={t.text}>Uma rodada de 5 minutos já conta para hoje.</T>
                <Text style={{ fontFamily: fonts.bodyBold, fontSize: 16, lineHeight: 22, color: t.link, marginTop: 4 }}>Fazer o treino de 5 min</Text>
              </View>
            </Tap>
          </Appear>
        ) : null}

        {duckMood !== 'worried' && new Date().getHours() >= 21 && state.streak.lastDay === dayKey() ? <NightCard style={{ marginTop: 32 }} /> : null}
        <Appear i={2}>
          <DailyPlanCard style={{ marginTop: 32 }} />
        </Appear>
        <SundayCard style={{ marginTop: 16 }} />
        {/* DAILY GOAL + MISSIONS */}
        <Appear i={3}>
          <View style={{ marginTop: 32 }}>
            <View style={{ flexDirection: 'row', alignItems: 'baseline', marginBottom: 12 }}>
              <T v="h3" style={{ flex: 1 }}>Missões do dia</T>
              <Pressable
                onPress={() => {
                  if (state.daily.chestOpened) return;
                  if (!allMissions) return Alert.alert('Baú das missões', 'Complete as missões de hoje para abrir o baú.');
                  const r = actions.openDailyChest();
                  fx.chest();
                  setChest(r);
                }}
                hitSlop={12}
                accessibilityRole="button"
                accessibilityLabel={state.daily.chestOpened ? 'Baú das missões já aberto' : allMissions ? 'Abrir baú das missões' : 'Baú das missões, complete as missões para abrir'}
                style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}
              >
                <Icon name="gift" size={16} color={allMissions && !state.daily.chestOpened ? t.xp : t.text3} stroke={2} />
                <Text style={{ fontFamily: fonts.bodyBold, fontSize: 14, color: allMissions && !state.daily.chestOpened ? t.link : t.text3 }}>{state.daily.chestOpened ? 'Baú aberto' : allMissions ? 'Abrir o baú' : 'Baú'}</Text>
              </Pressable>
            </View>
            <View style={{ ...elevation(t, 1), borderRadius: radius.lg, backgroundColor: t.surface, paddingHorizontal: 16 }}>
            {missions.map((m, i) => (
              <View key={m.id} accessible accessibilityLabel={`${m.title}, ${m.value} de ${m.target}${m.done ? ', concluída' : ''}`} style={{ flexDirection: 'row', alignItems: 'center', gap: 14, paddingVertical: 14, borderBottomWidth: i === missions.length - 1 ? 0 : 1, borderBottomColor: t.hairline }}>
                <IconTile icon={m.done ? 'check' : m.icon} size={36} tone={m.done ? 'success' : 'xp'} done={m.done} />
                <View style={{ flex: 1, gap: 8 }}>
                  <T v="bodyBold" color={m.done ? t.text3 : t.text} numberOfLines={2}>{m.title}</T>
                  {!m.done ? <ProgressBar value={m.value / Math.max(1, m.target)} height={6} color={t.xp} /> : null}
                </View>
                <Text style={[{ fontFamily: fonts.bodyBold, fontSize: 14, lineHeight: 20, color: m.done ? t.success : t.text2, minWidth: 36, textAlign: 'right' }, tnum]}>{m.done ? 'Feita' : `${m.value}/${m.target}`}</Text>
              </View>
            ))}
            </View>
          </View>
        </Appear>

        <MilestoneCard style={{ marginTop: 32 }} />
        {/* WEEKLY CHALLENGE + LAST WEEK */}
        <Appear i={4}>
          <WeeklyChallengeCard style={{ marginTop: 32 }} />
          <WeeklyChestCard style={{ marginTop: 16 }} />
          {!state.settings.compactHome ? <WeeklyPlanCard style={{ marginTop: 22 }} /> : null}
          {!state.settings.compactHome && state.lastWeek && new Date().getDay() >= 1 && new Date().getDay() <= 2 ? <WeeklySummaryCard week={state.lastWeek} style={{ marginTop: 22 }} /> : null}
        </Appear>

        {!state.settings.compactHome ? (
          <>
        {/* PHRASE OF THE DAY */}
        <Appear i={5}>
          <View style={{ marginTop: 32, padding: 24, borderRadius: radius.xl, backgroundColor: t.primarySoft, overflow: 'hidden' }}>
            <Text importantForAccessibility="no" accessibilityElementsHidden style={{ position: 'absolute', right: 14, top: -18, fontFamily: fonts.display, fontSize: 120, lineHeight: 140, color: t.link, opacity: 0.12 }}>»</Text>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
              <Eyebrow style={{ flex: 1 }} color={t.mode === 'dark' ? t.link : t.primaryDark}>« Frase do dia »</Eyebrow>
              <Pressable
                onPress={() => actions.toggleSaved({ fr: phrase.fr, pt: phrase.meaning })}
                hitSlop={14}
                accessibilityRole="button"
                accessibilityLabel={state.saved.find((c) => c.fr === phrase.fr) ? 'Remover frase dos salvos' : 'Salvar frase'}
              >
                <Icon name="bookmark" size={20} color={t.text2} fill={state.saved.find((c) => c.fr === phrase.fr) ? t.text2 : 'none'} />
              </Pressable>
            </View>
            <View style={{ paddingTop: 8, flexDirection: 'row', gap: 16, alignItems: 'center' }}>
              <View style={{ flex: 1 }}>
                <T v="frBig">{phrase.fr}</T>
                {reveal ? (
                  <>
                    <T v="small" style={{ marginTop: 8 }}>Literal: {phrase.pt}</T>
                    <T v="bodyBold" style={{ marginTop: 2 }}>{phrase.meaning}</T>
                  </>
                ) : (
                  <Pressable onPress={() => setReveal(true)} accessibilityRole="button" hitSlop={8} style={{ marginTop: 4, minHeight: 44, justifyContent: 'center', alignSelf: 'flex-start' }}>
                    <Text style={{ fontFamily: fonts.bodyBold, color: t.link }}>Ver a tradução</Text>
                  </Pressable>
                )}
              </View>
              <AudioButton text={phrase.fr} size={48} />
            </View>
            <Pressable onPress={() => router.push({ pathname: '/practice/[mode]', params: { mode: 'wordquiz' } })} accessibilityRole="button" style={{ marginTop: 12, paddingTop: 12, borderTopWidth: 1, borderTopColor: t.hairline, minHeight: 48, flexDirection: 'row', alignItems: 'center', gap: 8 }}>
              <Icon name={state.daily.wordQuiz ? 'check' : 'sparkles'} size={18} color={state.daily.wordQuiz ? t.success : t.icon} />
              <Text style={{ flex: 1, fontFamily: fonts.bodyBold, color: state.daily.wordQuiz ? t.text3 : t.text }}>{state.daily.wordQuiz ? 'Mini-quiz feito' : 'Fazer o mini-quiz · 3 perguntas'}</Text>
              {!state.daily.wordQuiz ? <Icon name="chevron" size={18} color={t.text3} /> : null}
            </Pressable>
          </View>
        </Appear>
          </>
        ) : null}

          </>
        ) : null}

        {homeTab === 'explorar' ? <ExploreTab /> : null}

        {homeTab === 'trilha' ? (
          <>
        {/* TRAIL */}
        {UNITS.map((unit, ui) => {
          const line = METRO[ui % METRO.length];
          const prog = unitProgress(state, unit);
          const unitLocked = unit.number > state.unlockedUnit;
          const testAvailable = !unitLocked && prog.done === prog.total;
          // Estações na ordem; o baú entra como "correspondência" depois da 3ª lição.
          const stops = [];
          unit.lessons.forEach((l, li) => {
            stops.push({ kind: 'lesson', l, li, st: lessonState(state, unit, l) });
            if (li === 2) {
              const cid = unit.id + '-c1';
              const avail = unit.lessons.slice(0, 3).every((x) => state.lessons[x.id]?.done);
              stops.push({ kind: 'chest', cid, avail, open: !!state.chests[cid] });
            }
          });
          // O baú não interrompe a linha: ela segue colorida se a estação seguinte já foi alcançada.
          const reached = (k) => k.kind === 'lesson' ? k.st === 'done' : k.avail;
          const lessonsNodes = stops.map((k, i) => {
            const first = i === 0, last = i === stops.length - 1;
            const above = !first && reached(stops[i - 1]);
            const below = reached(k);
            if (k.kind === 'chest') {
              return (
                <Station key={k.cid} name={k.open ? 'Correspondance' : 'Correspondance · baú'} sub={k.open ? 'Baú aberto' : k.avail ? 'Toque para abrir o baú' : 'Abre depois da 3ª estação'} icon="gift"
                  status={k.open ? 'done' : k.avail ? 'open' : 'locked'} line={line} first={first} last={last} reachedAbove={above} reachedBelow={below}
                  label={k.open ? 'Baú já aberto' : k.avail ? 'Abrir baú' : 'Baú bloqueado'}
                  onPress={() => (k.open ? null : k.avail ? openChest(k.cid) : setLockedInfo('Complete as 3 primeiras lições da unidade para abrir este baú.'))} />
              );
            }
            const { l, li, st } = k;
            const stars = state.lessons[l.id]?.stars;
            const review = st === 'done' && (dueByLesson[l.id] || 0) >= 2;
            return (
              <Station key={l.id} name={l.title} sub={l.goal || (l.story ? 'História' : null)} status={st} line={line} first={first} last={last} reachedAbove={above} reachedBelow={below}
                stars={stars} needsReview={review} icon={l.story ? 'book' : null}
                label={[`Estação ${li + 1}, ${l.title}`, st === 'done' ? `concluída${stars ? `, ${stars} de 3 estrelas` : ''}` : st === 'locked' ? 'bloqueada' : 'próxima lição', review ? 'precisa revisar' : null].filter(Boolean).join(', ')}
                onPress={() => {
                  if (st === 'locked') return setLockedInfo(unitLocked ? `Passe no teste da unidade ${unit.number - 1} para liberar esta unidade. Se já sabe o conteúdo, use “Pular pra cá” no cartão da unidade.` : 'Complete a lição anterior para liberar esta.');
                  setPeek({ lesson: l, unit, done: st === 'done', index: li + 1, total: unit.lessons.length, review });
                }} />
            );
          });
          const culture = CULTURE[ui % CULTURE.length];
          return (
            <View key={unit.id} onLayout={(e) => (unitY.current[unit.id] = e.nativeEvent.layout.y)} style={{ marginTop: 32 }}>
              <Plaque unit={unit} line={line} locked={unitLocked} prog={prog}>
                <View style={{ flexDirection: 'row', gap: 10 }}>
                  <Tap
                    onPress={() => router.push({ pathname: '/unit/[id]', params: { id: unit.id } })}
                    scaleTo={0.97}
                    accessibilityLabel={`Guia da unidade ${unit.number}, ${unit.title}`}
                    style={{ flex: 1, minHeight: 48, borderRadius: radius.btn, borderWidth: 1.5, borderColor: PLAQUE.line, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6 }}>
                    <Icon name="book" size={17} color={PLAQUE.text} />
                    <Text style={{ fontFamily: fonts.bodyBold, fontSize: 15, lineHeight: 20, color: PLAQUE.text }}>Guia</Text>
                  </Tap>
                  <Tap
                    onPress={() => router.push({ pathname: '/practice/[mode]', params: { mode: 'test', unit: unit.id } })}
                    scaleTo={0.97}
                    accessibilityLabel={prog.tested ? `Refazer teste da unidade, nota ${state.unitTests[unit.id]}%` : unitLocked ? 'Fazer o teste para pular até esta unidade' : 'Teste da unidade'}
                    style={{ flex: 1.4, minHeight: 48, borderRadius: radius.btn, backgroundColor: testAvailable && !prog.tested ? t.accent : 'transparent', borderWidth: testAvailable && !prog.tested ? 0 : 1.5, borderColor: PLAQUE.line, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6 }}>
                    <Icon name={prog.tested ? 'trophy' : unitLocked ? 'lock' : 'target'} size={17} color={testAvailable && !prog.tested ? t.onAccent : PLAQUE.text} />
                    <Text style={[{ fontFamily: fonts.bodyBold, fontSize: 15, lineHeight: 20, color: testAvailable && !prog.tested ? t.onAccent : PLAQUE.text }, tnum]}>{prog.tested ? `Teste · ${state.unitTests[unit.id]}%` : unitLocked ? 'Pular pra cá' : 'Teste da unidade'}</Text>
                  </Tap>
                </View>
              </Plaque>
              <View style={{ paddingTop: 12, paddingBottom: 4 }}>{lessonsNodes}</View>
              {/* culture note */}
              {!unitLocked ? (
                <View style={{ ...elevation(t, 1), marginTop: 24, padding: 20, borderRadius: radius.lg, backgroundColor: t.surface, flexDirection: 'row', gap: 14 }}>
                  <IconTile icon="croissant" size={40} tone="streak" />
                  <View style={{ flex: 1 }}>
                  <Eyebrow>Nota cultural</Eyebrow>
                  <T v="h3" style={{ marginTop: 4 }}>{culture.title}</T>
                  <T v="small" style={{ marginTop: 4 }}>{culture.text.replace(/\*/g, '')}</T>
                  </View>
                </View>
              ) : null}
            </View>
          );
        })}
          </>
        ) : null}
      <ShareSheet visible={shareOpen} onClose={() => setShareOpen(false)} initial="dia" />
      </ScrollView>
      {homeTab === 'trilha' && stickyUnit ? (() => {
        const u = UNITS.find((x) => x.id === stickyUnit);
        const pr = unitProgress(state, u);
        const lockedU = u.number > state.unlockedUnit;
        return (
          <Tap
            onPress={() => router.push({ pathname: '/unit/[id]', params: { id: u.id } })}
            scaleTo={0.99}
            accessibilityLabel={`Unidade ${u.number}, ${u.title}. Abrir guia`}
            style={{ position: 'absolute', top: 0, left: 12, right: 12, paddingHorizontal: 16, paddingVertical: 10, borderRadius: radius.lg, backgroundColor: lockedU ? t.surface2 : t.hero, flexDirection: 'row', alignItems: 'center', gap: 10, ...elevation(t, 2), borderWidth: 0 }}>
            <View style={{ flex: 1 }}>
              <T v="caption" color={lockedU ? t.text3 : t.heroText2} style={tnum}>Unidade {u.number} · {pr.done}/{pr.total}</T>
              <Text numberOfLines={1} style={{ fontFamily: fonts.displayItalic, fontSize: 20, lineHeight: 26, color: lockedU ? t.text2 : t.heroText }}>{u.title}</Text>
            </View>
            <Icon name="book" size={20} color={lockedU ? t.text2 : t.heroText} />
          </Tap>
        );
      })() : null}
      </View>

      {homeTab === 'trilha' && awayFromCurrent && next?.unit ? (
        <Tap
          onPress={() => {
            const y = unitY.current[next.unit.id];
            if (y != null) scrollRef.current?.scrollTo({ y: Math.max(0, y - 120), animated: true });
          }}
          accessibilityLabel="Voltar para a lição atual"
          style={{ position: 'absolute', right: 20, bottom: 24, width: 52, height: 52, borderRadius: 26, backgroundColor: t.accent, alignItems: 'center', justifyContent: 'center', ...elevation(t, 2), borderWidth: 0 }}>
          <View style={{ transform: [{ rotate: awayFromCurrent < 0 ? '-90deg' : '90deg' }] }}>
            <Icon name="chevron" size={24} color={t.onAccent} stroke={2.6} />
          </View>
        </Tap>
      ) : null}

      <Sheet visible={!!peek} onClose={() => setPeek(null)}>
        {peek ? (
          <View style={{ gap: 6 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
              <Tricolore width={24} />
              <T v="label" color={t.text2} style={tnum}>Unidade {peek.unit.number} · Lição {peek.index} de {peek.total}</T>
            </View>
            <Text style={{ fontFamily: fonts.display, fontSize: 32, lineHeight: 38, letterSpacing: -0.7, color: t.text, marginTop: 4 }}>{peek.lesson.title}</Text>
            {peek.lesson.goal ? <T v="body" color={t.text2}>{peek.lesson.goal}</T> : null}
            {peek.done ? (
              <T v="small" color={t.text3} style={{ marginTop: 2 }}>{peek.review ? 'Algumas palavras desta lição estão para revisar.' : 'Lição concluída. Refazer ajuda a fixar.'}</T>
            ) : null}
            <Button
              title={peek.done ? 'Revisar lição' : 'Começar'}
              variant={peek.done ? 'secondary' : undefined}
              onPress={() => { const id = peek.lesson.id; setPeek(null); router.push({ pathname: '/lesson/[id]', params: { id } }); }}
              style={{ alignSelf: 'stretch', marginTop: 12 }}
            />
          </View>
        ) : null}
      </Sheet>

      <Sheet visible={!!lockedInfo} onClose={() => setLockedInfo(null)}>
        <View style={{ alignItems: 'center', gap: 10 }}>
          <Duck mood="think" size={90} />
          <T v="h3" center>Ainda bloqueado</T>
          <T v="body" center color={t.text2}>{lockedInfo}</T>
          <Button title="Entendi" onPress={() => setLockedInfo(null)} style={{ alignSelf: 'stretch', marginTop: 8 }} />
        </View>
      </Sheet>

      <Sheet visible={!!chest} onClose={() => setChest(null)}>
        <View style={{ alignItems: 'center', gap: 10 }}>
          <IconTile icon="gift" size={72} tone="xp" />
          <T v="h2" center>Baú aberto</T>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 10, marginTop: 4 }}>
            <Chip icon="bolt" label={`+${chest?.xp || 0} XP`} big />
            <Chip icon="gem" label={`+${chest?.coins || 0} moedas`} big />
            {chest?.freeze ? <Chip label="+1 proteção de ofensiva" big /> : null}
          </View>
          {chest?.freeze ? <T v="small" center>Você ganhou um Croissant de reserva: ele protege sua ofensiva num dia sem estudo.</T> : null}
          <Button title="Pegar" onPress={() => setChest(null)} style={{ alignSelf: 'stretch', marginTop: 8 }} />
        </View>
      </Sheet>
    </View>
  );
}

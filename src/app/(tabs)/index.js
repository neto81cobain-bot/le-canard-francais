import React, { useMemo, useRef, useState, useEffect } from 'react';
import { View, ScrollView, Text, Pressable, Animated, Easing } from 'react-native';
import { Alert, toast } from '../../services/dialog';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useStore } from '../../store';
import { useTheme, fonts, radius, tnum, elevation, motion, METRO, onLine, PLAQUE } from '../../theme';
import { T, Card, Chip, Ring, Button, Tap, Sheet, ProgressBar, Tricolore, Hero, Eyebrow, IconTile } from '../../components/ui';
import Icon from '../../components/Icon';
import Duck, { DuckAvatar, autoMood } from '../../components/Duck';
import { Plaque, DepartureBoard, TicketRow, SignLabel } from '../../components/Paris';
import { AudioButton, Appear } from '../../components/extras';
import { ShareSheet } from '../../components/ShareCard';
import { NightCard } from '../../components/Home';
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
  // Minimalista: linha de 4 px, bolinhas de 14 (a atual 18, laranja), nome em texto de interface (15–16),
  // sem pato e sem letreiro gigante. A trilha vira uma lista que se lê de relance.
  const t = useTheme();
  const done = status === 'done';
  const locked = status === 'locked';
  const current = status === 'current';
  const grey = t.mode === 'dark' ? t.surface3 : t.border;
  const size = current ? 18 : 14;
  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={label} style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'stretch', minHeight: current ? 60 : 50, opacity: pressed ? 0.6 : 1 })}>
      <View style={{ width: 28, alignItems: 'center' }}>
        <View style={{ position: 'absolute', top: 0, height: '50%', width: 4, backgroundColor: first ? 'transparent' : reachedAbove ? line : grey }} />
        <View style={{ position: 'absolute', bottom: 0, height: '50%', width: 4, backgroundColor: last ? 'transparent' : reachedBelow ? line : grey }} />
        <View style={{ flex: 1, justifyContent: 'center' }}>
          <View style={{ width: size, height: size, borderRadius: size / 2, backgroundColor: current ? t.accent : done ? line : t.bg, borderWidth: current || done ? 0 : 2, borderColor: locked ? grey : line, ...(current ? { boxShadow: `0px 0px 0px 4px ${t.mode === 'dark' ? 'rgba(255,162,76,0.25)' : 'rgba(243,154,61,0.25)'}` } : null) }} />
        </View>
      </View>
      <View style={{ flex: 1, justifyContent: 'center', paddingVertical: 6, paddingLeft: 12, paddingRight: 8 }}>
        {current ? <Text style={{ fontFamily: fonts.bodyBold, fontSize: 12, lineHeight: 16, color: t.accentText || t.link }}>Próxima lição</Text> : null}
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
          {icon ? <Icon name={icon} size={14} color={locked ? t.text3 : t.text2} /> : null}
          <Text numberOfLines={1} style={{ flexShrink: 1, fontFamily: current ? fonts.bodyBold : fonts.bodySemi, fontSize: current ? 16 : 15, lineHeight: 21, color: locked ? t.text3 : t.text }}>{name}</Text>
          {needsReview ? <Text style={{ fontFamily: fonts.bodySemi, fontSize: 12, color: t.error }}>· revisar</Text> : done && stars ? <Text importantForAccessibility="no" accessibilityElementsHidden style={{ fontFamily: fonts.body, fontSize: 11, color: t.goldText, letterSpacing: 1 }}>{'★'.repeat(stars)}{'☆'.repeat(3 - stars)}</Text> : null}
        </View>
        {sub ? <Text numberOfLines={1} style={{ fontFamily: fonts.body, fontSize: 13, lineHeight: 18, color: t.text3 }}>{sub}</Text> : null}
      </View>
      {!locked ? <View style={{ justifyContent: 'center' }}><Icon name="chevron" size={14} color={t.text3} /></View> : null}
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
  const [openUnits, setOpenUnits] = useState({});
  const homeTab = 'tudo'; // sem sub-abas: Hoje e Trilha viraram uma tela só
  // Estação bloqueada: explicação curta no rodapé (toast), não uma gaveta com "Entendi" para fechar.
  const setLockedInfo = (msg) => msg && toast(msg, 'info');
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
    if (!cur) return;
    const id = setTimeout(() => {
      const y = unitY.current[cur];
      if (false && y) scrollRef.current?.scrollTo({ y: y - 120, animated: true });
    }, 500);
    return () => clearTimeout(id);
  }, []);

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
        {true ? (
          <View style={{ marginTop: 4, marginBottom: 8 }}>
            <Eyebrow>{todayLabel()}</Eyebrow>
            {/* Saudação numa linha (quebra só se o nome for longo): o destaque da lição sobe para a primeira dobra. */}
            <Text accessibilityRole="header" style={{ fontFamily: fonts.display, fontSize: 24, lineHeight: 30, letterSpacing: -0.4, color: t.text, marginTop: 2 }}>
              {duckMood === 'sad' ? 'Que bom te ver,' : duckMood === 'sleep' ? 'Bonne nuit,' : greet + ','}{' '}
              <Text style={{ fontFamily: fonts.displayItalic, color: t.link }}>{firstName}.</Text>
            </Text>
          </View>
        ) : null}
        {true ? (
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
                <DepartureBoard
                  line={METRO[(next.unit.number - 1) % METRO.length]}
                  unit={next.unit}
                  title={next.test ? 'Teste da unidade' : next.lesson.title}
                  goal={next.test ? 'Passe com 80% para liberar a próxima unidade' : next.lesson.goal}
                  done={up.done}
                  total={up.total}
                  cta={state.lastLessonId ? 'Continuar a lição' : 'Começar'}
                  onPress={startNext}
                />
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

        {/* Meta do dia: uma linha de texto e uma barra fina (antes: bilhete com canhoto colorido). Toque abre as missões. */}
        <Appear i={1}>
          <Pressable onPress={() => router.push('/(tabs)/liga')} accessibilityRole="button" accessibilityLabel={`${Math.min(state.daily.xp, goal)} de ${goal} XP hoje, ${missions.filter((m) => m.done).length} de ${missions.length} missões. Ver missões`} style={({ pressed }) => ({ marginTop: 16, gap: 8, opacity: pressed ? 0.6 : 1 })}>
            <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 8 }}>
              <Text style={{ flex: 1, fontFamily: fonts.bodySemi, fontSize: 14, color: t.text }}>{state.daily.goalHit ? 'Meta do dia cumprida' : 'Meta do dia'}</Text>
              <Text style={[{ fontFamily: fonts.bodySemi, fontSize: 13, color: t.text3 }, tnum]}>{Math.min(state.daily.xp, goal)}/{goal} XP · {missions.filter((m) => m.done).length}/{missions.length} missões</Text>
            </View>
            <ProgressBar value={Math.min(1, state.daily.xp / goal)} height={4} color={state.daily.goalHit ? t.success : t.xp} />
          </Pressable>
        </Appear>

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

        {duckMood !== 'worried' && new Date().getHours() >= 21 && state.streak.lastDay === dayKey() ? <NightCard style={{ marginTop: 24 }} /> : null}
          </>
        ) : null}

        {true ? (
          <>
        {/* TRILHA: logo abaixo da lição do dia, sem sub-abas (dois níveis de navegação, não três) */}
        <View style={{ marginTop: 32, marginBottom: 4 }}>
          <T v="h3">Sua trilha</T>
        </View>
        {UNITS.map((unit, ui) => {
          const line = METRO[ui % METRO.length];
          const prog = unitProgress(state, unit);
          const unitLocked = unit.number > state.unlockedUnit;
          const testAvailable = !unitLocked && prog.done === prog.total;
          // Estações na ordem; o baú entra como "correspondência" depois da 3ª lição.
          const stops = [];
          unit.lessons.forEach((l, li) => {
            const st0 = lessonState(state, unit, l);
            // Um só "você está aqui" na trilha toda: a próxima lição de verdade. Outras liberadas viram estação comum.
            stops.push({ kind: 'lesson', l, li, st: st0 === 'current' && next?.lesson?.id !== l.id ? 'open' : st0 });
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
                {/* ações da unidade como links pequenos (44 px de altura de toque, texto de 14) */}
                <View style={{ flexDirection: 'row', gap: 20, paddingLeft: 40 }}>
                  <Pressable onPress={() => router.push({ pathname: '/unit/[id]', params: { id: unit.id } })} hitSlop={6} accessibilityRole="button" accessibilityLabel={`Guia da unidade ${unit.number}, ${unit.title}`} style={({ pressed }) => ({ minHeight: 36, flexDirection: 'row', alignItems: 'center', gap: 6, opacity: pressed ? 0.5 : 1 })}>
                    <Icon name="book" size={15} color={t.link} />
                    <Text style={{ fontFamily: fonts.bodySemi, fontSize: 14, color: t.link }}>Guia</Text>
                  </Pressable>
                  <Pressable onPress={() => router.push({ pathname: '/practice/[mode]', params: { mode: 'test', unit: unit.id } })} hitSlop={6} accessibilityRole="button" accessibilityLabel={prog.tested ? `Refazer teste da unidade, nota ${state.unitTests[unit.id]}%` : unitLocked ? 'Fazer o teste para pular até esta unidade' : 'Teste da unidade'} style={({ pressed }) => ({ minHeight: 36, flexDirection: 'row', alignItems: 'center', gap: 6, opacity: pressed ? 0.5 : 1 })}>
                    <Icon name={prog.tested ? 'trophy' : unitLocked ? 'lock' : 'target'} size={15} color={testAvailable && !prog.tested ? t.accent : t.link} />
                    <Text style={[{ fontFamily: fonts.bodySemi, fontSize: 14, color: testAvailable && !prog.tested ? t.accent : t.link }, tnum]}>{prog.tested ? `Teste · ${state.unitTests[unit.id]}%` : unitLocked ? 'Pular pra cá' : testAvailable ? 'Fazer o teste' : 'Teste da unidade'}</Text>
                  </Pressable>
                </View>
              </Plaque>
              {/* Unidades bloqueadas ficam recolhidas: só a placa e uma linha. A trilha encolhe de ~16 para ~6 telas
                  e o que importa (onde você está) não se perde no meio de dezenas de estações cinza. */}
              {unitLocked && !openUnits[unit.id] ? (
                <Pressable onPress={() => setOpenUnits((o) => ({ ...o, [unit.id]: true }))} accessibilityRole="button" accessibilityLabel={`Ver as ${unit.lessons.length} estações da unidade ${unit.number}`} style={({ pressed }) => ({ minHeight: 48, flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 8, marginTop: 4, opacity: pressed ? 0.6 : 1 })}>
                  <Icon name="lock" size={15} color={t.text3} />
                  <Text style={{ flex: 1, fontFamily: fonts.bodySemi, fontSize: 14, color: t.text2 }}>{unit.lessons.length} estações · {unit.lessons.map((x) => x.title).slice(0, 2).join(', ')}…</Text>
                  <Icon name="down" size={16} color={t.text3} />
                </Pressable>
              ) : (
              <View style={{ paddingTop: 12, paddingBottom: 4 }}>{lessonsNodes}</View>
              )}
              {/* culture note */}
              {unit.id === next?.unit?.id ? (
                <View style={{ marginTop: 16, marginLeft: 40, paddingLeft: 12, borderLeftWidth: 2, borderLeftColor: t.border }}>
                  <Text style={{ fontFamily: fonts.bodySemi, fontSize: 12, color: t.text3 }}>Nota cultural · {culture.title}</Text>
                  <Text style={{ fontFamily: fonts.body, fontSize: 13, lineHeight: 19, color: t.text2, marginTop: 2 }}>{culture.text.replace(/\*/g, '')}</Text>
                </View>
              ) : null}
            </View>
          );
        })}
          </>
        ) : null}
      <ShareSheet visible={shareOpen} onClose={() => setShareOpen(false)} initial="dia" />
      </ScrollView>
      {stickyUnit ? (() => {
        const u = UNITS.find((x) => x.id === stickyUnit);
        const pr = unitProgress(state, u);
        const lockedU = u.number > state.unlockedUnit;
        return (
          <Tap
            onPress={() => router.push({ pathname: '/unit/[id]', params: { id: u.id } })}
            scaleTo={0.99}
            accessibilityLabel={`Unidade ${u.number}, ${u.title}. Abrir guia`}
            style={{ position: 'absolute', top: 0, left: 12, right: 12, paddingHorizontal: 14, paddingVertical: 8, borderRadius: radius.md, backgroundColor: t.surface, flexDirection: 'row', alignItems: 'center', gap: 10, ...elevation(t, 2) }}>
            <View style={{ flex: 1 }}>
              <T v="caption" color={t.text3} style={tnum}>Unidade {u.number} · {pr.done}/{pr.total}</T>
              <Text numberOfLines={1} style={{ fontFamily: fonts.bodyBold, fontSize: 15, lineHeight: 20, color: lockedU ? t.text2 : t.text }}>{u.title}</Text>
            </View>
            <Icon name="book" size={18} color={t.text2} />
          </Tap>
        );
      })() : null}
      </View>

      {awayFromCurrent && next?.unit ? (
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

      <Sheet visible={!!peek} onClose={() => setPeek(null)} title={peek ? `Unidade ${peek.unit.number} · Lição ${peek.index} de ${peek.total}` : ''}>
        {peek ? (
          <View style={{ gap: 6 }}>
            <Text style={{ fontFamily: fonts.display, fontSize: 28, lineHeight: 34, letterSpacing: -0.5, color: t.text }}>{peek.lesson.title}</Text>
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


      <Sheet visible={!!chest} onClose={() => setChest(null)} title="Baú aberto">
        <View style={{ alignItems: 'center', gap: 10 }}>
          <IconTile icon="gift" size={72} tone="xp" />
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

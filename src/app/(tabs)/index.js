import React, { useMemo, useRef, useState, useEffect } from 'react';
import { View, ScrollView, Text, Pressable, Animated, Easing } from 'react-native';
import { Alert } from '../../services/dialog';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useStore } from '../../store';
import { useTheme, fonts, radius, tnum } from '../../theme';
import { T, Card, Chip, Ring, Button, Tap, Sheet, ProgressBar } from '../../components/ui';
import Icon from '../../components/Icon';
import Duck, { DuckAvatar, autoMood } from '../../components/Duck';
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
    const l = Animated.loop(Animated.sequence([
      Animated.timing(pulse, { toValue: 1, duration: 900, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
      Animated.timing(pulse, { toValue: 0, duration: 900, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
    ]));
    l.start();
    return () => l.stop();
  }, [status]);
  const done = status === 'done';
  const locked = status === 'locked';
  const current = status === 'current';
  // Nó plano: atual = cor de ação, feito = tinta, bloqueado = só contorno.
  const size = 64;
  const bg = current ? t.primary : done ? t.ink : 'transparent';
  const fg = t.mode === 'dark' && done ? t.bg : '#fff';
  return (
    <View style={{ alignItems: 'center', transform: [{ translateX: offset }], marginVertical: 12 }}>
      {current ? (
        <Animated.View style={{ position: 'absolute', top: -6, width: size + 12, height: size + 12, borderRadius: (size + 12) / 2, borderWidth: 2, borderColor: t.primary, opacity: pulse.interpolate({ inputRange: [0, 1], outputRange: [0.2, 0.6] }) }} />
      ) : null}
      <Pressable
        onPress={onPress}
        accessibilityRole="button"
        accessibilityLabel={[lesson.title, done ? `concluída${stars ? `, ${stars} de 3 estrelas` : ''}` : locked ? 'bloqueada' : 'próxima lição', needsReview ? 'precisa revisar' : null].filter(Boolean).join(', ')}
      >
        {({ pressed }) => (
          <View style={{ width: size, height: size, borderRadius: size / 2, backgroundColor: bg, borderWidth: locked ? 1.5 : 0, borderColor: t.borderStrong, alignItems: 'center', justifyContent: 'center', opacity: pressed ? 0.85 : 1 }}>
            {locked ? <Icon name="lock" size={20} color={t.text3} stroke={2} /> : done ? <Icon name="check" size={26} color={fg} stroke={2.6} /> : lesson.story ? <Icon name="book" size={24} color="#fff" stroke={2.2} /> : <Text style={[{ fontFamily: fonts.display, fontSize: 24, color: '#fff' }, tnum]}>{index}</Text>}
          </View>
        )}
      </Pressable>
      <T v="caption" center style={{ marginTop: 8, maxWidth: 150, color: current ? t.text : locked ? t.text3 : t.text2 }} numberOfLines={1}>{current ? `Começar · ${lesson.title}` : lesson.title}</T>
      {needsReview ? <T v="caption" center color={t.error} style={{ marginTop: 2 }}>Revisar</T> : done && stars ? <Text style={[{ fontFamily: fonts.bodyBold, fontSize: 12, color: t.text3, marginTop: 2, letterSpacing: 1 }]}>{'★'.repeat(stars)}{'☆'.repeat(3 - stars)}</Text> : null}
    </View>
  );
}

function ChestNode({ open, available, offset, onPress }) {
  const t = useTheme();
  return (
    <View style={{ alignItems: 'center', transform: [{ translateX: offset }], marginVertical: 8 }}>
      <Tap onPress={onPress} disabled={open} accessibilityLabel={open ? 'Baú já aberto' : available ? 'Abrir baú' : 'Baú bloqueado'} style={{ width: 48, height: 48, alignItems: 'center', justifyContent: 'center' }}>
        <Icon name="gift" size={26} color={available && !open ? t.text : t.text3} stroke={1.8} />
      </Tap>
    </View>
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
      <View style={{ paddingTop: insets.top + 8, paddingHorizontal: 20, paddingBottom: 12, backgroundColor: t.bg, flexDirection: 'row', alignItems: 'center', gap: 10 }}>
        <Pressable onPress={() => router.push('/(tabs)/perfil')} hitSlop={4} accessibilityRole="button" accessibilityLabel="Abrir perfil">
          <DuckAvatar size={42} photo={avatarOf(state)} mood={duckMood} />
        </Pressable>
        <View style={{ flex: 1, minWidth: 0 }}>
          <T v="caption" numberOfLines={1}>{duckMood === 'worried' ? 'O Canard está preocupado' : duckMood === 'sad' ? 'O Canard sentiu sua falta' : duckMood === 'sleep' ? 'O Canard cochilou esperando' : greet + ','}</T>
          <T v="h3" numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.75} style={{ fontFamily: fonts.display, fontSize: 22 }}>{firstName}</T>
        </View>
        {/* Contadores juntos numa pílula compacta: sobra espaço para o nome */}
        <Pressable
          onPress={() => router.push('/(tabs)/perfil')}
          hitSlop={6}
          accessibilityRole="button"
          accessibilityLabel={`Ofensiva de ${state.streak.count} dias, ${state.xp} XP${state.settings.hearts ? `, ${state.hearts.count} vidas` : ''}. Abrir perfil`}
          style={{ flexDirection: 'row', alignItems: 'center', minHeight: 40, gap: 12 }}>
          {[
            ['flame', String(state.streak.count), state.streak.lastDay === dayKey() ? t.text : t.text3],
            ['bolt', String(state.xp), t.text2],
            ...(state.settings.hearts ? [['heart', String(state.hearts.count), t.text2]] : []),
          ].map(([ic, v, c]) => (
            <View key={ic} style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
              <Icon name={ic} size={15} color={c} stroke={2} />
              <Text style={[{ fontFamily: fonts.bodyBold, fontSize: 15, color: t.text }, tnum]}>{v}</Text>
            </View>
          ))}
        </Pressable>
      </View>

      <ScrollView ref={scrollRef} contentContainerStyle={{ padding: 20, paddingBottom: 60 }} showsVerticalScrollIndicator={false}>
        <HomeTabs value={homeTab} onChange={setHomeTab} />
        <View style={{ height: 8 }} />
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
          <Appear delay={80}>
            <View style={{ marginTop: 24, gap: 4 }}>
              <T v="label" style={tnum}>Unidade {next.unit.number} · {next.unit.level}{(() => { const up = unitProgress(state, next.unit); return ` · ${up.done} de ${up.total} lições`; })()}</T>
              <T v="h1">{next.test ? 'Teste da unidade' : next.lesson.title}</T>
              <T v="body" color={t.text2}>{next.test ? 'Passe com 80% para liberar a próxima unidade' : next.lesson.goal}</T>
              <Button
                title={state.lastLessonId ? 'Continuar' : 'Começar'}
                icon="play"
                onPress={startNext}
                style={{ marginTop: 16 }}
              />
            </View>
          </Appear>
        ) : (
          <View style={{ marginTop: 24, alignItems: 'center', gap: 8 }}>
            <Duck mood="proud" size={100} />
            <T v="h3" center>Você completou todo o curso</T>
            <T v="small" center>Continue revisando na aba Praticar para não esquecer.</T>
          </View>
        )}

        <Shortcuts />
        {duckMood === 'worried' ? (
          <Appear delay={60}>
            <Tap onPress={() => router.push({ pathname: '/practice/[mode]', params: { mode: 'quick' } })} scaleTo={0.99} style={{ marginTop: 32, flexDirection: 'row', alignItems: 'center', gap: 16 }}>
              <Duck size={64} mood="worried" />
              <View style={{ flex: 1, gap: 2 }}>
                <T v="bodyBold">Ei… você ainda não praticou hoje!</T>
                <T v="small" color={t.text}>{state.streak.count > 0 ? `Seu streak de ${state.streak.count} dias está em risco. ` : ''}5 minutinhos e o Canard dorme tranquilo.</T>
                <Text style={{ fontFamily: fonts.bodyBold, fontSize: 15, color: t.text, textDecorationLine: 'underline', marginTop: 4 }}>Fazer o treino de 5 min</Text>
              </View>
            </Tap>
          </Appear>
        ) : null}

        {duckMood !== 'worried' && new Date().getHours() >= 21 && state.streak.lastDay === dayKey() ? <NightCard style={{ marginTop: 32 }} /> : null}
        <Appear delay={90}>
          <DailyPlanCard style={{ marginTop: 40 }} />
        </Appear>
        <SundayCard style={{ marginTop: 16 }} />
        {/* DAILY GOAL + MISSIONS */}
        <Appear delay={100}>
          <View style={{ marginTop: 40 }}>
            <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 8 }}>
              <T v="h3" style={{ flex: 1 }}>Meta diária</T>
              {state.daily.xp > 0 ? (
                <Pressable onPress={() => setShareOpen(true)} hitSlop={12} accessibilityRole="button" accessibilityLabel="Compartilhar meu dia">
                  <Text style={{ fontFamily: fonts.bodyBold, fontSize: 14, color: t.text2 }}>Compartilhar</Text>
                </Pressable>
              ) : null}
            </View>
            <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 6, marginTop: 8 }}>
              <Text style={[{ fontFamily: fonts.display, fontSize: 40, lineHeight: 46, color: t.text }, tnum]}>{Math.min(state.daily.xp, goal)}</Text>
              <Text style={[{ fontFamily: fonts.bodyBold, fontSize: 16, color: t.text3 }, tnum]}>/ {goal} XP</Text>
            </View>
            <ProgressBar value={state.daily.xp / goal} style={{ marginTop: 8 }} />
            <T v="small" style={{ marginTop: 8 }}>{state.daily.goalHit ? 'Meta cumprida, streak garantido' : `Faltam ${goal - state.daily.xp} XP para o streak de hoje`}</T>

            <View style={{ flexDirection: 'row', alignItems: 'baseline', marginTop: 32, marginBottom: 4 }}>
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
                <Icon name="gift" size={16} color={allMissions && !state.daily.chestOpened ? t.text : t.text3} stroke={2} />
                <Text style={{ fontFamily: fonts.bodyBold, fontSize: 14, color: allMissions && !state.daily.chestOpened ? t.text : t.text3 }}>{state.daily.chestOpened ? 'Baú aberto' : allMissions ? 'Abrir o baú' : 'Baú'}</Text>
              </Pressable>
            </View>
            {missions.map((m, i) => (
              <View key={m.id} style={{ flexDirection: 'row', alignItems: 'center', gap: 16, paddingVertical: 12, borderBottomWidth: i === missions.length - 1 ? 0 : 1, borderBottomColor: t.border }}>
                <Icon name={m.done ? 'check' : m.icon} size={20} color={m.done ? t.text3 : t.text2} stroke={2} />
                <View style={{ flex: 1, gap: 8 }}>
                  <T v="body" color={m.done ? t.text3 : t.text}>{m.title}</T>
                  <ProgressBar value={m.value / m.target} />
                </View>
                <Text style={[{ fontFamily: fonts.bodyBold, fontSize: 14, color: t.text2, minWidth: 36, textAlign: 'right' }, tnum]}>{m.value}/{m.target}</Text>
              </View>
            ))}
          </View>
        </Appear>

        <MilestoneCard style={{ marginTop: 40 }} />
        {/* WEEKLY CHALLENGE + LAST WEEK */}
        <Appear delay={125}>
          <WeeklyChallengeCard style={{ marginTop: 40 }} />
          <WeeklyChestCard style={{ marginTop: 24 }} />
          {!state.settings.compactHome ? <WeeklyPlanCard style={{ marginTop: 40 }} /> : null}
          {!state.settings.compactHome && state.lastWeek && new Date().getDay() >= 1 && new Date().getDay() <= 2 ? <WeeklySummaryCard week={state.lastWeek} style={{ marginTop: 40 }} /> : null}
        </Appear>

        {!state.settings.compactHome ? (
          <>
        {/* PHRASE OF THE DAY */}
        <Appear delay={140}>
          <View style={{ marginTop: 40, paddingTop: 24, borderTopWidth: 1, borderTopColor: t.border }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
              <T v="label" style={{ flex: 1 }}>Frase do dia</T>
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
                  <Pressable onPress={() => setReveal(true)} accessibilityRole="button" hitSlop={8} style={{ marginTop: 4, minHeight: 36, justifyContent: 'center', alignSelf: 'flex-start' }}>
                    <Text style={{ fontFamily: fonts.bodyBold, color: t.text2, textDecorationLine: 'underline' }}>Ver a tradução</Text>
                  </Pressable>
                )}
              </View>
              <AudioButton text={phrase.fr} size={48} />
            </View>
            <Pressable onPress={() => router.push({ pathname: '/practice/[mode]', params: { mode: 'wordquiz' } })} accessibilityRole="button" style={{ marginTop: 16, minHeight: 48, flexDirection: 'row', alignItems: 'center', gap: 8 }}>
              <Icon name={state.daily.wordQuiz ? 'check' : 'sparkles'} size={18} color={t.text2} />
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
          const color = null;
          const prog = unitProgress(state, unit);
          const unitLocked = unit.number > state.unlockedUnit;
          const testAvailable = !unitLocked && prog.done === prog.total;
          const lessonsNodes = [];
          unit.lessons.forEach((l, li) => {
            const st = lessonState(state, unit, l);
            lessonsNodes.push(
              <Node
                key={l.id}
                index={li + 1}
                lesson={l}
                status={st}
                color={color}
                offset={offsets[(li * 2) % offsets.length] * 0.9}
                stars={state.lessons[l.id]?.stars}
                needsReview={st === 'done' && (dueByLesson[l.id] || 0) >= 2}
                onPress={() => {
                  if (st === 'locked') return setLockedInfo(unitLocked ? `Passe no teste da unidade ${unit.number - 1} para liberar esta unidade — ou faça o teste para pular!` : 'Complete a lição anterior para liberar esta.');
                  router.push({ pathname: '/lesson/[id]', params: { id: l.id } });
                }}
              />
            );
            if (li === 2) {
              const cid = unit.id + '-c1';
              const avail = unit.lessons.slice(0, 3).every((x) => state.lessons[x.id]?.done);
              lessonsNodes.push(
                <ChestNode key={cid} open={!!state.chests[cid]} available={avail} offset={offsets[(li * 2 + 1) % offsets.length] * 0.9} onPress={() => (avail ? openChest(cid) : setLockedInfo('Complete as 3 primeiras lições da unidade para abrir este baú 🎁'))} />
              );
            }
          });
          const culture = CULTURE[ui % CULTURE.length];
          return (
            <View key={unit.id} onLayout={(e) => (unitY.current[unit.id] = e.nativeEvent.layout.y)} style={{ marginTop: 32 }}>
              <Tap
                onPress={() => router.push({ pathname: '/unit/[id]', params: { id: unit.id } })}
                scaleTo={0.99}
                accessibilityLabel={`Guia da unidade ${unit.number}, ${unit.title}, ${prog.done} de ${prog.total} lições${unitLocked ? ', bloqueada' : ''}`}
                style={{ paddingTop: ui ? 24 : 8, borderTopWidth: ui ? 1 : 0, borderTopColor: t.border, flexDirection: 'row', alignItems: 'flex-end', gap: 12 }}>
                <View style={{ flex: 1, gap: 2 }}>
                  <T v="label" style={tnum}>{LEVEL_INFO[unit.level].name} · Unidade {unit.number}</T>
                  <T v="h2" color={unitLocked ? t.text3 : t.text}>{unit.title}</T>
                  <T v="small" style={tnum}>{unit.pt} · {prog.done}/{prog.total} lições</T>
                </View>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4, minHeight: 44 }}>
                  {unitLocked ? <Icon name="lock" size={16} color={t.text3} /> : null}
                  <Text style={{ fontFamily: fonts.bodyBold, fontSize: 14, color: t.text2 }}>Guia</Text>
                  <Icon name="chevron" size={16} color={t.text3} />
                </View>
              </Tap>
              <View style={{ paddingVertical: 16 }}>{lessonsNodes}</View>
              {/* unit test */}
              <View style={{ alignItems: 'center', marginBottom: 8 }}>
                <Tap
                  onPress={() => router.push({ pathname: '/practice/[mode]', params: { mode: 'test', unit: unit.id } })}
                  style={{ flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 16, paddingVertical: 12, borderRadius: radius.md, borderWidth: 1, borderColor: testAvailable && !prog.tested ? t.text : t.borderStrong }}
                >
                  <Icon name={prog.tested ? 'trophy' : 'target'} size={20} color={t.text2} stroke={2} />
                  <View>
                    <T v="bodyBold">{prog.tested ? `Unidade concluída · ${state.unitTests[unit.id]}%` : 'Teste da unidade'}</T>
                    <T v="caption">{prog.tested ? 'Refazer para melhorar' : unitLocked ? 'Passe para pular direto pra cá' : testAvailable ? 'Pronto para o teste!' : 'Ou faça agora para pular'}</T>
                  </View>
                </Tap>
              </View>
              {/* culture note */}
              {!unitLocked ? (
                <View style={{ marginTop: 24, paddingLeft: 16, borderLeftWidth: 2, borderLeftColor: t.borderStrong }}>
                  <T v="label">Nota cultural</T>
                  <T v="bodyBold" style={{ marginTop: 2 }}>{culture.title}</T>
                  <T v="small" style={{ marginTop: 4 }}>{culture.text.replace(/\*/g, '')}</T>
                </View>
              ) : null}
            </View>
          );
        })}
          </>
        ) : null}
      <ShareSheet visible={shareOpen} onClose={() => setShareOpen(false)} initial="dia" />
      </ScrollView>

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
          <Icon name="gift" size={44} color={t.text} stroke={1.6} />
          <T v="h2" center>Baú aberto</T>
          <View style={{ flexDirection: 'row', gap: 10, marginTop: 4 }}>
            <Chip icon="bolt" label={`+${chest?.xp || 0} XP`} color={t.goldText} bg={t.goldSoft} big />
            <Chip label={`+${chest?.coins || 0} moedas`} color={t.success} bg={t.successSoft} big />
            {chest?.freeze ? <Chip label="+1 🥐" color={t.sky} bg={t.skySoft} big /> : null}
          </View>
          {chest?.freeze ? <T v="small" center>Você ganhou um Croissant de reserva: ele protege seu streak se você perder um dia!</T> : null}
          <Button title="Pegar" onPress={() => setChest(null)} style={{ alignSelf: 'stretch', marginTop: 8 }} />
        </View>
      </Sheet>
    </View>
  );
}

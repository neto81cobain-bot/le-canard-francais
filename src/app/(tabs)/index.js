// Aprender (Le Canard 3.0, Fase 3): uma tarefa só, continuar de onde parou.
// Ordem: saudação → lição do dia (herói, único botão laranja) → meta do dia (anel) → próximas 3 lições → trilha completa.
// A trilha inteira mora em /trilha (antes ocupava ~6 telas de rolagem aqui).
import React, { useMemo } from 'react';
import { View, ScrollView, Text, Pressable } from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useStore } from '../../store';
import { useTheme, fonts, radius, tnum, type, space, fs } from '../../theme';
import { T, Tap, IconTile, Sheet } from '../../components/ui';
import Icon from '../../components/Icon';
import { DuckAvatar, autoMood } from '../../components/Duck';
import { Appear } from '../../components/extras';
import { NightCard } from '../../components/Home';
import { HostGreeting } from '../../components/Host';
import Awning from '../../components/Awning';
import { HeroLessonCard, DailyGoalRingCard, IllustrationListRow } from '../../components/kit';
import UpdateBanner, { useUpdateState, UpdatePendingBadge } from '../../components/UpdateBanner';
import NotificationPrimer from '../../components/NotificationPrimer';
import Shortcuts from '../../components/Shortcuts';
import { PhraseCard } from '../../components/Phrase';
import { DuckIllustration, MotifIcon } from '../../components/art/illustration';
import { artFor } from '../../components/art/motifs';
import { avatarOf } from '../../services/photo';
import { UNITS, lessonState, unitProgress, nextLesson } from '../../content';
import { goalXP, paceLabel, dueItems } from '../../store/logic';
import { dayKey } from '../../store/dates';
import { pl } from '../../services/plural';
import { toast } from '../../services/dialog';

const WEEKDAYS = ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado'];
const MONTHS = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
function todayLabel() {
  const d = new Date();
  return `${WEEKDAYS[d.getDay()]}, ${d.getDate()} de ${MONTHS[d.getMonth()]}`;
}

// Tema da lição → um dos 12 objetos da Onda 1 (os outros 46 chegam na Onda 2).
const THEME_OBJECT = { viagem: 'suitcase', comida: 'croissant', cidade: 'eiffel', casa: 'house', escola: 'book', natureza: 'tree' };
export const lessonObject = (l) => (l?.story ? 'book' : THEME_OBJECT[artFor(l).theme] || 'book');

// As próximas lições depois da atual (atravessa para a unidade seguinte se precisar).
function upcoming(state, next, n = 3) {
  if (!next?.unit) return [];
  const out = [];
  let started = false;
  for (const u of UNITS) {
    if (u.number < next.unit.number) continue;
    for (const l of u.lessons) {
      if (!started) { if (next.lesson ? l.id === next.lesson.id : u.id !== next.unit.id) started = true; if (next.lesson && l.id === next.lesson.id) continue; }
      if (!started) continue;
      if (state.lessons[l.id]?.done) continue;
      out.push({ unit: u, lesson: l, st: lessonState(state, u, l) });
      if (out.length >= n) return out;
    }
  }
  return out;
}

export default function Learn() {
  const { state, actions } = useStore();
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const upd = useUpdateState();
  const [explain, setExplain] = React.useState(null);
  const compact = !!state.settings.compactHome;
  const next = useMemo(() => nextLesson(state), [state.lessons, state.unitTests, state.unlockedUnit]);
  const ahead = useMemo(() => upcoming(state, next), [state.lessons, state.unlockedUnit, next]);
  const goal = goalXP(state.profile.dailyMinutes);
  const dueN = useMemo(() => dueItems(state.srs, Date.now(), 999).length, [state.srs]);
  const firstName = (state.profile.name || 'mon ami').split(' ')[0];
  const hour = new Date().getHours();
  const greet = hour < 12 ? 'Bonjour' : hour < 18 ? 'Bon après-midi' : 'Bonsoir';

  const startNext = () => {
    if (!next) return;
    if (next.test) router.push({ pathname: '/practice/[mode]', params: { mode: 'test', unit: next.unit.id } });
    else router.push({ pathname: '/lesson/[id]', params: { id: next.lesson.id } });
  };

  const duckMood = autoMood('happy', state);
  const up = next ? unitProgress(state, next.unit) : null;
  return (
    <View style={{ flex: 1, backgroundColor: t.bg }}>
      {/* HEADER (5.5): sem o nome do app (você já está nele) e sem corações (moram no exercício).
          Contadores COM rótulo ("6 dias", "1.340 XP"); toque explica o sistema em 2 linhas. Avatar à direita → Perfil. */}
      <View style={{ paddingTop: insets.top + 8, paddingHorizontal: 20, paddingBottom: 8, backgroundColor: t.bg, flexDirection: 'row', alignItems: 'center', gap: 8 }}>
        <View style={{ flex: 1, flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
          {[
            { id: 'streak', icon: 'flame', label: pl(state.streak.count, 'dia', 'dias'), c: state.streak.lastDay === dayKey() ? t.streak : t.text3, a11y: `Ofensiva: ${pl(state.streak.count, 'dia seguido', 'dias seguidos')}` },
            { id: 'xp', icon: 'bolt', label: `${state.xp.toLocaleString('pt-BR')} XP`, c: t.xp, a11y: `${state.xp} XP` },
          ].filter((p) => (p.id === 'streak' ? state.streak.count > 0 : state.xp > 0)).map((p) => ( // zero nunca vira número de destaque
            <Pressable key={p.id} onPress={() => setExplain(p.id)} accessibilityRole="button" accessibilityLabel={`${p.a11y}. Toque para entender`}
              style={{ flexDirection: 'row', alignItems: 'center', gap: 6, height: 36, paddingHorizontal: 12, borderRadius: radius.pill, backgroundColor: t.surface, borderWidth: 1, borderColor: t.hairline }}>
              <Icon name={p.icon} size={16} color={p.c} fill={p.c} stroke={2} />
              <Text style={[{ fontFamily: fonts.bodyBold, fontSize: fs.btn, lineHeight: 20, color: t.text }, tnum]}>{p.label}</Text>
            </Pressable>
          ))}
        </View>
        <Pressable onPress={() => router.push('/(tabs)/perfil')} accessibilityRole="button" accessibilityLabel="Abrir perfil" style={{ width: 48, height: 48, alignItems: 'center', justifyContent: 'center' }}>
          <DuckAvatar size={40} photo={avatarOf(state)} mood={duckMood} />
        </Pressable>
      </View>
      <Sheet visible={!!explain} onClose={() => setExplain(null)} title={explain === 'xp' ? 'XP' : 'Ofensiva'}>
        <T v="body">{explain === 'xp'
          ? 'Seus pontos de progresso. Só sobem, nunca são gastos: cada lição e treino rende XP, que move a meta do dia, o seu nível e a divisão no Clube.'
          : `Dias seguidos com pelo menos uma lição. Hoje: ${state.streak.lastDay === dayKey() ? 'feito' : 'ainda falta'}. Recorde: ${pl(state.streak.best || 0, 'dia', 'dias')}. Um croissant da loja protege um dia sem estudo.`}</T>
      </Sheet>

      <ScrollView contentContainerStyle={{ paddingHorizontal: 20, paddingTop: 4, paddingBottom: 40 }} showsVerticalScrollIndicator={false}>
        <UpdateBanner upd={upd} />
        {/* SAUDAÇÃO + ANFITRIÃO: o pato fora de cartão ao lado do "Bonjour", e a fala que reconhece o progresso real
            antes de pedir o próximo passo. */}
        <HostGreeting
          state={state}
          goalXP={goal}
          style={{ marginTop: 4, marginBottom: 20 }}
          header={(
            <>
              <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
                <Text style={[type.eyebrow, { color: t.text3 }]}>{todayLabel()}</Text>
                <UpdatePendingBadge upd={upd} />
              </View>
              {/* Saudação Fraunces 30 (28–34), com o nome em itálico. */}
              <Text accessibilityRole="header" style={[type.greeting, { color: t.text, marginTop: 2 }]}>
                <Text accessibilityLanguage="fr-FR">{duckMood === 'sleep' ? 'Bonne nuit,' : greet + ','}</Text>{' '}
                <Text style={{ fontFamily: fonts.displayItalic }}>{firstName}</Text>
              </Text>
            </>
          )}
        />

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

        {/* LIÇÃO DO DIA: o único destaque e a única ação primária (menta) da tela */}
        {next ? (
          <Appear i={0}>
            <HeroLessonCard
              unit={`Unidade ${next.unit.number} · ${next.unit.title}`}
              title={next.test ? 'Teste da unidade' : next.lesson.title}
              meta={next.test ? 'Passe com 80% para liberar a próxima unidade' : next.lesson.goal}
              progress={up.total ? up.done / up.total : 0}
              progressLabel={up.done ? `${up.done} de ${up.total}` : `${pl(up.total, 'estação', 'estações')} até o próximo marco`}
              segments={up.total || undefined}
              art={<MotifIcon name={next.test ? 'medal' : lessonObject(next.lesson)} size={88} plate={false} />}
              cta={state.lastLessonId ? 'Continuar' : 'Começar'}
              onPress={startNext}
            />
          </Appear>
        ) : (
          <View style={{ alignItems: 'center', gap: 8, paddingVertical: 16 }}>
            <DuckIllustration mood="proud" accessory="beret" size={120} />
            <T v="h3" center>Você completou todo o curso</T>
            <T v="small" center>Continue revisando na aba Praticar para não esquecer.</T>
          </View>
        )}

        {/* REVISÃO PENDENTE (5.5): card laranja único logo abaixo da lição, com número e tempo. Sem revisão, some. */}
        {dueN ? (
          <Appear i={1}>
            <Tap onPress={() => router.push({ pathname: '/practice/[mode]', params: { mode: 'review' } })} scaleTo={0.99} accessibilityRole="button" accessibilityLabel={`${pl(dueN, 'item', 'itens')} para revisar, cerca de ${Math.max(1, Math.round(dueN / 3))} minutos. Revisar agora`}
              style={{ marginTop: 16, flexDirection: 'row', alignItems: 'center', gap: 14, minHeight: 72, padding: 16, borderRadius: radius.lg, backgroundColor: t.warnSoft, borderWidth: 1, borderColor: t.accent }}>
              <IconTile icon="refresh" size={44} tone="streak" />
              <View style={{ flex: 1 }}>
                <T v="bodyBold">{pl(dueN, 'item para revisar', 'itens para revisar')}</T>
                <T v="small" color={t.text2}>~{Math.max(1, Math.round(dueN / 3))} min · antes que você esqueça</T>
              </View>
              <Icon name="chevron" size={18} color={t.text2} />
            </Tap>
          </Appear>
        ) : null}

        {/* META DO DIA: anel de 56 + ofensiva. Toque abre as missões (Clube). */}
        <Appear i={1}>
          <DailyGoalRingCard xp={Math.min(state.daily.xp, goal)} goal={goal} minutes={state.profile.dailyMinutes || 10} pace={paceLabel(state.profile.dailyMinutes)} onAdjust={() => router.push('/settings')} streak={state.streak.count} streakToday={state.streak.lastDay === dayKey()} onPress={() => router.push('/(tabs)/praticar')} style={{ marginTop: 16 }} />
        </Appear>

        {duckMood === 'worried' ? (
          <Appear i={2}>
            <Tap onPress={() => router.push({ pathname: '/practice/[mode]', params: { mode: 'quick' } })} scaleTo={0.99} style={{ marginTop: 24, flexDirection: 'row', alignItems: 'center', gap: 16, padding: 16, borderRadius: radius.lg, backgroundColor: t.warnSoft }}>
              <IconTile icon="flame" size={44} tone="streak" />
              <View style={{ flex: 1, gap: 2 }}>
                <T v="bodyBold">Uma rodada curta fecha o dia</T>
                <T v="small" color={t.text}>Uma rodada de 5 minutos já conta para hoje.</T>
                <Text style={{ fontFamily: fonts.bodyBold, fontSize: fs.md, lineHeight: 22, color: t.link, marginTop: 4 }}>Fazer o treino de 5 min</Text>
              </View>
            </Tap>
          </Appear>
        ) : null}

        {duckMood !== 'worried' && new Date().getHours() >= 21 && state.streak.lastDay === dayKey() ? <NightCard style={{ marginTop: 24 }} /> : null}

        {/* ATALHOS EDITÁVEIS e FRASE DO DIA (8.5): o que a home antiga tinha de bom, abaixo da lição e da meta.
            "Tela inicial compacta" esconde frase do dia e "Depois desta". */}
        {/* Divisor de assinatura: o toldo separa o momento do café (saudação, lição, meta) do resto da home. */}
        <Awning variant="divider" style={{ marginTop: 32 }} />
        <Shortcuts style={{ marginTop: 24 }} />
        {!compact ? <PhraseCard style={{ marginTop: 32 }} /> : null}

        {/* PRÓXIMAS LIÇÕES: só 3, com o desenho do assunto. A trilha inteira fica a um toque. */}
        {ahead.length && !compact ? (
          <View style={{ marginTop: 32 }}>
            <Text accessibilityRole="header" style={[type.sectionTitle, { color: t.text, marginBottom: space(2) }]}>Depois desta</Text>
            {ahead.map(({ unit, lesson, st }) => (
              <IllustrationListRow
                key={lesson.id}
                art={<MotifIcon name={lessonObject(lesson)} size={48} />}
                title={lesson.title}
                subtitle={unit.id === next?.unit?.id ? lesson.goal : `Unidade ${unit.number} · ${lesson.goal || unit.title}`}
                status={st === 'locked' ? 'locked' : 'go'}
                // Cadeado diz o motivo ao tocar (5.5), em vez de não fazer nada.
                onPress={() => (st === 'locked'
                  ? toast(unit.id === next?.unit?.id ? 'Termine a lição anterior para abrir esta.' : `Termine a Unidade ${unit.number - 1} para abrir esta.`)
                  : router.push({ pathname: '/lesson/[id]', params: { id: lesson.id } }))}
              />
            ))}
          </View>
        ) : null}

        <Pressable onPress={() => router.push('/trilha')} accessibilityRole="button" accessibilityLabel="Ver a trilha completa" style={({ pressed }) => ({ marginTop: 8, minHeight: 48, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, borderRadius: radius.md, borderWidth: 1, borderColor: t.border, backgroundColor: pressed ? t.pressed : 'transparent' })}>
          <Icon name="list" size={18} color={t.link} />
          <Text style={[type.label, { color: t.link }]}>Ver a trilha completa</Text>
        </Pressable>
      </ScrollView>
      <NotificationPrimer />
    </View>
  );
}

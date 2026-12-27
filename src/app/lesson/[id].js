import React, { useMemo, useState } from 'react';
import { View, Text, ScrollView, Pressable } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useStore } from '../../store';
import { useTheme, fonts, unitColors, tnum, radius, fs } from '../../theme';
import { T, Button, Bubble, Tricolore, Hero, Eyebrow } from '../../components/ui';
import { TactileActionButton, FullEndScreen } from '../../components/kit';
import { MotifIcon, SceneIllustration, DuckIllustration } from '../../components/art/illustration';
import { CULTURE } from '../../content/extras';
import { dayKey } from '../../store/dates';
import Icon from '../../components/Icon';
import { EmotionIcon, wordArt } from '../../components/art/emotions';
import Duck from '../../components/Duck';
import { Appear, AudioButton, SpeakableText } from '../../components/extras';
import { TeachCard, Rich } from '../../components/Rich';
import Session from '../../components/Session';
import ResultView from '../../components/ResultView';
import { getLesson, getUnit, LESSONS } from '../../content';
import { UNIT_GRAMMAR } from '../../content/grammar';
import { buildLesson } from '../../engine/exercises';
import { lessonXP } from '../../store/logic';
import { speak } from '../../services/speech';
import { pl } from '../../services/plural';
import { SegmentedProgress } from '../../components/Paris';

const firstSentence = (x) => (String(x).match(/^[\s\S]*?[.!?](?=\s|$)/) || [String(x)])[0];

export default function LessonScreen() {
  const { id } = useLocalSearchParams();
  const { state, actions } = useStore();
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const lesson = getLesson(id);
  const unit = lesson ? getUnit(lesson.unitId) : null;
  const color = unit ? unitColors[(unit.number - 1) % unitColors.length] : unitColors[0];
  const already = !!state.lessons[id]?.done;
  const [phase, setPhase] = useState('intro'); // intro | teach | story | practice | result
  const [showAllWords, setShowAllWords] = useState(false);
  const [card, setCard] = useState(0);
  const [showPt, setShowPt] = useState(false);
  const [result, setResult] = useState(null);
  const [round, setRound] = useState(0);
  const [noteOpen, setNoteOpen] = useState(false);
  const [retry, setRetry] = useState(null);
  const [streakUp, setStreakUp] = useState(false); // esta lição abriu a ofensiva de hoje?

  // Distratores e opções só de lições já feitas (+ esta): nada de palavra nunca vista.
  const allSentences = useMemo(() => LESSONS.filter((l) => l.unitId === lesson?.unitId && (l.id === id || state.lessons[l.id]?.done)).flatMap((l) => l.sentences), [id]);
  const exercises = useMemo(
    () => (retry ? retry : lesson ? buildLesson(lesson, { allSentences, speak: true, unitNumber: unit.number, verbs: unit.verbs, tenses: unit.tenses }) : []),
    [id, round, retry]
  );

  if (!lesson) return null;

  // ─── INTRO ──────────────────────────────────────────────
  if (phase === 'intro') {
    return (
      <View style={{ flex: 1, backgroundColor: t.bg, paddingTop: insets.top }}>
        <View style={{ paddingHorizontal: 16, paddingVertical: 12 }}>
          <Pressable onPress={() => router.back()} hitSlop={12} accessibilityRole="button" accessibilityLabel="Sair da lição"><Icon name="close" size={24} color={t.text2} stroke={2} /></Pressable>
        </View>
        <ScrollView contentContainerStyle={{ paddingHorizontal: 20, paddingTop: 16, paddingBottom: 160 }}>
          <Appear>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
              <Tricolore />
              <Eyebrow>Unidade {unit.number} · {lesson.story ? 'História' : `Lição ${lesson.index + 1}`}</Eyebrow>
            </View>
            <Text accessibilityRole="header" accessibilityLanguage="fr-FR" style={{ fontFamily: fonts.displayItalic, fontSize: fs.hero, lineHeight: 42, letterSpacing: -0.6, color: t.text, marginTop: 10 }}>{lesson.title}</Text>
            {/* 5.1: o objetivo comunicativo em 1 linha, antes das palavras. */}
            <T v="body" color={t.text2} style={{ marginTop: 4 }}>Ao final, você vai: {String(lesson.goal || '').replace(/^./, (c) => c.toLowerCase())}</T>
          </Appear>
          <Appear delay={150}>
            <View style={{ flexDirection: 'row', alignItems: 'flex-end', gap: 10, marginTop: 24 }}>
              <Duck mood="teach" size={72} />
              <Bubble style={{ flex: 1, marginBottom: 24 }}><Rich text={lesson.intro} /></Bubble>
            </View>
          </Appear>
          {lesson.vocab.length ? (
            <Appear delay={300}>
              <Hero style={{ marginTop: 24 }} padding={16}>
                <Eyebrow color={t.heroText2}>Você vai aprender</Eyebrow>
                <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 8 }}>
                  {lesson.vocab.slice(0, showAllWords ? 99 : 4).map((v) => (
                    <Pressable key={v.fr} onPress={() => speak(v.fr)} accessibilityRole="button" accessibilityLabel={`Ouvir ${v.fr}, ${v.pt}`} style={({ pressed }) => ({ minHeight: 44, justifyContent: 'center', paddingHorizontal: 12, paddingVertical: 8, borderRadius: radius.md, backgroundColor: pressed ? t.heroChipPressed : t.heroChip })}>
                      <Text accessibilityLanguage="fr-FR" style={{ fontFamily: fonts.displayItalic, fontSize: fs.md, lineHeight: 22, color: t.heroText }}>{v.fr}</Text>
                    </Pressable>
                  ))}
                  {lesson.vocab.length > 4 && !showAllWords ? (
                    // "+N" é tocável e expande a lista (5.1).
                    <Pressable onPress={() => setShowAllWords(true)} accessibilityRole="button" accessibilityLabel={`Mostrar mais ${lesson.vocab.length - 4} palavras`} style={{ minHeight: 44, justifyContent: 'center', paddingHorizontal: 12, borderRadius: radius.pill, borderWidth: 1, borderColor: t.heroLine }}>
                      <Text style={[{ fontFamily: fonts.bodyBold, fontSize: fs.btn, lineHeight: 22, color: t.heroText2 }, tnum]}>+{lesson.vocab.length - 4}</Text>
                    </Pressable>
                  ) : null}
                </View>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 8 }}>
                  <Icon name="volume" size={16} color={t.heroText2} />
                  <Text style={{ fontFamily: fonts.bodySemi, fontSize: fs.meta, color: t.heroText2 }}>Toque numa palavra para ouvir</Text>
                </View>
              </Hero>
            </Appear>
          ) : null}
          {/* NOTE CULTURELLE: um costume francês ligado à unidade, antes de começar (contexto dá sentido à frase). */}
          {(() => {
            const c = CULTURE[(unit.number - 1) % CULTURE.length];
            return c ? (
              <Appear delay={500}>
                <View style={{ marginTop: 24, flexDirection: 'row', gap: 14, paddingHorizontal: 16, paddingTop: 14, paddingBottom: 8, borderRadius: radius.lg, backgroundColor: t.surface, borderWidth: 1, borderColor: t.hairline }}>
                  <SceneIllustration name="historia" width={64} height={64} decorative />
                  <View style={{ flex: 1, minWidth: 0 }}>
                    <Text style={{ fontFamily: fonts.bodyBold, fontSize: fs.xs, lineHeight: 16, letterSpacing: 0.8, textTransform: 'uppercase', color: t.accentText }}>Note culturelle</Text>
                    <Text style={{ fontFamily: fonts.bodyBold, fontSize: fs.md, lineHeight: 22, color: t.text, marginTop: 2 }}>{c.title}</Text>
                    {/* Recolhida em uma frase (o cartão fica em 25% da tela); "Ler tudo" abre o resto. */}
                    <Rich text={noteOpen ? c.text : firstSentence(c.text)} />
                    {!noteOpen && firstSentence(c.text) !== c.text ? (
                      <Pressable onPress={() => setNoteOpen(true)} accessibilityRole="button" accessibilityLabel={`Ler tudo: ${c.title}`} style={{ minHeight: 44, justifyContent: 'center', alignSelf: 'flex-start' }}>
                        <Text style={{ fontFamily: fonts.bodyBold, fontSize: fs.sm, color: t.link }}>Ler tudo</Text>
                      </Pressable>
                    ) : null}
                  </View>
                </View>
              </Appear>
            ) : null;
          })()}
          {already ? (
            <T v="small" style={[{ marginTop: 12 }, tnum]}>Você já fez esta lição ({state.lessons[id].best}% de acerto). Refazer ajuda a fixar.</T>
          ) : null}
        </ScrollView>
        <View style={{ position: 'absolute', left: 0, right: 0, bottom: 0, padding: 20, paddingTop: 12, paddingBottom: 20 + insets.bottom, gap: 8, backgroundColor: t.bg, borderTopWidth: 1, borderTopColor: t.hairline }}>
          {/* 5.1 P0: metadados em linha própria ACIMA do rodapé, nunca atrás do botão. */}
          <Text style={[{ fontFamily: fonts.body, fontSize: fs.meta, lineHeight: 18, color: t.text3, textAlign: 'center' }, tnum]}>
            {lesson.story ? '1 diálogo' : pl(lesson.teach.length, 'explicação', 'explicações')} · {pl(lesson.vocab.length, 'palavra', 'palavras')} · uns 5 minutos
          </Text>
          <TactileActionButton testID="kb-primary" title={lesson.story ? 'Ler a história' : 'Começar a aula'} onPress={() => setPhase(lesson.story ? 'story' : 'teach')} />
          {already ? <Button title="Pular direto para os exercícios" variant="ghost" small onPress={() => setPhase('practice')} /> : null}
        </View>
      </View>
    );
  }

  // ─── TEACH (one concept per screen) ─────────────────────
  if (phase === 'teach') {
    const c = lesson.teach[card];
    const last = card === lesson.teach.length - 1;
    return (
      <View style={{ flex: 1, backgroundColor: t.bg, paddingTop: insets.top }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 16, paddingVertical: 12 }}>
          <Pressable onPress={() => router.back()} hitSlop={12} accessibilityRole="button" accessibilityLabel="Sair da lição"><Icon name="close" size={24} color={t.text2} stroke={2} /></Pressable>
          {/* 5.2: "Aula 2 de 3" usa o mesmo progresso segmentado do exercício. */}
          <SegmentedProgress value={(card + 1) / lesson.teach.length} count={lesson.teach.length} style={{ flex: 1 }} />
        </View>
        <ScrollView contentContainerStyle={{ paddingHorizontal: 20, paddingTop: 16, paddingBottom: 160 }}>
          <Appear key={card}>
            <T v="label" style={[{ marginBottom: 8 }, tnum]}>Aula · {card + 1} de {lesson.teach.length}</T>
            <TeachCard card={c} color={color} />
            {last && lesson.vocab.length ? (
              <View style={{ marginTop: 32 }}>
                <T v="h3" style={{ marginBottom: 8 }}>Palavras novas</T>
                <View>
                  {lesson.vocab.map((v, i) => (
                    <Pressable key={v.fr} onPress={() => speak(v.fr)} accessibilityRole="button" accessibilityLabel={`Ouvir ${v.fr}, ${v.pt}`} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 56, paddingVertical: 10, borderTopWidth: i ? 1 : 0, borderTopColor: t.border }}>
                      {/* Ilustração própria da palavra (40dp, o mesmo desenho do exercício de imagem); sem desenho, só o texto. */}
                      {(() => { const a = wordArt(v); return a?.emotion ? <EmotionIcon name={a.emotion} size={40} /> : a?.motif ? <MotifIcon name={a.motif} size={40} /> : null; })()}
                      <Text accessibilityLanguage="fr-FR" style={{ flex: 1, fontFamily: fonts.displayItalic, fontSize: fs.fr, color: t.text }}>{v.fr}</Text>
                      <Text style={{ flex: 1, fontFamily: fonts.body, fontSize: fs.sm, color: t.text2 }}>{v.pt}</Text>
                      <View style={{ width: 40, height: 40, borderRadius: 20, borderWidth: 1, borderColor: t.border, alignItems: 'center', justifyContent: 'center' }}><Icon name="volume" size={18} color={t.text2} /></View>
                    </Pressable>
                  ))}
                </View>
                {lesson.sentences.length ? (
                  <View style={{ marginTop: 32 }}>
                    <T v="h3" style={{ marginBottom: 4 }}>Frases que vão aparecer</T>
                    <T v="small" style={{ marginBottom: 12 }}>Ouça antes de praticar. Toque numa palavra para ver o significado.</T>
                    <View>
                      {lesson.sentences.map((x, i) => (
                        // 5.2: card de frase — áudio 48 + frase 20 + tradução 14; o card inteiro toca a frase.
                        <Pressable key={x.fr} onPress={() => speak(x.fr)} accessibilityRole="button" accessibilityLabel={`Ouvir: ${x.fr}`} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14, marginTop: i ? 8 : 0, borderRadius: radius.lg, backgroundColor: t.surface, borderWidth: 1, borderColor: t.hairline }}>
                          <AudioButton text={x.fr} size={48} />
                          <View style={{ flex: 1 }}>
                            <SpeakableText text={x.fr} style={{ fontSize: fs.lg, lineHeight: 28 }} />
                            <Text style={{ fontFamily: fonts.body, fontSize: fs.sm, color: t.text2 }}>{x.pt}</Text>
                          </View>
                        </Pressable>
                      ))}
                    </View>
                  </View>
                ) : null}
              </View>
            ) : null}
          </Appear>
        </ScrollView>
        <View style={{ position: 'absolute', left: 0, right: 0, bottom: 0, padding: 20, paddingBottom: 20 + insets.bottom, flexDirection: 'row', gap: 10, backgroundColor: t.bg, borderTopWidth: 1, borderTopColor: t.border }}>
          {card > 0 ? <Button title="Voltar" variant="secondary" onPress={() => setCard(card - 1)} style={{ flex: 1 }} /> : null}
          <Button testID="kb-primary"
            title={last ? 'Praticar' : 'Próximo'}
            style={{ flex: 2 }}
            onPress={() => {
              if (last) {
                actions.learnWords(lesson.vocab, lesson.id);
                setPhase('practice');
              } else setCard(card + 1);
            }}
          />
        </View>
      </View>
    );
  }

  // ─── STORY (read & listen) ──────────────────────────────
  if (phase === 'story') {
    const speakers = Array.from(new Set(lesson.dialogue.map((d) => d.who)));
    return (
      <View style={{ flex: 1, backgroundColor: t.bg, paddingTop: insets.top }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 16, paddingVertical: 12 }}>
          <Pressable onPress={() => router.back()} hitSlop={12} accessibilityRole="button" accessibilityLabel="Sair da lição"><Icon name="close" size={24} color={t.text2} stroke={2} /></Pressable>
          <T v="h3" style={{ flex: 1 }}>{lesson.title}</T>
          <Pressable onPress={() => setShowPt(!showPt)} accessibilityRole="switch" accessibilityState={{ checked: showPt }} accessibilityLabel="Mostrar tradução em português" style={{ minHeight: 44, minWidth: 44, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 12, borderRadius: radius.sm, borderWidth: 1, borderColor: showPt ? t.text : t.border, backgroundColor: showPt ? t.surface2 : 'transparent' }}>
            <Text style={{ fontFamily: fonts.bodyBold, color: showPt ? t.text : t.text2, fontSize: fs.meta }}>PT</Text>
          </Pressable>
        </View>
        <ScrollView contentContainerStyle={{ paddingHorizontal: 20, paddingTop: 8, paddingBottom: 160, gap: 12 }}>
          <T v="small" style={{ marginBottom: 8 }}>Toque no alto-falante para ouvir cada fala, ou numa palavra para ouvi-la sozinha.</T>
          {lesson.dialogue.map((d, i) => {
            const right = speakers.indexOf(d.who) % 2 === 1;
            return (
              <Appear key={i} delay={Math.min(i, 8) * 50}>
                <View style={{ flexDirection: right ? 'row-reverse' : 'row', alignItems: 'flex-end', gap: 8 }}>
                  {right ? <View style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: t.surface2, alignItems: 'center', justifyContent: 'center' }}><Text style={{ fontFamily: fonts.bodyBold, fontSize: fs.md, color: t.text2 }}>{String(d.who).charAt(0)}</Text></View> : <Duck size={40} head />}
                  <View style={{ maxWidth: '78%', backgroundColor: right ? t.surface2 : t.surface, borderRadius: radius.lg, borderBottomLeftRadius: right ? 16 : 4, borderBottomRightRadius: right ? 4 : 16, padding: 12 }}>
                    <Text style={{ fontFamily: fonts.bodyHeavy, fontSize: fs.xs, color: t.text2 }}>{d.who}</Text>
                    <Text accessibilityLanguage="fr-FR" style={{ fontFamily: fonts.displayItalic, fontSize: fs.fr, lineHeight: 24, color: t.text }}>{d.fr}</Text>
                    {showPt ? <Text style={{ fontFamily: fonts.bodySemi, fontSize: fs.meta, color: t.text2, marginTop: 4 }}>{d.pt}</Text> : null}
                  </View>
                  <AudioButton text={d.fr} size={34} />
                </View>
              </Appear>
            );
          })}
        </ScrollView>
        <View style={{ position: 'absolute', left: 0, right: 0, bottom: 0, padding: 20, paddingBottom: 20 + insets.bottom, backgroundColor: t.bg, borderTopWidth: 1, borderTopColor: t.border }}>
          <Button testID="kb-primary" title="Responder perguntas" onPress={() => { actions.learnWords(lesson.vocab, lesson.id); setPhase('practice'); }} />
        </View>
      </View>
    );
  }

  // ─── PRACTICE ───────────────────────────────────────────
  if (phase === 'practice') {
    return (
      <Session
        key={round + (retry ? 'r' : '')}
        exercises={exercises}
        color={color.main}
        grammarId={UNIT_GRAMMAR[unit?.number]}
        kind={retry ? 'retry' : 'lesson'}
        onFinish={(r) => {
          if (!retry) setStreakUp(state.streak.lastDay !== dayKey());
          const xp = retry ? Math.max(3, r.correct) : lessonXP({ correct: r.correct, total: r.total, perfect: r.perfect, comboBest: r.bestCombo });
          actions.finishSession({ lessonId: retry ? null : lesson.id, correct: r.correct, total: r.total, seconds: r.seconds, xp, perfect: !retry && r.perfect, kind: retry ? 'review' : 'lesson' });
          setResult({ ...r, xp });
          setPhase('result');
        }}
      />
    );
  }

  // ─── SEQUÊNCIA (pico-fim do dia) ────────────────────────
  // Só aparece quando esta lição abriu a ofensiva de hoje. À noite, a cena da bandeira no morro sob as estrelas.
  if (phase === 'streak') {
    const n = state.streak.count;
    const night = new Date().getHours() >= 18;
    const milestone = [7, 30, 100, 365].includes(n);
    return (
      <FullEndScreen
        art={night ? <SceneIllustration name="noite" width={180} height={200} decorative /> : <DuckIllustration mood="streak" sceneTheme="paris" size={200} />}
        line={[{ t: 'Dia novo na conta. ' }, { t: 'On continue !', fr: true }]}
        hero={{ from: Math.max(0, n - 1), to: n, label: `Ofensiva de ${pl(n, 'dia', 'dias')}` }}
        eyebrow={milestone ? 'Marco atingido' : night ? 'Bonne nuit' : 'Ofensiva'}
        title={n === 1 ? '1 dia de ofensiva' : `${pl(n, 'dia', 'dias')} seguidos`}
        subtitle={night ? 'Você fechou o dia antes de dormir. Amanhã, uma lição já mantém a sequência.' : 'Amanhã, uma lição já mantém a sequência.'}
        stats={state.streak.best > n ? [{ label: 'Recorde', value: String(state.streak.best) }] : []}
        cta="Continuar"
        onPress={() => router.back()}
      />
    );
  }

  // ─── RESULT ─────────────────────────────────────────────
  const r = result;
  const pct = Math.round((r.correct / r.total) * 100);
  const title = r.perfect ? 'Sans faute !' : pct >= 80 ? 'Lição concluída!' : pct >= 50 ? 'Bom trabalho!' : 'Continue praticando!';
  const subtitle = r.perfect
    ? 'Nenhum erro! Você ganhou bônus de XP.'
    : r.wrong > 0
      ? `${r.wrong === 1 ? 'A questão que você errou voltará' : `As ${pl(r.wrong, 'questão', 'questões')} que você errou voltarão`} na revisão, para fixar.`
      : 'Excelente! Siga para a próxima.';
  const acts = [
    { title: 'Continuar', icon: 'chevron', onPress: () => (streakUp ? setPhase('streak') : router.back()) },
  ];
  if (r.wrongList.length) acts.push({ title: `Revisar meus ${pl(r.wrongList.length, 'erro', 'erros')}`, icon: 'refresh', onPress: () => { setRetry(r.wrongList); setRound(round + 1); setPhase('practice'); } });
  if (lesson.bank) acts.push({ title: 'Treino extra com mais questões', icon: 'dumbbell', onPress: () => router.replace({ pathname: '/practice/[mode]', params: { mode: 'bank', key: lesson.bank } }) });
  return (
    <ResultView
      title={title}
      subtitle={subtitle}
      xp={r.xp}
      correct={r.correct}
      total={r.total}
      seconds={r.seconds}
      bestCombo={r.bestCombo}
      passed={pct >= 50}
      words={retry ? [] : lesson.vocab}
      actions={acts}
    />
  );
}

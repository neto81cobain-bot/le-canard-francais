// Runs a sequence of exercises: progress, checking, feedback, retries, hearts, combo, timer.
import React, { useEffect, useRef, useState } from 'react';
import { View, Text, Pressable, ScrollView, Animated, BackHandler, Keyboard, AccessibilityInfo } from 'react-native';
import { Alert, toast } from '../services/dialog';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useStore } from '../store';
import { useTheme, fonts, tnum, radius, elevation, fs, motion } from '../theme';
import { a11y } from '../services/a11y';
import { T, Button, ProgressBar, Chip, Sheet } from './ui';
import { SegmentedProgress } from './Paris';
import Icon from './Icon';
import Duck from './Duck';
import { useShake, SpeedChip, Appear } from './extras';
import { ImageEx, McqEx, TranslateEx, BuildEx, ListenEx, FillEx, MatchEx, DialogueEx, SpeakEx, ConjugateEx, WriteEx, PairsEx, TrueFalseEx } from './Exercises';
import { checkTyped, checkSentence, normalize, snapshot } from '../engine/exercises';
import { fx } from '../services/feedback';
import { speak, stopSpeaking } from '../services/speech';
import { GRAMMAR } from '../content/grammar';

const GRAMMAR_BY_ID = Object.fromEntries(GRAMMAR.map((g) => [g.id, g]));
// Tipos de exercício em que o erro costuma ser de gramática (não de vocabulário)
const RULE_TYPES = ['fill', 'build', 'translate', 'write', 'fixerror', 'listenfill', 'conjugate'];
import { ExerciseBoundary } from './ErrorBoundary';
import { useKeyboardOverlap, scrollFocusedIntoView } from './keyboard';
import { pl } from '../services/plural';

const PRAISE = ['Magnifique !', 'Très bien !', 'Parfait !', 'Bravo !', 'Excellent !', 'Super !', 'Génial !', 'Bien joué !'];
const COMFORT = ['Pas de panique !', 'Presque !', 'Courage !', 'On continue !', 'Quase lá!'];
// Fala → escuta + escrita (mesma frase, sem microfone).
function toListen(e) {
  return { ...e, type: 'listen', answer: e.fr, long: String(e.fr || '').split(/\s+/).length > 3 };
}
const rand = (a) => a[Math.floor(Math.random() * a.length)];
// Elogio sem repetir na mesma sessão (5.4): baralho embaralhado, refeito só quando acaba.
function makeDeck(list) {
  let deck = [];
  return () => {
    if (!deck.length) deck = list.slice().sort(() => Math.random() - 0.5);
    return deck.pop();
  };
}

function grade(ex, value) {
  switch (ex.type) {
    case 'image':
    case 'mcq':
    case 'translate':
      return { ok: value === ex.answer };
    case 'build': {
      const got = (value || []).map((v) => v.w).join(' ');
      return { ok: normalize(got) === normalize(ex.answer) };
    }
    case 'listen':
      return ex.long ? checkSentence(value, ex.answer) : checkTyped(value, ex.answer);
    case 'fill':
      return checkTyped(value, ex.answer);
    case 'write':
      return checkSentence(value, ex.answer);
    case 'pairs':
    case 'truefalse':
      return { ok: value === ex.answer };
    case 'conjugate': {
      if (ex.choice) return { ok: value === ex.answer };
      let v = String(value || '').trim();
      // accept the answer typed together with the subject
      const subj = ex.subject.replace(/^que |^qu'/, '').replace('il/elle', '(il|elle)').replace('ils/elles', '(ils|elles)');
      v = v.replace(new RegExp('^(que |qu\'|qu’)?' + subj.replace("'", "['’]") + '\\s*', 'i'), '').replace(/\s*!$/, '');
      return checkTyped(v, ex.answer, ex.alternatives || []);
    }
    case 'dialogue': {
      const ok = (value || []).every((l, i) => l.id === i) && (value || []).length === ex.lines.length;
      return { ok };
    }
    default:
      return { ok: false };
  }
}

function hasValue(ex, v) {
  if (ex.type === 'build') return (v || []).length > 0;
  if (ex.type === 'dialogue') return (v || []).length === ex.lines.length;
  if (ex.type === 'listen' || ex.type === 'fill' || ex.type === 'conjugate' || ex.type === 'write') return !!(v || '').trim();
  return v != null;
}

function correctText(ex) {
  if (ex.type === 'image') {
    const o = ex.options.find((x) => x.fr === ex.answer);
    return `${ex.answer} = ${o?.pt || ''}`;
  }
  if (ex.type === 'dialogue') return ex.lines.map((l, i) => `${i + 1}. ${l.fr}`).join('\n');
  if (ex.type === 'build') return ex.item.fr;
  if (ex.type === 'conjugate') return ex.full;
  if (ex.type === 'truefalse') return ex.answer === 'V' ? 'Verdadeiro' : 'Falso';
  if (ex.type === 'pairs') {
    const o = ex.options.find((x) => x.fr === ex.answer);
    return `${ex.answer} (${o?.pt || ''})`;
  }
  return ex.answer;
}

function explanation(ex) {
  if (ex.why) return ex.why;
  if (ex.type === 'pairs') return ex.tip ? `${ex.groupTitle}: ${ex.tip}` : '';
  if (ex.type === 'write') return ex.item ? `“${ex.item.fr}” = ${ex.item.pt}` : '';
  if (ex.type === 'build' || ex.type === 'listen' || ex.type === 'translate') return ex.item ? `“${ex.item.fr}” = ${ex.item.pt}` : '';
  if (ex.type === 'mcq' && ex.item) return `${ex.item.fr} = ${ex.item.pt}`;
  return '';
}

function audioFor(ex) {
  if (ex.item?.fr) return ex.item.fr;
  if (ex.type === 'fill') return ex.prompt.replace('___', ex.answer);
  if (ex.type === 'pairs') return ex.answer;
  if (ex.type === 'mcq' && ex.prompt.includes('___')) return ex.prompt.replace('___', ex.answer).replace(/\(.*?\)/g, '');
  return null;
}

// "+1 XP" em âmbar que sobe 20dp e some em 600 ms, sem bloquear o próximo toque (PDF: celebração de acerto).
// Com "reduzir movimento", fica parado no estado final legível.
function XpPop() {
  const t = useTheme();
  const v = useRef(new Animated.Value(a11y.reduceMotion ? 1 : 0)).current;
  useEffect(() => {
    if (a11y.reduceMotion) return;
    Animated.timing(v, { toValue: 1, duration: 600, easing: motion.enter, useNativeDriver: true }).start();
  }, []);
  return (
    <Animated.Text accessibilityElementsHidden importantForAccessibility="no" style={[{ position: 'absolute', top: -14, alignSelf: 'center', fontFamily: fonts.stat, fontSize: fs.md, color: t.xpText }, tnum, a11y.reduceMotion ? null : { opacity: v.interpolate({ inputRange: [0, 0.6, 1], outputRange: [1, 1, 0] }), transform: [{ translateY: v.interpolate({ inputRange: [0, 1], outputRange: [0, -20] }) }] }]}>+1 XP</Animated.Text>
  );
}

export default function Session({ exercises: initial, title, kind = 'lesson', timed = false, onFinish, color, grammarId }) {
  const { state, actions } = useStore();
  const t = useTheme();
  const insets = useSafeAreaInsets();
  // Sem microfone (negado antes), as falas viram escuta + escrita desde o começo (5.7).
  const [queue, setQueue] = useState(() => (state.settings.micDenied ? initial.map((e) => (e.type === 'speak' ? toListen(e) : e)) : initial));
  const [idx, setIdx] = useState(0);
  // O modal de sair é registrado uma vez (BackHandler): lê o progresso atual por ref.
  const idxRef = useRef(0);
  const nextPraise = useRef(makeDeck(PRAISE));
  const [reportOpen, setReportOpen] = useState(false);
  const [sheetH, setSheetH] = useState(300);
  const totalRef = useRef(initial.length);
  idxRef.current = idx;
  useEffect(() => { fx.newScreen(); }, [idx]); // cada questão é uma tela nova para o teto de vibrações
  totalRef.current = queue.length;
  const [value, setValue] = useState(null);
  const [result, setResult] = useState(null); // { ok, note }
  const [combo, setCombo] = useState(0);
  const [noHearts, setNoHearts] = useState(false);
  const [timeLeft, setTimeLeft] = useState(timed ? 90 : 0);
  const [shakeStyle, shake] = useShake();
  const stats = useRef({ correct: 0, wrong: 0, total: 0, bestCombo: 0, start: Date.now(), wrongList: [], retried: new Set() });
  const finished = useRef(false);
  const maxProgress = useRef(0);
  const heartsOn = state.settings.hearts && kind !== 'review' && !timed;
  const wrap = useRef(null);
  const sv = useRef(null);
  const svOffset = useRef(0);
  const kb = useKeyboardOverlap(wrap, (kbTop) => scrollFocusedIntoView(sv, svOffset, kbTop, 110));

  useEffect(() => {
    actions.set({ inLesson: true });
    actions.startSession();
    return () => {
      stopSpeaking();
      actions.set({ inLesson: false });
    };
  }, []);

  const quit = () => {
    // Custo real, com números (5.4). Primário = continuar; "Sair" vira texto vermelho (DialogHost).
    const done = Math.min(idxRef.current, totalRef.current);
    Alert.alert('Sair da lição?', `Você perde o progresso desta lição (${done} de ${pl(totalRef.current, 'questão', 'questões')}).`, [
      { text: 'Continuar estudando', style: 'cancel' },
      { text: 'Sair', style: 'destructive', onPress: () => router.back() },
    ]);
    return true;
  };
  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', quit);
    return () => sub.remove();
  }, []);

  // Timer for timed mode
  useEffect(() => {
    if (!timed) return;
    const id = setInterval(() => setTimeLeft((s) => s - 1), 1000);
    return () => clearInterval(id);
  }, [timed]);
  useEffect(() => {
    if (timed && timeLeft <= 0) finish();
  }, [timeLeft]);

  const ex = queue[idx];

  const finish = () => {
    if (finished.current) return;
    finished.current = true;
    stopSpeaking();
    const s = stats.current;
    onFinish({
      correct: s.correct,
      wrong: s.wrong,
      total: Math.max(1, s.total),
      bestCombo: s.bestCombo,
      seconds: Math.round((Date.now() - s.start) / 1000),
      perfect: s.wrong === 0 && s.total > 0,
      wrongList: s.wrongList,
    });
  };

  const advance = () => {
    stopSpeaking();
    setResult(null);
    setValue(null);
    if (idx + 1 >= queue.length) finish();
    else setIdx(idx + 1);
  };

  const record = (ok, note, extra = {}) => {
    const s = stats.current;
    const isRetry = s.retried.has(idx);
    if (!isRetry) {
      s.total += 1;
      if (ok) s.correct += 1;
      else s.wrong += 1;
    }
    const newCombo = ok ? combo + 1 : 0;
    setCombo(newCombo);
    s.bestCombo = Math.max(s.bestCombo, newCombo);
    const speakFirst = ex.type === 'speak' && !isRetry;
    actions.recordAnswer({ item: ex.item, correct: ok, combo: newCombo, kind: ex.type === 'listen' || ex.listen ? 'listen' : ex.type, noPenalty: speakFirst || extra.noPenalty });
    const rule = ex.rule || (grammarId && RULE_TYPES.includes(ex.type) ? grammarId : null);
    if (rule) actions.ruleTally(rule, ok);
    if (!ok) {
      if (!isRetry) s.wrongList.push(ex);
      if (ex.type !== 'match' && ex.type !== 'speak') actions.addMistake(snapshot(ex));
      // Wrong answers come back once at the end of the session
      // Fala errada também volta no fim (5.13), sem custar vida na primeira vez.
      if (!isRetry && ex.type !== 'match' && !timed) {
        setQueue((q) => {
          const nq = [...q, ex];
          s.retried.add(nq.length - 1);
          return nq;
        });
      }
      if (heartsOn && !speakFirst && state.hearts.count - 1 <= 0) setTimeout(() => setNoHearts(true), 600);
    } else if (ex.fromMistake) {
      actions.clearMistake(ex.fromMistake);
    }
    if (ok) { fx.correct(); actions.prepayXP(1); }
    else { fx.wrong(); shake(); }
    const a = audioFor(ex);
    if (a && ok && state.settings.autoAudio && !timed) setTimeout(() => speak(a), 250);
    if (timed) {
      setResult({ ok, note, flash: true });
      setTimeout(advance, ok ? 350 : 900);
    } else {
      setResult({ ok, note, praise: ok ? nextPraise.current() : rand(COMFORT), ...extra });
    }
  };

  const check = () => {
    Keyboard.dismiss();
    const g = grade(ex, value);
    record(g.ok, g.note, g.words ? { words: g.words } : {});
  };

  useEffect(() => {
    if (!result || !ex) return;
    const msg = result.ok ? `Certo. ${result.praise || ''}` : `Ainda não. Resposta certa: ${correctText(ex)}`;
    try { AccessibilityInfo.announceForAccessibility(msg); } catch {}
  }, [result]);

  if (!ex) return null;
  // Questões erradas voltam para o fim da fila; a barra nunca anda para trás.
  const progress = Math.max(maxProgress.current, (idx + (result ? 1 : 0)) / queue.length);
  maxProgress.current = progress;
  const locked = !!result;
  const selfGraded = ex.type === 'match' || ex.type === 'speak';
  const autoAudio = state.settings.autoAudio;

  // In timed mode, choosing an option checks immediately
  const onChange = (v) => {
    setValue(v);
    if (timed && !result && (ex.type === 'mcq' || ex.type === 'image' || ex.type === 'translate' || (ex.type === 'conjugate' && ex.choice))) {
      const g = grade(ex, v);
      record(g.ok, g.note);
    }
  };

  const body = (() => {
    const p = { ex, value, onChange, locked, autoAudio: autoAudio && !timed };
    switch (ex.type) {
      case 'image': return <ImageEx {...p} />;
      case 'mcq': return <McqEx {...p} />;
      case 'translate': return <TranslateEx {...p} />;
      case 'build': return <BuildEx {...p} />;
      case 'listen': return <ListenEx {...p} />;
      case 'fill': return <FillEx {...p} />;
      case 'dialogue': return <DialogueEx {...p} />;
      case 'conjugate': return <ConjugateEx {...p} />;
      case 'write': return <WriteEx {...p} />;
      case 'pairs': return <PairsEx {...p} />;
      case 'truefalse': return <TrueFalseEx {...p} />;
      case 'match': return <MatchEx key={idx} ex={ex} onComplete={(ok, info) => record(ok, ok ? (info?.mistakes ? 'Só um par trocado. Quase perfeito!' : null) : 'Alguns pares trocados. Eles voltam na revisão.')} />;
      case 'speak':
        return (
          <SpeakEx
            key={idx}
            ex={ex}
            onSpoken={() => actions.addSpoken(1)}
            onNoMic={() => {
              actions.setSettings({ micDenied: true });
              setQueue((q) => q.map((e, k) => (k === idx ? toListen(e) : e)));
            }}
            onComplete={(ok, info) => record(ok, ok ? null : 'A pronúncia ainda não chegou lá. Continue treinando na aba Falar!', info)}
            onSkip={() => {
              // "Não posso falar agora" (5.3): sem punição; a questão volta uma vez no fim da sessão.
              const s = stats.current;
              if (!s.retried.has(idx)) {
                setQueue((q) => {
                  const nq = [...q, ex];
                  s.retried.add(nq.length - 1);
                  return nq;
                });
              }
              s.retried.add(idx);
              advance();
            }}
          />
        );
      default: return null;
    }
  })();

  const fbColor = result?.ok ? t.success : t.error;
  const fbBg = result?.ok ? t.successSoft : t.errorSoft;
  const audio = result ? audioFor(ex) : null;

  return (
    <View ref={wrap} style={{ flex: 1, backgroundColor: t.bg, paddingTop: insets.top }}>
      {/* TOP BAR */}
      {/* ExerciseScaffold (cap. 3): topo fixo de 56, X com alvo de 48, progresso no centro, vidas e velocidade à direita. */}
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, height: 56, paddingLeft: 4, paddingRight: 16 }}>
        <Pressable onPress={quit} accessibilityRole="button" accessibilityLabel="Sair da lição" style={{ width: 48, height: 48, alignItems: 'center', justifyContent: 'center' }}><Icon name="close" size={24} color={t.text2} stroke={2} /></Pressable>
        {timed ? (
          <View style={{ flex: 1 }}>
            <ProgressBar value={timeLeft / 90} color={timeLeft > 15 ? undefined : t.error} height={10} />
          </View>
        ) : (
          <SegmentedProgress value={progress} count={queue.length} style={{ flex: 1 }} />
        )}
        {timed ? <Chip icon="clock" label={`${Math.max(0, timeLeft)}s`} big color={timeLeft > 15 ? t.text : t.error} a11yLabel={`${Math.max(0, timeLeft)} segundos restantes`} /> : null}
        {heartsOn ? <Chip icon="heart" label={String(state.hearts.count)} big a11yLabel={`${state.hearts.count} vidas`} /> : null}
        {combo >= 3 ? <Chip icon="flame" label={`x${combo}`} big a11yLabel={`Combo de ${combo} acertos seguidos`} /> : null}
        {!timed && ['listen', 'pairs', 'speak', 'image', 'build', 'dialogue'].includes(ex.type) ? <SpeedChip /> : null}
      </View>

      <ScrollView ref={sv} onScroll={(e) => { svOffset.current = e.nativeEvent.contentOffset.y; }} scrollEventThrottle={32} contentContainerStyle={{ flexGrow: 1, paddingHorizontal: 20, paddingTop: 24, paddingBottom: 8 }} keyboardShouldPersistTaps="handled">
        {/* O exercício começa 24 abaixo do progresso e ocupa a altura toda: quem cresce é a área de resposta
            (opções, campo), não o vazio. Até o Verificar ficam 8 aqui + 16 do rodapé = 24. */}
        <Animated.View key={idx} style={[{ flexGrow: 1 }, shakeStyle]}>
          {stats.current.retried.has(idx) && ex.type !== 'speak' ? (
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 10 }}>
              <Icon name="refresh" size={14} color={t.text2} />
              <Text style={{ fontFamily: fonts.bodyBold, color: t.text2, fontSize: fs.sm, lineHeight: 20 }}>Segunda chance nesta questão</Text>
            </View>
          ) : null}
          {ex.item?.key && !state.srs?.[ex.item.key] && !stats.current.retried.has(idx) && ['image', 'mcq', 'translate', 'build', 'listen', 'write'].includes(ex.type) ? (
            <View style={{ alignSelf: 'flex-start', flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 10, paddingHorizontal: 10, height: 26, borderRadius: radius.pill, backgroundColor: t.btn.accent.bg }}>
              <Icon name="sparkles" size={13} color={t.btn.accent.fg} />
              <Text style={{ fontFamily: fonts.bodyBold, color: t.btn.accent.fg, fontSize: fs.meta, lineHeight: 18 }}>Novo para você</Text>
            </View>
          ) : null}
          <Appear key={'ap' + idx} from={10} style={{ flexGrow: 1 }}>
            <ExerciseBoundary key={'eb' + idx} color={color} onSkip={() => advance()}>{body}</ExerciseBoundary>
          </Appear>
        </Animated.View>
      </ScrollView>

      {/* Rodapé fixo: Verificar de 56 (52–56) com 16 de respiro. Com o painel de resposta aberto, vira um espaço da altura
          do painel, para o exercício encolher acima dele em vez de ficar escondido. */}
      {result && !result.flash ? (
        <View style={{ height: Math.max(0, sheetH - kb) }} />
      ) : !selfGraded && !timed ? (
        <View style={{ padding: 16, paddingBottom: kb ? 12 : 16 + insets.bottom, marginBottom: kb }}>
          <Button testID="kb-primary" title="Verificar" disabled={!hasValue(ex, value)} onPress={check} style={{ minHeight: 56, borderRadius: radius.btn }} />
        </View>
      ) : (
        <View style={{ height: insets.bottom + kb }} />
      )}

      {/* BOTTOM: check button or feedback */}

      {result && !result.flash ? (
        <Appear from={48} style={{ position: 'absolute', left: 0, right: 0, bottom: kb }}>
        <View onLayout={(e) => setSheetH(e.nativeEvent.layout.height)} accessibilityLiveRegion="polite" style={{ padding: 20, paddingTop: 24, paddingBottom: kb ? 12 : 20 + insets.bottom, backgroundColor: fbBg, borderTopLeftRadius: radius.xl, borderTopRightRadius: radius.xl, gap: 8 }}>
          {/* FeedbackSheet (cap. 3): pato INTEIRO de 56 ao lado do título, nunca cortado pela borda.
              No erro, o título é a resposta certa; o consolo vira linha pequena acima (5.4). */}
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
            <View style={{ width: 28, height: 28, borderRadius: 14, backgroundColor: result.ok ? t.btn.success.bg : t.btn.error.bg, alignItems: 'center', justifyContent: 'center' }}>
              <Icon name={result.ok ? 'check' : 'close'} size={16} color={result.ok ? t.btn.success.fg : t.btn.error.fg} stroke={2.8} />
            </View>
            {result.ok ? (
              <Text style={{ flex: 1, fontFamily: fonts.display, fontSize: fs.opt, lineHeight: 28, color: fbColor }}>{result.praise}</Text>
            ) : (
              <View style={{ flex: 1 }}>
                <T v="label" color={t.text2}>Resposta certa</T>
                <Text style={{ fontFamily: fonts.displaySemi, fontSize: fs.opt, lineHeight: 28, color: t.text, marginTop: 2 }}>{correctText(ex)}</Text>
              </View>
            )}
            <View pointerEvents="none">
              {/* Acerto: pulinho de 8dp com a asa para cima. Erro: cabeça inclinada, torcendo junto (nunca triste). */}
              <Duck size={72} hop={result.ok} mood={result.ok ? 'cheer' : 'comfort'} />
              {result.ok ? <XpPop /> : null}
            </View>
          </View>
          {/* Diff por palavra (5.3/7.6): certa em neutro/menta, diferente sublinhada em rosa — antes da resposta inteira. */}
          {result.words?.length ? (
            <View>
              <T v="label" color={t.text2}>Sua resposta</T>
              {result.words?.length ? (
                <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 4, marginTop: 6 }}>
                  {result.words.map((w, i) => (
                    <Text key={i} style={{ fontFamily: fonts.bodyBold, fontSize: fs.sm, color: w.status === 'good' ? t.success : w.status === 'close' ? t.text2 : t.error, textDecorationLine: w.status === 'good' ? 'none' : 'underline' }}>{w.display}</Text>
                  ))}
                </View>
              ) : null}
            </View>
          ) : null}
          {result.note ? <T v="small" color={t.text}>{result.note}</T> : null}
          {explanation(ex) && (!result.ok || ex.type === 'mcq' || ex.type === 'pairs' || ex.type === 'truefalse') ? (
            <View style={{ paddingLeft: 12, borderLeftWidth: 3, borderLeftColor: fbColor }}>
              <T v="small" color={t.text}>{explanation(ex).replace(/\*/g, '')}</T>
            </View>
          ) : null}
          {!result.ok && grammarId && GRAMMAR_BY_ID[grammarId] && RULE_TYPES.includes(ex.type) ? (
            <Pressable onPress={() => router.push({ pathname: '/grammar', params: { open: grammarId } })} hitSlop={6} accessibilityRole="button" style={{ alignSelf: 'flex-start', minHeight: 44, justifyContent: 'center' }}>
              <Text style={{ fontFamily: fonts.bodyBold, fontSize: fs.sm, color: t.text, textDecorationLine: 'underline' }}>Revisar a regra: {GRAMMAR_BY_ID[grammarId].title}</Text>
            </Pressable>
          ) : null}
          {/* Ouvir e Reportar como botões secundários ROTULADOS (cap. 3), não ícones soltos. */}
          <View style={{ flexDirection: 'row', gap: 8, marginTop: 2 }}>
            {audio ? (
              <Pressable onPress={() => speak(audio)} accessibilityRole="button" accessibilityLabel="Ouvir a resposta"
                style={{ flexDirection: 'row', alignItems: 'center', gap: 6, minHeight: 44, paddingHorizontal: 14, borderRadius: radius.pill, borderWidth: 1, borderColor: t.hairline }}>
                <Icon name="volume" size={18} color={t.text} />
                <Text style={{ fontFamily: fonts.bodyBold, fontSize: fs.btn, color: t.text }}>Ouvir</Text>
              </Pressable>
            ) : null}
            <Pressable onPress={() => setReportOpen(true)} accessibilityRole="button" accessibilityLabel="Reportar problema nesta questão"
              style={{ flexDirection: 'row', alignItems: 'center', gap: 6, minHeight: 44, paddingHorizontal: 14, borderRadius: radius.pill, borderWidth: 1, borderColor: t.hairline }}>
              <Icon name="flag" size={18} color={t.text} />
              <Text style={{ fontFamily: fonts.bodyBold, fontSize: fs.btn, color: t.text }}>Reportar</Text>
            </Pressable>
          </View>
          <Button testID="kb-primary" title={result.ok ? 'Continuar' : 'Entendi'} variant={result.ok ? 'success' : 'primary'} onPress={advance} style={{ marginTop: 4 }} />
        </View>
        </Appear>
      ) : null}

      {result?.flash ? (
        <Appear from={8} style={{ position: 'absolute', alignSelf: 'center', top: '40%' }}>
          <View pointerEvents="none" style={{ flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: result.ok ? t.btn.success.bg : t.btn.error.bg, borderRadius: radius.pill, paddingHorizontal: 20, paddingVertical: 12, ...elevation(t, 2), borderWidth: 0 }}>
            <Icon name={result.ok ? 'check' : 'close'} size={20} color={result.ok ? t.btn.success.fg : t.btn.error.fg} stroke={2.6} />
            <Text style={[{ fontFamily: fonts.bodyBold, fontSize: fs.fr, lineHeight: 22, color: result.ok ? t.btn.success.fg : t.btn.error.fg }, tnum]}>{result.ok ? '+1 XP' : correctText(ex)}</Text>
          </View>
        </Appear>
      ) : null}

      <Sheet visible={reportOpen} onClose={() => setReportOpen(false)} title="O que tem de errado?">
        <View style={{ gap: 8 }}>
          {[['answer', 'A resposta certa está errada'], ['audio', 'O áudio está ruim'], ['other', 'Outro problema']].map(([why, label]) => (
            <Button key={why} variant="secondary" title={label} onPress={() => {
              actions.set((s) => ({ reports: [...(s.reports || []), { ex: snapshot(ex), why, at: Date.now() }].slice(-50) }));
              setReportOpen(false);
              toast('Obrigado! Marcada para revisão.', 'success');
            }} />
          ))}
        </View>
      </Sheet>
      <Sheet visible={noHearts} onClose={() => router.back()} title="Suas vidas acabaram">
        <View style={{ alignItems: 'center', gap: 10 }}>
          <Duck mood="comfort" size={112} />
          <T v="body" center color={t.text2}>Faça uma revisão rápida para recuperar as 5 vidas, ou espere: uma volta a cada 30 minutos.</T>
          <Button title="Revisar e recuperar" onPress={() => { setNoHearts(false); router.replace({ pathname: '/practice/[mode]', params: { mode: 'review' } }); }} style={{ alignSelf: 'stretch' }} />
          <Button title="Sair" variant="ghost" onPress={() => { setNoHearts(false); router.back(); }} style={{ alignSelf: 'stretch' }} />
        </View>
      </Sheet>
    </View>
  );
}

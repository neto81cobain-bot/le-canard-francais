import React, { useMemo, useState } from 'react';
import { View, Text, ScrollView, Pressable, useWindowDimensions } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useStore } from '../../store';
import { useTheme, fonts, tnum, radius, fs } from '../../theme';
import { T, Button, Empty, Screen } from '../../components/ui';
import Icon from '../../components/Icon';
import Awning from '../../components/Awning';
import { SceneIllustration } from '../../components/art/illustration';
import Session from '../../components/Session';
import ResultView from '../../components/ResultView';
import { UNITS, LESSONS, getUnit, bankQuestions, BANK_TOPICS, LESSON_TOPICS } from '../../content';
import { buildReview, buildFromMistakes, buildUnitTest, buildBank, buildLesson, buildConjugation, shuffle, buildListening, buildWriting, buildSpeaking, buildQuick, buildVocab, buildPairsGroup, buildDictation, mistakeGroupOf, buildUnitPractice, buildMarathon, buildWordQuiz, PRACTICE_FOCUS, buildSongPractice, buildTcfPractice } from '../../engine/exercises';
import { PLACEMENT_BANK } from '../../content/placement2';
import { PLACEMENT_EXTRA } from '../../content/placement3';
// O simulado usa os dois bancos (150 + 90 questões); o teste de nivelamento continua só com o primeiro.
const TCF_BANK = [...PLACEMENT_BANK, ...PLACEMENT_EXTRA];
import { UNIT_GRAMMAR, grammarForBank } from '../../content/grammar';
import { SONGS } from '../../content/music';
import { DAILY_PHRASES } from '../../content/extras';

const dayIdxNow = () => { const d = new Date(); return Math.floor((d - new Date(d.getFullYear(), 0, 0)) / 86400000); };
import { VOCAB_THEMES } from '../../content/vocab';
import { SOUND_GROUPS } from '../../content/skills';
import { STORY_LIST } from '../../content/stories';
import { TENSES, VERBS, VERB_LEVELS, getVerb } from '../../content/verbs';
import { dueItems, weakestItems } from '../../store/logic';
import { pl } from '../../services/plural';
import { exportBackupFile } from '../../services/backup';


const MODES = {
  review: { title: 'Revisão inteligente', emoji: '🧠', mood: 'think', intro: 'Vou te mostrar o que você está quase esquecendo. Revisar na hora certa é o segredo para lembrar para sempre!' },
  mistakes: { title: 'Meus erros', emoji: '🎯', mood: 'comfort', intro: 'Errar faz parte! Vamos treinar exatamente o que você errou antes.' },
  timed: { title: 'Contra o relógio', emoji: '⏱️', mood: 'celebrate', intro: 'Você tem 90 segundos! Responda o máximo que conseguir. Acertos seguidos multiplicam seu XP.' },
  daily: { title: 'Desafio diário', emoji: '⚡', mood: 'proud', intro: 'Questões mais difíceis, misturando tudo o que você já estudou. XP em dobro hoje!' },
  test: { title: 'Teste da unidade', emoji: '🏆', mood: 'teach', intro: 'Mostre o que aprendeu! Com 80% de acerto você conclui a unidade e libera a próxima.' },
  verbs: { title: 'Treino de verbos', emoji: '🔤', mood: 'teach', intro: 'Escolha os tempos e o grupo de verbos. Digite a forma certa: o Canard aceita com ou sem o pronome.' },
  quick: { title: 'Treino de 5 minutos', emoji: '⚡', mood: 'proud', intro: 'Um pouco de tudo: revisão do que você está esquecendo, ouvido, escrita e uma frase em voz alta. Já conta para a sua ofensiva.' },
  listening: { title: 'Treino de escuta', emoji: '👂', mood: 'listen', intro: 'Sons parecidos, ditados e frases para montar de ouvido. Use fones se puder e repita em voz alta o que ouvir!' },
  writing: { title: 'Treino de escrita', emoji: '✍️', mood: 'teach', intro: 'Agora é você quem escreve! Traduza frases para o francês, complete lacunas e escreva ditados. Use a dica se travar.' },
  speaking: { title: 'Treino de pronúncia', emoji: '🗣️', mood: 'speak', intro: 'Ouça o modelo, grave sua voz e veja palavra por palavra o que saiu bem. No meio, alguns pares de sons para afinar o ouvido.' },
  vocab: { title: 'Trilha de vocabulário', emoji: '🗂️', mood: 'teach', intro: 'Imagem, som e escrita das palavras do tema. As cores ajudam: azul = masculino (le), vermelho = feminino (la).' },
  pairs: { title: 'Treino de sons', emoji: '🎧', mood: 'listen', intro: 'Ouça e escolha qual palavra foi dita. Treinar o ouvido é o primeiro passo para pronunciar bem!' },
  dictation: { title: 'Ditado longo', emoji: '📝', mood: 'listen', intro: 'Ouça a frase inteira e escreva tudo. Use o botão da tartaruga para ouvir devagar e compare palavra por palavra no final.' },
  unit: { title: 'Treino da unidade', emoji: '🎯', mood: 'teach', intro: 'Exercícios novos com o conteúdo desta unidade, focados numa habilidade. Cada rodada sorteia questões diferentes!' },
  unitbank: { title: 'Banco da unidade', emoji: '🗃️', mood: 'think', intro: 'Questões sorteadas do banco completo da unidade: cada vez sai uma combinação diferente.' },
  marathon: { title: 'Maratona', emoji: '🏃', mood: 'celebrate', intro: 'Tudo misturado, de todas as unidades que você já liberou. Vá até onde aguentar: o placar conta seus acertos seguidos!' },
  wordquiz: { title: 'Frase do dia', emoji: '💬', mood: 'teach', intro: 'Três perguntas rápidas para a frase de hoje grudar na memória.' },
  weekly: { title: 'Revisão da semana', emoji: '🗓️', mood: 'proud', intro: 'Domingo é dia de revisar tudo o que você viu na semana. Vale um baú no final!' },
  tcf: { title: 'Simulado TCF', emoji: '🎓', mood: 'think', intro: 'Questões no estilo do TCF: estruturas, leitura e escuta, tudo em francês. Depois de cada resposta você vê a correção comentada (e a transcrição do áudio).' },
  song: { title: 'Palavras da música', emoji: '🎵', mood: 'listen', intro: 'Treine as palavras-chave da música antes (ou depois) de ouvir. Quando elas aparecerem na canção, você vai reconhecer na hora!' },
  bank: { title: 'Treino por tema', emoji: '✍️', mood: 'teach', intro: 'Questões rápidas para fixar o conteúdo, com explicação em cada erro.' },
};

// Cenas: modos parecidos dividem a cena.
const INTRO_SCENE = { unitbank: 'unit', bank: 'writing', vocab: 'writing', quick: 'daily' };
// Uma frase por treino: o que acontece ali. O óbvio ("digite", "3 perguntas") saiu.
const INTRO_SHORT = {
  listening: 'Sons parecidos, ditados e frases para montar de ouvido. Com fone fica melhor.',
  writing: 'Traduza, complete lacunas e escreva ditados. Se travar, use a dica.',
  speaking: 'Ouça o modelo, grave sua voz e veja o que saiu bem.',
  verbs: 'Escolha os tempos e digite a forma certa, com ou sem o pronome.',
  marathon: 'Tudo o que você já liberou, misturado. Vá até onde aguentar.',
  test: 'Com 80% de acerto você conclui a unidade e libera a próxima.',
  dictation: 'Ouça a frase inteira e escreva. A tartaruga repete devagar.',
  pairs: 'Ouça e escolha qual das duas palavras foi dita.',
  timed: 'Responda o máximo que der em 90 segundos.',
  daily: 'Questões mais difíceis, misturando o que você já estudou.',
  unit: 'Exercícios novos desta unidade. Cada rodada sorteia questões diferentes.',
  unitbank: 'Uma combinação diferente do banco da unidade a cada vez.',
  wordquiz: 'Para a frase de hoje grudar na memória.',
  weekly: 'Tudo o que você viu na semana. Vale um baú no final.',
  tcf: 'Estruturas, leitura e escuta, tudo em francês, com correção comentada.',
  song: 'Treine antes de ouvir e reconheça na hora.',
};
// O dado real do treino (recorde, última nota, quanto já fez). Sem dado, um convite curto, diferente em cada um.
function introData(mode, state, { unit, key, n }) {
  const w = state.week || {};
  const real = (text) => ({ real: true, text });
  const best = unit && state.unitTestBest?.[unit.id];
  if (mode === 'listening' && w.listen) return real(`${pl(w.listen, 'acerto de escuta', 'acertos de escuta')} nesta semana`);
  if ((mode === 'writing' || mode === 'dictation') && w.written) return real(`${pl(w.written, 'frase escrita', 'frases escritas')} nesta semana`);
  if (mode === 'speaking' && state.stats.spoken) return real(`${pl(state.stats.spoken, 'frase falada', 'frases faladas')} até hoje`);
  if (mode === 'marathon' && state.stats.marathonBest) return real(`Seu recorde: ${pl(state.stats.marathonBest, 'acerto', 'acertos')}`);
  if (mode === 'timed' && state.stats.timedBest) return real(`Seu recorde: ${pl(state.stats.timedBest, 'acerto', 'acertos')}`);
  if (mode === 'test' && best != null) return real(best >= 80 ? `Sua melhor nota: ${best}%` : `Última melhor nota: ${best}%. Faltam ${80 - best} pontos.`);
  if (mode === 'tcf' && state.tcfBest?.[key || 'A1'] != null) return real(`Sua melhor nota: ${state.tcfBest[key || 'A1']}%`);
  if (mode === 'song' && state.songsTrained?.[key] != null) return real(`Sua última nota: ${state.songsTrained[key]}%`);
  if (mode === 'weekly' && w.xp) return real(`${w.xp} XP nesta semana`);
  if (mode === 'daily' && !state.daily.challengeDone) return real('XP em dobro hoje');
  const invite = {
    listening: 'Primeira escuta da semana?', writing: 'Que tal a primeira frase da semana?', dictation: 'Papel e lápis na mesa.',
    speaking: 'Solte a voz, ninguém está olhando.', verbs: `${n} formas para aquecer`, marathon: 'Vamos marcar o primeiro recorde?',
    timed: 'O relógio ainda não tem dono.', test: 'Primeira tentativa', pairs: `${pl(n, 'par', 'pares')} para afinar o ouvido`,
  };
  return { text: invite[mode] || pl(n, 'questão', 'questões') };
}
// No máximo 2 linhas, e só o que não é óbvio.
function introFacts(mode, state, { unit, n }) {
  if (mode === 'test' && unit) return [
    ['clock', `${pl(n, 'questão', 'questões')}, uns ${Math.max(3, Math.round(n / 3))} minutos`],
    ['refresh', 'Não passou? Revise e tente de novo, sem perder a ofensiva.'],
  ];
  if (mode === 'marathon') return [['flag', `Até ${pl(n, 'questão', 'questões')}, uns 10 minutos`]];
  if (mode === 'timed') return [['flame', 'Acertos seguidos multiplicam o XP.']];
  if (mode === 'weekly') return state.weeklyReview === state.week?.key ? [['check', 'Baú desta semana já aberto.']] : [['euro', '50 euros ao terminar']];
  if (['listening', 'writing', 'speaking', 'dictation', 'tcf'].includes(mode)) return [['clock', `${pl(n, mode === 'dictation' || mode === 'speaking' ? 'frase' : 'questão', mode === 'dictation' || mode === 'speaking' ? 'frases' : 'questões')}, uns ${Math.max(2, Math.round(n / 2.5))} minutos`]];
  return [];
}

function learnedLessons(state) {
  return LESSONS.filter((l) => state.lessons[l.id]?.done || getUnit(l.unitId).number < state.unlockedUnit);
}

export default function Practice() {
  const { mode, unit: unitId, key, verb: verbParam, tense: tenseParam, level: levelParam, group, focus, round } = useLocalSearchParams();
  const { state, actions } = useStore();
  const t = useTheme();
  const insets = useSafeAreaInsets();
  // Cartão-herói da entrada: 220 a 300dp (30% a 38% da altura); em tela larga não passa de 480.
  const win = useWindowDimensions();
  const sceneW = Math.min(480, win.width - 40);
  const sceneH = Math.round(Math.max(220, Math.min(300, win.height * (mode === 'verbs' ? 0.3 : 0.38))));
  const [phase, setPhase] = useState(mode === 'review' || mode === 'mistakes' || mode === 'bank' || mode === 'quick' || mode === 'vocab' ? 'practice' : 'intro');
  const [result, setResult] = useState(null);
  const myLevel = UNITS[Math.min(UNITS.length, state.unlockedUnit) - 1]?.level || 'A1';
  const [vSet, setVSet] = useState(verbParam ? 'one' : levelParam ? levelParam : 'top');
  const [vTenses, setVTenses] = useState(tenseParam ? [tenseParam] : ['present']);
  const cfg = MODES[mode] || MODES.review;
  const unit = unitId ? getUnit(unitId) : null;
  const bankTopic = [...BANK_TOPICS, ...LESSON_TOPICS].find((b) => b.key === key);
  const color = t.primary;

  const exercises = useMemo(() => {
    const learned = learnedLessons(state);
    // Só lições que a pessoa já fez (nada de palavra nunca vista)
    const only = new Set(Object.keys(state.lessons || {}).filter((k) => state.lessons[k]?.done));
    const pool = (learned.length ? learned : UNITS[0].lessons).flatMap((l) => [...l.vocab, ...l.sentences]);
    if (mode === 'review') {
      let items = dueItems(state.srs, Date.now(), 14);
      if (items.length < 6) items = [...items, ...weakestItems(state.srs, Date.now(), 14 - items.length).filter((w) => !items.find((i) => i.key === w.key))];
      if (!items.length) return [];
      return buildReview(items, { pool, count: 12 });
    }
    if (mode === 'mistakes') return buildFromMistakes(group ? state.mistakes.filter((m) => mistakeGroupOf(m) === group) : state.mistakes, 12);
    if (mode === 'vocab') return buildVocab(VOCAB_THEMES.find((v) => v.id === key)?.words || [], 14);
    if (mode === 'pairs') return buildPairsGroup(group, 12);
    if (mode === 'dictation') {
      const storyLines = STORY_LIST.filter((st) => st.unit <= Math.max(1, state.unlockedUnit)).flatMap((st) => st.lines.map((l) => ({ fr: l.fr, pt: l.pt, key: 's:' + l.fr })));
      return buildDictation([...pool.filter((p) => !p.isWord), ...storyLines], 8);
    }
    if (mode === 'listening') return buildListening(pool, 12);
    if (mode === 'quick') {
      let items = dueItems(state.srs, Date.now(), 5);
      if (items.length < 5) items = [...items, ...weakestItems(state.srs, Date.now(), 5 - items.length).filter((w) => !items.find((i) => i.key === w.key))];
      return buildQuick(items, pool);
    }
    if (mode === 'writing') return buildWriting(pool, (learned.length ? learned : UNITS[0].lessons).flatMap((l) => l.fill || []), 12);
    if (mode === 'speaking') return buildSpeaking(pool, 8, (learned.length ? learned : UNITS[0].lessons).flatMap((l) => l.fill || []));
    if (mode === 'test' && unit) return buildUnitTest(unit, { speak: false });
    if (mode === 'unit' && unit) return buildUnitPractice(unit, focus || 'mix', { count: 12, speak: true, only });
    if (mode === 'unitbank' && unit) return buildUnitPractice(unit, 'mix', { count: 20, speak: false, only });
    if (mode === 'marathon') return buildMarathon(UNITS.filter((u) => u.number <= Math.max(1, state.unlockedUnit)), { count: 60, only });
    if (mode === 'wordquiz') {
      const ph = DAILY_PHRASES[dayIdxNow() % DAILY_PHRASES.length];
      return buildWordQuiz({ fr: ph.fr, pt: ph.pt }, [...DAILY_PHRASES.map((d) => ({ fr: d.fr, pt: d.pt })), ...pool.filter((p) => !p.isWord)]);
    }
    if (mode === 'weekly') {
      const recent = Object.entries(state.srs || {}).map(([k, v]) => ({ ...v, key: k })).filter((x) => x.fr && Date.now() - (x.last || 0) < 7 * 86400000);
      const items = recent.length >= 6 ? recent : dueItems(state.srs, Date.now(), 20);
      const rv = buildReview(items.slice(0, 20), { pool, count: 15 });
      return rv.length >= 6 ? rv : buildMarathon(UNITS.filter((u) => u.number <= Math.max(1, state.unlockedUnit)), { count: 15, only });
    }
    if (mode === 'tcf') return buildTcfPractice(TCF_BANK, key || 'A1');
    if (mode === 'song') {
      const song = SONGS.find((x) => x.id === key);
      return song ? buildSongPractice(song, SONGS.filter((x) => x.id !== key && x.level === song.level)) : [];
    }
    if (mode === 'bank') {
      const rule = grammarForBank(key);
      return buildBank(bankQuestions(key), 15).map((e) => (rule ? { ...e, rule } : e));
    }
    if (mode === 'verbs') {
      const lvlIdx = (l) => VERB_LEVELS.indexOf(l);
      const verbs = vSet === 'one' ? [verbParam] : vSet === 'top' ? VERBS.filter((v) => v.top).map((v) => v.inf) : vSet === 'all' ? null : VERBS.filter((v) => lvlIdx(v.level) <= lvlIdx(vSet)).map((v) => v.inf);
      return buildConjugation({ verbs, tenses: vTenses, count: 15, choiceRatio: vTenses.some((x) => ['passe_compose', 'plus_que_parfait', 'futur_anterieur', 'conditionnel_passe'].includes(x)) ? 0.35 : 0.25 });
    }
    if (mode === 'timed') {
      const quiz = (learned.length ? learned : UNITS[0].lessons).flatMap((l) => l.quiz.map((q) => ({ type: 'mcq', title: 'Rápido!', prompt: q.q, answer: q.a, options: shuffle(q.o), why: q.why })));
      const bank = buildBank([...bankQuestions('avoir'), ...bankQuestions('etre'), ...bankQuestions('numbers')], 40);
      return shuffle([...quiz, ...bank]).slice(0, 60);
    }
    if (mode === 'daily') {
      const src = learned.length ? learned : UNITS[0].lessons;
      const all = src.filter((l) => !l.story).flatMap((l) => buildLesson(l, { allSentences: pool.filter((p) => !p.isWord), speak: false, unitNumber: 3 }));
      const hard = all.filter((e) => ['build', 'listen', 'fill', 'translate', 'mcq'].includes(e.type));
      return shuffle(hard).slice(0, 15);
    }
    return [];
  }, [mode, unitId, key, focus, round, vSet, vTenses.join(',')]);

  if (!exercises.length) {
    return (
      <Screen title={cfg.title}>
        {mode === 'mistakes' ? (
          <Empty fill scene="praticar" emoji="🎉" title="Mesa limpa, sem erros" text="O que escapar eu guardo aqui para você treinar." action="Voltar" onAction={() => router.back()} />
        ) : (
          <Empty fill scene="vazio" title="Café em dia, revisão também" text="Faça uma lição e eu volto na hora certa de lembrar." action="Ir para as lições" onAction={() => router.replace('/(tabs)')} />
        )}
      </Screen>
    );
  }

  if (phase === 'intro') {
    const pf = PRACTICE_FOCUS.find((f) => f.id === focus);
    const title = mode === 'unit' && pf ? `${pf.title}${round ? ' · rodada ' + round : ''}` : mode === 'verbs' && verbParam ? `Treino: ${verbParam}` : mode === 'test' ? `Teste · Unidade ${unit.number}` : mode === 'tcf' ? `Simulado TCF · ${key || 'A1'}` : mode === 'song' ? `${SONGS.find((x) => x.id === key)?.title || ''}` : mode === 'bank' ? bankTopic?.title : mode === 'pairs' && group ? `Sons: ${SOUND_GROUPS[group]?.title || group}` : cfg.title;
    return (
      <View style={{ flex: 1, backgroundColor: t.bg, paddingTop: insets.top }}>
        <View style={{ paddingHorizontal: 16, paddingVertical: 12 }}>
          <Pressable onPress={() => router.back()} hitSlop={12} accessibilityRole="button" accessibilityLabel="Sair"><Icon name="close" size={24} color={t.text2} stroke={2} /></Pressable>
        </View>
        {/* Quatro blocos (cena, título, explicação, Começar) dividem a sobra da tela por igual: em tela alta o respiro
            entra entre eles, nunca num vazio só embaixo do botão. Nada estica: cena de 220 a 300dp, botão de 56. */}
        <ScrollView contentContainerStyle={{ flexGrow: 1, justifyContent: mode === 'verbs' ? 'center' : 'space-evenly', gap: mode === 'verbs' ? 0 : 16, paddingHorizontal: 20, paddingBottom: 24 + (mode === 'verbs' ? 0 : insets.bottom) }}>
          <View style={{ width: sceneW, height: sceneH, borderRadius: radius.lg, overflow: 'hidden' }}>
            <SceneIllustration name={`treino-${INTRO_SCENE[mode] || mode}`} width={sceneW} height={sceneH} rounded={false} />
            <Awning style={{ position: 'absolute', top: 0, left: 0, right: 0 }} />
          </View>
          <View style={{ marginTop: mode === 'verbs' ? 20 : 0 }}>
          <Text accessibilityRole="header" style={{ fontFamily: fonts.display, fontSize: fs.xxl, lineHeight: 38, letterSpacing: -0.5, color: t.text }}>{title}</Text>
          {unit ? <T v="small" color={t.text2}>{unit.title} · {unit.pt}</T> : null}
          {(() => {
            const line = introData(mode, state, { unit, key, n: exercises.length });
            return <Text style={[{ fontFamily: fonts.bodyBold, fontSize: fs.md, lineHeight: 22, color: line.real ? t.xpText : t.text2, marginTop: 8 }, tnum]}>{line.text}</Text>;
          })()}
          </View>
          <View style={{ marginTop: mode === 'verbs' ? 8 : 0 }}>
          <T v="body" color={t.text}>{mode === 'song' && SONGS.find((x) => x.id === key) ? `${SONGS.find((x) => x.id === key).focus} ${INTRO_SHORT.song}` : INTRO_SHORT[mode] || cfg.intro}</T>
          {mode === 'verbs' ? (
            <View style={{ alignSelf: 'stretch', marginTop: 20, gap: 8 }}>
              <T v="label">Tempos verbais</T>
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
                {TENSES.map((x) => {
                  const on = vTenses.includes(x.id);
                  return (
                    <Toggle key={x.id} on={on} label={`${x.name} · ${x.level}`} onPress={() => setVTenses(on ? (vTenses.length > 1 ? vTenses.filter((y) => y !== x.id) : vTenses) : [...vTenses, x.id])} />
                  );
                })}
              </View>
              {!verbParam ? (
                <>
                  <T v="label" style={{ marginTop: 16 }}>Verbos</T>
                  <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
                    {[['top', 'Essenciais'], ...VERB_LEVELS.map((l) => [l, 'Até ' + l]), ['all', `Todos (${VERBS.length})`]].map(([k, l]) => (
                      <Toggle key={k} on={vSet === k} label={l} onPress={() => setVSet(k)} />
                    ))}
                  </View>
                  <T v="caption">Seu nível atual: {myLevel}</T>
                </>
              ) : (
                <T v="bodyBold">Verbo: {verbParam} ({getVerb(verbParam)?.pt})</T>
              )}
            </View>
          ) : null}
          <View style={{ marginTop: 12, gap: 6 }}>
            {introFacts(mode, state, { unit, n: exercises.length }).map(([icon, l]) => (
              <View key={l} style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 8 }}>
                <Icon name={icon} size={16} color={t.icon} style={{ marginTop: 2 }} />
                <T v="small" color={t.text2} style={{ flex: 1 }}>{l}</T>
              </View>
            ))}
          </View>
          </View>
          {mode !== 'verbs' ? <Button testID="kb-primary" title="Começar" onPress={() => setPhase('practice')} style={{ minHeight: 56 }} /> : null}
        </ScrollView>
        {/* Verbos tem escolhas que rolam: aqui o Começar fica no rodapé, sempre encostado no conteúdo. */}
        {mode === 'verbs' ? (
          <View style={{ paddingHorizontal: 20, paddingTop: 12, paddingBottom: 16 + insets.bottom, borderTopWidth: 1, borderTopColor: t.hairline }}>
            <Button testID="kb-primary" title="Começar" onPress={() => setPhase('practice')} style={{ minHeight: 56 }} />
          </View>
        ) : null}
      </View>
    );
  }

  if (phase === 'practice') {
    return (
      <Session
        exercises={exercises}
        grammarId={mode === 'bank' ? grammarForBank(key) : mode === 'unit' && unit && (focus === 'grammar' || focus === 'write') ? UNIT_GRAMMAR[unit.number] : null}
        timed={mode === 'timed'}
        kind={mode === 'review' || mode === 'mistakes' ? 'review' : mode}
        color={color}
        onFinish={(r) => {
          let xp;
          if (mode === 'timed') xp = r.correct * 2 + Math.floor(r.bestCombo / 3) * 3;
          else if (mode === 'daily') xp = (r.correct * 2 + 10) * (state.daily.challengeDone ? 1 : 2);
          else if (mode === 'test') xp = r.correct * 2 + (r.correct / r.total >= 0.8 ? 30 : 0);
          else if (mode === 'weekly') xp = r.correct * 3 + (state.weeklyReview === state.week?.key ? 0 : 40);
          else xp = r.correct * 2 + 5;
          actions.finishSession({
            unitTestId: mode === 'test' ? unit.id : null,
            correct: r.correct,
            total: r.total,
            seconds: r.seconds,
            xp,
            perfect: r.perfect,
            kind: mode === 'review' || mode === 'mistakes' ? 'review' : mode,
            bankKey: mode === 'bank' ? key : null,
          });
          if (mode === 'daily') actions.set((s) => ({ daily: { ...s.daily, challengeDone: true } }));
          if (mode === 'test' && unit) actions.set((s) => ({ unitTestBest: { ...(s.unitTestBest || {}), [unit.id]: Math.max(Math.round((r.correct / r.total) * 100), (s.unitTestBest || {})[unit.id] || 0) } }));
          if (mode === 'unit' && unit) actions.set((s) => ({ unitPractice: { ...(s.unitPractice || {}), [`${unit.id}:${focus || 'mix'}:${round || 1}`]: Math.max(r.correct / r.total, (s.unitPractice || {})[`${unit.id}:${focus || 'mix'}:${round || 1}`] || 0) } }));
          if (mode === 'tcf' && key) actions.set((s) => ({ tcfBest: { ...(s.tcfBest || {}), [key]: Math.max(Math.round((r.correct / r.total) * 100), (s.tcfBest || {})[key] || 0) } }));
          if (mode === 'song' && key) actions.set((s) => ({ songsTrained: { ...(s.songsTrained || {}), [key]: Math.max(Math.round((r.correct / r.total) * 100), (s.songsTrained || {})[key] || 0) } }));
          if (mode === 'marathon') actions.set((s) => ({ stats: { ...s.stats, marathonBest: Math.max(s.stats.marathonBest || 0, r.correct) } }));
          if (mode === 'wordquiz') actions.set((s) => ({ daily: { ...s.daily, wordQuiz: true } }));
          if (mode === 'weekly') actions.set((s) => (s.weeklyReview === s.week?.key ? {} : { weeklyReview: s.week?.key, coins: s.coins + 50 }));
          if (mode === 'review' && state.settings.hearts) actions.refillHearts();
          setResult({ ...r, xp });
          setPhase('result');
        }}
      />
    );
  }

  const r = result;
  const pct = Math.round((r.correct / r.total) * 100);
  let title = 'Muito bem!';
  let subtitle = '';
  let passed = pct >= 50;
  if (mode === 'test') {
    passed = pct >= 80;
    title = passed ? 'Unidade concluída!' : 'Quase lá!';
    subtitle = passed
      ? unit.number < UNITS.length ? `A unidade ${unit.number + 1} está liberada. Bon voyage !` : 'Você completou o curso inteiro. Incroyable !'
      : `Você fez ${pct}%. Precisa de 80%. Revise as lições da unidade e tente de novo.`;
  } else if (mode === 'timed') {
    title = `${r.correct} acertos!`;
    subtitle = r.correct > (state.stats.timedBest || 0) ? 'Novo recorde pessoal!' : `Seu recorde é ${state.stats.timedBest}.`;
    passed = true;
  } else if (mode === 'review') {
    title = 'Memória refrescada!';
    subtitle = 'As palavras revisadas vão voltar daqui a mais tempo. É assim que se aprende para sempre.';
  } else if (mode === 'verbs') {
    title = pct >= 80 ? 'Conjugação afiada!' : 'Bom treino!';
    subtitle = 'As formas que você errou voltam na revisão inteligente.';
  } else if (mode === 'quick') {
    title = 'Treino feito!';
    subtitle = 'Cinco minutos por dia valem mais que uma hora por semana. À demain !';
  } else if (mode === 'listening') {
    title = pct >= 80 ? 'Ouvido de francês!' : 'Bom treino!';
    subtitle = 'Ouvir todo dia é o que faz o francês “destravar”. Volte amanhã!';
  } else if (mode === 'writing') {
    title = pct >= 80 ? 'Escrita afiada!' : 'Bom treino!';
    subtitle = 'Escrever fixa a ortografia e a gramática. Tente também o Diário!';
  } else if (mode === 'speaking') {
    title = 'Sua voz em francês!';
    subtitle = 'Repita as frases difíceis algumas vezes ao longo do dia.';
  } else if (mode === 'mistakes') {
    title = pct >= 80 ? 'Erros corrigidos!' : 'Bom treino!';
    subtitle = 'O que você acertou saiu da lista de erros.';
  }
  const acts = [{ title: 'Continuar', icon: 'chevron', onPress: () => router.back() }];
  // 7.10: sem conta (sem backup na nuvem), o fim de unidade lembra de guardar um backup em arquivo.
  if (mode === 'test' && passed && !state.auth) acts.push({ title: 'Guardar backup em arquivo', icon: 'download', onPress: () => exportBackupFile(state).catch(() => {}) });
  if (mode === 'test' && !passed) acts.push({ title: 'Ver o guia da unidade', icon: 'book', onPress: () => router.replace({ pathname: '/unit/[id]', params: { id: unit.id } }) });
  if (mode === 'verbs') acts.push({ title: 'Treinar de novo', icon: 'refresh', onPress: () => router.replace({ pathname: '/practice/[mode]', params: { mode, verb: verbParam || '', tense: vTenses[0] } }) });
  if (['listening', 'writing', 'speaking', 'quick'].includes(mode)) acts.push({ title: 'Treinar de novo', icon: 'refresh', onPress: () => router.replace({ pathname: '/practice/[mode]', params: { mode } }) });
  if (mode === 'timed' || mode === 'bank') acts.push({ title: 'Jogar de novo', icon: 'refresh', onPress: () => router.replace({ pathname: '/practice/[mode]', params: { mode, key } }) });
  return <ResultView title={title} subtitle={subtitle} xp={r.xp} correct={r.correct} total={r.total} seconds={r.seconds} bestCombo={r.bestCombo} passed={passed} actions={acts} />;
}

// Opção selecionável: contorno fino; selecionada ganha tinta e fundo levemente mais escuro.
function Toggle({ on, label, onPress }) {
  const t = useTheme();
  return (
    <Pressable onPress={onPress} accessibilityRole="checkbox" accessibilityState={{ checked: on }} style={{ minHeight: 44, paddingHorizontal: 12, justifyContent: 'center', borderRadius: radius.pill, borderWidth: 1, borderColor: on ? t.accent : t.borderStrong, backgroundColor: on ? t.accent : 'transparent' }}>
      <Text style={{ fontFamily: fonts.bodyBold, fontSize: fs.sm, color: on ? t.onAccent : t.text }}>{label}</Text>
    </Pressable>
  );
}

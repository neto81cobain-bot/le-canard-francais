// Story reader → comprehension quiz → result.
// Le Canard 3.0 (Fase 5): leitura em serifa 18/28; cada PALAVRA é tocável (ouve, mostra o significado e salva no
// Carnet de mots); a frase toca pelo alto-falante ao lado; "Imersão" esconde toda tradução.

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { View, Text, ScrollView, Pressable } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useStore } from '../../store';
import { useTheme, unitColors, type, radius, space } from '../../theme';
import { TactileActionButton } from '../../components/kit';
import { glossOf } from '../../content/glossary';
import { T, Button, Sheet, Empty, Screen } from '../../components/ui';
import Icon from '../../components/Icon';
import Session from '../../components/Session';
import ResultView from '../../components/ResultView';
import { AudioButton, SpeedChip } from '../../components/extras';
import { genderColor } from '../../content/vocab';
import { getStory } from '../../content/stories';
import { buildStoryQuiz, buildShadowing } from '../../engine/exercises';
import { speak, stopSpeaking } from '../../services/speech';

// Uma frase da história com palavras tocáveis. O balão da palavra aparece logo abaixo da frase.
function ReaderLine({ line, active, showPt, immersion, onPlay, onTogglePt, saved, onSave, isNew }) {
  const t = useTheme();
  const [tip, setTip] = React.useState(null);
  const parts = String(line.fr || '').split(/(\s+)/);
  const tapWord = (p, i) => {
    const w = p.replace(/[.,!?;:«»"“”…()]/g, '');
    if (!w) return;
    speak(w);
    setTip(tip?.i === i ? null : { i, w, g: glossOf(w) });
  };
  return (
    <View style={{ paddingVertical: space(3), paddingLeft: space(3), borderLeftWidth: 3, borderLeftColor: active ? t.accent : t.border, gap: space(1) }}>
      {line.who ? <Text style={[type.eyebrow, { color: t.text2 }]}>{line.who}</Text> : null}
      <View style={{ flexDirection: 'row', gap: space(2), alignItems: 'flex-start' }}>
        <Text accessibilityLanguage="fr-FR" style={[type.reading, { color: t.text, flex: 1 }]}>
          {parts.map((p, i) => (/\s+/.test(p) ? p : (
            // 6.6: destaque só na palavra NOVA (sublinhado pontilhado); as já vistas ficam limpas.
            <Text key={i} onPress={() => tapWord(p, i)} suppressHighlighting style={tip?.i === i ? { backgroundColor: t.warnSoft, textDecorationLine: 'underline' } : isNew && isNew(p) ? { textDecorationLine: 'underline', textDecorationStyle: 'dotted', textDecorationColor: t.link } : null}>{p}</Text>
          )))}
        </Text>
        <Pressable onPress={onPlay} accessibilityRole="button" accessibilityLabel="Ouvir a frase" hitSlop={4} style={{ width: 44, height: 44, alignItems: 'center', justifyContent: 'center', borderRadius: 22, backgroundColor: active ? t.primarySoft : 'transparent' }}>
          <Icon name="volume" size={20} color={active ? t.link : t.text2} />
        </Pressable>
      </View>
      {showPt && line.pt ? <Text style={[type.small, { color: t.text2 }]}>{line.pt}</Text> : null}
      {!immersion && line.pt && !showPt ? (
        <Pressable onPress={onTogglePt} accessibilityRole="button" accessibilityLabel="Ver a tradução desta frase" style={{ alignSelf: 'flex-start', minHeight: 48, justifyContent: 'center' }}>
          <Text style={[type.caption, { color: t.link }]}>Traduzir esta frase</Text>
        </Pressable>
      ) : null}
      {tip ? (
        <View accessibilityLiveRegion="polite" style={{ flexDirection: 'row', alignItems: 'center', gap: space(3), marginTop: space(1), padding: space(3), borderRadius: radius.md, backgroundColor: t.surface, borderWidth: 1, borderColor: t.border }}>
          <View style={{ flex: 1, minWidth: 0 }}>
            <Text accessibilityLanguage="fr-FR" style={[type.cardTitle, { color: t.text }]}>{tip.w}</Text>
            <Text style={[type.small, { color: t.text2 }]}>{tip.g || 'Sem tradução no glossário'}</Text>
          </View>
          {tip.g ? (
            <Pressable onPress={() => onSave(tip.w, tip.g)} accessibilityRole="button" accessibilityState={{ selected: saved(tip.w) }} accessibilityLabel={saved(tip.w) ? `Tirar ${tip.w} do Carnet` : `Salvar ${tip.w} no Carnet`} style={{ minHeight: 44, flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: space(3), borderRadius: radius.full, backgroundColor: saved(tip.w) ? t.primarySoft : t.surface2 }}>
              <Icon name="bookmark" size={16} color={t.link} fill={saved(tip.w) ? t.link : 'none'} />
              <Text style={[type.label, { color: t.link }]}>{saved(tip.w) ? 'Em Minhas palavras' : 'Salvar em Minhas palavras'}</Text>
            </Pressable>
          ) : null}
        </View>
      ) : null}
    </View>
  );
}
export default function StoryScreen() {
  const { id } = useLocalSearchParams();
  const story = getStory(id);
  const { state, actions } = useStore();
  // Palavras já vistas (sem artigo): o leitor sublinha só as novas.
  const known = useMemo(() => new Set(Object.keys(state.words || {}).map((w) => w.toLowerCase().replace(/^(le |la |les |l'|un |une )/, ''))), [state.words]);
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const [phase, setPhase] = useState('read');
  const [showAll, setShowAll] = useState(false);
  const [open, setOpen] = useState({});
  const [playing, setPlaying] = useState(-1);
  const [gloss, setGloss] = useState(false);
  const [immersion, setImmersion] = useState(false); // modo imersão: nenhuma tradução à vista
  const [result, setResult] = useState(null);
  const playToken = useRef(0);
  const started = useRef(Date.now());
  const quiz = useMemo(() => (story ? buildStoryQuiz(story) : []), [id]);

  useEffect(() => () => { playToken.current++; stopSpeaking(); }, []);

  if (!story) return <Screen title="História"><Empty fill emoji="📕" title="História não encontrada" action="Voltar" onAction={() => router.back()} /></Screen>;
  const color = unitColors[(story.unit - 1) % unitColors.length];

  const playLine = (i) => {
    playToken.current++;
    setPlaying(i);
    speak(story.lines[i].fr, { onDone: () => setPlaying((p) => (p === i ? -1 : p)) });
  };

  const playAll = () => {
    if (playing >= 0) {
      playToken.current++;
      stopSpeaking();
      setPlaying(-1);
      return;
    }
    const token = ++playToken.current;
    const run = (i) => {
      if (token !== playToken.current) return;
      if (i >= story.lines.length) { setPlaying(-1); return; }
      setPlaying(i);
      speak(story.lines[i].fr, { onDone: () => setTimeout(() => run(i + 1), 350) });
    };
    run(0);
  };

  if (phase === 'shadow') {
    return (
      <Session
        exercises={buildShadowing(story.lines)}
        kind="speaking"
        onFinish={(r) => {
          actions.finishSession({ correct: r.correct, total: r.total, seconds: r.seconds, xp: r.correct * 2 + 5, perfect: r.perfect, kind: 'speaking' });
          setPhase('read');
        }}
      />
    );
  }

  if (phase === 'quiz') {
    return (
      <Session
        exercises={quiz}
        kind="story"
        color={color.main}
        onFinish={(r) => {
          const pct = r.correct / Math.max(1, r.total);
          const stars = pct >= 0.95 ? 3 : pct >= 0.75 ? 2 : 1;
          const first = !state.stories?.[story.id];
          const xp = r.correct * 2 + (first ? 15 : 5);
          const seconds = Math.round((Date.now() - started.current) / 1000);
          actions.finishSession({ correct: r.correct, total: r.total, seconds, xp, perfect: r.perfect, kind: 'story' });
          actions.set((s) => ({
            stories: { ...(s.stories || {}), [story.id]: { stars: Math.max(stars, s.stories?.[story.id]?.stars || 0), at: Date.now() } },
            daily: { ...s.daily, stories: (s.daily.stories || 0) + 1 },
          }));
          setResult({ ...r, xp, pct });
          setPhase('result');
        }}
      />
    );
  }

  if (phase === 'result') {
    const r = result;
    return (
      <ResultView
        title={r.pct >= 0.75 ? 'Leitura concluída!' : 'Boa leitura!'}
        subtitle={r.pct >= 0.75 ? 'Você entendeu a história. Ler um pouco todo dia faz o vocabulário crescer sozinho.' : 'Releia a história com a tradução e tente de novo: na segunda vez fica bem mais fácil.'}
        xp={r.xp}
        correct={r.correct}
        total={r.total}
        seconds={r.seconds}
        bestCombo={r.bestCombo}
        passed
        actions={[
          { title: 'Continuar', icon: 'chevron', onPress: () => router.back() },
          { title: 'Ler de novo', icon: 'refresh', onPress: () => { setOpen({}); setShowAll(false); setPhase('read'); } },
        ]}
      />
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: t.bg, paddingTop: insets.top }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 16, paddingVertical: 10 }}>
        <Pressable onPress={() => router.back()} hitSlop={12} accessibilityRole="button" accessibilityLabel="Fechar a história"><Icon name="close" size={24} color={t.text2} stroke={2} /></Pressable>
        <View style={{ flex: 1 }} />
        <SpeedChip />
        <Pressable onPress={() => setGloss(true)} accessibilityRole="button" style={{ flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 12, minHeight: 44, borderRadius: radius.md, backgroundColor: t.surface2 }}>
          <Icon name="book" size={16} color={t.text} />
          <Text style={[type.label, { color: t.text }]}>Vocabulário</Text>
        </Pressable>
      </View>
      <ScrollView contentContainerStyle={{ padding: 20, paddingTop: 4, paddingBottom: 140 }}>
        <View style={{ gap: 8, marginBottom: 24 }}>
          <T v="label">{`${story.level} · Unidade ${story.unit}`}</T>
          <Text accessibilityRole="header" accessibilityLanguage="fr-FR" style={[type.screenTitle, { color: t.text }]}>{story.title}</Text>
          <T v="small">{story.pt}</T>
        </View>

        <View style={{ flexDirection: 'row', gap: 10, marginBottom: 16 }}>
          <Button title={playing >= 0 ? 'Parar' : 'Ouvir tudo'} icon={playing >= 0 ? 'close' : 'volume'} small variant="secondary" style={{ flex: 1 }} onPress={playAll} />
          <Button title={immersion ? 'Imersão ligada' : 'Imersão'} icon="eye" small variant={immersion ? 'primary' : 'secondary'} style={{ flex: 1 }} onPress={() => { setImmersion((x) => !x); setShowAll(false); setOpen({}); }} />
        </View>
        {!immersion ? (
          <Pressable onPress={() => setShowAll((x) => !x)} accessibilityRole="switch" accessibilityState={{ checked: showAll }} style={{ minHeight: 44, flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 4 }}>
            <Icon name="swap" size={16} color={t.link} />
            <Text style={[type.label, { color: t.link }]}>{showAll ? 'Esconder todas as traduções' : 'Mostrar todas as traduções'}</Text>
          </Pressable>
        ) : null}
        {/* 5.8: "Repita comigo" em destaque (laranja = destaque/gravação), as outras duas ações secundárias. */}
        <Button title="Repita comigo (shadowing)" icon="mic" variant="accent" style={{ marginBottom: 12 }} onPress={() => { playToken.current++; stopSpeaking(); setPlaying(-1); setPhase('shadow'); }} />
        <T v="caption" style={{ marginBottom: 10 }}>{immersion ? 'Imersão: só francês. Toque numa palavra para ouvir e ver o significado.' : 'Toque numa palavra para ouvir, ver o significado e salvar em Minhas palavras. Pontilhado = palavra nova.'}</T>

        <View style={{ gap: 4 }}>
          {story.lines.map((l, i) => (
            <ReaderLine key={i} line={l} active={playing === i} immersion={immersion} showPt={!immersion && (showAll || open[i])}
              onPlay={() => playLine(i)} onTogglePt={() => setOpen((o) => ({ ...o, [i]: true }))}
              saved={(w) => !!state.saved.find((c) => c.fr === w)} onSave={(w, g) => actions.toggleSaved({ fr: w, pt: g })}
              isNew={(p) => { const w = p.replace(/[.,!?;:«»"“”…()]/g, '').toLowerCase(); return w.length > 2 && !known.has(w); }} />
          ))}
        </View>
      </ScrollView>

      <View style={{ position: 'absolute', left: 0, right: 0, bottom: 0, padding: 20, paddingBottom: 20 + insets.bottom, backgroundColor: t.bg, borderTopWidth: 1, borderTopColor: t.border }}>
        <TactileActionButton title={`Responder perguntas (${quiz.length})`} onPress={() => { playToken.current++; stopSpeaking(); setPlaying(-1); setPhase('quiz'); }} />
      </View>

      <Sheet visible={gloss} onClose={() => setGloss(false)} title="Palavras da história">
        <View style={{ gap: 8 }}>
          {story.words.map((w) => (
            <View key={w.fr} style={{ flexDirection: 'row', alignItems: 'center', gap: 10, padding: 10, borderRadius: radius.md, backgroundColor: t.bg }}>
              <AudioButton text={w.fr.replace(/\(.*?\)/g, '')} size={34} />
              <View style={{ flex: 1 }}>
                <T v="bodyBold" color={genderColor(w.fr, t.text, t)}>{w.fr}</T>
                <T v="small">{w.pt}</T>
              </View>
              <Pressable onPress={() => actions.toggleSaved({ fr: w.fr, pt: w.pt })} hitSlop={12} accessibilityRole="button" accessibilityLabel={`Salvar ${w.fr}`}>
                <Icon name="bookmark" size={20} color={t.text} fill={state.saved.find((c) => c.fr === w.fr) ? t.text : 'none'} />
              </Pressable>
            </View>
          ))}
        </View>
        <Button title="Fechar" variant="secondary" style={{ marginTop: 14 }} onPress={() => setGloss(false)} />
      </Sheet>
    </View>
  );
}

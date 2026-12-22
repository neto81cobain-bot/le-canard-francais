import React, { useMemo, useRef, useState, useEffect } from 'react';
import { View, Text, Pressable, ScrollView } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { createAudioPlayer } from 'expo-audio';
import { useStore } from '../store';
import { useTheme, fonts, tnum, radius, fs } from '../theme';
import { LinearGradient } from 'expo-linear-gradient';
import { RecordButton, Evaluating, PronunciationResult } from '../components/Pronunciation';
import { Screen, T, Card, ProgressBar } from '../components/ui';
import Icon from '../components/Icon';
import { AudioButton, SpeakableText, SpeedChip } from '../components/extras';
import { SPEAK_PHRASES, SOUNDS } from '../content/extras';
import { SPEAK_CATEGORIES } from '../content/speakbank';
import { useRecorder } from '../services/recorder';
import MicGate from '../components/MicGate';
import AiOffBanner from '../components/AiOffBanner';
import { useHoldCelebrations } from '../components/Celebration';
import { evaluatePronunciation, aiAvailable } from '../services/ai';
import { isOnline } from '../services/net';
import { fx } from '../services/feedback';

export default function SpeakScreen() {
  const { sound, cat: catParam } = useLocalSearchParams();
  const { state, actions } = useStore();
  const t = useTheme();
  const [cat, setCat] = useState(catParam || 'mots1');
  const pool = useMemo(() => {
    const s = SOUNDS.find((x) => x.id === sound);
    if (s) return s.examples.map((e) => ({ fr: e.w, read: e.r, pt: s.title, level: 'som' }));
    if (cat === 'classic') return SPEAK_PHRASES;
    return SPEAK_CATEGORIES.find((c) => c.id === cat)?.items || SPEAK_PHRASES;
  }, [sound, cat]);
  const best = state.speakBest || {};
  const mastered = pool.filter((p) => (best[p.fr] || 0) >= 80).length;
  const [i, setI] = useState(0);
  const phrase = pool[i % pool.length];
  const [busy, setBusy] = useState(false);
  const [res, setRes] = useState(null);
  const [myUri, setMyUri] = useState(null);
  const player = useRef(null);
  const ai = aiAvailable();
  useHoldCelebrations();

  const rec = useRecorder({
    onDone: async ({ uri }) => {
      setMyUri(uri);
      // Gravou: o microfone voltou. As lições voltam a ter exercícios de fala.
      if (state.settings.micDenied) actions.setSettings({ micDenied: false });
      actions.addSpoken(1);
      if (!ai || !isOnline()) { setRes({ selfCheck: true, offline: ai }); return; }
      setBusy(true);
      try {
        const r = await evaluatePronunciation(uri, phrase);
        setRes(r);
        if (!r.silent) (r.score >= 70 ? fx.correct : fx.wrong)();
        if (!r.silent) actions.addXP(r.score >= 80 ? 5 : r.score >= 50 ? 3 : 1);
        if (!r.silent) actions.set((s0) => ({ speakBest: { ...(s0.speakBest || {}), [phrase.fr]: Math.max(r.score, (s0.speakBest || {})[phrase.fr] || 0) } }));
      } catch (e) {
        setRes(e?.offline ? { selfCheck: true, offline: true } : { error: e.message });
      } finally {
        setBusy(false);
      }
    },
  });

  useEffect(() => () => { try { player.current?.remove(); } catch {} }, []);
  const playMine = () => {
    if (!myUri) return;
    try {
      player.current?.remove();
      player.current = createAudioPlayer({ uri: myUri });
      player.current.play();
    } catch {}
  };
  const nextPhrase = () => {
    setRes(null); setMyUri(null); rec.setPhase('idle');
    // skip phrases already mastered most of the time
    let n = i + 1;
    for (let k = 0; k < pool.length; k++) {
      const p = pool[n % pool.length];
      if ((best[p.fr] || 0) < 80 || Math.random() < 0.2) break;
      n++;
    }
    setI(n);
  };

  const pct = pool.length ? mastered / pool.length : 0;
  return (
    <Screen title="Avaliação de fala" right={<SpeedChip />}>
      {!sound ? (
        <View style={{ marginBottom: 20, marginHorizontal: -20 }}>
          {/* Chips roláveis com fade na borda (não corta seco); selecionado = menta + check (5.7). */}
          <View>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 20, gap: 8 }}>
              {[...SPEAK_CATEGORIES.map((c) => [c.id, c.title, c.level]), ['classic', 'Clássicas', '']].map(([id, label, lv]) => {
                const on = cat === id;
                return (
                  <Pressable key={id} onPress={() => { setCat(id); setI(0); setRes(null); setMyUri(null); }} accessibilityRole="button" accessibilityState={{ selected: on }}
                    style={{ minHeight: 40, flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 14, borderRadius: radius.pill, backgroundColor: on ? t.primarySoft : t.surface, borderWidth: on ? 2 : 1, borderColor: on ? t.primary : t.border }}>
                    {on ? <Icon name="check" size={14} color={t.primary} stroke={2.6} /> : null}
                    <Text style={{ fontFamily: fonts.bodyBold, fontSize: fs.sm, color: on ? t.primary : t.text2 }}>{lv ? `${label} · ${lv}` : label}</Text>
                  </Pressable>
                );
              })}
            </ScrollView>
            <LinearGradient pointerEvents="none" colors={[t.bg + '00', t.bg]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={{ position: 'absolute', right: 0, top: 0, bottom: 0, width: 32 }} />
          </View>
          <View style={{ marginTop: 10, marginHorizontal: 20, gap: 6 }}>
            <ProgressBar value={pct} height={6} color={t.primary} />
            <T v="caption" style={tnum}>{mastered}/{pool.length} dominadas (nota 80+)</T>
          </View>
        </View>
      ) : null}

      <AiOffBanner what="A nota da sua pronúncia" style={{ marginBottom: 16 }} />
      {/* O card da palavra cumpre o papel antes de gravar; no resultado ele sai (5.14) e a palavra aparece uma vez. */}
      {!res ? (
        <Card style={{ gap: 10, padding: 20 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 16 }}>
            <AudioButton text={phrase.fr} size={56} />
            <AudioButton text={phrase.fr} size={44} slow />
            <View style={{ flex: 1 }} />
            <Text style={[{ fontFamily: fonts.bodyBold, color: t.text2, fontSize: fs.meta }, tnum]}>{(i % pool.length) + 1} de {pool.length}</Text>
          </View>
          <SpeakableText text={phrase.fr} style={{ fontSize: fs.prompt, lineHeight: 38 }} />
          {phrase.read ? <Text style={{ fontFamily: fonts.bodyBold, fontSize: fs.btn, color: t.text2 }}>Leia: {phrase.read}</Text> : null}
          <T v="small">{phrase.pt}</T>
        </Card>
      ) : null}

      <View style={{ alignItems: 'center', marginTop: 24, gap: 14 }}>
        {busy ? (
          <Evaluating />
        ) : res ? (
          <PronunciationResult
            res={res}
            fr={phrase.fr}
            myUri={myUri}
            onPlayMine={playMine}
            onRetry={() => { setRes(null); rec.setPhase('idle'); }}
            onNext={nextPhrase}
            onSkipNoScore={nextPhrase}
            nextLabel="Próxima"
          />
        ) : (
          <>
            <RecordButton rec={rec} idleLabel="Toque para gravar" />
            <MicGate rec={rec} />
          </>
        )}
      </View>
    </Screen>
  );
}

import React, { useMemo, useRef, useState } from 'react';
import { View, Text, Animated, Pressable } from 'react-native';
import { useStore } from '../store';
import { useTheme, fonts, radius, fs } from '../theme';
import Icon from '../components/Icon';
import { Screen, T, Button, Empty, Chip } from '../components/ui';
import { AudioButton, SpeedChip } from '../components/extras';
import { genderColor, VOCAB_THEMES } from '../content/vocab';
import { LESSONS } from '../content';

// emoji for every known word (lessons + vocab trails), so every card has a picture
let EMOJI = null;
function emojiOf(fr) {
  if (!EMOJI) {
    EMOJI = {};
    LESSONS.forEach((l) => (l.vocab || []).forEach((v) => { if (v.emoji) EMOJI[v.fr] = v.emoji; }));
    VOCAB_THEMES.forEach((th) => th.words.forEach((w) => { if (w.emoji) EMOJI[w.fr] = w.emoji; }));
  }
  return EMOJI[fr] || null;
}
import { shuffle } from '../engine/exercises';
import { strength } from '../store/logic';
import { router } from 'expo-router';
import { fx } from '../services/feedback';
import { WordArt } from '../components/art/emotions';

export default function Flashcards() {
  const { state, actions } = useStore();
  const t = useTheme();
  const [filter, setFilter] = useState('weak');
  const [audioOnly, setAudioOnly] = useState(false);
  const deck = useMemo(() => {
    const words = Object.entries(state.words).map(([fr, v]) => ({ fr, pt: v.pt, emoji: v.emoji || emojiOf(fr), key: 'w:' + fr }));
    const saved = state.saved.map((s) => ({ ...s, emoji: s.emoji || emojiOf(s.fr), key: 's:' + s.fr }));
    let all = [...saved, ...words];
    if (filter === 'saved') all = saved;
    if (filter === 'weak') all = [...all].sort((a, b) => strength(state.srs[a.key]) - strength(state.srs[b.key])).slice(0, 20);
    return filter === 'weak' ? all : shuffle(all);
  }, [filter]);
  const [i, setI] = useState(0);
  const [known, setKnown] = useState(0);
  const flip = useRef(new Animated.Value(0)).current;
  const [flipped, setFlipped] = useState(false);

  const doFlip = () => {
    fx.tap();
    Animated.spring(flip, { toValue: flipped ? 0 : 1, useNativeDriver: true, friction: 7 }).start();
    setFlipped(!flipped);
  };
  const next = (ok) => {
    const c = deck[i];
    actions.recordAnswer({ item: { fr: c.fr, pt: c.pt, key: c.key }, correct: ok, combo: 0, kind: 'flash' });
    if (ok) setKnown(known + 1);
    flip.setValue(0);
    setFlipped(false);
    setI(i + 1);
  };

  const filters = (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 18 }}>
      {[['weak', 'Mais fracos'], ['all', 'Todos'], ['saved', 'Salvos']].map(([k, l]) => (
        <Pressable key={k} onPress={() => { setFilter(k); setI(0); setKnown(0); flip.setValue(0); setFlipped(false); }}>
          <Chip label={l} big bg={filter === k ? t.primarySoft : t.surface2} color={filter === k ? t.text : t.text2} />
        </Pressable>
      ))}
      <Pressable onPress={() => { setAudioOnly((x) => !x); flip.setValue(0); setFlipped(false); }}>
        <Chip icon={audioOnly ? 'headphones' : 'eye'} label={audioOnly ? 'Só áudio' : 'Com texto'} big bg={audioOnly ? t.primarySoft : t.surface2} color={audioOnly ? t.text : t.text2} />
      </Pressable>
    </View>
  );

  if (!deck.length) {
    return (
      <Screen title="Flashcards">
        {filters}
        <Empty fill={100} scene="aprender" emoji="🦆" title="Baralho ainda na gaveta" text={filter === 'saved' ? 'Salve frases no marcador da frase do dia ou do tradutor.' : 'Complete lições para ganhar cartões com as palavras novas.'} action="Ir para as lições" onAction={() => router.replace('/(tabs)')} />
      </Screen>
    );
  }

  if (i >= deck.length) {
    return (
      <Screen title="Flashcards">
        <Empty fill={100} scene="escola-3" emoji="🎉" title="Baralho concluído!" text={`Você sabia ${known} de ${deck.length} cartões.`} action="Embaralhar de novo" onAction={() => { setI(0); setKnown(0); }} />
      </Screen>
    );
  }

  const c = deck[i];
  const front = flip.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '180deg'] });
  const back = flip.interpolate({ inputRange: [0, 1], outputRange: ['180deg', '360deg'] });
  const face = { position: 'absolute', width: '100%', height: '100%', backfaceVisibility: 'hidden', borderRadius: radius.xl, alignItems: 'center', justifyContent: 'center', padding: 24, gap: 12 };

  return (
    <Screen title="Flashcards" scroll={false} contentStyle={{ justifyContent: 'space-between' }}>
      {filters}
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10, marginBottom: 12 }}>
        <T v="label" center>{i + 1} / {deck.length}</T>
        <SpeedChip />
      </View>
      <Pressable onPress={doFlip} style={{ height: 340 }}>
        <Animated.View style={[face, { backgroundColor: t.surface, borderWidth: 1, borderColor: t.border, transform: [{ perspective: 1000 }, { rotateY: front }] }]}>
          {audioOnly ? (
            <>
              <Icon name="headphones" size={40} color={t.text2} />
              <View style={{ flexDirection: 'row', gap: 10, alignItems: 'flex-end' }}>
                <AudioButton key={'ao' + i} text={c.fr} size={72} autoPlay />
                <AudioButton text={c.fr} size={52} slow />
              </View>
              <T v="caption">Ouça, diga o significado e toque para conferir</T>
            </>
          ) : (
            <>
              <WordArt word={c} size={56} />
              <Text style={{ fontFamily: fonts.displayItalic, fontSize: fs.num, color: genderColor(c.fr, t.text, t), textAlign: 'center' }}>{c.fr}</Text>
              <AudioButton text={c.fr} size={50} autoPlay={state.settings.autoAudio} />
              <T v="caption">Toque para virar</T>
            </>
          )}
        </Animated.View>
        <Animated.View style={[face, { backgroundColor: t.hero, transform: [{ perspective: 1000 }, { rotateY: back }] }]}>
          <Text style={{ fontFamily: fonts.bodyHeavy, fontSize: fs.meta, color: t.heroText, opacity: 0.8 }}>Significa</Text>
          <Text style={{ fontFamily: fonts.display, fontSize: fs.prompt, color: t.heroText, textAlign: 'center' }}>{c.pt}</Text>
          <Text style={{ fontFamily: fonts.displayItalic, fontSize: fs.read, color: t.heroText, opacity: 0.8, textAlign: 'center' }}>{c.fr}</Text>
        </Animated.View>
      </Pressable>
      <View style={{ flexDirection: 'row', gap: 12, marginTop: 28 }}>
        <Button title="Não sabia" variant="error" style={{ flex: 1 }} onPress={() => next(false)} />
        <Button title="Sabia!" variant="success" style={{ flex: 1 }} onPress={() => next(true)} />
      </View>
    </Screen>
  );
}

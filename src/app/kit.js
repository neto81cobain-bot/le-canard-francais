// Painel de conferência do kit Le Canard 3.0 (Fase 1). Não aparece em nenhum menu: abre por /kit.
// Serve para revisar os componentes nos dois temas e com fonte grande antes de as telas passarem a usá-los.
import { Button } from '../components/ui';
import { OptionCard } from '../components/Exercises';
import { SegmentedProgress } from '../components/Paris';
import { PronunciationResult } from '../components/Pronunciation';
import React, { useState } from 'react';
import { View, Text, ScrollView, TextInput } from 'react-native';
import { Stack, router, useLocalSearchParams } from 'expo-router';
import ResultView from '../components/ResultView';
import MicGate from '../components/MicGate';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme, type, space, radius } from '../theme';
import { DuckArt } from '../components/Duck';
import { EmotionIcon, EMOTIONS, EMOTION_NAMES } from '../components/art/emotions';
import { TopicIcon, TOPIC_ICON_NAMES, topicPlate } from '../components/art/topicIcons';
import { Art } from '../components/art/Cover';
import { DuckIllustration, SceneIllustration, MotifIcon, MOTIF_NAMES, SCENE_NAMES, MOODS, WAVE2_NAMES, THEME_SCENE_NAMES } from '../components/art/illustration';
import { TactileActionButton, FrenchDiacriticBar, PillProgressBar, HeroLessonCard, DailyGoalRingCard, IllustrationListRow, StoryCoverCard, QuickPracticeTile, FullEndScreen } from '../components/kit';

function Section({ title, children }) {
  const t = useTheme();
  return (
    <View style={{ gap: space(3) }}>
      <Text style={[type.eyebrow, { color: t.text3 }]}>{title}</Text>
      {children}
    </View>
  );
}

export default function Kit() {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const [txt, setTxt] = useState('');
  const { view } = useLocalSearchParams();
  const [end, setEnd] = useState(view === 'end');
  if (view === 'result' || view === 'review') {
    const ok = view === 'result';
    return (
      <>
        <Stack.Screen options={{ headerShown: false }} />
        <ResultView title={ok ? 'Lição concluída!' : 'Quase lá'} subtitle={ok ? 'A questão que você errou voltará na revisão, para fixar.' : 'As 4 questões que você errou voltarão na revisão, para fixar.'} xp={ok ? 24 : 9} correct={ok ? 11 : 6} total={12} seconds={221} bestCombo={ok ? 6 : 2} passed={ok}
          words={ok ? [{ fr: 'un café' }, { fr: "l'addition" }, { fr: 's’il vous plaît' }, { fr: 'merci' }] : []}
          actions={[{ title: 'Continuar', onPress: () => router.back() }, { title: 'Revisar meus erros', icon: 'refresh', onPress: () => {} }]} />
      </>
    );
  }
  if (view === 'onda2') {
    return (
      <ScrollView style={{ flex: 1, backgroundColor: t.bg }} contentContainerStyle={{ padding: space(4), paddingTop: insets.top + space(4), gap: space(5) }}>
        <Stack.Screen options={{ headerShown: false }} />
        <Section title={`Onda 2 · ${THEME_SCENE_NAMES.length} cenas de assunto`}>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space(2) }}>
            {THEME_SCENE_NAMES.map((n) => <SceneIllustration key={n} name={n} width={112} height={112} />)}
          </View>
        </Section>
        <Section title={`Onda 2 · ${WAVE2_NAMES.length} objetos (a 48)`}>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space(2) }}>
            {WAVE2_NAMES.map((n) => <MotifIcon key={n} name={n} size={48} plate />)}
          </View>
        </Section>
      </ScrollView>
    );
  }
  if (view === 'mic') {
    return (
      <View style={{ flex: 1, backgroundColor: t.bg, padding: space(5), paddingTop: insets.top + space(5), gap: space(4) }}>
        <Stack.Screen options={{ headerShown: false }} />
        <MicGate rec={{ phase: 'denied', setPhase: () => {}, start: () => {} }} fallback={() => {}} fallbackLabel="Pular este exercício" />
        <MicGate rec={{ phase: 'error', setPhase: () => {}, start: () => {} }} fallback={() => {}} />
        <MicGate rec={{ phase: 'primer', setPhase: () => {}, allow: () => {} }} fallback={() => {}} />
      </View>
    );
  }
  if (end) {
    return (
      <>
        <Stack.Screen options={{ headerShown: false }} />
        <FullEndScreen art={<DuckArt size={200} mood="proud" scene={false} />} eyebrow="Lição 4 concluída" title="Validé !" subtitle="Você pediu um café sem travar. Amanhã: a conta, por favor." stats={[{ label: 'XP', value: '+20', color: t.xpText }, { label: 'Precisão', value: '92%' }, { label: 'Tempo', value: '3:41' }]} onPress={() => setEnd(false)} secondary="Rever erros" onSecondary={() => setEnd(false)} sound={false} />
      </>
    );
  }
  return (
    <View style={{ flex: 1, backgroundColor: t.bg }}>
      <Stack.Screen options={{ headerShown: false }} />
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ paddingTop: insets.top + space(4), paddingHorizontal: space(5), paddingBottom: space(16), gap: space(8) }}>
        <Text accessibilityRole="header" style={[type.screenTitle, { color: t.text }]}>Kit Le Canard 3.0</Text>

        <Section title="Fase 2 · 6 cenas-herói">
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space(3) }}>
            {SCENE_NAMES.map((n) => (
              <View key={n} style={{ gap: 4 }}>
                <SceneIllustration name={n} width={176} height={n === 'noite' ? 220 : 176} />
                <Text style={[type.caption, { color: t.text2 }]}>{n}</Text>
              </View>
            ))}
          </View>
        </Section>

        <Section title="Carinhas · emoção e cortesia (emotions.js)">
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space(3) }}>
            {EMOTION_NAMES.map((n) => (
              <View key={n} style={{ alignItems: 'center', gap: 2, width: 72 }}>
                <EmotionIcon name={n} size={56} />
                <Text style={[type.caption, { color: t.text2, textAlign: 'center' }]}>{EMOTIONS[n].label}</Text>
              </View>
            ))}
          </View>
        </Section>

        <Section title="Temas de treino · desenho próprio (topicIcons.js)">
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space(3) }}>
            {[...TOPIC_ICON_NAMES, null].map((n) => (
              <View key={n || 'mono'} style={{ alignItems: 'center', gap: 4, width: 72 }}>
                <View style={{ width: 56, height: 56, borderRadius: radius.md, backgroundColor: topicPlate('#0F4C5C', t.mode), alignItems: 'center', justifyContent: 'center' }}>
                  {n ? <TopicIcon name={n} size={36} /> : <TopicIcon topic="liaisons" title="Liaisons" size={36} />}
                </View>
                <Text style={[type.caption, { color: t.text2, textAlign: 'center' }]}>{n ? n.replace('topic-', '') : 'monograma'}</Text>
              </View>
            ))}
          </View>
        </Section>

        <Section title="Mascote · humores do anfitrião (óculos e lenço por padrão)">
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space(2) }}>
            {Object.keys(MOODS).map((m, i) => (
              <View key={m} style={{ alignItems: 'center', gap: 2 }}>
                <DuckIllustration mood={m} size={96} />
                <Text style={[type.caption, { color: t.text2 }]}>{m}</Text>
              </View>
            ))}
          </View>
        </Section>

        <Section title="Fase 2 · 12 objetos a 48">
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space(3) }}>
            {MOTIF_NAMES.map((n) => (
              <View key={n} style={{ alignItems: 'center', gap: 2, width: 64 }}>
                <MotifIcon name={n} size={48} plate />
                <Text style={[type.caption, { color: t.text2 }]}>{n}</Text>
              </View>
            ))}
          </View>
        </Section>

        <Section title="HeroLessonCard">
          <HeroLessonCard unit="Unidade 2 · No café" title="Pedir um café e um croissant" meta="Lição 4 de 6 · 5 min" progress={0.5} progressLabel="3/6" art={<DuckArt size={96} mood="happy" scene={false} />} onPress={() => {}} />
        </Section>

        <Section title="DailyGoalRingCard">
          <DailyGoalRingCard xp={12} goal={20} streak={8} streakToday={false} />
          <DailyGoalRingCard xp={24} goal={20} streak={9} streakToday />
        </Section>

        <Section title="QuickPracticeTile (grade 2×2)">
          <View style={{ flexDirection: 'row', gap: space(3) }}>
            <QuickPracticeTile art={<Art motif="train" theme="viagem" size={56} />} title="Revisão rápida" subtitle="12 palavras" badge={4} onPress={() => {}} />
            <QuickPracticeTile art={<Art motif="map" theme="viagem" size={56} />} title="Escuta" subtitle="5 min" onPress={() => {}} />
          </View>
        </Section>

        <Section title="IllustrationListRow">
          <View>
            <IllustrationListRow art={<Art motif="suitcase" theme="viagem" size={48} />} title="Na estação" subtitle="Comprar um bilhete" status="done" onPress={() => {}} />
            <IllustrationListRow art={<Art motif="train" theme="viagem" size={48} />} title="No trem" subtitle="Perguntar a plataforma" status="current" onPress={() => {}} />
            <IllustrationListRow art={<Art motif="plane" theme="viagem" size={48} />} title="No aeroporto" subtitle="Despachar a mala" status="locked" />
          </View>
        </Section>

        <Section title="StoryCoverCard">
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: space(3) }}>
            <StoryCoverCard art={<Art motif="bike" theme="viagem" size={88} />} title="Le vélo de Margot" level="A1" minutes={4} read onPress={() => {}} />
            <StoryCoverCard art={<Art motif="car" theme="viagem" size={88} />} title="Un dimanche à Lyon, sous la pluie" level="A2" minutes={7} onPress={() => {}} />
          </ScrollView>
        </Section>

        <Section title="PillProgressBar">
          <PillProgressBar value={0.35} label="7/20" accessibilityLabel="Progresso da lição" />
        </Section>

        <Section title="FrenchDiacriticBar">
          <TextInput value={txt} onChangeText={setTxt} placeholder="Digite em francês" placeholderTextColor={t.text3} style={[type.body, { color: t.text, minHeight: 48, paddingHorizontal: space(4), borderRadius: radius.md, borderWidth: 1.5, borderColor: t.inputBorder, backgroundColor: t.surface }]} />
          <FrenchDiacriticBar onInsert={(c) => setTxt(txt + c)} style={{ borderRadius: radius.md }} />
        </Section>

        <Section title="TactileActionButton">
          <TactileActionButton title="Continuar" onPress={() => setEnd(true)} />
          <TactileActionButton title="Verificar" variant="primary" onPress={() => {}} />
          <TactileActionButton title="Pular" variant="secondary" onPress={() => {}} />
          <TactileActionButton title="Verificar" disabled />
        </Section>

        {/* Roadmap 2.2: catálogo com TODOS os estados dos componentes do sistema. */}
        <Section title="Button · estados">
          <Button title="Primário" onPress={() => {}} />
          <Button title="Secundário" variant="secondary" onPress={() => {}} />
          <Button title="Carregando" loading onPress={() => {}} />
          <Button title="Desabilitado (visível, 3:1)" disabled />
          <Button title="Destaque (só gravação/destaque)" variant="accent" onPress={() => {}} />
        </Section>

        <Section title="OptionCard · estados">
          <OptionCard label="Normal" onPress={() => {}} />
          <OptionCard label="Selecionado (borda menta + check)" selected onPress={() => {}} />
          <OptionCard label="Certa" status="ok" />
          <OptionCard label="Errada" status="bad" />
          <OptionCard label="bonjour (francês, serifada)" lang="fr-FR" onPress={() => {}} />
        </Section>

        <Section title="Progresso segmentado">
          <SegmentedProgress value={0} count={6} />
          <SegmentedProgress value={0.5} count={6} />
          <SegmentedProgress value={1} count={6} />
          <SegmentedProgress value={0.4} count={40} />
        </Section>

        <Section title="PronunciationResult · faixas">
          {[95, 84, 70, 33].map((n) => (
            <PronunciationResult key={n} res={{ score: n, words: [{ display: 'bonjour', status: n >= 80 ? 'good' : 'close' }, { display: 'madame', status: n >= 60 ? 'good' : 'bad' }], tip: 'Junte as palavras sem pausa.' }} fr="Bonjour madame" onRetry={() => {}} onNext={() => {}} />
          ))}
          <PronunciationResult res={{ selfCheck: true }} fr="Bonjour" onRetry={() => {}} onNext={() => {}} />
          <PronunciationResult res={{ error: 'sem rede' }} fr="Bonjour" onRetry={() => {}} onNext={() => {}} />
        </Section>

        <TactileActionButton title="Voltar" variant="secondary" icon="back" onPress={() => router.back()} />
      </ScrollView>
    </View>
  );
}

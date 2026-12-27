import React, { useEffect, useRef, useState } from 'react';
import { View, Text, Pressable, TextInput, ActivityIndicator, ScrollView } from 'react-native';
import { KeyboardAwareView } from '../../components/keyboard';
import { Alert, toast } from '../../services/dialog';
import { useOnline } from '../../services/net';
import { OfflineCard } from '../../components/Offline';
import { useLocalSearchParams, router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useStore } from '../../store';
import { useTheme, fonts, elevation, fs } from '../../theme';
import { Header, T } from '../../components/ui';
import Icon from '../../components/Icon';
import Duck from '../../components/Duck';
import { Confetti, AccentBar } from '../../components/extras';
import { FRENCH_INPUT, useCursorInsert } from '../../components/kit';
import { nameTokens, nameSuggestions, replaceWord } from '../../services/protect';
import { Waveform } from '../../components/Exercises';
import { SCENARIOS } from '../../content/extras';
import { useRecorder } from '../../services/recorder';
import MicGate from '../../components/MicGate';
import { conversationTurn, transcribeFrench, aiAvailable } from '../../services/ai';
import { speak } from '../../services/speech';
import AiSetup from '../../components/AiSetup';
import { fx } from '../../services/feedback';

export default function Conversation() {
  const { id } = useLocalSearchParams();
  const sc = SCENARIOS.find((s) => s.id === id);
  const { state, actions } = useStore();
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const [msgs, setMsgs] = useState(() => (sc ? [{ from: 'bot', text: sc.opener, pt: '' }] : []));
  const [text, setText] = useState('');
  const cur_ins = useCursorInsert(text, setText); // acento entra onde está o cursor
  const names = nameTokens(state.profile.name, state.auth?.name);
  const [heardFix, setHeardFix] = useState([]);
  const [busy, setBusy] = useState(false);
  const [showPt, setShowPt] = useState({});
  const [done, setDone] = useState(false);
  const scroll = useRef(null);
  const ai = aiAvailable();
  const online = useOnline();

  useEffect(() => {
    if (sc && state.settings.autoAudio) setTimeout(() => speak(sc.opener), 400);
  }, []);

  const send = async (userText) => {
    const s = (userText || '').trim();
    if (!s || busy) return;
    const history = [...msgs, { from: 'user', text: s }];
    setMsgs(history);
    setText('');
    setBusy(true);
    try {
      const r = await conversationTurn(sc, history);
      const withCorr = history.map((m, i) => (i === history.length - 1 && r.correction ? { ...m, correction: r.correction } : m));
      setMsgs([...withCorr, { from: 'bot', text: r.reply, pt: r.translation }]);
      if (state.settings.autoAudio) speak(r.reply);
      actions.addSpoken(1);
      if (r.done && !done) {
        setDone(true);
        fx.complete();
        actions.addXP(25);
        actions.addConversation();
      }
    } catch (e) {
      setMsgs(msgs);
      if (e?.offline) {
        setText(s);
        toast('Sem internet. Sua frase ficou guardada no campo. Envie quando a conexão voltar.');
      } else Alert.alert('Ops', e.message);
    } finally {
      setBusy(false);
      setTimeout(() => scroll.current?.scrollToEnd({ animated: true }), 100);
    }
  };

  const rec = useRecorder({
    onDone: async ({ uri }) => {
      setBusy(true);
      try {
        const heard = await transcribeFrench(uri, names);
        setBusy(false);
        if (!heard) return Alert.alert('Não ouvi nada', 'Fale um pouco mais alto e perto do microfone.');
        // Nome parecido com o seu mas diferente ("Ramon")? Não manda: mostra o que ouviu, com a troca a um toque.
        const sug = nameSuggestions(heard, names);
        if (sug.length) { setText(heard); setHeardFix(sug); }
        else send(heard);
      } catch (e) {
        setBusy(false);
        if (e?.offline) toast('Sem internet. Para falar com o Canard é preciso conexão.');
        else Alert.alert('Erro', e.message);
      } finally {
        rec.setPhase('idle');
      }
    },
  });

  if (!sc) return null;
  if (!ai) {
    return (
      <View style={{ flex: 1, backgroundColor: t.bg, paddingTop: insets.top }}>
        <Header title={sc.title} />
        <ScrollView contentContainerStyle={{ flexGrow: 1 }}><AiSetup feature="A conversa com o Canard" alt={{ title: 'Conversar sem IA, com roteiro', onPress: () => router.push('/guided') }} /></ScrollView>
      </View>
    );
  }

  if (!online && msgs.length <= 1) {
    return (
      <View style={{ flex: 1, backgroundColor: t.bg, paddingTop: insets.top }}>
        <Header title={sc.title} />
        <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: 40 }}>
          <OfflineCard
            title="O Canard precisa de internet para conversar"
            text="A conversa usa IA para entender e responder você. Assim que a conexão voltar, esta tela abre sozinha."
            note={`Enquanto isso: leia em voz alta a abertura, “${sc.opener}”, e ensaie sua resposta imaginando a cena.`}
          />
        </ScrollView>
      </View>
    );
  }

  return (
    <KeyboardAwareView style={{ flex: 1, backgroundColor: t.bg, paddingTop: insets.top }}>
      <Header title={sc.title} />
      <View style={{ marginHorizontal: 20, marginBottom: 8, paddingLeft: 12, paddingVertical: 2, borderLeftWidth: 2, borderLeftColor: t.text, flexDirection: 'row', gap: 8, alignItems: 'center' }}>
        <T v="small" color={t.text} style={{ flex: 1 }}>{done ? 'Missão cumprida: +25 XP. Pode continuar conversando.' : sc.goal}</T>
      </View>
      <ScrollView ref={scroll} contentContainerStyle={{ padding: 20, gap: 12 }} onContentSizeChange={() => scroll.current?.scrollToEnd({ animated: true })}>
        {msgs.map((m, i) =>
          m.from === 'bot' ? (
            <View key={i} style={{ flexDirection: 'row', gap: 8, alignItems: 'flex-end' }}>
              <Duck head size={38} noBadge />
              <View style={{ ...elevation(t, 1), maxWidth: '80%', backgroundColor: t.surface, borderRadius: 18, borderBottomLeftRadius: 4, padding: 12, borderWidth: 1, borderColor: t.border, gap: 6 }}>
                <Text style={{ fontFamily: fonts.displayItalic, fontSize: fs.fr, lineHeight: 24, color: t.text }}>{m.text}</Text>
                {showPt[i] && m.pt ? <Text style={{ fontFamily: fonts.bodySemi, color: t.text2, fontSize: fs.sm }}>{m.pt}</Text> : null}
                <View style={{ flexDirection: 'row', gap: 12, alignItems: 'center' }}>
                  <Pressable onPress={() => speak(m.text)} hitSlop={13} accessibilityRole="button" accessibilityLabel="Ouvir"><Icon name="volume" size={18} color={t.text2} /></Pressable>
                  <Pressable onPress={() => speak(m.text, { slow: true })} hitSlop={13} accessibilityRole="button" accessibilityLabel="Ouvir devagar"><Icon name="turtle" size={18} color={t.text3} /></Pressable>
                  {m.pt ? (
                    <Pressable onPress={() => setShowPt({ ...showPt, [i]: !showPt[i] })} hitSlop={12} accessibilityRole="button" accessibilityState={{ expanded: !!showPt[i] }}>
                      <Text style={{ fontFamily: fonts.bodyBold, fontSize: fs.sm, color: t.link }}>{showPt[i] ? 'Ocultar' : 'Traduzir'}</Text>
                    </Pressable>
                  ) : null}
                </View>
              </View>
            </View>
          ) : (
            <View key={i} style={{ alignSelf: 'flex-end', maxWidth: '82%', gap: 4 }}>
              <View style={{ backgroundColor: t.hero, borderRadius: 18, borderBottomRightRadius: 4, padding: 12 }}>
                <Text style={{ fontFamily: fonts.bodySemi, fontSize: fs.md, color: t.heroText }}>{m.text}</Text>
              </View>
              {m.correction ? (
                <View style={{ borderLeftWidth: 2, borderLeftColor: t.text, paddingLeft: 12, paddingVertical: 2, flexDirection: 'row', gap: 6 }}>
                  <Icon name="edit" size={16} color={t.text2} />
                  <Text style={{ flex: 1, fontFamily: fonts.bodySemi, fontSize: fs.meta, color: t.text }}>{m.correction}</Text>
                </View>
              ) : null}
            </View>
          )
        )}
        {busy ? (
          <View style={{ flexDirection: 'row', gap: 8, alignItems: 'center' }}>
            <Duck head size={38} noBadge />
            <ActivityIndicator color={t.text3} />
          </View>
        ) : null}
      </ScrollView>
      {done ? <Confetti run /> : null}
      <View style={{ padding: 14, paddingBottom: 14 + insets.bottom, borderTopWidth: 1, borderTopColor: t.border, backgroundColor: t.surface, gap: 8 }}>
        {rec.recording ? <View style={{ alignItems: 'center' }}><Waveform level={rec.level} active color={t.accent} /></View> : null}
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
          <TextInput
            value={text}
            onChangeText={setText}
            {...FRENCH_INPUT}
            onSelectionChange={cur_ins.onSelectionChange}
            placeholder="Responda em francês…"
            placeholderTextColor={t.text3}
            onSubmitEditing={() => send(text)}
            style={{ flex: 1, backgroundColor: t.bg, borderRadius: 22, paddingHorizontal: 16, paddingVertical: 12, fontFamily: fonts.bodySemi, fontSize: fs.md, color: t.text }}
          />
          {text.trim() ? (
            <Pressable onPress={() => send(text)} accessibilityRole="button" accessibilityLabel="Enviar" style={{ width: 52, height: 52, borderRadius: 26, backgroundColor: t.hero, alignItems: 'center', justifyContent: 'center' }}>
              <Icon name="send" size={22} color={t.heroText} />
            </Pressable>
          ) : (
            <Pressable accessibilityRole="button" accessibilityLabel={rec.recording ? 'Parar gravação' : 'Falar a frase'} disabled={busy} onPress={() => (rec.recording ? rec.stop() : rec.start())} style={{ width: 52, height: 52, borderRadius: 26, backgroundColor: rec.recording ? t.error : t.hero, alignItems: 'center', justifyContent: 'center', opacity: busy ? 0.5 : 1 }}>
              <Icon name={rec.recording ? 'stop' : 'mic'} size={24} color={rec.recording ? t.btn.error.fg : t.heroText} fill={rec.recording ? t.btn.error.fg : 'none'} />
            </Pressable>
          )}
        </View>
        {heardFix.length ? (
          <View style={{ gap: 6 }}>
            <T v="caption">Você disse (o que o Canard ouviu). Confira antes de enviar:</T>
            {heardFix.map((s) => (
              <Pressable key={s.wrong} onPress={() => { setText(replaceWord(text, s.wrong, s.right)); setHeardFix(heardFix.filter((x) => x !== s)); }} accessibilityRole="button" accessibilityLabel={`Ouvi ${s.wrong}. Trocar por ${s.right}`}
                style={{ alignSelf: 'flex-start', minHeight: 44, flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 12, borderRadius: 22, backgroundColor: t.primarySoft }}>
                <Icon name="edit" size={14} color={t.link} />
                <Text style={{ fontFamily: fonts.bodyBold, fontSize: fs.sm, color: t.link }}>Ouvi “{s.wrong}”. É “{s.right}”?</Text>
              </Pressable>
            ))}
          </View>
        ) : null}
        <AccentBar onInsert={cur_ins.insert} />
        <MicGate rec={rec} />
      </View>
    </KeyboardAwareView>
  );
}

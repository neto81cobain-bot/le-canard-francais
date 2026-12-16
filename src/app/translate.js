import { router } from 'expo-router';
import React, { useState } from 'react';
import { View, Text, Pressable, TextInput, ActivityIndicator, FlatList } from 'react-native';
import { KeyboardAwareView } from '../components/keyboard';
import { Alert, toast } from '../services/dialog';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useStore } from '../store';
import { useTheme, fonts, radius, elevation } from '../theme';
import { Header, T, Empty } from '../components/ui';
import Icon from '../components/Icon';
import { AudioButton } from '../components/extras';
import { Waveform } from '../components/Exercises';
import { useRecorder } from '../services/recorder';
import MicGate from '../components/MicGate';
import { translateAudio, translateText, aiAvailable } from '../services/ai';
import { useOnline } from '../services/net';
import AiSetup from '../components/AiSetup';

export default function Translate() {
  const { state, actions } = useStore();
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const [dir, setDir] = useState('pt-fr');
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);
  const ai = aiAvailable();
  const online = useOnline();
  const pending = (state.outbox || []).filter((o) => o.kind === 'translate');
  // older versions could save { translation, note } objects here — flatten them
  const str = (v) => (v && typeof v === 'object' ? String(v.translation || '') : String(v || ''));
  const history = (state.translateHistory || []).map((h) => ({ ...h, translation: str(h.translation), fr: str(h.fr), pt: str(h.pt), note: typeof h.note === 'string' ? h.note : (h.translation && h.translation.note) || '' })).filter((h) => h.translation);

  const add = (heard, res) => {
    if (!heard || !res?.translation || typeof res.translation !== 'string') return;
    const fr = dir === 'pt-fr' ? res.translation : heard;
    const pt = dir === 'pt-fr' ? heard : res.translation;
    actions.addTranslation({ id: Date.now(), dir, source: heard, translation: res.translation, note: res.note || '', fr, pt });
  };

  const rec = useRecorder({
    onDone: async ({ uri }) => {
      setBusy(true);
      try {
        const r = await translateAudio(uri, dir);
        if (!r.heard) Alert.alert('Não ouvi nada', 'Tente falar mais perto do microfone.');
        else add(r.heard, r);
      } catch (e) {
        if (e?.offline) toast('Sem internet. Digite a frase que eu traduzo assim que a conexão voltar.');
        else Alert.alert('Erro', e.message);
      } finally {
        setBusy(false);
        rec.setPhase('idle');
      }
    },
  });

  const queue = (s) => {
    actions.set((st) => ({ outbox: [...(st.outbox || []), { id: Date.now(), kind: 'translate', text: s, dir, at: Date.now() }] }));
    setText('');
    toast('⏳ Guardei! Traduzo assim que a internet voltar.');
  };

  const sendText = async () => {
    const s = text.trim();
    if (!s) return;
    if (!online) return queue(s);
    setBusy(true);
    try {
      const r = await translateText(s, dir);
      add(s, r);
      setText('');
    } catch (e) {
      if (e?.offline) queue(s);
      else Alert.alert('Erro', e.message);
    } finally {
      setBusy(false);
    }
  };

  const from = dir === 'pt-fr' ? '🇧🇷 Português' : '🇫🇷 Français';
  const to = dir === 'pt-fr' ? '🇫🇷 Français' : '🇧🇷 Português';

  return (
    <KeyboardAwareView style={{ flex: 1, backgroundColor: t.bg, paddingTop: insets.top }}>
      <Header
        title="Falar e traduzir"
        right={state.translateHistory.length ? (
          <Pressable onPress={() => actions.clearTranslations()} hitSlop={12} accessibilityRole="button" accessibilityLabel="Apagar histórico de traduções"><Icon name="trash" size={22} color={t.text3} /></Pressable>
        ) : null}
      />
      {/* direction */}
      <View style={{ ...elevation(t, 1), flexDirection: 'row', alignItems: 'center', gap: 10, marginHorizontal: 20, marginBottom: 10, backgroundColor: t.surface, borderRadius: radius.lg, borderWidth: 1, borderColor: t.border, padding: 10 }}>
        <Text style={{ flex: 1, textAlign: 'center', fontFamily: fonts.bodyHeavy, color: t.text }}>{from}</Text>
        <Pressable onPress={() => setDir(dir === 'pt-fr' ? 'fr-pt' : 'pt-fr')} style={{ width: 42, height: 42, borderRadius: 21, backgroundColor: t.hero, alignItems: 'center', justifyContent: 'center' }} accessibilityLabel="Inverter idiomas">
          <Icon name="swap" size={20} color="#fff" />
        </Pressable>
        <Text style={{ flex: 1, textAlign: 'center', fontFamily: fonts.bodyHeavy, color: t.text }}>{to}</Text>
      </View>

      {!ai ? (
        <AiSetup feature="O tradutor por voz" alt={{ title: 'Enquanto isso: modo viagem (frases prontas) →', onPress: () => router.push('/travel') }} />
      ) : !history.length && !pending.length ? (
        <View style={{ flex: 1, justifyContent: 'center' }}>
          <Empty emoji="🗣️" title="Fale ou digite algo" text="Ex.: “Onde fica a estação de trem?” O Canard traduz e você ouve a pronúncia." />
        </View>
      ) : (
        <FlatList
          data={[...pending.slice().reverse().map((p) => ({ ...p, pending: true })), ...history]}
          inverted
          keyExtractor={(x) => (x.pending ? 'p' : '') + String(x.id)}
          contentContainerStyle={{ padding: 20, gap: 14 }}
          renderItem={({ item }) => {
            if (item.pending) {
              return (
                <View style={{ gap: 6 }}>
                  <View style={{ alignSelf: 'flex-end', maxWidth: '85%', backgroundColor: t.surface2, borderRadius: 18, borderBottomRightRadius: 4, padding: 12 }}>
                    <Text style={{ fontFamily: fonts.bodySemi, fontSize: 16, color: t.text }}>{item.text}</Text>
                  </View>
                  <View style={{ alignSelf: 'flex-start', flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: t.surface, borderWidth: 1, borderStyle: 'dashed', borderColor: t.border, borderRadius: 18, borderBottomLeftRadius: 4, paddingHorizontal: 14, paddingVertical: 10 }}>
                    <Text>⏳</Text>
                    <T v="small">{online ? 'Traduzindo…' : 'Traduzo quando a internet voltar'}</T>
                    <Pressable hitSlop={15} accessibilityRole="button" accessibilityLabel="Remover da fila" onPress={() => actions.set((st) => ({ outbox: (st.outbox || []).filter((o) => o.id !== item.id) }))}><Icon name="close" size={14} color={t.text3} /></Pressable>
                  </View>
                </View>
              );
            }
            const saved = state.saved.find((c) => c.fr === item.fr);
            return (
              <View style={{ gap: 6 }}>
                <View style={{ alignSelf: 'flex-end', maxWidth: '85%', backgroundColor: t.surface2, borderRadius: 18, borderBottomRightRadius: 4, padding: 12 }}>
                  <Text style={{ fontFamily: fonts.bodySemi, fontSize: 16, color: t.text }}>{item.source}</Text>
                </View>
                <View style={{ alignSelf: 'flex-start', maxWidth: '90%', backgroundColor: t.hero, borderRadius: 18, borderBottomLeftRadius: 4, padding: 14, gap: 8 }}>
                  <Text style={{ fontFamily: item.dir === 'pt-fr' ? fonts.displayItalic : fonts.bodyBold, fontSize: 20, color: '#fff' }}>{item.translation}</Text>
                  {item.note ? <Text style={{ fontFamily: fonts.bodySemi, fontSize: 13, color: 'rgba(255,255,255,0.85)' }}>💡 {item.note}</Text> : null}
                  <View style={{ flexDirection: 'row', gap: 8, alignItems: 'center' }}>
                    <AudioButton text={item.fr} size={36} color="rgba(255,255,255,0.25)" />
                    <AudioButton text={item.fr} size={30} slow />
                    <View style={{ flex: 1 }} />
                    <Pressable onPress={() => actions.toggleSaved({ fr: item.fr, pt: item.pt })} hitSlop={12} accessibilityRole="button" accessibilityLabel={saved ? 'Remover dos salvos' : 'Salvar frase'}>
                      <Icon name="bookmark" size={22} color="#fff" fill={saved ? '#fff' : 'none'} />
                    </Pressable>
                  </View>
                </View>
              </View>
            );
          }}
        />
      )}

      {ai ? (
        <View style={{ padding: 14, paddingBottom: 14 + insets.bottom, borderTopWidth: 1, borderTopColor: t.border, backgroundColor: t.surface, gap: 10 }}>
          {!online ? (
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, alignSelf: 'center', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 99, backgroundColor: t.surface2 }}>
              <Text>📡</Text>
              <T v="caption">Offline · digite que eu traduzo quando a conexão voltar</T>
            </View>
          ) : null}
          {rec.recording ? (
            <View style={{ alignItems: 'center' }}><Waveform level={rec.level} active color={t.accent} /></View>
          ) : null}
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
            <TextInput
              value={text}
              onChangeText={setText}
              placeholder={dir === 'pt-fr' ? 'Digite em português…' : 'Écrivez en français…'}
              placeholderTextColor={t.text3}
              onSubmitEditing={sendText}
              style={{ flex: 1, backgroundColor: t.bg, borderRadius: 22, paddingHorizontal: 16, paddingVertical: 12, fontFamily: fonts.bodySemi, fontSize: 16, color: t.text }}
            />
            {busy ? (
              <ActivityIndicator color={t.link} style={{ width: 52 }} />
            ) : text.trim() ? (
              <Pressable onPress={sendText} accessibilityRole="button" accessibilityLabel="Traduzir" style={{ width: 52, height: 52, borderRadius: 26, backgroundColor: t.hero, alignItems: 'center', justifyContent: 'center' }}>
                <Icon name="send" size={22} color="#fff" />
              </Pressable>
            ) : (
              <Pressable accessibilityRole="button" accessibilityLabel={rec.recording ? 'Parar gravação' : 'Falar a frase'} onPress={() => (!online && !rec.recording ? toast('A tradução por voz precisa de internet. Digite a frase que eu guardo para depois!') : rec.recording ? rec.stop() : rec.start())} style={{ width: 52, height: 52, borderRadius: 26, opacity: online ? 1 : 0.5, backgroundColor: rec.recording ? t.error : t.hero, alignItems: 'center', justifyContent: 'center' }}>
                <Icon name={rec.recording ? 'stop' : 'mic'} size={24} color={rec.recording ? t.btn.error.fg : t.heroText} fill={rec.recording ? t.btn.error.fg : 'none'} />
              </Pressable>
            )}
          </View>
        </View>
      ) : null}
      <View style={{ paddingHorizontal: 16 }}><MicGate rec={rec} /></View>
    </KeyboardAwareView>
  );
}

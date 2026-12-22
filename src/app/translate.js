import { router } from 'expo-router';
import React, { useState, useEffect } from 'react';
import { View, Text, Pressable, TextInput, ActivityIndicator, FlatList } from 'react-native';
import { KeyboardAwareView } from '../components/keyboard';
import { Alert, toast } from '../services/dialog';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useStore } from '../store';
import { useTheme, fonts, radius, elevation, fs } from '../theme';
import { Header, T, Empty, Button } from '../components/ui';
import Icon from '../components/Icon';
import { AccentBar, AudioButton } from '../components/extras';
import { Waveform } from '../components/Exercises';
import { useRecorder } from '../services/recorder';
import { FRENCH_INPUT, useCursorInsert } from '../components/kit';
import { nameTokens, nameSuggestions, protectedDiff, replaceWord } from '../services/protect';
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
  const cur_ins = useCursorInsert(text, setText); // acento entra onde está o cursor
  const [busy, setBusy] = useState(false);
  const [inflight, setInflight] = useState(null);
  const [slow, setSlow] = useState(false);
  useEffect(() => {
    setSlow(false);
    if (!inflight || inflight.error) return undefined;
    const id = setTimeout(() => setSlow(true), 4000);
    return () => clearTimeout(id);
  }, [inflight?.id]);
  const ai = aiAvailable();
  const online = useOnline();
  const pending = (state.outbox || []).filter((o) => o.kind === 'translate');
  // older versions could save { translation, note } objects here — flatten them
  const str = (v) => (v && typeof v === 'object' ? String(v.translation || '') : String(v || ''));
  const history = (state.translateHistory || []).map((h) => ({ ...h, translation: str(h.translation), fr: str(h.fr), pt: str(h.pt), note: typeof h.note === 'string' ? h.note : (h.translation && h.translation.note) || '' })).filter((h) => h.translation);

  // Nomes que nunca podem trocar em silêncio (7.4): o do perfil e o da conta Google.
  const names = nameTokens(state.profile.name, state.auth?.name);
  const inputRef = React.useRef(null);

  // Guarda a tradução com o que a pessoa DISSE (voz) ou ESCREVEU, o que a IA consertou (com nomes protegidos)
  // e os nomes que parecem mal ouvidos. `replaceId` troca uma entrada (quando a pessoa corrige o nome).
  const add = (heard, res, { voice = false, replaceId = null } = {}) => {
    if (!heard || !res?.translation || typeof res.translation !== 'string') return;
    const diff = protectedDiff(heard, res.fixed || heard, names);
    const fr = dir === 'pt-fr' ? res.translation : diff.text;
    const pt = dir === 'pt-fr' ? diff.text : res.translation;
    const entry = { id: replaceId || Date.now(), dir, voice, source: heard, fixed: diff.changes.length ? diff.text : '', changes: diff.changes, kept: diff.kept, suggest: voice ? nameSuggestions(heard, names) : [], translation: res.translation, note: res.note || '', fr, pt };
    if (replaceId) actions.set((st) => ({ translateHistory: (st.translateHistory || []).map((h) => (h.id === replaceId ? entry : h)) }));
    else actions.addTranslation(entry);
  };

  // "Você disse Ramon? É Raimundo": troca a palavra e traduz de novo, no lugar da entrada antiga.
  const fixName = async (item, s) => {
    const src = replaceWord(item.source, s.wrong, s.right);
    setBusy(true);
    try {
      const r = await translateText(src, item.dir);
      add(src, r, { voice: false, replaceId: item.id });
    } catch (e) {
      Alert.alert('Não deu para traduzir de novo', e.message);
    } finally {
      setBusy(false);
    }
  };
  const editAgain = (item) => {
    setDir(item.dir);
    setText(item.source);
    setTimeout(() => inputRef.current?.focus?.(), 50);
  };

  const rec = useRecorder({
    onDone: async ({ uri }) => {
      setBusy(true);
      try {
        const r = await translateAudio(uri, dir, names);
        if (!r.heard) Alert.alert('Não ouvi nada', 'Tente falar mais perto do microfone.');
        else add(r.heard, r, { voice: true });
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
    toast('Guardei! Traduzo assim que a internet voltar.');
  };

  // 7.3: o balão do usuário entra na hora; a tradução entra como esqueleto "Traduzindo..." (passou de ~4 s,
  // texto de espera); erro vira card com "Tentar de novo", nunca silêncio nem alerta solto.
  const sendText = async (again) => {
    const s = (again || text).trim();
    if (!s) return;
    if (!online) return queue(s);
    setBusy(true);
    setText('');
    setInflight({ id: Date.now(), text: s, since: Date.now() });
    try {
      const r = await translateText(s, dir);
      add(s, r);
      setInflight(null);
    } catch (e) {
      if (e?.offline) { setInflight(null); queue(s); }
      else setInflight({ id: Date.now(), text: s, error: e.message || 'Erro desconhecido' });
    } finally {
      setBusy(false);
    }
  };

  // Idioma por nome, não por bandeira (7.3): bandeira não é idioma e nem renderiza em todo Android.
  const from = dir === 'pt-fr' ? 'Português' : 'Français';
  const to = dir === 'pt-fr' ? 'Français' : 'Português';

  return (
    <KeyboardAwareView style={{ flex: 1, backgroundColor: t.bg, paddingTop: insets.top }}>
      <Header
        title="Falar e traduzir"
        right={state.translateHistory.length ? (
          <Pressable onPress={() => Alert.alert(`Apagar ${state.translateHistory.length} ${state.translateHistory.length === 1 ? 'tradução' : 'traduções'}?`, 'O histórico some deste aparelho. As frases salvas em Minhas palavras ficam.', [{ text: 'Cancelar', style: 'cancel' }, { text: 'Apagar', style: 'destructive', onPress: () => actions.clearTranslations() }])} hitSlop={12} style={{ width: 48, height: 48, alignItems: 'center', justifyContent: 'center' }} accessibilityRole="button" accessibilityLabel="Apagar histórico de traduções"><Icon name="trash" size={22} color={t.text3} /></Pressable>
        ) : null}
      />
      {/* direction */}
      <View style={{ ...elevation(t, 1), flexDirection: 'row', alignItems: 'center', gap: 10, marginHorizontal: 20, marginBottom: 10, backgroundColor: t.surface, borderRadius: radius.lg, borderWidth: 1, borderColor: t.border, padding: 10 }}>
        <Text style={{ flex: 1, textAlign: 'center', fontFamily: fonts.bodyHeavy, color: t.text }}>{from}</Text>
        <Pressable onPress={() => setDir(dir === 'pt-fr' ? 'fr-pt' : 'pt-fr')} style={{ width: 42, height: 42, borderRadius: 21, backgroundColor: t.hero, alignItems: 'center', justifyContent: 'center' }} accessibilityLabel="Inverter idiomas">
          <Icon name="swap" size={20} color={t.heroText} />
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
          data={[...(inflight ? [{ ...inflight, inflight: true }] : []), ...pending.slice().reverse().map((p) => ({ ...p, pending: true })), ...history]}
          inverted
          keyExtractor={(x) => (x.inflight ? 'i' : x.pending ? 'p' : '') + String(x.id)}
          contentContainerStyle={{ padding: 20, gap: 14 }}
          renderItem={({ item }) => {
            if (item.inflight) {
              return (
                <View style={{ gap: 6 }}>
                  <View style={{ alignSelf: 'flex-end', maxWidth: '85%', backgroundColor: t.surface2, borderRadius: 18, borderBottomRightRadius: 4, padding: 12 }}>
                    <Text style={{ fontFamily: fonts.bodySemi, fontSize: fs.md, color: t.text }}>{item.text}</Text>
                  </View>
                  {item.error ? (
                    <View accessibilityLiveRegion="polite" style={{ gap: 8, padding: 14, borderRadius: radius.lg, backgroundColor: t.errorSoft }}>
                      <T v="bodyBold">Não consegui traduzir agora.</T>
                      <T v="small" color={t.text2}>{item.error}</T>
                      <Button title="Tentar de novo" icon="refresh" small onPress={() => sendText(item.text)} />
                    </View>
                  ) : (
                    <View accessibilityLiveRegion="polite" style={{ gap: 8, padding: 14, borderRadius: radius.lg, backgroundColor: t.surface, borderWidth: 1, borderColor: t.hairline }}>
                      <View style={{ height: 14, width: '70%', borderRadius: 7, backgroundColor: t.surface2 }} />
                      <View style={{ height: 14, width: '45%', borderRadius: 7, backgroundColor: t.surface2 }} />
                      <T v="small" color={t.text2}>{slow ? 'Ainda traduzindo… a rede está lenta.' : 'Traduzindo…'}</T>
                    </View>
                  )}
                </View>
              );
            }
            if (item.pending) {
              return (
                <View style={{ gap: 6 }}>
                  <View style={{ alignSelf: 'flex-end', maxWidth: '85%', backgroundColor: t.surface2, borderRadius: 18, borderBottomRightRadius: 4, padding: 12 }}>
                    <Text style={{ fontFamily: fonts.bodySemi, fontSize: fs.md, color: t.text }}>{item.text}</Text>
                  </View>
                  <View style={{ alignSelf: 'flex-start', flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: t.surface, borderWidth: 1, borderStyle: 'dashed', borderColor: t.border, borderRadius: 18, borderBottomLeftRadius: 4, paddingHorizontal: 14, paddingVertical: 10 }}>
                    <Icon name="clock" size={16} color={t.text2} />
                    <T v="small">{online ? 'Traduzindo…' : 'Traduzo quando a internet voltar'}</T>
                    <Pressable hitSlop={15} accessibilityRole="button" accessibilityLabel="Remover da fila" onPress={() => actions.set((st) => ({ outbox: (st.outbox || []).filter((o) => o.id !== item.id) }))}><Icon name="close" size={14} color={t.text3} /></Pressable>
                  </View>
                </View>
              );
            }
            const saved = state.saved.find((c) => c.fr === item.fr);
            return (
              <View style={{ gap: 6 }}>
                {/* VOCÊ DISSE × EU ENTENDI (7.4): o que chegou, como chegou. Correção aparece, nunca em silêncio. */}
                <View style={{ alignSelf: 'flex-end', maxWidth: '88%', backgroundColor: t.surface2, borderRadius: 18, borderBottomRightRadius: 4, padding: 12, gap: 6 }}>
                  <Text style={{ fontFamily: fonts.bodyBold, fontSize: fs.xs, color: t.text2 }}>{item.voice ? 'Você disse (o que o Canard ouviu)' : 'Você escreveu'}</Text>
                  <Text accessibilityLanguage={item.dir === 'fr-pt' ? 'fr-FR' : undefined} style={{ fontFamily: fonts.bodySemi, fontSize: fs.md, color: t.text }}>{item.source}</Text>
                  {(item.changes || []).length ? (
                    <View style={{ gap: 2 }}>
                      <Text style={{ fontFamily: fonts.bodyBold, fontSize: fs.xs, color: t.text2 }}>O Canard corrigiu</Text>
                      {item.changes.map((c) => (
                        <Text key={c.from + c.to} style={{ fontFamily: fonts.body, fontSize: fs.sm, color: t.text }}>
                          <Text style={{ textDecorationLine: 'line-through', color: t.text2 }}>{c.from}</Text>
                          {'  →  '}
                          <Text style={{ fontFamily: fonts.bodyBold }}>{c.to}</Text>
                        </Text>
                      ))}
                    </View>
                  ) : null}
                  {(item.kept || []).length ? <Text style={{ fontFamily: fonts.body, fontSize: fs.meta, color: t.text2 }}>Nome mantido como você disse: {item.kept.join(', ')}</Text> : null}
                  {(item.suggest || []).map((s) => (
                    <Pressable key={s.wrong} onPress={() => fixName(item, s)} disabled={busy} accessibilityRole="button" accessibilityLabel={`Ouvi ${s.wrong}. Trocar por ${s.right} e traduzir de novo`}
                      style={{ minHeight: 44, flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 12, borderRadius: 22, backgroundColor: t.primarySoft }}>
                      <Icon name="edit" size={14} color={t.link} />
                      <Text style={{ fontFamily: fonts.bodyBold, fontSize: fs.sm, color: t.link, flexShrink: 1 }}>Ouvi “{s.wrong}”. É “{s.right}”?</Text>
                    </Pressable>
                  ))}
                  <Pressable onPress={() => editAgain(item)} accessibilityRole="button" accessibilityLabel="Editar a frase e traduzir de novo" style={{ alignSelf: 'flex-end', minHeight: 36, justifyContent: 'center' }}>
                    <Text style={{ fontFamily: fonts.bodyBold, fontSize: fs.meta, color: t.link }}>Editar</Text>
                  </Pressable>
                </View>
                <View style={{ alignSelf: 'flex-start', maxWidth: '90%', backgroundColor: t.hero, borderRadius: 18, borderBottomLeftRadius: 4, padding: 14, gap: 8 }}>
                  <Text style={{ fontFamily: item.dir === 'pt-fr' ? fonts.displayItalic : fonts.bodyBold, fontSize: fs.lg, color: t.heroText }}>{item.translation}</Text>
                  {item.note ? (
                    // 7.3: componente "Uso" — título curto, 1–2 linhas, ícone do sistema em accent (sem lâmpada).
                    <View style={{ flexDirection: 'row', gap: 8, paddingTop: 8, borderTopWidth: 1, borderTopColor: t.heroLine }}>
                      <Icon name="info" size={16} color={t.accent} />
                      <View style={{ flex: 1 }}>
                        <Text style={{ fontFamily: fonts.bodyBold, fontSize: fs.xs, letterSpacing: 0.6, color: t.heroText2 }}>USO</Text>
                        <Text style={{ fontFamily: fonts.bodySemi, fontSize: fs.meta, lineHeight: 18, color: t.heroText }}>{item.note}</Text>
                      </View>
                    </View>
                  ) : null}
                  <View style={{ flexDirection: 'row', gap: 8, alignItems: 'center' }}>
                    <AudioButton text={item.fr} size={36} color="rgba(255,255,255,0.25)" />
                    <AudioButton text={item.fr} size={30} slow />
                    <View style={{ flex: 1 }} />
                    <Pressable onPress={() => { actions.toggleSaved({ fr: item.fr, pt: item.pt }); toast(saved ? 'Tirei de Minhas palavras' : 'Salvo em Minhas palavras', 'success', { label: 'Desfazer', onPress: () => actions.toggleSaved({ fr: item.fr, pt: item.pt }) }); }} accessibilityRole="button" accessibilityLabel={saved ? 'Tirar de Minhas palavras' : 'Salvar em Minhas palavras'} hitSlop={12} style={{ width: 48, height: 48, alignItems: 'center', justifyContent: 'center' }} accessibilityRole="button" accessibilityLabel={saved ? 'Tirar de Minhas palavras' : 'Salvar em Minhas palavras'}>
                      <Icon name="bookmark" size={22} color={t.heroText} fill={saved ? t.heroText : 'none'} />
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
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, alignSelf: 'center', paddingHorizontal: 12, paddingVertical: 6, borderRadius: radius.pill, backgroundColor: t.surface2 }}>
              <Icon name="cloudOff" size={16} color={t.text2} />
              <T v="caption">Offline · digite que eu traduzo quando a conexão voltar</T>
            </View>
          ) : null}
          {rec.recording ? (
            <View style={{ alignItems: 'center' }}><Waveform level={rec.level} active color={t.accent} /></View>
          ) : null}
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
            <TextInput
              ref={inputRef}
              value={text}
              onChangeText={setText}
              placeholder={dir === 'pt-fr' ? 'Digite em português…' : 'Écrivez en français…'}
              {...(dir === 'fr-pt' ? FRENCH_INPUT : null)}
              onSelectionChange={cur_ins.onSelectionChange}
              placeholderTextColor={t.text3}
              onSubmitEditing={() => sendText()}
              style={{ flex: 1, backgroundColor: t.bg, borderRadius: 22, paddingHorizontal: 16, paddingVertical: 12, fontFamily: fonts.bodySemi, fontSize: fs.md, color: t.text }}
            />
            {busy ? (
              <ActivityIndicator color={t.link} style={{ width: 52 }} />
            ) : text.trim() ? (
              <Pressable onPress={() => sendText()} accessibilityRole="button" accessibilityLabel="Traduzir" style={{ width: 52, height: 52, borderRadius: 26, backgroundColor: t.hero, alignItems: 'center', justifyContent: 'center' }}>
                <Icon name="send" size={22} color={t.heroText} />
              </Pressable>
            ) : (
              <Pressable accessibilityRole="button" accessibilityLabel={rec.recording ? 'Parar gravação' : 'Falar a frase'} onPress={() => (!online && !rec.recording ? toast('A tradução por voz precisa de internet. Digite a frase que eu guardo para depois!') : rec.recording ? rec.stop() : rec.start())} style={{ width: 52, height: 52, borderRadius: 26, opacity: online ? 1 : 0.5, backgroundColor: rec.recording ? t.error : t.hero, alignItems: 'center', justifyContent: 'center' }}>
                <Icon name={rec.recording ? 'stop' : 'mic'} size={24} color={rec.recording ? t.btn.error.fg : t.heroText} fill={rec.recording ? t.btn.error.fg : 'none'} />
              </Pressable>
            )}
          </View>
          {dir === 'fr-pt' ? <AccentBar onInsert={cur_ins.insert} /> : null}
        </View>
      ) : null}
      <View style={{ paddingHorizontal: 16 }}><MicGate rec={rec} /></View>
    </KeyboardAwareView>
  );
}

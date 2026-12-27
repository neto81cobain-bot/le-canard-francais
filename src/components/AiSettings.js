// Inteligência artificial (Le Canard 3, 7.10): mora na tela /ia; as outras telas só convidam e trazem para cá.
// A chave mora no cofre do celular (services/secrets): nunca vai para backup, nuvem, diagnóstico ou log.
import React, { useState, useEffect } from 'react';
import { View, Pressable, TextInput, ActivityIndicator } from 'react-native';
import { useStore } from '../store';
import { useTheme, fonts, radius } from '../theme';
import { T, Button } from './ui';
import Icon from './Icon';
import AiSteps from './AiSteps';
import { Alert, toast } from '../services/dialog';
import { setAiOverride, testAi, loadAiKey, aiUsageThisMonth } from '../services/ai';
import { setAiKey, maskKey } from '../services/secrets';
import { CONFIG } from '../services/config';

export default function AiSettingsPanel() {
  const { state, actions } = useStore();
  const t = useTheme();
  const s = state.settings;
  const [groq, setGroq] = useState('');
  const [apiUrl, setApiUrl] = useState(s.apiUrl || '');
  const [aiTest, setAiTest] = useState(null);
  const [urlOpen, setUrlOpen] = useState(false);
  const [usage, setUsage] = useState(null);
  useEffect(() => { aiUsageThisMonth().then(setUsage).catch(() => {}); }, []);
  const activate = async () => {
    const k = groq.trim();
    setAiTest({ busy: true });
    setAiOverride({ apiUrl: s.apiUrl, key: k });
    try {
      const r = await testAi();
      await setAiKey(k);
      actions.setSettings({ aiKeyHint: maskKey(k) });
      setGroq('');
      setAiTest({ ok: true, text: `Funcionando: “bom dia” → ${r}` });
    } catch {
      await loadAiKey(s.apiUrl);
      setAiTest({ ok: false, text: 'Não funcionou. Confira se colou a chave inteira e se há internet. Nada foi salvo.' });
    }
  };
  return (
          <View style={{ paddingHorizontal: 20, gap: 12 }}>
            <T v="small">Com IA, o app dá nota à sua pronúncia, traduz por voz e conversa com você. Sem IA, conversas guiadas, sons e lições continuam funcionando.</T>
            {s.aiKeyHint ? (
              <>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                  <Icon name="lock" size={18} color={t.text2} />
                  <T v="bodyBold" style={{ flex: 1 }}>Chave salva: {s.aiKeyHint}</T>
                </View>
                <T v="caption">Fica no cofre do celular. Não vai para backup, nuvem nem diagnóstico. As avaliações usam a sua conta Groq.</T>
                {/* 7.10: consumo aproximado do mês — quem paga é você, então o app mostra. */}
                {usage ? <T v="caption" color={t.text2}>Este mês, neste celular: {usage.chat || 0} pedidos de texto e {usage.audio || 0} de áudio à IA. No plano grátis da Groq isso costuma caber; o limite aparece no site da Groq.</T> : null}
                <View style={{ flexDirection: 'row', gap: 10 }}>
                  <Button title="Testar" icon="sparkles" small variant="secondary" style={{ flex: 1 }} onPress={async () => { setAiTest({ busy: true }); try { const r = await testAi(); setAiTest({ ok: true, text: `Funcionando: “bom dia” → ${r}` }); } catch { setAiTest({ ok: false, text: 'Não respondeu. Confira a internet ou se a chave ainda vale no site da Groq.' }); } }} />
                  <Button title="Remover chave" small variant="secondary" style={{ flex: 1 }} onPress={() => Alert.alert('Remover a chave de IA?', 'A avaliação de fala, o tradutor e a conversa param até você colar outra.', [{ text: 'Cancelar', style: 'cancel' }, { text: 'Remover', style: 'destructive', onPress: async () => { await setAiKey(''); setAiOverride({ apiUrl: s.apiUrl, key: '' }); actions.setSettings({ aiKeyHint: '' }); setAiTest(null); } }])} />
                </View>
              </>
            ) : (
              <>
                <TextInput value={groq} onChangeText={setGroq} placeholder="Cole a chave aqui (gsk_…)" placeholderTextColor={t.text3} autoCapitalize="none" autoCorrect={false} secureTextEntry accessibilityLabel="Chave Groq" style={{ minHeight: 48, backgroundColor: t.surface, borderRadius: radius.md, padding: 12, fontFamily: fonts.bodySemi, color: t.text, borderWidth: 1, borderColor: t.inputBorder }} />
                <AiSteps disabled={!groq.trim()} loading={!!aiTest?.busy} onActivate={activate} />
              </>
            )}
            {aiTest?.text ? <T v="small" color={aiTest.ok ? t.successText : t.error}>{aiTest.text}</T> : null}
            {aiTest?.busy && s.aiKeyHint ? <ActivityIndicator color={t.link} /> : null}
            <Pressable onPress={() => setUrlOpen(true)} accessibilityRole="button" style={{ minHeight: 44, justifyContent: 'center' }}>
              <T v="caption" color={t.link}>Tenho um servidor próprio (avançado)</T>
            </Pressable>
            {urlOpen ? (
              <>
                <TextInput value={apiUrl} onChangeText={setApiUrl} placeholder={CONFIG.apiUrl || 'https://seu-servidor…'} placeholderTextColor={t.text3} autoCapitalize="none" autoCorrect={false} accessibilityLabel="Endereço do servidor de IA" style={{ minHeight: 48, backgroundColor: t.bg, borderRadius: radius.md, padding: 12, fontFamily: fonts.bodySemi, color: t.text, borderWidth: 1, borderColor: t.inputBorder }} />
                <Button title="Usar este servidor" small variant="secondary" onPress={() => { actions.setSettings({ apiUrl: apiUrl.trim() }); toast('Servidor salvo'); }} />
              </>
            ) : null}
          </View>
  );
}

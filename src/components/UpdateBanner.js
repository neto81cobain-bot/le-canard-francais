// Atualização da interface sem interromper (Le Canard 3, cap. 8.2).
// - Só aparece na aba Aprender, que só existe depois do onboarding: nunca antes da primeira aula nem no meio da lição.
// - "Reiniciar" aplica agora; "Depois" vira um selo discreto "Atualização pendente" e o banner volta em 24 h.
// - Se a última interface baixada quebrou ao abrir, o app voltou sozinho para a anterior: avisamos uma vez.
import React, { useEffect, useState } from 'react';
import { View, Text, Pressable } from 'react-native';
import * as Updates from 'expo-updates';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useTheme, type, radius, space } from '../theme';
import Icon from './Icon';

const SNOOZE_KEY = 'lcf_update_snooze';
const ROLLBACK_KEY = 'lcf_rollback_seen';
const DAY = 24 * 3600 * 1000;

const restart = () => Updates.reloadAsync().catch(() => {});

export function useUpdateState() {
  const { isUpdatePending, downloadedUpdate } = Updates.useUpdates();
  const id = downloadedUpdate?.updateId || 'pending';
  const [snoozedAt, setSnoozedAt] = useState(null);
  useEffect(() => {
    AsyncStorage.getItem(SNOOZE_KEY).then((v) => {
      try { const s = JSON.parse(v || 'null'); if (s && s.id === id) setSnoozedAt(s.at); } catch {}
    });
  }, [id]);
  const snooze = () => {
    const at = Date.now();
    setSnoozedAt(at);
    AsyncStorage.setItem(SNOOZE_KEY, JSON.stringify({ id, at })).catch(() => {});
  };
  const snoozed = !!snoozedAt && Date.now() - snoozedAt < DAY;
  // 8.2: changelog curto, quando o pacote traz um (metadados da atualização). Fora do app.json de propósito:
  // mudar o app.json muda o fingerprint e cortaria a OTA de quem já instalou.
  const m = downloadedUpdate?.manifest || {};
  const changelog = m.extra?.expoClient?.extra?.changelog || m.metadata?.message || '';
  return { pending: !!isUpdatePending, snoozed, snooze, changelog };
}

// Selo pequeno para o cabeçalho: quem adiou sabe que está na interface anterior.
export function UpdatePendingBadge({ upd }) {
  const t = useTheme();
  if (!upd.pending || !upd.snoozed) return null;
  return (
    <Pressable onPress={restart} accessibilityRole="button" accessibilityLabel="Atualização pendente. Toque para reiniciar e usar a interface nova."
      style={{ minHeight: 32, flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: space(3), borderRadius: radius.full, backgroundColor: t.primarySoft }}>
      <Icon name="download" size={14} color={t.link} />
      <Text style={[type.caption, { color: t.link }]}>Atualização pendente</Text>
    </Pressable>
  );
}

export default function UpdateBanner({ upd }) {
  const t = useTheme();
  const [rollback, setRollback] = useState(false);
  useEffect(() => {
    if (!Updates.isEmergencyLaunch) return;
    const reason = String(Updates.emergencyLaunchReason || 'x').slice(0, 80);
    AsyncStorage.getItem(ROLLBACK_KEY).then((v) => { if (v !== reason) setRollback(reason); });
  }, []);

  if (rollback) {
    return (
      <View accessibilityLiveRegion="polite" style={{ marginBottom: space(4), padding: space(4), borderRadius: radius.lg, backgroundColor: t.surface2, gap: space(2) }}>
        <Text style={[type.cardTitle, { color: t.text }]}>Voltamos para a versão anterior</Text>
        <Text style={[type.small, { color: t.text2 }]}>A última atualização da interface não abriu direito neste celular, então o app voltou sozinho para a que funcionava. Seu progresso está salvo.</Text>
        <Pressable onPress={() => { AsyncStorage.setItem(ROLLBACK_KEY, rollback).catch(() => {}); setRollback(false); }} accessibilityRole="button" style={{ alignSelf: 'flex-start', minHeight: 44, justifyContent: 'center' }}>
          <Text style={[type.label, { color: t.link }]}>Entendi</Text>
        </Pressable>
      </View>
    );
  }
  if (!upd.pending || upd.snoozed) return null;
  return (
    <View accessibilityLiveRegion="polite" style={{ marginBottom: space(4), flexDirection: 'row', alignItems: 'center', gap: space(3), padding: space(3), paddingLeft: space(4), borderRadius: radius.lg, backgroundColor: t.primarySoft }}>
      <Icon name="download" size={20} color={t.link} />
      <View style={{ flex: 1, minWidth: 0 }}>
        <Text style={[type.cardTitle, { color: t.text }]}>Interface nova pronta</Text>
        {upd.changelog ? <Text style={[type.small, { color: t.text }]}>{upd.changelog}</Text> : null}
        <Text style={[type.small, { color: t.text2 }]}>Já baixou no Wi‑Fi. Reinicia em segundos e seu progresso fica salvo.</Text>
      </View>
      <View style={{ alignItems: 'flex-end' }}>
        <Pressable onPress={restart} accessibilityRole="button" style={{ minHeight: 40, paddingHorizontal: space(3), borderRadius: radius.full, backgroundColor: t.btn.primary.bg, justifyContent: 'center' }}>
          <Text style={[type.label, { color: t.btn.primary.fg }]}>Reiniciar</Text>
        </Pressable>
        <Pressable onPress={upd.snooze} accessibilityRole="button" style={{ minHeight: 36, justifyContent: 'center', paddingHorizontal: space(2) }}>
          <Text style={[type.caption, { color: t.link }]}>Depois</Text>
        </Pressable>
      </View>
    </View>
  );
}

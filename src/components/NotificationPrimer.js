// Priming de notificação (Le Canard 3, 8.4): o pedido do Android só vem depois da explicação do app, e só depois da
// primeira lição completa (antes disso a pessoa ainda não viu valor). Com o horário que ela escolheu no onboarding.
// "Agora não" não gasta o pedido do sistema; depois de 2 recusas o app para de perguntar.
import React, { useEffect, useState } from 'react';
import { View, Text, Pressable, Linking } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useStore } from '../store';
import { useTheme, type, space } from '../theme';
import { Sheet } from './ui';
import { TactileActionButton } from './kit';
import { DuckIllustration } from './art/illustration';
import { notifPermission, ensurePermission } from '../services/notifications';

const KEY = 'lcf_notif_primer';
const DAY = 24 * 3600 * 1000;

export default function NotificationPrimer() {
  const { state, actions } = useStore();
  const t = useTheme();
  const [open, setOpen] = useState(false);
  const r = state.profile.reminder || {};
  const studied = Object.values(state.lessons || {}).some((l) => l?.done);
  const wants = r.enabled !== false;
  useEffect(() => {
    if (!state.onboarded || !studied || !wants) return;
    let alive = true;
    (async () => {
      const p = await notifPermission();
      if (p.granted || !p.canAskAgain) return;
      let s = {};
      try { s = JSON.parse((await AsyncStorage.getItem(KEY)) || '{}'); } catch {}
      if ((s.no || 0) >= 2 || (s.at && Date.now() - s.at < 3 * DAY)) return;
      if (alive) setOpen(true);
    })();
    return () => { alive = false; };
  }, [state.onboarded, studied, wants]);

  const later = async () => {
    setOpen(false);
    let s = {};
    try { s = JSON.parse((await AsyncStorage.getItem(KEY)) || '{}'); } catch {}
    AsyncStorage.setItem(KEY, JSON.stringify({ no: (s.no || 0) + 1, at: Date.now() })).catch(() => {});
  };
  const allow = async () => {
    setOpen(false);
    const ok = await ensurePermission({ ask: true });
    if (ok) actions.set({ notifAskedAt: Date.now() }); // reprograma os lembretes agora
    else {
      const p = await notifPermission();
      if (!p.canAskAgain) Linking.openSettings().catch(() => {});
    }
  };

  const hh = String(r.hour ?? 19).padStart(2, '0');
  const mm = String(r.minute ?? 0).padStart(2, '0');
  return (
    <Sheet visible={open} onClose={later} title="Lembrete diário">
      <View style={{ alignItems: 'center', gap: space(3) }}>
        <DuckIllustration mood="happy" accessory="scarf" size={110} />
        <Text style={[type.sectionTitle, { color: t.text, textAlign: 'center' }]}>Te lembro às {hh}:{mm}, como você pediu</Text>
        <Text style={[type.body, { color: t.text2, textAlign: 'center' }]}>Um aviso por dia, no horário que você escolheu. Dá para mudar a hora ou desligar em Configurações, Lembretes.</Text>
        <TactileActionButton title="Permitir lembretes" icon="bell" onPress={allow} style={{ alignSelf: 'stretch', marginTop: space(2) }} />
        <Pressable onPress={later} accessibilityRole="button" style={{ minHeight: 48, justifyContent: 'center' }}>
          <Text style={[type.label, { color: t.link }]}>Agora não</Text>
        </Pressable>
      </View>
    </Sheet>
  );
}

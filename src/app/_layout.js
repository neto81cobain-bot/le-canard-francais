import React, { useEffect, useRef } from 'react';
import { View, AppState, Share } from 'react-native';
import { Stack, SplashScreen, usePathname } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useFonts } from 'expo-font';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import * as SystemUI from 'expo-system-ui';
import { Fraunces_700Bold } from '@expo-google-fonts/fraunces/700Bold';
import { Fraunces_600SemiBold } from '@expo-google-fonts/fraunces/600SemiBold';
import { Fraunces_600SemiBold_Italic } from '@expo-google-fonts/fraunces/600SemiBold_Italic';
import { Nunito_500Medium } from '@expo-google-fonts/nunito/500Medium';
import { Nunito_600SemiBold } from '@expo-google-fonts/nunito/600SemiBold';
import { Nunito_700Bold } from '@expo-google-fonts/nunito/700Bold';
import { Nunito_800ExtraBold } from '@expo-google-fonts/nunito/800ExtraBold';
import { StoreProvider, useStore, getStateSnapshotForCloud } from '../store';
import { ThemeProvider, useTheme } from '../theme';
import { BootSkeleton, BootSplash } from '../components/kit';
import * as NativeSplash from 'expo-splash-screen';
import Celebration from '../components/Celebration';
import DialogHost from '../components/DialogHost';
import { toast } from '../services/dialog';
import { isWeb, installWebShims } from '../services/webfile';
import { useDesktop, useFocusMode, useKeyboardShortcuts, Sidebar, RightRail } from '../components/desktop';

installWebShims(Share, toast);
import { RootErrorScreen } from '../components/ErrorBoundary';
import { installGlobalHandler } from '../services/diagnostics';
import { setFeedbackPrefs, fx } from '../services/feedback';
import { setSpeechRate, stopSpeaking } from '../services/speech';
import { setA11y } from '../services/a11y';
import { loadAiKey } from '../services/ai';
import { setAiKey, getAiKey, maskKey } from '../services/secrets';
import { scheduleReminders, defaultReminders } from '../services/notifications';
import { OfflineBanner } from '../components/Offline';
import { useOnline, isNetworkError, markOffline } from '../services/net';
import { processOutbox } from '../services/outbox';
import { dueItems, usualHour } from '../store/logic';

function smartNightly(n, hours) {
  if (!n?.auto) return n;
  const h = usualHour(hours);
  return h == null ? { ...n, hour: 21, minute: 30 } : { ...n, hour: h, minute: 0, usual: true };
}
import { pushProgress, takeCheers } from '../services/cloud';
import { dayKey, weekKey, mondayKey } from '../store/dates';

installGlobalHandler();
SplashScreen.preventAutoHideAsync().catch(() => {});
// 6.3: saída da splash em fade curto (≤ 400 ms), sem frame lavado pela metade.
try { NativeSplash.setOptions({ duration: 300, fade: true }); } catch {}

export function ErrorBoundary(props) {
  return <RootErrorScreen {...props} />;
}

function Effects() {
  const { state, actions } = useStore();
  // Trocou de tela? A voz para (nada de áudio “fantasma” depois de sair).
  const pathname = usePathname();
  useEffect(() => { stopSpeaking(); fx.newScreen(); }, [pathname]); // tela nova: zera o teto de 2 vibrações
  const lastSync = useRef(0);
  const lastBackup = useRef(0);
  const online = useOnline();
  const stateRef = useRef(state);
  stateRef.current = state;

  // Back online: send what was queued (translations, diary) and sync right away
  useEffect(() => {
    if (!online) return;
    processOutbox(() => stateRef.current, actions);
    if (state.auth) { lastSync.current = 0; sync(true); }
  }, [online]);
  useEffect(() => {
    if (online && (state.outbox || []).length) processOutbox(() => stateRef.current, actions);
  }, [(state.outbox || []).length]);

  useEffect(() => {
    setFeedbackPrefs({ sounds: state.settings.sounds, haptics: state.settings.haptics, pack: state.settings.soundPack || 'canard', tapSound: state.settings.tapSound !== false });
    setSpeechRate(state.settings.speechRate);
    setA11y({ textScale: state.settings.textScale, reduceMotion: state.settings.reduceMotion });
  }, [state.settings]);

  // Chave de IA (7.10): mora no cofre do Android, não no progresso. Versões antigas guardavam junto com o
  // progresso (e ela ia para o backup): na primeira abertura ela muda para o cofre e sai do progresso.
  useEffect(() => {
    (async () => {
      const old = state.settings.ownGroqKey;
      if (old) {
        const ok = await setAiKey(old);
        if (ok) actions.setSettings({ ownGroqKey: '', aiKeyHint: maskKey(old) });
      }
      const k = old || (await getAiKey());
      await loadAiKey(state.settings.apiUrl);
      const hint = maskKey(k);
      if ((state.settings.aiKeyHint || '') !== hint) actions.setSettings({ aiKeyHint: hint });
    })();
  }, [state.settings.apiUrl, state.settings.ownGroqKey, state.settings.aiKeyHint]);

  // Atualização baixada em segundo plano: nada de modal (interrompia o onboarding). Quem avisa é o
  // UpdateBanner na aba Aprender, que só existe depois do onboarding e fora da lição.

  // Reminders follow the streak state
  useEffect(() => {
    if (!state.onboarded) return;
    const reminders = (state.settings.reminders || defaultReminders(state.profile.reminder, state.settings.nightly)).map((r) => smartNightly(r, state.studyHours));
    scheduleReminders({
      reminders,
      practicedToday: state.streak.lastDay === dayKey(),
      streakCount: state.streak.count,
      due: dueItems(state.srs, Date.now(), 999).length,
      worried: state.settings.worriedPing !== false,
    });
  }, [state.onboarded, state.profile.reminder, state.settings.notifStreak, state.settings.nightly, state.settings.reminders, state.settings.worriedPing, state.studyHours, state.streak.lastDay, state.streak.count, state.daily?.date, state.notifAskedAt]);

  // Cloud sync: on open, when progress changes (throttled) and on background
  const sync = async (force) => {
    if (!state.auth || !online) return;
    if (!force && Date.now() - lastSync.current < 60 * 1000) return;
    lastSync.current = Date.now();
    try {
      const doBackup = force || Date.now() - lastBackup.current > 10 * 60 * 1000;
      if (doBackup) lastBackup.current = Date.now();
      const a = await pushProgress(state.auth, state, doBackup ? getStateSnapshotForCloud(state) : null);
      if (a.idToken !== state.auth.idToken) actions.setAuth(a);
      if (state.lastSyncError || !state.lastSyncAt || Date.now() - state.lastSyncAt > 5 * 60 * 1000) actions.set({ lastSyncAt: Date.now(), lastSyncError: null });
      const cheers = await takeCheers(a);
      if (cheers.length) {
        const wk = weekKey();
        actions.set((s) => {
          const duelsIn = cheers.filter((c) => c.kind === 'duel' && c.from && c.week === wk && !(s.duels || []).find((d) => d.uid === c.from && d.week === wk));
          const friends = [...(s.friends || [])];
          duelsIn.forEach((d) => { if (!friends.find((f) => f.uid === d.from)) friends.push({ uid: d.from, name: d.name }); });
          return {
            cheers: [...(s.cheers || []), ...cheers].slice(-10),
            friends,
            duels: [...(s.duels || []), ...duelsIn.map((d) => ({ uid: d.from, name: d.name, week: wk, mon: mondayKey(), theme: d.theme || 'xp', theirXP: 0, status: 'active', invitedBy: 'them' }))],
          };
        });
      }
    } catch (e) {
      if (e?.code !== 'rules' && isNetworkError(e)) markOffline();
      if (e?.code === 'rules' && state.lastSyncError !== e.message) actions.set({ lastSyncError: e.message });
    }
  };
  useEffect(() => { sync(false); }, [state.xp, state.auth?.uid]);
  useEffect(() => {
    const sub = AppState.addEventListener('change', (st) => { if (st === 'background') sync(true); });
    return () => sub.remove();
  });
  return null;
}

function Shell() {
  const { state } = useStore();
  setA11y({ textScale: state.settings.textScale, reduceMotion: state.settings.reduceMotion });
  const t = useTheme();
  const { desktop, wide } = useDesktop();
  const focus = useFocusMode();
  useKeyboardShortcuts(isWeb);
  useEffect(() => {
    SystemUI.setBackgroundColorAsync(t.bg).catch(() => {});
  }, [t.bg]);
  // Computador: barra lateral + conteúdo + painel. Lições ficam em modo foco, centralizadas.
  const column = desktop
    ? { flex: 1, width: '100%', maxWidth: focus ? 820 : 760, alignSelf: 'center' }
    : isWeb
      ? { flex: 1, width: '100%', maxWidth: 560, alignSelf: 'center', borderLeftWidth: 1, borderRightWidth: 1, borderColor: t.border || 'transparent' }
      : { flex: 1 };
  return (
    <View style={{ flex: 1, backgroundColor: t.bg }}>
      <StatusBar style={t.statusBar} />
      <View style={{ flex: 1, flexDirection: 'row' }}>
      {desktop && !focus ? <Sidebar /> : null}
      <View style={{ flex: 1 }}>
      <View style={column}>
      <Stack screenOptions={{ headerShown: false, animation: 'slide_from_right', contentStyle: { backgroundColor: t.bg } }}>
        <Stack.Screen name="index" options={{ animation: 'fade' }} />
        <Stack.Screen name="onboarding" options={{ animation: 'fade', gestureEnabled: false }} />
        <Stack.Screen name="(tabs)" options={{ animation: 'fade' }} />
        <Stack.Screen name="lesson/[id]" options={{ animation: 'slide_from_bottom', gestureEnabled: false }} />
        <Stack.Screen name="practice/[mode]" options={{ animation: 'slide_from_bottom', gestureEnabled: false }} />
      </Stack>
      </View>
      </View>
      {wide && !focus ? <RightRail /> : null}
      </View>
      <Effects />
      <Celebration />
      <OfflineBanner />
      <DialogHost />
    </View>
  );
}

function Themed() {
  const { state } = useStore();
  return (
    <ThemeProvider preference={state.settings.theme}>
      <Shell />
    </ThemeProvider>
  );
}

export default function RootLayout() {
  const [loaded] = useFonts({
    Fraunces_700Bold,
    Fraunces_600SemiBold,
    Fraunces_600SemiBold_Italic,
    Nunito_500Medium,
    Nunito_600SemiBold,
    Nunito_700Bold,
    Nunito_800ExtraBold,
  });
  useEffect(() => {
    if (loaded) SplashScreen.hideAsync().catch(() => {});
  }, [loaded]);
  // Enquanto as fontes carregam, a splash nativa vira a do app (mesmo desenho) e ganha indicador após 600 ms (6.3).
  if (!loaded) return <BootSplash />;
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <StoreProvider fallback={<BootSkeleton />}>
          <Themed />
        </StoreProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

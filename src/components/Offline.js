// Offline UI: a friendly card for features that need internet, and a slim global banner.
import React, { useEffect, useRef, useState } from 'react';
import { View, Text, Animated, Easing, Pressable } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { router, useSegments } from 'expo-router';
import { useFocusMode } from './desktop';
import { useTheme, fonts, radius, elevation, fs } from '../theme';
import Icon from './Icon';
import { T, Button } from './ui';
import Duck from './Duck';
import { useOnline, checkOnline } from '../services/net';

const WORKS = [
  ['book', 'Lições', '/(tabs)'],
  ['refresh', 'Revisão', { pathname: '/practice/[mode]', params: { mode: 'review' } }],
  ['notebook', 'Biblioteca', '/library'],
  ['cards', 'Flashcards', '/flashcards'],
  ['keyboard', 'Ditado', { pathname: '/practice/[mode]', params: { mode: 'dictation' } }],
  ['headphones', 'Sons', '/sounds'],
  ['layers', 'Vocabulário', '/vocab'],
  ['list', 'Gramática', '/grammar'],
  ['🎧', 'Mãos-livres', '/handsfree'],
  ['✈️', 'Viagem', '/travel'],
];

export function OfflineCard({ title = 'Sem internet por aqui', text, note, style, compact }) {
  const t = useTheme();
  const [busy, setBusy] = useState(false);
  const float = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    const l = Animated.loop(Animated.sequence([
      Animated.timing(float, { toValue: 1, duration: 1600, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
      Animated.timing(float, { toValue: 0, duration: 1600, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
    ]));
    l.start();
    return () => l.stop();
  }, []);
  const retry = async () => {
    setBusy(true);
    await checkOnline({ force: true });
    setBusy(false);
  };
  return (
    <View style={[{ ...elevation(t, 1), borderRadius: radius.xl, backgroundColor: t.surface, borderWidth: 1, borderColor: t.border, overflow: 'hidden' }, style]}>
      <View style={{ backgroundColor: t.surface2, alignItems: 'center', paddingTop: compact ? 14 : 22, paddingBottom: 12 }}>
        <View style={{ position: 'absolute', top: 14, right: 18, flexDirection: 'row', gap: 4, opacity: 0.6 }}>
          {[10, 16, 22].map((h, i) => (
            <View key={i} style={{ width: 6, height: h, borderRadius: 3, alignSelf: 'flex-end', backgroundColor: i === 0 ? t.text3 : t.border }} />
          ))}
        </View>
        <Animated.View style={{ transform: [{ translateY: float.interpolate({ inputRange: [0, 1], outputRange: [0, -6] }) }] }}>
          <Duck mood="offline" size={compact ? 84 : 112} />
        </Animated.View>
      </View>
      <View style={{ padding: 18, gap: 10 }}>
        <Text style={{ fontFamily: fonts.display, fontSize: fs.lg, color: t.text, textAlign: 'center' }}>{title}</Text>
        {text ? <T v="body" center color={t.text2}>{text}</T> : null}
        {note ? (
          <View style={{ flexDirection: 'row', gap: 8, paddingLeft: 12, paddingVertical: 2, borderLeftWidth: 2, borderLeftColor: t.text }}>
            
            <T v="small" color={t.text} style={{ flex: 1 }}>{note}</T>
          </View>
        ) : null}
        {!compact ? (
          <>
            <T v="label" style={{ marginTop: 4 }}>Funciona sem internet</T>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
              {WORKS.map(([e, l, to]) => (
                <Pressable key={l} onPress={() => router.push(to)} style={{ flexDirection: 'row', alignItems: 'center', gap: 6, minHeight: 36, paddingHorizontal: 12, borderRadius: radius.pill, backgroundColor: t.successSoft }}>
                  <Icon name={e} size={15} color={t.success} />
                  <Text style={{ fontFamily: fonts.bodyBold, fontSize: fs.meta, lineHeight: 18, color: t.success }}>{l}</Text>
                </Pressable>
              ))}
            </View>
          </>
        ) : null}
        <Button title={busy ? 'Procurando sinal…' : 'Tentar de novo'} icon="refresh" small variant="secondary" disabled={busy} onPress={retry} />
      </View>
    </View>
  );
}

// Slim banner shown on top of every screen while offline; says "back online" when it returns.
export function OfflineBanner() {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const on = useOnline();
  const [show, setShow] = useState(null); // 'off' | 'back' | null
  // Embaixo, não em cima: no topo o aviso cobria o título de cada tela. Nas abas fica logo acima da barra;
  // durante aula e exercício some (a aula funciona offline e o aviso cobriria o botão Verificar).
  const seg = useSegments();
  const focus = useFocusMode();
  const inTabs = seg[0] === '(tabs)';
  const y = useRef(new Animated.Value(80)).current;
  const first = useRef(true);
  useEffect(() => {
    if (first.current) { first.current = false; if (on) return; }
    setShow(on ? 'back' : 'off');
    Animated.spring(y, { toValue: 0, useNativeDriver: true, friction: 8 }).start();
    const id = setTimeout(() => Animated.timing(y, { toValue: 80, duration: 300, useNativeDriver: true }).start(() => setShow(null)), on ? 2200 : 3000); // curto: o aviso flutua por cima do título da tela
    return () => clearTimeout(id);
  }, [on]);
  if (!show || focus) return null;
  const off = show === 'off';
  return (
    <Animated.View pointerEvents="box-none" style={{ position: 'absolute', bottom: insets.bottom + (inTabs ? 84 : 16), left: 0, right: 0, alignItems: 'center', transform: [{ translateY: y }], zIndex: 50, elevation: 50 }}>
      <Pressable onPress={() => off && checkOnline({ force: true })} style={{ flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 14, paddingVertical: 8, borderRadius: radius.pill, minHeight: 36, backgroundColor: off ? (t.mode === 'dark' ? t.surface3 : t.text) : t.btn.success.bg, ...elevation(t, 2), borderWidth: 0 }}>
        <Icon name={off ? 'cloudOff' : 'cloud'} size={16} color={off ? (t.mode === 'dark' ? t.text : t.bg) : t.btn.success.fg} stroke={2.2} />
        <Text style={{ fontFamily: fonts.bodyBold, fontSize: fs.meta, color: off ? (t.mode === 'dark' ? t.text : t.bg) : t.btn.success.fg }}>{off ? 'Sem internet · seu progresso está salvo' : 'De volta online!'}</Text>
      </Pressable>
    </Animated.View>
  );
}

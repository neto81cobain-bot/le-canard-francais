import React, { useEffect, useMemo, useRef, useState } from 'react';
import { View, Animated, Easing, Dimensions, Text, Pressable } from 'react-native';
import { FrenchDiacriticBar } from './kit';
import { useTheme, fonts, motion, radius, ART, fs } from '../theme';
import Icon from './Icon';
import { Tap } from './ui';
import { speak, setSpeechRate } from '../services/speech';
import { useStore } from '../store';
import { a11y } from '../services/a11y';
import { glossOf } from '../content/glossary';

// Voice speed pill (cycles; saved in settings, applies everywhere)
const SPEEDS = [[0.6, '0.6×'], [0.75, '0.75×'], [0.9, '1×'], [1.05, '1.15×'], [1.2, '1.3×']];
export function SpeedChip({ style }) {
  const t = useTheme();
  const { state, actions } = useStore();
  const cur = state.settings.speechRate || 0.9;
  const i = Math.max(0, SPEEDS.findIndex(([v]) => Math.abs(v - cur) < 0.01));
  const next = () => {
    const [v] = SPEEDS[(i + 1) % SPEEDS.length];
    setSpeechRate(v);
    actions.setSettings({ speechRate: v });
  };
  return (
    <Pressable onPress={next} hitSlop={8} style={({ pressed }) => [{ flexDirection: 'row', alignItems: 'center', gap: 4, height: 32, paddingHorizontal: 10, borderRadius: radius.pill, borderWidth: 1, borderColor: t.borderStrong, backgroundColor: pressed ? t.surface2 : 'transparent' }, style]} accessibilityRole="button" accessibilityLabel={`Velocidade do áudio, ${SPEEDS[i][1]}. Tocar para mudar`}>
      <Icon name={cur < 0.8 ? 'turtle' : 'volume'} size={14} color={t.text2} />
      <Text style={{ fontFamily: fonts.bodyBold, fontSize: fs.meta, color: t.text2, fontVariant: ['tabular-nums'] }}>{SPEEDS[i][1]}</Text>
    </Pressable>
  );
}

// ─── AUDIO BUTTONS ────────────────────────────────────────
export function AudioButton({ text, size = 52, slow, autoPlay, color, style }) {
  const t = useTheme();
  const [playing, setPlaying] = useState(false);
  const pulse = useRef(new Animated.Value(0)).current;

  const run = () => {
    setPlaying(true);
    speak(text, { slow, onDone: () => setPlaying(false) });
  };
  useEffect(() => {
    if (autoPlay) {
      const id = setTimeout(run, 250);
      return () => clearTimeout(id);
    }
  }, [text, autoPlay]);
  // Tocando: um anel sai do botão e some (onda sonora), em vez do botão inteiro pulsar.
  useEffect(() => {
    if (!playing || a11y.reduceMotion) return pulse.setValue(0);
    const l = Animated.loop(Animated.timing(pulse, { toValue: 1, duration: 1100, easing: motion.standard, useNativeDriver: true }));
    pulse.setValue(0);
    l.start();
    return () => l.stop();
  }, [playing]);

  const bg = color || (slow ? 'transparent' : t.ink);
  return (
    <Tap onPress={run} hitSlop={size < 44 ? Math.ceil((44 - size) / 2) : 0} style={[{ alignItems: 'center' }, style]} scaleTo={0.94} accessibilityLabel={slow ? 'Ouvir devagar' : 'Ouvir'} accessibilityState={{ busy: playing }}>
      {playing && !slow ? (
        <Animated.View
          pointerEvents="none"
          style={{
            position: 'absolute',
            width: size,
            height: size,
            borderRadius: size / 2,
            borderWidth: 2,
            borderColor: bg === 'transparent' ? t.borderStrong : bg,
            opacity: pulse.interpolate({ inputRange: [0, 1], outputRange: [0.5, 0] }),
            transform: [{ scale: pulse.interpolate({ inputRange: [0, 1], outputRange: [1, 1.45] }) }],
          }}
        />
      ) : null}
      <View
        style={{
          width: size,
          height: size,
          borderRadius: size / 2,
          backgroundColor: bg,
          alignItems: 'center',
          justifyContent: 'center',
          borderWidth: slow ? 1.5 : 0,
          borderColor: t.borderStrong,
        }}
      >
        <Icon name={slow ? 'turtle' : 'volume'} size={Math.round(size * 0.46)} color={slow ? t.text2 : color ? t.bg : t.onInk} stroke={2.3} />
      </View>
      {/* A tartaruga sempre com legenda: ícone sozinho não diz "devagar". */}
      {slow ? <Text importantForAccessibility="no" accessibilityElementsHidden style={{ fontFamily: fonts.bodySemi, fontSize: fs.xs, lineHeight: 15, color: t.text2, textAlign: 'center', marginTop: 2 }}>lento</Text> : null}
    </Tap>
  );
}

// Card de áudio: botão principal grande + tartaruga COM rótulo "lento" (não é ícone solto).
export function AudioPair({ text, size = 72, autoPlay }) {
  const s = Math.max(size, 80);
  return (
    <View style={{ flexDirection: 'row', gap: 16, alignItems: 'center', paddingVertical: 4 }}>
      <AudioButton text={text} size={s} autoPlay={autoPlay} />
      <AudioButton text={text} size={56} slow />
    </View>
  );
}

// Tap a French sentence: words can be pronounced individually.
// Frase em francês “tocável”: cada palavra fala sozinha e mostra o significado embaixo.
export function SpeakableText({ text, style, color, gloss }) {
  const t = useTheme();
  const [tip, setTip] = useState(null);
  const timer = useRef(null);
  useEffect(() => () => clearTimeout(timer.current), []);
  const parts = String(text || '').split(/(\s+)/);
  const tap = (p, i) => {
    const w = p.replace(/[.,!?;:«»"“”…]/g, '');
    speak(w);
    // Numa palavra solta (“O que significa?”), mostrar o significado entregaria a resposta.
    const allow = gloss ?? /\s/.test(String(text || '').trim());
    const g = allow ? glossOf(w) : null;
    clearTimeout(timer.current);
    setTip(g ? { i, w, g } : null);
    if (g) timer.current = setTimeout(() => setTip(null), 3500);
  };
  return (
    <View>
      <Text accessibilityLanguage="fr-FR" style={[{ fontFamily: fonts.displayItalic, fontSize: fs.opt, lineHeight: 31, color: color || t.text }, style]}>
        {parts.map((p, i) =>
          /\s+/.test(p) ? p : (
            <Text key={i} onPress={() => tap(p, i)} suppressHighlighting style={tip?.i === i ? { textDecorationLine: 'underline' } : null}>
              {p}
            </Text>
          )
        )}
      </Text>
      {tip ? (
        <View style={{ alignSelf: 'flex-start', flexDirection: 'row', gap: 6, marginTop: 6, paddingVertical: 4, borderLeftWidth: 2, borderLeftColor: t.text, paddingLeft: 10 }}>
          <Text style={{ fontFamily: fonts.bodyHeavy, fontSize: fs.meta, color: t.text }}>{tip.w}</Text>
          <Text style={{ fontFamily: fonts.bodySemi, fontSize: fs.meta, color: t.text2 }}>= {tip.g}</Text>
        </View>
      ) : null}
    </View>
  );
}

// ─── CONFETTI ─────────────────────────────────────────────
// Confete na paleta do app (canard, bico, ouro, sálvia, tijolo e creme), não no arco-íris genérico.
const COLORS = ART.confetti;
// Confete de faixas rouge/creme/âmbar (ART.confetti), 24 a 40 peças, tudo em até 1,5 s. Some com "reduzir movimento".
export function Confetti({ count = 32, run: runProp = true }) {
  const run = runProp && !a11y.reduceMotion;
  const { width, height } = Dimensions.get('window');
  const pieces = useMemo(
    () => Array.from({ length: Math.max(24, Math.min(40, count)) }, (_, i) => ({
      x: Math.random() * width,
      delay: Math.random() * 300,
      size: 6 + Math.random() * 7,
      color: COLORS[i % COLORS.length],
      rot: Math.random() * 360,
      drift: (Math.random() - 0.5) * 120,
      v: new Animated.Value(0),
    })),
    [run]
  );
  useEffect(() => {
    if (!run) return;
    pieces.forEach((p) =>
      Animated.timing(p.v, { toValue: 1, duration: 900 + Math.random() * 300, delay: p.delay, easing: Easing.out(Easing.quad), useNativeDriver: true }).start()
    );
  }, [run]);
  if (!run) return null;
  return (
    <View pointerEvents="none" style={{ position: 'absolute', left: 0, top: 0, right: 0, bottom: 0, zIndex: 50 }}>
      {pieces.map((p, i) => (
        <Animated.View
          key={i}
          style={{
            position: 'absolute',
            left: p.x,
            top: -20,
            width: p.size,
            height: p.size * 0.6,
            borderRadius: 2,
            backgroundColor: p.color,
            opacity: p.v.interpolate({ inputRange: [0, 0.8, 1], outputRange: [1, 1, 0] }),
            transform: [
              { translateY: p.v.interpolate({ inputRange: [0, 1], outputRange: [0, height * 0.9] }) },
              { translateX: p.v.interpolate({ inputRange: [0, 1], outputRange: [0, p.drift] }) },
              { rotate: p.v.interpolate({ inputRange: [0, 1], outputRange: [`${p.rot}deg`, `${p.rot + 540}deg`] }) },
            ],
          }}
        />
      ))}
    </View>
  );
}

// ─── COUNT UP NUMBER ──────────────────────────────────────
// Número que conta (de `from` até `to`). Com "reduzir movimento" já nasce no número final.
export function CountUp({ to, from = 0, duration = 600, style, prefix = '', suffix = '' }) {
  const [v, setV] = useState(a11y.reduceMotion ? to : from);
  useEffect(() => {
    if (a11y.reduceMotion) { setV(to); return undefined; }
    let raf;
    const start = Date.now();
    const tick = () => {
      const p = Math.min(1, (Date.now() - start) / duration);
      setV(Math.round(from + (to - from) * (1 - Math.pow(1 - p, 3))));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    tick();
    return () => cancelAnimationFrame(raf);
  }, [to]);
  return <Text style={style}>{prefix}{v}{suffix}</Text>;
}

// ─── FADE IN ON MOUNT ─────────────────────────────────────
// Entrada: sobe 12px e aparece com a curva de entrada (desacelera no fim). Use `i` para cascata (45ms por item)
// em vez de atrasos soltos; o atraso total nunca passa de 300ms, para a tela não parecer lenta.
// A cascata de entrada roda só nos primeiros 2 s depois que o app abre. Voltar a uma aba já vista mostra o
// conteúdo direto: animação que se repete a cada visita vira espera, não informação.
let appearWindowEnd = 0;
function appearShouldAnimate() {
  const now = Date.now();
  if (!appearWindowEnd) appearWindowEnd = now + 2000;
  return now < appearWindowEnd;
}

export function Appear({ delay = 0, i, children, style, from = 12 }) {
  const animate = useRef(!a11y.reduceMotion && appearShouldAnimate()).current;
  const a = useRef(new Animated.Value(animate ? 0 : 1)).current;
  const wait = Math.min(300, i != null ? i * motion.stagger : delay);
  useEffect(() => {
    if (!animate) return;
    Animated.timing(a, { toValue: 1, duration: motion.base, delay: wait, easing: motion.enter, useNativeDriver: true }).start();
  }, []);
  return (
    <Animated.View style={[{ opacity: a, transform: [{ translateY: a.interpolate({ inputRange: [0, 1], outputRange: [from, 0] }) }] }, style]}>
      {children}
    </Animated.View>
  );
}

// ─── SHAKE (for wrong answers) ────────────────────────────
export function useShake() {
  const v = useRef(new Animated.Value(0)).current;
  const shake = () => {
    v.setValue(0);
    Animated.sequence([
      Animated.timing(v, { toValue: 1, duration: 50, useNativeDriver: true }),
      Animated.timing(v, { toValue: -1, duration: 50, useNativeDriver: true }),
      Animated.timing(v, { toValue: 0.6, duration: 50, useNativeDriver: true }),
      Animated.timing(v, { toValue: -0.6, duration: 50, useNativeDriver: true }),
      Animated.timing(v, { toValue: 0, duration: 50, useNativeDriver: true }),
    ]).start();
  };
  const style = { transform: [{ translateX: v.interpolate({ inputRange: [-1, 1], outputRange: [-8, 8] }) }] };
  return [style, shake];
}

// ─── ACCENT KEYBOARD ROW ──────────────────────────────────
// Le Canard 3.0: a barra de acentos fica sempre à mostra embaixo do campo (antes vinha escondida atrás de um link).
// Sem ela, quem não tem teclado francês erra por falta de tecla, não por falta de saber (Tesler).
export function AccentBar({ onInsert }) {
  return <FrenchDiacriticBar onInsert={onInsert} style={{ marginTop: 2, borderRadius: radius.md }} />;
}

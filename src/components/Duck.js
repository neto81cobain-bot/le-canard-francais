import React, { useEffect, useRef } from 'react';
import { View, Text, Animated, Easing } from 'react-native';
import { Image } from 'expo-image';
import Svg, { Path, Circle, Ellipse, Rect, G } from 'react-native-svg';
import { useStore } from '../store';
import { SHOP, wornOf } from '../store/logic';
import { dayKey, diffDays } from '../store/dates';
import { a11y } from '../services/a11y';
import { useTheme, ART } from '../theme';
import { duckLayers, SCENES, DUCK_TRANSFORM, ANCHORS } from './duckArt';

// Monsieur Canard — vector duck that wears what the user bought (see duckArt.js).
const MOODS = {
  wave: { badge: '👋', anim: 'wiggle' },
  teach: { badge: '☝️', anim: 'nod' },
  celebrate: { badge: '🎉', anim: 'jump' },
  think: { badge: '💭', anim: 'tilt' },
  comfort: { badge: '🤗', anim: 'sway' },
  listen: { badge: '🎧', anim: 'nod' },
  speak: { badge: '🎤', anim: 'nod' },
  sleep: { badge: '💤', anim: 'breathe' },
  offline: { badge: '📡', anim: 'sway' },
  sad: { badge: '🥺', anim: 'breathe' },
  worried: { badge: '😟', anim: 'sway' },
  happy: { badge: null, anim: 'breathe' },
  proud: { badge: '🏆', anim: 'jump' },
};

const TAGS = { path: Path, circle: Circle, ellipse: Ellipse, rect: Rect, g: G };
function renderNodes(nodes) {
  return nodes.map(([tag, attrs, kids], i) => {
    const C = TAGS[tag];
    if (!C) return null;
    return <C key={i} {...attrs}>{kids ? renderNodes(kids) : null}</C>;
  });
}

// duck coordinates → 0..1 of the 240 box
const toBox = (x, y) => ({ x: (12 + 0.88 * x) / 240, y: (26 + 0.88 * y) / 240 });
const HEAD_VB = { x: 58, y: 2, w: 136, h: 136 };

export function resolveWear(outfit, inventory) {
  if (outfit === null) return {};
  if (typeof outfit === 'string') {
    const it = SHOP.find((x) => x.id === outfit);
    return it?.slot ? { [it.slot]: outfit } : {};
  }
  if (outfit && typeof outfit === 'object') return outfit;
  return wornOf(inventory);
}

function Emoji({ slot, id, size, head }) {
  const item = id && SHOP.find((x) => x.id === id);
  const a = ANCHORS[slot];
  if (!item || !a || head) return null;
  const p = toBox(a.x, a.y);
  const fs = ((a.s * 0.88) / 240) * size;
  const box = fs * 1.3;
  return (
    <View pointerEvents="none" style={{ position: 'absolute', left: p.x * size - box / 2, top: p.y * size - box / 2, width: box, height: box, alignItems: 'center', justifyContent: 'center', transform: [{ rotate: `${a.r}deg` }] }}>
      <Text style={{ fontSize: fs, lineHeight: fs * 1.18, textAlign: 'center', includeFontPadding: false }}>{item.emoji}</Text>
    </View>
  );
}

export function DuckArt({ size, mood = 'happy', wear = {}, head = false, scene = true, blink = false }) {
  const sceneId = scene ? wear.scene : null;
  const vb = head ? `${HEAD_VB.x} ${HEAD_VB.y} ${HEAD_VB.w} ${HEAD_VB.h}` : '0 0 240 240';
  return (
    <View style={{ width: size, height: size }}>
      <Svg width={size} height={size} viewBox={vb}>
        {sceneId && SCENES[sceneId] ? renderNodes(SCENES[sceneId]) : null}
        <G transform={DUCK_TRANSFORM}>{renderNodes(duckLayers({ mood, wear, blink }))}</G>
      </Svg>
      <Emoji slot="held" id={wear.held} size={size} head={head} />
      <Emoji slot="ground" id={wear.ground} size={size} head={head} />
    </View>
  );
}

// Sleepy when the user has been away for a while (unless a specific mood was asked for).
export function autoMood(mood, state) {
  if (mood !== 'happy' || !state?.streak) return mood;
  const last = state.streak.lastDay;
  if (!last) return mood;
  const away = diffDays(last, dayKey());
  if (away >= 3) return 'sad';
  if (away >= 2) return 'sleep';
  // evening and nothing done today → worried about the streak
  if (away >= 1 && new Date().getHours() >= 20) return 'worried';
  return mood;
}

// O humor serve para o texto (saudação); o rosto mostrado nunca cobra: triste e aflito viram aceno.
export function friendlyFace(mood) {
  return mood === 'sad' || mood === 'worried' ? 'wave' : mood;
}

// hop: um pulinho ao aparecer (resposta certa). O pato também pisca sozinho a cada 3 a 6 s quando está de
// olhos abertos e grande o bastante para se notar: é o que faz ele parecer vivo sem pedir atenção.
// Selos em emoji (🏆, 💤…) desligados por padrão: o humor já está no desenho, e emoji como ícone é ruído.
// Quem quiser o selo passa noBadge={false}.
export default function Duck({ size = 120, mood = 'happy', head = false, style, outfit, noBadge = true, scene = false, live = false, hop = false }) {
  const { state } = useStore() || {};
  const dark = useTheme().mode === 'dark';
  const a = useRef(new Animated.Value(0)).current;
  const h = useRef(new Animated.Value(0)).current;
  const [blink, setBlink] = React.useState(false);
  useEffect(() => {
    if (!hop || a11y.reduceMotion) return;
    Animated.sequence([
      Animated.timing(h, { toValue: 1, duration: 160, easing: Easing.out(Easing.quad), useNativeDriver: true }),
      Animated.timing(h, { toValue: 0, duration: 300, easing: Easing.bounce, useNativeDriver: true }),
    ]).start();
  }, []);
  useEffect(() => {
    if (a11y.reduceMotion || size < 56) return;
    let t1, t2;
    const next = () => {
      t1 = setTimeout(() => {
        setBlink(true);
        t2 = setTimeout(() => { setBlink(false); next(); }, 130);
      }, 3000 + Math.random() * 3000);
    };
    next();
    return () => { clearTimeout(t1); clearTimeout(t2); };
  }, [size]);
  const realMood = live ? friendlyFace(autoMood(mood, state)) : mood;
  const m = MOODS[realMood] || MOODS.happy;
  const wear = resolveWear(outfit, state?.inventory);

  useEffect(() => {
    a.setValue(0);
    if (a11y.reduceMotion) return;
    let loop;
    const dur = { jump: 520, wiggle: 380, tilt: 1400, sway: 1600, nod: 900, breathe: 2400 }[m.anim] || 2000;
    if (m.anim === 'jump') {
      loop = Animated.sequence([
        Animated.timing(a, { toValue: 1, duration: dur / 2, easing: Easing.out(Easing.quad), useNativeDriver: true }),
        Animated.timing(a, { toValue: 0, duration: dur / 2, easing: Easing.bounce, useNativeDriver: true }),
        Animated.delay(300),
        Animated.timing(a, { toValue: 1, duration: dur / 2, easing: Easing.out(Easing.quad), useNativeDriver: true }),
        Animated.timing(a, { toValue: 0, duration: dur / 2, easing: Easing.bounce, useNativeDriver: true }),
      ]);
      loop.start();
    } else {
      loop = Animated.loop(
        Animated.sequence([
          Animated.timing(a, { toValue: 1, duration: dur, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
          Animated.timing(a, { toValue: 0, duration: dur, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
        ])
      );
      loop.start();
    }
    return () => loop && loop.stop();
  }, [realMood]);

  const transform = {
    jump: [{ translateY: a.interpolate({ inputRange: [0, 1], outputRange: [0, -size * 0.18] }) }, { scale: a.interpolate({ inputRange: [0, 1], outputRange: [1, 1.04] }) }],
    wiggle: [{ rotate: a.interpolate({ inputRange: [0, 1], outputRange: ['-5deg', '5deg'] }) }],
    tilt: [{ rotate: a.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '-8deg'] }) }],
    sway: [{ translateX: a.interpolate({ inputRange: [0, 1], outputRange: [-3, 3] }) }],
    nod: [{ translateY: a.interpolate({ inputRange: [0, 1], outputRange: [0, 3] }) }],
    breathe: [{ scale: a.interpolate({ inputRange: [0, 1], outputRange: [1, 1.03] }) }],
  }[m.anim];

  const badgeSize = Math.max(22, size * 0.28);
  return (
    <Animated.View style={[{ width: size, height: size, transform: [{ translateY: h.interpolate({ inputRange: [0, 1], outputRange: [0, -size * 0.16] }) }] }, style]}>
      <Animated.View style={{ width: size, height: size, transform, borderRadius: head ? size / 2 : 0, overflow: head ? 'hidden' : 'visible' }}>
        {/* No escuro o corpo branco do pato "acende" na tela: 8% mais apagado (Apple: escurecer de leve
            imagens de fundo branco no modo escuro). */}
        <View style={{ opacity: dark ? 0.92 : 1 }}>
          <DuckArt size={size} mood={realMood} wear={wear} head={head} scene={scene || head} blink={blink} />
        </View>
      </Animated.View>
      {m.badge && !noBadge ? (
        <View style={{ position: 'absolute', right: size * 0.1, top: size * 0.06, width: badgeSize, height: badgeSize, borderRadius: badgeSize / 2, backgroundColor: ART.qrBg, alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: ART.duckPlate }}>
          <Text style={{ fontSize: badgeSize * 0.55 }}>{m.badge}</Text>
        </View>
      ) : null}
    </Animated.View>
  );
}

// Round avatar: custom photo if any, otherwise the duck's head wearing the user's outfit.
export function DuckAvatar({ size = 44, photo, style, outfit, mood = 'happy' }) {
  const [broken, setBroken] = React.useState(false);
  const { state } = useStore() || {};
  if (photo && !broken) {
    return <Image source={{ uri: photo }} onError={() => setBroken(true)} recyclingKey={photo.slice(0, 64)} cachePolicy="memory-disk" style={[{ width: size, height: size, borderRadius: size / 2 }, style]} />;
  }
  const wear = resolveWear(outfit, state?.inventory);
  return (
    <View style={[{ width: size, height: size, borderRadius: size / 2, overflow: 'hidden', backgroundColor: ART.duckPlate }, style]}>
      <DuckArt size={size} mood={friendlyFace(mood)} wear={wear} head scene />
    </View>
  );
}

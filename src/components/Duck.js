import React from 'react';
import { View, Text } from 'react-native';
import { Image } from 'expo-image';
import Svg, { Path, Circle, Ellipse, Rect, G } from 'react-native-svg';
import { useStore } from '../store';
import { SHOP, wornOf } from '../store/logic';
import { dayKey, diffDays } from '../store/dates';
import { useTheme, ART } from '../theme';
import { duckLayers, SCENES, DUCK_TRANSFORM, ANCHORS, signatureWear, MOOD_FACE } from './duckArt';
import { DuckIllustration, mascotSize } from './art/illustration';

// Monsieur Canard: roupa da loja (resolveWear), selo (DuckAvatar) e o desenho cru (DuckArt).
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
        <G transform={DUCK_TRANSFORM}>{renderNodes(duckLayers({ mood: MOOD_FACE[mood] ? mood : 'happy', wear: signatureWear(wear, { semOculos: mood === 'sleep' ? 'dormindo' : null }), blink }))}</G>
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
// O pato de tela é um só: o anfitrião de art/illustration.js (óculos + lenço, tamanhos por contexto, sem loop infinito,
// sem humor triste). Este componente ficou como ponte para as telas antigas: traduz o humor e veste a roupa da loja.
// O desenho próprio daqui (DuckArt) serve só ao selo (cabeça ≤ 40dp) e à conferência visual.
export default function Duck({ size = 120, mood = 'happy', head = false, style, outfit, scene = false, live = false, hop = false, semOculos, accessory }) {
  const { state } = useStore() || {};
  const realMood = live ? friendlyFace(autoMood(mood, state)) : friendlyFace(mood);
  if (head) return <DuckAvatar size={size} outfit={outfit} mood={realMood} style={style} />;
  const wear = resolveWear(outfit, state?.inventory);
  return <DuckIllustration mood={realMood} outfit={wear} shopScene={scene ? wear.scene : null} size={size} hop={hop} semOculos={semOculos} accessory={accessory} style={style} />;
}

// Round avatar: custom photo if any, otherwise the duck's head wearing the user's outfit.
export function DuckAvatar({ size = 40, photo, style, outfit, mood = 'happy' }) {
  const t = useTheme();
  const [broken, setBroken] = React.useState(false);
  const { state } = useStore() || {};
  if (photo && !broken) {
    return <Image source={{ uri: photo }} onError={() => setBroken(true)} recyclingKey={photo.slice(0, 64)} cachePolicy="memory-disk" style={[{ width: size, height: size, borderRadius: size / 2 }, style]} />;
  }
  const wear = resolveWear(outfit, state?.inventory);
  const s = mascotSize(size); // selo: até 40dp (só a cabeça, de óculos); nunca entre 41 e 71
  return (
    <View style={[{ width: s, height: s, borderRadius: s / 2, overflow: 'hidden', backgroundColor: t.mode === 'dark' ? t.surface2 : ART.duckPlate }, style]}>
      <DuckArt size={s} mood={friendlyFace(mood)} wear={wear} head scene />
    </View>
  );
}

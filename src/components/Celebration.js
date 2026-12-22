// Celebrações do dia (PDF de identidade, "Coração · Celebrações"): comemorar é função, não enfeite.
// Nada aqui precisa ser dispensado para continuar: o cartão aparece por cima, não segura toque nenhum
// (pointerEvents="none") e some sozinho. Só o fim de lição tem tela própria (ResultView).
//   · Meta do dia (+ ofensiva nova): anel fecha em âmbar, brinde do pato, confete rouge/creme/âmbar (32 peças),
//     chama acende e o número conta de n−1 até n. Animação ≤ 1,5 s; uma vez por dia (a meta só "bate" uma vez).
//     À noite, cena marinho com halo âmbar atrás do pato.
//   · Conquista: brinde do pato + nome da conquista.
// Som: o brinde (vidro leve). Háptico médio. Com "reduzir movimento": estado final, sem confete, sem contagem.
import React, { useEffect, useRef, useState } from 'react';
import { View, Text, Animated } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import { useStore } from '../store';
import { ACHIEVEMENTS, STREAK_MILESTONES } from '../store/logic';
import { useTheme, fonts, fs, radius, tnum, motion, space, type, palettes } from '../theme';
import Icon from './Icon';
import { DuckIllustration } from './art/illustration';
import { SpeechBalloon } from './Host';
import { Confetti } from './extras';
import { fx } from '../services/feedback';
import { a11y } from '../services/a11y';
import { pl } from '../services/plural';

// Telas de resultado seguram a fila enquanto estão abertas; ao sair, a celebração aparece.
export function useHoldCelebrations() {
  const { actions } = useStore();
  useEffect(() => {
    actions.set({ holdCelebrations: true });
    return () => actions.set({ holdCelebrations: false });
  }, []);
}

const AnimatedCircle = Animated.createAnimatedComponent(Circle);

// Anel da meta que fecha em âmbar (480 ms, só transform/traço).
function GoalRing({ size = 64, onNavy }) {
  const t = useTheme();
  const SW = 6, R = (size - SW) / 2, C = 2 * Math.PI * R;
  const v = useRef(new Animated.Value(a11y.reduceMotion ? 1 : 0)).current;
  useEffect(() => {
    if (!a11y.reduceMotion) Animated.timing(v, { toValue: 1, duration: 480, easing: motion.enter, useNativeDriver: false }).start();
  }, []);
  return (
    <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
      <Svg width={size} height={size} style={{ position: 'absolute', transform: [{ rotate: '-90deg' }] }}>
        <Circle cx={size / 2} cy={size / 2} r={R} stroke={onNavy ? t.heroTrack : t.progressTrack} strokeWidth={SW} fill="none" />
        <AnimatedCircle cx={size / 2} cy={size / 2} r={R} stroke={t.xp} strokeWidth={SW} fill="none" strokeLinecap="round" strokeDasharray={`${C} ${C}`} strokeDashoffset={v.interpolate({ inputRange: [0, 1], outputRange: [C, 0] })} />
      </Svg>
      <Icon name="check" size={24} color={onNavy ? palettes.dark.xpText : t.xpText} stroke={3} />
    </View>
  );
}

// Chama que acende e número que conta de n−1 até n (900 ms).
function StreakCount({ n, onNavy }) {
  const t = useTheme();
  const lit = useRef(new Animated.Value(a11y.reduceMotion ? 1 : 0)).current;
  const [shown, setShown] = useState(a11y.reduceMotion ? n : Math.max(0, n - 1));
  useEffect(() => {
    if (a11y.reduceMotion) return undefined;
    Animated.sequence([Animated.delay(500), Animated.timing(lit, { toValue: 1, duration: 300, easing: motion.enter, useNativeDriver: true })]).start();
    const id = setTimeout(() => setShown(n), 1100);
    return () => clearTimeout(id);
  }, []);
  return (
    <View accessible accessibilityLabel={`Ofensiva: ${pl(n, 'dia seguido', 'dias seguidos')}`} style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
      <Animated.View style={{ opacity: lit.interpolate({ inputRange: [0, 1], outputRange: [0.35, 1] }), transform: [{ scale: lit.interpolate({ inputRange: [0, 1], outputRange: [0.8, 1] }) }] }}>
        <Icon name="flame" size={28} color={t.streak} fill={t.streak} stroke={2} />
      </Animated.View>
      <Text style={[{ fontFamily: fonts.stat, fontSize: fs.huge, lineHeight: 52, color: onNavy ? palettes.dark.streakText : t.streakText }, tnum]}>{shown}</Text>
      <Text style={{ fontFamily: fonts.bodyBold, fontSize: fs.md, color: onNavy ? t.heroText2 : t.text2 }}>{shown === 1 ? 'dia' : 'dias'}</Text>
    </View>
  );
}

export default function Celebration() {
  const { state, actions } = useStore();
  const t = useTheme();
  const item = (state.pendingCelebrations || [])[0];
  // 8.7: celebração entra em FILA — nunca sobre lição, resultado ou avaliação de fala (holdCelebrations).
  const visible = !!item && !state.inLesson && !state.holdCelebrations;
  const fade = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (!visible) return undefined;
    fx.toast();
    fade.setValue(a11y.reduceMotion ? 1 : 0);
    if (!a11y.reduceMotion) Animated.timing(fade, { toValue: 1, duration: 240, easing: motion.enter, useNativeDriver: true }).start();
    // Some sozinho: 1,5 s de animação + tempo de leitura.
    const id = setTimeout(() => {
      if (a11y.reduceMotion) { actions.shiftCelebration(); return; }
      Animated.timing(fade, { toValue: 0, duration: 200, easing: motion.exit, useNativeDriver: true }).start(() => actions.shiftCelebration());
    }, 3600);
    return () => clearTimeout(id);
  }, [visible, item?.type, item?.id, item?.count]);

  if (!item || !visible) return null;
  const night = new Date().getHours() >= 18;
  let mood = 'toast';
  let line = [{ t: 'Meta do dia servida. ' }, { t: 'Santé !', fr: true }];
  let title = null;
  let body = null;
  if (item.type === 'achievement') {
    const a = ACHIEVEMENTS.find((x) => x.id === item.id);
    mood = 'cheer';
    line = [{ t: 'Conquista nova. ' }, { t: 'Bravo !', fr: true }];
    title = a?.title || 'Conquista desbloqueada';
    body = `${a?.desc || ''}${a?.desc ? ' · ' : ''}+20 euros`;
  } else if (item.type === 'streak' && STREAK_MILESTONES.includes(item.count)) {
    title = `Marco de ${pl(item.count, 'dia', 'dias')}`;
  }
  const sceneBg = night || t.mode === 'dark';
  return (
    <Animated.View pointerEvents="none" accessibilityLiveRegion="polite" style={{ position: 'absolute', left: 0, right: 0, top: 0, bottom: 0, alignItems: 'center', justifyContent: 'center', padding: space(6), opacity: fade, zIndex: 60 }}>
      <Confetti run={item.type === 'streak'} count={32} />
      <View style={{ width: '100%', maxWidth: 400, borderRadius: radius.xl, backgroundColor: sceneBg ? t.sceneBg : t.raised, borderWidth: 1, borderColor: sceneBg ? 'transparent' : t.hairline, padding: space(5), alignItems: 'center', gap: space(3), boxShadow: '0px 16px 40px -16px rgba(0,0,0,0.35)' }}>
        <SpeechBalloon parts={line} tail="bottom" />
        <DuckIllustration mood={mood} size={160} halo={sceneBg} accessibilityLabel="O Canard brindando" />
        {title ? <Text accessibilityRole="header" style={[type.sectionTitle, { color: sceneBg ? t.heroText : t.text, textAlign: 'center' }]}>{title}</Text> : null}
        {body ? <Text style={[type.small, { color: sceneBg ? t.heroText2 : t.text2, textAlign: 'center' }]}>{body}</Text> : null}
        {item.type === 'streak' ? (
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: space(5) }}>
            <GoalRing onNavy={sceneBg} />
            <StreakCount n={item.count} onNavy={sceneBg} />
          </View>
        ) : null}
      </View>
    </Animated.View>
  );
}

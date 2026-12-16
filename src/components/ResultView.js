import React, { useEffect, useRef } from 'react';
import { View, Text, ScrollView, Animated } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme, fonts, tnum, radius, elevation } from '../theme';
import { a11y } from '../services/a11y';
import { T, Button, Eyebrow } from './ui';
import Duck from './Duck';
import Icon from './Icon';
import { Confetti, CountUp, Appear } from './extras';
import { fx } from '../services/feedback';

// Métrica do resultado: número grande e legenda, sem caixa colorida.
// Cada número entra em cascata (45ms) com o ícone do seu papel: XP, precisão, tempo.
function Tile({ label, icon, i, children }) {
  const t = useTheme();
  return (
    <Appear i={i + 3} from={8} style={{ flex: 1 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
        <Icon name={icon} size={14} color={t.text3} stroke={2.2} />
        <Text style={{ fontFamily: fonts.signSemi, fontSize: 14, lineHeight: 18, letterSpacing: 1, color: t.text3 }}>{label.toUpperCase()}</Text>
      </View>
      {children}
    </Appear>
  );
}

// Carimbo do validador (o "composteur" do metrô): cai sobre o bilhete com um tranco curto. Tinta roxa quando
// passou; cinza quando é para rever (sem vermelho: errar não é punição).
function Stamp({ passed }) {
  const t = useTheme();
  const k = useRef(new Animated.Value(a11y.reduceMotion ? 1 : 0)).current;
  useEffect(() => {
    if (a11y.reduceMotion) return;
    Animated.sequence([Animated.delay(450), Animated.spring(k, { toValue: 1, friction: 5, tension: 120, useNativeDriver: true })]).start();
    // o som e a vibração do carimbo batem junto com ele (450 ms + o primeiro quique da mola)
    const id = passed ? setTimeout(() => fx.stamp(), 520) : null;
    return () => clearTimeout(id);
  }, []);
  const ink = passed ? (t.mode === 'dark' ? '#B9A3F0' : '#5B3E9E') : t.text3;
  const d = new Date();
  const date = `${String(d.getDate()).padStart(2, '0')}·${String(d.getMonth() + 1).padStart(2, '0')}·${String(d.getFullYear()).slice(2)}`;
  return (
    <Animated.View pointerEvents="none" accessibilityLabel={passed ? 'Bilhete validado' : 'Para rever'} style={{ position: 'absolute', right: 14, top: 64, width: 104, height: 104, borderRadius: 52, borderWidth: 3, borderColor: ink, alignItems: 'center', justifyContent: 'center', opacity: k, transform: [{ rotate: '-14deg' }, { scale: k.interpolate({ inputRange: [0, 1], outputRange: [1.8, 1] }) }] }}>
      <View style={{ position: 'absolute', width: 90, height: 90, borderRadius: 45, borderWidth: 1.5, borderColor: ink }} />
      <Text style={{ fontFamily: fonts.sign, fontSize: passed ? 24 : 19, letterSpacing: 1, color: ink }}>{passed ? 'VALIDÉ' : 'À REVOIR'}</Text>
      <Text style={[{ fontFamily: fonts.signSemi, fontSize: 13, letterSpacing: 1, color: ink }, tnum]}>{date}</Text>
    </Animated.View>
  );
}

export default function ResultView({ title, subtitle, xp, correct, total, seconds, bestCombo, passed = true, words = [], actions = [], mood }) {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const pct = Math.round((correct / Math.max(1, total)) * 100);
  useEffect(() => {
    if (passed) fx.complete(); // não passar não ganha som de erro: o fim da sessão é o pico-fim
  }, []);
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return (
    <View style={{ flex: 1, backgroundColor: t.bg, paddingTop: insets.top }}>
      <Confetti run={passed} />
      <ScrollView contentContainerStyle={{ padding: 24, paddingBottom: 40 + insets.bottom, alignItems: 'center' }}>
        {/* Pico-fim: o fim da lição é um cartaz em canard, com o pato, o título e os três números */}
        <Appear style={{ alignSelf: 'stretch' }}>
          {/* Pico-fim: o fim da aula é um bilhete validado. O pato comemora em cima; o carimbo cai sobre o bilhete. */}
          <View style={{ alignItems: 'center' }}>
            <Duck mood={mood || (passed ? (pct === 100 ? 'proud' : 'celebrate') : 'comfort')} size={124} />
          </View>
          <View style={[{ marginTop: 4, borderRadius: radius.sm, backgroundColor: t.surface, overflow: 'hidden' }, elevation(t, 2)]}>
            <View style={{ height: 52, backgroundColor: t.hero, paddingHorizontal: 18, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
              <Text style={{ fontFamily: fonts.sign, fontSize: 17, letterSpacing: 1.6, color: t.heroText }}>LE CANARD · BILLET</Text>
              <Text style={{ fontFamily: fonts.signSemi, fontSize: 14, letterSpacing: 1, color: t.heroText2 }}>{passed ? 'TRAJET COMPLET' : 'TRAJET À REFAIRE'}</Text>
            </View>
            <View style={{ height: 0, borderTopWidth: 2, borderStyle: 'dashed', borderColor: t.border }} />
            <View style={{ padding: 20, paddingTop: 18 }}>
              <Text accessibilityRole="header" style={{ fontFamily: fonts.sign, fontSize: 38, lineHeight: 40, color: t.text, textTransform: 'uppercase', paddingRight: 96 }}>{title}</Text>
              {subtitle ? <Text style={{ fontFamily: fonts.body, fontSize: 16, lineHeight: 23, color: t.text2, marginTop: 6, paddingRight: 112 }}>{subtitle}</Text> : null}
            <View accessible accessibilityLabel={`Mais ${xp} XP, precisão de ${pct}%, tempo de ${m} minutos e ${s} segundos`} style={{ alignSelf: 'stretch', flexDirection: 'row', gap: 12, marginTop: 20, paddingTop: 16, borderTopWidth: 1, borderTopColor: t.border }}>
              <Tile label="XP" icon="bolt" i={0}>
                <CountUp to={xp} style={[{ fontFamily: fonts.sign, fontSize: 36, lineHeight: 40, letterSpacing: 0, color: t.text, marginTop: 2 }, tnum]} prefix="+" />
              </Tile>
              <Tile label="Precisão" icon="target" i={1}>
                <CountUp to={pct} style={[{ fontFamily: fonts.sign, fontSize: 36, lineHeight: 40, letterSpacing: 0, color: t.text, marginTop: 2 }, tnum]} suffix="%" />
              </Tile>
              <Tile label="Tempo" icon="clock" i={2}>
                <Text style={[{ fontFamily: fonts.sign, fontSize: 36, lineHeight: 40, letterSpacing: 0, color: t.text, marginTop: 2 }, tnum]}>{m}:{String(s).padStart(2, '0')}</Text>
              </Tile>
            </View>
            </View>
            <Stamp passed={passed} />
          </View>
        </Appear>
        {bestCombo >= 3 ? (
          <Appear i={6} style={{ alignSelf: 'stretch' }}>
            <T v="small" style={[{ marginTop: 16 }, tnum]}>Melhor sequência: {bestCombo} acertos seguidos</T>
          </Appear>
        ) : null}
        {words.length ? (
          <Appear i={7} style={{ alignSelf: 'stretch' }}>
            <View style={{ marginTop: 32 }}>
              <Eyebrow style={{ marginBottom: 8 }}>Palavras desta lição</Eyebrow>
              <Text style={{ fontFamily: fonts.displayItalic, color: t.text, fontSize: 20, lineHeight: 30 }}>
                {words.slice(0, 12).map((w) => w.fr).join(' · ')}
              </Text>
            </View>
          </Appear>
        ) : null}
        <View style={{ alignSelf: 'stretch', gap: 8, marginTop: 40 }}>
          {actions.map((a, i) => <Button key={a.title} testID={i === 0 ? 'kb-primary' : undefined} title={a.title} icon={a.icon} variant={a.variant || (i === 0 ? 'primary' : 'secondary')} onPress={a.onPress} />)}
        </View>
      </ScrollView>
    </View>
  );
}

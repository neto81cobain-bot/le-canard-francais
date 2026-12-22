// Fim de sessão: tela cheia de pico-fim (PDF de identidade, "Celebrações"). Serve lição, história e prática.
// Toldo no topo → pato de 188dp carimbando o bilhete (cena de Paris) → VALIDÉ entra com escala 1,3→1,0 e −6° →
// título → 3 números-herói → botão rouge fixo. Animação total ≤ 1,2 s; com "reduzir movimento", tudo já no lugar.
// Não passar não tem vermelho, nem som de erro, nem pato triste (ele torce: "À REVOIR").
import React, { useEffect, useRef } from 'react';
import { View, Text, ScrollView, Animated } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme, fonts, tnum, radius, type, space, ART, fs, motion } from '../theme';
import { a11y } from '../services/a11y';
import { CountUp, Appear } from './extras';
import { fx } from '../services/feedback';
import Icon from './Icon';
import Awning from './Awning';
import { useHoldCelebrations } from './Celebration';
import { DuckIllustration } from './art/illustration';
import { TactileActionButton, useLargeText } from './kit';
import { pl } from '../services/plural';

// Carimbo do validador: pousa sobre o canto da cena (escala 1,3→1,0, rotação −6°, 260 ms, mola sem quique).
// Rouge quando passou (cor-assinatura); tinta neutra quando é para rever. Som de carimbo + háptico médio.
function Stamp({ passed }) {
  const t = useTheme();
  const k = useRef(new Animated.Value(a11y.reduceMotion ? 1 : 0)).current;
  useEffect(() => {
    const id = passed ? setTimeout(() => fx.stamp(), a11y.reduceMotion ? 0 : 560) : null;
    if (!a11y.reduceMotion) Animated.sequence([Animated.delay(300), Animated.timing(k, { toValue: 1, duration: 260, easing: motion.enter, useNativeDriver: true })]).start();
    return () => clearTimeout(id);
  }, []);
  const ink = passed ? ART.stamp[t.mode] : t.text2;
  const d = new Date();
  const date = `${String(d.getDate()).padStart(2, '0')}·${String(d.getMonth() + 1).padStart(2, '0')}·${String(d.getFullYear()).slice(2)}`;
  return (
    <Animated.View pointerEvents="none" accessibilityElementsHidden importantForAccessibility="no-hide-descendants"
      style={{ position: 'absolute', right: -8, bottom: -6, width: 96, height: 96, borderRadius: 48, borderWidth: 3, borderColor: ink, backgroundColor: t.bg, alignItems: 'center', justifyContent: 'center', opacity: k, transform: [{ rotate: '-6deg' }, { scale: k.interpolate({ inputRange: [0, 1], outputRange: [1.3, 1] }) }] }}>
      <View style={{ position: 'absolute', width: 82, height: 82, borderRadius: 41, borderWidth: 1.5, borderColor: ink }} />
      <Text maxFontSizeMultiplier={1.2} style={{ fontFamily: fonts.stat, fontSize: passed ? 17 : 14, letterSpacing: 0.6, color: ink }}>{passed ? 'VALIDÉ' : 'À REVOIR'}</Text>
      <Text maxFontSizeMultiplier={1.2} style={[{ fontFamily: fonts.bodyBold, fontSize: fs.x11, color: ink }, tnum]}>{date}</Text>
    </Animated.View>
  );
}

function Stat({ label, icon, i, children }) {
  const t = useTheme();
  return (
    <Appear i={i + 3} from={8} style={{ flexGrow: 1, flexBasis: 92 }}>
      <View style={{ alignItems: 'center', paddingVertical: space(3), borderRadius: radius.lg, backgroundColor: t.surface, borderWidth: 1, borderColor: t.hairline }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
          <Icon name={icon} size={13} color={t.text2} stroke={2.2} />
          <Text style={[type.caption, { color: t.text2 }]}>{label}</Text>
        </View>
        {children}
      </View>
    </Appear>
  );
}

export default function ResultView({ title, subtitle, xp, correct, total, seconds, bestCombo, passed = true, words = [], actions = [], mood }) {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const large = useLargeText();
  useHoldCelebrations();
  const pct = Math.round((correct / Math.max(1, total)) * 100);
  // Som: só o carimbo (no Stamp). Não passar não ganha som nenhum.
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  const heroNum = [type.heroStat, tnum, { color: t.text, marginTop: 2 }];
  const duckMood = mood === 'comfort' || !passed ? 'encouraging' : 'stamping';
  const [first, ...rest] = actions;
  return (
    <View style={{ flex: 1, backgroundColor: t.bg }}>
      {/* Fim de lição: toldo no topo (o único lugar com toldo acima de 24dp). */}
      <Awning variant="end" style={{ marginTop: insets.top }} />
      <ScrollView contentContainerStyle={{ paddingTop: space(4), paddingHorizontal: space(5), paddingBottom: space(6), alignItems: 'center' }}>
        <Appear>
          <View style={{ width: large ? 160 : 188, height: large ? 160 : 188 }}>
            <DuckIllustration mood={duckMood} sceneTheme={passed ? 'paris' : 'rest'} size={large ? 160 : 188} />
            <Stamp passed={passed} />
          </View>
        </Appear>
        <Appear i={1} style={{ alignSelf: 'stretch' }}>
          <Text accessibilityRole="header" style={[type.screenTitle, { color: t.text, textAlign: 'center', marginTop: space(6) }]}>{title}</Text>
          {subtitle ? <Text style={[type.body, { color: t.text2, textAlign: 'center', marginTop: space(2) }]}>{subtitle}</Text> : null}
        </Appear>
        <View accessible accessibilityLabel={`Mais ${xp} XP, precisão de ${pct}%, tempo de ${pl(m, 'minuto', 'minutos')} e ${s} segundos`} style={{ alignSelf: 'stretch', flexDirection: 'row', flexWrap: 'wrap', gap: space(3), marginTop: space(6) }}>
          <Stat label="XP" icon="bolt" i={0}><CountUp to={xp} style={[...heroNum, { color: t.xpText }]} prefix="+" /></Stat>
          <Stat label="Precisão" icon="target" i={1}><CountUp to={pct} style={heroNum} suffix="%" /></Stat>
          <Stat label="Tempo" icon="clock" i={2}><Text style={heroNum}>{m}:{String(s).padStart(2, '0')}</Text></Stat>
        </View>
        {bestCombo >= 3 ? (
          <Appear i={6} style={{ alignSelf: 'stretch' }}>
            <Text style={[type.small, tnum, { color: t.text2, textAlign: 'center', marginTop: space(4) }]}>Melhor sequência: {bestCombo} acertos seguidos</Text>
          </Appear>
        ) : null}
        {words.length ? (
          <Appear i={7} style={{ alignSelf: 'stretch' }}>
            <View style={{ marginTop: space(8) }}>
              <Text style={[type.eyebrow, { color: t.text3, marginBottom: space(2) }]}>Palavras desta lição</Text>
              <Text accessibilityLanguage="fr-FR" style={{ fontFamily: fonts.displayItalic, color: t.text, fontSize: fs.lg, lineHeight: 30 }}>
                {words.slice(0, 12).map((w) => w.fr).join(' · ')}
              </Text>
            </View>
          </Appear>
        ) : null}
      </ScrollView>
      {/* Ações fixas na zona do polegar: um laranja, o resto como secundário */}
      {first ? (
        <View style={{ paddingHorizontal: space(5), paddingTop: space(3), paddingBottom: insets.bottom + space(4), gap: space(2), borderTopWidth: 1, borderTopColor: t.hairline, backgroundColor: t.bg }}>
          <TactileActionButton testID="kb-primary" title={first.title} onPress={first.onPress} />
          {rest.map((a) => <TactileActionButton key={a.title} title={a.title} icon={a.icon} variant="secondary" onPress={a.onPress} />)}
        </View>
      ) : null}
    </View>
  );
}

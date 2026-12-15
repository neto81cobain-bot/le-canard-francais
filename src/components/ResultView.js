import React, { useEffect } from 'react';
import { View, Text, ScrollView } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme, fonts, tnum } from '../theme';
import { T, Button, Hero, Eyebrow } from './ui';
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
        <Icon name={icon} size={14} color={t.heroText2} stroke={2.2} />
        <Text style={{ fontFamily: fonts.bodyBold, fontSize: 13, lineHeight: 18, color: t.heroText2 }}>{label}</Text>
      </View>
      {children}
    </Appear>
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
          <Hero padding={24} style={{ alignItems: 'center', marginTop: 8 }}>
            <Duck mood={mood || (passed ? (pct === 100 ? 'proud' : 'celebrate') : 'comfort')} size={132} />
            <Text accessibilityRole="header" style={{ fontFamily: fonts.display, fontSize: 32, lineHeight: 38, letterSpacing: -0.7, color: t.heroText, textAlign: 'center', marginTop: 12 }}>{title}</Text>
            {subtitle ? <Text style={{ fontFamily: fonts.body, fontSize: 16, lineHeight: 24, color: t.heroText2, textAlign: 'center', marginTop: 6, maxWidth: 320 }}>{subtitle}</Text> : null}
            <View accessible accessibilityLabel={`Mais ${xp} XP, precisão de ${pct}%, tempo de ${m} minutos e ${s} segundos`} style={{ alignSelf: 'stretch', flexDirection: 'row', gap: 16, marginTop: 24, paddingTop: 20, borderTopWidth: 1, borderTopColor: t.heroTrack }}>
              <Tile label="XP" icon="bolt" i={0}>
                <CountUp to={xp} style={[{ fontFamily: fonts.display, fontSize: 32, lineHeight: 38, letterSpacing: -0.5, color: t.heroText, marginTop: 4 }, tnum]} prefix="+" />
              </Tile>
              <Tile label="Precisão" icon="target" i={1}>
                <CountUp to={pct} style={[{ fontFamily: fonts.display, fontSize: 32, lineHeight: 38, letterSpacing: -0.5, color: t.heroText, marginTop: 4 }, tnum]} suffix="%" />
              </Tile>
              <Tile label="Tempo" icon="clock" i={2}>
                <Text style={[{ fontFamily: fonts.display, fontSize: 32, lineHeight: 38, letterSpacing: -0.5, color: t.heroText, marginTop: 4 }, tnum]}>{m}:{String(s).padStart(2, '0')}</Text>
              </Tile>
            </View>
          </Hero>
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

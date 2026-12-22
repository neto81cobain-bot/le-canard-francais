// Avaliação de pronúncia: UM sistema para a lição e para a tela de avaliação (5.12–5.14).
// - RecordButton: 88dp, menta parado e laranja gravando (laranja = gravação), nível real, tempo e teto de 15 s.
// - Evaluating: pato com fone + "O Canard está ouvindo..." + esqueleto do anel; passou de 4 s, "quase lá...".
// - PronunciationResult: anel de 96 contando até a nota (escala 0–100, sem %), faixa com cor e rótulo,
//   frase palavra por palavra, legenda só se houver destaque (3 primeiras vezes), "o que o app entendeu"
//   recolhido, UMA dica (nenhuma em 90+), Modelo/Minha voz lado a lado e as duas ações. Sem IA, o miolo vira
//   "Ficou parecido?" com as mesmas ações; erro de rede nunca trava (Continuar sem nota).
import React, { useEffect, useRef, useState } from 'react';
import { View, Text, Pressable, Animated, Easing } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import { useTheme, fonts, radius, tnum, fs } from '../theme';
import { T, Button } from './ui';
import Icon from './Icon';
import Duck from './Duck';
import { Confetti } from './extras';
import { useStore } from '../store';
import { router } from 'expo-router';
import { speak } from '../services/speech';
import { a11y } from '../services/a11y';

const AnimatedCircle = Animated.createAnimatedComponent(Circle);

// Faixas únicas da nota (5.12).
export function bandOf(score, t) {
  if (score >= 90) return { key: 'parfait', label: 'Parfait !', color: t.success };
  if (score >= 80) return { key: 'tresbien', label: 'Très bien !', color: t.primary };
  if (score >= 60) return { key: 'presque', label: 'Presque !', color: t.gold };
  return { key: 'reessaie', label: 'On réessaie ?', color: t.xp }; // nunca vermelho: o que falta ajustar é âmbar
}

// Feedback da IA num gabarito só: aspas tipográficas, sem escape ('tu t''appel'), uma dica curta (máx. 2 frases).
export function cleanTip(tip) {
  if (!tip) return '';
  let s = String(tip).replace(/''/g, "'").replace(/\\'/g, "'").replace(/"([^"]+)"/g, '“$1”').replace(/\s+/g, ' ').trim();
  // Até 2 frases (sem lookbehind: o Hermes pode não ter).
  const parts = s.match(/[^.!?]+[.!?]*/g) || [s];
  if (parts.length > 2) s = parts.slice(0, 2).join('').trim();
  return s;
}

function fmt(ms) {
  const s = Math.floor((ms || 0) / 1000);
  return `0:${String(s).padStart(2, '0')}`;
}

export function RecordButton({ rec, idleLabel = 'Toque para gravar' }) {
  const t = useTheme();
  const bars = 13;
  return (
    <View style={{ alignItems: 'center', gap: 12 }}>
      {/* Nível real do microfone (barras) e tempo com teto. */}
      <View accessible accessibilityLabel={rec.recording ? `Gravando, ${Math.floor((rec.elapsed || 0) / 1000)} segundos` : undefined} style={{ flexDirection: 'row', alignItems: 'center', gap: 4, height: 40, opacity: rec.recording ? 1 : 0.25 }}>
        {Array.from({ length: bars }, (_, i) => {
          const center = 1 - Math.abs(i - (bars - 1) / 2) / ((bars - 1) / 2);
          const h = rec.recording ? 6 + 34 * Math.max(0.08, rec.level) * (0.45 + 0.55 * center) : 6;
          return <View key={i} style={{ width: 4, height: h, borderRadius: 2, backgroundColor: rec.recording ? t.accent : t.text3 }} />;
        })}
      </View>
      {rec.recording ? <Text style={[{ fontFamily: fonts.bodyBold, fontSize: fs.btn, color: t.text2 }, tnum]}>{fmt(rec.elapsed)} / {fmt(rec.maxMs || 15000)}</Text> : null}
      <Pressable onPress={() => (rec.recording ? rec.stop() : rec.start())} accessibilityRole="button" accessibilityLabel={rec.recording ? 'Parar a gravação' : 'Gravar sua voz'}>
        <View style={{ width: 88, height: 88, borderRadius: 44, backgroundColor: rec.recording ? t.btn.accent.bg : t.btn.primary.bg, alignItems: 'center', justifyContent: 'center' }}>
          {rec.recording ? (
            <View style={{ width: 28, height: 28, borderRadius: 6, backgroundColor: t.btn.accent.fg }} />
          ) : (
            <Icon name="mic" size={38} color={t.btn.primary.fg} stroke={2.4} />
          )}
        </View>
      </Pressable>
      {/* Rótulo inteiro, nunca "Toque para…" cortado. */}
      <Text style={{ fontFamily: fonts.bodyBold, fontSize: fs.md, color: t.text }}>{rec.recording ? 'Toque para parar' : idleLabel}</Text>
      {rec.recording ? <T v="caption" color={t.text3}>Para sozinho quando você terminar de falar</T> : null}
    </View>
  );
}

export function Evaluating() {
  const t = useTheme();
  const [slow, setSlow] = useState(false);
  useEffect(() => {
    const id = setTimeout(() => setSlow(true), 4000);
    return () => clearTimeout(id);
  }, []);
  return (
    <View accessibilityLiveRegion="polite" style={{ alignItems: 'center', gap: 12, paddingVertical: 12 }}>
      <Duck mood="listen" size={80} />
      {/* Esqueleto do anel: nunca tela congelada. */}
      <View style={{ width: 96, height: 96, borderRadius: 48, borderWidth: 6, borderColor: t.progressTrack }} />
      <T v="bodyBold">{slow ? 'Quase lá...' : 'O Canard está ouvindo...'}</T>
    </View>
  );
}

function ScoreRing({ score, color }) {
  const t = useTheme();
  const S = 112, SW = 7, R = (S - SW) / 2, C = 2 * Math.PI * R; // número-herói 44 (40–48) dentro do anel
  const v = useRef(new Animated.Value(a11y.reduceMotion ? score : 0)).current;
  const [shown, setShown] = useState(a11y.reduceMotion ? score : 0);
  useEffect(() => {
    if (a11y.reduceMotion) { v.setValue(score); setShown(score); return undefined; }
    const id = v.addListener(({ value }) => setShown(Math.round(value)));
    Animated.timing(v, { toValue: score, duration: 600, easing: Easing.out(Easing.cubic), useNativeDriver: false }).start();
    return () => v.removeListener(id);
  }, [score]);
  return (
    <View accessible accessibilityLabel={`Nota ${score} de 100`} style={{ width: S, height: S, alignItems: 'center', justifyContent: 'center' }}>
      <Svg width={S} height={S} style={{ position: 'absolute', transform: [{ rotate: '-90deg' }] }}>
        <Circle cx={S / 2} cy={S / 2} r={R} stroke={t.progressTrack} strokeWidth={SW} fill="none" />
        <AnimatedCircle cx={S / 2} cy={S / 2} r={R} stroke={color} strokeWidth={SW} fill="none" strokeLinecap="round" strokeDasharray={`${C} ${C}`} strokeDashoffset={v.interpolate({ inputRange: [0, 100], outputRange: [C, 0] })} />
      </Svg>
      <Text style={[{ fontFamily: fonts.display, fontSize: fs.score, lineHeight: 50, color: t.text }, tnum]}>{shown}</Text>
    </View>
  );
}

function ListenPair({ fr, myUri, onPlayMine }) {
  const t = useTheme();
  const btn = { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, minHeight: 48, borderRadius: radius.md, borderWidth: 1, borderColor: t.borderStrong };
  return (
    <View style={{ flexDirection: 'row', gap: 10, alignSelf: 'stretch' }}>
      <Pressable onPress={() => speak(fr)} accessibilityRole="button" accessibilityLabel="Ouvir o modelo" style={btn}>
        <Icon name="volume" size={18} color={t.text} />
        <Text style={{ fontFamily: fonts.bodyBold, fontSize: fs.btn, color: t.text }}>Modelo</Text>
      </Pressable>
      {myUri ? (
        <Pressable onPress={onPlayMine} accessibilityRole="button" accessibilityLabel="Ouvir minha voz" style={btn}>
          <Icon name="mic" size={18} color={t.text} />
          <Text style={{ fontFamily: fonts.bodyBold, fontSize: fs.btn, color: t.text }}>Minha voz</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

// res: { score, words, heard, tip } | { selfCheck } | { error } | { silent, tip }
export function PronunciationResult({ res, fr, myUri, onPlayMine, onRetry, onNext, nextLabel = 'Continuar', onSkipNoScore }) {
  const t = useTheme();
  const { state, actions } = useStore();
  const [heardOpen, setHeardOpen] = useState(false);
  const marked = res?.words?.some((w) => w.status !== 'good');
  const legendSeen = state.settings.pronLegendSeen || 0;
  const showLegend = marked && legendSeen < 3;
  useEffect(() => {
    if (showLegend) actions.setSettings({ pronLegendSeen: legendSeen + 1 });
  }, []);

  if (res.error) {
    return (
      <View style={{ alignItems: 'center', gap: 12, alignSelf: 'stretch' }}>
        <Duck mood="think" size={72} />
        <T v="bodyBold" center>Não consegui avaliar agora.</T>
        <T v="small" center color={t.text2}>Pode ser a internet ou a IA. Sua lição continua.</T>
        <View style={{ flexDirection: 'row', gap: 10, alignSelf: 'stretch' }}>
          <Button title="Tentar de novo" icon="refresh" variant="secondary" style={{ flex: 1 }} onPress={onRetry} />
          <Button title="Continuar sem nota" style={{ flex: 1 }} onPress={onSkipNoScore || onNext} />
        </View>
      </View>
    );
  }
  if (res.silent) {
    return (
      <View style={{ alignItems: 'center', gap: 12, alignSelf: 'stretch' }}>
        <Duck mood="listen" size={72} />
        <T v="bodyBold" center>{res.tip || 'Não ouvi nada. Fale um pouco mais perto do microfone.'}</T>
        <Button title="Gravar de novo" icon="refresh" onPress={onRetry} style={{ alignSelf: 'stretch' }} />
      </View>
    );
  }
  if (res.selfCheck) {
    return (
      <View style={{ alignItems: 'center', gap: 12, alignSelf: 'stretch' }}>
        {/* Selo do modo (5.12): sem IA quem avalia é você; tocável leva à ativação. Sem internet, diz isso. */}
        {res.offline ? (
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 12, minHeight: 32, borderRadius: radius.pill, backgroundColor: t.surface2 }}>
            <Icon name="cloudOff" size={16} color={t.text2} />
            <T v="caption">Sem internet: modo comparar</T>
          </View>
        ) : (
          <Pressable onPress={() => router.push('/ia')} accessibilityRole="button" accessibilityLabel="Autoavaliação: sem IA, você avalia. Toque para ativar a IA" style={{ flexDirection: 'row', alignItems: 'center', gap: 6, minHeight: 36, paddingHorizontal: 12, borderRadius: radius.pill, backgroundColor: t.surface2 }}>
            <Icon name="sparkles" size={14} color={t.text2} />
            <T v="caption">Sem IA · você avalia</T>
          </Pressable>
        )}
        <Duck mood="listen" size={72} />
        <Text style={{ fontFamily: fonts.display, fontSize: fs.xl, lineHeight: 30, color: t.text }}>Ficou parecido?</Text>
        <T v="small" center color={t.text2}>Ouça o modelo e depois a sua voz. Compare o ritmo e os sons.</T>
        <ListenPair fr={fr} myUri={myUri} onPlayMine={onPlayMine} />
        <View style={{ flexDirection: 'row', gap: 10, alignSelf: 'stretch' }}>
          <Button title="Gravar de novo" icon="refresh" variant="secondary" style={{ flex: 1 }} onPress={onRetry} />
          <Button title={nextLabel === 'Continuar' ? 'Ficou parecido!' : nextLabel} style={{ flex: 1 }} onPress={onNext} />
        </View>
      </View>
    );
  }

  const score = Math.max(0, Math.min(100, Math.round(res.score || 0)));
  const band = bandOf(score, t);
  // 90+ não recebe dica corretiva: contradiz "Parfait !" (5.12).
  const tip = score >= 90 ? 'Pronúncia clara. Continue assim.' : cleanTip(res.tip);
  return (
    <View style={{ alignItems: 'center', gap: 12, alignSelf: 'stretch' }}>
      {score === 100 && !a11y.reduceMotion ? <Confetti count={24} /> : null}
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 16 }}>
        <ScoreRing score={score} color={band.color} />
        <Duck mood={score >= 80 ? 'celebrate' : score >= 60 ? 'happy' : 'comfort'} size={72} />
      </View>
      <Text style={{ fontFamily: fonts.display, fontSize: fs.xl, lineHeight: 30, color: t.text }}>{band.label}</Text>
      {res.words?.length ? (
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', columnGap: 8, rowGap: 4, justifyContent: 'center' }}>
          {res.words.map((w, k) => (
            <Pressable key={k} onPress={() => speak(w.display)} accessibilityRole="button" accessibilityLabel={`Ouvir ${w.display}${w.status === 'good' ? '' : w.status === 'close' ? ', quase' : ', treinar'}`} style={{ minHeight: 40, justifyContent: 'center' }}>
              <Text accessibilityLanguage="fr-FR" style={{ fontFamily: fonts.displayItalic, fontSize: fs.lg, lineHeight: 28, color: w.status === 'good' ? t.successText : t.xpText, textDecorationLine: w.status === 'good' ? 'none' : 'underline', textDecorationStyle: w.status === 'close' ? 'dotted' : 'solid', textDecorationColor: t.xp }}>{w.display}</Text>
            </Pressable>
          ))}
        </View>
      ) : null}
      {showLegend ? <T v="caption" center color={t.text2}>Verde = certa · âmbar = ajustar (pontilhado = quase) · toque numa palavra para ouvir</T> : null}
      {res.heard ? (
        <Pressable onPress={() => setHeardOpen(!heardOpen)} accessibilityRole="button" accessibilityState={{ expanded: heardOpen }} style={{ minHeight: 40, justifyContent: 'center' }}>
          <T v="caption" color={t.text3}>{heardOpen ? `O que o app entendeu: “${res.heard}”` : 'O que o app entendeu ›'}</T>
        </Pressable>
      ) : null}
      {tip ? (
        <View style={{ alignSelf: 'stretch', borderLeftWidth: 3, borderLeftColor: band.color, paddingLeft: 12, paddingVertical: 4 }}>
          <T v="small" color={t.text}>{tip}</T>
        </View>
      ) : null}
      <ListenPair fr={fr} myUri={myUri} onPlayMine={onPlayMine} />
      <View style={{ flexDirection: 'row', gap: 10, alignSelf: 'stretch' }}>
        <Button title="Tentar de novo" icon="refresh" variant="secondary" style={{ flex: 1 }} onPress={onRetry} />
        <Button title={nextLabel} style={{ flex: 1 }} onPress={onNext} />
      </View>
    </View>
  );
}

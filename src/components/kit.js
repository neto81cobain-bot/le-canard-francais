// ─── KIT LE CANARD 3.0 ────────────────────────────────────
// Os 7 componentes canônicos + 2 bases do documento "Reformulação completa do Le Canard" (Fase 1).
// Regras: tudo vem de tokens (cor, tipo, raio, espaço, movimento); toque ≥ 48; um botão laranja por tela;
// estado nunca só por cor (ícone ou texto junto); acessibilidade escrita junto do visual.
// As telas passam a usar estes componentes nas Fases 3 a 5; aqui eles só nascem e são conferidos em /kit.
import { LinearGradient } from 'expo-linear-gradient';
import React, { useRef, useEffect, useState } from 'react';
import { View, Text, Animated, ScrollView, Pressable, useColorScheme, useWindowDimensions, Image, ActivityIndicator } from 'react-native';
import * as NativeSplashKit from 'expo-splash-screen';
const SPLASH_IMG = require('../../assets/splash-icon.png');
const SplashScreenHide = () => { try { NativeSplashKit.hideAsync().catch(() => {}); } catch {} };
import Svg, { Circle } from 'react-native-svg';
const AnimatedCircle = Animated.createAnimatedComponent(Circle);
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme, fonts, radius, type, tnum, motion, space, palettes, fs } from '../theme';
import { a11y } from '../services/a11y';
import { fx } from '../services/feedback';
import { aiAvailable as aiOn } from '../services/ai';
import Icon from './Icon';
import Awning from './Awning';
import { SpeechBalloon } from './Host';
import { pl } from '../services/plural';

// Fonte grande (acessibilidade): acima de 130% o que fica lado a lado passa a empilhar e o desenho decorativo sai,
// para o texto não virar uma coluna de uma letra (documento 3.0: grade 2×2 só até fontScale 1,3).
// `globalThis.__lcFontScale` deixa simular no navegador (o web não tem fontScale).
export function useLargeText() {
  const { fontScale } = useWindowDimensions();
  const f = (globalThis.__lcFontScale || fontScale || 1) * (a11y.textScale || 1);
  return f > 1.3;
}

// ─── TactileActionButton ──────────────────────────────────
// 52 de altura, degrau de 3 embaixo (o "ledge"). Ao apertar o botão desce 3 e o degrau some: retorno em < 100 ms
// sem depender de animação (Doherty). primary = rouge do toldo (a ação da tela, uma por tela); secondary = tonal rouge.
export function TactileActionButton({ title, onPress, variant = 'primary', icon, disabled, loading, style, accessibilityHint, testID }) {
  const t = useTheme();
  const v = { accent: t.btn.accent, primary: t.btn.primary, secondary: t.btn.secondary, success: t.btn.success, danger: t.btn.danger }[variant] || t.btn.accent;
  const off = disabled || loading;
  const c = off ? { bg: t.disabledBg, ledge: t.disabledBg, fg: t.disabledFg } : v; // desabilitado: ≥ 4,5:1 nos dois temas
  const LEDGE = 3;
  const large = useLargeText(); // fonte grande: o botão cresce e o rótulo quebra em 2 linhas em vez de cortar
  return (
    <Pressable
      testID={testID}
      accessibilityRole="button"
      accessibilityLabel={title}
      accessibilityHint={accessibilityHint}
      accessibilityState={{ disabled: !!off, busy: !!loading }}
      disabled={off}
      onPress={(e) => { fx.tap(); onPress && onPress(e); }}
      style={[large ? { minHeight: 52 + LEDGE } : { height: 52 + LEDGE }, style]}>
      {({ pressed }) => (
        <View style={{ flex: 1, borderRadius: radius.md, backgroundColor: c.ledge, paddingTop: pressed && !off ? LEDGE : 0, paddingBottom: large && !(pressed && !off) ? LEDGE : 0 }}>
          <View style={{ ...(large ? { minHeight: 52, paddingVertical: space(2) } : { height: 52 }), borderRadius: radius.md, backgroundColor: c.bg, borderWidth: c.border ? 1.5 : 0, borderColor: c.border, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: space(2), paddingHorizontal: space(5) }}>
            {icon ? <View style={{ flexShrink: 0 }}><Icon name={icon} size={20} color={c.fg} stroke={2.4} /></View> : null}
            <Text style={[type.button, { color: c.fg, textAlign: 'center', flexShrink: 1 }]}>{loading ? 'Um instante…' : title}</Text>
          </View>
        </View>
      )}
    </Pressable>
  );
}

// ─── Campo de francês ─────────────────────────────────────
// Todo campo onde o aluno escreve francês usa estas props (Le Canard 3, 7.9): o teclado em português não corrige,
// não sugere ("mapa, maps" no lugar de "m'appelle") e não preenche sozinho. Campo em português segue normal.
export const FRENCH_INPUT = { autoCorrect: false, spellCheck: false, autoComplete: 'off', importantForAutofill: 'no', textContentType: 'none', accessibilityLanguage: 'fr-FR' };

// Inserir acento na posição do cursor (não no fim do texto).
export function useCursorInsert(value, setValue) {
  const sel = useRef({ start: (value || '').length, end: (value || '').length });
  const onSelectionChange = (e) => { sel.current = e.nativeEvent.selection; };
  const insert = (c) => {
    const v = value || '';
    const { start, end } = sel.current.start <= v.length ? sel.current : { start: v.length, end: v.length };
    setValue(v.slice(0, start) + c + v.slice(end));
    sel.current = { start: start + c.length, end: start + c.length };
  };
  return { onSelectionChange, insert };
}

// ─── FrenchDiacriticBar ───────────────────────────────────
// Barra fixa de acentos acima do teclado. Toques de 44×44, rolagem lateral, Maiúscula liga e desliga (é → É).
// Sem ela, quem não tem teclado francês erra por falta de tecla, não por falta de saber (Tesler).
const DIACRITICS = ['é', 'è', 'ê', 'ë', 'à', 'â', 'ç', 'î', 'ï', 'ô', 'ù', 'û', 'œ', 'æ', '«', '»'];
export function FrenchDiacriticBar({ onInsert, style }) {
  const t = useTheme();
  const [upper, setUpper] = useState(false);
  const key = (label, onPress, a11yLabel, active) => (
    <Pressable key={label} onPress={() => { fx.select(); onPress(); }} accessibilityRole="button" accessibilityLabel={a11yLabel} accessibilityState={active != null ? { selected: active } : undefined}
      style={({ pressed }) => ({ minWidth: 44, height: 48, paddingHorizontal: space(1.5), borderRadius: radius.sm, alignItems: 'center', justifyContent: 'center', backgroundColor: active ? t.primarySoft : pressed ? t.surface3 : t.surface, borderWidth: 1, borderColor: active ? t.primary : t.border })}>
      <Text maxFontSizeMultiplier={1.4} style={{ fontFamily: fonts.bodyBold, fontSize: fs.read, color: active ? t.primary : t.text }}>{label}</Text>
    </Pressable>
  );
  return (
    <View style={[{ backgroundColor: t.surface2, borderTopWidth: 1, borderTopColor: t.border, paddingVertical: space(1) }, style]}>
      <ScrollView horizontal keyboardShouldPersistTaps="always" showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: space(3), gap: space(2) }}>
        {key('Aa', () => setUpper(!upper), upper ? 'Acentos em maiúscula, ligado' : 'Acentos em maiúscula, desligado', upper)}
        {DIACRITICS.map((c) => {
          const ch = upper ? c.toUpperCase() : c;
          return key(ch, () => onInsert && onInsert(ch), `Inserir ${ch}`);
        })}
      </ScrollView>
      {/* Fade na borda direita: diz que a fileira continua (rolagem lateral), em vez de cortar a tecla seca. */}
      <LinearGradient pointerEvents="none" colors={[t.surface2 + '00', t.surface2]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
        style={{ position: 'absolute', right: 0, top: 0, bottom: 0, width: 40, borderTopRightRadius: radius.md, borderBottomRightRadius: radius.md }} />
    </View>
  );
}

// ─── PillProgressBar ──────────────────────────────────────
// Trilho em pílula de 8. Anima por transform (nunca largura) em 360 ms; com redução de movimento, pula direto.
// Opcional: texto à direita ("3/5") para o progresso não depender só da barra.
export function PillProgressBar({ value = 0, color, track, height = 8, label, labelColor, accessibilityLabel, style }) {
  const t = useTheme();
  const v = Math.max(0, Math.min(1, value || 0));
  const a = useRef(new Animated.Value(v)).current;
  const [W, setW] = useState(0);
  useEffect(() => {
    if (a11y.reduceMotion) a.setValue(v);
    else Animated.timing(a, { toValue: v, duration: motion.slow, easing: motion.enter, useNativeDriver: true }).start();
  }, [v]);
  return (
    <View style={[{ flexDirection: 'row', alignItems: 'center', gap: space(3) }, style]}>
      <View onLayout={(e) => setW(e.nativeEvent.layout.width)} accessibilityRole="progressbar" accessibilityLabel={accessibilityLabel} accessibilityValue={{ min: 0, max: 100, now: Math.round(v * 100) }}
        style={{ flex: 1, height, borderRadius: radius.full, backgroundColor: track || t.surface3, overflow: 'hidden' }}>
        <Animated.View style={{ height, width: '100%', borderRadius: radius.full, backgroundColor: color || t.primary, opacity: W ? 1 : 0, transform: [{ translateX: a.interpolate({ inputRange: [0, 1], outputRange: [-W, 0] }) }] }} />
      </View>
      {label ? <Text style={[type.label, tnum, { color: labelColor || t.text2 }]}>{label}</Text> : null}
    </View>
  );
}

// ─── HeroLessonCard ───────────────────────────────────────
// O único destaque da tela Aprender: unidade, lição, progresso e o botão laranja. A ilustração entra pelo slot `art`
// (cena no traço do pato, Fase 2). Fundo canard suave: o cartão se destaca por cor, não por sombra.
export function HeroLessonCard({ unit, title, meta, progress = 0, progressLabel, segments, art, cta = 'Continuar', onPress, style, awning = true }) {
  const t = useTheme();
  const large = useLargeText();
  return (
    <View style={[{ borderRadius: radius.xl, backgroundColor: t.hero, borderWidth: t.mode === 'dark' ? 1 : 0, borderColor: t.raisedBorder, padding: space(5), paddingTop: awning ? 0 : space(5), gap: space(4), overflow: 'hidden' }, style]}>
      {/* Lição do dia sob o toldo (18dp): o momento de café da home. */}
      {awning ? <Awning style={{ marginHorizontal: -space(5), marginBottom: -space(1) }} /> : null}
      <View style={{ flexDirection: 'row', gap: space(4), alignItems: 'center' }}>
        <View style={{ flex: 1, minWidth: 0, gap: space(1) }}>
          {unit ? <Text style={[type.eyebrow, { color: t.heroText2 }]}>{unit}</Text> : null}
          <Text accessibilityRole="header" style={[type.sectionTitle, { color: t.heroText }]}>{title}</Text>
          {meta ? <Text style={[type.small, { color: t.heroText2 }]}>{meta}</Text> : null}
        </View>
        {art && !large ? <View importantForAccessibility="no-hide-descendants" accessibilityElementsHidden style={{ width: 96, height: 96 }}>{art}</View> : null}
      </View>
      {segments ? (
        // Mesma barra segmentada do exercício (5.5): um segmento por lição, rótulo "1 de 6".
        <View accessibilityRole="progressbar" accessibilityLabel={`Progresso da unidade: ${progressLabel}`} style={{ flexDirection: 'row', alignItems: 'center', gap: space(3) }}>
          <View style={{ flex: 1, flexDirection: 'row', gap: 4 }}>
            {Array.from({ length: segments }, (_, i) => (
              <View key={i} style={{ flexGrow: 1, flexBasis: 0, height: 6, borderRadius: 3, backgroundColor: i < Math.round(progress * segments) ? t.heroText : t.heroTrack }} />
            ))}
          </View>
          {String(progressLabel || '').length <= 8 ? <Text style={[type.small, tnum, { color: t.heroText2 }]}>{progressLabel}</Text> : null}
        </View>
      ) : null}
      {segments && String(progressLabel || '').length > 8 ? <Text style={[type.small, { color: t.heroText2, marginTop: -space(2) }]}>{progressLabel}</Text> : null}
      {segments ? null : (
        <PillProgressBar value={progress} label={progressLabel} labelColor={t.heroText2} track={t.heroTrack} accessibilityLabel={`Progresso da unidade${progressLabel ? `: ${progressLabel}` : ''}`} />
      )}
      <TactileActionButton title={cta} icon="play" onPress={onPress} accessibilityHint={title} />
    </View>
  );
}

// ─── DailyGoalRingCard ────────────────────────────────────
// Meta do dia num anel âmbar de 64 + ofensiva. Meta batida: anel âmbar fechado + check + texto (não só cor).
// Zerada: anel vazio, sem "0%" em destaque, com o convite "Uma rodada de 5 minutos já conta" (zero nunca é herói).
export function DailyGoalRingCard({ xp = 0, goal = 20, streak = 0, streakToday = false, minutes, pace, onAdjust, onPress, style }) {
  const t = useTheme();
  const v = Math.max(0, Math.min(1, goal ? xp / goal : 0));
  const hit = v >= 1;
  const S = 64, SW = 6, R = (S - SW) / 2, C = 2 * Math.PI * R;
  const zero = xp <= 0;
  // O anel anima quando o XP entra: 480 ms, curva de entrada; com "Reduzir animações", pula direto.
  const ringV = useRef(new Animated.Value(v)).current;
  useEffect(() => {
    if (a11y.reduceMotion) ringV.setValue(v);
    else Animated.timing(ringV, { toValue: v, duration: 480, easing: motion.enter, useNativeDriver: false }).start();
  }, [v]);
  const ringColor = t.xp; // âmbar é recompensa: o anel fecha em âmbar
  const large = useLargeText(); // fonte grande: o texto desce para a linha de baixo, o anel e a chama ficam em cima
  const ring = (
    <View style={{ width: S, height: S, alignItems: 'center', justifyContent: 'center' }}>
      <Svg width={S} height={S} style={{ position: 'absolute', transform: [{ rotate: '-90deg' }] }}>
        <Circle cx={S / 2} cy={S / 2} r={R} stroke={t.progressTrack} strokeWidth={SW} fill="none" />
        <AnimatedCircle cx={S / 2} cy={S / 2} r={R} stroke={ringColor} strokeWidth={SW} fill="none" strokeLinecap="round" strokeDasharray={`${C} ${C}`} strokeDashoffset={ringV.interpolate({ inputRange: [0, 1], outputRange: [C, 0] })} />
      </Svg>
      {hit ? <Icon name="check" size={24} color={t.xpText} stroke={3} /> : zero ? <Icon name="bolt" size={20} color={t.text3} /> : <Text maxFontSizeMultiplier={1.2} style={[type.label, tnum, { color: t.text }]}>{Math.round(v * 100)}%</Text>}
    </View>
  );
  const text = (
    <View style={large ? null : { flex: 1, minWidth: 0 }}>
      <Text style={[type.cardTitle, { color: t.text }]}>{hit ? 'Meta do dia batida' : 'Meta do dia'}</Text>
      <Text style={[type.small, tnum, { color: t.text2 }]}>{zero ? 'Uma rodada de 5 minutos já conta' : `${xp} de ${goal} XP${!hit && minutes ? ` · ~${Math.max(1, Math.round(minutes * (1 - v)))} min` : ''}`}</Text>
      {pace ? (
        <View style={{ flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', columnGap: space(1) }}>
          <Text style={[type.caption, { color: t.text3 }]}>Seu ritmo: {pace}</Text>
          {onAdjust ? (
            <Pressable onPress={onAdjust} accessibilityRole="link" accessibilityLabel="Ajustar o ritmo" style={{ minHeight: 44, minWidth: 56, justifyContent: 'center' }}>
              <Text style={[type.caption, { color: t.link, fontFamily: fonts.bodyBold }]}>Ajustar</Text>
            </Pressable>
          ) : null}
        </View>
      ) : null}
    </View>
  );
  const flame = !streak ? null : (
    <View style={{ alignItems: 'center', minWidth: 48 }}>
      <Icon name="flame" size={20} color={streakToday ? t.streak : t.text3} fill={streakToday ? t.streak : 'none'} stroke={2} />
      <Text style={[type.label, tnum, { color: streakToday ? t.streakText : t.text3 }]}>{streak}</Text>
    </View>
  );
  const box = [{ padding: space(4), borderRadius: radius.lg, backgroundColor: t.surface, borderWidth: 1, borderColor: t.hairline, gap: space(3) }, style];
  const body = large ? (
    <View style={box}>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>{ring}{flame}</View>
      {text}
    </View>
  ) : (
    <View style={[...box, { flexDirection: 'row', alignItems: 'center', gap: space(4) }]}>{ring}{text}{flame}</View>
  );
  const label = `${hit ? 'Meta do dia batida' : 'Meta do dia'}: ${xp} de ${goal} XP. Ofensiva de ${pl(streak, 'dia', 'dias')}${streakToday ? ', feita hoje' : ''}.`;
  if (!onPress) return <View accessible accessibilityLabel={label}>{body}</View>;
  return <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={label} style={({ pressed }) => ({ opacity: pressed ? 0.85 : 1 })}>{body}</Pressable>;
}

// ─── IllustrationListRow ──────────────────────────────────
// Linha de lista com ilustração de 56 à esquerda, título + apoio, e o estado à direita (seta, feito, bloqueado).
// Altura mínima 72: cabe o dedo e duas linhas de texto em fonte 200% sem cortar.
export function IllustrationListRow({ art, title, subtitle, status = 'go', badge, onPress, style }) {
  const t = useTheme();
  const large = useLargeText();
  const right = { go: ['chevron', t.text3, null], done: ['check', t.successText, 'concluída'], locked: ['lock', t.text3, 'bloqueada'], current: ['play', t.accentText, 'atual'] }[status] || ['chevron', t.text3, null];
  return (
    // Bloqueada continua tocável: o toque explica o motivo do cadeado (5.5), quem chama decide o texto.
    <Pressable disabled={!onPress} onPress={(e) => { fx.tap(); onPress && onPress(e); }} accessibilityRole="button" accessibilityLabel={[title, subtitle, right[2], badge ? `${badge} pendentes` : null].filter(Boolean).join(', ')} accessibilityState={{ disabled: status === 'locked' }}
      style={({ pressed }) => [{ flexDirection: 'row', alignItems: 'center', gap: space(4), minHeight: 72, paddingVertical: space(2), paddingHorizontal: space(1), borderRadius: radius.md, backgroundColor: pressed ? t.pressed : 'transparent' }, style]}>
      {!large ? <View style={{ width: 56, height: 56, borderRadius: radius.md, backgroundColor: t.surface2, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}><View style={{ opacity: status === 'locked' ? 0.45 : 1 }}>{art}</View></View> : null}
      <View style={{ flex: 1, minWidth: 0 }}>
        {/* Bloqueada apaga o desenho, nunca o texto: opacidade em texto derruba o contraste. */}
        <Text style={[type.title, { fontSize: fs.fr, color: status === 'locked' ? t.text2 : t.text }]}>{title}</Text>
        {subtitle ? <Text style={[type.small, { color: t.text2 }]}>{subtitle}</Text> : null}
      </View>
      {badge ? (
        // Contagem em rosa só onde pede ação (5.6).
        <View style={{ minWidth: 24, height: 24, paddingHorizontal: 7, borderRadius: 12, backgroundColor: t.btn.error.bg, alignItems: 'center', justifyContent: 'center' }}>
          <Text style={[{ fontFamily: fonts.bodyBold, fontSize: fs.xs, color: t.btn.error.fg }, tnum]}>{badge > 99 ? '99+' : badge}</Text>
        </View>
      ) : null}
      <Icon name={right[0]} size={20} color={right[1]} stroke={2.4} />
    </Pressable>
  );
}

// ─── ArtRow ───────────────────────────────────────────────
// Linha de lista de conteúdo (vocabulário, gramática, música, conversa, verbo, lição): desenho no traço do pato em 44,
// título 16 em tinta, apoio 14 um tom abaixo e, só quando há progresso de verdade, barra fina. Altura 60–72.
export function ArtRow({ art, title, titleFr, subtitle, right = 'chevron', progress, locked, onPress, accessibilityLabel, expanded, divider, style }) {
  const t = useTheme();
  const large = useLargeText();
  return (
    <Pressable onPress={(e) => { fx.tap(); onPress && onPress(e); }} accessibilityRole="button" accessibilityLabel={accessibilityLabel || [title, subtitle, locked ? 'bloqueada' : null].filter(Boolean).join(', ')} accessibilityState={expanded != null ? { expanded } : { disabled: !!locked }}
      style={({ pressed }) => [{ flexDirection: 'row', alignItems: 'center', gap: space(3), minHeight: 64, paddingVertical: space(2), borderTopWidth: divider ? 1 : 0, borderTopColor: t.border, backgroundColor: pressed ? t.pressed : 'transparent' }, style]}>
      {!large ? <View style={{ opacity: locked ? 0.5 : 1 }}>{art}</View> : null}
      <View style={{ flex: 1, minWidth: 0 }}>
        <Text accessibilityLanguage={titleFr ? 'fr-FR' : undefined} style={[titleFr ? { fontFamily: fonts.displayItalic, fontSize: fs.fr, lineHeight: 22 } : { ...type.title, lineHeight: 20 }, { color: locked ? t.text3 : t.text }]}>{title}</Text>
        {subtitle ? <Text style={[type.small, tnum, { lineHeight: 18, color: locked ? t.text3 : t.text2 }]}>{subtitle}</Text> : null}
        {progress > 0 ? <PillProgressBar value={progress} height={4} style={{ marginTop: 6 }} /> : null}
      </View>
      {locked ? <Icon name="lock" size={16} color={t.text3} /> : typeof right === 'string' ? <Icon name={right} size={18} color={t.text3} /> : right}
    </Pressable>
  );
}

// ─── StoryCoverCard ───────────────────────────────────────
// Capa de 156 de largura: ilustração de 112 de altura, título em Fraunces (2 linhas), nível CEFR + minutos.
// Lido é marcado com ícone + texto; o nível é um selo com contorno (não uma cor solta).
export function StoryCoverCard({ art, title, level, minutes, read, onPress, width = 156, style }) {
  const t = useTheme();
  const meta = [level, minutes ? `${minutes} min` : null].filter(Boolean).join(' · ');
  return (
    <Pressable onPress={(e) => { fx.tap(); onPress && onPress(e); }} accessibilityRole="button" accessibilityLabel={[title, level ? `nível ${level}` : null, minutes ? `${pl(minutes, 'minuto', 'minutos')}` : null, read ? 'lida' : null].filter(Boolean).join(', ')}
      style={({ pressed }) => [{ width, opacity: pressed ? 0.85 : 1 }, style]}>
      <View style={{ height: 112, borderRadius: radius.lg, backgroundColor: t.surface2, overflow: 'hidden', alignItems: 'center', justifyContent: 'center' }}>
        {art}
        {read ? (
          <View style={{ position: 'absolute', top: space(2), right: space(2), flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: space(2), height: 24, borderRadius: radius.full, backgroundColor: t.surface }}>
            <Icon name="check" size={12} color={t.successText} stroke={3} />
            <Text style={[type.caption, { color: t.successText }]}>Lida</Text>
          </View>
        ) : null}
      </View>
      <Text style={{ fontFamily: fonts.display, fontSize: fs.md, lineHeight: 21, color: t.text, marginTop: space(2) }}>{title}</Text>
      {meta ? <Text style={[type.caption, tnum, { color: t.text2, marginTop: 2 }]}>{meta}</Text> : null}
    </Pressable>
  );
}

// ─── QuickPracticeTile ────────────────────────────────────
// Ladrilho da grade 2×2 de Praticar: ilustração, nome, apoio e, se houver, um contador de pendências.
// Altura mínima, não fixa: com fonte grande o ladrilho cresce em vez de cortar.
// Treino da grade de Praticar (identidade): ícone em tinta, nome 17, no máximo um acento por cartão (o selo).
// Altura 112 (96–120), nunca esticada para preencher a tela. `icon` = nome do Icon; `art` continua aceito.
export function QuickPracticeTile({ art, icon, title, subtitle, badge, onPress, style }) {
  const t = useTheme();
  return (
    <Pressable onPress={(e) => { fx.tap(); onPress && onPress(e); }} accessibilityRole="button" accessibilityLabel={[title, subtitle, badge ? `${badge} pendentes` : null].filter(Boolean).join(', ')}
      style={({ pressed }) => [{ flex: 1, minHeight: 112, padding: space(4), borderRadius: radius.lg, backgroundColor: pressed ? t.surface2 : t.surface, borderWidth: 1, borderColor: t.hairline, gap: space(1) }, style]}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <View style={{ height: 28, justifyContent: 'center' }}>{icon ? <Icon name={icon} size={26} color={t.icon} stroke={2} /> : art}</View>
        {badge ? (
          <View style={{ minWidth: 24, height: 24, paddingHorizontal: 6, borderRadius: radius.full, backgroundColor: t.btn.error.bg, alignItems: 'center', justifyContent: 'center' }}>
            <Text style={[type.caption, tnum, { color: t.btn.error.fg }]}>{badge > 99 ? '99+' : badge}</Text>
          </View>
        ) : null}
      </View>
      <View style={{ marginTop: 'auto' }}>
        <Text style={[type.title, { fontSize: fs.fr, color: t.text }]}>{title}</Text>
        {subtitle ? <Text style={[type.small, { color: t.text2 }]}>{subtitle}</Text> : null}
      </View>
    </Pressable>
  );
}

// Chama que acende + número que conta (ofensiva nova). 900 ms no total; com "reduzir movimento", estado final.
function HeroCount({ from = 0, to, icon = 'flame', label }) {
  const t = useTheme();
  const lit = useRef(new Animated.Value(a11y.reduceMotion ? 1 : 0)).current;
  const [n, setN] = useState(a11y.reduceMotion ? to : from);
  useEffect(() => {
    if (a11y.reduceMotion) return undefined;
    Animated.timing(lit, { toValue: 1, duration: 300, easing: motion.enter, useNativeDriver: true }).start();
    const id = setTimeout(() => setN(to), 600); // de n−1 para n quando a chama já acendeu (total 900 ms)
    return () => clearTimeout(id);
  }, []);
  return (
    <View accessible accessibilityLabel={label || String(to)} style={{ flexDirection: 'row', alignItems: 'center', gap: space(2) }}>
      <Animated.View style={{ opacity: lit.interpolate({ inputRange: [0, 1], outputRange: [0.35, 1] }), transform: [{ scale: lit.interpolate({ inputRange: [0, 1], outputRange: [0.8, 1] }) }] }}>
        <Icon name={icon} size={40} color={t.streak} fill={t.streak} stroke={2} />
      </Animated.View>
      <Text style={[{ fontFamily: fonts.stat, fontSize: fs.stat, lineHeight: 56, color: t.streakText }, tnum]}>{n}</Text>
    </View>
  );
}

// ─── FullEndScreen ────────────────────────────────────────
// Fim de lição em tela cheia (pico-fim): ilustração, título, até 3 números-herói, um botão laranja e uma saída em texto.
// O som/vibração de conclusão toca uma vez ao montar.
// hero: número que conta (ofensiva nova: de n−1 até n, com a chama acendendo, 900 ms). line: fala do pato (balão).
export function FullEndScreen({ art, eyebrow, title, subtitle, stats = [], cta = 'Continuar', onPress, secondary, onSecondary, sound = true, hero, line }) {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  useEffect(() => { if (sound) fx.toast(); }, []);
  return (
    <View style={{ flex: 1, backgroundColor: t.bg, paddingTop: insets.top, paddingBottom: insets.bottom + space(4), paddingHorizontal: space(5) }}>
      <Awning variant="end" style={{ marginHorizontal: -space(5) }} />
      <ScrollView contentContainerStyle={{ flexGrow: 1, alignItems: 'center', justifyContent: 'center', gap: space(4) }}>
        {art ? <View importantForAccessibility="no-hide-descendants" accessibilityElementsHidden style={{ width: 200, height: 200, alignItems: 'center', justifyContent: 'center' }}>{art}</View> : null}
        {line ? <SpeechBalloon parts={line} tail="top" /> : null}
        {hero ? <HeroCount {...hero} /> : null}
        {eyebrow ? <Text style={[type.eyebrow, { color: t.accentText }]}>{eyebrow}</Text> : null}
        <Text accessibilityRole="header" style={[type.screenTitle, { color: t.text, textAlign: 'center' }]}>{title}</Text>
        {subtitle ? <Text style={[type.body, { color: t.text2, textAlign: 'center', maxWidth: 340 }]}>{subtitle}</Text> : null}
        {stats.length ? (
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', alignSelf: 'stretch', gap: space(3), marginTop: space(2) }}>
            {stats.map((s) => (
              <View key={s.label} accessible accessibilityLabel={`${s.label}: ${s.value}`} style={{ flexGrow: 1, flexBasis: 90, alignItems: 'center', paddingVertical: space(3), borderRadius: radius.lg, backgroundColor: t.surface, borderWidth: 1, borderColor: t.hairline }}>
                <Text style={[type.caption, { color: t.text2 }]}>{s.label}</Text>
                <Text maxFontSizeMultiplier={1.5} style={[type.heroStat, { color: s.color || t.text }]}>{s.value}</Text>
              </View>
            ))}
          </View>
        ) : null}
      </ScrollView>
      <View style={{ gap: space(2) }}>
        <TactileActionButton title={cta} onPress={onPress} />
        {secondary ? (
          <Pressable onPress={onSecondary} accessibilityRole="button" style={{ minHeight: 48, alignItems: 'center', justifyContent: 'center' }}>
            <Text style={[type.label, { color: t.link }]}>{secondary}</Text>
          </Pressable>
        ) : null}
      </View>
    </View>
  );
}

// ─── Skeleton ─────────────────────────────────────────────
// Bloco cinza no formato do que vai chegar, pulsando devagar (1,2 s). Com redução de movimento, fica parado.
export function Skeleton({ width = '100%', height = 16, r = radius.sm, color, style }) {
  const t = useTheme();
  const a = useRef(new Animated.Value(0.55)).current;
  useEffect(() => {
    if (a11y.reduceMotion) return;
    const loop = Animated.loop(Animated.sequence([
      Animated.timing(a, { toValue: 1, duration: 600, easing: motion.standard, useNativeDriver: true }),
      Animated.timing(a, { toValue: 0.55, duration: 600, easing: motion.standard, useNativeDriver: true }),
    ]));
    loop.start();
    return () => loop.stop();
  }, []);
  return <Animated.View style={[{ width, height, borderRadius: r, backgroundColor: color || t.surface3, opacity: a }, style]} />;
}

// Esqueleto da abertura: aparece enquanto o progresso salvo é lido do aparelho (antes: tela em branco).
// Roda antes do tema existir, então lê a paleta direto pelo modo do sistema. Tem o formato da aba Aprender.
// Splash do app (6.3): mesma cor e desenho da splash nativa; se a abertura passar de 600 ms, aparece um indicador
// discreto (splash parada sem sinal parece travada). Sem texto: as fontes ainda não carregaram.
export function BootSplash() {
  const scheme = useColorScheme();
  const p = scheme === 'dark' ? palettes.dark : palettes.light;
  const [slow, setSlow] = useState(false);
  useEffect(() => {
    SplashScreenHide();
    const id = setTimeout(() => setSlow(true), 600);
    return () => clearTimeout(id);
  }, []);
  return (
    <View accessibilityLabel="Abrindo o Le Canard" style={{ flex: 1, backgroundColor: scheme === 'dark' ? p.bg : p.bg, alignItems: 'center', justifyContent: 'center' }}>
      <Image source={SPLASH_IMG} style={{ width: 220, height: 220 }} resizeMode="contain" />
      <ActivityIndicator color={p.accent} style={{ marginTop: 24, opacity: slow ? 1 : 0 }} />
    </View>
  );
}

export function BootSkeleton() {
  const scheme = useColorScheme();
  const p = scheme === 'dark' ? palettes.dark : palettes.light;
  const c = p.surface3;
  return (
    <View accessibilityLabel="Carregando seu progresso" accessibilityRole="progressbar" style={{ flex: 1, backgroundColor: p.bg, paddingTop: 64, paddingHorizontal: 20, gap: space(4) }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: space(3) }}>
        <Skeleton width={40} height={40} r={20} color={c} />
        <Skeleton width={110} height={18} color={c} />
        <View style={{ flex: 1 }} />
        <Skeleton width={64} height={36} r={18} color={c} />
        <Skeleton width={84} height={36} r={18} color={c} />
      </View>
      <Skeleton width={140} height={12} color={c} style={{ marginTop: space(2) }} />
      <Skeleton width={230} height={26} color={c} />
      <Skeleton height={236} r={radius.xl} color={c} style={{ marginTop: space(2) }} />
      <Skeleton height={88} r={radius.lg} color={c} />
      <Skeleton width={160} height={22} color={c} style={{ marginTop: space(4) }} />
      {[0, 1, 2].map((i) => (
        <View key={i} style={{ flexDirection: 'row', alignItems: 'center', gap: space(4) }}>
          <Skeleton width={56} height={56} r={radius.md} color={c} />
          <View style={{ flex: 1, gap: space(2) }}>
            <Skeleton width="60%" height={16} color={c} />
            <Skeleton width="85%" height={12} color={c} />
          </View>
        </View>
      ))}
    </View>
  );
}

// Grade de ladrilhos: 2 por linha; com fonte grande, 1 por linha.
// ─── ChipScroll ───────────────────────────────────────────
// Fileira de chips: ou todos cabem na largura, ou a fileira rola com o próximo chip aparecendo entre 25% e 60%
// cortado na borda (nunca rente, parecendo erro). O espaço entre os chips (6 a 20) é ajustado pela medida real
// para o corte cair perto de 45%; uma sombra suave na borda reforça que dá para arrastar.
// pad = recuo lateral do conteúdo (o padding da tela, quando a fileira encosta na borda com bleed).
export function ChipScroll({ children, gap = 8, pad = 0, bleed = 0, fade, style }) {
  const t = useTheme();
  const items = React.Children.toArray(children);
  const [W, setW] = useState(0);
  const [widths, setWidths] = useState({});
  const ready = W > 0 && items.every((_, i) => widths[i]);
  let g = gap;
  let fits = false;
  if (ready) {
    const ws = items.map((_, i) => widths[i]);
    const total = pad * 2 + ws.reduce((a, b) => a + b, 0) + gap * (ws.length - 1);
    fits = total <= W;
    if (!fits) {
      // procura o chip k que fica na borda com 40–75% à mostra (25–60% cortado) e pelo menos 24dp; o espaço entre chips fica entre 6 e 24
      let best = null;
      for (let k = 1; k < ws.length; k++) {
        const base = W - pad - ws.slice(0, k).reduce((a, b) => a + b, 0);
        const gk = Math.min(24, Math.max(6, (base - 0.55 * ws[k]) / k));
        const v = (base - k * gk) / ws[k];
        const score = (v >= 0.4 && v <= 0.75 && v * ws[k] >= 24 ? 0 : 10) + Math.abs(v - 0.55) + Math.abs(gk - gap) / 100;
        if (!best || score < best.score) best = { g: gk, score };
      }
      best = best && best.g;
      if (best != null) g = best;
    }
  }
  return (
    <View style={[{ marginHorizontal: -bleed }, style]} onLayout={(e) => setW(Math.round(e.nativeEvent.layout.width))}>
      <ScrollView horizontal scrollEnabled={!fits} showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: pad, gap: g, alignItems: 'center' }}>
        {items.map((c, i) => (
          <View key={i} onLayout={(e) => { const w = Math.round(e.nativeEvent.layout.width); if (widths[i] !== w) setWidths((o) => ({ ...o, [i]: w })); }}>{c}</View>
        ))}
      </ScrollView>
      {ready && !fits ? <LinearGradient pointerEvents="none" colors={[`${fade || t.bg}00`, fade || t.bg]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={{ position: 'absolute', right: 0, top: 0, bottom: 0, width: 12 }} /> : null}
    </View>
  );
}

export function TileGrid({ children, style }) {
  const large = useLargeText();
  const items = React.Children.toArray(children);
  const per = large ? 1 : 2;
  const rows = [];
  for (let i = 0; i < items.length; i += per) rows.push(items.slice(i, i + per));
  return (
    <View style={[{ gap: space(3) }, style]}>
      {rows.map((r, i) => <View key={i} style={{ flexDirection: 'row', gap: space(3) }}>{r}</View>)}
    </View>
  );
}

// ─── FeatureSeal ──────────────────────────────────────────
// Selo de estado de recurso (Le Canard 3, 7.2), sempre no mesmo lugar do card, nos dois temas:
// Offline (funciona sem internet e sem IA) · Usa IA (IA ativa) · Precisa de chave (IA desligada).
export function FeatureSeal({ needsAi, style }) {
  const t = useTheme();
  const on = needsAi ? aiOn() : true;
  const s = !needsAi
    ? { label: 'Offline', icon: 'download', bg: t.surface2, fg: t.text2 }
    : on
    ? { label: 'Usa IA', icon: 'sparkles', bg: t.primarySoft, fg: t.link }
    : { label: 'Precisa de chave', icon: 'lock', bg: t.surface2, fg: t.accentText };
  return (
    <View accessibilityLabel={s.label} style={[{ flexDirection: 'row', alignItems: 'center', gap: 4, height: 24, paddingHorizontal: space(2), borderRadius: radius.full, backgroundColor: s.bg, alignSelf: 'flex-start' }, style]}>
      <Icon name={s.icon} size={12} color={s.fg} stroke={2.4} />
      <Text maxFontSizeMultiplier={1.4} style={[type.caption, { color: s.fg }]}>{s.label}</Text>
    </View>
  );
}

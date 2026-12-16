import { a11y } from '../services/a11y';
import React, { useRef, useEffect, useState } from 'react';
import { View, Text, Pressable, Animated, StyleSheet, ScrollView, Modal, ActivityIndicator, Easing, Platform, PanResponder } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import Svg, { Circle, Path } from 'react-native-svg';
import { LinearGradient } from 'expo-linear-gradient';
import { useTheme, fonts, radius, type, minTouch, readableOn, tnum, tricolore, elevation, motion, solidFor } from '../theme';
import Icon from './Icon';
import { fx } from '../services/feedback';
import { useKeyboardOverlap, scrollFocusedIntoView } from './keyboard';
import Duck from './Duck';

// ─── TEXT ─────────────────────────────────────────────────
export function T({ v = 'body', color, style, children, center, ...rest }) {
  const t = useTheme();
  const base = { ...(type[v] || type.body), color: v === 'small' ? t.text2 : v === 'caption' || v === 'label' ? t.text3 : t.text };
  const k = a11y.textScale;
  const scaled = k !== 1 ? { fontSize: base.fontSize * k, lineHeight: base.lineHeight * k } : null;
  // Títulos viram cabeçalhos para o leitor de tela: dá para pular de seção em seção.
  const heading = v === 'h1' || v === 'h2' || v === 'h3' ? { accessibilityRole: 'header' } : null;
  return (
    <Text {...heading} style={[base, scaled, color && { color }, center && { textAlign: 'center' }, style]} {...rest}>
      {children}
    </Text>
  );
}

// ─── PRESSABLE WITH SPRING ────────────────────────────────
const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

// Toque: afunda em 100ms com a curva padrão e volta numa mola firme, sem quicar (o quique de antes parecia brinquedo).
// `pressedStyle` muda a cor enquanto o dedo está em cima: retorno visível mesmo quando a escala é pequena.
export function Tap({ onPress, style, pressedStyle, children, disabled, haptic = true, scaleTo = 0.98, accessibilityRole = 'button', ...rest }) {
  const s = useRef(new Animated.Value(1)).current;
  const [down, setDown] = useState(false);
  const press = (on) => {
    if (pressedStyle) setDown(on);
    if (a11y.reduceMotion) return s.setValue(1);
    if (on) Animated.timing(s, { toValue: scaleTo, duration: motion.instant, easing: motion.standard, useNativeDriver: true }).start();
    else Animated.spring(s, { toValue: 1, useNativeDriver: true, ...motion.spring }).start();
  };
  return (
    <AnimatedPressable
      disabled={disabled}
      accessibilityRole={accessibilityRole}
      accessibilityState={{ disabled: !!disabled }}
      onPressIn={() => press(true)}
      onPressOut={() => press(false)}
      onPress={(e) => {
        if (haptic) fx.tap();
        onPress && onPress(e);
      }}
      style={[style, down && pressedStyle, { transform: [{ scale: s }] }]}
      {...rest}
    >
      {children}
    </AnimatedPressable>
  );
}

// ─── BUTTON ───────────────────────────────────────────────
// Retângulo macio (raio 14), 52 de altura (48 no mínimo do Android + folga). Um primário por tela.
// primary = bleu canard, com uma sombra curta da própria cor no tema claro (parece apertável sem virar degrau 3D);
// inverse = creme sobre os destaques; secondary = tonal; outline; ghost = só texto.
// Ao apertar, o fundo escurece para o tom `ledge` (retorno em cor, não só em escala).
export function Button({ title, onPress, variant = 'primary', icon, disabled, loading, style, small, color, testID }) {
  const t = useTheme();
  const variants = {
    ...t.btn,
    secondary: { bg: t.primarySoft, ledge: t.surface3, fg: t.mode === 'dark' ? t.link : t.primaryDark },
    outline: { bg: 'transparent', ledge: t.pressed, fg: t.text, border: t.borderStrong },
    ghost: { bg: 'transparent', ledge: t.pressed, fg: t.link },
  };
  const base = variants[variant] || variants.primary;
  // Cor personalizada: escolhe texto branco ou escuro conforme o contraste
  const v = color ? { ...base, fg: readableOn(color, base.fg), ledge: color } : base;
  const bg = color || v.bg;
  const h = small ? 44 : 48;
  const off = disabled ? { bg: t.surface2, fg: t.text3 } : null;
  const solid = !off && !v.border && bg !== 'transparent' && variant !== 'inverse' && variant !== 'secondary';
  const lift = null; // minimalista: botão chapado, sem sombra colorida embaixo
  return (
    <Tap
      testID={testID}
      accessibilityLabel={title}
      accessibilityState={{ disabled: !!(disabled || loading), busy: !!loading }}
      disabled={disabled || loading}
      onPress={onPress}
      scaleTo={0.98}
      pressedStyle={off ? null : { backgroundColor: v.ledge || bg }}
      style={[
        {
          height: h,
          borderRadius: small ? radius.md : radius.btn,
          backgroundColor: off ? off.bg : bg,
          borderWidth: v.border && !off ? 1.5 : 0,
          borderColor: v.border,
          alignItems: 'center',
          justifyContent: 'center',
          flexDirection: 'row',
          gap: 8,
          paddingHorizontal: small ? 16 : 20,
        },
        lift,
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={off ? off.fg : v.fg} />
      ) : (
        <>
          {icon ? <Icon name={icon} size={small ? 18 : 20} color={off ? off.fg : v.fg} stroke={2.4} /> : null}
          <Text numberOfLines={1} style={{ fontFamily: fonts.bodyBold, fontSize: 15, letterSpacing: 0.1, color: off ? off.fg : v.fg }}>{title}</Text>
        </>
      )}
    </Tap>
  );
}

// ─── ICON TILE ────────────────────────────────────────────
// Ícone pequeno não se amplia (Skill 2.0): ele mora num azulejo tonal. Raio = 30% do lado, ícone = metade.
// tone: 'brand' (canard), 'success', 'xp', 'streak', 'error', 'neutral', ou { fg, bg } vindo de toneOf().
export function IconTile({ icon, size = 40, tone = 'brand', done, style }) {
  const t = useTheme();
  const tones = {
    brand: { fg: t.icon, bg: t.primarySoft },
    success: { fg: t.success, bg: t.successSoft },
    xp: { fg: t.xp, bg: t.goldSoft },
    streak: { fg: t.streak, bg: t.warnSoft },
    error: { fg: t.error, bg: t.errorSoft },
    neutral: { fg: t.text2, bg: t.surface2 },
    hero: { fg: t.heroText, bg: 'rgba(255,255,255,0.14)' },
  };
  const c = done ? tones.success : typeof tone === 'object' ? tone : tones[tone] || tones.brand;
  // Identidade Paris: os papéis fixos viram o canhoto de bilhete (quadrado cheio, cantos de 6, ícone branco).
  // Cores escuras fixas nos dois temas para o branco ler bem. Tons sob medida (objeto) e o 'hero' seguem tingidos.
  const SOLID = { brand: '#0B4A50', success: '#2F7A45', xp: '#94620F', streak: '#B5442F', error: '#B3261E', neutral: '#5B6470' };
  const solid = solidFor(t, done ? SOLID.success : typeof tone === 'string' ? SOLID[tone] : null);
  return (
    <View style={[{ width: size, height: size, borderRadius: solid ? 6 : Math.round(size * 0.3), backgroundColor: solid ? solid : c.bg, alignItems: 'center', justifyContent: 'center' }, style]}>
      <Icon name={done ? 'check' : icon} size={Math.round(size * 0.5)} color={solid ? '#FFFFFF' : c.fg} stroke={done ? 2.8 : 2.2} />
    </View>
  );
}

// ─── WAVES ────────────────────────────────────────────────
// Assinatura da repaginada: ondas finas de lago no canto dos destaques em canard (o pato está na água).
// Puramente decorativa: o leitor de tela pula.
export function Waves({ color, opacity = 1, style }) {
  const t = useTheme();
  const c = color || t.heroLine;
  const lines = [0, 1, 2, 3, 4, 5, 6];
  return (
    <View pointerEvents="none" accessible={false} importantForAccessibility="no-hide-descendants" accessibilityElementsHidden style={[StyleSheet.absoluteFill, { opacity }, style]}>
      <Svg width="100%" height="100%" viewBox="0 0 360 220" preserveAspectRatio="xMaxYMax slice">
        {lines.map((i) => {
          const y = 96 + i * 18;
          const a = 7 + i;
          return <Path key={i} d={`M120 ${y} C150 ${y - a}, 170 ${y - a}, 200 ${y} S250 ${y + a}, 280 ${y} S330 ${y - a}, 380 ${y}`} stroke={c} strokeWidth={2.4} fill="none" strokeLinecap="round" />;
        })}
      </Svg>
    </View>
  );
}

// Destaque em canard com as ondas: o cartão mais importante de cada aba.
// Luz de cima à esquerda (gradiente branco bem fraco) e uma sombra da própria cor: o cartão ganha volume sem brilho.
export function Hero({ children, style, waves = true, padding = 24 }) {
  const t = useTheme();
  const flat = StyleSheet.flatten(style) || {};
  const tinted = !flat.backgroundColor || flat.backgroundColor === t.hero;
  return (
    <View style={[{ borderRadius: radius.xl, backgroundColor: t.hero, padding, overflow: 'hidden' }, tinted && t.mode === 'light' ? { boxShadow: `0px 2px 4px rgba(${t.shadowRgb},0.08), 0px 18px 36px -18px ${t.hero}` } : null, !tinted ? elevation(t, 1) : null, style]}>
      {tinted ? (
        <LinearGradient pointerEvents="none" colors={['rgba(255,255,255,0.10)', 'rgba(255,255,255,0)']} start={{ x: 0, y: 0 }} end={{ x: 0.9, y: 0.9 }} style={StyleSheet.absoluteFill} />
      ) : null}
      {waves ? <Waves /> : null}
      {children}
    </View>
  );
}

// Título de aba: o nome em português grande e, ao lado, o mesmo nome em francês em itálico (a voz do app).
// Igual em todas as abas: a pessoa reconhece onde está sem depender do cartão de destaque (consistência, Jakob).
export function TabTitle({ title, fr, right, style }) {
  const t = useTheme();
  return (
    <View style={[{ flexDirection: 'row', alignItems: 'flex-end', gap: 12 }, style]}>
      <View style={{ flex: 1, minWidth: 0 }}>
        {fr ? <Text numberOfLines={1} style={{ fontFamily: fonts.displayItalic, fontSize: 13, lineHeight: 18, color: t.text3 }}>{fr}</Text> : null}
        <Text accessibilityRole="header" numberOfLines={1} style={{ fontFamily: fonts.display, fontSize: 28, lineHeight: 34, letterSpacing: -0.5, color: t.text }}>{title}</Text>
      </View>
      {right}
    </View>
  );
}

// Rótulo pequeno acima de um título (unidade, seção do destaque).
export function Eyebrow({ children, color, style }) {
  const t = useTheme();
  return <Text style={[type.eyebrow, { color: color || t.text3 }, tnum, style]}>{children}</Text>;
}

// ─── CARD ─────────────────────────────────────────────────
// Cartão de papel: superfície, raio 20, contorno fino e sombra curta (elevation 1). `flat` tira a elevação
// (cartão dentro de cartão); `tone` vira um cartão tonal, sem sombra. Tocável = afunda e escurece um pouco.
export function Card({ children, style, onPress, padded = true, tone, flat, accessibilityLabel }) {
  const t = useTheme();
  const st = [
    {
      backgroundColor: tone || t.surface,
      borderRadius: radius.lg,
      padding: padded ? 20 : 0,
    },
    !tone && !flat ? elevation(t, 1) : null,
    style,
  ];
  if (onPress) return <Tap onPress={onPress} scaleTo={0.985} pressedStyle={{ backgroundColor: tone || t.surface2 }} accessibilityLabel={accessibilityLabel} style={st}>{children}</Tap>;
  return <View style={st}>{children}</View>;
}

// Estilo de superfície para cartões montados à mão (grades, faixas): o mesmo papel do <Card>.
export function surface(t, level = 1) {
  return { backgroundColor: t.surface, borderRadius: radius.lg, ...(elevation(t, level) || {}) };
}

// ─── CHIP ─────────────────────────────────────────────────
// Metadado em texto, sem pílula colorida. Só a cor de erro passa adiante (é estado, não enfeite).
// Com `big` e `bg` é um filtro tocável: contorno fino; selecionado = borda de tinta e fundo levemente mais escuro.
export function Chip({ label, color, icon, style, big, bg, a11yLabel }) {
  const t = useTheme();
  if (big && bg !== undefined) {
    const on = !!bg && ![t.surface, t.surface2, t.surface3, t.bg, 'transparent'].includes(bg);
    return (
      <View
        accessibilityState={{ selected: on }}
        style={[{ flexDirection: 'row', alignItems: 'center', gap: 6, minHeight: 36, paddingHorizontal: 14, borderRadius: 999, borderWidth: on ? 1.5 : 1, borderColor: on ? t.ink : t.borderStrong, backgroundColor: on ? t.skySoft : 'transparent' }, style]}
      >
        {on ? <Icon name="check" size={14} color={t.link} stroke={2.6} /> : icon ? <Icon name={icon} size={16} color={t.text2} stroke={2} /> : null}
        <Text style={[{ fontFamily: fonts.bodyBold, fontSize: 14, color: on ? t.link : t.text2 }, tnum]}>{label}</Text>
      </View>
    );
  }
  const c = color && (color === t.error || color === t.btn.error.bg) ? t.error : t.text2;
  return (
    <View accessible={!!a11yLabel} accessibilityLabel={a11yLabel} style={[{ flexDirection: 'row', alignItems: 'center', gap: 4 }, style]}>
      {icon ? <Icon name={icon} size={big ? 16 : 14} color={c} stroke={2} /> : null}
      <Text style={[{ fontFamily: fonts.bodyBold, fontSize: big ? 15 : 13, color: c }, tnum]}>{label}</Text>
    </View>
  );
}

// ─── PROGRESS BAR ─────────────────────────────────────────
// A barra desliza (transform, na thread nativa) em vez de animar a largura: 60 quadros mesmo numa lista longa.
// Um brilho fino no topo da barra cheia dá acabamento sem chamar atenção.
export function ProgressBar({ value = 0, color, height = 6, track, style }) {
  const t = useTheme();
  const v = Math.max(0, Math.min(1, value));
  const w = useRef(new Animated.Value(v)).current;
  const [W, setW] = useState(0);
  useEffect(() => {
    if (a11y.reduceMotion) w.setValue(v);
    else Animated.timing(w, { toValue: v, duration: motion.slow, easing: motion.standard, useNativeDriver: true }).start();
  }, [v]);
  return (
    <View onLayout={(e) => setW(e.nativeEvent.layout.width)} accessibilityRole="progressbar" accessibilityValue={{ min: 0, max: 100, now: Math.round(v * 100) }} style={[{ height, borderRadius: height, backgroundColor: track || t.surface3, overflow: 'hidden' }, style]}>
      <Animated.View
        style={{
          height,
          width: '100%',
          borderRadius: height,
          backgroundColor: color || t.ink,
          opacity: W ? 1 : 0,
          transform: [{ translateX: w.interpolate({ inputRange: [0, 1], outputRange: [-W, 0] }) }],
        }}
      >
        {height >= 8 ? <View style={{ position: 'absolute', left: height / 2, right: height / 2, top: Math.round(height * 0.22), height: Math.max(2, Math.round(height * 0.22)), borderRadius: 2, backgroundColor: 'rgba(255,255,255,0.28)' }} /> : null}
      </Animated.View>
    </View>
  );
}

// ─── RING ─────────────────────────────────────────────────
const AnimatedCircle = Animated.createAnimatedComponent(Circle);
// O arco enche a partir do topo quando o valor muda (motion.slow), em vez de pular.
export function Ring({ value = 0, size = 64, stroke = 6, color, track, children }) {
  const t = useTheme();
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const v = Math.max(0, Math.min(1, value));
  const a = useRef(new Animated.Value(a11y.reduceMotion ? v : 0)).current;
  useEffect(() => {
    if (a11y.reduceMotion) a.setValue(v);
    else Animated.timing(a, { toValue: v, duration: motion.slow + 200, easing: motion.standard, useNativeDriver: false }).start();
  }, [v]);
  return (
    <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
      <Svg width={size} height={size} style={{ position: 'absolute', transform: [{ rotate: '-90deg' }] }}>
        <Circle cx={size / 2} cy={size / 2} r={r} stroke={track || t.surface3} strokeWidth={stroke} fill="none" />
        <AnimatedCircle
          cx={size / 2}
          cy={size / 2}
          r={r}
          stroke={color || t.ink}
          strokeWidth={stroke}
          fill="none"
          strokeDasharray={`${c} ${c}`}
          strokeDashoffset={a.interpolate({ inputRange: [0, 1], outputRange: [c, 0] })}
          strokeLinecap="round"
          opacity={v > 0 ? 1 : 0}
        />
      </Svg>
      {children}
    </View>
  );
}

// ─── SCREEN + HEADER ──────────────────────────────────────
export function Screen({ children, scroll = true, title, back = true, right, padded = true, bg, contentStyle, onBack, headerless }) {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const wrap = useRef(null);
  const sv = useRef(null);
  const offset = useRef(0);
  const overlap = useKeyboardOverlap(wrap, (kbTop) => scrollFocusedIntoView(sv, offset, kbTop));
  const body = scroll ? (
    <ScrollView
      ref={sv}
      onScroll={(e) => { offset.current = e.nativeEvent.contentOffset.y; }}
      scrollEventThrottle={32}
      contentContainerStyle={[{ padding: padded ? 20 : 0, paddingBottom: 40 + insets.bottom + overlap }, contentStyle]}
      showsVerticalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
    >
      {children}
    </ScrollView>
  ) : (
    <View style={[{ flex: 1, padding: padded ? 20 : 0, paddingBottom: (padded ? 20 : 0) + insets.bottom + overlap }, contentStyle]}>{children}</View>
  );
  return (
    <View ref={wrap} style={{ flex: 1, backgroundColor: bg || t.bg, paddingTop: insets.top }}>
      {!headerless && (title || back) ? <Header title={title} back={back} right={right} onBack={onBack} /> : null}
      {body}
    </View>
  );
}

export function Header({ title, back = true, right, onBack }) {
  const t = useTheme();
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 10, gap: 12, minHeight: 56 }}>
      {back ? (
        <Tap
          onPress={() => (onBack ? onBack() : router.canGoBack() ? router.back() : router.replace('/'))}
          style={{ width: minTouch, height: minTouch, marginLeft: -10, borderRadius: radius.pill, alignItems: 'center', justifyContent: 'center' }}
          accessibilityLabel="Voltar"
        >
          <Icon name="back" size={22} color={t.text} stroke={2.6} />
        </Tap>
      ) : null}
      <T v="h3" style={{ flex: 1 }} numberOfLines={1}>{title}</T>
      {right}
    </View>
  );
}

// ─── SECTION TITLE ────────────────────────────────────────
export function Section({ title, action, onAction, style }) {
  const t = useTheme();
  return (
    <View style={[{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 32, marginBottom: 12, gap: 12 }, style]}>
      <T v="h3" style={{ flex: 1 }}>{title}</T>
      {action ? (
        <Pressable onPress={onAction} hitSlop={10} accessibilityRole="button" style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', gap: 2, minHeight: 32, opacity: pressed ? 0.6 : 1 })}>
          <Text style={{ fontFamily: fonts.bodyBold, color: t.link, fontSize: 14 }}>{action}</Text>
          <Icon name="chevron" size={14} color={t.link} stroke={2.6} />
        </Pressable>
      ) : null}
    </View>
  );
}

// ─── LIST ROW ─────────────────────────────────────────────
export function Row({ icon, iconBg, iconColor, title, subtitle, right, onPress, last, emoji }) {
  const t = useTheme();
  const inner = (
    // Linha de lista: ícone no azulejo de 36, texto em dois níveis, separador que começa depois do ícone (padrão iOS).
    <View style={{ flexDirection: 'row', alignItems: 'center', minHeight: 60, paddingVertical: 12, paddingHorizontal: 16, gap: 14 }}>
      {icon || emoji ? (
        emoji ? <View style={{ width: 36, alignItems: 'center' }}><Text style={{ fontSize: 20 }}>{emoji}</Text></View> : <IconTile icon={icon} size={36} tone={iconColor ? { fg: iconColor, bg: iconBg || t.surface2 } : 'brand'} />
      ) : null}
      <View style={{ flex: 1, gap: 1 }}>
        <T v="bodyBold">{title}</T>
        {subtitle ? <T v="small">{subtitle}</T> : null}
      </View>
      {right !== undefined ? right : onPress ? <Icon name="chevron" size={18} color={t.text3} stroke={2.4} /> : null}
      {!last ? <View pointerEvents="none" style={{ position: 'absolute', bottom: 0, right: 0, left: icon || emoji ? 66 : 16, height: StyleSheet.hairlineWidth * 2, backgroundColor: t.border }} /> : null}
    </View>
  );
  // Retorno ao toque em todas as plataformas (o ripple só existe no Android).
  if (onPress) return <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={subtitle ? `${title}, ${subtitle}` : title} android_ripple={{ color: t.surface2 }} style={({ pressed }) => (pressed && Platform.OS !== 'android' ? { backgroundColor: t.surface2 } : null)}>{inner}</Pressable>;
  return inner;
}

// ─── BOTTOM SHEET ─────────────────────────────────────────
// O fundo escurece no lugar (fade) e só a folha sobe, com a curva de entrada. Antes o véu escuro subia junto com a folha.
// Gaveta (bottom sheet), regras de Apple HIG, Material 3 e NN/g:
// - sobe de baixo e volta para baixo (o caminho de saída é o mesmo da entrada: o gesto se explica sozinho);
// - quatro saídas, todas óbvias: X, toque fora, voltar do Android, arrastar para baixo (pela alça OU pelo
//   conteúdo quando ele está no topo, como no iOS);
// - cabeçalho fixo: alça, título à esquerda (diz do que se trata) e X à direita; o conteúdo rola por baixo;
// - altura do conteúdo (até 88% da tela), nunca uma gaveta em cima da outra.
// Quem chama só troca `visible`; a gaveta guarda o último conteúdo para animar a saída sem piscar vazio.
export function Sheet({ visible, onClose, title, children }) {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const ref = useRef(null);
  const overlap = useKeyboardOverlap(ref);
  const [mounted, setMounted] = useState(visible);
  const lastChildren = useRef(children);
  const lastTitle = useRef(title);
  if (visible) { lastChildren.current = children; lastTitle.current = title; }
  const slide = useRef(new Animated.Value(visible ? 0 : 1)).current; // 0 = aberta, 1 = fora da tela
  const drag = useRef(new Animated.Value(0)).current;
  const scrollY = useRef(0);
  const closeRef = useRef(onClose);
  closeRef.current = onClose;
  const OFF = 700;

  useEffect(() => {
    if (visible) {
      setMounted(true);
      drag.setValue(0);
      if (a11y.reduceMotion) return slide.setValue(0);
      slide.setValue(1);
      Animated.timing(slide, { toValue: 0, duration: motion.slow, easing: motion.enter, useNativeDriver: true }).start();
    } else if (mounted) {
      if (a11y.reduceMotion) return setMounted(false);
      Animated.timing(slide, { toValue: 1, duration: motion.base, easing: motion.exit, useNativeDriver: true }).start(() => setMounted(false));
    }
  }, [visible]);

  const release = (g) => {
    if (g.dy > 120 || g.vy > 0.8) closeRef.current?.();
    else Animated.spring(drag, { toValue: 0, useNativeDriver: true, friction: 8 }).start();
  };
  const handlePan = useRef(PanResponder.create({
    onStartShouldSetPanResponder: () => true,
    onMoveShouldSetPanResponder: (_, g) => g.dy > 4 && Math.abs(g.dy) > Math.abs(g.dx),
    onPanResponderMove: (_, g) => drag.setValue(Math.max(0, g.dy)),
    onPanResponderRelease: (_, g) => release(g),
    onPanResponderTerminate: () => Animated.spring(drag, { toValue: 0, useNativeDriver: true, friction: 8 }).start(),
  })).current;
  // Arrastar pelo conteúdo: só quando a lista está no topo e o dedo desce (senão é rolagem normal).
  const bodyPan = useRef(PanResponder.create({
    onMoveShouldSetPanResponderCapture: (_, g) => scrollY.current <= 0 && g.dy > 10 && Math.abs(g.dy) > Math.abs(g.dx) * 1.5,
    onPanResponderMove: (_, g) => drag.setValue(Math.max(0, g.dy)),
    onPanResponderRelease: (_, g) => release(g),
    onPanResponderTerminate: () => Animated.spring(drag, { toValue: 0, useNativeDriver: true, friction: 8 }).start(),
  })).current;

  if (!mounted) return null;
  const head = lastTitle.current;
  return (
    <Modal visible transparent animationType="none" onRequestClose={onClose} statusBarTranslucent>
      <View ref={ref} style={{ flex: 1, paddingBottom: overlap }}>
        <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, { backgroundColor: t.overlay, opacity: slide.interpolate({ inputRange: [0, 1], outputRange: [1, 0] }) }]} />
        <Pressable style={{ flex: 1 }} onPress={onClose} accessibilityRole="button" accessibilityLabel="Fechar" />
        <Animated.View accessibilityViewIsModal style={[{ backgroundColor: t.raised, borderWidth: t.mode === 'dark' ? 1 : 0, borderBottomWidth: 0, borderColor: t.raisedBorder, borderTopLeftRadius: radius.xl, borderTopRightRadius: radius.xl, maxHeight: '88%', transform: [{ translateY: Animated.add(slide.interpolate({ inputRange: [0, 1], outputRange: [0, OFF] }), drag) }] }, elevation(t, 2), Platform.OS === 'web' ? { width: '100%', maxWidth: 620, alignSelf: 'center' } : null]}>
          {/* Cabeçalho: alça + título + X. A faixa inteira arrasta. */}
          <View {...handlePan.panHandlers} style={{ paddingTop: 8, paddingBottom: head ? 4 : 0 }}>
            <View style={{ width: 36, height: 5, borderRadius: 3, backgroundColor: t.borderStrong, alignSelf: 'center' }} />
            <View style={{ flexDirection: 'row', alignItems: 'center', minHeight: 48, paddingLeft: 24, paddingRight: 8 }}>
              <Text accessibilityRole="header" numberOfLines={1} style={{ flex: 1, fontFamily: fonts.bodyBold, fontSize: 18, color: t.text }}>{head || ''}</Text>
              <Pressable onPress={onClose} hitSlop={6} accessibilityRole="button" accessibilityLabel="Fechar" style={({ pressed }) => ({ width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center', backgroundColor: pressed ? t.surface3 : t.surface2 })}>
                <Icon name="close" size={18} color={t.text2} stroke={2.4} />
              </Pressable>
            </View>
          </View>
          <View {...bodyPan.panHandlers} style={{ flexShrink: 1 }}>
            <ScrollView onScroll={(e) => { scrollY.current = e.nativeEvent.contentOffset.y; }} scrollEventThrottle={16} contentContainerStyle={{ paddingHorizontal: 24, paddingTop: 4, paddingBottom: 24 + (overlap ? 0 : insets.bottom) }} keyboardShouldPersistTaps="handled" bounces={false}>
              {lastChildren.current}
            </ScrollView>
          </View>
        </Animated.View>
      </View>
    </Modal>
  );
}

// ─── SPEECH BUBBLE ────────────────────────────────────────
// Faixa tricolor: a assinatura do app, pequena, no topo dos cartões de destaque.
export function Tricolore({ width = 36, style }) {
  const seg = Math.round(width / 3);
  return (
    <View accessible={false} style={[{ flexDirection: 'row', borderRadius: 2, overflow: 'hidden', alignSelf: 'flex-start' }, style]}>
      {tricolore.map((c) => <View key={c} style={{ width: seg, height: 4, backgroundColor: c }} />)}
    </View>
  );
}

export function Bubble({ children, style, tail = 'left', tone }) {
  const t = useTheme();
  return (
    <View style={[{ backgroundColor: tone || t.surface, borderRadius: radius.lg, borderWidth: 1, borderColor: t.border, paddingVertical: 12, paddingHorizontal: 16 }, tail === 'left' && { borderBottomLeftRadius: 4 }, tail === 'top' && { borderTopLeftRadius: 4 }, style]}>
      {children}
    </View>
  );
}

// ─── STAT ─────────────────────────────────────────────────
// Número grande e legenda, sem caixa: a tipografia faz a hierarquia.
export function Stat({ icon, value, label, style }) {
  const t = useTheme();
  return (
    <View style={[{ flex: 1, gap: 2, paddingVertical: 4 }, style]}>
      <T v="num" style={{ fontSize: 28, lineHeight: 34 }}>{value}</T>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
        {icon ? <Icon name={icon} size={13} color={t.text3} stroke={2} /> : null}
        <T v="caption">{label}</T>
      </View>
    </View>
  );
}

export function Divider({ style }) {
  const t = useTheme();
  return <View style={[{ height: 1, backgroundColor: t.border, marginVertical: 12 }, style]} />;
}

const EMPTY_ICON = { '📖': 'book', '📕': 'book', '📚': 'book', '🎉': 'check', '🃏': 'cards', '🗺️': 'map', '🎧': 'headphones', '🤝': 'users' };

// Estado vazio com o pato no humor certo (antes: ícone cinza num quadrado, o vazio genérico de template).
// O emoji que as telas passam vira só a chave do humor; nunca é desenhado.
const EMPTY_MOOD = { '🎉': 'proud', '📚': 'think', '📖': 'think', '🎧': 'listen', '🗣️': 'speak', '🗺️': 'sad', '📕': 'sad', '🤝': 'wave', '🦆': 'happy' };
export function Empty({ emoji, mood, title, text, action, onAction }) {
  return (
    <View style={{ alignItems: 'center', paddingVertical: 32, paddingHorizontal: 8, gap: 6 }}>
      <Duck size={96} mood={mood || EMPTY_MOOD[emoji] || 'think'} noBadge />
      <T v="h3" center style={{ marginTop: 6 }}>{title}</T>
      {text ? <T v="small" center style={{ maxWidth: 290 }}>{text}</T> : null}
      {action ? <Button title={action} onPress={onAction} small style={{ marginTop: 12, minWidth: 200 }} /> : null}
    </View>
  );
}

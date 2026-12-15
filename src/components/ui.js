import { a11y } from '../services/a11y';
import React, { useRef, useEffect } from 'react';
import { View, Text, Pressable, Animated, StyleSheet, ScrollView, Modal, ActivityIndicator, Easing, Platform } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import Svg, { Circle, Path } from 'react-native-svg';
import { useTheme, fonts, radius, type, minTouch, readableOn, tnum, tricolore } from '../theme';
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

export function Tap({ onPress, style, children, disabled, haptic = true, scaleTo = 0.97, accessibilityRole = 'button', ...rest }) {
  const s = useRef(new Animated.Value(1)).current;
  const to = (v) => (a11y.reduceMotion ? s.setValue(v) : Animated.spring(s, { toValue: v, useNativeDriver: true, speed: 40, bounciness: 6 }).start());
  return (
    <AnimatedPressable
      disabled={disabled}
      accessibilityRole={accessibilityRole}
      accessibilityState={{ disabled: !!disabled }}
      onPressIn={() => to(scaleTo)}
      onPressOut={() => to(1)}
      onPress={(e) => {
        if (haptic) fx.tap();
        onPress && onPress(e);
      }}
      style={[style, { transform: [{ scale: s }] }]}
      {...rest}
    >
      {children}
    </AnimatedPressable>
  );
}

// ─── BUTTON ───────────────────────────────────────────────
// Retângulo macio (raio 16), sem pílula e sem degrau 3D. Um primário por tela.
// primary = bleu canard; inverse = creme sobre os destaques em canard; secondary = tonal (fundo canard suave);
// accent = laranja do bico, só para "você está aqui"; ghost = só texto.
export function Button({ title, onPress, variant = 'primary', icon, disabled, loading, style, small, color, testID }) {
  const t = useTheme();
  const variants = {
    ...t.btn,
    secondary: { bg: t.primarySoft, fg: t.mode === 'dark' ? t.link : t.primaryDark },
    outline: { bg: 'transparent', fg: t.text, border: t.borderStrong },
    ghost: { bg: 'transparent', fg: t.link },
  };
  const base = variants[variant] || variants.primary;
  // Cor personalizada: escolhe texto branco ou escuro conforme o contraste
  const v = color ? { ...base, fg: readableOn(color, base.fg) } : base;
  const bg = color || v.bg;
  const h = small ? 44 : 56;
  const off = disabled ? { bg: t.surface2, fg: t.text3 } : null;
  return (
    <Tap
      testID={testID}
      accessibilityLabel={title}
      accessibilityState={{ disabled: !!(disabled || loading), busy: !!loading }}
      disabled={disabled || loading}
      onPress={onPress}
      scaleTo={0.97}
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
          gap: 10,
          paddingHorizontal: 20,
        },
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={off ? off.fg : v.fg} />
      ) : (
        <>
          {icon ? <Icon name={icon} size={small ? 18 : 20} color={off ? off.fg : v.fg} stroke={2.3} /> : null}
          <Text style={{ fontFamily: fonts.bodyHeavy, fontSize: small ? 15 : 17, letterSpacing: 0.2, color: off ? off.fg : v.fg }}>{title}</Text>
        </>
      )}
    </Tap>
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
export function Hero({ children, style, waves = true, padding = 20 }) {
  const t = useTheme();
  return (
    <View style={[{ borderRadius: radius.xl, backgroundColor: t.hero, padding, overflow: 'hidden' }, style]}>
      {waves ? <Waves /> : null}
      {children}
    </View>
  );
}

// Rótulo pequeno acima de um título (unidade, seção do destaque).
export function Eyebrow({ children, color, style }) {
  const t = useTheme();
  return <Text style={[type.eyebrow, { color: color || t.text3, letterSpacing: 0.4, fontSize: 13, lineHeight: 18 }, tnum, style]}>{children}</Text>;
}

// ─── CARD ─────────────────────────────────────────────────
export function Card({ children, style, onPress, padded = true, tone }) {
  const t = useTheme();
  const st = [
    {
      // O único nível de container (DESIGN.md): superfície, sem borda, sem sombra.
      backgroundColor: tone || t.surface,
      borderRadius: radius.lg,
      padding: padded ? 20 : 0,
    },
    style,
  ];
  if (onPress) return <Tap onPress={onPress} style={st}>{children}</Tap>;
  return <View style={st}>{children}</View>;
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
export function ProgressBar({ value = 0, color, height = 6, track, style }) {
  const t = useTheme();
  const w = useRef(new Animated.Value(value)).current;
  const v = Math.max(0, Math.min(1, value));
  useEffect(() => {
    if (a11y.reduceMotion) w.setValue(v);
    else Animated.timing(w, { toValue: v, duration: 300, easing: Easing.bezier(0.2, 0, 0, 1), useNativeDriver: false }).start();
  }, [value]);
  return (
    <View accessibilityRole="progressbar" accessibilityValue={{ min: 0, max: 100, now: Math.round(v * 100) }} style={[{ height, borderRadius: height, backgroundColor: track || t.surface3, overflow: 'hidden' }, style]}>
      <Animated.View
        style={{
          height,
          borderRadius: height,
          backgroundColor: color || t.ink,
          width: w.interpolate({ inputRange: [0, 1], outputRange: ['0%', '100%'] }),
        }}
      />
    </View>
  );
}

// ─── RING ─────────────────────────────────────────────────
export function Ring({ value = 0, size = 64, stroke = 6, color, track, children }) {
  const t = useTheme();
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  return (
    <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
      <Svg width={size} height={size} style={{ position: 'absolute', transform: [{ rotate: '-90deg' }] }}>
        <Circle cx={size / 2} cy={size / 2} r={r} stroke={track || t.surface3} strokeWidth={stroke} fill="none" />
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          stroke={color || t.ink}
          strokeWidth={stroke}
          fill="none"
          strokeDasharray={`${c} ${c}`}
          strokeDashoffset={c * (1 - Math.max(0, Math.min(1, value)))}
          strokeLinecap="round"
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
    <View style={[{ flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between', marginTop: 36, marginBottom: 12, gap: 12 }, style]}>
      <T v="h3" style={{ flex: 1 }}>{title}</T>
      {action ? (
        <Pressable onPress={onAction} hitSlop={14} accessibilityRole="button">
          <Text style={{ fontFamily: fonts.bodyBold, color: t.link, fontSize: 14 }}>{action}</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

// ─── LIST ROW ─────────────────────────────────────────────
export function Row({ icon, iconBg, iconColor, title, subtitle, right, onPress, last, emoji }) {
  const t = useTheme();
  const inner = (
    <View style={{ flexDirection: 'row', alignItems: 'center', paddingVertical: 14, paddingHorizontal: 16, gap: 16, borderBottomWidth: last ? 0 : 1, borderBottomColor: t.border }}>
      {icon || emoji ? (
        <View style={{ width: 24, alignItems: 'center' }}>
          {emoji ? <Text style={{ fontSize: 20 }}>{emoji}</Text> : <Icon name={icon} size={22} color={iconColor || t.icon} stroke={2} />}
        </View>
      ) : null}
      <View style={{ flex: 1 }}>
        <T v="bodyBold">{title}</T>
        {subtitle ? <T v="small">{subtitle}</T> : null}
      </View>
      {right !== undefined ? right : onPress ? <Icon name="chevron" size={20} color={t.text3} /> : null}
    </View>
  );
  // Retorno ao toque em todas as plataformas (o ripple só existe no Android).
  if (onPress) return <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={subtitle ? `${title}, ${subtitle}` : title} android_ripple={{ color: t.surface2 }} style={({ pressed }) => (pressed && Platform.OS !== 'android' ? { backgroundColor: t.surface2 } : null)}>{inner}</Pressable>;
  return inner;
}

// ─── BOTTOM SHEET ─────────────────────────────────────────
export function Sheet({ visible, onClose, children }) {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const ref = useRef(null);
  const overlap = useKeyboardOverlap(ref);
  return (
    <Modal visible={visible} transparent animationType={a11y.reduceMotion ? 'fade' : 'slide'} onRequestClose={onClose} statusBarTranslucent>
      <View ref={ref} style={{ flex: 1, paddingBottom: overlap, backgroundColor: t.overlay }}>
        <Pressable style={{ flex: 1 }} onPress={onClose} accessibilityRole="button" accessibilityLabel="Fechar" />
        <View accessibilityViewIsModal style={[{ backgroundColor: t.surface, borderTopLeftRadius: radius.xl, borderTopRightRadius: radius.xl, paddingTop: 12, maxHeight: '88%' }, Platform.OS === 'web' ? { width: '100%', maxWidth: 620, alignSelf: 'center' } : null]}>
          <View style={{ width: 36, height: 4, borderRadius: 2, backgroundColor: t.borderStrong, alignSelf: 'center', marginBottom: 6 }} />
          <ScrollView contentContainerStyle={{ padding: 20, paddingTop: 10, paddingBottom: 24 + (overlap ? 0 : insets.bottom) }} keyboardShouldPersistTaps="handled" bounces={false}>
            {children}
          </ScrollView>
        </View>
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

export function Empty({ emoji, icon, title, text, action, onAction }) {
  const t = useTheme();
  const ic = icon || EMPTY_ICON[emoji];
  return (
    <View style={{ alignItems: 'center', paddingVertical: 40, gap: 8 }}>
      {ic ? (
        <Icon name={ic} size={36} color={t.text3} stroke={1.8} style={{ marginBottom: 8 }} />
      ) : emoji && emoji !== '🦆' ? (
        <Text style={{ fontSize: 40 }}>{emoji}</Text>
      ) : (
        <Duck size={96} mood="think" noBadge />
      )}
      <T v="h3" center>{title}</T>
      {text ? <T v="small" center style={{ maxWidth: 280 }}>{text}</T> : null}
      {action ? <Button title={action} onPress={onAction} small style={{ marginTop: 12, minWidth: 200 }} /> : null}
    </View>
  );
}

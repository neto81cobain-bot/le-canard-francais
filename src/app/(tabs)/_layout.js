import React, { useEffect, useRef } from 'react';
import { View, Text, Pressable, Animated } from 'react-native';
import { Tabs, router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme, fonts, minTouch, motion, fs } from '../../theme';
import { a11y } from '../../services/a11y';
import Icon from '../../components/Icon';
import { fx } from '../../services/feedback';
import { useDesktop } from '../../components/desktop';

// Abas (roadmap Etapa 3): Hoje · Praticar · Falar · Ler · Perfil. O Clube virou seção do Perfil
// (a rota /liga continua existindo, só não ocupa a barra: aba morta ensina a ignorar a barra inteira).
const TABS = {
  index: { label: 'Hoje', icon: 'home' },
  praticar: { label: 'Praticar', icon: 'dumbbell' },
  falar: { label: 'Falar', icon: 'mic' },
  ler: { label: 'Ler', icon: 'book' },
  perfil: { label: 'Perfil', icon: 'user' },
};

// Aba: a pílula atrás do ícone cresce do centro (escala + opacidade, motion.base) quando a aba fica ativa,
// e o ícone troca do traço para o cheio. Forma + peso + cor marcam a aba, não só a cor.
function TabItem({ cfg, focused, onPress }) {
  const t = useTheme();
  const a = useRef(new Animated.Value(focused ? 1 : 0)).current;
  useEffect(() => {
    if (a11y.reduceMotion) return a.setValue(focused ? 1 : 0);
    Animated.timing(a, { toValue: focused ? 1 : 0, duration: motion.base, easing: motion.standard, useNativeDriver: true }).start();
  }, [focused]);
  const color = focused ? t.tabActive : t.text3;
  return (
    <Pressable
      accessibilityRole="tab"
      accessibilityLabel={cfg.label}
      accessibilityState={{ selected: focused }}
      onPress={onPress}
      style={({ pressed }) => ({ flex: 1, alignItems: 'center', gap: 4, paddingVertical: 2, minHeight: minTouch, opacity: pressed && !focused ? 0.7 : 1 })}
    >
      <View style={{ width: 64, height: 32, alignItems: 'center', justifyContent: 'center' }}>
        <Animated.View style={{ position: 'absolute', width: 64, height: 32, borderRadius: 16, backgroundColor: t.tabPill, opacity: a, transform: [{ scaleX: a.interpolate({ inputRange: [0, 1], outputRange: [0.5, 1] }) }] }} />
        {/* zIndex: na web um irmão com position absolute pinta por cima de um irmão sem posição; sem isso a pílula cobria o ícone ativo. */}
        <View style={{ zIndex: 1 }}>
          <Icon name={focused ? cfg.icon + '_on' : cfg.icon} size={22} color={color} fill={focused ? color : 'none'} stroke={2.2} />
        </View>
      </View>
      <Text numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.75} maxFontSizeMultiplier={1.3} style={{ fontFamily: focused ? fonts.bodyBold : fonts.bodySemi, fontSize: fs.xs, lineHeight: 16, letterSpacing: 0.1, color: focused ? t.text : t.text3 }}>{cfg.label}</Text>
    </Pressable>
  );
}

function TabBar({ state, navigation, emitter, navigateToTab }) {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const { desktop } = useDesktop();
  if (desktop) return null; // no computador a navegação fica na barra lateral
  return (
    <View accessibilityRole="tablist" style={{ flexDirection: 'row', backgroundColor: t.tabBar, borderTopWidth: 1, borderTopColor: t.hairline, paddingBottom: Math.max(insets.bottom, 10), paddingTop: 10, paddingHorizontal: 2, boxShadow: t.mode === 'light' ? `0px -8px 24px -16px rgba(${t.shadowRgb},0.25)` : undefined }}>
      {state.routes.map((route, i) => {
        const cfg = TABS[route.name];
        if (!cfg) return null;
        const focused = state.index === i;
        return (
          <TabItem
            key={route.key}
            cfg={cfg}
            focused={focused}
            onPress={() => {
              fx.tap();
              // expo-router 58 passes `emitter` + `navigateToTab` (no `navigation` anymore)
              const em = emitter || navigation;
              let prevented = false;
              try {
                const e = em?.emit?.({ type: 'tabPress', target: route.key, canPreventDefault: true });
                prevented = !!e?.defaultPrevented;
              } catch {}
              if (focused || prevented) return;
              if (navigateToTab) navigateToTab(route.key);
              else if (navigation?.navigate) navigation.navigate(route.name);
              else router.navigate(route.name === 'index' ? '/' : '/' + route.name);
            }}
          />
        );
      })}
    </View>
  );
}

// Faixa da barra de status: o conteúdo que rola não passa por baixo do relógio e da bateria.
function StatusShade() {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  if (!insets.top) return null;
  return <View pointerEvents="none" style={{ position: 'absolute', top: 0, left: 0, right: 0, height: insets.top, backgroundColor: t.bg }} />;
}

export default function TabsLayout() {
  return (
    <View style={{ flex: 1 }}>
    <Tabs tabBar={(p) => <TabBar {...p} />} screenOptions={{ headerShown: false }}>
      <Tabs.Screen name="index" />
      <Tabs.Screen name="praticar" />
      <Tabs.Screen name="falar" />
      <Tabs.Screen name="ler" />
      <Tabs.Screen name="perfil" />
      <Tabs.Screen name="liga" />
    </Tabs>
    <StatusShade />
    </View>
  );
}

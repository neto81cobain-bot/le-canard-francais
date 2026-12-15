import React from 'react';
import { View, Text, Pressable } from 'react-native';
import { Tabs, router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme, fonts, minTouch } from '../../theme';
import Icon from '../../components/Icon';
import { fx } from '../../services/feedback';
import { useDesktop } from '../../components/desktop';

const TABS = {
  index: { label: 'Aprender', icon: 'home' },
  praticar: { label: 'Praticar', icon: 'dumbbell' },
  falar: { label: 'Falar', icon: 'mic' },
  liga: { label: 'Clube', icon: 'trophy' },
  perfil: { label: 'Perfil', icon: 'user' },
};

function TabBar({ state, navigation, emitter, navigateToTab }) {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const { desktop } = useDesktop();
  if (desktop) return null; // no computador a navegação fica na barra lateral
  return (
    <View accessibilityRole="tablist" style={{ flexDirection: 'row', backgroundColor: t.tabBar, borderTopWidth: 1, borderTopColor: t.border, paddingBottom: Math.max(insets.bottom, 10), paddingTop: 10, paddingHorizontal: 6 }}>
      {state.routes.map((route, i) => {
        const cfg = TABS[route.name];
        if (!cfg) return null;
        const focused = state.index === i;
        const color = focused ? t.tabActive : t.text3;
        return (
          <Pressable
            key={route.key}
            accessibilityRole="tab"
            accessibilityLabel={cfg.label}
            accessibilityState={{ selected: focused }}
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
            style={{ flex: 1, alignItems: 'center', gap: 4, paddingVertical: 2, minHeight: minTouch }}
          >
            {/* Aba ativa: pílula canard suave atrás do ícone (forma + cor + peso, não só cor) */}
            <View style={{ width: 60, height: 32, borderRadius: 16, alignItems: 'center', justifyContent: 'center', backgroundColor: focused ? t.tabPill : 'transparent' }}>
              <Icon name={focused ? cfg.icon + '_on' : cfg.icon} size={22} color={color} fill={focused ? color : 'none'} stroke={2.1} />
            </View>
            <Text style={{ fontFamily: focused ? fonts.bodyHeavy : fonts.bodySemi, fontSize: 12, color: focused ? t.text : t.text3 }}>{cfg.label}</Text>
          </Pressable>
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
      <Tabs.Screen name="liga" />
      <Tabs.Screen name="perfil" />
    </Tabs>
    <StatusShade />
    </View>
  );
}

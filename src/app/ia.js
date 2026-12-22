// Atalho direto para ativar a IA (Le Canard 3, 8.7): os banners "IA desligada" trazem para cá, sem caminho escrito.
import React from 'react';
import { View, ScrollView } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../theme';
import { Header } from '../components/ui';
import AiSettingsPanel from '../components/AiSettings';

export default function IaScreen() {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  return (
    <View style={{ flex: 1, backgroundColor: t.bg, paddingTop: insets.top }}>
      <Header title="Inteligência artificial" />
      <ScrollView contentContainerStyle={{ paddingBottom: insets.bottom + 32 }} keyboardShouldPersistTaps="handled">
        <AiSettingsPanel />
      </ScrollView>
    </View>
  );
}

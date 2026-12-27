// Atalho direto para ativar a IA (Le Canard 3, 8.7): os banners "IA desligada" trazem para cá, sem caminho escrito.
import React from 'react';
import { View, ScrollView } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../theme';
import { Header } from '../components/ui';
import { SceneIllustration } from '../components/art/illustration';
import AiSettingsPanel from '../components/AiSettings';

export default function IaScreen() {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  return (
    <View style={{ flex: 1, backgroundColor: t.bg, paddingTop: insets.top }}>
      <Header title="Inteligência artificial" />
      <ScrollView contentContainerStyle={{ flexGrow: 1, justifyContent: 'space-evenly', paddingBottom: insets.bottom + 24 }} keyboardShouldPersistTaps="handled">
        <SceneIllustration name="escola-1" width={400} height={200} fit="contain" decorative style={{ marginHorizontal: 20, width: 'auto' }} />
        <AiSettingsPanel />
      </ScrollView>
    </View>
  );
}

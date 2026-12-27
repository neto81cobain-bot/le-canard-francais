// IA desligada: um convite curto. O passo a passo da chave mora num lugar só (/ia, componente AiSteps).
import React from 'react';
import { View } from 'react-native';
import { router } from 'expo-router';
import { useTheme } from '../theme';
import { T, Button } from './ui';
import { SceneIllustration } from './art/illustration';

export default function AiSetup({ feature = 'Este recurso', scene = 'falar', alt }) {
  const t = useTheme();
  return (
    <View style={{ flex: 1, justifyContent: 'space-evenly', paddingHorizontal: 20, paddingBottom: 24 }}>
      <SceneIllustration name={scene} width={400} height={200} fit="contain" decorative style={{ width: '100%' }} />
      <View style={{ gap: 8 }}>
        <T v="h1" center>{feature} usa IA</T>
        <T v="body" center color={t.text2}>É grátis e leva uns 2 minutos para ligar.</T>
      </View>
      <View style={{ gap: 8 }}>
        <Button title="Ativar a IA" icon="sparkles" style={{ minHeight: 52 }} onPress={() => router.push('/ia')} />
        {alt ? <Button title={alt.title} variant="ghost" small onPress={alt.onPress} /> : null}
      </View>
    </View>
  );
}

// Banner honesto de IA desligada (Le Canard 3, 8.7 — a versão antiga tinha e a nova tinha perdido).
// Aparece no lugar de uso (Falar, avaliação de fala), diz o que dá para fazer sem IA e leva direto à ativação.
import React from 'react';
import { View, Text, Pressable } from 'react-native';
import { router } from 'expo-router';
import { useTheme, type, radius, space } from '../theme';
import Icon from './Icon';
import { aiAvailable } from '../services/ai';

export default function AiOffBanner({ what = 'A nota de pronúncia', style }) {
  const t = useTheme();
  if (aiAvailable()) return null;
  return (
    <View style={[{ padding: space(4), borderRadius: radius.lg, backgroundColor: t.surface2, gap: space(2) }, style]}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: space(2) }}>
        <Icon name="sparkles" size={18} color={t.text2} />
        <Text style={[type.cardTitle, { color: t.text, flex: 1 }]}>Avaliação por IA desligada</Text>
      </View>
      <Text style={[type.small, { color: t.text2 }]}>{what} precisa de IA. Sem ela, dá para treinar ouvindo o modelo e a sua voz, e repetindo.</Text>
      <Pressable onPress={() => router.push('/ia')} accessibilityRole="button" style={{ alignSelf: 'flex-start', minHeight: 44, flexDirection: 'row', alignItems: 'center', gap: 6 }}>
        <Text style={[type.label, { color: t.link }]}>Ativar a IA (2 minutos, grátis)</Text>
        <Icon name="chevron" size={16} color={t.link} />
      </Pressable>
    </View>
  );
}

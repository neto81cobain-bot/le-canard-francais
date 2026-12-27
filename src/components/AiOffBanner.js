// Banner honesto de IA desligada (Le Canard 3, 8.7 — a versão antiga tinha e a nova tinha perdido).
// Aparece no lugar de uso (Falar, avaliação de fala), diz o que dá para fazer sem IA e leva direto à ativação.
import React from 'react';
import { View, Text, Pressable } from 'react-native';
import { router } from 'expo-router';
import { useTheme, type, space, fonts } from '../theme';
import Icon from './Icon';
import { aiAvailable } from '../services/ai';

// Identidade: nota discreta de 13–14sp, sem cartão bege ocupando o topo; a ação é um link rouge.
export default function AiOffBanner({ what = 'A nota de pronúncia', style }) {
  const t = useTheme();
  if (aiAvailable()) return null;
  return (
    <View style={[{ flexDirection: 'row', alignItems: 'flex-start', gap: space(2) }, style]}>
      <Icon name="sparkles" size={16} color={t.text3} style={{ marginTop: 2 }} />
      <View style={{ flex: 1 }}>
        <Text style={[type.small, { color: t.text2 }]}>{what} {/ e /.test(what) ? 'usam' : 'usa'} IA, que está desligada.</Text>
        <Pressable onPress={() => router.push('/ia')} accessibilityRole="link" style={{ minHeight: 44, justifyContent: 'center', alignSelf: 'flex-start' }}>
          <Text style={[type.small, { fontFamily: fonts.bodyBold, color: t.accentText, textDecorationLine: 'underline' }]}>Ativar a IA</Text>
        </Pressable>
      </View>
    </View>
  );
}

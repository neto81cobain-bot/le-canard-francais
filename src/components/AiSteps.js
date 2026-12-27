// O passo a passo da chave de IA, um só no app inteiro (mora em /ia). 120 a 160dp: três passos de uma linha e dois botões.
import React from 'react';
import { View, Text, Linking } from 'react-native';
import { useTheme, fonts, radius, elevation, fs } from '../theme';
import { T, Button } from './ui';

const STEPS = ['Crie a chave grátis no site da Groq', 'Copie o código que começa com gsk_', 'Cole no campo acima e ative'];

export default function AiSteps({ onActivate, disabled, loading }) {
  const t = useTheme();
  return (
    <View style={{ ...elevation(t, 1), minHeight: 120, gap: 10, padding: 12, borderRadius: radius.lg, backgroundColor: t.surface }}>
      <View style={{ gap: 2 }}>
        {STEPS.map((s, i) => (
          <View key={s} style={{ flexDirection: 'row', alignItems: 'baseline', gap: 8 }}>
            <Text style={{ width: 14, fontFamily: fonts.bodyBold, fontSize: fs.sm, lineHeight: 22, color: t.accentText }}>{i + 1}</Text>
            <T v="small" color={t.text} style={{ flex: 1, lineHeight: 22 }}>{s}</T>
          </View>
        ))}
      </View>
      <View style={{ flexDirection: 'row', gap: 10 }}>
        <Button title="Pegar chave" small variant="outline" style={{ flex: 1 }} onPress={() => Linking.openURL('https://console.groq.com/keys')} />
        <Button title="Ativar" small style={{ flex: 1 }} disabled={disabled} loading={loading} onPress={onActivate} />
      </View>
    </View>
  );
}

import React from 'react';
import { View, Text } from 'react-native';
import { useTheme, radius, unitColors } from '../theme';
import { Screen, T } from '../components/ui';
import { Appear } from '../components/extras';
import { Rich } from '../components/Rich';
import { CULTURE } from '../content/extras';

export default function Culture() {
  const t = useTheme();
  return (
    <Screen title="Notas culturais">
      <T v="body" color={t.text2} style={{ marginBottom: 16 }}>Aprender uma língua é também aprender um jeito de viver.</T>
      <View>
        {CULTURE.map((c, i) => (
          <Appear key={c.id} delay={Math.min(i, 6) * 60}>
            <View style={{ paddingVertical: 24, borderTopWidth: i ? 1 : 0, borderTopColor: t.border, gap: 8 }}>
              <T v="h3">{c.title}</T>
              <View>
                <Rich text={c.text} />
              </View>
            </View>
          </Appear>
        ))}
      </View>
    </Screen>
  );
}

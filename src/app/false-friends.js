import React from 'react';
import { View, Text } from 'react-native';
import { useTheme, fonts, radius, elevation, fs } from '../theme';
import { Screen, T, Bubble } from '../components/ui';
import Duck from '../components/Duck';
import { AudioButton, Appear } from '../components/extras';
import { FALSE_FRIENDS } from '../content/extras';

export default function FalseFriends() {
  const t = useTheme();
  return (
    <Screen title="Falsos cognatos">
      <View style={{ flexDirection: 'row', alignItems: 'flex-end', gap: 8, marginBottom: 20 }}>
        <Duck mood="think" size={90} />
        <Bubble style={{ flex: 1, marginBottom: 20 }}><T v="bodyBold">Cuidado! Estas palavras parecem português, mas querem dizer outra coisa.</T></Bubble>
      </View>
      <View style={{ gap: 12 }}>
        {FALSE_FRIENDS.map((f, i) => {
          const [exFr, exPt] = f.ex.split('|');
          return (
            <Appear key={f.fr} delay={Math.min(i, 8) * 50}>
              <View style={{ ...elevation(t, 1), backgroundColor: t.surface, borderRadius: radius.lg, borderWidth: 1, borderColor: t.border, padding: 16, gap: 8 }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                  <Text style={{ flex: 1, fontFamily: fonts.displayItalic, fontSize: fs.opt, color: t.text }}>{f.fr}</Text>
                  <AudioButton text={f.fr} size={38} />
                </View>
                <View style={{ gap: 4 }}>
                  <T v="body" color={t.text2}>Parece: <Text style={{ color: t.error, textDecorationLine: 'line-through' }}>{f.looks}</Text></T>
                  <T v="bodyBold">Significa: {f.means}</T>
                </View>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                  <AudioButton text={exFr} size={30} />
                  <View style={{ flex: 1 }}>
                    <Text style={{ fontFamily: fonts.displayItalic, fontSize: fs.md, color: t.text }}>{exFr}</Text>
                    <T v="caption">{exPt}</T>
                  </View>
                </View>
              </View>
            </Appear>
          );
        })}
      </View>
    </Screen>
  );
}

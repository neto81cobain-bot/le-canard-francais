// Peças de identidade parisiense reutilizadas em mais de uma tela.
import React from 'react';
import { View, Text } from 'react-native';
import { fonts, tnum, onLine, PLAQUE } from '../theme';
import { LEVEL_INFO } from '../content';

// Placa de rua de Paris para o nome da unidade: esmalte azul, filete branco, moldura verde.
// O número da unidade vira o selo da linha do metrô, na cor da linha.
export function Plaque({ unit, line, locked, prog, children }) {
  const fg = onLine(line);
  return (
    <View style={{ borderRadius: 14, backgroundColor: locked ? '#5B6470' : PLAQUE.bg, borderWidth: 3, borderColor: locked ? '#46505B' : PLAQUE.frame, padding: 4 }}>
      <View style={{ borderRadius: 10, borderWidth: 1.5, borderColor: PLAQUE.line, padding: 16, gap: 14 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
          <View accessibilityLabel={`Linha ${unit.number}`} style={{ width: 48, height: 48, borderRadius: 24, backgroundColor: locked ? '#8C96A1' : line, borderWidth: 2, borderColor: '#FFFFFF', alignItems: 'center', justifyContent: 'center' }}>
            <Text style={[{ fontFamily: fonts.sign, fontSize: 26, lineHeight: 30, color: locked ? '#FFFFFF' : fg }, tnum]}>{unit.number}</Text>
          </View>
          <View style={{ flex: 1 }}>
            <Text style={{ fontFamily: fonts.signSemi, fontSize: 14, letterSpacing: 1.4, color: PLAQUE.text2 }}>{LEVEL_INFO[unit.level].name.toUpperCase()} · UNITÉ {unit.number}</Text>
            <Text numberOfLines={2} style={{ fontFamily: fonts.sign, fontSize: 30, lineHeight: 33, letterSpacing: 0.4, color: PLAQUE.text, textTransform: 'uppercase' }}>{unit.title}</Text>
          </View>
        </View>
        <Text style={[{ fontFamily: fonts.bodySemi, fontSize: 14, color: PLAQUE.text2 }, tnum]}>{unit.pt} · {prog.done} de {prog.total} estações</Text>
        {children}
      </View>
    </View>
  );
}


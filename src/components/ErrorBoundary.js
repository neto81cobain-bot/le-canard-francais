// Catches render errors so a single broken screen never leaves the app blank.
import { isEarlyOtaCrash } from '../services/diagnostics';
import React from 'react';
import { palettes, radius, fs } from '../theme';
import { View, Text, Pressable, ScrollView } from 'react-native';
import { DuckIllustration } from './art/illustration';

// Fora do tema (pode rodar antes dele): usa a paleta clara crua, sem hex próprio.
const P = palettes.light;
const C = { bg: P.bg, navy: P.primary, red: P.btn?.danger?.bg || P.error, text: P.text, soft: P.text2, on: P.onPrimary };

export class ExerciseBoundary extends React.Component {
  state = { error: null };
  static getDerivedStateFromError(error) {
    return { error };
  }
  componentDidCatch(error) {
    console.warn('Exercise crashed:', error?.message);
  }
  render() {
    if (!this.state.error) return this.props.children;
    return (
      <View style={{ alignItems: 'center', gap: 12, paddingVertical: 30 }}>
        <DuckIllustration mood="tilt" size={96} />
        <Text style={{ fontSize: fs.read, fontWeight: '800', color: this.props.color || C.navy, textAlign: 'center' }}>Ops, este exercício tropeçou</Text>
        <Text style={{ fontSize: fs.meta, color: C.soft, textAlign: 'center' }}>{String(this.state.error?.message || this.state.error).slice(0, 160)}</Text>
        <Pressable onPress={this.props.onSkip} style={{ backgroundColor: C.navy, paddingHorizontal: 22, paddingVertical: 12, borderRadius: radius.md, marginTop: 6 }}>
          <Text style={{ color: C.on, fontWeight: '800', fontSize: fs.btn }}>Pular para o próximo</Text>
        </Pressable>
      </View>
    );
  }
}

// Used by expo-router as the root error screen.
export function RootErrorScreen({ error, retry }) {
  // Interface baixada que quebrou logo ao abrir: em vez desta tela, o erro volta ao sistema para o
  // expo-updates descartar o pacote e reabrir o anterior (rollback). Nada é desenhado antes disso.
  const early = React.useRef(isEarlyOtaCrash()).current;
  React.useEffect(() => {
    if (early) setTimeout(() => { throw error instanceof Error ? error : new Error(String(error)); }, 0);
  }, []);
  if (early) return null;
  return (
    <ScrollView style={{ flex: 1, backgroundColor: C.bg }} contentContainerStyle={{ flexGrow: 1, alignItems: 'center', justifyContent: 'center', padding: 28, gap: 14 }}>
      <DuckIllustration mood="tilt" size={120} />
      <Text style={{ fontSize: fs.opt, fontWeight: '800', color: C.navy, textAlign: 'center' }}>Oups ! Algo deu errado</Text>
      <Text style={{ fontSize: fs.btn, color: C.text, textAlign: 'center' }}>Seu progresso está salvo. Toque abaixo para voltar.</Text>
      <Text selectable style={{ fontSize: fs.xs, color: C.soft, textAlign: 'center' }}>{String(error?.message || error).slice(0, 300)}</Text>
      <Pressable onPress={retry} style={{ backgroundColor: C.red, paddingHorizontal: 26, paddingVertical: 14, borderRadius: radius.lg, marginTop: 8 }}>
        <Text style={{ color: C.on, fontWeight: '800', fontSize: fs.md }}>Tentar de novo</Text>
      </Pressable>
    </ScrollView>
  );
}

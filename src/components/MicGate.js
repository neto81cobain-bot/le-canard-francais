// Microfone com respeito (Le Canard 3.0, Fase 4): a pré-permissão antes do pedido do sistema e o que fazer quando
// a voz não dá certo. Toda tela que grava usa este componente logo abaixo do botão de gravar.
//   primer  → gaveta explicando o porquê; "Permitir microfone" pede ao sistema, "Agora não" volta sem queimar o pedido
//   denied  → cartão: abrir os ajustes ou seguir sem falar
//   error   → cartão: tentar de novo ou seguir sem falar
import React from 'react';
import { View, Text, Pressable, Linking } from 'react-native';
import { useTheme, type, radius, space } from '../theme';
import { Sheet } from './ui';
import Icon from './Icon';
import { TactileActionButton } from './kit';
import { DuckIllustration } from './art/illustration';
import { aiAvailable } from '../services/ai';

export default function MicGate({ rec, fallback, fallbackLabel = 'Seguir sem falar' }) {
  const t = useTheme();
  const close = () => rec.setPhase('idle');
  const link = (label, onPress) => (
    <Pressable onPress={onPress} accessibilityRole="button" style={{ minHeight: 48, justifyContent: 'center', alignItems: 'center', paddingHorizontal: space(3) }}>
      <Text style={[type.label, { color: t.link }]}>{label}</Text>
    </Pressable>
  );
  if (rec.phase === 'primer') {
    return (
      <Sheet visible onClose={close} title="Treinar a fala">
        <View style={{ alignItems: 'center', gap: space(3) }}>
          <DuckIllustration mood="listening" accessory="headphones" size={120} />
          <Text style={[type.body, { color: t.text, textAlign: 'center' }]}>O Canard precisa ouvir você para comparar sua pronúncia com a frase em francês.</Text>
          {/* A verdade do fluxo atual (7.4): com IA, o áudio sai do celular para ser avaliado; sem IA, não sai. */}
          <Text style={[type.small, { color: t.text2, textAlign: 'center' }]}>
            {aiAvailable() ? 'Grava só enquanto o botão está ativo. Para dar a nota, o áudio vai para a IA configurada e não fica guardado no app.' : 'Grava só enquanto o botão está ativo. Sem IA configurada, o áudio fica no celular, só para você comparar com o modelo.'}
          </Text>
          <TactileActionButton title="Permitir microfone" icon="mic" onPress={() => rec.allow()} style={{ alignSelf: 'stretch', marginTop: space(2) }} />
          {link('Agora não', () => { close(); fallback && fallback(); })}
        </View>
      </Sheet>
    );
  }
  if (rec.phase !== 'denied' && rec.phase !== 'error') return null;
  const denied = rec.phase === 'denied';
  return (
    <View accessibilityLiveRegion="polite" style={{ alignSelf: 'stretch', gap: space(2), padding: space(4), borderRadius: radius.lg, backgroundColor: t.surface2 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: space(2) }}>
        <Icon name="mic" size={18} color={t.text2} />
        <Text style={[type.cardTitle, { color: t.text, flex: 1 }]}>{denied ? 'Sem acesso ao microfone' : 'Não consegui gravar agora'}</Text>
      </View>
      <Text style={[type.small, { color: t.text2 }]}>
        {denied ? 'Para treinar a fala, libere o microfone nos ajustes do celular. Enquanto isso, dá para seguir sem falar.' : 'Outro app pode estar usando o microfone. Feche-o e tente de novo.'}
      </Text>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center' }}>
        {denied ? link('Abrir ajustes', () => Linking.openSettings().catch(() => {})) : link('Tentar de novo', () => { close(); rec.start(); })}
        {fallback ? link(fallbackLabel, () => { close(); fallback(); }) : null}
      </View>
    </View>
  );
}

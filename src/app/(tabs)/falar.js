import React, { useState } from 'react';
import { View, Text, ScrollView } from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useStore } from '../../store';
import { useTheme, fonts, radius, tnum } from '../../theme';
import { T, Tap, Section, Row, Button, Sheet } from '../../components/ui';
import Icon from '../../components/Icon';
import Duck from '../../components/Duck';
import { Appear } from '../../components/extras';
import { SOUNDS, SCENARIOS } from '../../content/extras';
import { aiAvailable } from '../../services/ai';
import { useOnline } from '../../services/net';
import TierTabs from '../../components/TierTabs';
import { GUIDED } from '../../content/guided';
import { TIERS, CEFR, tierOf, userLevel, levelOpen, unlockAt } from '../../content/levels';
import AiSetup from '../../components/AiSetup';
import { toast } from '../../services/dialog';

const SC_TIERS = TIERS.map((x) => ({ ...x, level: x.levels[0] }));

export default function Speak() {
  const { state } = useStore();
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const ai = aiAvailable();
  const online = useOnline();
  const [scTier, setScTier] = useState(() => tierOf(userLevel(state)).id);
  const [aiOpen, setAiOpen] = useState(false);
  const scList = SCENARIOS.filter((s) => tierOf(s.level).id === scTier).sort((a, b) => CEFR.indexOf(a.level) - CEFR.indexOf(b.level));

  return (
    <ScrollView style={{ flex: 1, backgroundColor: t.bg }} contentContainerStyle={{ padding: 20, paddingTop: insets.top + 16, paddingBottom: 50 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
        <View style={{ flex: 1 }}>
          <T v="h1">Falar</T>
          <T v="body" color={t.text2} style={{ marginTop: 4 }}>Pronúncia, conversação e tradução por voz.</T>
        </View>
        <Duck mood="speak" size={100} style={{ marginRight: -8, marginTop: -8 }} />
      </View>

      {!ai ? (
        // O passo a passo técnico (chave da Groq) fica numa folha: na tela, só um convite curto.
        <View style={{ marginTop: 24, borderRadius: radius.lg, backgroundColor: t.surface, overflow: 'hidden' }}>
          <Row icon="sparkles" iconColor={t.xp} title="Ative a IA, é grátis" subtitle="Nota de pronúncia, conversa e tradutor por voz" onPress={() => setAiOpen(true)} last />
        </View>
      ) : !online ? (
        <View style={{ marginTop: 24, flexDirection: 'row', gap: 16, alignItems: 'center' }}>
          <Duck mood="offline" size={56} />
          <View style={{ flex: 1, gap: 2 }}>
            <T v="bodyBold">Você está offline</T>
            <T v="small">A pronúncia vira modo “comparar” (modelo × sua voz). Conversa e tradução por voz voltam com a internet; texto digitado eu traduzo depois.</T>
          </View>
        </View>
      ) : null}

      {/* CTA principal + atalhos em linhas */}
      <View style={{ marginTop: 24, gap: 4, padding: 20, borderRadius: radius.xl, backgroundColor: t.surface }}>
        <T v="h3">Avaliação de fala</T>
        <T v="small">Grave uma frase e receba nota palavra por palavra.</T>
        <Button title="Gravar e avaliar" icon="mic" onPress={() => router.push('/speak')} style={{ marginTop: 12 }} />
      </View>

      <View style={{ marginTop: 16, borderRadius: radius.lg, backgroundColor: t.surface, overflow: 'hidden' }}>
        <Row icon="swap" title="Falar e traduzir" subtitle="PT ⇄ FR por voz" onPress={() => router.push('/translate')} />
        <Row icon="wave" title="Mapa de sons" subtitle="U × OU, nasais, É × È… com dica de boca" onPress={() => router.push('/sounds')} />
        <Row icon="chat" title="Conversas guiadas" subtitle={`${GUIDED.length} diálogos, sem IA, funciona offline`} onPress={() => router.push('/guided')} last />
      </View>

      <Section title="Sons do francês" />
      <View style={{ borderRadius: radius.lg, backgroundColor: t.surface, paddingHorizontal: 16 }}>
      {SOUNDS.map((s, i) => {
        const best = state.soundBest?.[s.id];
        return (
          <Tap key={s.id} scaleTo={0.99} onPress={() => router.push({ pathname: '/sound/[id]', params: { id: s.id } })} accessibilityLabel={best != null ? `${s.title}, melhor nota ${best}%` : s.title} style={{ flexDirection: 'row', alignItems: 'center', gap: 16, minHeight: 52, borderBottomWidth: i === SOUNDS.length - 1 ? 0 : 1, borderBottomColor: t.border }}>
            <T v="body" style={{ flex: 1 }}>{s.title}</T>
            {best != null ? <Text style={[{ fontFamily: fonts.bodyBold, fontSize: 14, color: t.text2 }, tnum]}>{best}%</Text> : null}
            <Icon name="chevron" size={18} color={t.text3} />
          </Tap>
        );
      })}
      </View>

      <Section title="Conversa com o Canard" />
      <T v="small" style={{ marginBottom: 16 }}>Situações reais: você fala, o Canard responde e corrige com gentileza.</T>
      <TierTabs tiers={SC_TIERS} value={scTier} onChange={setScTier} counts={Object.fromEntries(SC_TIERS.map((x) => [x.id, SCENARIOS.filter((s) => tierOf(s.level).id === x.id).length]))} />
      <View style={{ height: 8 }} />
      <View style={{ borderRadius: radius.lg, backgroundColor: t.surface, paddingHorizontal: 16 }}>
      {scList.map((s, i) => {
        const open = levelOpen(s.level, state);
        return (
          <Tap key={s.id} scaleTo={0.99} accessibilityLabel={`${s.title}, nível ${s.level}${open ? '' : ', bloqueada'}`} onPress={() => (open ? router.push({ pathname: '/conversation/[id]', params: { id: s.id } }) : toast(`Libera no nível ${unlockAt(s.level)}`))} style={{ flexDirection: 'row', alignItems: 'center', gap: 16, paddingVertical: 12, borderBottomWidth: i === scList.length - 1 ? 0 : 1, borderBottomColor: t.border }}>
            <Text style={{ fontSize: 22, opacity: open ? 1 : 0.4 }}>{s.emoji}</Text>
            <View style={{ flex: 1 }}>
              <T v="bodyBold" color={open ? t.text : t.text3}>{s.title}</T>
              <T v="small" numberOfLines={1}>{s.goal}</T>
            </View>
            {open ? <T v="caption">{s.level}</T> : <Icon name="lock" size={16} color={t.text3} />}
          </Tap>
        );
      })}
      </View>
      <Sheet visible={aiOpen} onClose={() => setAiOpen(false)}>
        <AiSetup compact feature="A nota de pronúncia, a conversa e o tradutor" />
      </Sheet>
    </ScrollView>
  );
}

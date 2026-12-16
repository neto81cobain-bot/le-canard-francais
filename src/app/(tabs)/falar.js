import React, { useState } from 'react';
import { View, Text, ScrollView } from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useStore } from '../../store';
import { useTheme, fonts, radius, tnum, elevation } from '../../theme';
import { T, Tap, Section, Row, Button, Sheet, Eyebrow, TabTitle } from '../../components/ui';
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
      <TabTitle title="Falar" fr="Parler" />

      {ai && !online ? (
        <View style={{ marginTop: 24, flexDirection: 'row', gap: 16, alignItems: 'center' }}>
          <Duck mood="offline" size={56} />
          <View style={{ flex: 1, gap: 2 }}>
            <T v="bodyBold">Você está offline</T>
            <T v="small">A pronúncia vira modo “comparar” (modelo × sua voz). Conversa e tradução por voz voltam com a internet; texto digitado eu traduzo depois.</T>
          </View>
        </View>
      ) : null}

      {/* Assinatura do Falar: o próprio microfone é o destaque. Um alvo enorme (120) no centro, na zona do polegar
          (Fitts), com dois anéis suaves que dizem "toque aqui". A frase explica o que acontece depois do toque. */}
      <View style={{ ...elevation(t, 1), marginTop: 20, borderRadius: radius.xl, backgroundColor: t.surface, paddingVertical: 28, paddingHorizontal: 22, alignItems: 'center' }}>
        <Eyebrow color={t.link}>Avaliação de fala</Eyebrow>
        <Tap
          onPress={() => router.push('/speak')}
          scaleTo={0.95}
          accessibilityLabel="Gravar e avaliar minha pronúncia"
          style={{ marginTop: 18, width: 184, height: 184, borderRadius: 92, backgroundColor: t.primarySoft, alignItems: 'center', justifyContent: 'center' }}
        >
          <View style={{ width: 148, height: 148, borderRadius: 74, borderWidth: 2, borderColor: `rgba(${t.inkRgb},0.18)`, alignItems: 'center', justifyContent: 'center' }}>
            <View style={{ width: 112, height: 112, borderRadius: 56, backgroundColor: t.btn.primary.bg, alignItems: 'center', justifyContent: 'center', ...(t.mode === 'light' ? { boxShadow: `0px 10px 24px -10px ${t.btn.primary.bg}` } : null) }}>
              <Icon name="mic_on" size={44} color={t.btn.primary.fg} fill={t.btn.primary.fg} stroke={2.2} />
            </View>
          </View>
        </Tap>
        <Text style={{ fontFamily: fonts.display, fontSize: 24, lineHeight: 30, letterSpacing: -0.4, color: t.text, textAlign: 'center', marginTop: 18 }}>{'Toque e fale.\nO Canard dá a nota.'}</Text>
        <T v="small" center style={{ marginTop: 6, maxWidth: 300 }}>Você vê palavra por palavra o que acertou e como melhorar.</T>
      </View>

      <View style={{ ...elevation(t, 1), marginTop: 16, borderRadius: radius.lg, backgroundColor: t.surface, overflow: 'hidden' }}>
        <Row icon="swap" title="Falar e traduzir" subtitle="PT ⇄ FR por voz" onPress={() => router.push('/translate')} />
        <Row icon="wave" title="Mapa de sons" subtitle="U × OU, nasais, É × È… com dica de boca" onPress={() => router.push('/sounds')} />
        <Row icon="chat" title="Conversas guiadas" subtitle={`${GUIDED.length} diálogos, sem IA, funciona offline`} onPress={() => router.push('/guided')} last />
      </View>

      <Section title="Sons do francês" />
      <View style={{ ...elevation(t, 1), borderRadius: radius.lg, backgroundColor: t.surface, paddingHorizontal: 16 }}>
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
      {/* Uma cena por cartão, deslizando para o lado */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginHorizontal: -20 }} contentContainerStyle={{ paddingHorizontal: 20, gap: 12 }}>
      {scList.map((s) => {
        const open = levelOpen(s.level, state);
        return (
          <Tap key={s.id} scaleTo={0.97} accessibilityLabel={`${s.title}, nível ${s.level}${open ? '' : ', bloqueada'}`} onPress={() => (open ? router.push({ pathname: '/conversation/[id]', params: { id: s.id } }) : toast(`Libera no nível ${unlockAt(s.level)}`))} style={{ ...elevation(t, 1), width: 196, minHeight: 196, padding: 16, borderRadius: radius.lg, backgroundColor: t.surface, gap: 12 }}>
            <View style={{ flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between' }}>
              <View style={{ width: 56, height: 56, borderRadius: radius.md, backgroundColor: t.primarySoft, alignItems: 'center', justifyContent: 'center' }}>
                <Text style={{ fontSize: 30, opacity: open ? 1 : 0.45 }}>{s.emoji}</Text>
              </View>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 9, height: 26, borderRadius: 13, backgroundColor: open ? t.skySoft : t.surface2 }}>
                {open ? null : <Icon name="lock" size={12} color={t.text3} />}
                <Text style={{ fontFamily: fonts.bodyHeavy, fontSize: 12, color: open ? t.link : t.text3 }}>{s.level}</Text>
              </View>
            </View>
            <View style={{ gap: 4 }}>
              <Text numberOfLines={2} style={{ fontFamily: fonts.display, fontSize: 20, lineHeight: 24, color: open ? t.text : t.text3 }}>{s.title}</Text>
              <Text numberOfLines={3} style={{ fontFamily: fonts.bodySemi, fontSize: 13, lineHeight: 18, color: t.text3 }}>{s.goal}</Text>
            </View>
          </Tap>
        );
      })}
      </ScrollView>
      {!ai ? (
        // Convite discreto no fim: o passo a passo técnico (chave da Groq) fica numa folha.
        <Tap onPress={() => setAiOpen(true)} scaleTo={0.99} accessibilityLabel="Ativar a IA grátis" style={{ marginTop: 28, paddingTop: 16, borderTopWidth: 1, borderTopColor: t.border, flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 48 }}>
          <Icon name="sparkles" size={18} color={t.text2} />
          <Text style={{ flex: 1, fontFamily: fonts.bodySemi, fontSize: 14, color: t.text2 }}>Nota de pronúncia e conversa com IA. <Text style={{ fontFamily: fonts.bodyBold, color: t.link }}>Ativar grátis</Text></Text>
        </Tap>
      ) : null}
      <Sheet visible={aiOpen} onClose={() => setAiOpen(false)} title="Nota de pronúncia e conversa">
        <AiSetup compact feature="A nota de pronúncia, a conversa e o tradutor" />
      </Sheet>
    </ScrollView>
  );
}

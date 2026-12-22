import React, { useState } from 'react';
import { View, Text, ScrollView, TextInput } from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useStore } from '../../store';
import { useTheme, fonts, radius, tnum, elevation, fs } from '../../theme';
import { T, Tap, Section, Eyebrow, TabTitle } from '../../components/ui';
import Icon from '../../components/Icon';
import Awning from '../../components/Awning';
import { useLargeText, FeatureSeal } from '../../components/kit';
import Duck from '../../components/Duck';
import { MotifIcon, DuckIllustration } from '../../components/art/illustration';
import { artFor } from '../../components/art/motifs';
import { SOUNDS, SCENARIOS } from '../../content/extras';
import { aiAvailable } from '../../services/ai';
import { useOnline } from '../../services/net';
import TierTabs from '../../components/TierTabs';
import { GUIDED } from '../../content/guided';
import { TIERS, CEFR, tierOf, userLevel, levelOpen, unlockAt } from '../../content/levels';
import AiOffBanner from '../../components/AiOffBanner';
import { toast } from '../../services/dialog';

const SC_TIERS = TIERS.map((x) => ({ ...x, level: x.levels[0] }));

export default function Speak() {
  const { state } = useStore();
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const ai = aiAvailable();
  const online = useOnline();
  const large = useLargeText();
  const [soundQ, setSoundQ] = useState('');
  const [scTier, setScTier] = useState(() => tierOf(userLevel(state)).id);
  const scList = SCENARIOS.filter((s) => tierOf(s.level).id === scTier).sort((a, b) => CEFR.indexOf(a.level) - CEFR.indexOf(b.level));

  return (
    <ScrollView style={{ flex: 1, backgroundColor: t.bg }} contentContainerStyle={{ padding: 20, paddingTop: insets.top + 16, paddingBottom: 50 }}>
      <TabTitle title="Falar" fr="Parler" />
      <AiOffBanner what="A nota de pronúncia, o tradutor e a conversa" style={{ marginTop: 16 }} />

      {ai && !online ? (
        <View style={{ marginTop: 24, flexDirection: 'row', gap: 16, alignItems: 'center' }}>
          <Duck head mood="think" size={40} />
          <View style={{ flex: 1, gap: 2 }}>
            <T v="bodyBold">Você está offline</T>
            <T v="small">A pronúncia vira modo “comparar” (modelo × sua voz). Conversa e tradução por voz voltam com a internet; texto digitado eu traduzo depois.</T>
          </View>
        </View>
      ) : null}

      {/* Assinatura do Falar: o próprio microfone é o destaque. Um alvo enorme (120) no centro, na zona do polegar
          (Fitts), com dois anéis suaves que dizem "toque aqui". A frase explica o que acontece depois do toque. */}
      {/* O microfone é o palco: rouge 112 dentro de dois anéis (âmbar 144, bleu canard 176), ao lado do pato ouvindo
          (96dp, fone encostado, óculos no topo da cabeça). É o ponto quente da tela. */}
      <View style={{ ...elevation(t, 1), marginTop: 20, borderRadius: radius.xl, backgroundColor: t.surface, paddingBottom: 28, paddingHorizontal: 16, alignItems: 'center', overflow: 'hidden' }}>
        <Awning style={{ marginHorizontal: -16, marginBottom: 20 }} />
        <Eyebrow color={t.link}>Avaliação de fala</Eyebrow>
        <FeatureSeal needsAi style={{ alignSelf: 'center', marginTop: 8 }} />
        <View style={{ marginTop: 18, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 4 }}>
          <Tap
            onPress={() => router.push('/speak')}
            scaleTo={0.95}
            accessibilityLabel="Gravar e avaliar minha pronúncia"
            style={{ width: 176, height: 176, borderRadius: 88, borderWidth: 3, borderColor: t.ink, alignItems: 'center', justifyContent: 'center' }}
          >
            <View style={{ width: 144, height: 144, borderRadius: 72, borderWidth: 3, borderColor: t.xp, alignItems: 'center', justifyContent: 'center' }}>
              <View style={{ width: 112, height: 112, borderRadius: 56, backgroundColor: t.btn.primary.bg, alignItems: 'center', justifyContent: 'center' }}>
                <Icon name="mic_on" size={48} color={t.btn.primary.fg} fill={t.btn.primary.fg} stroke={2.2} />
              </View>
            </View>
          </Tap>
          {!large ? <DuckIllustration mood="listening" accessory="headphones" size={96} /> : null}
        </View>
        <Text style={{ fontFamily: fonts.display, fontSize: fs.xl, lineHeight: 30, letterSpacing: -0.4, color: t.text, textAlign: 'center', marginTop: 18 }}>{'Toque e fale.\nO Canard dá a nota.'}</Text>
        <T v="small" center style={{ marginTop: 6, maxWidth: 300 }}>Você vê palavra por palavra o que acertou e como melhorar.</T>
      </View>

      {/* 7.2: as três ações em cards grandes (ícone 28, título 17, descrição 14, selo no mesmo lugar). */}
      <View style={{ marginTop: 16, gap: 10 }}>
        {[
          { icon: 'swap', title: 'Falar e traduzir', sub: 'PT ⇄ FR por voz ou texto', ai: true, go: () => router.push(ai ? '/translate' : '/ia') },
          { icon: 'wave', title: 'Mapa de sons', sub: 'U × OU, nasais, É × È… com dica de boca', go: () => router.push('/sounds') },
          { icon: 'chat', title: 'Conversas guiadas', sub: `${GUIDED.length} diálogos com roteiro, sem IA`, go: () => router.push('/guided') },
        ].map((c) => (
          <Tap key={c.title} onPress={c.go} scaleTo={0.99} accessibilityLabel={`${c.title}. ${c.sub}`} style={{ ...elevation(t, 1), flexDirection: 'row', alignItems: 'center', gap: 14, minHeight: 80, padding: 16, borderRadius: radius.lg, backgroundColor: t.surface }}>
            <View style={{ width: 48, height: 48, borderRadius: 24, backgroundColor: t.primarySoft, alignItems: 'center', justifyContent: 'center' }}><Icon name={c.icon} size={28} color={t.primary} /></View>
            <View style={{ flex: 1, gap: 4 }}>
              <Text style={{ fontFamily: fonts.bodyBold, fontSize: fs.fr, lineHeight: 22, color: t.text }}>{c.title}</Text>
              <Text style={{ fontFamily: fonts.body, fontSize: fs.sm, lineHeight: 19, color: t.text2 }}>{c.sub}</Text>
              <FeatureSeal needsAi={!!c.ai} style={{ alignSelf: 'flex-start', marginTop: 2 }} />
            </View>
            <Icon name="chevron" size={18} color={t.text3} />
          </Tap>
        ))}
      </View>

      {/* 7.2: sons em grade de 2 colunas com exemplo, estado (check + última nota), sugestão pela unidade e busca. */}
      <Section title="Sons do francês" />
      <FeatureSeal style={{ marginBottom: 8 }} />
      {(() => {
        const first = SOUNDS.find((x) => state.soundBest?.[x.id] == null);
        const unitN = state.unlockedUnit || 1;
        return first ? <T v="small" style={{ marginBottom: 10 }}>Você está na Unidade {unitN}: comece por <Text style={{ fontFamily: fonts.bodyBold, color: t.text }}>{first.title}</Text>.</T> : <T v="small" style={{ marginBottom: 10 }}>Todos os sons treinados. Refaça os de nota mais baixa.</T>;
      })()}
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 48, paddingHorizontal: 14, marginBottom: 12, borderRadius: radius.md, borderWidth: 1, borderColor: t.border, backgroundColor: t.surface }}>
        <Icon name="search" size={18} color={t.text3} />
        <TextInput value={soundQ} onChangeText={setSoundQ} placeholder="Buscar um som (ex.: nasais)" placeholderTextColor={t.text3} accessibilityLabel="Buscar um som" style={{ flex: 1, minWidth: 0, fontFamily: fonts.bodySemi, fontSize: fs.md, color: t.text, paddingVertical: 10 }} />
      </View>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
        {SOUNDS.filter((x) => !soundQ || x.title.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').includes(soundQ.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''))).map((x) => {
          const best = state.soundBest?.[x.id];
          const ex = x.examples?.[0];
          return (
            <Tap key={x.id} scaleTo={0.98} onPress={() => router.push({ pathname: '/sound/[id]', params: { id: x.id } })} accessibilityLabel={`${x.title}${ex ? `, exemplo ${ex.w}` : ''}${best != null ? `, treinado, última nota ${best}` : ''}`}
              style={{ width: '47%', flexGrow: 1, minHeight: 96, padding: 14, gap: 6, borderRadius: radius.lg, backgroundColor: t.surface, borderWidth: 1, borderColor: best != null ? t.primary : t.hairline }}>
              <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 6 }}>
                <Text style={{ flex: 1, fontFamily: fonts.bodyBold, fontSize: fs.btn, lineHeight: 20, color: t.text }}>{x.title}</Text>
                {best != null ? <View style={{ width: 22, height: 22, borderRadius: 11, backgroundColor: t.primary, alignItems: 'center', justifyContent: 'center' }}><Icon name="check" size={12} color={t.onPrimary} stroke={3} /></View> : null}
              </View>
              {ex ? <Text accessibilityLanguage="fr-FR" style={{ fontFamily: fonts.displayItalic, fontSize: fs.md, color: t.text2 }}>{ex.w}</Text> : null}
              {best != null ? <Text style={[{ fontFamily: fonts.bodySemi, fontSize: fs.xs, color: t.text2 }, tnum]}>Última nota: {best}</Text> : null}
            </Tap>
          );
        })}
      </View>

      {/* 7.2: "Conversa com o Canard" como card de destaque com o mascote — é o recurso de IA e precisa se vender. */}
      <Section title="Conversa com o Canard" />
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14, padding: 16, marginBottom: 16, borderRadius: radius.xl, backgroundColor: t.primarySoft }}>
        <Duck head mood="speak" size={40} />
        <View style={{ flex: 1, gap: 6 }}>
          <Text style={{ fontFamily: fonts.display, fontSize: fs.lg, lineHeight: 26, color: t.text }}>Converse de verdade</Text>
          <T v="small" color={t.text}>Situações reais: você fala, o Canard responde e corrige com gentileza.</T>
          <FeatureSeal needsAi style={{ alignSelf: 'flex-start' }} />
        </View>
      </View>
      <TierTabs tiers={SC_TIERS} value={scTier} onChange={setScTier} counts={Object.fromEntries(SC_TIERS.map((x) => [x.id, SCENARIOS.filter((s) => tierOf(s.level).id === x.id).length]))} />
      <View style={{ height: 8 }} />
      {/* Uma cena por cartão, deslizando para o lado */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginHorizontal: -20 }} contentContainerStyle={{ paddingHorizontal: 20, gap: 12 }}>
      {scList.map((s) => {
        const open = levelOpen(s.level, state);
        return (
          <Tap key={s.id} scaleTo={0.97} accessibilityLabel={`${s.title}, nível ${s.level}${open ? '' : ', bloqueada'}`} onPress={() => (!open ? toast(`Libera no nível ${unlockAt(s.level)}`) : !ai ? router.push('/ia') : router.push({ pathname: '/conversation/[id]', params: { id: s.id } }))} style={{ ...elevation(t, 1), width: 196, minHeight: 196, padding: 16, borderRadius: radius.lg, backgroundColor: t.surface, gap: 12 }}>
            <View style={{ flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between' }}>
              <View style={{ opacity: open ? 1 : 0.45 }}><MotifIcon name={artFor(s).motif} size={56} plate /></View>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 9, height: 26, borderRadius: 13, backgroundColor: open ? t.skySoft : t.surface2 }}>
                {open ? null : <Icon name="lock" size={12} color={t.text3} />}
                <Text style={{ fontFamily: fonts.bodyHeavy, fontSize: fs.xs, color: open ? t.link : t.text3 }}>{s.level}</Text>
              </View>
            </View>
            <View style={{ gap: 4 }}>
              <Text numberOfLines={2} style={{ fontFamily: fonts.display, fontSize: fs.lg, lineHeight: 24, color: open ? t.text : t.text3 }}>{s.title}</Text>
              <Text numberOfLines={3} style={{ fontFamily: fonts.bodySemi, fontSize: fs.meta, lineHeight: 18, color: t.text3 }}>{s.goal}</Text>
            </View>
          </Tap>
        );
      })}
      </ScrollView>
    </ScrollView>
  );
}

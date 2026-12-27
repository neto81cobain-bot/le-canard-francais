import React, { useState } from 'react';
import { View, Text, ScrollView, Pressable } from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useStore } from '../../store';
import { useTheme, fonts, radius, tnum, fs } from '../../theme';
import { T, ProgressBar, Section, Row, Button, Sheet } from '../../components/ui';
import PhotoSheet from '../../components/PhotoSheet';
import SkillHistory from '../../components/SkillHistory';
import RuleStats from '../../components/RuleStats';
import Certificates from '../../components/Certificates';
import { avatarOf } from '../../services/photo';
import Icon from '../../components/Icon';
import { TactileActionButton } from '../../components/kit';
import { MilestoneCard, SundayCard } from '../../components/Home';
import { WeeklySummaryCard, WeeklyPlanCard } from '../../components/Weekly';
import { DuckAvatar } from '../../components/Duck';
import { DeskHost, Seals, StampCard, WeekStrip } from '../../components/ProfileDesk';
import { MotifIcon } from '../../components/art/illustration';
import { levelInfo, ACHIEVEMENTS, LEAGUES, weeklyChallenge } from '../../store/logic';
import { UNITS } from '../../content';
import { pl } from '../../services/plural';

export default function Profile() {
  const { state } = useStore();
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const lvl = levelInfo(state.xp);
  const cefr = UNITS[Math.min(UNITS.length, state.unlockedUnit) - 1]?.level || 'A1';
  const [photoOpen, setPhotoOpen] = useState(false);
  const recent = Object.entries(state.achievements).sort((a, b) => b[1] - a[1]).slice(0, 4).map(([id]) => ACHIEVEMENTS.find((a) => a.id === id)).filter(Boolean);
  // Metadado nunca trunca (6.5): data curta "dez/2026".
  const joined = state.profile.joinedAt ? (() => { const d = new Date(state.profile.joinedAt); return `${d.toLocaleDateString('pt-BR', { month: 'short' }).replace('.', '')}/${d.getFullYear()}`; })() : '';
  const [explain, setExplain] = useState(null);
  const fresh = !state.xp && !Object.values(state.lessons).some((l) => l.done);
  const doneLessons = Object.values(state.lessons).filter((l) => l.done).length;

  return (
    <ScrollView style={{ flex: 1, backgroundColor: t.bg }} contentContainerStyle={{ paddingBottom: 50 }}>
      {/* A MESA DO ALUNO: o pato recebe pelo nome; nível, liga e data são selos, não metadado espremido. */}
      <View style={{ paddingTop: insets.top + 8, paddingHorizontal: 20, gap: 14 }}>
        <DeskHost name={state.profile.name || 'mon ami'} right={(
          <View style={{ marginRight: -12 }}>
            <Pressable onPress={() => router.push('/settings')} style={{ width: 48, height: 48, alignItems: 'center', justifyContent: 'center' }} accessibilityRole="button" accessibilityLabel="Configurações">
              <Icon name="gear" size={22} color={t.text2} />
            </Pressable>
            {avatarOf(state) ? (
              <Pressable onPress={() => setPhotoOpen(true)} style={{ width: 48, height: 48, alignItems: 'center', justifyContent: 'center' }} accessibilityRole="button" accessibilityLabel="Trocar foto">
                <DuckAvatar size={40} photo={avatarOf(state)} />
              </Pressable>
            ) : null}
          </View>
        )} />
        <Seals items={[`${cefr} · ${lvl.name}`, `Liga ${LEAGUES[state.league.tier].name}`, joined ? `Desde ${joined}` : null].filter(Boolean)} />
        {fresh ? null : (
          <View style={{ gap: 6 }}>
            <ProgressBar value={lvl.progress} height={8} color={t.xp} />
            <Text style={[{ fontFamily: fonts.bodySemi, fontSize: fs.meta, color: t.text2 }, tnum]}>{lvl.next ? `Faltam ${lvl.toNext.toLocaleString('pt-BR')} XP para ${lvl.next.name}` : 'Nível máximo'}</Text>
          </View>
        )}
      </View>

      <View style={{ paddingHorizontal: 20 }}>
        {fresh ? (
          // 6.5: perfil zerado não é relatório de zeros — mascote, convite e uma ação. Números aparecem depois da 1ª lição.
          // Vazio convida: pato fora de cartão (128dp), título serifado, um porquê e o botão rouge.
          <View style={{ marginTop: 24, gap: 12 }}>
            <Text accessibilityRole="header" style={{ fontFamily: fonts.display, fontSize: fs.xl, lineHeight: 30, color: t.text }}>Sua primeira lição te espera</Text>
            <T v="body" color={t.text2}>Os carimbos de dias, XP e lições entram nesta mesa quando você terminar.</T>
            <TactileActionButton title="Começar a primeira lição" icon="play" onPress={() => router.push('/(tabs)')} style={{ marginTop: 4 }} />
          </View>
        ) : (
        <>
        <StampCard style={{ marginTop: 16 }} onPress={setExplain} items={[
          { id: 'streak', value: state.streak.count, label: state.streak.count === 1 ? 'dia\nseguido' : 'dias\nseguidos', color: t.xpText },
          { id: 'xp', value: state.xp.toLocaleString('pt-BR'), label: 'XP', color: t.xpText },
          { id: 'lessons', value: doneLessons, label: doneLessons === 1 ? 'lição' : 'lições', color: t.link },
        ].filter((x) => x.value && x.value !== '0')} />
        </>
        )}
        <Sheet visible={!!explain} onClose={() => setExplain(null)} title={{ streak: 'Dias seguidos', xp: 'XP', euros: 'Euros', lessons: 'Lições', words: 'Palavras' }[explain] || ''}>
          <T v="body">{{
            streak: 'Dias seguidos com pelo menos uma lição ou treino que bate a meta. Um croissant da loja protege um dia sem estudo.',
            xp: 'Seus pontos de progresso. Só sobem: cada lição e treino rende XP, que move a meta do dia, o nível e a divisão no Clube.',
            euros: 'A moeda do app. Você ganha euros em missões, baús e conquistas, e gasta na Loja do Canard: croissant para proteger a ofensiva e roupinhas para o pato.',
            lessons: 'Lições concluídas na trilha. Cada unidade termina com um teste; com 80% você libera a próxima.',
            words: 'Palavras que você já viu nas lições. Elas ficam em Minhas palavras, com áudio, e voltam na revisão na hora certa.',
          }[explain] || ''}</T>
          {explain === 'euros' ? <Button title="Abrir a loja" onPress={() => { setExplain(null); router.push('/shop'); }} style={{ marginTop: 16 }} /> : null}
          {explain === 'words' ? <Button title="Ver Minhas palavras" variant="secondary" onPress={() => { setExplain(null); router.push('/dictionary'); }} style={{ marginTop: 16 }} /> : null}
        </Sheet>

        {!fresh ? (
        <>
        {/* A jornada mora no Perfil: o próximo marco, o plano e o resumo da semana (vieram da aba Aprender). */}
        {/* O ponto rouge do Perfil: a ação principal da tela (continuar a jornada), uma só. */}
        <TactileActionButton title="Continuar de onde parei" icon="play" onPress={() => router.push('/(tabs)')} style={{ marginTop: 20 }} />
        <WeekStrip history={state.history} style={{ marginTop: 24 }} />
        <MilestoneCard style={{ marginTop: 24 }} />
        <SundayCard style={{ marginTop: 16 }} />
        <WeeklyPlanCard style={{ marginTop: 24 }} />
        </>
        ) : null}

        {/* CLUBE (cap. 2G): saiu da barra de abas e mora aqui — divisão, semana e amigos a um toque. */}
        <Section title="Clube" />
        <Pressable onPress={() => router.push('/(tabs)/liga')} accessibilityRole="button" accessibilityLabel={`Clube: Liga ${LEAGUES[state.league.tier].name}, ${state.week?.xp || 0} XP nesta semana. Abrir`}
          style={{ flexDirection: 'row', alignItems: 'center', gap: 14, minHeight: 64, padding: 16, borderRadius: radius.lg, backgroundColor: t.surface, borderWidth: 1, borderColor: t.hairline }}>
          <MotifIcon name="medal" size={44} plate />
          <View style={{ flex: 1 }}>
            <T v="bodyBold">Liga {LEAGUES[state.league.tier].name}</T>
            <T v="small" color={t.text2}>{state.week?.xp ? `${state.week.xp} XP nesta semana · ranking, amigos e conquistas` : 'Ranking da semana, amigos e conquistas'}</T>
          </View>
          <Icon name="chevron" size={18} color={t.text3} />
        </Pressable>

        {/* SEMANA + MEDALHAS */}
        {state.week?.xp || state.week?.correct ? (
          <WeeklySummaryCard week={state.week} title="Resumo da semana" style={{ marginTop: 40 }} />
        ) : null}
        {Object.keys(state.medals || {}).length ? (
          <View style={{ marginTop: 32 }}>
            <T v="label">Medalhas semanais</T>
            {Object.entries(state.medals).sort((a, b) => (a[0] < b[0] ? 1 : -1)).map(([wk], i, arr) => {
              const c = weeklyChallenge(wk);
              return (
                <View key={wk} style={{ flexDirection: 'row', alignItems: 'center', gap: 16, minHeight: 44, borderBottomWidth: i === arr.length - 1 ? 0 : 1, borderBottomColor: t.border }}>
                  <Icon name="medal" size={18} color={t.text2} />
                  <T v="body" style={{ flex: 1 }}>{c.title}</T>
                  <T v="caption" style={tnum}>{/^\d{4}-W\d+$/.test(wk) ? `Semana ${parseInt(wk.split('-W')[1], 10)} · ${wk.slice(0, 4)}` : wk}</T>
                </View>
              );
            })}
          </View>
        ) : null}

        <Section title="Certificados" />
        <Certificates />

        {/* Evolução só aparece com 2+ semanas de dados (antes era um gráfico vazio); "onde você mais erra" só com
            erros registrados. O gráfico "XP nos últimos 7 dias" saiu: repetia o "Você vs. semana passada" do Clube. */}
        {[...(state.weeks || []), state.week].filter((w) => w && (w.xp || w.correct)).length >= 2 ? (
          <>
            <Section title="Evolução por habilidade" />
            <SkillHistory />
          </>
        ) : null}
        <RuleStats style={{ marginTop: 32 }} hideEmpty />

        {/* CONQUISTAS */}
        <Section title="Conquistas recentes" action="Ver todas" onAction={() => router.push('/(tabs)/liga')} />
        {recent.length ? (
          recent.map((a, i) => (
            <View key={a.id} style={{ flexDirection: 'row', alignItems: 'center', gap: 16, minHeight: 48, borderBottomWidth: i === recent.length - 1 ? 0 : 1, borderBottomColor: t.border }}>
              <Icon name="medal" size={20} color={t.primary} />
              <T v="body" style={{ flex: 1 }}>{a.title}</T>
            </View>
          ))
        ) : (
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 16 }}>
            <MotifIcon name="medal" size={44} plate />
            <T v="body" color={t.text2} style={{ flex: 1 }}>A primeira medalha sai com a sua primeira lição.</T>
          </View>
        )}

        {/* MENU */}
        <View style={{ marginTop: 40, borderTopWidth: 1, borderTopColor: t.border, marginHorizontal: -16 }}>
          <Row art={<MotifIcon name="bag" size={28} plate={false} />} title="Loja do Canard" subtitle={`Você tem ${state.coins} euros`} onPress={() => router.push('/shop')} />
          <Row art={<MotifIcon name="key" size={28} plate={false} />} title="Configurações" subtitle="Conta, meta, lembretes, aparência" onPress={() => router.push('/settings')} last />
        </View>
      </View>
      <PhotoSheet visible={photoOpen} onClose={() => setPhotoOpen(false)} />
    </ScrollView>
  );
}

import React, { useMemo, useState } from 'react';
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
import Duck, { DuckAvatar, autoMood } from '../../components/Duck';
import { levelInfo, ACHIEVEMENTS, LEAGUES, goalXP, weeklyChallenge } from '../../store/logic';
import { lastNDays } from '../../store/dates';
import { UNITS } from '../../content';
import { pl } from '../../services/plural';

export default function Profile() {
  const { state } = useStore();
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const lvl = levelInfo(state.xp);
  const cefr = UNITS[Math.min(UNITS.length, state.unlockedUnit) - 1]?.level || 'A1';
  const days84 = useMemo(() => lastNDays(84), [state.history]);
  const active84 = days84.filter((d) => (state.history[d] || 0) > 0).length;
  const [photoOpen, setPhotoOpen] = useState(false);
  const goal = goalXP(state.profile.dailyMinutes);
  const recent = Object.entries(state.achievements).sort((a, b) => b[1] - a[1]).slice(0, 4).map(([id]) => ACHIEVEMENTS.find((a) => a.id === id)).filter(Boolean);
  // Metadado nunca trunca (6.5): data curta "dez/2026".
  const joined = state.profile.joinedAt ? (() => { const d = new Date(state.profile.joinedAt); return `${d.toLocaleDateString('pt-BR', { month: 'short' }).replace('.', '')}/${d.getFullYear()}`; })() : '';
  const [explain, setExplain] = useState(null);
  const fresh = !state.xp && !Object.values(state.lessons).some((l) => l.done);
  const totalLessons = UNITS.reduce((s, u) => s + u.lessons.length, 0);
  const doneLessons = Object.values(state.lessons).filter((l) => l.done).length;

  const inkAt = (o) => `rgba(${t.inkRgb},${o})`;
  return (
    <ScrollView style={{ flex: 1, backgroundColor: t.bg }} contentContainerStyle={{ paddingBottom: 50 }}>
      {/* CABEÇALHO: sem faixa colorida, a foto e o nome bastam */}
      <View style={{ paddingTop: insets.top + 8, paddingHorizontal: 20 }}>
        <View style={{ flexDirection: 'row', justifyContent: 'flex-end' }}>
          <Pressable onPress={() => router.push('/settings')} hitSlop={6} style={{ width: 48, height: 48, alignItems: 'center', justifyContent: 'center', marginRight: -12 }} accessibilityRole="button" accessibilityLabel="Configurações">
            <Icon name="gear" size={22} color={t.text2} />
          </Pressable>
        </View>
        {/* Topo como passe do café: selo do pato de óculos (40dp), nome em Fraunces itálico 40, título do nível e
            barra âmbar até o próximo. */}
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
          <Pressable onPress={() => setPhotoOpen(true)} accessibilityRole="button" accessibilityLabel="Trocar foto">
            <DuckAvatar size={40} photo={avatarOf(state)} mood={autoMood('happy', state)} />
          </Pressable>
          <View style={{ flex: 1, minWidth: 0 }}>
            <Text accessibilityRole="header" numberOfLines={2} style={{ fontFamily: fonts.displayItalic, fontSize: fs.big, lineHeight: 46, letterSpacing: -0.6, color: t.text }}>{state.profile.name || 'Aluno'}</Text>
            <Text style={[{ fontFamily: fonts.body, fontSize: fs.meta, color: t.text3 }, tnum]}>{cefr} · {lvl.name} · Liga {LEAGUES[state.league.tier].name}{joined ? ` · desde ${joined}` : ''}</Text>
          </View>
        </View>
        <ProgressBar value={lvl.progress} height={8} color={t.xp} style={{ marginTop: 14 }} />
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 6 }}>
          <Text style={[{ fontFamily: fonts.body, fontSize: fs.xs, color: t.text3 }, tnum]}>{lvl.next ? `${lvl.toNext} XP para ${lvl.next.name}` : 'Nível máximo'}</Text>
          {state.xp ? <Text style={[{ fontFamily: fonts.bodySemi, fontSize: fs.xs, color: t.xpText }, tnum]}>{state.xp.toLocaleString('pt-BR')} XP</Text> : null}
        </View>
      </View>

      <View style={{ paddingHorizontal: 20 }}>
        {fresh ? (
          // 6.5: perfil zerado não é relatório de zeros — mascote, convite e uma ação. Números aparecem depois da 1ª lição.
          // Vazio convida: pato fora de cartão (128dp), título serifado, um porquê e o botão rouge.
          <View style={{ marginTop: 24, alignItems: 'center', gap: 12, paddingHorizontal: 8 }}>
            <Duck mood="host" size={128} />
            <Text accessibilityRole="header" style={{ fontFamily: fonts.display, fontSize: fs.xl, lineHeight: 30, color: t.text, textAlign: 'center' }}>Sua primeira lição te espera</Text>
            <T v="small" center>Seus dias seguidos, palavras e conquistas aparecem aqui assim que você terminar a primeira lição.</T>
            <Button title="Começar a primeira lição" onPress={() => router.push('/(tabs)')} style={{ alignSelf: 'stretch' }} />
          </View>
        ) : (
        <>
        {/* Régua de conquistas: ofensiva e XP em destaque âmbar (32), lições e palavras em tinta. Zero sai da régua
            até existir. O toque explica cada número. */}
        <View style={{ marginTop: 20, flexDirection: 'row', paddingVertical: 12, borderTopWidth: 1, borderBottomWidth: 1, borderColor: t.border }}>
          {[
            ['streak', state.streak.count, state.streak.count === 1 ? 'dia seguido' : 'dias seguidos', true],
            ['xp', state.xp, 'XP', true],
            ['lessons', doneLessons, `de ${pl(totalLessons, 'lição', 'lições')}`],
            ['words', Object.keys(state.words).length, 'palavras'],
          ].filter(([, v]) => v > 0).map(([id, v, l, hot], i) => (
            <Pressable key={id} onPress={() => setExplain(id)} accessibilityRole="button" accessibilityLabel={`${v} ${l}. Toque para entender`} style={{ flex: 1, alignItems: 'center', minHeight: 48, justifyContent: 'center', borderLeftWidth: i ? 1 : 0, borderLeftColor: t.border }}>
              <Text adjustsFontSizeToFit numberOfLines={1} style={[hot ? { fontFamily: fonts.display, fontSize: fs.xxl, lineHeight: 38, color: t.xpText } : { fontFamily: fonts.bodyBold, fontSize: fs.read, lineHeight: 24, color: t.text }, tnum]}>{Number(v).toLocaleString('pt-BR')}</Text>
              <Text style={{ fontFamily: fonts.body, fontSize: fs.xs, color: t.text2, textAlign: 'center' }}>{l}</Text>
            </Pressable>
          ))}
        </View>
        <Text style={[{ fontFamily: fonts.body, fontSize: fs.xs, color: t.text2, marginTop: 6 }, tnum]}>Recorde de ofensiva: {pl(state.streak.best || 0, 'dia', 'dias')}</Text>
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
        <MilestoneCard style={{ marginTop: 24 }} />
        <SundayCard style={{ marginTop: 16 }} />
        <WeeklyPlanCard style={{ marginTop: 24 }} />

        {/* 5.10: fica a grade de 12 semanas (compacta, estilo contribuições); o calendário mensal saiu. */}
        <T v="label" style={[{ marginTop: 24 }, tnum]}>{pl(active84, 'dia ativo', 'dias ativos')} nas últimas 12 semanas</T>
        <View style={{ flexDirection: 'row', gap: 3, marginTop: 8 }}>
          {Array.from({ length: 12 }).map((_, w) => (
            <View key={w} style={{ flex: 1, gap: 3 }}>
              {days84.slice(w * 7, w * 7 + 7).map((d) => {
                const xp = state.history[d] || 0;
                const lv = xp <= 0 ? 0 : xp < goal / 2 ? 1 : xp < goal ? 2 : xp < goal * 2 ? 3 : 4;
                const bg = [t.surface2, inkAt(0.2), inkAt(0.4), inkAt(0.65), inkAt(0.9)][lv];
                return <View key={d} style={{ aspectRatio: 1, borderRadius: 2, backgroundColor: bg }} />;
              })}
            </View>
          ))}
        </View>
        <T v="caption" style={{ marginTop: 8 }}>Mais escuro = mais XP no dia · cada quadrado é um dia</T>
        </>
        ) : null}

        {/* CLUBE (cap. 2G): saiu da barra de abas e mora aqui — divisão, semana e amigos a um toque. */}
        <Section title="Clube" />
        <Pressable onPress={() => router.push('/(tabs)/liga')} accessibilityRole="button" accessibilityLabel={`Clube: Liga ${LEAGUES[state.league.tier].name}, ${state.week?.xp || 0} XP nesta semana. Abrir`}
          style={{ flexDirection: 'row', alignItems: 'center', gap: 14, minHeight: 64, padding: 16, borderRadius: radius.lg, backgroundColor: t.surface, borderWidth: 1, borderColor: t.hairline }}>
          <Icon name="trophy" size={24} color={t.primary} />
          <View style={{ flex: 1 }}>
            <T v="bodyBold">Liga {LEAGUES[state.league.tier].name}</T>
            <T v="small" color={t.text2}>{state.week?.xp ? `${state.week.xp} XP nesta semana · ranking, amigos e conquistas` : 'Ranking da semana, amigos e conquistas'}</T>
          </View>
          <Icon name="chevron" size={18} color={t.text3} />
        </Pressable>

        {/* SEMANA + MEDALHAS */}
        {state.week?.xp || state.week?.correct ? (
          <WeeklySummaryCard week={state.week} title="Sua semana até agora" style={{ marginTop: 40 }} />
        ) : null}
        {Object.keys(state.medals || {}).length ? (
          <View style={{ marginTop: 32 }}>
            <T v="label">Medalhas semanais</T>
            {Object.entries(state.medals).sort((a, b) => (a[0] < b[0] ? 1 : -1)).map(([wk], i, arr) => {
              const c = weeklyChallenge(wk);
              return (
                <View key={wk} style={{ flexDirection: 'row', alignItems: 'center', gap: 16, minHeight: 44, borderBottomWidth: i === arr.length - 1 ? 0 : 1, borderBottomColor: t.border }}>
                  <Icon name="medal" size={18} color={t.text2} />
                  <T v="body" style={{ flex: 1 }} numberOfLines={2}>{c.title}</T>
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
            <Duck head mood="think" size={40} />
            <T v="small" style={{ flex: 1 }}>Complete sua primeira lição para ganhar a primeira conquista.</T>
          </View>
        )}

        {/* MENU */}
        <View style={{ marginTop: 40, borderTopWidth: 1, borderTopColor: t.border, marginHorizontal: -16 }}>
          <Row icon="shop" title="Loja do Canard" subtitle={`Você tem ${state.coins} euros`} onPress={() => router.push('/shop')} />
          <Row icon="gear" title="Configurações" subtitle="Conta, meta, lembretes, aparência" onPress={() => router.push('/settings')} />
          <Row icon="heart" title="Apoiar o projeto" subtitle="Ajude com um PIX de qualquer valor" onPress={() => router.push('/support')} last />
        </View>
      </View>
      <PhotoSheet visible={photoOpen} onClose={() => setPhotoOpen(false)} />
    </ScrollView>
  );
}

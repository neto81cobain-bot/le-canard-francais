import React, { useMemo, useState } from 'react';
import { View, Text, ScrollView, Pressable } from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useStore } from '../../store';
import { useTheme, fonts, radius, tnum } from '../../theme';
import { T, Stat, ProgressBar, Section, Row, Button } from '../../components/ui';
import { WeeklySummaryCard } from '../../components/Weekly';
import PhotoSheet from '../../components/PhotoSheet';
import SkillHistory from '../../components/SkillHistory';
import RuleStats from '../../components/RuleStats';
import Certificates from '../../components/Certificates';
import { avatarOf } from '../../services/photo';
import { weeklyChallenge } from '../../store/logic';
import { toast } from '../../services/dialog';
import Icon from '../../components/Icon';
import Duck, { DuckAvatar, autoMood } from '../../components/Duck';
import { levelInfo, ACHIEVEMENTS, LEAGUES, goalXP } from '../../store/logic';
import { lastNDays, weekdayOf, weekdayShort, dayKey } from '../../store/dates';
import { UNITS } from '../../content';

export default function Profile() {
  const { state } = useStore();
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const lvl = levelInfo(state.xp);
  const cefr = UNITS[Math.min(UNITS.length, state.unlockedUnit) - 1]?.level || 'A1';
  const days35 = useMemo(() => lastNDays(35), [state.history]);
  const days84 = useMemo(() => lastNDays(84), [state.history]);
  const active84 = days84.filter((d) => (state.history[d] || 0) > 0).length;
  const { actions } = useStore();
  const [photoOpen, setPhotoOpen] = useState(false);
  const days7 = useMemo(() => lastNDays(7), [state.history]);
  const maxXP = Math.max(20, ...days7.map((d) => state.history[d] || 0));
  const goal = goalXP(state.profile.dailyMinutes);
  const recent = Object.entries(state.achievements).sort((a, b) => b[1] - a[1]).slice(0, 4).map(([id]) => ACHIEVEMENTS.find((a) => a.id === id)).filter(Boolean);
  const joined = state.profile.joinedAt ? new Date(state.profile.joinedAt).toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' }) : '';
  const totalLessons = UNITS.reduce((s, u) => s + u.lessons.length, 0);
  const doneLessons = Object.values(state.lessons).filter((l) => l.done).length;

  const inkAt = (o) => (t.mode === 'dark' ? `rgba(91,130,255,${o})` : `rgba(47,91,234,${o})`);
  return (
    <ScrollView style={{ flex: 1, backgroundColor: t.bg }} contentContainerStyle={{ paddingBottom: 50 }}>
      {/* CABEÇALHO: sem faixa colorida, a foto e o nome bastam */}
      <View style={{ paddingTop: insets.top + 8, paddingHorizontal: 20 }}>
        <View style={{ flexDirection: 'row', justifyContent: 'flex-end' }}>
          <Pressable onPress={() => router.push('/settings')} hitSlop={6} style={{ width: 48, height: 48, alignItems: 'center', justifyContent: 'center', marginRight: -12 }} accessibilityRole="button" accessibilityLabel="Configurações">
            <Icon name="gear" size={22} color={t.text2} />
          </Pressable>
        </View>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 16 }}>
          <Pressable onPress={() => setPhotoOpen(true)} accessibilityRole="button" accessibilityLabel="Trocar foto">
            <DuckAvatar size={80} photo={avatarOf(state)} mood={autoMood('happy', state)} />
          </Pressable>
          <View style={{ flex: 1, gap: 2 }}>
            <T v="h1" numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.7}>{state.profile.name || 'Aluno'}</T>
            <T v="small">Nível {cefr} · Liga {LEAGUES[state.league.tier].name}</T>
            {joined ? <T v="caption">Estudando desde {joined}</T> : null}
          </View>
        </View>
      </View>

      <View style={{ paddingHorizontal: 20 }}>
        {/* NÍVEL */}
        <View style={{ marginTop: 28, gap: 10, padding: 20, borderRadius: radius.lg, backgroundColor: t.surface }}>
          <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 8 }}>
            <T v="h3" style={{ flex: 1 }}>{lvl.name} <Text style={{ fontFamily: fonts.bodySemi, color: t.text3, fontSize: 14 }}>· {lvl.pt}</Text></T>
            <Text style={[{ fontFamily: fonts.bodyBold, fontSize: 16, color: t.text }, tnum]}>{state.xp} XP</Text>
          </View>
          <ProgressBar value={lvl.progress} />
          <T v="small" style={tnum}>{lvl.next ? `${lvl.toNext} XP para ${lvl.next.name}` : 'Nível máximo'}</T>
        </View>

        {/* NÚMEROS: tipografia, sem caixas */}
        {/* Ofensiva em destaque (azul noite) e os outros números numa linha só: nada de grade de blocos iguais */}
        <View style={{ marginTop: 20, padding: 20, borderRadius: radius.xl, backgroundColor: t.hero, flexDirection: 'row', alignItems: 'center', gap: 16 }}>
          <Icon name="flame" size={44} color={t.streak} fill={t.streak} stroke={1.6} />
          <View style={{ flex: 1 }}>
            <Text style={[{ fontFamily: fonts.display, fontSize: 34, lineHeight: 40, color: t.heroText }, tnum]}>{state.streak.count} {state.streak.count === 1 ? 'dia' : 'dias'}</Text>
            <Text style={[{ fontFamily: fonts.bodySemi, fontSize: 14, color: t.heroText2 }, tnum]}>de ofensiva · recorde {state.streak.best}</Text>
          </View>
          <View style={{ alignItems: 'flex-end' }}>
            <Text style={[{ fontFamily: fonts.display, fontSize: 22, lineHeight: 28, color: t.heroText }, tnum]}>{state.coins}</Text>
            <Text style={{ fontFamily: fonts.bodySemi, fontSize: 13, color: t.heroText2 }}>euros</Text>
          </View>
        </View>
        <View style={{ marginTop: 10, flexDirection: 'row', paddingVertical: 16, borderRadius: radius.lg, backgroundColor: t.surface }}>
          {[
            [`${doneLessons}`, `de ${totalLessons} lições`],
            [Object.keys(state.words).length, 'palavras'],
            [state.stats.minutes, 'minutos'],
          ].map(([v, l], i) => (
            <View key={l} style={{ flex: 1, alignItems: 'center', borderLeftWidth: i ? 1 : 0, borderLeftColor: t.border }}>
              <Text style={[{ fontFamily: fonts.display, fontSize: 22, lineHeight: 28, color: t.text }, tnum]}>{v}</Text>
              <T v="caption">{l}</T>
            </View>
          ))}
        </View>

        {/* CALENDÁRIO */}
        <Section title="Calendário de streak" />
        <View style={{ flexDirection: 'row', marginBottom: 8 }}>
          {[0, 1, 2, 3, 4, 5, 6].map((d) => <Text key={d} style={{ width: '14.28%', textAlign: 'center', fontFamily: fonts.bodyBold, fontSize: 12, color: t.text3 }}>{weekdayShort[(weekdayOf(days35[0]) + d) % 7]}</Text>)}
        </View>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', rowGap: 8 }}>
          {days35.map((d) => {
            const xp = state.history[d] || 0;
            const hit = xp >= goal;
            const frozen = (state.streak.frozenDays || []).includes(d);
            const today = d === dayKey();
            return (
              <View key={d} style={{ width: '14.28%', alignItems: 'center' }}>
                <View style={{ width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center', backgroundColor: hit ? t.ink : xp > 0 ? t.surface2 : 'transparent', borderWidth: today ? 1.5 : 0, borderColor: t.ink }}>
                  {frozen && !hit ? <Text style={{ fontSize: 14 }}>🥐</Text> : <Text style={[{ fontFamily: fonts.bodyBold, fontSize: 12, color: hit ? t.onPrimary : xp > 0 ? t.text : t.text3 }, tnum]}>{parseInt(d.slice(-2), 10)}</Text>}
                </View>
              </View>
            );
          })}
        </View>
        <T v="caption" style={{ marginTop: 12 }}>Preenchido: meta cumprida · 🥐 protegido ({state.streak.freezes || 0} de reserva)</T>

        <T v="label" style={[{ marginTop: 24 }, tnum]}>Últimas 12 semanas · {active84} dias ativos</T>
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
        <Button
          title={`Comprar croissant de reserva · 60 euros (você tem ${state.coins})`}
          small
          variant="secondary"
          style={{ marginTop: 16 }}
          disabled={state.coins < 60 || (state.streak.freezes || 0) >= 3}
          onPress={() => { actions.buyFreeze(60); toast('Croissant guardado. Seu streak está protegido por 1 dia.'); }}
        />
        {(state.streak.freezes || 0) >= 3 ? <T v="caption" style={{ marginTop: 4 }}>Máximo de 3 croissants guardados.</T> : null}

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
                  <T v="body" style={{ flex: 1 }} numberOfLines={1}>{c.title}</T>
                  <T v="caption" style={tnum}>{wk}</T>
                </View>
              );
            })}
          </View>
        ) : null}

        <Section title="Certificados" />
        <Certificates />

        <Section title="Evolução por habilidade" />
        <SkillHistory />
        <RuleStats style={{ marginTop: 24 }} />

        {/* GRÁFICO */}
        <Section title="XP nos últimos 7 dias" />
        <View style={{ flexDirection: 'row', alignItems: 'flex-end', height: 130, gap: 12 }}>
          {days7.map((d) => {
            const xp = state.history[d] || 0;
            return (
              <View key={d} style={{ flex: 1, alignItems: 'center', gap: 6 }}>
                <Text style={[{ fontFamily: fonts.bodyBold, fontSize: 12, color: t.text2 }, tnum]}>{xp || ''}</Text>
                <View style={{ width: '100%', height: Math.max(2, (xp / maxXP) * 90), borderRadius: 2, backgroundColor: xp >= goal ? t.ink : xp ? inkAt(0.35) : t.surface2 }} />
                <Text style={{ fontFamily: fonts.bodyBold, fontSize: 12, color: d === dayKey() ? t.text : t.text3 }}>{weekdayShort[weekdayOf(d)]}</Text>
              </View>
            );
          })}
        </View>
        <T v="caption" style={[{ marginTop: 12 }, tnum]}>Meta diária: {goal} XP ({state.profile.dailyMinutes} min)</T>

        {/* CONQUISTAS */}
        <Section title="Conquistas recentes" action="Ver todas" onAction={() => router.push('/(tabs)/liga')} />
        {recent.length ? (
          recent.map((a, i) => (
            <View key={a.id} style={{ flexDirection: 'row', alignItems: 'center', gap: 16, minHeight: 48, borderBottomWidth: i === recent.length - 1 ? 0 : 1, borderBottomColor: t.border }}>
              <Text style={{ fontSize: 20 }}>{a.emoji}</Text>
              <T v="body" style={{ flex: 1 }}>{a.title}</T>
            </View>
          ))
        ) : (
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 16 }}>
            <Duck mood="think" size={56} />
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

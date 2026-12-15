import React, { useMemo, useState } from 'react';
import { View, Text, ScrollView, Pressable } from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useStore } from '../../store';
import { useTheme, fonts, radius, tnum, elevation } from '../../theme';
import { T, Stat, ProgressBar, Section, Row, Button, Eyebrow, IconTile } from '../../components/ui';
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

  const inkAt = (o) => `rgba(${t.inkRgb},${o})`;
  // Calendário de verdade: um mês por vez, semana começando no domingo, com setas para voltar.
  const [calBack, setCalBack] = useState(0);
  const cal = useMemo(() => {
    const now = new Date();
    const first = new Date(now.getFullYear(), now.getMonth() - calBack, 1);
    const daysIn = new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate();
    const pad = (n) => String(n).padStart(2, '0');
    const cells = Array.from({ length: first.getDay() }).map(() => null);
    for (let d = 1; d <= daysIn; d++) cells.push(`${first.getFullYear()}-${pad(first.getMonth() + 1)}-${pad(d)}`);
    while (cells.length % 7) cells.push(null);
    const name = first.toLocaleDateString('pt-BR', { month: 'long' });
    return { cells, title: `${name.charAt(0).toUpperCase()}${name.slice(1)} ${first.getFullYear()}`, hits: cells.filter((d) => d && (state.history[d] || 0) >= goal).length };
  }, [calBack, state.history, goal]);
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
        {/* Assinatura do Perfil: o título é tipografia, não cartão azul. O nome do nível em francês, grande, na cor
            de tinta; a barra até o próximo título logo abaixo (gradiente de meta). */}
        <View style={{ ...elevation(t, 1), marginTop: 20, padding: 22, gap: 6, borderRadius: radius.xl, backgroundColor: t.surface }}>
          <Eyebrow color={t.link}>Seu título</Eyebrow>
          <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 8, flexWrap: 'wrap' }}>
            <Text style={{ fontFamily: fonts.displayItalic, fontSize: 48, lineHeight: 56, letterSpacing: -1.2, color: t.ink }}>{lvl.name}</Text>
            <Text style={{ fontFamily: fonts.bodySemi, fontSize: 15, color: t.text3 }}>{lvl.pt}</Text>
          </View>
          <ProgressBar value={lvl.progress} height={8} style={{ marginTop: 6 }} />
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 4 }}>
            <Text style={[{ fontFamily: fonts.bodySemi, fontSize: 14, color: t.text2 }, tnum]}>{lvl.next ? `${lvl.toNext} XP para ` : 'Nível máximo'}{lvl.next ? <Text style={{ fontFamily: fonts.displayItalic, color: t.text }}>{lvl.next.name}</Text> : null}</Text>
            <Text style={[{ fontFamily: fonts.bodyBold, fontSize: 14, color: t.xp }, tnum]}>{state.xp} XP</Text>
          </View>
        </View>

        {/* NÚMEROS: tipografia, sem caixas */}
        {/* Ofensiva em destaque (azul noite) e os outros números numa linha só: nada de grade de blocos iguais */}
        <View style={{ ...elevation(t, 1), marginTop: 12, padding: 18, borderRadius: radius.lg, backgroundColor: t.surface, flexDirection: 'row', alignItems: 'center', gap: 14 }}>
          <IconTile icon="flame" size={52} tone="streak" />
          <View style={{ flex: 1 }}>
            <Text style={[{ fontFamily: fonts.display, fontSize: 24, lineHeight: 30, color: t.text }, tnum]}>{state.streak.count} {state.streak.count === 1 ? 'dia seguido' : 'dias seguidos'}</Text>
            <T v="caption" style={tnum}>Ofensiva · seu recorde é {state.streak.best}</T>
          </View>
        </View>
        {/* Carteira: os euros que você ganha nas lições e gasta na loja */}
        <Pressable onPress={() => router.push('/shop')} accessibilityRole="button" accessibilityLabel={`Carteira: ${state.coins} euros. Abrir a loja`} style={({ pressed }) => ({ ...elevation(t, 1), marginTop: 10, flexDirection: 'row', alignItems: 'center', gap: 14, padding: 16, borderRadius: radius.lg, backgroundColor: t.surface, opacity: pressed ? 0.85 : 1 })}>
          <View style={{ width: 52, height: 52, borderRadius: radius.md, backgroundColor: t.goldSoft, alignItems: 'center', justifyContent: 'center' }}>
            <Text style={{ fontFamily: fonts.display, fontSize: 22, color: t.goldText }}>€</Text>
          </View>
          <View style={{ flex: 1 }}>
            <Text style={[{ fontFamily: fonts.display, fontSize: 20, lineHeight: 26, color: t.text }, tnum]}>{state.coins} euros</Text>
            <T v="caption">Você ganha nas lições e gasta na Loja do Canard</T>
          </View>
          <Text style={{ fontFamily: fonts.bodyHeavy, fontSize: 14, color: t.link }}>Loja</Text>
          <Icon name="chevron" size={16} color={t.link} />
        </Pressable>
        <View style={{ ...elevation(t, 1), marginTop: 10, flexDirection: 'row', paddingVertical: 16, borderRadius: radius.lg, backgroundColor: t.surface }}>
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
        <View style={{ ...elevation(t, 1), marginTop: 20, padding: 16, paddingTop: 12, borderRadius: radius.xl, backgroundColor: t.surface }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 8 }}>
            <Pressable onPress={() => setCalBack(calBack + 1)} disabled={calBack >= 11} hitSlop={6} accessibilityRole="button" accessibilityLabel="Mês anterior" style={{ width: 44, height: 44, alignItems: 'center', justifyContent: 'center', opacity: calBack >= 11 ? 0.3 : 1, transform: [{ scaleX: -1 }] }}>
              <Icon name="chevron" size={20} color={t.text2} stroke={2.2} />
            </Pressable>
            <View style={{ flex: 1, alignItems: 'center' }}>
              <Text style={{ fontFamily: fonts.display, fontSize: 18, lineHeight: 24, color: t.text }}>{cal.title}</Text>
              <Text style={[{ fontFamily: fonts.bodySemi, fontSize: 13, color: t.text3 }, tnum]}>{cal.hits} {cal.hits === 1 ? 'dia' : 'dias'} com a meta cumprida</Text>
            </View>
            <Pressable onPress={() => setCalBack(calBack - 1)} disabled={calBack <= 0} hitSlop={6} accessibilityRole="button" accessibilityLabel="Próximo mês" style={{ width: 44, height: 44, alignItems: 'center', justifyContent: 'center', opacity: calBack <= 0 ? 0.3 : 1 }}>
              <Icon name="chevron" size={20} color={t.text2} stroke={2.2} />
            </Pressable>
          </View>
          <View style={{ flexDirection: 'row', marginBottom: 6 }}>
            {['D', 'S', 'T', 'Q', 'Q', 'S', 'S'].map((w, i) => <Text key={i} style={{ width: '14.28%', textAlign: 'center', fontFamily: fonts.bodyBold, fontSize: 12, color: t.text3 }}>{w}</Text>)}
          </View>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', rowGap: 6 }}>
            {cal.cells.map((d, i) => {
              if (!d) return <View key={'e' + i} style={{ width: '14.28%', height: 36 }} />;
              const xp = state.history[d] || 0;
              const hit = xp >= goal;
              const frozen = (state.streak.frozenDays || []).includes(d);
              const today = d === dayKey();
              const future = d > dayKey();
              return (
                <View key={d} accessible accessibilityLabel={`Dia ${parseInt(d.slice(-2), 10)}${today ? ', hoje' : ''}${hit ? ', meta cumprida' : frozen ? ', protegido por croissant' : xp > 0 ? `, ${xp} XP` : future ? '' : ', sem estudo'}`} style={{ width: '14.28%', alignItems: 'center' }}>
                  <View style={{ width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center', backgroundColor: hit ? t.ink : xp > 0 ? t.surface2 : 'transparent', borderWidth: today ? 2 : 0, borderColor: t.ink }}>
                    {frozen && !hit ? <Text style={{ fontSize: 14 }}>🥐</Text> : <Text style={[{ fontFamily: hit || today ? fonts.bodyHeavy : fonts.bodyBold, fontSize: 13, color: hit ? t.onInk : future ? t.borderStrong : xp > 0 || today ? t.text : t.text3 }, tnum]}>{parseInt(d.slice(-2), 10)}</Text>}
                  </View>
                </View>
              );
            })}
          </View>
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
          title="Comprar croissant · 60 euros"
          small
          variant="secondary"
          style={{ marginTop: 16 }}
          disabled={state.coins < 60 || (state.streak.freezes || 0) >= 3}
          onPress={() => { actions.buyFreeze(60); toast('Croissant guardado. Sua ofensiva está protegida por 1 dia.'); }}
        />
        <T v="caption" style={[{ marginTop: 4 }, tnum]}>{(state.streak.freezes || 0) >= 3 ? 'Máximo de 3 croissants guardados.' : state.coins < 60 ? `Você tem ${state.coins} euros. Faltam ${60 - state.coins} para o próximo croissant.` : `Você tem ${state.coins} euros.`}</T>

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
                  <T v="caption" style={tnum}>{/^\d{4}-W\d+$/.test(wk) ? `Semana ${parseInt(wk.split('-W')[1], 10)} · ${wk.slice(0, 4)}` : wk}</T>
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
              <View key={d} accessible accessibilityLabel={`${weekdayShort[weekdayOf(d)]}: ${xp} XP${xp >= goal ? ', meta cumprida' : ''}`} style={{ flex: 1, alignItems: 'center', gap: 6 }}>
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

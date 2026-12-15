import React, { useMemo, useState } from 'react';
import { View, Text, ScrollView, Pressable } from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useStore } from '../../store';
import { useTheme, fonts, radius, tnum, elevation } from '../../theme';
import { T, Stat, ProgressBar, Section, Row, Button, Eyebrow, IconTile, Waves } from '../../components/ui';
import { WeeklySummaryCard } from '../../components/Weekly';
import PhotoSheet from '../../components/PhotoSheet';
import SkillHistory from '../../components/SkillHistory';
import RuleStats from '../../components/RuleStats';
import Certificates from '../../components/Certificates';
import { avatarOf } from '../../services/photo';
import { weeklyChallenge } from '../../store/logic';
import { toast } from '../../services/dialog';
import Icon from '../../components/Icon';
import { TicketRow, SignLabel } from '../../components/Paris';
import { MilestoneCard, SundayCard } from '../../components/Home';
import { WeeklyPlanCard } from '../../components/Weekly';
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
        {/* Assinatura do Perfil: o passe de transporte do Le Canard. Foto, nome em letreiro, título e a barra
            até o próximo título, tudo num cartão do tamanho e da proporção de um passe de verdade. */}
        <View style={[{ borderRadius: 18, backgroundColor: t.hero, padding: 18, overflow: 'hidden', aspectRatio: 1.586, justifyContent: 'space-between' }, elevation(t, 2)]}>
          <Waves />
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
            <Text style={{ fontFamily: fonts.sign, fontSize: 16, letterSpacing: 2, color: t.heroText }}>PASSE · LE CANARD</Text>
            <View style={{ paddingHorizontal: 10, height: 26, borderRadius: 13, backgroundColor: t.heroText, justifyContent: 'center' }}>
              <Text style={[{ fontFamily: fonts.sign, fontSize: 15, letterSpacing: 1, color: t.hero }, tnum]}>NIVEAU {cefr}</Text>
            </View>
          </View>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
            <Pressable onPress={() => setPhotoOpen(true)} accessibilityRole="button" accessibilityLabel="Trocar foto" style={{ borderRadius: 14, borderWidth: 3, borderColor: t.heroText }}>
              <DuckAvatar size={72} photo={avatarOf(state)} mood={autoMood('happy', state)} />
            </Pressable>
            <View style={{ flex: 1, minWidth: 0 }}>
              <Text numberOfLines={1} style={{ fontFamily: fonts.sign, fontSize: 30, lineHeight: 34, letterSpacing: 0.4, color: t.heroText, textTransform: 'uppercase' }}>{state.profile.name || 'Aluno'}</Text>
              <Text numberOfLines={1} style={{ fontFamily: fonts.displayItalic, fontSize: 20, lineHeight: 26, color: t.heroText }}>{lvl.name} <Text style={{ fontFamily: fonts.bodySemi, fontSize: 14, color: t.heroText2 }}>· {lvl.pt}</Text></Text>
              <Text numberOfLines={1} style={{ fontFamily: fonts.bodySemi, fontSize: 13, color: t.heroText2 }}>Liga {LEAGUES[state.league.tier].name}{joined ? ` · desde ${joined}` : ''}</Text>
            </View>
            {/* chip do cartão: só um detalhe de objeto real */}
            <View importantForAccessibility="no" accessibilityElementsHidden style={{ width: 34, height: 26, borderRadius: 5, backgroundColor: '#D9B45A', borderWidth: 1, borderColor: '#B8913A' }} />
          </View>
          <View>
            <ProgressBar value={lvl.progress} height={6} color={t.accent} track={t.heroTrack} />
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 6 }}>
              <Text style={[{ fontFamily: fonts.signSemi, fontSize: 14, letterSpacing: 0.5, color: t.heroText2 }, tnum]}>{lvl.next ? `${lvl.toNext} XP PARA ${lvl.next.name.toUpperCase()}` : 'NÍVEL MÁXIMO'}</Text>
              <Text style={[{ fontFamily: fonts.sign, fontSize: 15, letterSpacing: 0.5, color: t.heroText }, tnum]}>{state.xp} XP</Text>
            </View>
          </View>
        </View>
      </View>

      <View style={{ paddingHorizontal: 20 }}>
        {/* Sequência e carteira = bilhetes deitados (canhoto com o número, corpo com a explicação). */}
        <TicketRow style={{ marginTop: 16 }} color="#B5442F" label={`Ofensiva de ${state.streak.count} dias, recorde ${state.streak.best}`}
          stub={<><Icon name="flame" size={22} color="#FFFFFF" fill="#FFFFFF" /><Text style={[{ fontFamily: fonts.sign, fontSize: 30, lineHeight: 32, color: '#FFFFFF' }, tnum]}>{state.streak.count}</Text></>}>
          <View style={{ flex: 1 }}>
            <SignLabel color={t.text2}>Ofensiva</SignLabel>
            <Text style={[{ fontFamily: fonts.sign, fontSize: 24, lineHeight: 28, color: t.text }, tnum]}>{state.streak.count} {state.streak.count === 1 ? 'DIA SEGUIDO' : 'DIAS SEGUIDOS'}</Text>
            <Text style={[{ fontFamily: fonts.bodySemi, fontSize: 13, color: t.text3 }, tnum]}>Seu recorde é {state.streak.best}</Text>
          </View>
        </TicketRow>
        <TicketRow style={{ marginTop: 10 }} color="#94620F" onPress={() => router.push('/shop')} label={`Carteira: ${state.coins} euros. Abrir a loja`}
          stub={<><Text style={{ fontFamily: fonts.sign, fontSize: 22, lineHeight: 24, color: '#FFFFFF' }}>€</Text><Text style={[{ fontFamily: fonts.sign, fontSize: 30, lineHeight: 32, color: '#FFFFFF' }, tnum]}>{state.coins}</Text></>}>
          <View style={{ flex: 1 }}>
            <SignLabel color={t.text2}>Carteira</SignLabel>
            <Text style={[{ fontFamily: fonts.sign, fontSize: 24, lineHeight: 28, color: t.text }, tnum]}>{state.coins} EUROS</Text>
            <Text style={{ fontFamily: fonts.bodySemi, fontSize: 13, color: t.text3 }}>Ganhe nas lições, gaste na loja</Text>
          </View>
          <Icon name="chevron" size={18} color={t.text3} />
        </TicketRow>
        {/* Números da viagem: letreiro grande, sem caixa; uma régua fina separa. */}
        <View style={{ marginTop: 20, flexDirection: 'row', paddingVertical: 14, borderTopWidth: 1, borderBottomWidth: 1, borderColor: t.border }}>
          {[
            [`${doneLessons}`, `DE ${totalLessons} LIÇÕES`],
            [Object.keys(state.words).length, 'PALAVRAS'],
            [state.stats.minutes, 'MINUTOS'],
          ].map(([v, l], i) => (
            <View key={l} style={{ flex: 1, alignItems: 'center', borderLeftWidth: i ? 1 : 0, borderLeftColor: t.border }}>
              <Text style={[{ fontFamily: fonts.sign, fontSize: 32, lineHeight: 36, color: t.text }, tnum]}>{v}</Text>
              <Text style={{ fontFamily: fonts.signSemi, fontSize: 13, letterSpacing: 1, color: t.text3 }}>{l}</Text>
            </View>
          ))}
        </View>

        {/* A jornada mora no Perfil: o próximo marco, o plano e o resumo da semana (vieram da aba Aprender). */}
        <MilestoneCard style={{ marginTop: 24 }} />
        <SundayCard style={{ marginTop: 16 }} />
        <WeeklyPlanCard style={{ marginTop: 24 }} />

        {/* CALENDÁRIO */}
        <View style={{ ...elevation(t, 1), marginTop: 20, padding: 16, paddingTop: 12, borderRadius: radius.xl, backgroundColor: t.surface }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 8 }}>
            <Pressable onPress={() => setCalBack(calBack + 1)} disabled={calBack >= 11} hitSlop={6} accessibilityRole="button" accessibilityLabel="Mês anterior" style={{ width: 44, height: 44, alignItems: 'center', justifyContent: 'center', opacity: calBack >= 11 ? 0.3 : 1, transform: [{ scaleX: -1 }] }}>
              <Icon name="chevron" size={20} color={t.text2} stroke={2.2} />
            </Pressable>
            <View style={{ flex: 1, alignItems: 'center' }}>
              <Text style={{ fontFamily: fonts.sign, fontSize: 22, lineHeight: 26, letterSpacing: 0.6, color: t.text }}>{cal.title.toUpperCase()}</Text>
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
                    {frozen && !hit ? <Text style={{ fontSize: 14 }}>🥐</Text> : <Text style={[{ fontFamily: hit || today ? fonts.bodyHeavy : future ? fonts.body : fonts.bodyBold, fontSize: 13, color: hit ? t.onInk : future ? t.text3 : xp > 0 || today ? t.text : t.text3 }, tnum]}>{parseInt(d.slice(-2), 10)}</Text>}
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

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useKeyboardOverlap, scrollFocusedIntoView } from '../../components/keyboard';
import { View, Text, ScrollView, Pressable, TextInput, ActivityIndicator, Share, RefreshControl, Animated } from 'react-native';
import { Alert } from '../../services/dialog';
import { isNetworkError, markOffline } from '../../services/net';
import { avatarOf } from '../../services/photo';
import * as Clipboard from 'expo-clipboard';
import { Image } from 'expo-image';
import { useFocusEffect, router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useStore } from '../../store';
import { useTheme, fonts, radius, tnum, elevation, type, space, fs, motion } from '../../theme';
import { a11y } from '../../services/a11y';
import { fx } from '../../services/feedback';
import { MotifIcon } from '../../components/art/illustration';
import { useLargeText, TactileActionButton } from '../../components/kit';
import { T, Button, Sheet, Empty, ProgressBar, IconTile, TabTitle } from '../../components/ui';
import Icon from '../../components/Icon';
import Awning from '../../components/Awning';
import Duck, { DuckAvatar } from '../../components/Duck';
import { MissionsCard } from '../../components/Missions';
import { WeeklyChallengeCard, WeeklyChestCard } from '../../components/Weekly';
import { LEAGUES, ACHIEVEMENTS, goalXP, achievementProgress } from '../../store/logic';
import { msUntilWeekEnd, dayKey, addDays, weekKey, mondayKey } from '../../store/dates';
import { friendCode, findFriend, fetchFriends, sendCheer, sendDuel } from '../../services/cloud';
import { signInWithGoogle } from '../../services/auth';

const DUEL_THEMES = {
  xp: { label: 'XP', emoji: '⚡', unit: 'XP' },
  listen: { label: 'Escuta', emoji: '👂', unit: 'acertos' },
  written: { label: 'Escrita', emoji: '✍️', unit: 'frases' },
  verbs: { label: 'Verbos', emoji: '🔁', unit: 'verbos' },
  spoken: { label: 'Fala', emoji: '🗣️', unit: 'frases' },
  stories: { label: 'Leitura', emoji: '📖', unit: 'histórias' },
};
const myScore = (state, theme, weekXP) => (theme && theme !== 'xp' ? state.week?.[theme] || 0 : weekXP);
const theirScore = (f, theme, wk) => (f.week !== wk ? 0 : theme && theme !== 'xp' ? f.wk?.[theme] || 0 : f.weekXP || 0);

function Avatar({ photo, wear, size = 40, me }) {
  if (photo) return <Image source={{ uri: photo }} style={{ width: size, height: size, borderRadius: size / 2 }} />;
  return <DuckAvatar size={size} outfit={me ? undefined : wear || null} />;
}


// ─── Personal divisions: you race against a weekly target and your own past weeks ──
const TIER_FACTOR = [0.5, 0.6, 0.7, 0.8, 0.9, 1.0];
export function weekTarget(tier, minutes) {
  return Math.round((goalXP(minutes) * 7 * TIER_FACTOR[tier || 0]) / 5) * 5;
}
function weekDaysFrom(monday) {
  return Array.from({ length: 7 }, (_, i) => addDays(monday, i));
}
const sumDays = (history, days) => days.reduce((a, k) => a + (history[k] || 0), 0);
function bestWeek(history) {
  const by = {};
  Object.entries(history || {}).forEach(([k, v]) => {
    const [y, m, d] = k.split('-').map(Number);
    const wk = weekKey(new Date(y, m - 1, d));
    by[wk] = (by[wk] || 0) + (v || 0);
  });
  return Math.max(0, ...Object.values(by));
}
const DAY_LABELS = ['S', 'T', 'Q', 'Q', 'S', 'S', 'D'];

function Segmented({ value, onChange, items }) {
  const t = useTheme();
  return (
    <View accessibilityRole="tablist" style={{ flexDirection: 'row', gap: 24, marginTop: 24, borderBottomWidth: 1, borderBottomColor: t.border }}>
      {items.map(([k, l]) => (
        <Pressable key={k} onPress={() => onChange(k)} accessibilityRole="tab" accessibilityState={{ selected: value === k }} style={{ minHeight: 44, justifyContent: 'center' }}>
          <Text style={{ fontFamily: value === k ? fonts.bodyBold : fonts.bodySemi, fontSize: fs.md, color: value === k ? t.text : t.text3 }}>{l}</Text>
          <View style={{ position: 'absolute', left: 0, right: 0, bottom: -1, height: 3, backgroundColor: value === k ? t.accent : 'transparent' }} />
        </Pressable>
      ))}
    </View>
  );
}

// Fim da semana (PDF de identidade, "Subiu de divisão"): cartaz do clube com toldo, nome da divisão em serifada
// itálica 46 e a escada que acende o degrau novo (1,5 s). Não segura toque nenhum e some sozinho.
// Desceu ou ficou: o mesmo cartaz, calmo, com texto de incentivo (nunca ameaça).
function SettlePoster({ settle }) {
  const t = useTheme();
  const to = settle.result === 'up' ? Math.min(LEAGUES.length - 1, settle.from + 1) : settle.result === 'down' ? Math.max(0, settle.from - 1) : settle.from;
  const lit = useRef(new Animated.Value(a11y.reduceMotion ? 1 : 0)).current;
  useEffect(() => {
    if (!a11y.reduceMotion) Animated.sequence([Animated.delay(400), Animated.timing(lit, { toValue: 1, duration: 520, easing: motion.enter, useNativeDriver: true })]).start();
  }, []);
  const up = settle.result === 'up' || settle.top;
  const title = settle.result === 'up' ? 'Nova divisão' : settle.top ? 'Meta batida no topo' : settle.result === 'down' ? 'Uma divisão do tamanho desta fase' : 'Semana encerrada';
  const text = `${settle.xp} de ${settle.target} XP na semana. ` + (up ? '+30 euros.' : settle.result === 'down' ? 'A meta nova é menor: dá para subir de novo já na próxima semana.' : 'A meta da semana nova já está valendo.');
  return (
    <View pointerEvents="none" accessibilityLiveRegion="polite" style={{ position: 'absolute', left: 0, right: 0, top: 0, bottom: 0, alignItems: 'center', justifyContent: 'center', padding: space(6) }}>
      <View style={{ width: '100%', maxWidth: 400, borderRadius: radius.xl, backgroundColor: t.raised, borderWidth: 1, borderColor: t.hairline, paddingHorizontal: space(5), paddingBottom: space(5), alignItems: 'center', gap: space(3), overflow: 'hidden', boxShadow: t.liftShadow }}>
        <Awning style={{ marginHorizontal: -space(5) }} />
        {up ? <Duck mood="celebrate" size={160} /> : null}
        <Text style={[type.eyebrow, { color: t.text3 }]}>{title}</Text>
        <Text accessibilityRole="header" accessibilityLanguage="fr-FR" style={{ fontFamily: fonts.displayItalic, fontSize: fs.huge, lineHeight: 52, color: t.text, textAlign: 'center' }}>{LEAGUES[to].name}</Text>
        <View style={{ flexDirection: 'row', gap: 4, alignSelf: 'stretch' }} accessibilityLabel={`Divisão ${to + 1} de ${LEAGUES.length}`}>
          {LEAGUES.map((l, i) => (
            <View key={l.id} style={{ flex: 1, height: 8, borderRadius: 4, backgroundColor: i < to ? t.primary : t.progressTrack, overflow: 'hidden' }}>
              {i === to ? <Animated.View style={{ flex: 1, backgroundColor: t.accent, opacity: lit }} /> : null}
            </View>
          ))}
        </View>
        <Text style={[type.small, tnum, { color: t.text2, textAlign: 'center' }]}>{text}</Text>
      </View>
    </View>
  );
}

export default function League() {
  const { state, actions } = useStore();
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const [tab, setTab] = useState('semana');
  const [achOpen, setAchOpen] = useState(null);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState(null);
  const [friends, setFriends] = useState(() => state.friendsCache || []);
  const [code, setCode] = useState('');
  const [settle, setSettle] = useState(null);
  const wrapRef = useRef(null);
  const svRef = useRef(null);
  const svOff = useRef(0);
  const kbPad = useKeyboardOverlap(wrapRef, (kbTop) => scrollFocusedIntoView(svRef, svOff, kbTop));
  // Divisões e ranking são opcionais (Le Canard 3.0): quem desliga estuda no próprio ritmo, sem subir nem descer.
  const leagueOn = state.settings.league !== false;
  const large = useLargeText();
  const tier = state.league.tier || 0;
  const league = LEAGUES[tier] || LEAGUES[0];
  const auth = state.auth;
  const minutes = state.profile.dailyMinutes;
  const target = weekTarget(tier, minutes);

  const today = dayKey();
  const thisMon = mondayKey(today);
  const thisDays = weekDaysFrom(thisMon);
  const lastDays = weekDaysFrom(addDays(thisMon, -7));
  const weekXP = sumDays(state.history || {}, thisDays);
  const lastXP = sumDays(state.history || {}, lastDays);
  const record = bestWeek(state.history);
  const todayIdx = thisDays.indexOf(today);
  const lastSoFar = sumDays(state.history || {}, lastDays.slice(0, todayIdx + 1));

  const loadFriends = useCallback(async () => {
    if (!auth || !state.friends.length) return;
    setLoading(true);
    setErr(null);
    try {
      const found = await fetchFriends(auth, state.friends.map((f) => f.uid));
      actions.set({ friendsCache: found });
      setFriends(found);
      const wk = weekKey();
      actions.set((s) => ({
        duels: (s.duels || []).map((d) => {
          const f = fs.find((x) => x.uid === d.uid);
          return f && d.week === wk && f.week === wk ? { ...d, theirXP: Math.max(d.theirXP || 0, theirScore(f, d.theme, wk)), name: f.name || d.name } : d;
        }),
      }));
    } catch (e) {
      if (isNetworkError(e)) { markOffline(); setErr('offline'); } else setErr(e.message);
    } finally {
      setLoading(false);
    }
  }, [auth?.uid, state.friends.length]);

  useFocusEffect(useCallback(() => { loadFriends(); }, [loadFriends]));

  // Finished duels (from past weeks)
  useEffect(() => {
    const wk = weekKey();
    const old = (state.duels || []).filter((d) => d.week !== wk);
    if (!old.length) return;
    let won = 0;
    const lines = old.map((d) => {
      const pastWeek = [...(state.weeks || []), state.lastWeek].find((w) => w && w.key === d.week);
      const mine = d.theme && d.theme !== 'xp' ? pastWeek?.[d.theme] || 0 : sumDays(state.history || {}, weekDaysFrom(d.mon || addDays(thisMon, -7)));
      const win = mine > (d.theirXP || 0);
      if (win) won++;
      return `${win ? 'Vitória' : mine === (d.theirXP || 0) ? 'Empate' : 'Revanche'}: você ${mine} × ${d.theirXP || 0} ${d.name}`;
    });
    actions.set((s) => ({
      duels: (s.duels || []).filter((d) => d.week === wk),
      coins: (s.coins || 0) + won * 50,
      stats: { ...s.stats, duelsWon: (s.stats.duelsWon || 0) + won },
    }));
    Alert.alert('Resultado dos duelos', lines.join('\n') + (won ? `\n\n+${won * 50} euros pelas vitórias.` : '\n\nEsta semana tem revanche.'));
  }, []);

  const challenge = (f) => {
    const wk = weekKey();
    if ((state.duels || []).find((d) => d.uid === f.uid && d.week === wk)) return Alert.alert('Duelo em andamento', `Você já está duelando com ${f.name} esta semana.`);
    Alert.alert(`Desafiar ${f.name}`, 'Escolha o tema do duelo desta semana:', [
      ...['xp', 'listen', 'written', 'spoken'].map((k) => ({ text: DUEL_THEMES[k].label, onPress: () => sendChallenge(f, k) })),
      { text: 'Cancelar', style: 'cancel' },
    ]);
  };
  const sendChallenge = async (f, theme) => {
    const wk = weekKey();
    try {
      await sendDuel(auth, f.uid, state.profile.name || auth.name, wk, theme);
      actions.set((s) => ({ duels: [...(s.duels || []), { uid: f.uid, name: f.name, week: wk, mon: thisMon, theme, theirXP: theirScore(f, theme, wk), status: 'active', invitedBy: 'me' }] }));
      const th = DUEL_THEMES[theme];
      Alert.alert('Desafio enviado!', `Duelo de ${th.label}: quem fizer mais ${th.unit} até domingo vence e ganha 50 euros. Boa sorte contra ${f.name}!`);
    } catch (e) {
      Alert.alert('Erro', e.message);
    }
  };

  // Weekly result: did you hit last week's target?
  useEffect(() => {
    if (!state.league.needsResult) return;
    if (!leagueOn) { actions.settleLeague('stay'); return; } // sem divisões: a semana fecha em silêncio
    const prevMon = addDays(thisMon, -7);
    const xp = sumDays(state.history || {}, weekDaysFrom(prevMon));
    const tgt = weekTarget(tier, minutes);
    let result = 'stay';
    if (xp >= tgt) result = 'up';
    else if (xp < tgt * 0.3) result = 'down';
    if (tier === 0 && result === 'down') result = 'stay';
    if (tier === LEAGUES.length - 1 && result === 'up') result = 'stay';
    const s = { result, xp, target: tgt, top: tier === LEAGUES.length - 1 && xp >= tgt, from: tier };
    // A semana fecha na hora (nada para dispensar): o cartaz aparece por cima e some sozinho.
    actions.settleLeague(result);
    if (result === 'up' || s.top) actions.set((st) => ({ coins: (st.coins || 0) + 30 }));
    setSettle(s);
  }, [state.league.needsResult]);
  useEffect(() => {
    if (!settle) return undefined;
    if (settle.result === 'up' || settle.top) fx.toast();
    const id = setTimeout(() => setSettle(null), 3800);
    return () => clearTimeout(id);
  }, [settle]);

  const login = async () => {
    try {
      const a = await signInWithGoogle();
      actions.setAuth(a);
    } catch (e) {
      if (e.message !== 'cancelado') Alert.alert('Erro no login', e.message);
    }
  };

  const ms = msUntilWeekEnd();
  const days = Math.floor(ms / 86400000);
  const hours = Math.floor((ms % 86400000) / 3600000);
  const myCode = auth ? friendCode(auth.uid) : '';
  const pct = Math.min(1, weekXP / Math.max(1, target));

  const ink = (o) => `rgba(${t.inkRgb},${o})`;
  const header = (
    <View style={{ gap: 4 }}>
      {/* O Clube saiu da barra de abas e abre a partir do Perfil: precisa de um voltar visível. */}
      <Pressable onPress={() => (router.canGoBack() ? router.back() : router.navigate('/(tabs)/perfil'))} accessibilityRole="button" accessibilityLabel="Voltar ao Perfil" style={{ width: 48, height: 48, marginLeft: -12, alignItems: 'center', justifyContent: 'center' }}>
        <Icon name="back" size={24} color={t.text} />
      </Pressable>
      <TabTitle title="Clube" fr="Le club" />
      {/* Assinatura do Clube: cartaz. Faixa tricolor larga no topo e o nome da divisão enorme; o troféu sai,
          a escada das divisões vira o elemento visual. Papel, não azul-pato: o azul com ondas é só da lição. */}
      {/* Divisão: cartão liso. Nome em 22, prazo numa linha, e a escada das divisões como uma régua segmentada fina. */}
      {!leagueOn ? (
        <View style={{ ...elevation(t, 1), marginTop: 16, borderRadius: radius.lg, backgroundColor: t.surface, padding: 16, paddingTop: 0, gap: 4, overflow: 'hidden' }}>
          <Awning style={{ marginHorizontal: -16, marginBottom: 12 }} />
          <Text style={[type.cardTitle, { color: t.text }]}>Divisões desligadas</Text>
          <Text style={[type.small, { color: t.text2 }]}>Você estuda no seu ritmo: sem ranking, sem subir nem descer. A meta da semana continua.</Text>
        </View>
      ) : (
      <View style={{ ...elevation(t, 1), marginTop: 16, borderRadius: radius.lg, backgroundColor: t.surface, padding: 16, paddingTop: 0, overflow: 'hidden' }}>
        <Awning style={{ marginHorizontal: -16, marginBottom: 12 }} />
        <Text style={[{ fontFamily: fonts.bodySemi, fontSize: fs.meta, color: t.text2 }, tnum]}>Divisão {tier + 1} de {LEAGUES.length} · termina em {days}d {hours}h</Text>
        {/* Cartaz da divisão: nome em Fraunces itálico 46 (40–52). */}
        <Text accessibilityRole="header" style={{ fontFamily: fonts.displayItalic, fontSize: fs.huge, lineHeight: 54, letterSpacing: -0.8, color: t.text, marginTop: 2 }}>{league.name}</Text>
        <View style={{ flexDirection: 'row', gap: 3, marginTop: 12 }} accessibilityLabel={`Divisão ${tier + 1} de ${LEAGUES.length}`}>
          {LEAGUES.map((l, i) => (
            <View key={l.id} style={{ flex: 1, height: i === tier ? 8 : 6, borderRadius: 4, backgroundColor: i < tier ? t.primary : i === tier ? t.accent : t.progressTrack }} />
          ))}
        </View>
        {/* 5.9: números junto da barra — quanto falta para subir, com o prazo. */}
        <Text style={[{ fontFamily: fonts.bodyBold, fontSize: fs.sm, color: t.text, marginTop: 8 }, tnum]}>
          {tier === LEAGUES.length - 1 ? 'Divisão máxima' : weekXP >= target ? `Meta batida · sobe para ${LEAGUES[tier + 1].name} na segunda` : `Faltam ${target - weekXP} XP para subir`}
        </Text>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 6 }}>
          <Text style={{ fontFamily: fonts.body, fontSize: fs.xs, color: t.text3 }}>{LEAGUES[0].name}</Text>
          <Text style={{ fontFamily: fonts.body, fontSize: fs.xs, color: t.text3 }}>{LEAGUES[LEAGUES.length - 1].id === 'eiffel' ? 'Eiffel' : LEAGUES[LEAGUES.length - 1].name}</Text>
        </View>
      </View>
      )}
    </View>
  );

  const renderWeek = () => {
    const max = Math.max(1, ...thisDays.map((k) => state.history?.[k] || 0), ...lastDays.map((k) => state.history?.[k] || 0));
    const diff = weekXP - lastSoFar;
    return (
      <View style={{ marginTop: 24 }}>
        <View style={{ ...elevation(t, 1), paddingHorizontal: 16, paddingVertical: 10, borderRadius: radius.lg, backgroundColor: t.surface }}>
        <Text style={{ fontFamily: fonts.bodySemi, fontSize: fs.meta, color: t.text3 }}>Meta da semana</Text>
        <View style={{ flexDirection: large ? 'column' : 'row', alignItems: large ? 'flex-start' : 'baseline', gap: 6, marginTop: 2 }}>
          {/* Número âmbar 36 (32–40); com zero, o convite fala no lugar do número. */}
          {weekXP ? <Text style={[{ fontFamily: fonts.display, fontSize: fs.hero, lineHeight: 38, letterSpacing: -0.4, color: t.xpText }, tnum]}>{weekXP}</Text> : <Text style={[type.cardTitle, { flex: 1, minWidth: 0, fontSize: fs.read, lineHeight: 24, color: t.text }]}>Semana nova em folha</Text>}
          {/* Largura reservada: a meta nunca quebra nem empurra o título. */}
          <Text style={[{ flexShrink: 0, minWidth: 72, textAlign: weekXP ? 'left' : 'right', fontFamily: fonts.bodyBold, fontSize: weekXP ? fs.md : fs.sm, color: t.text2 }, tnum]}>{weekXP ? `/ ${target} XP` : `meta ${target}`}</Text>
        </View>
        {/* Barra com marcos: a linha de manter (30%) e a meta. */}
        <View style={{ marginTop: 8 }}>
          <ProgressBar value={pct} color={t.xp} />
          {leagueOn ? <View pointerEvents="none" style={{ position: 'absolute', left: '30%', top: -3, width: 2, height: 14, borderRadius: 1, backgroundColor: t.text3 }} /> : null}
        </View>
        <T v="small" style={[{ marginTop: 8 }, tnum]}>
          {!leagueOn
            ? (pct >= 1 ? 'Meta da semana batida. Bom ritmo!' : `Faltam ${target - weekXP} XP para a meta da semana.`)
            : (pct >= 1
            ? tier === LEAGUES.length - 1 ? 'Meta batida. Você está na divisão máxima: +30 euros no fim da semana.' : `Meta batida. Você sobe para ${LEAGUES[tier + 1].name} na segunda-feira.`
            : weekXP >= target * 0.3 ? `Faltam ${target - weekXP} XP para subir de divisão.` : `Faltam ${target - weekXP} XP para subir. Cada lição conta, e ${Math.round(target * 0.3)} XP já seguram a divisão.`)}
        </T>
        {/* O ponto rouge do Clube: a ação da semana, uma só. */}
        <TactileActionButton title="Ganhar XP agora" icon="bolt" onPress={() => router.push({ pathname: '/practice/[mode]', params: { mode: 'quick' } })} style={{ marginTop: 8 }} />
        </View>

        {/* Todas as metas e recompensas moram no Clube (como a aba Missões do Duolingo): missões do dia com o baú,
            desafio da semana e baú surpresa. Antes ficavam empilhadas na aba Aprender, competindo com a lição. */}
        <MissionsCard style={{ marginTop: 32 }} />
        <WeeklyChallengeCard style={{ marginTop: 32 }} />
        <WeeklyChestCard style={{ marginTop: 16 }} />

        <View style={{ flexDirection: 'row', alignItems: 'baseline', marginTop: 40, gap: 8 }}>
          <T v="h3" style={{ flex: 1 }}>Você vs. semana passada</T>
          <Text style={[{ fontFamily: fonts.bodyBold, fontSize: fs.sm, color: diff >= 0 ? t.text : t.text2 }, tnum]}>{diff >= 0 ? '+' : ''}{diff} XP</Text>
        </View>
        {weekXP + lastXP === 0 ? (
          // Sem XP nas duas semanas o gráfico ficaria vazio e com cara de quebrado: mostra um convite.
          <View style={{ ...elevation(t, 1), marginTop: 12, padding: 20, borderRadius: radius.lg, backgroundColor: t.surface, flexDirection: 'row', alignItems: 'center', gap: 14 }}>
            <IconTile icon="chart" size={44} tone="brand" />
            <T v="small" style={{ flex: 1 }}>Faça uma lição e o seu gráfico da semana começa a aparecer aqui.</T>
          </View>
        ) : (
        <View style={{ ...elevation(t, 1), marginTop: 12, padding: 16, borderRadius: radius.lg, backgroundColor: t.surface }}>
        <View accessible accessibilityLabel={`Esta semana ${weekXP} XP, semana passada ${lastXP} XP. ` + thisDays.slice(0, todayIdx + 1).map((k, i) => `${['segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado', 'domingo'][i]} ${state.history?.[k] || 0}`).join(', ')} style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end', height: 120, paddingTop: 8 }}>
          {thisDays.map((k, i) => {
            const a = state.history?.[k] || 0;
            const b = state.history?.[lastDays[i]] || 0;
            const future = i > todayIdx;
            return (
              <View key={k} style={{ flex: 1, alignItems: 'center', gap: 8 }}>
                <View style={{ flexDirection: 'row', alignItems: 'flex-end', gap: 3, height: 92 }}>
                  <View style={{ width: 8, height: Math.max(2, (b / max) * 90), borderRadius: 2, backgroundColor: t.surface3 }} />
                  <View style={{ width: 12, height: Math.max(2, (a / max) * 90), borderRadius: 2, backgroundColor: future ? 'transparent' : t.ink }} />
                </View>
                <Text style={{ fontFamily: fonts.bodyBold, fontSize: fs.xs, color: i === todayIdx ? t.text : t.text3 }}>{DAY_LABELS[i]}</Text>
              </View>
            );
          })}
        </View>
        <View style={{ flexDirection: 'row', gap: 20, marginTop: 12 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}><View style={{ width: 10, height: 10, borderRadius: 2, backgroundColor: t.ink }} /><T v="caption" style={tnum}>Esta semana ({weekXP})</T></View>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}><View style={{ width: 10, height: 10, borderRadius: 2, backgroundColor: t.surface3 }} /><T v="caption" style={tnum}>Passada ({lastXP})</T></View>
        </View>
        </View>
        )}

        {/* Uma frase no lugar de 3 cartões de número (o "painel de métricas" de template). */}
        <Text style={[{ fontFamily: fonts.body, fontSize: fs.sm, lineHeight: 21, color: t.text2, marginTop: 20 }, tnum]}>
          {`Você estudou ${thisDays.filter((k) => (state.history?.[k] || 0) > 0).length} de 7 dias esta semana. `}
          {/* 7.7: no zero não vaza "melhor semana: 0 XP". */}
          {!weekXP ? 'Seu primeiro XP da semana entra com a próxima lição.' : record > weekXP ? `Seu recorde semanal é ${record} XP: faltam ${record - weekXP} para batê-lo.` : `Esta já é sua melhor semana: ${weekXP} XP.`}
        </Text>

        <Pressable onPress={() => actions.setSettings({ league: !leagueOn })} accessibilityRole="switch" accessibilityState={{ checked: leagueOn }} accessibilityLabel="Participar das divisões e do ranking"
          style={{ marginTop: 32, minHeight: 56, flexDirection: 'row', alignItems: 'center', gap: 12 }}>
          <View style={{ flex: 1 }}>
            <Text style={[type.cardTitle, { color: t.text }]}>Divisões e ranking</Text>
            <Text style={[type.small, { color: t.text2 }]}>{leagueOn ? 'Ligado: sua meta semanal sobe ou desce de divisão.' : 'Desligado: só a sua meta, sem comparação.'}</Text>
          </View>
          <View style={{ width: 52, height: 32, borderRadius: 16, padding: 3, backgroundColor: leagueOn ? t.primary : t.surface3, alignItems: leagueOn ? 'flex-end' : 'flex-start' }}>
            <View style={{ width: 26, height: 26, borderRadius: 13, backgroundColor: leagueOn ? t.onPrimary : t.surface }} />
          </View>
        </Pressable>

        <Pressable onPress={() => setTab('amigos')} accessibilityRole="button" style={{ marginTop: 24, flexDirection: 'row', alignItems: 'center', gap: 16, paddingVertical: 16, borderTopWidth: 1, borderBottomWidth: 1, borderColor: t.hairline }}>
          <IconTile icon="users" size={40} tone="brand" />
          <View style={{ flex: 1 }}>
            <T v="bodyBold">Estude com gente de verdade</T>
            <T v="small">Convide amigos com seu código e vejam quem faz mais XP na semana.</T>
          </View>
          <Icon name="chevron" size={18} color={t.text3} />
        </Pressable>
      </View>
    );
  };

  const [adding, setAdding] = useState(false);
  const addFriend = async () => {
    if (adding) return;
    setAdding(true);
    try {
      const f = await findFriend(auth, code);
      actions.addFriend({ uid: f.uid, name: f.name });
      setFriends((x) => [...x.filter((y) => y.uid !== f.uid), f]);
      setCode('');
      Alert.alert('Amigo adicionado!', `${f.name} agora está no seu clube.`);
    } catch (e) {
      Alert.alert('Não deu para adicionar', e.message);
    } finally {
      setAdding(false);
    }
  };

  const renderFriends = () => {
    if (!auth) {
      return (
        <View style={{ marginTop: 32, alignItems: 'center', gap: 8 }}>
          <Duck mood="proud" size={96} />
          <T v="h3" center>Seu clube de estudos</T>
          <T v="body" center color={t.text2}>Entre com Google para ganhar um código, adicionar amigos de verdade e disputar o XP da semana com eles.</T>
          <Button title="Entrar com Google" icon="cloud" onPress={login} style={{ alignSelf: 'stretch', marginTop: 16 }} />
        </View>
      );
    }
    const wk = weekKey();
    const duels = (state.duels || []).filter((d) => d.week === wk);
    const me = { uid: auth.uid, name: state.profile.name || auth.name, photo: avatarOf(state), weekXP, streak: state.streak.count, me: true };
    const all = [me, ...friends.map((f) => ({ ...f, weekXP: f.week === wk ? f.weekXP || 0 : 0 }))];
    // Sem divisões: lista por nome, sem posição (nada de comparação que a pessoa desligou).
    const ranking = leagueOn ? all.sort((a, b) => (b.weekXP || 0) - (a.weekXP || 0)) : all.sort((a, b) => (a.me ? -1 : b.me ? 1 : String(a.name).localeCompare(String(b.name))));
    return (
      <View style={{ marginTop: 24, gap: 32 }}>
        {duels.length ? (
          <View>
            <T v="label">Duelos da semana</T>
            {duels.map((d, i) => {
              const th = DUEL_THEMES[d.theme || 'xp'] || DUEL_THEMES.xp;
              const mine = myScore(state, d.theme, weekXP);
              const total = Math.max(1, mine + (d.theirXP || 0));
              const ahead = mine >= (d.theirXP || 0);
              return (
                <View key={d.uid} style={{ gap: 8, paddingVertical: 16, borderBottomWidth: i === duels.length - 1 ? 0 : 1, borderBottomColor: t.border }}>
                  <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 8 }}>
                    <T v="bodyBold" style={{ flex: 1 }}>{th.label} com {d.name}</T>
                    <T v="caption">até domingo</T>
                  </View>
                  <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                    <Text style={[{ fontFamily: fonts.bodyBold, fontSize: fs.read, color: t.text }, tnum]}>Você {mine}</Text>
                    <Text style={[{ fontFamily: fonts.bodyBold, fontSize: fs.read, color: t.text2 }, tnum]}>{d.theirXP || 0} {(d.name || '').split(' ')[0]}</Text>
                  </View>
                  <View style={{ flexDirection: 'row', height: 4, borderRadius: 2, overflow: 'hidden', gap: 2 }}>
                    <View style={{ flex: mine / total || 0.5, backgroundColor: t.ink }} />
                    <View style={{ flex: (d.theirXP || 0) / total || 0.5, backgroundColor: ink(0.2) }} />
                  </View>
                  <T v="small">{ahead ? 'Você está na frente.' : `Faltam ${(d.theirXP || 0) - mine + 1} ${th.unit} para virar o jogo.`}</T>
                </View>
              );
            })}
          </View>
        ) : null}

        {friends.length ? (
          <View>
            <T v="label">{leagueOn ? 'Ranking da semana' : 'Seus amigos'}</T>
            {ranking.map((f, i) => (
              <View key={f.uid} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12, borderBottomWidth: i === ranking.length - 1 ? 0 : 1, borderBottomColor: t.border }}>
                {leagueOn ? <Text style={[{ width: 24, fontFamily: fonts.bodyBold, fontSize: fs.md, color: i === 0 ? t.text : t.text3, textAlign: 'center' }, tnum]}>{i + 1}</Text> : null}
                <Avatar photo={f.photo} wear={f.wear} me={f.me} size={40} />
                <View style={{ flex: 1 }}>
                  <T v="bodyBold">{f.me ? `${f.name} (você)` : f.name}</T>
                  <T v="caption" style={tnum}>{f.weekXP || 0} XP na semana · {f.streak || 0} dias de ofensiva{!f.me && f.tier != null ? ` · ${LEAGUES[f.tier || 0].name}` : ''}</T>
                </View>
                {!f.me ? (
                  <>
                    <Pressable onPress={() => challenge(f)} hitSlop={6} accessibilityRole="button" accessibilityLabel={`Desafiar ${f.name}`} style={{ width: 44, height: 44, alignItems: 'center', justifyContent: 'center' }}>
                      <Icon name="target" size={20} color={t.text2} />
                    </Pressable>
                    <Pressable
                      onPress={async () => {
                        try { await sendCheer(auth, f.uid, state.profile.name || auth.name); Alert.alert('Enviado!', `${f.name} vai receber seu “Bon courage !”`); } catch (e) { Alert.alert('Erro', e.message); }
                      }}
                      hitSlop={6}
                      accessibilityRole="button"
                      accessibilityLabel={`Mandar incentivo para ${f.name}`}
                      style={{ width: 44, height: 44, alignItems: 'center', justifyContent: 'center' }}
                    >
                      <Icon name="heart" size={20} color={t.text2} />
                    </Pressable>
                    <Pressable onPress={() => Alert.alert('Remover amigo?', f.name, [{ text: 'Cancelar' }, { text: 'Remover', style: 'destructive', onPress: () => { actions.removeFriend(f.uid); setFriends((x) => x.filter((y) => y.uid !== f.uid)); } }])} hitSlop={8} accessibilityRole="button" accessibilityLabel={`Remover ${f.name}`} style={{ width: 44, height: 44, alignItems: 'center', justifyContent: 'center' }}>
                      <Icon name="close" size={18} color={t.text3} />
                    </Pressable>
                  </>
                ) : null}
              </View>
            ))}
          </View>
        ) : loading ? (
          <ActivityIndicator style={{ marginTop: 10 }} color={t.link} />
        ) : (
          <Empty emoji="🤝" title="Seu clube está vazio" text="Mande seu código para alguém que também quer aprender francês. Vocês vão ver o XP um do outro, trocar incentivos e se desafiar em duelos semanais." />
        )}
        {err === 'offline' ? (
          <T v="caption" center>Offline · mostrando o último placar salvo</T>
        ) : err ? <T v="small" center>Não deu para atualizar os amigos agora. Puxe a tela para baixo para tentar de novo.</T> : null}

        <View style={{ gap: 4, paddingTop: 24, borderTopWidth: 1, borderTopColor: t.border }}>
          <T v="label">Seu código de amigo</T>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            <Text selectable style={[{ flex: 1, fontFamily: fonts.bodyBold, fontSize: fs.prompt, letterSpacing: 3, color: t.text }, tnum]}>{myCode}</Text>
            <Pressable onPress={() => { Clipboard.setStringAsync(myCode); Alert.alert('Copiado!'); }} hitSlop={4} accessibilityRole="button" accessibilityLabel="Copiar código" style={{ width: 44, height: 44, alignItems: 'center', justifyContent: 'center' }}><Icon name="copy" size={22} color={t.text2} /></Pressable>
            <Pressable onPress={() => Share.share({ message: `Bora aprender francês juntos no Le Canard? 🦆🇫🇷 Me adiciona no Clube com o código: ${myCode}` })} hitSlop={4} accessibilityRole="button" accessibilityLabel="Compartilhar código" style={{ width: 44, height: 44, alignItems: 'center', justifyContent: 'center' }}><Icon name="send" size={22} color={t.text2} /></Pressable>
          </View>
        </View>
        <View style={{ gap: 8 }}>
          <T v="label">Adicionar amigo</T>
          <View style={{ flexDirection: 'row', gap: 8 }}>
            <TextInput value={code} onChangeText={(x) => setCode(x.toUpperCase())} placeholder="CÓDIGO" placeholderTextColor={t.text3} autoCapitalize="characters" maxLength={8} accessibilityLabel="Código do amigo" style={{ flex: 1, minWidth: 0, minHeight: 44, backgroundColor: t.surface2, borderRadius: radius.md, borderWidth: 1, borderColor: t.inputBorder, paddingHorizontal: 16, fontFamily: fonts.bodyBold, fontSize: fs.read, letterSpacing: 2, color: t.text }} />
            <Button title="Adicionar" small variant="secondary" onPress={addFriend} loading={adding} disabled={code.length < 6} />
          </View>
        </View>
      </View>
    );
  };

  // Conquistas em grade (Le Canard 3.0): medalha no traço do pato; a ainda não conquistada fica apagada e com cadeado
  // (estado por forma, não só por cor). Com fonte grande, 2 por linha.
  const renderAchievements = () => {
    const per = large ? 2 : 3;
    return (
      <View style={{ marginTop: 24 }}>
        <T v="small" style={[{ marginBottom: space(3) }, tnum]}>{Object.keys(state.achievements).length} de {ACHIEVEMENTS.length} · cada uma vale +20 euros</T>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space(3) }}>
          {ACHIEVEMENTS.map((a) => {
            const got = !!state.achievements[a.id];
            return (
              // 5.9: medalha 56, nome 13 em até 2 linhas SEM quebrar palavra (encolhe em vez de "Embaixado r"),
              // bloqueada a 45% + cadeado; toque abre o detalhe com progresso.
              <Pressable key={a.id} onPress={() => setAchOpen(a)} accessibilityRole="button" accessibilityLabel={`${a.title}, ${got ? 'conquistada' : 'ainda não'}: ${a.desc}`}
                style={{ width: `${100 / per - 3}%`, flexGrow: 1, alignItems: 'center', gap: space(1), padding: space(3), borderRadius: radius.lg, backgroundColor: t.surface, borderWidth: 1, borderColor: got ? t.hairline : t.border }}>
                <View style={{ opacity: got ? 1 : 0.45 }}><MotifIcon name="medal" size={56} plate /></View>
                {!got ? <View style={{ position: 'absolute', top: space(3), right: space(3) }}><Icon name="lock" size={14} color={t.text3} /></View> : null}
                <Text adjustsFontSizeToFit minimumFontScale={0.8} textBreakStrategy="simple" android_hyphenationFrequency="none" style={{ fontFamily: fonts.bodyBold, fontSize: fs.meta, lineHeight: 17, color: got ? t.text : t.text2, textAlign: 'center' }}>{a.title}</Text>
                <Text style={{ fontFamily: fonts.body, fontSize: fs.xs, lineHeight: 16, color: t.text2, textAlign: 'center' }}>{a.desc}</Text>
              </Pressable>
            );
          })}
        </View>
        <Sheet visible={!!achOpen} onClose={() => setAchOpen(null)} title={achOpen?.title || ''}>
          {achOpen ? (() => {
            const got = !!state.achievements[achOpen.id];
            const pr = achievementProgress(achOpen.id, state);
            return (
              <View style={{ gap: 10 }}>
                <T v="body">{achOpen.desc}.</T>
                {got ? <T v="bodyBold" color={t.successText}>Conquistada · +20 euros</T> : pr ? (
                  <>
                    <ProgressBar value={pr.have / pr.need} height={8} color={t.primary} />
                    <T v="small" style={tnum}>{pr.have} de {pr.need} {pr.unit}</T>
                  </>
                ) : <T v="small">Ainda não. Vale +20 euros quando acontecer.</T>}
              </View>
            );
          })() : null}
        </Sheet>
      </View>
    );
  };

  return (
    <View ref={wrapRef} style={{ flex: 1, backgroundColor: t.bg }}>
      <ScrollView ref={svRef} onScroll={(e) => { svOff.current = e.nativeEvent.contentOffset.y; }} scrollEventThrottle={32} keyboardShouldPersistTaps="handled" contentContainerStyle={{ padding: 20, paddingTop: insets.top + 16, paddingBottom: 50 + kbPad }} refreshControl={<RefreshControl refreshing={loading} onRefresh={loadFriends} />}>
        {header}
        <Segmented value={tab} onChange={setTab} items={[['semana', 'Semana'], ['amigos', 'Amigos'], ['conquistas', 'Conquistas']]} />
        {tab === 'semana' ? renderWeek() : tab === 'amigos' ? renderFriends() : renderAchievements()}
      </ScrollView>
      {settle ? <SettlePoster settle={settle} /> : null}
    </View>
  );
}

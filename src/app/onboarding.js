import React, { useMemo, useState } from 'react';
import { View, TextInput, Text, ScrollView, Pressable } from 'react-native';
import { KeyboardAwareView } from '../components/keyboard';
import { Alert } from '../services/dialog';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useStore } from '../store';
import { useTheme, fonts, radius, tnum, fs } from '../theme';
import { T, Button, ProgressBar, Tap, Bubble } from '../components/ui';
import Duck from '../components/Duck';
import Icon from '../components/Icon';
import Awning from '../components/Awning';
import { Appear, AudioButton } from '../components/extras';
import { PLACEMENT } from '../content/extras';
import { shuffle } from '../engine/exercises';
import { signInWithGoogle } from '../services/auth';
import { fetchBackup, fetchLegacy } from '../services/cloud';
import { fx } from '../services/feedback';
import { TactileActionButton } from '../components/kit';
import { OptionCard } from '../components/Exercises';
import { DuckIllustration } from '../components/art/illustration';

// Onboarding invertido (Le Canard 3.0): primeiro a pessoa APRENDE (60 segundos, 3 frases), depois responde 3 passos
// (nome, nível, ritmo). Valor antes de pedir dados; o "por que você quer aprender" saiu (não era usado em lugar nenhum).
const MICRO = [
  { fr: 'Bonjour !', a: 'Olá!', o: ['Olá!', 'Obrigado!', 'Até logo!'] },
  { fr: 'Merci.', a: 'Obrigado.', o: ['Por favor.', 'Obrigado.', 'Bom dia.'] },
  { fr: "Je m'appelle Canard.", a: 'Eu me chamo Canard.', o: ['Eu gosto de pato.', 'Eu me chamo Canard.', 'Eu sou de Paris.'] },
];
function MicroLesson({ onDone }) {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const [i, setI] = useState(0);
  const [chosen, setChosen] = useState(null);
  const done = i >= MICRO.length;
  const q = MICRO[Math.min(i, MICRO.length - 1)];
  const pick = (o) => {
    if (chosen) return;
    setChosen(o);
    if (o === q.a) fx.correct(); else fx.wrong();
  };
  const next = () => { setChosen(null); setI(i + 1); };
  if (done) {
    return (
      <View style={{ flex: 1, backgroundColor: t.bg, paddingTop: insets.top, paddingHorizontal: 20, paddingBottom: insets.bottom + 20 }}>
        <Awning style={{ marginHorizontal: -20 }} />
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: 16 }}>
          <DuckIllustration mood="proud" accessory="beret" sceneTheme="paris" size={180} />
          <T v="h1" center>Você já entendeu francês!</T>
          <T v="body" center color={t.text2}>Três frases em menos de um minuto. Agora, três perguntas rápidas para o Canard montar o seu caminho.</T>
        </View>
        <TactileActionButton testID="kb-primary" title="Continuar" onPress={onDone} />
      </View>
    );
  }
  const ok = chosen === q.a;
  return (
    <View style={{ flex: 1, backgroundColor: t.bg, paddingTop: insets.top, paddingHorizontal: 20, paddingBottom: insets.bottom + 20 }}>
      <Awning style={{ marginHorizontal: -20, marginBottom: 8 }} />
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
        <ProgressBar value={(i + (chosen ? 1 : 0)) / MICRO.length} style={{ flex: 1 }} height={6} />
        <Pressable onPress={onDone} accessibilityRole="button" style={{ minHeight: 44, justifyContent: 'center', paddingHorizontal: 8 }}>
          <Text style={{ fontFamily: fonts.bodyBold, fontSize: fs.sm, color: t.link }}>Pular</Text>
        </Pressable>
      </View>
      <T v="label" style={[{ marginTop: 20 }, tnum]}>Sua primeira aula · {i + 1} de {MICRO.length}</T>
      <T v="h2" style={{ marginTop: 6 }}>O que isto significa?</T>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, marginTop: 20, padding: 16, borderRadius: radius.lg, backgroundColor: t.surface, borderWidth: 1, borderColor: t.hairline }}>
        <AudioButton key={q.fr} text={q.fr} size={52} autoPlay />
        <Text accessibilityLanguage="fr-FR" style={{ flex: 1, fontFamily: fonts.displayItalic, fontSize: fs.frq, lineHeight: 32, color: t.text }}>{q.fr}</Text>
      </View>
      {/* A legenda mora junto do card de áudio, não sozinha no rodapé. */}
      <T v="caption" color={t.text2} style={{ marginTop: 6 }}>Toque no alto-falante para ouvir de novo</T>
      <View style={{ gap: 10, marginTop: 20 }}>
        {/* 6.3: mesmas opções da lição (componente único), com o mesmo estado certo/errado. */}
        {q.o.map((o) => {
          const st = chosen ? (o === q.a ? 'ok' : o === chosen ? 'bad' : null) : null;
          return <OptionCard key={o} label={o} selected={chosen === o} status={st} disabled={!!chosen} onPress={() => pick(o)} />;
        })}
      </View>
      {/* O anfitrião ocupa o espaço que sobra e reage à resposta. */}
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
        <Duck size={chosen ? 96 : 144} hop={!!ok && !!chosen} mood={!chosen ? 'think' : ok ? 'celebrate' : 'comfort'} />
      </View>
      {chosen ? (
        <View style={{ gap: 10 }}>
          <T v="bodyBold" color={ok ? t.successText : t.text}>{ok ? 'Isso! ' : 'Quase. '}<Text style={{ fontFamily: fonts.body }}>“{q.fr}” = “{q.a}”</Text></T>
          <TactileActionButton testID="kb-primary" title="Continuar" onPress={next} />
        </View>
      ) : null}
    </View>
  );
}

const LEVELS = [
  { id: 'zero', label: 'Nada, estou começando', emoji: '🥚', sub: 'Começo pela unidade 1' },
  { id: 'some', label: 'Sei algumas palavras', emoji: '🐣', sub: 'Posso fazer um teste rápido' },
  { id: 'talk', label: 'Consigo conversar', emoji: '🦆', sub: 'Teste de nivelamento recomendado' },
  { id: 'adv', label: 'Sou avançado', emoji: '🗼', sub: 'O teste pode liberar até o C1' },
];
const MINUTES = [
  { v: 5, label: 'Tranquilo', sub: '5 min por dia' },
  { v: 10, label: 'Regular', sub: '10 min por dia' },
  { v: 15, label: 'Sério', sub: '15 min por dia' },
  { v: 20, label: 'Intenso', sub: '20 min por dia' },
];
const TIMES = [
  { h: 8, m: 0, label: '08:00', emoji: '🌅' },
  { h: 12, m: 30, label: '12:30', emoji: '🥪' },
  { h: 19, m: 0, label: '19:00', emoji: '🌆' },
  { h: 21, m: 30, label: '21:30', emoji: '🌙' },
];

function Option({ selected, onPress, emoji, label, sub, style }) {
  const t = useTheme();
  return (
    <Tap onPress={onPress} accessibilityState={{ selected }} style={[{ flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 56, paddingVertical: 12, paddingHorizontal: 16, borderRadius: radius.md, borderWidth: selected ? 1.5 : 1, borderColor: selected ? t.text : t.border, backgroundColor: selected ? t.surface2 : t.surface }, style]}>
      <View style={{ flex: 1, gap: 2 }}>
        <T v="bodyBold">{label}</T>
        {sub ? <T v="small">{sub}</T> : null}
      </View>
      {selected ? <Icon name="check" size={20} color={t.text} stroke={2.4} /> : null}
    </Tap>
  );
}

export default function Onboarding() {
  const { state, actions } = useStore();
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const [intro, setIntro] = useState(true); // micro-aula antes das perguntas
  const [step, setStep] = useState(0);
  const [name, setName] = useState(state.profile.name || '');
  const reason = null;
  const [level, setLevel] = useState(null);
  const [minutes, setMinutes] = useState(10);
  const [time, setTime] = useState(TIMES[2]);
  const [remind, setRemind] = useState(true);
  const [unlocked, setUnlocked] = useState(1);
  const [placing, setPlacing] = useState(false);
  const [goPlacement, setGoPlacement] = useState(false);
  const [pi, setPi] = useState(0);
  const [pScore, setPScore] = useState([]);
  const [chosen, setChosen] = useState(null);
  const [loggingIn, setLoggingIn] = useState(false);
  const placement = useMemo(() => PLACEMENT.map((p) => ({ ...p, o: shuffle(p.o) })), []);

  // 3 passos: nome → nível → ritmo (meta diária + lembrete na mesma tela).
  const total = 3;
  const bubbles = [
    'Bonjour ! Eu sou o Canard, seu professor de francês. Como posso te chamar?',
    `Enchanté, ${name.trim() || 'mon ami'} ! Quanto você já sabe de francês?`,
    'Quanto tempo por dia você quer estudar? E quer um lembrete?',
  ];

  const canNext = [name.trim().length > 0, !!level, !!minutes][step];

  const finish = async () => {
    actions.completeOnboarding(
      { name: name.trim(), reason, startLevel: level, dailyMinutes: minutes, reminder: { enabled: remind, hour: time.h, minute: time.m } },
      unlocked
    );
    router.replace('/(tabs)');
    if (goPlacement) setTimeout(() => router.push('/placement'), 400);
  };

  const login = async () => {
    setLoggingIn(true);
    try {
      const a = await signInWithGoogle();
      actions.setAuth(a);
      const { backup } = await fetchBackup(a).catch(() => ({}));
      if (backup?.state) {
        actions.mergeCloud({ state: backup.state, xp: backup.state.xp });
        Alert.alert('Progresso recuperado!', 'Encontramos seu progresso salvo na nuvem.');
        router.replace('/(tabs)');
        return;
      }
      const legacy = await fetchLegacy(a);
      if (legacy?.xp) {
        actions.mergeCloud(legacy);
        Alert.alert('Que bom te ver de novo!', `Recuperamos seus ${legacy.xp} XP da versão anterior.`);
      }
      if (!name.trim()) setName(a.name?.split(' ')[0] || '');
    } catch (e) {
      if (e.message !== 'cancelado') Alert.alert('Não foi possível entrar', e.message);
    } finally {
      setLoggingIn(false);
    }
  };

  // ─── PLACEMENT TEST ─────────────────────────────────────
  if (placing) {
    const q = placement[pi];
    const answer = (opt) => {
      if (chosen) return;
      setChosen(opt);
      const ok = opt === q.a;
      ok ? fx.correct() : fx.wrong();
      setTimeout(() => {
        const scores = [...pScore, { unit: q.unit, ok }];
        setPScore(scores);
        setChosen(null);
        if (pi + 1 >= placement.length) {
          const firstWrong = scores.find((s) => !s.ok);
          const u = firstWrong ? firstWrong.unit : 20;
          setUnlocked(Math.max(1, u));
          setPlacing(false);
          setStep(2);
        } else setPi(pi + 1);
      }, 650);
    };
    return (
      <View style={{ flex: 1, backgroundColor: t.bg, paddingTop: insets.top + 12, paddingHorizontal: 20 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
          <Pressable onPress={() => { setPlacing(false); }} hitSlop={12} accessibilityRole="button" accessibilityLabel="Fechar o teste"><Icon name="close" size={24} color={t.text2} /></Pressable>
          <ProgressBar value={pi / placement.length} style={{ flex: 1 }} height={6} />
        </View>
        <T v="label" style={[{ marginTop: 24 }, tnum]}>Teste de nivelamento · {pi + 1}/{placement.length}</T>
        <T v="h2" style={{ marginTop: 8, marginBottom: 24 }}>{q.q}</T>
        <View style={{ gap: 12 }}>
          {q.o.map((o) => {
            const st = chosen ? (o === q.a ? 'ok' : o === chosen ? 'bad' : null) : null;
            return (
              <Tap key={o} onPress={() => answer(o)} style={{ minHeight: 56, justifyContent: 'center', paddingHorizontal: 16, paddingVertical: 14, borderRadius: radius.md, borderWidth: 1, borderColor: st === 'ok' ? t.success : st === 'bad' ? t.error : t.border, backgroundColor: st === 'ok' ? t.successSoft : st === 'bad' ? t.errorSoft : t.surface }}>
                <T v="bodyBold">{o}</T>
              </Tap>
            );
          })}
        </View>
        <T v="small" style={{ marginTop: 24 }}>Não sabe? Tudo bem, chute. O teste se adapta a você.</T>
      </View>
    );
  }

  // 6.3: Pular a primeira aula cai direto no nome, com nível "começando" já assumido (não repergunta à toa).
  if (intro) return <MicroLesson onDone={() => { setIntro(false); if (!level) setLevel('zero'); }} />;

  return (
    <KeyboardAwareView style={{ flex: 1, backgroundColor: t.bg }}>
      {/* Chegada ao café: o toldo no topo do onboarding. */}
      <Awning style={{ marginTop: insets.top }} />
      <View style={{ paddingTop: 8, paddingHorizontal: 20, flexDirection: 'row', alignItems: 'center', gap: 12 }}>
        {step > 0 ? (
          <Pressable onPress={() => setStep(step - 1)} hitSlop={12} accessibilityRole="button" accessibilityLabel="Voltar"><Icon name="back" size={24} color={t.text2} stroke={2} /></Pressable>
        ) : <View style={{ width: 24 }} />}
        <ProgressBar value={(step + 1) / total} style={{ flex: 1 }} height={6} />
        {/* 6.4: contador como na primeira aula. */}
        <Text style={[{ fontFamily: fonts.bodyBold, fontSize: fs.meta, color: t.text2 }, tnum]}>{step + 1} de {total}</Text>
      </View>
      <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: 140 }} keyboardShouldPersistTaps="handled">
        <View style={{ flexDirection: 'row', alignItems: 'flex-end', gap: 8, marginBottom: 24 }}>
          <Duck size={110} mood={step === 0 ? 'wave' : step === 1 ? 'think' : 'happy'} />
          <Appear key={step} style={{ flex: 1, marginBottom: 20 }}>
            <Bubble><T v="bodyBold">{bubbles[step]}</T></Bubble>
          </Appear>
        </View>

        {step === 0 && (
          // 6.4/8.4: caminho principal definido — quem entra com Google não digita nome (vem da conta, com a
          // origem escrita); quem prefere digitar usa o campo. O campo não aceita preenchimento automático do sistema.
          <View style={{ gap: 14 }}>
            {state.auth ? (
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, padding: 14, borderRadius: radius.md, backgroundColor: t.successSoft }}>
                <Icon name="check" size={18} color={t.successText} stroke={2.6} />
                <T v="bodyBold" style={{ flex: 1 }}>Conectado com Google · progresso salvo na nuvem</T>
              </View>
            ) : (
              <>
                <Button title="Entrar com Google" icon="cloud" onPress={login} loading={loggingIn} />
                <T v="small" center>Seu progresso fica salvo na nuvem e você entra no ranking.</T>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 4 }}>
                  <View style={{ flex: 1, height: 1, backgroundColor: t.border }} />
                  <T v="caption">ou digite só o seu nome</T>
                  <View style={{ flex: 1, height: 1, backgroundColor: t.border }} />
                </View>
              </>
            )}
            <TextInput
              value={name}
              onChangeText={setName}
              placeholder="Seu nome"
              placeholderTextColor={t.text3}
              autoComplete="off"
              importantForAutofill="no"
              textContentType="none"
              accessibilityLabel="Seu nome"
              style={{ fontFamily: fonts.bodyBold, fontSize: fs.lg, color: t.text, backgroundColor: t.surface, borderWidth: 1, borderColor: t.inputBorder, borderRadius: radius.md, paddingHorizontal: 16, minHeight: 56 }}
            />
            {state.auth && name && name === (state.auth.name || '').split(' ')[0] ? <T v="caption" color={t.text2}>Nome da sua conta Google · pode editar</T> : null}
          </View>
        )}

        {step === 1 && (
          <View style={{ gap: 8 }}>
            {LEVELS.map((l) => <Option key={l.id} selected={level === l.id} onPress={() => setLevel(l.id)} label={l.label} sub={l.sub} />)}
            {unlocked > 1 ? (
              <T v="bodyBold" style={{ marginTop: 16 }}>Resultado do teste: começar pela unidade {unlocked}.</T>
            ) : null}
          </View>
        )}

        {step === 2 && (
          <View style={{ gap: 8 }}>
            {MINUTES.map((m) => <Option key={m.v} selected={minutes === m.v} onPress={() => setMinutes(m.v)} label={m.label} sub={m.sub} />)}
          </View>
        )}

        {step === 2 && (
          <View style={{ gap: 14, marginTop: 24 }}>
            {/* 6.4: lembrete é OUTRA decisão, separada do ritmo. O pedido de notificação vem só depois da
                primeira lição, com este horário guardado ("Te lembro às 19:00, como você pediu"). */}
            <T v="label" color={t.text2}>Lembrete diário (opcional)</T>
            <View style={{ flexDirection: 'row', gap: 8 }}>
              <Option selected={remind} onPress={() => setRemind(true)} label="Quero" style={{ flex: 1 }} />
              <Option selected={!remind} onPress={() => setRemind(false)} label="Agora não" style={{ flex: 1 }} />
            </View>
            {remind ? (
              <View style={{ flexDirection: 'row', gap: 8 }}>
                {TIMES.map((tm) => {
                  const on = time.label === tm.label;
                  return (
                    <Tap key={tm.label} onPress={() => setTime(tm)} accessibilityState={{ selected: on }} style={{ flex: 1, minHeight: 48, alignItems: 'center', justifyContent: 'center', borderRadius: radius.md, borderWidth: on ? 1.5 : 1, borderColor: on ? t.text : t.border, backgroundColor: on ? t.surface2 : t.surface }}>
                      <Text style={[{ fontFamily: fonts.bodyBold, fontSize: fs.md, color: on ? t.text : t.text2 }, tnum]}>{tm.label}</Text>
                    </Tap>
                  );
                })}
              </View>
            ) : null}
          </View>
        )}
      </ScrollView>

      <View style={{ position: 'absolute', left: 0, right: 0, bottom: 0, padding: 20, paddingBottom: 20 + insets.bottom, backgroundColor: t.bg, borderTopWidth: 1, borderTopColor: t.border, gap: 10 }}>
        {step === 1 && (level === 'some' || level === 'talk' || level === 'adv') && unlocked === 1 ? (
          <>
            <TactileActionButton title="Fazer o teste de nível (estilo TCF)" icon="target" onPress={() => { setGoPlacement(true); setStep(2); }} />
            <Button title="Começar do zero" variant="ghost" onPress={() => setStep(2)} small />
          </>
        ) : (
          <TactileActionButton
            testID="kb-primary"
            title={step === total - 1 ? 'Começar a aprender' : 'Continuar'}
            disabled={!canNext}
            onPress={() => (step === total - 1 ? finish() : setStep(step + 1))}
          />
        )}
      </View>
    </KeyboardAwareView>
  );
}

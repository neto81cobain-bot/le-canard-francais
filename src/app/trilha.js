// Trilha completa (Le Canard 3.0, Fase 3): saiu da aba Aprender para uma tela própria.
// Aprender mostra só a próxima lição e as 3 seguintes; aqui fica o mapa do metrô inteiro, aberto já na unidade atual.
import { ChipScroll } from '../components/kit';
import React, { useMemo, useRef, useState, useEffect } from 'react';
import { View, ScrollView, Text, Pressable } from 'react-native';
import { toast } from '../services/dialog';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useStore } from '../store';
import { useTheme, fonts, radius, tnum, elevation, METRO, type, fs } from '../theme';
import { T, Chip, Button, Tap, Sheet, IconTile } from '../components/ui';
import Icon from '../components/Icon';
import { MotifIcon } from '../components/art/illustration';
import { Plaque } from '../components/Paris';
import { UNITS, lessonState, unitProgress, nextLesson } from '../content';
import { CULTURE } from '../content/extras';
import { dueItems } from '../store/logic';
import { fx } from '../services/feedback';

// ─── MÉTRO ────────────────────────────────────────────────
// Cada lição é uma estação na linha da unidade. A linha corre na vertical à esquerda (como no mapa
// pendurado dentro do vagão) e o nome da estação fica ao lado, em letreiro. A linha inteira é tocável
// (alvo grande, Fitts), não só a bolinha.
function Station({ name, sub, status, line, first, last, reachedAbove, reachedBelow, onPress, label, stars, needsReview, icon }) {
  // Minimalista: linha de 4 px, bolinhas de 14 (a atual 18, laranja), nome em texto de interface (15–16),
  // sem pato e sem letreiro gigante. A trilha vira uma lista que se lê de relance.
  const t = useTheme();
  const done = status === 'done';
  const locked = status === 'locked';
  const current = status === 'current';
  const grey = t.mode === 'dark' ? t.surface3 : t.border;
  // Estado por forma + cor + ícone (8.6/7.9), não só cor: feita = círculo cheio com check; atual = maior,
  // laranja, com anel e o selo COMEÇAR; bloqueada = cinza com cadeado.
  const size = current ? 26 : 20;
  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={label} style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'stretch', minHeight: current ? 60 : 50, opacity: pressed ? 0.6 : 1 })}>
      <View style={{ width: 32, alignItems: 'center' }}>
        <View style={{ position: 'absolute', top: 0, height: '50%', width: 4, backgroundColor: first ? 'transparent' : reachedAbove ? line : grey }} />
        <View style={{ position: 'absolute', bottom: 0, height: '50%', width: 4, backgroundColor: last ? 'transparent' : reachedBelow ? line : grey }} />
        <View style={{ flex: 1, justifyContent: 'center' }}>
          <View style={{ width: size, height: size, borderRadius: size / 2, alignItems: 'center', justifyContent: 'center', backgroundColor: current ? t.accent : done ? line : locked ? grey : t.bg, borderWidth: current || done || locked ? 0 : 2, borderColor: line, ...(current ? { boxShadow: `0px 0px 0px 5px ${t.currentRing}` } : null) }}>
            {done ? <Icon name="check" size={12} color={t.onPrimary} stroke={3.2} /> : locked ? <Icon name="lock" size={11} color={t.text3} stroke={2.4} /> : current ? <Icon name="play" size={12} color={t.onAccent} fill={t.onAccent} /> : null}
          </View>
        </View>
      </View>
      <View style={{ flex: 1, justifyContent: 'center', paddingVertical: 6, paddingLeft: 12, paddingRight: 8 }}>
        {current ? (
          <View style={{ alignSelf: 'flex-start', paddingHorizontal: 8, height: 20, justifyContent: 'center', borderRadius: radius.full, backgroundColor: t.accent, marginBottom: 2 }}>
            <Text style={{ fontFamily: fonts.bodyBold, fontSize: fs.x11, letterSpacing: 0.6, color: t.onAccent }}>COMEÇAR</Text>
          </View>
        ) : null}
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
          {icon ? <Icon name={icon} size={14} color={locked ? t.text3 : t.text2} /> : null}
          <Text style={{ flexShrink: 1, fontFamily: current ? fonts.bodyBold : fonts.bodySemi, fontSize: current ? 16 : 15, lineHeight: 21, color: locked ? t.text3 : t.text }}>{name}</Text>
          {needsReview ? <Text style={{ fontFamily: fonts.bodySemi, fontSize: fs.xs, color: t.error }}>· revisar</Text> : done && stars ? <Text importantForAccessibility="no" accessibilityElementsHidden style={{ fontFamily: fonts.body, fontSize: fs.x11, color: t.goldText, letterSpacing: 1 }}>{'★'.repeat(stars)}{'☆'.repeat(3 - stars)}</Text> : null}
        </View>
        {sub ? <Text style={{ fontFamily: fonts.body, fontSize: fs.meta, lineHeight: 18, color: t.text3 }}>{sub}</Text> : null}
      </View>
      {!locked ? <View style={{ justifyContent: 'center' }}><Icon name="chevron" size={14} color={t.text3} /></View> : null}
    </Pressable>
  );
}

export default function Trilha() {
  const { state, actions } = useStore();
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const scrollRef = useRef(null);
  const unitY = useRef({});
  const [chest, setChest] = useState(null);
  const [noteOpen, setNoteOpen] = useState(false);
  const [openUnits, setOpenUnits] = useState({});
  const setLockedInfo = (msg) => msg && toast(msg, 'info');
  const [peek, setPeek] = useState(null);
  const [awayFromCurrent, setAwayFromCurrent] = useState(0);
  const [stickyUnit, setStickyUnit] = useState(null);
  const next = useMemo(() => nextLesson(state), [state.lessons, state.unitTests, state.unlockedUnit]);
  const due = useMemo(() => dueItems(state.srs, Date.now(), 200), [state.srs]);
  const dueByLesson = useMemo(() => {
    const m = {};
    due.forEach((d) => d.lessonId && (m[d.lessonId] = (m[d.lessonId] || 0) + 1));
    return m;
  }, [due]);

  // Abre já na unidade atual (a tela existe para achar onde você está).
  useEffect(() => {
    const cur = next?.unit?.id;
    if (!cur) return;
    const id = setTimeout(() => {
      const y = unitY.current[cur];
      if (y) scrollRef.current?.scrollTo({ y: Math.max(0, y - 16), animated: false });
    }, 60);
    return () => clearTimeout(id);
  }, []);

  const openChest = (id) => {
    const r = actions.openChest(id);
    fx.chest();
    setChest(r);
  };

  return (
    <View style={{ flex: 1, backgroundColor: t.bg }}>
      <View style={{ paddingTop: insets.top + 4, paddingHorizontal: 8, paddingBottom: 4, flexDirection: 'row', alignItems: 'center', gap: 4 }}>
        <Pressable onPress={() => router.back()} accessibilityRole="button" accessibilityLabel="Voltar" style={{ width: 48, height: 48, alignItems: 'center', justifyContent: 'center' }}>
          <Icon name="back" size={22} color={t.text} />
        </Pressable>
        <Text accessibilityRole="header" style={[type.sectionTitle, { color: t.text, flex: 1 }]}>Sua trilha</Text>
      </View>
      {/* 5.5: salto rápido por nível. Toque leva à primeira unidade do nível. */}
      <ChipScroll pad={20} style={{ paddingBottom: 8 }}>
        {[...new Set(UNITS.map((u) => u.level))].map((lv) => {
          const first = UNITS.find((u) => u.level === lv);
          const here = UNITS[Math.min(UNITS.length, state.unlockedUnit || 1) - 1]?.level === lv;
          return (
            <Pressable key={lv} accessibilityRole="button" accessibilityLabel={`Ir para o nível ${lv}`} accessibilityState={{ selected: here }}
              onPress={() => { const y = unitY.current[first.id]; if (y != null) scrollRef.current?.scrollTo({ y: Math.max(0, y - 8), animated: true }); }}
              style={{ minHeight: 44, minWidth: 52, paddingHorizontal: 14, borderRadius: radius.full, alignItems: 'center', justifyContent: 'center', backgroundColor: here ? t.accent : 'transparent', borderWidth: 1, borderColor: here ? t.accent : t.borderStrong }}>
              <Text style={{ fontFamily: fonts.bodyBold, fontSize: fs.sm, color: here ? t.onAccent : t.text }}>{lv}</Text>
            </Pressable>
          );
        })}
      </ChipScroll>
      <View style={{ flex: 1 }}>
      <ScrollView
        ref={scrollRef}
        scrollEventThrottle={64}
        onScroll={(e) => {
          const y = e.nativeEvent.contentOffset.y;
          let su = null;
          for (const u of UNITS) { const uy = unitY.current[u.id]; if (uy != null && uy + 110 <= y) su = u.id; }
          if (su !== stickyUnit) setStickyUnit(su);
          const target = unitY.current[next?.unit?.id];
          if (target == null) return;
          const dir = y > target + 500 ? -1 : y < target - 700 ? 1 : 0;
          if (dir !== awayFromCurrent) setAwayFromCurrent(dir);
        }}
        contentContainerStyle={{ paddingHorizontal: 20, paddingTop: 0, paddingBottom: 40 }} showsVerticalScrollIndicator={false}>
        {UNITS.map((unit, ui) => {
          const line = METRO[ui % METRO.length];
          const prog = unitProgress(state, unit);
          const unitLocked = unit.number > state.unlockedUnit;
          const testAvailable = !unitLocked && prog.done === prog.total;
          // Estações na ordem; o baú entra como "correspondência" depois da 3ª lição.
          const stops = [];
          unit.lessons.forEach((l, li) => {
            const st0 = lessonState(state, unit, l);
            // Um só "você está aqui" na trilha toda: a próxima lição de verdade. Outras liberadas viram estação comum.
            stops.push({ kind: 'lesson', l, li, st: st0 === 'current' && next?.lesson?.id !== l.id ? 'open' : st0 });
            if (li === 2) {
              const cid = unit.id + '-c1';
              const avail = unit.lessons.slice(0, 3).every((x) => state.lessons[x.id]?.done);
              stops.push({ kind: 'chest', cid, avail, open: !!state.chests[cid] });
            }
          });
          // O baú não interrompe a linha: ela segue colorida se a estação seguinte já foi alcançada.
          const reached = (k) => k.kind === 'lesson' ? k.st === 'done' : k.avail;
          const lessonsNodes = stops.map((k, i) => {
            const first = i === 0, last = i === stops.length - 1;
            const above = !first && reached(stops[i - 1]);
            const below = reached(k);
            if (k.kind === 'chest') {
              return (
                <Station key={k.cid} name={k.open ? 'Correspondance' : 'Correspondance · baú'} sub={k.open ? 'Baú aberto' : k.avail ? 'Toque para abrir o baú' : 'Abre depois da 3ª estação'} icon="gift"
                  status={k.open ? 'done' : k.avail ? 'open' : 'locked'} line={line} first={first} last={last} reachedAbove={above} reachedBelow={below}
                  label={k.open ? 'Baú já aberto' : k.avail ? 'Abrir baú' : 'Baú bloqueado'}
                  onPress={() => (k.open ? null : k.avail ? openChest(k.cid) : setLockedInfo('Complete as 3 primeiras lições da unidade para abrir este baú.'))} />
              );
            }
            const { l, li, st } = k;
            const stars = state.lessons[l.id]?.stars;
            const review = st === 'done' && (dueByLesson[l.id] || 0) >= 2;
            return (
              <Station key={l.id} name={l.title} sub={l.goal || (l.story ? 'História' : null)} status={st} line={line} first={first} last={last} reachedAbove={above} reachedBelow={below}
                stars={stars} needsReview={review} icon={l.story ? 'book' : null}
                label={[`Estação ${li + 1}, ${l.title}`, st === 'done' ? `concluída${stars ? `, ${stars} de 3 estrelas` : ''}` : st === 'locked' ? 'bloqueada' : 'próxima lição', review ? 'precisa revisar' : null].filter(Boolean).join(', ')}
                onPress={() => {
                  if (st === 'locked') return setLockedInfo(unitLocked ? `Passe no teste da unidade ${unit.number - 1} para liberar esta unidade. Se já sabe o conteúdo, use “Pular pra cá” no cartão da unidade.` : 'Complete a lição anterior para liberar esta.');
                  setPeek({ lesson: l, unit, done: st === 'done', index: li + 1, total: unit.lessons.length, review });
                }} />
            );
          });
          const culture = CULTURE[ui % CULTURE.length];
          return (
            <View key={unit.id} onLayout={(e) => (unitY.current[unit.id] = e.nativeEvent.layout.y)} style={{ marginTop: ui === 0 ? 8 : 32 }}>
              <Plaque unit={unit} line={line} locked={unitLocked} prog={prog}>
                {/* ações da unidade como links pequenos (44 px de altura de toque, texto de 14) */}
                <View style={{ flexDirection: 'row', gap: 20, paddingLeft: 40 }}>
                  <Pressable onPress={() => router.push({ pathname: '/unit/[id]', params: { id: unit.id } })} hitSlop={6} accessibilityRole="button" accessibilityLabel={`Guia da unidade ${unit.number}, ${unit.title}`} style={({ pressed }) => ({ minHeight: 36, flexDirection: 'row', alignItems: 'center', gap: 6, opacity: pressed ? 0.5 : 1 })}>
                    <Icon name="book" size={15} color={t.link} />
                    <Text style={{ fontFamily: fonts.bodySemi, fontSize: fs.sm, color: t.link }}>Guia</Text>
                  </Pressable>
                  <Pressable onPress={() => router.push({ pathname: '/practice/[mode]', params: { mode: 'test', unit: unit.id } })} hitSlop={6} accessibilityRole="button" accessibilityLabel={prog.tested ? `Refazer teste da unidade, nota ${state.unitTests[unit.id]}%` : unitLocked ? 'Fazer o teste para pular até esta unidade' : 'Teste da unidade'} style={({ pressed }) => ({ minHeight: 36, flexDirection: 'row', alignItems: 'center', gap: 6, opacity: pressed ? 0.5 : 1 })}>
                    <Icon name={prog.tested ? 'trophy' : unitLocked ? 'lock' : 'target'} size={15} color={testAvailable && !prog.tested ? t.accent : t.link} />
                    <Text style={[{ fontFamily: fonts.bodySemi, fontSize: fs.sm, color: testAvailable && !prog.tested ? t.accent : t.link }, tnum]}>{prog.tested ? `Teste · ${state.unitTests[unit.id]}%` : unitLocked ? 'Pular pra cá' : testAvailable ? 'Fazer o teste' : 'Teste da unidade'}</Text>
                  </Pressable>
                </View>
              </Plaque>
              {/* Unidades bloqueadas ficam recolhidas: só a placa e uma linha. A trilha encolhe de ~16 para ~6 telas
                  e o que importa (onde você está) não se perde no meio de dezenas de estações cinza. */}
              {unitLocked && !openUnits[unit.id] ? (
                <Pressable onPress={() => setOpenUnits((o) => ({ ...o, [unit.id]: true }))} accessibilityRole="button" accessibilityLabel={`Ver as ${unit.lessons.length} estações da unidade ${unit.number}`} style={({ pressed }) => ({ minHeight: 48, flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 8, marginTop: 4, opacity: pressed ? 0.6 : 1 })}>
                  <Icon name="lock" size={15} color={t.text3} />
                  <Text style={{ flex: 1, fontFamily: fonts.bodySemi, fontSize: fs.sm, color: t.text2 }}>{unit.lessons.length} estações · {unit.lessons.map((x) => x.title).slice(0, 2).join(', ')}…</Text>
                  <Icon name="down" size={16} color={t.text3} />
                </Pressable>
              ) : (
              <View style={{ paddingTop: 12, paddingBottom: 4 }}>{lessonsNodes}</View>
              )}
              {/* culture note */}
              {unit.id === next?.unit?.id ? (
                <Pressable onPress={() => setNoteOpen((v) => !v)} accessibilityRole="button" accessibilityState={{ expanded: noteOpen }} accessibilityLabel={`Nota cultural: ${culture.title}`}
                  style={({ pressed }) => ({ marginTop: 16, padding: 12, gap: 8, borderRadius: radius.md, backgroundColor: pressed ? t.surface2 : t.surface, borderWidth: 1, borderColor: t.hairline })}>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
                    <MotifIcon name="cup" size={36} />
                    <View style={{ flex: 1 }}>
                      <Text style={{ fontFamily: fonts.bodySemi, fontSize: fs.xs, color: t.text3 }}>Nota cultural</Text>
                      <Text style={{ fontFamily: fonts.bodyBold, fontSize: fs.btn, lineHeight: 20, color: t.text }}>{culture.title}</Text>
                    </View>
                    <Icon name={noteOpen ? 'down' : 'chevron'} size={18} color={t.text3} />
                  </View>
                  {noteOpen ? <Text style={{ fontFamily: fonts.body, fontSize: fs.sm, lineHeight: 21, color: t.text2 }}>{culture.text.replace(/\*/g, '')}</Text> : null}
                </Pressable>
              ) : null}
            </View>
          );
        })}
      </ScrollView>
      {stickyUnit ? (() => {
        const u = UNITS.find((x) => x.id === stickyUnit);
        const pr = unitProgress(state, u);
        const lockedU = u.number > state.unlockedUnit;
        return (
          <Tap
            onPress={() => router.push({ pathname: '/unit/[id]', params: { id: u.id } })}
            scaleTo={0.99}
            accessibilityLabel={`Unidade ${u.number}, ${u.title}. Abrir guia`}
            style={{ position: 'absolute', top: 0, left: 12, right: 12, paddingHorizontal: 14, paddingVertical: 8, borderRadius: radius.md, backgroundColor: t.surface, flexDirection: 'row', alignItems: 'center', gap: 10, ...elevation(t, 2) }}>
            <View style={{ flex: 1 }}>
              <T v="caption" color={t.text3} style={tnum}>Unidade {u.number} · {pr.done}/{pr.total}</T>
              <Text style={{ fontFamily: fonts.bodyBold, fontSize: fs.btn, lineHeight: 20, color: lockedU ? t.text2 : t.text }}>{u.title}</Text>
            </View>
            <Icon name="book" size={18} color={t.text2} />
          </Tap>
        );
      })() : null}
      </View>

      {awayFromCurrent && next?.unit ? (
        <Tap
          onPress={() => {
            const y = unitY.current[next.unit.id];
            if (y != null) scrollRef.current?.scrollTo({ y: Math.max(0, y - 120), animated: true });
          }}
          accessibilityLabel="Voltar para a lição atual"
          style={{ position: 'absolute', right: 20, bottom: 24, width: 52, height: 52, borderRadius: 26, backgroundColor: t.accent, alignItems: 'center', justifyContent: 'center', ...elevation(t, 2), borderWidth: 0 }}>
          <View style={{ transform: [{ rotate: awayFromCurrent < 0 ? '-90deg' : '90deg' }] }}>
            <Icon name="chevron" size={24} color={t.onAccent} stroke={2.6} />
          </View>
        </Tap>
      ) : null}

      <Sheet visible={!!peek} onClose={() => setPeek(null)} title={peek ? `Unidade ${peek.unit.number} · Lição ${peek.index} de ${peek.total}` : ''}>
        {peek ? (
          <View style={{ gap: 6 }}>
            <Text style={{ fontFamily: fonts.display, fontSize: fs.prompt, lineHeight: 34, letterSpacing: -0.5, color: t.text }}>{peek.lesson.title}</Text>
            {peek.lesson.goal ? <T v="body" color={t.text2}>{peek.lesson.goal}</T> : null}
            {peek.done ? (
              <T v="small" color={t.text3} style={{ marginTop: 2 }}>{peek.review ? 'Algumas palavras desta lição estão para revisar.' : 'Lição concluída. Refazer ajuda a fixar.'}</T>
            ) : null}
            <Button
              title={peek.done ? 'Revisar lição' : 'Começar'}
              variant={peek.done ? 'secondary' : undefined}
              onPress={() => { const id = peek.lesson.id; setPeek(null); router.push({ pathname: '/lesson/[id]', params: { id } }); }}
              style={{ alignSelf: 'stretch', marginTop: 12 }}
            />
          </View>
        ) : null}
      </Sheet>

      <Sheet visible={!!chest} onClose={() => setChest(null)} title="Baú aberto">
        <View style={{ alignItems: 'center', gap: 10 }}>
          <IconTile icon="gift" size={72} tone="xp" />
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 10, marginTop: 4 }}>
            <Chip icon="bolt" label={`+${chest?.xp || 0} XP`} big />
            <Chip icon="euro" label={`+${chest?.coins || 0} euros`} big />
            {chest?.freeze ? <Chip label="+1 proteção de ofensiva" big /> : null}
          </View>
          {chest?.freeze ? <T v="small" center>Você ganhou um Croissant de reserva: ele protege sua ofensiva num dia sem estudo.</T> : null}
          <Button title="Pegar" onPress={() => setChest(null)} style={{ alignSelf: 'stretch', marginTop: 8 }} />
        </View>
      </Sheet>
    </View>
  );
}

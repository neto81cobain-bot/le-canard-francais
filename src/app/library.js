// Biblioteca: everything to read and listen to, in one place.
// Tabs: Histórias · Aventuras · Notícias · Música — with Fácil / Médio / Difícil and level locks.
import React, { useState } from 'react';
import { View, Text } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { useStore } from '../store';
import { useTheme, fonts, radius, METRO, onLine } from '../theme';
import { T, Screen, Tap, Chip } from '../components/ui';
import Icon from '../components/Icon';
import Duck from '../components/Duck';
import TierTabs from '../components/TierTabs';
import { STORY_LIST, NEWS_LIST, storiesRead } from '../content/stories';
import { ADVENTURES } from '../content/adventures';
import { SONGS } from '../content/music';
import { SongList } from '../components/SongList';
import { TIERS, CEFR, tierOf, levelOpen, unlockAt, userLevel } from '../content/levels';
import { toast } from '../services/dialog';

const TABS = [
  ['stories', '📖', 'Histórias'],
  ['adventures', '🎮', 'Aventuras'],
  ['news', '📰', 'Notícias'],
  ['music', '🎵', 'Música'],
];
const TIER_TABS = TIERS.map((t) => ({ ...t, level: t.levels[0] }));

// Capa tipográfica (antes: emoji num quadrado colorido, o sinal mais citado de app feito por IA).
// A inicial do título em Fraunces itálica, na cor da marca, sobre papel: uma cor só, como o resto do app.
const ARTICLES = /^(l'|le |la |les |un |une |des |du |à |au |aux |dans |en )/i;
export function Cover({ title, color, size = 52, locked }) {
  const t = useTheme();
  const letter = (title.replace(ARTICLES, '').replace(/^[^A-Za-zÀ-ÿ]+/, '')[0] || title[0] || '?').toUpperCase();
  return (
    <View accessible={false} style={{ width: size, height: size, borderRadius: 12, backgroundColor: t.surface2, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>
      {locked ? <Icon name="lock" size={18} color={t.text3} /> : (
        <Text style={{ fontFamily: fonts.displayItalic, fontSize: size * 0.5, lineHeight: size * 0.62, color: t.ink }}>{letter}</Text>
      )}
    </View>
  );
}

function Row({ color, title, sub, right, locked, lockText, onPress }) {
  const t = useTheme();
  return (
    <Tap onPress={() => (locked ? toast(lockText) : onPress())} accessibilityLabel={[title, sub, locked ? 'bloqueada' : null].filter(Boolean).join(', ')} style={{ flexDirection: 'row', alignItems: 'center', gap: 14, paddingVertical: 10 }}>
      <Cover title={title} color={color} locked={locked} />
      <View style={{ flex: 1 }}>
        <Text numberOfLines={1} style={{ fontFamily: fonts.bodyBold, fontSize: 16, lineHeight: 21, color: locked ? t.text3 : t.text }}>{title}</Text>
        <Text numberOfLines={1} style={{ fontFamily: fonts.body, fontSize: 13, lineHeight: 18, color: t.text3 }}>{sub}</Text>
      </View>
      {right || (locked ? null : <Icon name="chevron" size={14} color={t.text3} />)}
    </Tap>
  );
}

const lineOfLevel = (lvl) => METRO[(Math.max(0, CEFR.indexOf(lvl)) * 3 + 1) % METRO.length];

const countBy = (list) => Object.fromEntries(TIER_TABS.map((x) => [x.id, list.filter((i) => tierOf(i.level).id === x.id).length]));

export default function Library() {
  const { tab: tabParam } = useLocalSearchParams();
  const { state } = useStore();
  const t = useTheme();
  const [tab, setTab] = useState(tabParam || 'stories');
  const [tier, setTier] = useState(() => tierOf(userLevel(state)).id);
  const filt = (list) => list.filter((i) => tierOf(i.level).id === tier).sort((a, b) => CEFR.indexOf(a.level) - CEFR.indexOf(b.level));

  return (
    <Screen title="Biblioteca">
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 12 }}>
        <Duck mood="teach" size={70} />
        <View style={{ flex: 1 }}>
          <T v="bodyBold">Ler e ouvir francês de verdade.</T>
          <T v="small">Seu nível: {userLevel(state)}. Você pode espiar um nível acima. Os outros abrem conforme você avança.</T>
        </View>
      </View>

      {/* Abas em texto com sublinhado (padrão da plataforma), sem emoji */}
      <View accessibilityRole="tablist" style={{ flexDirection: 'row', gap: 20, marginBottom: 8, borderBottomWidth: 1, borderBottomColor: t.border }}>
        {TABS.map(([id, , l]) => (
          <Tap key={id} onPress={() => setTab(id)} accessibilityRole="tab" accessibilityState={{ selected: tab === id }} style={{ minHeight: 44, justifyContent: 'center', borderBottomWidth: 2, borderBottomColor: tab === id ? t.ink : 'transparent', marginBottom: -1 }}>
            <Text style={{ fontFamily: tab === id ? fonts.bodyBold : fonts.bodySemi, fontSize: 15, color: tab === id ? t.text : t.text3 }}>{l}</Text>
          </Tap>
        ))}
      </View>

      {tab !== 'stories' ? (
        <TierTabs
          tiers={TIER_TABS}
          value={tier}
          onChange={setTier}
          counts={countBy(tab === 'news' ? NEWS_LIST : tab === 'music' ? SONGS : ADVENTURES)}
        />
      ) : null}
      <View style={{ height: 12 }} />

      {tab === 'stories' ? (
        <View style={{ gap: 0 }}>
          <T v="small">{storiesRead(state)}/{STORY_LIST.length} lidas · {Math.round(STORY_LIST.length / 20)} histórias por unidade, liberadas junto com as lições.</T>
          {STORY_LIST.map((s) => {
            const locked = s.unit > state.unlockedUnit;
            const done = state.stories?.[s.id];
            return (
              <Row
                key={s.id}
                color={METRO[(s.unit - 1) % METRO.length]}
                title={s.title}
                sub={locked ? `Libera na unidade ${s.unit}` : `${s.level} · ${s.pt}`}
                locked={locked}
                lockText={`Libera na unidade ${s.unit}`}
                right={done ? <Chip label={'★'.repeat(done.stars || 1)} color="#8A5A14" /> : null}
                onPress={() => router.push({ pathname: '/story/[id]', params: { id: s.id } })}
              />
            );
          })}
        </View>
      ) : tab === 'adventures' ? (
        <View style={{ gap: 0 }}>
          {filt(ADVENTURES).map((a) => {
            const done = state.adventures?.[a.id];
            const locked = !levelOpen(a.level, state);
            return (
              <Row key={a.id} color={lineOfLevel(a.level)} title={a.title} sub={`${a.level} · ${a.desc}`} locked={locked} lockText={`Libera no nível ${unlockAt(a.level)}`}
                right={done ? <Chip label={done.best ? '★' : '✓'} color={done.best ? '#8A5A14' : t.success} /> : null}
                onPress={() => router.push({ pathname: '/adventure/[id]', params: { id: a.id } })} />
            );
          })}
          {!filt(ADVENTURES).length ? <T v="small" center>Novas aventuras deste nível chegam em breve!</T> : null}
        </View>
      ) : tab === 'news' ? (
        <View style={{ gap: 0 }}>
          {filt(NEWS_LIST).map((s) => {
            const done = state.stories?.[s.id];
            const locked = !levelOpen(s.level, state);
            return (
              <Row key={s.id} color={lineOfLevel(s.level)} title={s.title} sub={`${s.level} · ${s.pt}`} locked={locked} lockText={`Libera no nível ${unlockAt(s.level)}`}
                right={done ? <Chip label={'★'.repeat(done.stars || 1)} color="#8A5A14" /> : null}
                onPress={() => router.push({ pathname: '/story/[id]', params: { id: s.id } })} />
            );
          })}
        </View>
      ) : (
        <SongList tier={tier} />
      )}
    </Screen>
  );
}

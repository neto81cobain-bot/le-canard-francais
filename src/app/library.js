// Biblioteca: tudo para ler e ouvir, em prateleiras por tema (Viagem, Casa e família, Comida...).
// Cada conteúdo é um cartão com o desenho do seu assunto. "Ver tudo" abre a coleção em grade (/colecao).
import React, { useState } from 'react';
import { View, Text, Pressable, ScrollView } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { useStore } from '../store';
import { useTheme, fonts, type, radius, space, fs, tnum } from '../theme';
import { SceneIllustration } from '../components/art/illustration';
import { TactileActionButton } from '../components/kit';
import { weekKey } from '../store/dates';
import { T, Screen, Tap, TabTitle } from '../components/ui';
import { storiesRead, STORY_LIST } from '../content/stories';
import { userLevel } from '../content/levels';
import { Shelf, ItemCard } from '../components/art/Cover';
import { itemsOf, shelvesByTheme, shelvesByTier, readNext } from '../components/art/collections';
import { SongSheet } from '../components/SongList';
import Icon from '../components/Icon';
import Awning from '../components/Awning';
import { pl } from '../services/plural';

const TABS = [
  ['stories', 'Histórias'],
  ['adventures', 'Aventuras'],
  ['news', 'Notícias'],
  ['music', 'Música'],
];

export default function Library({ asTab }) {
  const { tab: tabParam } = useLocalSearchParams();
  const { state } = useStore();
  const t = useTheme();
  const [tab, setTab] = useState(tabParam || 'stories');
  const [song, setSong] = useState(null);
  const [level, setLevel] = useState('all'); // filtro CEFR
  const all = itemsOf(tab, state, setSong);
  const counts = Object.fromEntries(TABS.map(([id]) => [id, id === tab ? all.length : itemsOf(id, state, setSong).length]));
  const levels = [...new Set(all.map((i) => i.level).filter(Boolean))].sort();
  const items = level === 'all' ? all : all.filter((i) => i.level === level);
  const shelves = tab === 'music' ? shelvesByTier(items) : shelvesByTheme(items);
  // HISTÓRIA DA SEMANA: uma história liberada e ainda não lida, a mesma a semana toda (escolha pela semana do ano).
  const pool = tab === 'stories' ? all.filter((i) => !i.locked && !i.done) : [];
  const wk = weekKey();
  const week = pool.length ? pool[[...wk].reduce((n, c) => n + c.charCodeAt(0), 0) % pool.length] : null;
  const next = tab === 'stories' ? readNext(state) : [];
  const seeAll = (shelf) => router.push({ pathname: '/colecao', params: { kind: tab, shelf } });

  return (
    <Screen title={asTab ? null : 'Biblioteca'} back={!asTab} headerless={asTab}>
      {asTab ? <TabTitle title="Ler" fr="Lire" style={{ marginBottom: 16 }} /> : null}
      {/* Progresso de leitura em barra fina; com zero lidas não há número-herói, só o convite. */}
      <View style={{ marginBottom: 16, gap: 6 }}>
        <T v="small">{storiesRead(state) ? `Seu nível: ${userLevel(state)} · ${storiesRead(state)} de ${pl(STORY_LIST.length, 'história lida', 'histórias lidas')}` : `Seu nível: ${userLevel(state)} · ${STORY_LIST.length} histórias esperando por você`}</T>
        {storiesRead(state) ? (
          <View style={{ height: 6, borderRadius: 3, backgroundColor: t.progressTrack, overflow: 'hidden' }}>
            <View style={{ width: `${Math.round((storiesRead(state) / Math.max(1, STORY_LIST.length)) * 100)}%`, height: 6, backgroundColor: t.primary }} />
          </View>
        ) : null}
        <T v="caption" color={t.text3}>Pode espiar um nível acima: o Canard não conta pra ninguém.</T>
      </View>
      {/* Abas em texto com sublinhado (padrão da plataforma) */}
      {/* Abas com sublinhado menta e contagem (5.8); rolam se a fonte estiver grande. */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} accessibilityRole="tablist" style={{ flexGrow: 0, borderBottomWidth: 1, borderBottomColor: t.border }} contentContainerStyle={{ gap: 20 }}>
        {TABS.map(([id, l]) => (
          <Tap key={id} onPress={() => setTab(id)} accessibilityRole="tab" accessibilityState={{ selected: tab === id }} style={{ minHeight: 44, justifyContent: 'center', borderBottomWidth: 2, borderBottomColor: tab === id ? t.accent : 'transparent', marginBottom: -1 }}>
            <Text style={{ fontFamily: tab === id ? fonts.bodyBold : fonts.bodySemi, fontSize: fs.btn, color: tab === id ? t.text : t.text3 }}>{l} <Text style={[{ color: t.xpText, fontFamily: fonts.bodyBold }, tnum]}>{counts[id]}</Text></Text>
          </Tap>
        ))}
      </ScrollView>

      {week ? (
        <View style={{ marginTop: 24, borderRadius: radius.xl, overflow: 'hidden', backgroundColor: t.surface, borderWidth: 1, borderColor: t.hairline }}>
          {/* Capa de livro: toldo fino no topo da capa. */}
          <Awning height={14} style={{ position: 'absolute', top: 0, left: 0, right: 0, zIndex: 1 }} />
          <SceneIllustration name={`${week.theme || 'viagem'}-${(week.title.length % 3) + 1}`} width={400} height={176} rounded={false} decorative fit="contain" style={{ width: '100%' }} />
          <View style={{ padding: space(5), gap: space(2) }}>
            <Text style={[type.eyebrow, { color: t.accentText }]}>História da semana</Text>
            <Text accessibilityRole="header" accessibilityLanguage="fr-FR" style={{ fontFamily: fonts.display, fontSize: fs.frq, lineHeight: 32, letterSpacing: -0.3, color: t.text }}>{week.title}</Text>
            <Text style={[type.small, { color: t.text2 }]}>{week.sub}</Text>
            <TactileActionButton title="Ler agora" icon="book" onPress={week.open} style={{ marginTop: space(2) }} />
          </View>
        </View>
      ) : null}

      {levels.length > 1 ? (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginTop: 20, marginHorizontal: -20 }} contentContainerStyle={{ paddingHorizontal: 20, gap: space(2) }}>
          {['all', ...levels].map((l) => (
            <Pressable key={l} onPress={() => setLevel(l)} accessibilityRole="button" accessibilityState={{ selected: level === l }} accessibilityLabel={l === 'all' ? 'Todos os níveis' : `Nível ${l}`}
              style={{ minHeight: 40, minWidth: 48, paddingHorizontal: space(4), borderRadius: radius.full, flexDirection: 'row', gap: 6, alignItems: 'center', justifyContent: 'center', backgroundColor: level === l ? t.accent : 'transparent', borderWidth: 1, borderColor: level === l ? t.accent : t.borderStrong }}>
              {level === l ? <Icon name="check" size={14} color={t.onAccent} stroke={2.6} /> : null}
              <Text style={[type.label, { color: level === l ? t.onAccent : t.text }]}>{l === 'all' ? 'Todos' : l}</Text>
            </Pressable>
          ))}
        </ScrollView>
      ) : null}

      {next.length && level === 'all' ? (
        <Shelf title="Para ler agora" style={{ marginTop: 24 }}>
          {next.map((it) => <ItemCard key={it.id} it={it} />)}
        </Shelf>
      ) : null}
      {shelves.map((sh) => (
        <Shelf key={sh.id} title={sh.title} count={sh.items.length} onSeeAll={sh.items.length > 4 ? () => seeAll(sh.id) : null} style={{ marginTop: 28 }}>
          {sh.items.slice(0, 10).map((it) => <ItemCard key={it.id} it={it} />)}
        </Shelf>
      ))}
      {tab === 'music' ? <T v="caption" center style={{ marginTop: 20 }}>As letras não ficam no app. Ouça e leia no serviço de música de sua preferência.</T> : null}
      <SongSheet song={song} onClose={() => setSong(null)} />
    </Screen>
  );
}

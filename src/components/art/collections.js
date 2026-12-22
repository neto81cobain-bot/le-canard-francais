// Monta as coleções da Biblioteca como cartões (desenho + tema + estado) e as agrupa em prateleiras.
// Usado pela Biblioteca, pela tela "Ver tudo" (/colecao) e pela prateleira de leitura do Praticar.
import { router } from 'expo-router';
import { STORY_LIST, NEWS_LIST } from '../../content/stories';
import { ADVENTURES } from '../../content/adventures';
import { SONGS } from '../../content/music';
import { TIERS, CEFR, tierOf, levelOpen, unlockAt } from '../../content/levels';
import { artFor, THEMES } from './motifs';

const THEME_ORDER = Object.keys(THEMES);
const MUSIC_MOTIFS = ['note', 'guitar', 'mic'];
// Músicas não têm assunto: alternam 3 cores calmas para a prateleira não virar um bloco de uma cor só.
const MUSIC_THEMES = ['cidade', 'viagem', 'casa'];

// Tempo de leitura: ~110 palavras por minuto para quem está aprendendo, mínimo 1.
function readMinutes(s) {
  const words = (s.lines || []).reduce((n, l) => n + String(l).split('|')[0].split(/\s+/).length, 0);
  return Math.max(1, Math.round(words / 110));
}

export function storyItems(state) {
  return STORY_LIST.map((s) => {
    const art = artFor(s);
    const locked = s.unit > (state.unlockedUnit || 1);
    const done = !!state.stories?.[s.id];
    return {
      id: s.id, kind: 'stories', title: s.title, ...art, done, locked, unit: s.unit, level: s.level,
      // 5.8: nível + tempo de leitura ("A1 · 3 min"); bloqueada diz o motivo.
      sub: locked ? `Termine a Unidade ${s.unit - 1}` : `${s.level} · ${readMinutes(s)} min`,
      lockText: `Libera quando você terminar a Unidade ${s.unit - 1}`,
      open: () => router.push({ pathname: '/story/[id]', params: { id: s.id } }),
    };
  });
}

export function newsItems(state) {
  return NEWS_LIST.map((s) => {
    const art = artFor(s);
    const locked = !levelOpen(s.level, state);
    return {
      id: s.id, kind: 'news', title: s.title, ...art, done: !!state.stories?.[s.id], locked, level: s.level,
      sub: locked ? `Nível ${unlockAt(s.level)}` : s.level,
      lockText: `Libera no nível ${unlockAt(s.level)}`,
      open: () => router.push({ pathname: '/story/[id]', params: { id: s.id } }),
    };
  });
}

export function adventureItems(state) {
  return ADVENTURES.map((a) => {
    const art = artFor(a);
    const locked = !levelOpen(a.level, state);
    return {
      id: a.id, kind: 'adventures', title: a.title, ...art, done: !!state.adventures?.[a.id], locked, level: a.level,
      sub: locked ? `Nível ${unlockAt(a.level)}` : a.level,
      lockText: `Libera no nível ${unlockAt(a.level)}`,
      open: () => router.push({ pathname: '/adventure/[id]', params: { id: a.id } }),
    };
  });
}

export function songItems(state, onOpen) {
  return SONGS.map((s, i) => {
    const locked = !levelOpen(s.level, state);
    return {
      id: s.id, kind: 'music', title: s.title, motif: MUSIC_MOTIFS[i % MUSIC_MOTIFS.length], theme: MUSIC_THEMES[i % MUSIC_THEMES.length],
      done: !!state.songs?.[s.id], locked, level: s.level, tier: tierOf(s.level).id,
      sub: locked ? `Nível ${unlockAt(s.level)}` : s.artist,
      lockText: `Libera quando você chegar ao nível ${unlockAt(s.level)}`,
      open: () => onOpen && onOpen(s),
    };
  });
}

// Liberados primeiro (por unidade/nível), bloqueados no fim.
const byOrder = (a, b) => (a.locked - b.locked) || ((a.unit || 0) - (b.unit || 0)) || (CEFR.indexOf(a.level) - CEFR.indexOf(b.level));

// Prateleiras por tema (ordem fixa dos 6 temas; tema vazio some).
export function shelvesByTheme(items) {
  return THEME_ORDER.map((th) => ({ id: th, title: THEMES[th].name, items: items.filter((i) => i.theme === th).sort(byOrder) })).filter((s) => s.items.length);
}

// Prateleiras por dificuldade (músicas).
export function shelvesByTier(items) {
  return TIERS.map((tr) => ({ id: tr.id, title: `${tr.label} · ${tr.levels.join('–')}`, items: items.filter((i) => i.tier === tr.id).sort(byOrder) })).filter((s) => s.items.length);
}

// "Para ler agora": histórias liberadas e não lidas, da unidade atual para trás.
export function readNext(state, n = 8) {
  const u = state.unlockedUnit || 1;
  return storyItems(state).filter((i) => !i.locked && !i.done).sort((a, b) => Math.abs(u - a.unit) - Math.abs(u - b.unit)).slice(0, n);
}

export function itemsOf(kind, state, onOpenSong) {
  if (kind === 'news') return newsItems(state);
  if (kind === 'adventures') return adventureItems(state);
  if (kind === 'music') return songItems(state, onOpenSong);
  return storyItems(state);
}

export const KIND_LABEL = { stories: 'Histórias', adventures: 'Aventuras', news: 'Notícias', music: 'Música' };

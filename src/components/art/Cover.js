// Sistema de coleções do Le Canard: desenho, cartão-capa e prateleira.
//
// Regras (DESIGN.md, "Organização"):
// - Coleção visual (histórias, aventuras, notícias, músicas) = PRATELEIRA: título + "Ver tudo", cartões que
//   rolam para o lado. "Ver tudo" abre a coleção inteira em grade, numa tela cheia (não numa gaveta).
// - Cartão-capa: desenho do assunto sobre a cor do tema, título em até 2 linhas, uma linha de contexto.
//   Feito = selo de check no canto; bloqueado = desenho apagado + cadeado e o motivo na linha de contexto.
// - Um tamanho de cartão só (112, quadrado): na prateleira e na grade de 3 colunas. Nada de cartões de alturas
//   diferentes lado a lado.
import React from 'react';
import { View, Text, ScrollView, Pressable } from 'react-native';
import Svg, { Path, Circle, Rect, Ellipse, G } from 'react-native-svg';
import { useTheme, fonts, radius, tnum } from '../../theme';
import Icon from '../Icon';
import { THEMES, layered } from './motifs';
import { toast } from '../../services/dialog';

const TAGS = { path: Path, circle: Circle, rect: Rect, ellipse: Ellipse, g: G };

function draw(nodes, tok, keyBase = '') {
  return nodes.map((n, i) => {
    const [tag, attrs, third] = n;
    const Comp = TAGS[tag];
    const a = { ...attrs };
    if (a.fill in tok) a.fill = tok[a.fill];
    if (a.stroke in tok) a.stroke = tok[a.stroke];
    if (tag === 'g') return <Comp key={keyBase + i} {...a}>{draw(third, tok, keyBase + i + '-')}</Comp>;
    if (third === 'dash') a.strokeDasharray = '3 4';
    return <Comp key={keyBase + i} {...a} />;
  });
}

// O desenho sozinho (sem fundo). size em px; tema decide a cor de acento.
export function Art({ motif, theme = 'cidade', size = 88, dim }) {
  const t = useTheme();
  const dark = t.mode === 'dark';
  const th = (THEMES[theme] || THEMES.cidade)[dark ? 'dark' : 'light'];
  const ink = dark ? '#E8ECE7' : '#1E2A2C';
  const tok = { INK: ink, ACC: th.acc, ACC2: th.acc2, MID: th.mid, PAPER: dark ? '#2A3836' : '#FFFDF8' };
  return (
    <View style={{ opacity: dim ? 0.35 : 1 }} accessible={false} importantForAccessibility="no-hide-descendants">
      <Svg width={size} height={size} viewBox="0 0 64 64" fill="none" stroke={ink} strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round">
        {draw(layered(motif), tok)}
      </Svg>
    </View>
  );
}

export function themeBg(t, theme) {
  return (THEMES[theme] || THEMES.cidade)[t.mode === 'dark' ? 'dark' : 'light'].bg;
}

// Cartão-capa. width: número (prateleira) ou undefined (grade: ocupa a coluna).
export function CoverCard({ title, sub, motif, theme, done, locked, onPress, width = 112, label }) {
  const t = useTheme();
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label || [title, sub, done ? 'concluída' : null, locked ? 'bloqueada' : null].filter(Boolean).join(', ')}
      style={({ pressed }) => [{ width, flex: width ? undefined : 1, transform: [{ scale: pressed ? 0.97 : 1 }] }]}>
      <View style={{ aspectRatio: 1, borderRadius: radius.md + 2, backgroundColor: themeBg(t, theme), alignItems: 'center', justifyContent: 'center' }}>
        <Art motif={motif} theme={theme} size={76} dim={locked} />
        {done || locked ? (
          <View style={{ position: 'absolute', top: 6, right: 6, width: 20, height: 20, borderRadius: 10, backgroundColor: t.surface, alignItems: 'center', justifyContent: 'center' }}>
            <Icon name={locked ? 'lock' : 'check'} size={11} color={locked ? t.text3 : t.successText} stroke={2.8} />
          </View>
        ) : null}
      </View>
      <Text numberOfLines={2} style={{ fontFamily: fonts.bodyBold, fontSize: 13, lineHeight: 17, color: locked ? t.text2 : t.text, marginTop: 6 }}>{title}</Text>
      {sub ? <Text numberOfLines={1} style={[{ fontFamily: fonts.body, fontSize: 11, lineHeight: 15, color: t.text3 }, tnum]}>{sub}</Text> : null}
    </Pressable>
  );
}

// Prateleira: título, quantos tem, "Ver tudo" e os cartões rolando para o lado.
// bleed = quanto a fileira encosta na borda da tela (o padding lateral da tela onde ela mora).
export function Shelf({ title, count, onSeeAll, children, style, bleed = 20 }) {
  const t = useTheme();
  return (
    <View style={style}>
      <View style={{ flexDirection: 'row', alignItems: 'baseline', marginBottom: 10 }}>
        <Text accessibilityRole="header" style={{ flex: 1, fontFamily: fonts.bodyBold, fontSize: 16, lineHeight: 21, color: t.text }}>{title}</Text>
        {onSeeAll ? (
          <Pressable onPress={onSeeAll} hitSlop={10} accessibilityRole="button" accessibilityLabel={`Ver tudo: ${title}${count ? `, ${count}` : ''}`} style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', gap: 2, opacity: pressed ? 0.5 : 1 })}>
            <Text style={[{ fontFamily: fonts.bodySemi, fontSize: 14, color: t.link }, tnum]}>Ver tudo{count ? ` (${count})` : ''}</Text>
            <Icon name="chevron" size={14} color={t.link} />
          </Pressable>
        ) : null}
      </View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} decelerationRate="fast" snapToInterval={124} snapToAlignment="start"
        style={{ marginHorizontal: -bleed }} contentContainerStyle={{ paddingHorizontal: bleed, gap: 12 }}>
        {children}
      </ScrollView>
    </View>
  );
}

// Grade de 3 colunas para "Ver tudo": o mesmo tamanho de cartão da prateleira (cartões da mesma altura em cada linha).
export function CoverGrid({ children }) {
  const items = React.Children.toArray(children).filter(Boolean);
  const rows = [];
  for (let i = 0; i < items.length; i += 3) rows.push(items.slice(i, i + 3));
  return (
    <View style={{ gap: 18 }}>
      {rows.map((r, i) => (
        <View key={i} style={{ flexDirection: 'row', gap: 12 }}>
          {r}
          {Array.from({ length: 3 - r.length }, (_, k) => <View key={k} style={{ flex: 1 }} />)}
        </View>
      ))}
    </View>
  );
}

// Cartão a partir de um item de coleção (collections.js). Bloqueado: o toque explica o motivo num toast.
export function ItemCard({ it, width }) {
  return <CoverCard title={it.title} sub={it.sub} motif={it.motif} theme={it.theme} done={it.done} locked={it.locked} width={width} onPress={() => (it.locked ? toast(it.lockText, 'info') : it.open())} />;
}

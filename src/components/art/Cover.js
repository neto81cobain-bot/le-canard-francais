// Sistema de coleções do Le Canard: desenho, cartão-capa e prateleira.
//
// Regras (DESIGN.md, "Organização"):
// - Coleção visual (histórias, aventuras, notícias, músicas) = PRATELEIRA: título + "Ver tudo", cartões que
//   rolam para o lado. "Ver tudo" abre a coleção inteira em grade, numa tela cheia (não numa gaveta).
// - Cartão-capa: cena do pato no tema do assunto, título em até 2 linhas, uma linha de contexto.
//   Feito = selo de check no canto; bloqueado = desenho apagado + cadeado e o motivo na linha de contexto.
// - Um tamanho de cartão só (140 × 105): na prateleira e na grade de 2 colunas. Nada de cartões de alturas
//   diferentes lado a lado.
import React from 'react';
import { View, Text, ScrollView, Pressable } from 'react-native';
import { useTheme, fonts, radius, tnum, solidFor } from '../../theme';
import Icon from '../Icon';
import { THEMES } from './motifs';
import { SceneIllustration } from './illustration';
import { toast } from '../../services/dialog';

// Cena do pato por assunto: 3 composições por tema, escolhidas pelo título (a mesma história tem sempre a mesma capa).
const sceneFor = (theme, title) => `${THEMES[theme] ? theme : 'cidade'}-${([...String(title)].reduce((n, c) => n + c.charCodeAt(0), 0) % 3) + 1}`;

// Fundo da capa: o tom claro do tema nos dois modos; no escuro, escurecido 18% (o contorno marrom segue ≥ 8:1).
export function themeBg(t, theme) {
  return solidFor(t, (THEMES[theme] || THEMES.cidade).light.bg, 0.18);
}

// Cartão-capa. width: número (prateleira) ou undefined (grade: ocupa a coluna).
// Capa de 140 × 105 com a cena do pato no tema; o próximo cartão aparece mais de 24dp na borda.
export function CoverCard({ title, sub, motif, theme, done, locked, onPress, width = 140, label }) {
  const t = useTheme();
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label || [title, sub, done ? 'concluída' : null, locked ? 'bloqueada' : null].filter(Boolean).join(', ')}
      style={({ pressed }) => [{ width, flex: width ? undefined : 1, transform: [{ scale: pressed ? 0.97 : 1 }] }]}>
      {/* 5.8/6.2: no escuro a capa vira "versão noturna" — fundo de superfície com moldura, sem o pastel
          claro que gritava em grade. No claro mantém o tom do tema. 4:3, raio 16, título fora da imagem. */}
      <View style={{ aspectRatio: 4 / 3, borderRadius: radius.lg, backgroundColor: t.mode === 'dark' ? t.surface2 : themeBg(t, theme), borderWidth: t.mode === 'dark' ? 1 : 0, borderColor: t.hairline, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>
        <View style={{ opacity: locked ? 0.5 : 1 }}>
          <SceneIllustration name={sceneFor(theme, title)} width={(width || 152) + 20} height={((width || 152) * 3) / 4} rounded={false} decorative />
        </View>
        {done || locked ? (
          <View style={{ position: 'absolute', top: 6, right: 6, width: 20, height: 20, borderRadius: 10, backgroundColor: t.surface, alignItems: 'center', justifyContent: 'center' }}>
            <Icon name={locked ? 'lock' : 'check'} size={11} color={locked ? t.text3 : t.successText} stroke={2.8} />
          </View>
        ) : null}
      </View>
      <Text accessibilityLanguage="fr-FR" style={{ fontFamily: fonts.displaySemi, fontSize: 16, lineHeight: 20, color: locked ? t.text2 : t.text, marginTop: 6 }}>{title}</Text>
      {sub ? <Text style={[{ fontFamily: fonts.body, fontSize: 13, lineHeight: 18, color: t.text2 }, tnum]}>{sub}</Text> : null}
    </Pressable>
  );
}

// Prateleira: título, quantos tem, "Ver tudo" e os cartões rolando para o lado.
// bleed = quanto a fileira encosta na borda da tela (o padding lateral da tela onde ela mora).
export function Shelf({ title, count, onSeeAll, children, style, bleed = 20 }) {
  const t = useTheme();
  return (
    <View style={style}>
      <View style={{ flexDirection: 'row', alignItems: 'center', minHeight: 44, marginBottom: 4 }}>
        <Text accessibilityRole="header" style={{ flex: 1, fontFamily: fonts.bodyBold, fontSize: 16, lineHeight: 21, color: t.text }}>{title}</Text>
        {onSeeAll ? (
          <Pressable onPress={onSeeAll} accessibilityRole="button" accessibilityLabel={`Ver tudo: ${title}${count ? `, ${count}` : ''}`} style={({ pressed }) => ({ minHeight: 44, flexDirection: 'row', alignItems: 'center', gap: 2, opacity: pressed ? 0.5 : 1 })}>
            <Text style={[{ fontFamily: fonts.bodySemi, fontSize: 14, color: t.link }, tnum]}>Ver tudo{count ? ` (${count})` : ''}</Text>
            <Icon name="chevron" size={14} color={t.link} />
          </Pressable>
        ) : null}
      </View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} decelerationRate="fast" snapToInterval={152} snapToAlignment="start"
        style={{ marginHorizontal: -bleed }} contentContainerStyle={{ paddingHorizontal: bleed, gap: 12 }}>
        {children}
      </ScrollView>
    </View>
  );
}

// Cartão a partir de um item de coleção (collections.js). Bloqueado: o toque explica o motivo num toast.
export function ItemCard({ it, width }) {
  return <CoverCard title={it.title} sub={it.sub} motif={it.motif} theme={it.theme} done={it.done} locked={it.locked} width={width} onPress={() => (it.locked ? toast(it.lockText, 'info') : it.open())} />;
}

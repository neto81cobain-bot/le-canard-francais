// Sistema de coleções do Le Canard: desenho, cartão-capa e prateleira.
//
// Regras (DESIGN.md, "Organização"):
// - Coleção visual (histórias, aventuras, notícias, músicas) = PRATELEIRA: título + "Ver tudo", cartões que
//   rolam para o lado. "Ver tudo" abre a coleção inteira em grade, numa tela cheia (não numa gaveta).
// - Cartão-capa: cena do pato no tema do assunto, título em até 2 linhas, uma linha de contexto.
//   Feito = selo de check no canto; bloqueado = desenho apagado + cadeado e o motivo na linha de contexto.
// - Capa de 108dp nos dois lugares (prateleira de 144, grade de 2 colunas); cartão inteiro entre 150 e 190dp.
// - Cenário, pose e objeto mudam por categoria e por título (covers.js): nenhuma capa repete a vizinha.
import React from 'react';
import { View, Text, ScrollView, Pressable } from 'react-native';
import { useTheme, fonts, radius, tnum } from '../../theme';
import Icon from '../Icon';
import { coverOf } from './covers';
import { CoverArt } from './illustration';
import { toast } from '../../services/dialog';

const COVER_H = 108;

// Cartão-capa. width: número (prateleira) ou undefined (grade: ocupa a coluna).
// O próximo cartão aparece mais de 24dp na borda.
export function CoverCard({ title, sub, cover, done, locked, onPress, width = 144, label }) {
  const t = useTheme();
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label || [title, sub, done ? 'concluída' : null, locked ? 'bloqueada' : null].filter(Boolean).join(', ')}
      style={({ pressed }) => [{ width, flex: width ? undefined : 1, transform: [{ scale: pressed ? 0.97 : 1 }] }]}>
      {/* No escuro a capa vira noite (marinho e luz âmbar), com moldura fina. Raio 16, título fora da imagem. */}
      <View style={{ height: COVER_H, borderRadius: radius.lg, backgroundColor: t.sceneBg, borderWidth: t.mode === 'dark' ? 1 : 0, borderColor: t.hairline, overflow: 'hidden' }}>
        <View style={{ opacity: locked ? 0.5 : 1 }}><CoverArt cover={cover} height={COVER_H} /></View>
        {done || locked ? (
          <View style={{ position: 'absolute', top: 6, right: 6, width: 20, height: 20, borderRadius: 10, backgroundColor: t.surface, alignItems: 'center', justifyContent: 'center' }}>
            <Icon name={locked ? 'lock' : 'check'} size={11} color={locked ? t.text3 : t.successText} stroke={2.8} />
          </View>
        ) : null}
      </View>
      <Text accessibilityLanguage="fr-FR" style={{ fontFamily: fonts.displaySemi, fontSize: 16, lineHeight: 20, color: locked ? t.text2 : t.text, marginTop: 8 }}>{title}</Text>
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
      <ScrollView horizontal showsHorizontalScrollIndicator={false} decelerationRate="fast" snapToInterval={156} snapToAlignment="start"
        style={{ marginHorizontal: -bleed }} contentContainerStyle={{ paddingHorizontal: bleed, gap: 12 }}>
        {children}
      </ScrollView>
    </View>
  );
}

// Cartão a partir de um item de coleção (collections.js). Bloqueado: o toque explica o motivo num toast.
export function ItemCard({ it, width }) {
  return <CoverCard title={it.title} sub={it.sub} cover={coverOf(it.kind, it.id)} done={it.done} locked={it.locked} width={width} onPress={() => (it.locked ? toast(it.lockText, 'info') : it.open())} />;
}

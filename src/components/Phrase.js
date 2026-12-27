// Frase do dia: mora no Praticar (conteúdo para quem quer mais), não na tela de estudar.
import React, { useState } from 'react';
import { View, Text, Pressable } from 'react-native';
import { router } from 'expo-router';
import { useStore } from '../store';
import { useTheme, fonts, radius, fs } from '../theme';
import { T, Eyebrow } from './ui';
import Icon from './Icon';
import { AudioButton } from './extras';
import { DAILY_PHRASES } from '../content/extras';

function dayIndex() {
  const d = new Date();
  return Math.floor((d - new Date(d.getFullYear(), 0, 0)) / 86400000);
}

export function PhraseCard({ style }) {
  const t = useTheme();
  const { state, actions } = useStore();
  const [reveal, setReveal] = useState(false);
  const phrase = DAILY_PHRASES[dayIndex() % DAILY_PHRASES.length];
  return (
    <View style={style}>
          {/* Cartão liso: as aspas francesas « » já estão no rótulo; o » gigante de enfeite saiu. */}
          <View style={{ paddingHorizontal: 16, paddingTop: 12, paddingBottom: 4, borderRadius: radius.lg, backgroundColor: t.surface, borderWidth: 1, borderColor: t.hairline }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
              <Eyebrow style={{ flex: 1 }} color={t.mode === 'dark' ? t.link : t.primaryDark}>« Frase do dia »</Eyebrow>
              <Pressable
                onPress={() => actions.toggleSaved({ fr: phrase.fr, pt: phrase.meaning })}
                hitSlop={14}
                accessibilityRole="button"
                accessibilityLabel={state.saved.find((c) => c.fr === phrase.fr) ? 'Remover frase dos salvos' : 'Salvar frase'}
              >
                <Icon name="bookmark" size={20} color={t.text2} fill={state.saved.find((c) => c.fr === phrase.fr) ? t.text2 : 'none'} />
              </Pressable>
            </View>
            <View style={{ paddingTop: 8, flexDirection: 'row', gap: 16, alignItems: 'center' }}>
              <View style={{ flex: 1 }}>
                <T v="frBig" style={phrase.fr.length > 22 ? { fontSize: fs.opt, lineHeight: 28 } : null}>{phrase.fr}</T>
                {reveal ? (
                  <>
                    <T v="small" style={{ marginTop: 8 }}>Literal: {phrase.pt}</T>
                    <T v="bodyBold" style={{ marginTop: 2 }}>{phrase.meaning}</T>
                  </>
                ) : (
                  <Pressable onPress={() => setReveal(true)} accessibilityRole="button" hitSlop={8} style={{ marginTop: 4, minHeight: 44, justifyContent: 'center', alignSelf: 'flex-start' }}>
                    <Text style={{ fontFamily: fonts.bodyBold, color: t.link }}>Ver a tradução</Text>
                  </Pressable>
                )}
              </View>
              <AudioButton text={phrase.fr} size={48} />
            </View>
            <Pressable onPress={() => router.push({ pathname: '/practice/[mode]', params: { mode: 'wordquiz' } })} accessibilityRole="button" style={{ marginTop: 4, borderTopWidth: 1, borderTopColor: t.hairline, minHeight: 48, flexDirection: 'row', alignItems: 'center', gap: 8 }}>
              <Icon name={state.daily.wordQuiz ? 'check' : 'sparkles'} size={18} color={state.daily.wordQuiz ? t.success : t.icon} />
              <Text style={{ flex: 1, fontFamily: fonts.bodyBold, color: state.daily.wordQuiz ? t.text3 : t.text }}>{state.daily.wordQuiz ? 'Mini-quiz feito' : 'Fazer o mini-quiz · 3 perguntas'}</Text>
              {!state.daily.wordQuiz ? <Icon name="chevron" size={18} color={t.text3} /> : null}
            </Pressable>
          </View>
    </View>
  );
}

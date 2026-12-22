// Offline UI: o cartão completo para telas que dependem de rede e o aviso de transição (sem pílula permanente).
import React, { useEffect, useRef, useState } from 'react';
import { View, Text, Pressable } from 'react-native';
import { toast } from '../services/dialog';
import { router, useSegments } from 'expo-router';
import { useTheme, fonts, radius, elevation, fs } from '../theme';
import Icon from './Icon';
import { T, Button } from './ui';
import Duck from './Duck';
import { useOnline, checkOnline } from '../services/net';

const WORKS = [
  ['book', 'Lições', '/(tabs)'],
  ['refresh', 'Revisão', { pathname: '/practice/[mode]', params: { mode: 'review' } }],
  ['notebook', 'Biblioteca', '/library'],
  ['cards', 'Flashcards', '/flashcards'],
  ['keyboard', 'Ditado', { pathname: '/practice/[mode]', params: { mode: 'dictation' } }],
  ['headphones', 'Sons', '/sounds'],
  ['layers', 'Vocabulário', '/vocab'],
  ['list', 'Gramática', '/grammar'],
  ['🎧', 'Mãos-livres', '/handsfree'],
  ['✈️', 'Viagem', '/travel'],
];

export function OfflineCard({ title = 'Sem internet por aqui', text, note, style, compact }) {
  const t = useTheme();
  const [busy, setBusy] = useState(false);
  const retry = async () => {
    setBusy(true);
    await checkOnline({ force: true });
    setBusy(false);
  };
  return (
    <View style={[{ ...elevation(t, 1), borderRadius: radius.xl, backgroundColor: t.surface, borderWidth: 1, borderColor: t.border, overflow: 'hidden' }, style]}>
      <View style={{ backgroundColor: t.surface2, alignItems: 'center', paddingTop: compact ? 14 : 22, paddingBottom: 12 }}>
        <View style={{ position: 'absolute', top: 14, right: 18, flexDirection: 'row', gap: 4, opacity: 0.6 }}>
          {[10, 16, 22].map((h, i) => (
            <View key={i} style={{ width: 6, height: h, borderRadius: 3, alignSelf: 'flex-end', backgroundColor: i === 0 ? t.text3 : t.border }} />
          ))}
        </View>
        <Duck mood="thinking" size={112} />
      </View>
      <View style={{ padding: 18, gap: 10 }}>
        <Text style={{ fontFamily: fonts.display, fontSize: fs.lg, color: t.text, textAlign: 'center' }}>{title}</Text>
        {text ? <T v="body" center color={t.text2}>{text}</T> : null}
        {note ? (
          <View style={{ flexDirection: 'row', gap: 8, paddingLeft: 12, paddingVertical: 2, borderLeftWidth: 2, borderLeftColor: t.text }}>
            
            <T v="small" color={t.text} style={{ flex: 1 }}>{note}</T>
          </View>
        ) : null}
        {!compact ? (
          <>
            <T v="label" style={{ marginTop: 4 }}>Funciona sem internet</T>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
              {WORKS.map(([e, l, to]) => (
                <Pressable key={l} onPress={() => router.push(to)} style={{ flexDirection: 'row', alignItems: 'center', gap: 6, minHeight: 36, paddingHorizontal: 12, borderRadius: radius.pill, backgroundColor: t.successSoft }}>
                  <Icon name={e} size={15} color={t.success} />
                  <Text style={{ fontFamily: fonts.bodyBold, fontSize: fs.meta, lineHeight: 18, color: t.success }}>{l}</Text>
                </Pressable>
              ))}
            </View>
          </>
        ) : null}
        <Button title={busy ? 'Procurando sinal…' : 'Tentar de novo'} icon="refresh" small variant="secondary" disabled={busy} onPress={retry} />
      </View>
    </View>
  );
}

// Offline discreto (PDF de identidade): sem pílula global permanente. O aviso aparece só na TRANSIÇÃO (caiu / voltou),
// fica 4 s e some — e só nas telas em que a conexão muda o que dá para fazer. Abrir o app já sem internet não avisa
// nada; lição, revisão e leitura salva funcionam offline e nunca mostram aviso.
const NET_ROUTES = ['falar', 'translate', 'conversation', 'diary', 'speak', 'settings', 'liga', 'ia', 'news'];
export function OfflineBanner() {
  const on = useOnline();
  const seg = useSegments();
  const last = useRef(on);
  const since = useRef(Date.now());
  useEffect(() => {
    if (last.current === on) return;
    last.current = on;
    // A primeira leitura da rede logo depois de abrir o app não é transição: só registra o estado.
    if (Date.now() - since.current < 5000) return;
    const here = seg.join('/');
    if (!NET_ROUTES.some((r) => here.includes(r))) return;
    toast(on ? 'Conexão de volta' : 'Sem internet · seu progresso está salvo', on ? 'success' : 'info', undefined, 4000);
  }, [on]);
  return null;
}

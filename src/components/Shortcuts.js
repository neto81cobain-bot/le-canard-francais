// Atalhos editáveis da home (Le Canard 3, 8.5 — o melhor da home antiga, sem o feed de gamificação).
// Fileira de 4, ícones do sistema novo (sem emoji), "Editar" discreto. Fica em settings.shortcuts.
import React, { useState } from 'react';
import { View, Text, Pressable } from 'react-native';
import { router } from 'expo-router';
import { useStore } from '../store';
import { useTheme, type, radius, space } from '../theme';
import { Sheet } from './ui';
import Icon from './Icon';

export const SHORTCUTS = [
  { id: 'quick', label: '5 minutos', icon: 'bolt', go: () => router.push({ pathname: '/practice/[mode]', params: { mode: 'quick' } }) },
  { id: 'review', label: 'Revisão', icon: 'refresh', go: () => router.push({ pathname: '/practice/[mode]', params: { mode: 'review' } }) },
  { id: 'library', label: 'Histórias', icon: 'book', go: () => router.push('/library') },
  { id: 'mistakes', label: 'Meus erros', icon: 'target', go: () => router.push('/mistakes') },
  { id: 'words', label: 'Minhas palavras', icon: 'bookmark', go: () => router.push('/flashcards') },
  { id: 'marathon', label: 'Maratona', icon: 'trophy', go: () => router.push({ pathname: '/practice/[mode]', params: { mode: 'marathon' } }) },
  { id: 'dictation', label: 'Ditado', icon: 'headphones', go: () => router.push({ pathname: '/practice/[mode]', params: { mode: 'dictation' } }) },
  { id: 'sounds', label: 'Sons', icon: 'wave', go: () => router.push('/sounds') },
  { id: 'translate', label: 'Tradutor', icon: 'swap', go: () => router.push('/translate') },
  { id: 'verbs', label: 'Verbos', icon: 'list', go: () => router.push('/verbs') },
];
const DEFAULT = ['quick', 'review', 'library', 'mistakes'];

export default function Shortcuts({ style }) {
  const { state, actions } = useStore();
  const t = useTheme();
  const [edit, setEdit] = useState(false);
  const ids = (state.settings.shortcuts || DEFAULT).filter((id) => SHORTCUTS.some((s) => s.id === id)).slice(0, 4);
  const list = ids.map((id) => SHORTCUTS.find((s) => s.id === id));
  const toggle = (id) => {
    const on = ids.includes(id);
    const next = on ? ids.filter((x) => x !== id) : ids.length < 4 ? [...ids, id] : ids;
    actions.setSettings({ shortcuts: next });
  };
  return (
    <View style={style}>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: space(2) }}>
        <Text accessibilityRole="header" style={[type.sectionTitle, { color: t.text }]}>Seus atalhos</Text>
        <Pressable onPress={() => setEdit(true)} accessibilityRole="button" accessibilityLabel="Editar atalhos" style={{ minHeight: 44, minWidth: 48, alignItems: 'flex-end', justifyContent: 'center' }}>
          <Text style={[type.label, { color: t.link }]}>Editar</Text>
        </Pressable>
      </View>
      <View style={{ flexDirection: 'row', gap: space(2) }}>
        {list.map((s) => (
          <Pressable key={s.id} onPress={s.go} accessibilityRole="button" accessibilityLabel={s.label}
            style={({ pressed }) => ({ flex: 1, alignItems: 'center', gap: space(1), paddingVertical: space(3), borderRadius: radius.lg, backgroundColor: pressed ? t.surface2 : t.surface, borderWidth: 1, borderColor: t.hairline })}>
            <View style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: t.primarySoft, alignItems: 'center', justifyContent: 'center' }}>
              <Icon name={s.icon} size={20} color={t.link} />
            </View>
            <Text numberOfLines={2} style={[type.caption, { color: t.text, textAlign: 'center', paddingHorizontal: 2 }]}>{s.label}</Text>
          </Pressable>
        ))}
      </View>
      <Sheet visible={edit} onClose={() => setEdit(false)} title="Seus atalhos">
        <Text style={[type.small, { color: t.text2, marginBottom: space(3) }]}>Escolha até 4. {ids.length}/4 escolhidos.</Text>
        {SHORTCUTS.map((s) => {
          const on = ids.includes(s.id);
          const full = !on && ids.length >= 4;
          return (
            <Pressable key={s.id} onPress={() => toggle(s.id)} disabled={full} accessibilityRole="checkbox" accessibilityState={{ checked: on, disabled: full }}
              style={{ minHeight: 56, flexDirection: 'row', alignItems: 'center', gap: space(3), opacity: full ? 0.5 : 1 }}>
              <Icon name={s.icon} size={20} color={t.text2} />
              <Text style={[type.body, { color: t.text, flex: 1 }]}>{s.label}</Text>
              <View style={{ width: 24, height: 24, borderRadius: 6, borderWidth: 2, borderColor: on ? t.primary : t.inputBorder, backgroundColor: on ? t.primary : 'transparent', alignItems: 'center', justifyContent: 'center' }}>
                {on ? <Icon name="check" size={16} color={t.onPrimary} stroke={3} /> : null}
              </View>
            </Pressable>
          );
        })}
      </Sheet>
    </View>
  );
}

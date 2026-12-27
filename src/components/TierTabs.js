// Fácil / Médio / Difícil selector with locks based on the user's level.
import React from 'react';
import { View, Text, Pressable } from 'react-native';
import { useStore } from '../store';
import { useTheme, fonts, fs } from '../theme';
import { levelOpen, unlockAt } from '../content/levels';
import { toast } from '../services/dialog';
import Icon from './Icon';

// tiers: [{ id, label, emoji, level }]  (level = the lowest CEFR level of that tier)
export default function TierTabs({ tiers, value, onChange, counts = {}, allLabel }) {
  const { state } = useStore();
  const t = useTheme();
  const opts = allLabel ? [{ id: 'all', label: allLabel, emoji: '📚' }, ...tiers] : tiers;
  // Abas de texto com traço embaixo da ativa, como as da tela inicial.
  return (
    <View accessibilityRole="tablist" style={{ flexDirection: 'row', gap: 20, borderBottomWidth: 1, borderBottomColor: t.border }}>
      {opts.map((o) => {
        const open = !o.level || levelOpen(o.level, state);
        const on = value === o.id;
        return (
          <Pressable
            key={o.id}
            accessibilityRole="tab"
            accessibilityState={{ selected: on, disabled: !open }}
            accessibilityLabel={`${o.label}${counts[o.id] != null ? `, ${counts[o.id]}` : ''}${open ? '' : ', bloqueado'}`}
            onPress={() => (open ? onChange(o.id) : toast(`${o.label} libera quando você chegar ao nível ${unlockAt(o.level)}`))}
            style={{ minHeight: 44, flexDirection: 'row', alignItems: 'center', gap: 4 }}
          >
            <Text style={{ fontFamily: on ? fonts.bodyBold : fonts.bodySemi, fontSize: fs.btn, color: on ? t.text : open ? t.text2 : t.text3 }}>{o.label}</Text>
            {/* Bloqueado = cadeado, não um ponto solto: o estado não pode depender de um sinal ambíguo */}
            {!open ? <Icon name="lock" size={13} color={t.text3} stroke={2.2} /> : counts[o.id] != null ? <Text style={{ fontFamily: fonts.bodySemi, fontSize: fs.meta, color: t.text3, fontVariant: ['tabular-nums'] }}>{counts[o.id]}</Text> : null}
            <View style={{ position: 'absolute', left: 0, right: 0, bottom: -1, height: 2, backgroundColor: on ? t.accent : 'transparent' }} />
          </Pressable>
        );
      })}
    </View>
  );
}

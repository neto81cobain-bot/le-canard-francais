// Week-by-week evolution of each skill (last 12 weeks).
import React, { useState } from 'react';
import { View, Text, Pressable } from 'react-native';
import { useStore } from '../store';
import { useTheme, fonts, ART, fs } from '../theme';
import { T } from './ui';

const SKILLS = [
  ['xp', 'XP', ART.skill.xp],
  ['listen', 'Escuta', ART.skill.listen],
  ['written', 'Escrita', ART.skill.written],
  ['spoken', 'Fala', ART.skill.spoken],
  ['lessons', 'Lições', ART.skill.lessons],
  ['stories', 'Leitura', ART.skill.stories],
];

export default function SkillHistory() {
  const { state } = useStore();
  const t = useTheme();
  const [k, setK] = useState('xp');
  const weeks = [...(state.weeks || []), state.week].filter(Boolean).slice(-8);
  const max = Math.max(1, ...weeks.map((w) => w[k] || 0));
  const prev = weeks.length > 1 ? weeks[weeks.length - 2][k] || 0 : 0;
  const cur = weeks[weeks.length - 1]?.[k] || 0;
  const delta = prev ? Math.round(((cur - prev) / prev) * 100) : null;
  const ink = t.mode === 'dark' ? 'rgba(241,236,226,' : 'rgba(29,27,23,';
  return (
    <View style={{ gap: 16 }}>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', columnGap: 16, rowGap: 4 }}>
        {SKILLS.map(([id, label]) => (
          <Pressable key={id} onPress={() => setK(id)} accessibilityRole="tab" accessibilityState={{ selected: k === id }} style={{ minHeight: 44, justifyContent: 'center' }}>
            <Text style={{ fontFamily: k === id ? fonts.bodyBold : fonts.bodySemi, fontSize: fs.btn, color: k === id ? t.text : t.text3, textDecorationLine: k === id ? 'underline' : 'none' }}>{label}</Text>
          </Pressable>
        ))}
      </View>
      <View style={{ flexDirection: 'row', alignItems: 'flex-end', height: 120, gap: 8 }}>
        {weeks.map((w, i) => {
          const v = w[k] || 0;
          const last = i === weeks.length - 1;
          return (
            <View key={w.key || i} style={{ flex: 1, alignItems: 'center', gap: 4 }}>
              <Text style={{ fontFamily: fonts.bodyBold, fontSize: fs.xs, color: t.text2, fontVariant: ['tabular-nums'] }}>{v || ''}</Text>
              <View style={{ width: '100%', height: Math.max(2, (v / max) * 86), borderRadius: 2, backgroundColor: last ? ink + '0.9)' : ink + '0.3)' }} />
              <Text style={{ fontFamily: fonts.bodyBold, fontSize: fs.xs, color: last ? t.text : t.text3 }}>{last ? 'Agora' : 'S' + String(w.key || '').split('W')[1]}</Text>
            </View>
          );
        })}
      </View>
      <T v="caption">{weeks.length < 2 ? 'O gráfico cresce semana a semana. Volte depois de algumas semanas.' : delta == null ? 'Primeira semana com esse treino.' : delta >= 0 ? `+${delta}% em relação à semana passada` : `${delta}% em relação à semana passada`}</T>
    </View>
  );
}

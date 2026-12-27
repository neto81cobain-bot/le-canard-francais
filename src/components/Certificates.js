// Level certificates (PDF) — earned by finishing every unit of a level.
import React, { useState } from 'react';
import { View, Text, ActivityIndicator, Pressable } from 'react-native';
import { useStore } from '../store';
import { useTheme, fonts, radius, fs } from '../theme';
import { T, ProgressBar } from './ui';
import { UNITS } from '../content';
import { pl } from '../services/plural';
import Icon from './Icon';
import { levelStatus, shareCertificate } from '../services/export';
import { Alert } from '../services/dialog';

export default function Certificates() {
  const { state } = useStore();
  const t = useTheme();
  const [busy, setBusy] = useState(null);
  const levels = levelStatus(state);
  const go = async (lv) => {
    setBusy(lv.level);
    try {
      await shareCertificate(state, lv);
    } catch (e) {
      Alert.alert(e.needsApk ? 'Precisa do app novo' : 'Não deu certo', e.message);
    } finally {
      setBusy(null);
    }
  };
  // 6.6: só o PRÓXIMO certificado aparece, com progresso e requisito; os já ganhos ficam para baixar;
  // os outros recolhem numa linha ("depois: A2, B1…"). Cinco cadeados em fila desmotivam.
  const earned = levels.filter((l) => l.done);
  const nextLv = levels.find((l) => !l.done);
  const later = nextLv ? levels.slice(levels.indexOf(nextLv) + 1) : [];
  const nextUnits = nextLv ? UNITS.filter((u) => u.level === nextLv.level) : [];
  const lastUnit = nextUnits.length ? Math.max(...nextUnits.map((u) => u.number)) : 0;
  const doneUnits = nextUnits.filter((u) => u.number < (state.unlockedUnit || 1)).length;
  return (
    <View style={{ gap: 8 }}>
      {earned.map((lv) => (
        <View key={lv.level} style={{ flexDirection: 'row', alignItems: 'center', gap: 16, minHeight: 52, borderBottomWidth: 1, borderBottomColor: t.border }}>
          <Icon name="medal" size={20} color={t.primary} />
          <T v="bodyBold" style={{ flex: 1 }}>Certificado {lv.level}</T>
          <Pressable onPress={() => go(lv)} disabled={!!busy} accessibilityRole="button" accessibilityLabel={`Baixar certificado ${lv.level}`} style={{ flexDirection: 'row', alignItems: 'center', gap: 4, minHeight: 48 }}>
            {busy === lv.level ? <ActivityIndicator color={t.text2} /> : <Icon name="download" size={16} color={t.text} />}
            <Text style={{ fontFamily: fonts.bodyBold, fontSize: fs.sm, color: t.text }}>{busy === lv.level ? 'Gerando…' : 'Baixar'}</Text>
          </Pressable>
        </View>
      ))}
      {nextLv ? (
        <View style={{ padding: 16, borderRadius: radius.lg, backgroundColor: t.surface, borderWidth: 1, borderColor: t.hairline, gap: 8 }}>
          <T v="label" color={t.text2}>Próximo certificado</T>
          <T v="bodyBold">{nextLv.level} · termine a Unidade {lastUnit}</T>
          {doneUnits ? <ProgressBar value={doneUnits / nextUnits.length} height={8} color={t.primary} /> : null}
          <T v="caption" color={t.text2}>{doneUnits ? `${doneUnits} de ` : 'São '}{pl(nextUnits.length, 'unidade', 'unidades')} do {nextLv.level} · vira um PDF para guardar ou compartilhar</T>
        </View>
      ) : null}
      {later.length ? <T v="caption" color={t.text3}>Depois: {later.map((l) => l.level).join(', ')}</T> : null}
    </View>
  );
}

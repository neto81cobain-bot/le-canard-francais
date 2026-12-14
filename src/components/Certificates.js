// Level certificates (PDF) — earned by finishing every unit of a level.
import React, { useState } from 'react';
import { View, Text, ActivityIndicator, Pressable } from 'react-native';
import { useStore } from '../store';
import { useTheme, fonts } from '../theme';
import { T } from './ui';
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
  return (
    <View style={{ gap: 8 }}>
      <T v="small">Termine todas as unidades de um nível para ganhar um certificado em PDF para guardar ou compartilhar.</T>
      <View style={{ marginTop: 8 }}>
        {levels.map((lv, i) => (
          <View key={lv.level} style={{ flexDirection: 'row', alignItems: 'center', gap: 16, minHeight: 52, borderBottomWidth: i === levels.length - 1 ? 0 : 1, borderBottomColor: t.border }}>
            <Text style={{ fontFamily: fonts.bodyBold, fontSize: 16, color: lv.done ? t.text : t.text3, width: 32 }}>{lv.level}</Text>
            <T v="small" style={{ flex: 1 }}>{lv.done ? 'Conquistado' : 'Ainda não'}</T>
            {lv.done ? (
              <Pressable onPress={() => go(lv)} disabled={!!busy} hitSlop={10} accessibilityRole="button" accessibilityLabel={`Baixar certificado ${lv.level}`} style={{ flexDirection: 'row', alignItems: 'center', gap: 4, minHeight: 44 }}>
                {busy === lv.level ? <ActivityIndicator color={t.text2} /> : <Icon name="download" size={16} color={t.text} />}
                <Text style={{ fontFamily: fonts.bodyBold, fontSize: 14, color: t.text }}>{busy === lv.level ? 'Gerando…' : 'Baixar'}</Text>
              </Pressable>
            ) : <Icon name="lock" size={16} color={t.text3} />}
          </View>
        ))}
      </View>
      {!levels.some((l) => l.done) ? <T v="caption">O primeiro certificado chega ao terminar a unidade 5 (A1).</T> : null}
    </View>
  );
}

// Renders the app's own dialogs and toasts (see services/dialog.js).
import React, { useEffect, useRef, useState } from 'react';
import { View, Text, Modal, Pressable, Animated, Easing } from 'react-native';
import { a11y } from '../services/a11y';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme, fonts, shadow, ART, radius, fs } from '../theme';
import { Button } from './ui';
import Duck from './Duck';
import Icon from './Icon';
import { _registerHost } from '../services/dialog';
import { fx } from '../services/feedback';

const ERROR = /erro|ops|não foi|nao foi|falh|inválid|invalid|sem conex|expirad|denied|negad/i;
const ASK = /\?\s*$|sair|remover|apagar|restaurar|tem certeza/i;

function moodFor(title = '', message = '') {
  const s = `${title} ${message}`;
  if (ERROR.test(s)) return { mood: 'comfort', tone: 'error' };
  if (ASK.test(title)) return { mood: 'think', tone: 'ask' };
  if (/🎉|parabéns|bem-vindo|recuper|conectad/i.test(s)) return { mood: 'celebrate', tone: 'happy' };
  return { mood: 'happy', tone: 'info' };
}

export default function DialogHost() {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const [dlg, setDlg] = useState(null);
  const [toastMsg, setToastMsg] = useState(null);
  const scale = useRef(new Animated.Value(0.9)).current;
  const fade = useRef(new Animated.Value(0)).current;
  const toastY = useRef(new Animated.Value(80)).current;
  const toastTimer = useRef(null);
  const queue = useRef([]);

  useEffect(() => _registerHost({
    dialog: (d) => {
      setDlg((cur) => {
        if (cur) { queue.current.push(d); return cur; }
        return d;
      });
    },
    toast: (text, kind, action, ms) => {
      clearTimeout(toastTimer.current);
      setToastMsg({ text, kind, action, id: Date.now() });
      toastY.setValue(80);
      Animated.spring(toastY, { toValue: 0, useNativeDriver: true, friction: 7 }).start();
      toastTimer.current = setTimeout(() => {
        Animated.timing(toastY, { toValue: 120, duration: 220, useNativeDriver: true }).start(() => setToastMsg(null));
      }, ms || (action ? 5000 : Math.min(6000, Math.max(2200, String(text).length * 55)))); // tempo de leitura: ~55 ms por letra; com Desfazer, 5 s
    },
  }), []);

  useEffect(() => {
    if (!dlg) return;
    // Entrada (cap. 3): o fundo escuro já nasce opaco (nada de frame com texto vazando); só o cartão entra,
    // com fade + escala 0,96 → 1 em 200 ms. Reduzir animações: aparece pronto.
    if (a11y.reduceMotion) { scale.setValue(1); fade.setValue(1); }
    else {
      scale.setValue(0.96); fade.setValue(0);
      Animated.parallel([
        Animated.timing(scale, { toValue: 1, duration: 200, easing: Easing.out(Easing.quad), useNativeDriver: true }),
        Animated.timing(fade, { toValue: 1, duration: 200, easing: Easing.out(Easing.quad), useNativeDriver: true }),
      ]).start();
    }
    const { tone } = moodFor(dlg.title, dlg.message);
    if (tone === 'error') fx.wrong?.();
  }, [dlg]);

  const close = (btn) => {
    const next = queue.current.shift() || null;
    setDlg(next);
    if (btn?.onPress) setTimeout(() => { try { btn.onPress(); } catch {} }, 10);
  };

  let content = null;
  if (dlg) {
    const { mood, tone } = moodFor(dlg.title, dlg.message);
    const buttons = dlg.buttons && dlg.buttons.length ? dlg.buttons : [{ text: 'OK' }];
    const cancel = buttons.find((b) => b.style === 'cancel');
    const stacked = buttons.length > 2 || buttons.some((b) => (b.text || '').length > 14);
    const destructive = buttons.some((b) => b.style === 'destructive');
    const accent = tone === 'error' ? t.error : tone === 'happy' ? t.success : t.primary;
    content = (
      <Modal visible transparent animationType="none" statusBarTranslucent onRequestClose={() => close(cancel || (buttons.length === 1 ? buttons[0] : null))}>
        <View style={{ flex: 1, backgroundColor: t.scrim, alignItems: 'center', justifyContent: 'center', padding: 26 }}>
          <Pressable style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 }} onPress={() => cancel && close(cancel)} />
          <Animated.View style={[{ width: '100%', maxWidth: 400, backgroundColor: t.raised, borderWidth: 1, borderColor: t.raisedBorder, borderRadius: radius.xl, paddingTop: 54, paddingHorizontal: 24, paddingBottom: 20, alignItems: 'center', opacity: fade, transform: [{ scale }] }, shadow(t, 3)]}>
            <View style={{ position: 'absolute', top: -46, width: 96, height: 96, borderRadius: 48, backgroundColor: t.raised, alignItems: 'center', justifyContent: 'center', borderWidth: 4, borderColor: accent }}>
              <Duck mood={mood} size={78} />
            </View>
            {dlg.title ? <Text style={{ fontFamily: fonts.display, fontSize: fs.xl, color: t.text, textAlign: 'center' }}>{dlg.title}</Text> : null}
            {dlg.message ? <Text style={{ fontFamily: fonts.body, fontSize: fs.md, lineHeight: 23, color: t.text2, textAlign: 'center', marginTop: 8 }}>{dlg.message}</Text> : null}
            {destructive ? (
              // Com ação destrutiva (cap. 3/5.4): o primário é a AÇÃO SEGURA; o destrutivo vira texto vermelho abaixo.
              <View style={{ alignSelf: 'stretch', marginTop: 20, gap: 4 }}>
                {buttons.filter((b) => b.style !== 'destructive').map((b, i) => (
                  <Button key={i} small title={b.text || 'OK'} variant={i === 0 ? 'primary' : 'secondary'} onPress={() => close(b)} />
                ))}
                {buttons.filter((b) => b.style === 'destructive').map((b, i) => (
                  <Pressable key={'d' + i} onPress={() => close(b)} accessibilityRole="button" style={{ minHeight: 48, alignItems: 'center', justifyContent: 'center' }}>
                    <Text style={{ fontFamily: fonts.bodyBold, fontSize: fs.md, color: t.error }}>{b.text}</Text>
                  </Pressable>
                ))}
              </View>
            ) : (
            <View style={{ alignSelf: 'stretch', marginTop: 20, gap: 10, flexDirection: stacked ? 'column' : 'row' }}>
              {(stacked ? buttons.slice().reverse() : buttons).map((b, i) => {
                const primary = b === buttons[buttons.length - 1] && b.style !== 'cancel';
                const variant = primary ? (tone === 'error' ? 'error' : 'primary') : 'secondary';
                return <Button key={i} small title={b.text || 'OK'} variant={variant} style={stacked ? null : { flex: 1 }} onPress={() => close(b)} />;
              })}
            </View>
            )}
          </Animated.View>
        </View>
      </Modal>
    );
  }

  const kindColor = toastMsg?.kind === 'success' ? t.success : toastMsg?.kind === 'error' ? t.error : t.primary;
  return (
    <>
      {content}
      {toastMsg ? (
        <Animated.View pointerEvents={toastMsg.action ? 'box-none' : 'none'} style={[{ position: 'absolute', left: 20, right: 20, bottom: insets.bottom + 96, alignItems: 'center', transform: [{ translateY: toastY }] }]}>
          <View style={[{ flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: t.hero, borderRadius: radius.md, paddingVertical: 12, paddingHorizontal: 18 }, shadow(t, 3)]}>
            <View style={{ width: 24, height: 24, borderRadius: 12, backgroundColor: kindColor, alignItems: 'center', justifyContent: 'center' }}>
              <Icon name={toastMsg.kind === 'error' ? 'close' : toastMsg.kind === 'success' ? 'check' : 'info'} size={15} color={ART.onSolid} stroke={3} />
            </View>
            <Text style={{ flexShrink: 1, fontFamily: fonts.bodyBold, fontSize: fs.btn, color: t.heroText }}>{toastMsg.text}</Text>
            {toastMsg.action ? (
              <Pressable accessibilityRole="button" onPress={() => { const a = toastMsg.action; clearTimeout(toastTimer.current); setToastMsg(null); try { a.onPress?.(); } catch {} }} style={{ minHeight: 48, justifyContent: 'center', paddingHorizontal: 8 }}>
                <Text style={{ fontFamily: fonts.bodyBold, fontSize: fs.btn, color: t.heroText, textDecorationLine: 'underline' }}>{toastMsg.action.label}</Text>
              </Pressable>
            ) : null}
          </View>
        </Animated.View>
      ) : null}
    </>
  );
}

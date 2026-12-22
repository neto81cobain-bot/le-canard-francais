// App-styled replacement for React Native's Alert, plus toasts.
// Same call shape as Alert.alert(title, message, buttons), so screens just import this one.
import { Alert as RNAlert } from 'react-native';

let host = null; // set by <DialogHost/>
export function _registerHost(h) {
  host = h;
  return () => { if (host === h) host = null; };
}

// Regra do app (ver DESIGN.md, "Avisos"): caixa de diálogo só para decisão (sair, remover, apagar) e erro que
// precisa ser lido. Confirmação vira toast verde; orientação curta ("escreva mais", "não ouvi") vira toast neutro.
const SUCCESS = /^(salvo|copiad|chave copiad|enviad|pronto|importad|adicionad|amigo adicionad|feito|obrigad|conectad|sincronizad|desafio enviado|comprad|progresso recuperad|que bom te ver|funcionando|baú)/i;
const HINT = /^(escreva|escolha|não ouvi|complete)/i;

export const Alert = {
  alert(title, message, buttons, options) {
    // A bare "Salvo!" / "Copiado!" becomes a quick toast instead of a box.
    if ((!buttons || buttons.length <= 1) && SUCCESS.test(String(title || '').trim()) && host) {
      host.toast(message ? `${title} ${message}` : title, 'success');
      if (buttons?.[0]?.onPress) buttons[0].onPress();
      return;
    }
    if (!buttons && HINT.test(String(title || '').trim()) && host) {
      host.toast(message ? `${title}. ${message}` : title, 'info');
      return;
    }
    if (!host) return RNAlert.alert(title, message, buttons, options);
    host.dialog({ title, message, buttons, options });
  },
};

// action opcional: { label: 'Desfazer', onPress } — vira botão no toast (alvo 48) e o toast dura 5 s.
// ms opcional: duração fixa (ex.: aviso de conexão, 4 s).
export function toast(text, kind = 'info', action, ms) {
  if (host) host.toast(text, kind, action, ms);
  else RNAlert.alert(text);
}

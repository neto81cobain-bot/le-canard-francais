// Chave de IA do usuário (Le Canard 3, 7.10): guardada no cofre do Android (Keystore, via expo-secure-store),
// fora do progresso. Nunca entra em backup em arquivo, backup na nuvem, diagnóstico nem log.
// No computador/navegador não há cofre: fica num item próprio do navegador, também fora do progresso.
import { Platform } from 'react-native';

let SecureStore = null;
try { SecureStore = require('expo-secure-store'); } catch { SecureStore = null; }

const KEY = 'lcf_ai_key';
const web = Platform.OS === 'web' || !SecureStore?.getItemAsync;

export async function getAiKey() {
  try {
    if (web) return (typeof localStorage !== 'undefined' && localStorage.getItem(KEY)) || '';
    return (await SecureStore.getItemAsync(KEY)) || '';
  } catch { return ''; }
}

export async function setAiKey(value) {
  const v = String(value || '').trim();
  try {
    if (web) { if (typeof localStorage !== 'undefined') { if (v) localStorage.setItem(KEY, v); else localStorage.removeItem(KEY); } return true; }
    if (v) await SecureStore.setItemAsync(KEY, v); else await SecureStore.deleteItemAsync(KEY);
    return true;
  } catch { return false; }
}

// "gsk_…4f2a": dá para reconhecer a chave sem mostrá-la.
export const maskKey = (k) => (k ? `${String(k).slice(0, 4)}…${String(k).slice(-4)}` : '');

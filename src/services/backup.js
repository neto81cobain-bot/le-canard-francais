// Backup do progresso (Le Canard 3, 7.10): arquivo .json com versão de formato e soma de verificação,
// conferido ANTES de aplicar, com resumo do que vem. Texto colado continua aceito como alternativa.
// Nunca leva a chave de IA nem a sessão da conta.
import { Platform } from 'react-native';
import * as Application from 'expo-application';
import * as Crypto from 'expo-crypto';
import { UNITS } from '../content';
import { INTERFACE_VERSION } from '../version';
import { downloadText } from './webfile';

let Sharing = null;
let FS = null;
let Picker = null;
try { Sharing = require('expo-sharing'); } catch { Sharing = null; }
try { FS = require('expo-file-system'); } catch { FS = null; }
try { Picker = require('expo-document-picker'); } catch { Picker = null; }

export const FORMAT = 'le-canard-backup';
export const FORMAT_VERSION = 1;

// O que vai no backup: o progresso, sem conta, sem chave de IA e sem o que é passageiro.
export function cleanState(s) {
  const { auth, pendingCelebrations, translateHistory, ...rest } = s || {};
  const { ownGroqKey, aiKeyHint, ...settings } = rest.settings || {};
  return { ...rest, settings };
}

const sha = (text) => Crypto.digestStringAsync(Crypto.CryptoDigestAlgorithm.SHA256, text);

export function summarize(st) {
  const unlocked = st?.unlockedUnit || 1;
  const unit = UNITS.find((u) => u.number === unlocked) || UNITS[0];
  const lessons = Object.values(st?.lessons || {}).filter((l) => l?.done).length;
  return { unit: unlocked, unitTitle: unit?.title || '', xp: st?.xp || 0, streak: st?.streak?.count || 0, lessons, name: st?.profile?.name || '' };
}

export function summaryText(sm, savedAt) {
  const parts = [`Unidade ${sm.unit}`, `${sm.xp.toLocaleString('pt-BR')} XP`, `ofensiva de ${sm.streak} ${sm.streak === 1 ? 'dia' : 'dias'}`, `${sm.lessons} ${sm.lessons === 1 ? 'lição feita' : 'lições feitas'}`];
  return parts.join(' · ') + (savedAt ? `, salvo em ${new Date(savedAt).toLocaleDateString('pt-BR')}` : '');
}

export async function buildBackup(state) {
  const st = cleanState(state);
  const body = JSON.stringify(st);
  return JSON.stringify({
    format: FORMAT,
    formatVersion: FORMAT_VERSION,
    app: Application.nativeApplicationVersion || 'web',
    interface: INTERFACE_VERSION,
    exportedAt: new Date().toISOString(),
    summary: summarize(st),
    sha256: await sha(body),
    state: st,
  });
}

const fileName = () => `le-canard-backup-${new Date().toISOString().slice(0, 10)}.json`;

// Exporta como arquivo e abre o "compartilhar" do Android (Drive, WhatsApp, e-mail, Arquivos…).
export async function exportBackupFile(state) {
  const text = await buildBackup(state);
  if (Platform.OS === 'web') { downloadText(text, fileName(), 'application/json'); return true; }
  if (!FS?.File || !Sharing?.shareAsync) throw new Error('Esta função precisa do APK 2.9.0.');
  const f = new FS.File(FS.Paths.cache, fileName());
  try { if (f.exists) f.delete(); } catch {}
  f.create();
  f.write(text);
  await Sharing.shareAsync(f.uri, { mimeType: 'application/json', dialogTitle: 'Salvar backup do Le Canard', UTI: 'public.json' });
  return true;
}

export async function pickBackupFile() {
  if (!Picker?.getDocumentAsync) throw new Error('Esta função precisa do APK 2.9.0.');
  const r = await Picker.getDocumentAsync({ type: ['application/json', 'text/plain', '*/*'], copyToCacheDirectory: true, multiple: false });
  if (r.canceled || !r.assets?.length) return null;
  const a = r.assets[0];
  if (a.file?.text) return a.file.text(); // navegador
  return new FS.File(a.uri).text();
}

// Confere o texto e devolve { ok, state, summary, savedAt, legacy } ou { ok: false, error }.
// Nada é aplicado aqui: quem aplica é a tela, depois de mostrar o resumo.
export async function parseBackup(text) {
  let obj;
  try { obj = JSON.parse(String(text || '').trim()); } catch {
    return { ok: false, error: 'Isto não parece um backup do Le Canard. Se você colou um texto, ele pode ter sido cortado no caminho: prefira o arquivo .json.' };
  }
  if (obj && obj.format === FORMAT) {
    if ((obj.formatVersion || 0) > FORMAT_VERSION) return { ok: false, error: 'Este backup foi feito numa versão mais nova do app. Atualize o app e tente de novo.' };
    if (!obj.state || typeof obj.state !== 'object') return { ok: false, error: 'O backup está incompleto. Nada foi importado.' };
    const st = cleanState(obj.state);
    if (obj.sha256 && (await sha(JSON.stringify(obj.state))) !== obj.sha256) {
      return { ok: false, error: 'Este backup foi alterado ou cortado depois de salvo (a conferência não bateu). Nada foi importado.' };
    }
    return { ok: true, state: st, summary: summarize(st), savedAt: obj.exportedAt, legacy: false };
  }
  // Backup antigo (texto do "Exportar progresso" de antes): sem conferência, mas aceito.
  if (obj && typeof obj === 'object' && obj.xp !== undefined && (obj.lessons || obj.profile)) {
    const st = cleanState(obj);
    return { ok: true, state: st, summary: summarize(st), savedAt: null, legacy: true };
  }
  return { ok: false, error: 'Isto não parece um backup do Le Canard.' };
}

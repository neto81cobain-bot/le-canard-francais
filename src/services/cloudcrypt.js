// Backup na nuvem cifrado (7.10). XSalsa20-Poly1305 (tweetnacl), chave de 32 bytes derivada da CONTA
// (uid do Firebase + sal do app): nada de senha para lembrar, e quem limpa os dados ou troca de celular
// restaura ao entrar na mesma conta. O servidor guarda só { v: 2, nonce, box }: o progresso não fica legível
// no banco. Backups antigos (v1, JSON em claro) continuam sendo lidos.
import nacl from 'tweetnacl';
import { decodeUTF8, encodeUTF8, encodeBase64, decodeBase64 } from 'tweetnacl-util';
import * as Crypto from 'expo-crypto';

const SALT = 'le-canard-francais/backup/v2';

async function keyFor(uid) {
  const hex = await Crypto.digestStringAsync(Crypto.CryptoDigestAlgorithm.SHA256, `${SALT}:${uid}`);
  const key = new Uint8Array(32);
  for (let i = 0; i < 32; i++) key[i] = parseInt(hex.substr(i * 2, 2), 16);
  return key;
}

export async function sealBackup(uid, snapshot) {
  const key = await keyFor(uid);
  const nonce = await Crypto.getRandomBytesAsync(nacl.secretbox.nonceLength);
  const box = nacl.secretbox(decodeUTF8(JSON.stringify(snapshot)), nonce, key);
  return { v: 2, at: Date.now(), nonce: encodeBase64(nonce), box: encodeBase64(box) };
}

// Aceita o formato novo (cifrado) e o antigo ({ at, data: "json" }). Devolve { at, state } ou null.
export async function openBackup(uid, stored) {
  if (!stored) return null;
  if (stored.v === 2 && stored.box) {
    const key = await keyFor(uid);
    const plain = nacl.secretbox.open(decodeBase64(stored.box), decodeBase64(stored.nonce), key);
    if (!plain) throw new Error('O backup da nuvem não abriu com esta conta (dados alterados ou de outra conta).');
    return { at: stored.at, state: JSON.parse(encodeUTF8(plain)) };
  }
  try { return stored.data ? { at: stored.at, state: JSON.parse(stored.data) } : null; } catch { return null; }
}

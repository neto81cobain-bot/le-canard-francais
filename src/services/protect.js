// "Você disse × eu entendi" e nome próprio protegido (Le Canard 3, 7.4).
// Regra dura: nome próprio, número e endereço nunca são corrigidos nem trocados em silêncio.
// Este módulo é a parte do aparelho dessa regra: compara o que a pessoa disse/escreveu com o que a IA
// devolveu, desfaz troca em nome/número e acha "nome mal ouvido" (Ramon → Raimundo) para oferecer a troca.

const strip = (w) => String(w || '').replace(/^[«"“'(]+|[»"”'),.!?;:…]+$/g, '');
const fold = (w) => strip(w).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');

// Nomes a proteger: o nome do perfil e o da conta Google, cada palavra com 3+ letras.
export function nameTokens(...names) {
  const out = new Set();
  names.filter(Boolean).forEach((n) => String(n).split(/\s+/).forEach((w) => { const s = strip(w); if (s.length >= 3) out.add(s.charAt(0).toUpperCase() + s.slice(1)); }));
  return [...out];
}

function lev(a, b) {
  const m = a.length, n = b.length;
  const d = Array.from({ length: m + 1 }, (_, i) => [i, ...Array(n).fill(0)]);
  for (let j = 1; j <= n; j++) d[0][j] = j;
  for (let i = 1; i <= m; i++) for (let j = 1; j <= n; j++) d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
  return d[m][n];
}

// Palavra parecida com um nome protegido, mas diferente: provável erro do reconhecimento de voz.
// Mesma inicial e pelo menos 45% de semelhança ("Ramon" × "Raimundo").
export function nameSuggestions(text, names) {
  const seen = new Set();
  const out = [];
  const words = String(text || '').split(/\s+/);
  const CUES = /^(m'appelle|appelle|chamo|nome|sou|suis|é|est|moi|eu)$/i;
  words.forEach((raw, i) => {
    const w = strip(raw);
    if (w.length < 3) return;
    // Só candidato a nome: maiúscula no meio da frase, ou logo depois de "je m'appelle", "me chamo", "sou"…
    const cued = i > 0 && CUES.test(strip(words[i - 1]));
    if (!cued && !(i > 0 && /^[A-ZÀ-Ý]/.test(w))) return;
    for (const n of names) {
      const a = fold(w), b = fold(n);
      if (a === b || a[0] !== b[0]) continue;
      const sim = 1 - lev(a, b) / Math.max(a.length, b.length);
      if (sim >= 0.45 && !seen.has(w)) { seen.add(w); out.push({ wrong: w, right: n }); }
    }
  });
  return out;
}

export function replaceWord(text, wrong, right) {
  return String(text).split(/(\s+)/).map((p) => (strip(p) === wrong ? p.replace(wrong, right) : p)).join('');
}

// Palavra protegida: nome da lista, número, ou palavra com maiúscula no meio da frase (nome próprio provável).
const isProtected = (w, i, names) => {
  const s = strip(w);
  if (!s) return false;
  if (/\d/.test(s)) return true;
  if (names.some((n) => fold(n) === fold(s))) return true;
  return i > 0 && /^[A-ZÀ-Ý]/.test(s);
};

// Compara a frase original com a versão "consertada" pela IA (mesmo idioma), palavra a palavra.
// Desfaz troca em palavra protegida e devolve as diferenças para mostrar: [{ text, from }]. `from` = o que era.
export function protectedDiff(source, fixed, names) {
  const a = String(source || '').trim().split(/\s+/).filter(Boolean);
  const b = String(fixed || '').trim().split(/\s+/).filter(Boolean);
  if (!b.length || a.length !== b.length) return { text: source, parts: a.map((w) => ({ text: w })), changes: [], kept: [] };
  const parts = [];
  const changes = [];
  const kept = [];
  a.forEach((w, i) => {
    const v = b[i];
    if (fold(w) === fold(v)) return parts.push({ text: w });
    if (isProtected(w, i, names)) { kept.push(strip(w)); return parts.push({ text: w, kept: true }); }
    changes.push({ from: strip(w), to: strip(v) });
    parts.push({ text: v, from: w });
  });
  return { text: parts.map((p) => p.text).join(' '), parts, changes, kept };
}

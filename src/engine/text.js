// Texto sem React Native: usado pela correção dos exercícios e pela nota da fala (e pelos testes em Node).
export function normalize(s, { accents = true } = {}) {
  let t = String(s || '')
    .toLowerCase()
    .replace(/[’‘ʼ`´]/g, "'")
    .replace(/œ/g, 'oe')
    .replace(/[.,!?;:«»"“”()…\-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  if (!accents) t = t.normalize('NFD').replace(/[̀-ͯ]/g, '');
  return t;
}

export function levenshtein(a, b) {
  const m = a.length, n = b.length;
  if (!m) return n;
  if (!n) return m;
  let prev = Array.from({ length: n + 1 }, (_, i) => i);
  for (let i = 1; i <= m; i++) {
    const cur = [i];
    for (let j = 1; j <= n; j++) {
      cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    }
    prev = cur;
  }
  return prev[n];
}

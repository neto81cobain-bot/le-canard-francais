// Nota da fala: compara a frase alvo com o que a transcrição ouviu, tratando número escrito e falado como a mesma
// coisa. A IA escreve "2 enfants", "14h30" ou "3 €" quando o aluno diz "deux enfants", "quatorze heures trente" ou
// "trois euros": isso não é erro de pronúncia. Só vale para a FALA. Exercício digitado segue em compareWords.
// Sem React Native aqui: scripts/numeros.test.mjs roda este arquivo direto no Node.
import { normalize, levenshtein } from './text.js';

const UNITS = ['zéro', 'un', 'deux', 'trois', 'quatre', 'cinq', 'six', 'sept', 'huit', 'neuf', 'dix', 'onze', 'douze', 'treize', 'quatorze', 'quinze', 'seize', 'dix-sept', 'dix-huit', 'dix-neuf'];
const TENS = { 2: 'vingt', 3: 'trente', 4: 'quarante', 5: 'cinquante', 6: 'soixante' };

export function numberToFrench(n) {
  if (n < 20) return UNITS[n];
  if (n < 70) { const u = n % 10; return TENS[Math.floor(n / 10)] + (u === 1 ? ' et un' : u ? '-' + UNITS[u] : ''); }
  if (n < 80) return n === 71 ? 'soixante et onze' : 'soixante-' + UNITS[n - 60];
  if (n < 100) return n === 80 ? 'quatre-vingts' : 'quatre-vingt-' + UNITS[n - 80];
  if (n < 1000) { const c = Math.floor(n / 100); return [c > 1 ? UNITS[c] : '', 'cent', n % 100 ? numberToFrench(n % 100) : ''].filter(Boolean).join(' '); }
  const m = Math.floor(n / 1000);
  return [m > 1 ? numberToFrench(m) : '', 'mille', n % 1000 ? numberToFrench(n % 1000) : ''].filter(Boolean).join(' ');
}

function ordinalToFrench(n, feminine) {
  if (n === 1) return feminine ? 'première' : 'premier';
  const w = numberToFrench(n).replace(/quatre-vingts$/, 'quatre-vingt');
  return w.replace(/e$/, '').replace(/cinq$/, 'cinqu').replace(/neuf$/, 'neuv') + 'ième';
}

// Algarismos isolados ("06") são lidos um a um; o resto, como número inteiro.
const digits = (s) => (/^0\d/.test(s) ? [...s].map((d) => UNITS[+d]).join(' ') : +s > 999999 ? s : numberToFrench(+s));

// "14h30" tem duas leituras certas: "quatorze heures trente" e "deux heures et demie" (e meio-dia, e quinze, menos quinze).
function clock(h, m, casual) {
  const hour = (x) => (casual && x === 12 ? 'midi' : casual && x % 24 === 0 ? 'minuit' : `${numberToFrench(x)} heure${x > 1 ? 's' : ''}`);
  if (!m) return hour(h);
  if (casual && m === 15) return `${hour(h)} et quart`;
  if (casual && m === 30) return `${hour(h)} et demie`;
  if (casual && m === 45) return `${hour(h + 1)} moins le quart`;
  return `${hour(h)} ${numberToFrench(m)}`;
}

function spell(text, casual) {
  return String(text)
    .replace(/(\d)[\u00A0\u202F](?=\d{3}\b)/g, '$1')
    .replace(/\b([1-9]\d{0,2}) (\d{3})\b(?! ?\d)/g, '$1$2')
    .replace(/\b(\d{1,2})\s?(?:h|:)\s?([0-5]\d)\b/gi, (x, h, m) => (+h < 25 ? clock(+h, +m, casual) : x))
    .replace(/\b(\d{1,2})\s?h(?![a-zà-ÿ])/gi, (x, h) => (+h < 25 ? clock(+h, 0, casual) : x))
    .replace(/\b(\d{1,2})\s+heures?\b/gi, (x, h) => (+h < 25 ? clock(+h, 0, casual) : x))
    .replace(/\b(\d+)[.,](\d{2})\s?(?:€|euros?\b)/gi, (_, a, b) => `${digits(a)} euros ${numberToFrench(+b)}`)
    .replace(/(\d)\s?€/g, '$1 euros')
    .replace(/(\d)\s?%/g, '$1 pour cent')
    .replace(/(\d)\s?°\s?C?/g, '$1 degrés ')
    .replace(/(\d)\s?kg\b/gi, '$1 kilos')
    .replace(/(\d)\s?km\b/gi, '$1 kilomètres')
    .replace(/\b(\d+)(?:er|(re|ère))(?![a-zà-ÿ])/gi, (_, n, f) => ordinalToFrench(+n, !!f))
    .replace(/\b(\d+)(?:ièmes?|èmes?|emes?|es?)(?![a-zà-ÿ])/gi, (_, n) => ordinalToFrench(+n))
    .replace(/\b(\d+),(\d+)\b/g, (_, a, b) => `${digits(a)} virgule ${digits(b)}`)
    .replace(/\d+/g, (n) => ` ${digits(n)} `);
}

// Iguais de ouvido em qualquer frase com número: plural mudo, "un/une" do algarismo 1 e "demi/demie".
const SILENT = { vingts: 'vingt', cents: 'cent', heures: 'heure', euros: 'euro', kilos: 'kilo', demie: 'demi' };
const tokens = (text) => normalize(text, { accents: false }).split(' ').filter(Boolean).map((w) => SILENT[w] || w);

// Tamanho do número a que cada palavra pertence: em "il a dix sept ans", dix e sept contam 2.
const NUMBER = new Set([...UNITS.flatMap((w) => w.split('-')), ...Object.values(TENS), 'cent', 'mille', 'une'].map((w) => normalize(w, { accents: false })));
function runs(list) {
  const size = list.map(() => 0);
  for (let i = 0; i < list.length; i++) {
    if (!NUMBER.has(list[i])) continue;
    let j = i;
    while (NUMBER.has(list[j + 1]) || (list[j + 1] === 'et' && NUMBER.has(list[j + 2]))) j += 1;
    const only1 = list.slice(i, j + 1).every((w) => /^une?$/.test(w));
    for (let k = i; k <= j; k++) size[k] = only1 ? 1 : j - i + 1;
    i = j;
  }
  return size;
}

function compare(target, heard, casualTarget, casualHeard) {
  // Cada palavra escrita da frase vira um ou mais sons: "14" → quatorze; "dix-sept" → dix, sept. A tela mostra a escrita.
  const shown = String(target).replace(/[!?…«»“”]/g, ' ').replace(/[.,;:](?=\s|$)/g, '')
    .replace(/(\d)\s*h\s*([0-5]\d)\b/gi, '$1\u00A0h\u00A0$2')
    .replace(/(\d)\s+(?=(?:h|€|%|kg|km)(?![a-zà-ÿ])|\d{3}\b|heures?\b)/gi, '$1\u00A0')
    .split(/[ \t\n]+/).filter(Boolean);
  const hw = tokens(spell(heard, casualHeard));
  const oneInHeard = /(^|[^1])1(?!\d|er|re|ère)/.test(heard);
  const hSize = runs(hw);
  const tw = shown.map((d) => tokens(spell(d, casualTarget)));
  const tSize = runs(tw.flat());
  let at = 0;
  const used = new Set();
  let total = 0, points = 0;
  const words = [];
  shown.forEach((display, n) => {
    const oneHere = /(^|[^1])1(?!\d|er|re|ère)/.test(display);
    const parts = tw[n];
    if (!parts.length) return;
    const got = parts.map((w) => {
      let best = { score: 0, idx: -1 };
      hw.forEach((h, i) => {
        if (used.has(i)) return;
        const one = (oneInHeard || oneHere) && /^une?$/.test(w) && /^une?$/.test(h);
        const s = one ? 1 : 1 - levenshtein(w, h) / Math.max(w.length, h.length);
        if (s > best.score) best = { score: s, idx: i };
      });
      if (best.idx >= 0 && best.score >= 0.5) used.add(best.idx);
      // "sept" dentro de "dix-sept" é outro número: não vale como certo.
      if (tSize[at] && best.idx >= 0 && hSize[best.idx] > tSize[at]) best.score = Math.min(best.score, 0.5);
      at += 1;
      total += 1;
      points += best.score >= 0.85 ? 1 : best.score >= 0.5 ? 0.5 : 0;
      return { heard: best.idx >= 0 ? hw[best.idx] : '', score: best.score };
    });
    const score = got.reduce((n, g) => n + g.score, 0) / got.length;
    const worst = Math.min(...got.map((g) => g.score));
    words.push({ word: parts.join(' '), heard: got.map((g) => g.heard).join(' ').trim(), score, display, status: worst >= 0.85 ? 'good' : score >= 0.5 ? 'close' : 'miss' });
  });
  return { score: Math.round((points / (total || 1)) * 100), words };
}

export function compareSpoken(target, heard) {
  // Hora tem mais de uma leitura certa: vale a que mais se parece com o que o aluno disse.
  const time = /\d\s?(h|:\s?\d)|\d\s+heure/i;
  const t = time.test(target) ? [false, true] : [false];
  const h = time.test(heard) ? [false, true] : [false];
  return t.flatMap((a) => h.map((b) => compare(target, heard, a, b))).reduce((best, r) => (r.score > best.score ? r : best));
}

// Houve fala? Só algarismos também conta: quem diz "un, deux, trois" pode voltar como "1, 2, 3".
export const hasSpeech = (heard) => /[0-9a-zÀ-ÿ]/i.test(String(heard || ''));

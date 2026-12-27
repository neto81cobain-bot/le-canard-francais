// npm run checar: a conferência que roda antes de todo push (leis de interface + DESIGN.md).
//   1. Lint: nenhum erro (aviso não barra).
//   2. Cor fora de token: nenhum hex/rgb solto em src/app, src/components e src/services, fora dos arquivos de arte.
//   3. Contraste: pares de texto e fundo dos dois temas em 4,5:1 ou mais.
//   4. Escuro sem verde: em todo fundo escuro, o canal azul é maior que o verde (menos successSoft, que é acerto).
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

let falhas = 0;
const titulo = (s) => console.log(`\n${s}`);
const falha = (s) => { falhas++; console.log(`  ✗ ${s}`); };

titulo('1. Lint');
const lint = spawnSync(process.execPath, ['node_modules/eslint/bin/eslint.js', '.', '--quiet'], { encoding: 'utf8' });
if (lint.status !== 0) falha((lint.stdout || lint.stderr || String(lint.error)).trim());
else console.log('  ok');

titulo('2. Cor fora de token');
// Arte: o desenho mora no próprio arquivo (DESIGN.md, "Regras de uso").
const ARTE = [/^src\/components\/art\//, /^src\/components\/(duckArt|Duck|Mouth|ShareCard|Icon)\.js$/];
// export.js gera um documento para impressão, sem acesso ao tema.
const FORA = [/^src\/services\/export\.js$/];
const COR = /#(?:[0-9a-f]{8}|[0-9a-f]{6}|[0-9a-f]{3,4})\b|\brgba?\(\s*\d/i;
const andar = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? andar(path.posix.join(d, e.name)) : [path.posix.join(d, e.name)]));
const antes = falhas;
for (const f of ['src/app', 'src/components', 'src/services'].flatMap(andar)) {
  if (!/\.jsx?$/.test(f) || [...ARTE, ...FORA].some((r) => r.test(f))) continue;
  // Tira comentário antes de procurar, sem mudar a contagem de linhas.
  const src = fs.readFileSync(f, 'utf8').replace(/\/\*[\s\S]*?\*\//g, (c) => c.replace(/[^\n]/g, ' ')).replace(/(^|[^:])\/\/.*$/gm, '$1');
  src.split('\n').forEach((l, i) => { const m = l.match(COR); if (m) falha(`${f}:${i + 1}  ${m[0]}`); });
}
if (falhas === antes) console.log('  ok');

titulo('3. Contraste e 4. escuro sem verde');
const tema = fs.readFileSync('src/theme/index.js', 'utf8');
const ler = (nome) => new Function(`return ${tema.match(new RegExp(`const ${nome} = (\\{[\\s\\S]*?\\n\\});`))[1]}`)();
const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const lum = (h) => { const [r, g, b] = rgb(h).map((v) => { const c = v / 255; return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
const razao = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m); return (x + 0.05) / (y + 0.05); };
for (const nome of ['light', 'dark']) {
  const t = ler(nome);
  const pares = [];
  for (const fg of ['text', 'text2', 'text3', 'link', 'accentText', 'xpText', 'goldText', 'streakText', 'successText', 'error']) for (const bg of ['bg', 'surface', 'raised']) pares.push([fg, bg]);
  for (const fg of ['text', 'text2', 'text3']) for (const bg of ['surface2', 'sceneBg']) pares.push([fg, bg]);
  pares.push(['onAccent', 'accent'], ['onPrimary', 'primary'], ['heroText', 'hero'], ['disabledFg', 'disabledBg'], ['tabActive', 'tabBar'], ['tabActive', 'tabPill'], ['accentText', 'accentSoft'], ['xpText', 'goldSoft'], ['link', 'primarySoft']);
  const ruins = pares.map(([f, b]) => [f, b, razao(t[f], t[b])]);
  for (const [k, v] of Object.entries(t.btn)) ruins.push([`btn.${k}.fg`, `btn.${k}.bg`, razao(v.fg, v.bg)]);
  const antesTema = falhas;
  ruins.filter((r) => r[2] < 4.5).forEach(([f, b, r]) => falha(`${nome}: ${f} sobre ${b} = ${r.toFixed(2)}:1`));
  if (nome === 'dark') for (const k of ['bg', 'surface', 'surface2', 'surface3', 'raised', 'hero', 'sceneBg', 'tabBar', 'tabPill', 'primarySoft', 'accentSoft', 'warnSoft', 'goldSoft', 'errorSoft']) { const [, g, b] = rgb(t[k]); if (b <= g) falha(`dark: ${k} ${t[k]} puxa para o verde`); }
  if (falhas === antesTema) console.log(`  ${nome}: ${ruins.length} pares ok`);
}

titulo('5. Nota da fala: números');
const num = spawnSync(process.execPath, ['--test', 'scripts/numeros.test.mjs'], { encoding: 'utf8' });
if (num.status) { falha('teste de números'); console.log(num.stdout); } else console.log(`  ${num.stdout.match(/pass (\d+)/)?.[1]} testes ok`);

console.log(falhas ? `\n${falhas} falha(s).` : '\nTudo limpo.');
process.exit(falhas ? 1 : 0);

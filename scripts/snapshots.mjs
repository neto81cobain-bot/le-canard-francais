// Snapshots visuais (roadmap 2.9): exporta o app para web e fotografa as telas principais em claro/escuro,
// fonte 1,0× e 1,3× (emulando o fontScale do Android). Uso local ou no CI:
//   npx expo export --platform web --output-dir dist-web && node scripts/snapshots.mjs dist-web snapshots
import { chromium } from 'playwright';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';

const [dir = 'dist-web', out = 'snapshots'] = process.argv.slice(2);
const ROUTES = ['/', '/praticar', '/falar', '/ler', '/perfil', '/liga', '/settings', '/reminders', '/ia', '/placement', '/trilha', '/unit/u1', '/lesson/u1l1', '/mistakes', '/dictionary', '/shop', '/colecao?kind=stories', '/culture', '/diary', '/false-friends', '/flashcards', '/grammar', '/guided', '/guided/g-cafe', '/handsfree', '/library', '/library?tab=adventures', '/library?tab=news', '/music', '/story/s1', '/adventure/perdu', '/conversation/boulangerie', '/sounds', '/sound/finales', '/speak', '/topics', '/translate', '/travel', '/verbs', '/verb/avoir', '/vocab', '/practice/dictation', '/practice/pairs?group=u-ou', '/practice/quick', '/practice/listening', '/practice/writing', '/practice/speaking', '/practice/verbs', '/practice/marathon', '/practice/timed', '/practice/test?unit=u1', '/onboarding', '/kit'];
const SEED = {
  onboarded: true, xp: 340, coins: 80, unlockedUnit: 1,
  profile: { name: 'Raimundo', dailyMinutes: 10, joinedAt: Date.now() - 20 * 86400000 },
  streak: { count: 2, best: 2, lastDay: null, freezes: 1 },
  settings: { theme: 'light' }, pendingCelebrations: [],
};

const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.ttf': 'font/ttf', '.json': 'application/json', '.svg': 'image/svg+xml' };
const server = http.createServer((req, res) => {
  let p = decodeURIComponent(req.url.split('?')[0]);
  let f = path.join(dir, p);
  if (!fs.existsSync(f) || fs.statSync(f).isDirectory()) f = fs.existsSync(f + '.html') ? f + '.html' : path.join(dir, 'index.html');
  res.writeHead(200, { 'Content-Type': types[path.extname(f)] || 'application/octet-stream' });
  fs.createReadStream(f).pipe(res);
}).listen(0);
const port = server.address().port;
fs.mkdirSync(out, { recursive: true });

const browser = await chromium.launch();
for (const theme of ['light', 'dark']) {
  for (const scale of [1, 1.3]) {
    const ctx = await browser.newContext({ viewport: { width: 360, height: 800 }, deviceScaleFactor: 2, colorScheme: theme });
    if (scale !== 1) {
      await ctx.addInitScript((k) => {
        window.__lcFontScale = k;
        const fix = (el) => { if (!el.style) return; const fs0 = parseFloat(el.style.fontSize); if (!fs0 || (el.dataset.fs && Math.abs(parseFloat(el.dataset.fs) - fs0) < 0.05)) return; const nf = fs0 * k; el.dataset.fs = String(nf); el.style.fontSize = nf + 'px'; const lh = parseFloat(el.style.lineHeight); if (lh) el.style.lineHeight = lh * k + 'px'; };
        new MutationObserver((ms) => { for (const m of ms) { if (m.type === 'attributes') fix(m.target); m.addedNodes.forEach((n) => { if (n.nodeType === 1) { fix(n); n.querySelectorAll('*').forEach(fix); } }); } }).observe(document, { subtree: true, childList: true, attributes: true, attributeFilter: ['style'] });
      }, scale);
    }
    const pg = await ctx.newPage();
    await pg.goto(`http://localhost:${port}/`);
    await pg.evaluate((s) => localStorage.setItem('lcf2_state_v1', JSON.stringify(s)), { ...SEED, settings: { theme } });
    await pg.evaluate(() => localStorage.setItem('lcf_notif_primer', JSON.stringify({ no: 9 }))); // sem a gaveta de lembrete por cima
    for (const r of ROUTES) {
      await pg.goto(`http://localhost:${port}${r}`, { waitUntil: 'networkidle' }).catch(() => {});
      await pg.waitForTimeout(r === ROUTES[0] ? 3500 : 1200);
      const name = `${(r.replace(/[/?=&]+/g, '_').replace(/^_/, '') || 'hoje')}-${theme}-${scale}x.png`;
      await pg.screenshot({ path: path.join(out, name) });
    }
    await ctx.close();
  }
}
await browser.close();
server.close();
console.log(`Snapshots em ${out}/`);

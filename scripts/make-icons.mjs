// Ícone e splash do Le Canard (identidade "o pato tem um café"): o pato de óculos e lenço rouge sob o toldo.
// Uso: cp src/components/duckArt.js scripts/duckArt.icon.mjs && node scripts/make-icons.mjs assets (precisa do playwright).
import { duckSvgString } from './duckArt.icon.mjs';
import { chromium } from 'playwright';
import fs from 'node:fs';
const ROUGE='#C93B2E', CREME='#FFF6E9', INK='#2E2723';
// toldo: x0,y0,width,stripes,h (proporção do componente: faixa 21 : altura 18 : raio 7)
function awning(x0,y0,w,n,h,{mono=false}={}){const sw=w/n,r=Math.min(sw/2-2,sw*0.36);let s='';let wave=`M${x0} ${y0+h}`;
 for(let i=0;i<n;i++){const c=mono?'#fff':(i%2?CREME:ROUGE);const cx=x0+sw*i+sw/2;
  if(!mono||i%2===0){s+=`<rect x="${x0+sw*i}" y="${y0}" width="${sw+0.6}" height="${h}" fill="${c}"/><path d="M${cx-r} ${y0+h-0.6} A${r} ${r} 0 0 0 ${cx+r} ${y0+h-0.6} Z" fill="${c}"/>`;}
  wave+=` L${cx-r} ${y0+h} A${r} ${r} 0 0 0 ${cx+r} ${y0+h}`;}
 wave+=` L${x0+w} ${y0+h}`;
 if(!mono) s+=`<path d="${wave}" fill="none" stroke="${INK}" stroke-width="${w/220}" stroke-linejoin="round"/><rect x="${x0-6}" y="${y0-14}" width="${w+12}" height="16" rx="8" fill="${INK}"/>`;
 else s+=`<rect x="${x0-6}" y="${y0-14}" width="${w+12}" height="16" rx="8" fill="#fff"/>`;
 return s;}
const duck=(x,y,size,opts={})=>{const d=duckSvgString({mood:'happy',wear:{},size}).replace('<svg ',`<svg x="${x}" y="${y}" `);return d;};
const S=1024;
const icon=`<svg xmlns="http://www.w3.org/2000/svg" width="${S}" height="${S}" viewBox="0 0 ${S} ${S}"><rect width="${S}" height="${S}" fill="#FBF3E4"/>${awning(60,90,904,9,200)}${duck(122,250,780)}</svg>`;
// Android adaptativo: tudo dentro da zona segura (círculo de 66%): toldo 600 de largura, pato 560.
const fg=`<svg xmlns="http://www.w3.org/2000/svg" width="${S}" height="${S}" viewBox="0 0 ${S} ${S}">${awning(212,232,600,7,120)}${duck(232,340,560)}</svg>`;
const bg=`<svg xmlns="http://www.w3.org/2000/svg" width="${S}" height="${S}"><rect width="${S}" height="${S}" fill="#FBF3E4"/></svg>`;
const monoDuck=duckSvgString({mood:'happy',wear:{},size:560}).replace("<svg ","<svg x=\"232\" y=\"340\" ").replace(/fill="#[0-9A-Fa-f]{3,6}"/g,'fill="#fff"').replace(/stroke="#[0-9A-Fa-f]{3,6}"/g,'stroke="#fff"');
const mono=`<svg xmlns="http://www.w3.org/2000/svg" width="${S}" height="${S}" viewBox="0 0 ${S} ${S}">${awning(212,232,600,7,120,{mono:true})}${monoDuck}</svg>`;
// Splash: o pato de óculos sob o toldo, fundo transparente (a cor vem do app.json: creme / marinho).
const splash=`<svg xmlns="http://www.w3.org/2000/svg" width="${S}" height="${S}" viewBox="0 0 ${S} ${S}">${awning(112,96,800,8,170)}${duck(142,250,740)}</svg>`;
const b=await chromium.launch();const pg=await b.newPage();
async function shot(svg,file,size,transparent){await pg.setViewportSize({width:size,height:size});await pg.setContent(`<html><body style="margin:0;background:transparent">${svg.replace(`width="${S}" height="${S}"`,`width="${size}" height="${size}"`)}</body></html>`);await pg.screenshot({path:file,omitBackground:transparent,clip:{x:0,y:0,width:size,height:size}});}
const out=process.argv[2];
await shot(icon,`${out}/icon.png`,1024,false);
await shot(fg,`${out}/android-icon-foreground.png`,1024,true);
await shot(bg,`${out}/android-icon-background.png`,1024,false);
await shot(mono,`${out}/android-icon-monochrome.png`,1024,true);
await shot(splash,`${out}/splash-icon.png`,1024,true);
await shot(icon,`${out}/favicon.png`,48,false);
fs.writeFileSync(`${out}/splash.svg`,splash);
await b.close();

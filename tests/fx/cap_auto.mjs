// 부위마다 캡슐 1~3개로 맞춰 보고 잘 맞는 것을 고름 → 게임에 넣을 숫자
import { chromium } from 'playwright'; import fs from 'fs'; import path from 'path';
const FILE=process.env.FILE||'robot.html';
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'] });
const page=await browser.newPage({ viewport:{width:640,height:360} }); page.on('pageerror', e => console.log('[pageerror]', e.message));
await page.route('https://cdn.jsdelivr.net/npm/three@0.170.0/**', async r => { const u=new URL(r.request().url()); await r.fulfill({status:200,contentType:'application/javascript',body:fs.readFileSync(path.join('/home/claude/robot/node_modules/three',u.pathname.replace('/npm/three@0.170.0/','')))}); });
await page.goto('file://'+path.resolve(FILE)+'?test'); await page.waitForFunction(() => window.__T && window.__T.ready);
await page.addScriptTag({path:'fx/clip.js'});
const r=await page.evaluate(()=>{ const T=window.__T; T.setRender(false); T.startMatch('normal'); for(let i=0;i<30;i++) T.frame(1/60); const A=CLIP.build(T.dummy,'AI'); const out={};
  for(const b of CLIP.BODY){ let best=null; for(const K of [1,2,3,4]) for(const q of [0.8,0.9,0.97]){ const caps=CLIP.fitCaps(A,b,K,q); const f=CLIP.capFit(A,caps)[b]; const cost=f.under90+0.6*f.underMax*0.3+0.5*f.over90+0.8*K; if(!best||cost<best.cost) best={K,q,f,cost,caps:caps.map(c=>({a:c.a.toArray().map(v=>+v.toFixed(3)),b:c.b.toArray().map(v=>+v.toFixed(3)),r:+c.r.toFixed(3)}))}; }
    out[b]=best; }
  return out; });
for(const [b,o] of Object.entries(r)) console.log(b.padEnd(10),'K',o.K,'q',o.q,'튀어나옴',o.f.over90+'/'+o.f.overMax,'삐져나옴',o.f.under90+'/'+o.f.underMax, JSON.stringify(o.caps));
fs.writeFileSync('/tmp/cap_auto.json',JSON.stringify(r)); await browser.close();

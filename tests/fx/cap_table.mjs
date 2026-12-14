import { chromium } from 'playwright'; import fs from 'fs'; import path from 'path';
const FILE=process.env.FILE||'robot.html';
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'] });
const page=await browser.newPage({ viewport:{width:640,height:360} }); page.on('pageerror', e => console.log('[pageerror]', e.message));
await page.route('https://cdn.jsdelivr.net/npm/three@0.170.0/**', async r => { const u=new URL(r.request().url()); await r.fulfill({status:200,contentType:'application/javascript',body:fs.readFileSync(path.join('/home/claude/robot/node_modules/three',u.pathname.replace('/npm/three@0.170.0/','')))}); });
await page.goto('file://'+path.resolve(FILE)+'?test'); await page.waitForFunction(() => window.__T && window.__T.ready);
await page.addScriptTag({path:'fx/clip.js'});
const r=await page.evaluate(()=>{ const T=window.__T; T.setRender(false); T.startMatch('normal'); for(let i=0;i<30;i++) T.frame(1/60); const A=CLIP.build(T.dummy,'AI'); const out=[];
  for(const b of ['hips','spine','chest','head','upperArmL','forearmL','thighL','shinL','footL']) for(const K of [1,2,3,4,5]) for(const q of [0.75,0.85,0.95]){ const caps=CLIP.fitCaps(A,b,K,q); const f=CLIP.capFit(A,caps)[b]; out.push([b,K,q,f.over90,f.overMax,f.under90,f.underMax].join('\t')); }
  return out; });
console.log('부위\tK\tq\t튀90\t튀max\t삐90\t삐max'); console.log(r.join('\n')); await browser.close();

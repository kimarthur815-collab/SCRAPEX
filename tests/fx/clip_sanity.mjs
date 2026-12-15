import { chromium } from 'playwright'; import fs from 'fs'; import path from 'path';
const FILE=process.env.FILE||'robot.html';
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'] });
const page=await browser.newPage({ viewport:{width:640,height:360} }); page.on('pageerror', e => console.log('[pageerror]', e.message)); page.on('console', m=>{ if(m.type()==='error') console.log('[console]', m.text()); });
await page.route('https://cdn.jsdelivr.net/npm/three@0.170.0/**', async r => { const u=new URL(r.request().url()); await r.fulfill({status:200,contentType:'application/javascript',body:fs.readFileSync(path.join('/home/claude/robot/node_modules/three',u.pathname.replace('/npm/three@0.170.0/','')))}); });
await page.route('https://cdn.jsdelivr.net/npm/@fontsource/**', async r => { const u=new URL(r.request().url()), f=path.join('/home/claude/fonts/node_modules/@fontsource',u.pathname.split('/@fontsource/')[1].replace(/^([^/]+)@[^/]+/,'$1')); await r.fulfill({status:200,contentType:f.endsWith('.css')?'text/css':'font/woff2',body:fs.readFileSync(f)}); });   // 87: 인게임 글꼴도 로컬에서
await page.goto('file://'+path.resolve(FILE)+'?test'); await page.waitForFunction(() => window.__T && window.__T.ready);
await page.addScriptTag({path:'fx/clip.js'});
const r=await page.evaluate(()=>{ const T=window.__T; T.setRender(false); T.startMatch('normal'); for(let i=0;i<60*4;i++) T.frame(1/60);
  const t0=performance.now(); const A=CLIP.build(T.robot,'나'), B=CLIP.build(T.dummy,'AI'); const tb=performance.now()-t0;
  const info=Object.fromEntries(CLIP.BODY.map(n=>{ const b=A.bodies[n]; return [n, b.sdf.nx+'x'+b.sdf.ny+'x'+b.sdf.nz+' 찬칸:'+b.sdf.filled+' 점:'+b.samp.reduce((s,q)=>s+q.idx.length,0)]; }));
  const held=R=>Object.entries(R.motion.grip||{}).filter(([k,v])=>v).map(([k])=>'hand'+k);
  const t1=performance.now(); const c=CLIP.check([A,B],{held}); const tc=performance.now()-t1;
  window.__C=[A,B]; return {buildMs:Math.round(tb), checkMs:Math.round(tc), info, c}; });
console.log(JSON.stringify(r,null,1)); await browser.close();

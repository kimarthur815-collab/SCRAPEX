// AI 대전 영상: 처음 화면(메뉴 → 난이도) → 1라운드 (게임 화면 그대로, 라운드 표시·글자 포함) — 내 로봇도 AI가 조종
import { chromium } from 'playwright'; import fs from 'fs'; import path from 'path';
const out=process.argv[2]||'aifilm', D1=process.argv[3]||'normal', D2=process.argv[4]||'normal', LIM=+(process.argv[5]||1500), FILE=process.env.FILE||'robot.html';
fs.rmSync(out,{recursive:true,force:true}); fs.mkdirSync(out,{recursive:true});
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'] });
const page = await browser.newPage({ viewport: {width:960,height:540} });
const errs=[]; page.on('pageerror', e => { errs.push(e.message); console.log('[pageerror]', e.message); });
await page.route('https://cdn.jsdelivr.net/npm/three@0.170.0/**', async r => { const u=new URL(r.request().url()); await r.fulfill({status:200,contentType:'application/javascript',body:fs.readFileSync(path.join('/home/claude/robot/node_modules/three',u.pathname.replace('/npm/three@0.170.0/','')))}); });
await page.goto('file://'+path.resolve(FILE)+'?test'); await page.waitForFunction(() => window.__T && window.__T.ready);
await page.evaluate(()=>{ const T=window.__T; T.setRender(false); T.ctl.hold=true; T.ctl.live=true; document.querySelectorAll('#keys').forEach(e=>e.style.display='none'); });
let idx=0; const snap=async(n=1)=>{ const b=await page.screenshot({type:'jpeg',quality:88}); for(let i=0;i<n;i++) fs.writeFileSync(path.join(out,String(idx++).padStart(4,'0')+'.jpg'),b); };
// 처음 화면
await page.evaluate(()=>{ const T=window.__T; T.showMenu(); for(let i=0;i<30;i++) T.frame(1/60); T.render(); }); await snap(45);
await page.evaluate(()=>{ window.__T.showDiff(); window.__T.render(); }); await snap(40);
await page.evaluate(([D1,D2])=>{ const T=window.__T; T.aiPlayer(D1); T.startMatch(D2); },[D1,D2]);
let st='', endAt=null;
for(let f=0; f<LIM; f++){
  const r=await page.evaluate(()=>{ const T=window.__T, G=T.GAME; T.frame(1/60); T.frame(1/60); T.render(); return {s:G.state, r:G.round, t:G.t}; });
  await snap(1);
  if(r.s!==st){ console.log('f'+f, r.s, 'round', r.r); st=r.s; }
  if(r.s==='ko'&&endAt===null) endAt=f+60;
  if(endAt!==null&&f>=endAt) break;
}
console.log('frames',idx,'errors',errs.length); await browser.close();

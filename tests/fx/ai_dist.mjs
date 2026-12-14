// 난이도마다 AI가 지키는 거리: 나는 가만히 서서 막기만 (안 맞게) — 평소 거리 · 지쳤을 때 물러난 거리 · 벤 횟수
import { chromium } from 'playwright'; import fs from 'fs'; import path from 'path';
const FILE=process.env.FILE||'/home/claude/robot/robot.html';
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'] });
const page=await browser.newPage({ viewport:{width:320,height:240} }); const errs=[]; page.on('pageerror', e => { errs.push(e.message); console.log('[pageerror]', e.message); });
await page.addInitScript(()=>{ let s=5; Math.random=()=>{ s=(s*1103515245+12345)&0x7fffffff; return s/0x80000000; }; });
await page.route('https://cdn.jsdelivr.net/npm/three@0.170.0/**', async r => { const u=new URL(r.request().url()); await r.fulfill({status:200,contentType:'application/javascript',body:fs.readFileSync(path.join('/home/claude/robot/node_modules/three',u.pathname.replace('/npm/three@0.170.0/','')))}); });
await page.goto('file://'+FILE+'?test'); await page.waitForFunction(() => window.__T && window.__T.ready);
for(const diff of ['easy','normal','hard']){
  const r=await page.evaluate((diff)=>{ const T=window.__T, C=T.ctl; T.setRender(false); C.hold=true; T.startMatch(diff); Object.assign(C,{mx:0,my:0,atkQ:null,blk:false,crouch:false,yaw:0,live:true}); for(let i=0;i<60*3.4;i++) T.frame(1/60);
    const D=T.dummy, DM=D.motion, M=T.motion, me=T.robot; me.hittables=()=>[]; const ds=[], dt=[]; let n=0, last=null;
    for(let i=0;i<60*12;i++){ C.yaw=Math.atan2(DM.p.x-M.p.x,DM.p.z-M.p.z); T.GAME.lastHit=T.CLOCK.now; if(i===60*8) D.core.st=8;   // 8초째: AI 스테미나를 바닥으로
      T.frame(1/60); const d=Math.hypot(DM.p.x-M.p.x,DM.p.z-M.p.z); if(i>=60*3&&i<60*8) ds.push(d); if(i>=60*8+30) dt.push(d); if(DM.atk&&DM.atk!==last){ last=DM.atk; n++; } }
    const st=a=>{ a=a.slice().sort((x,y)=>x-y); return `평균 ${(a.reduce((s,v)=>s+v,0)/a.length).toFixed(2)} (가장 가까이 ${a[0].toFixed(2)} ~ 멀리 ${a[a.length-1].toFixed(2)})`; };
    return `${diff}: 평소 거리 ${st(ds)} · 지쳤을 때 ${st(dt)} · 벤 횟수 ${n}`; },diff);
  console.log(r); }
console.log('errors',errs.length); await browser.close();

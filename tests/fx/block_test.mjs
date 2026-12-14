// 막기 시험: AI(어려움)가 베는 동안 내 로봇이 (1) 계속 막기 (2) AI가 베기 시작할 때 맞춰 막기(패리) (3) 안 막기 — 막힘·패리·가드 깨짐·맞은 것 세기
import { chromium } from 'playwright'; import fs from 'fs'; import path from 'path';
const FILE=process.env.FILE||'robot.html';
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'] });
const page = await browser.newPage({ viewport: {width:320,height:240} });
const errs=[]; page.on('pageerror', e => { errs.push(e.message); console.log('[pageerror]', e.message, (e.stack||'').split('\n').slice(0,4).join(' | ')); });
await page.route('https://cdn.jsdelivr.net/npm/three@0.170.0/**', async r => { const u=new URL(r.request().url()); await r.fulfill({status:200,contentType:'application/javascript',body:fs.readFileSync(path.join('/home/claude/robot/node_modules/three',u.pathname.replace('/npm/three@0.170.0/','')))}); });
await page.goto('file://'+path.resolve(FILE)+'?test'); await page.waitForFunction(() => window.__T && window.__T.ready);
for(const mode of (process.argv[2]||'hold,parry,none').split(',')){
  const r=await page.evaluate((mode)=>{ const T=window.__T, G=T.GAME; T.setRender(false); T.ctl.hold=true; T.ctl.live=true; T.ctl.blk=false; T.aiPlayer(null); T.startMatch('hard');
    for(let i=0;i<60*3.2;i++) T.frame(1/60);   // 시작까지
    const D=T.dummy; D.ai.P={...D.ai.P, block:0, evade:0};   // AI는 막지 않고 베기만
    let atks=0, bn=0, prev=null, parries=0, breaks=0, lastSt=0, minSt=100, pl0=T.robot.plates.filter(p=>p.parent&&p.userData.kind==='plate').length, stun0=-9;
    for(let i=0;i<60*12&&G.state==='fight';i++){ const M=T.motion, Dp=D.motion.p; T.ctl.yaw=Math.atan2(Dp.x-M.p.x,Dp.z-M.p.z); T.ctl.mx=0; T.ctl.my=0;
      const A=D.motion.atk; if(A&&A!==prev){ atks++; prev=A; if(mode==='parry'){ T.ctl.blk=false; window.__pb=T.CLOCK.now+0.04; } }
      if(mode==='hold') T.ctl.blk=true; T.ctl.crouch=mode==='crouch'; if(mode==='parry'&&window.__pb&&T.CLOCK.now>=window.__pb){ T.ctl.blk=true; if(T.CLOCK.now>window.__pb+0.45){ T.ctl.blk=false; window.__pb=null; } }
      T.frame(1/60);
      if(A&&A.bn&&!A.__c){ A.__c=1; bn++; } if(D.motion.stun>stun0+0.01&&D.motion.stun>T.CLOCK.now){ if(D.motion.stun!==stun0){ parries++; stun0=D.motion.stun; } }
      if(M.blkBreak>T.CLOCK.now&&!window.__br){ breaks++; window.__br=1; } if(M.blkBreak<T.CLOCK.now) window.__br=0;
      minSt=Math.min(minSt,T.core.st); }
    const pl=T.robot.plates.filter(p=>p.parent&&p.userData.kind==='plate').length, nk=Object.values(T.robot.nodes).reduce((s,n)=>s+(n.userData.nicks||0),0);
    return `${mode}: AI 베기 ${atks} · 막힘(튕김) ${bn} · 패리 ${parries} · 가드 깨짐 ${breaks} · 최저 스테미나 ${minSt.toFixed(0)} · 내 장갑 ${pl0}→${pl} · 내 칼자국 ${nk} · 코어 ${T.core.state} · 상태 ${G.state}`; },mode);
  console.log(r); }
console.log('errors',errs.length); await browser.close();

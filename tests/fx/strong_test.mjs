// 강공격 시험: 연습 로봇 앞에서 0.3·0.8·1.6초 모았다가 벰 — 스테미나·게이지·벤 것 / AI가 막을 때 (덜 모음·다 모음)
import { chromium } from 'playwright'; import fs from 'fs'; import path from 'path';
const FILE=process.env.FILE||'robot.html';
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'] });
const page = await browser.newPage({ viewport: {width:320,height:240} });
const errs=[]; page.on('pageerror', e => { errs.push(e.message); console.log('[pageerror]', e.message, (e.stack||'').split('\n').slice(0,4).join(' | ')); });
await page.route('https://cdn.jsdelivr.net/npm/three@0.170.0/**', async r => { const u=new URL(r.request().url()); await r.fulfill({status:200,contentType:'application/javascript',body:fs.readFileSync(path.join('/home/claude/robot/node_modules/three',u.pathname.replace('/npm/three@0.170.0/','')))}); });
await page.goto('file://'+path.resolve(FILE)+'?test'); await page.waitForFunction(() => window.__T && window.__T.ready);
for(const hold of [0.3,0.8,1.6]){
  const r=await page.evaluate((hold)=>{ const T=window.__T, V=T.V; T.setRender(false); T.ctl.hold=true; T.ctl.live=true; T.startPractice(); T.resetAll(); for(let i=0;i<175;i++) T.frame(1/60); const M=T.motion;
    const D=T.dummy; T.ctl.my=1; for(let i=0;i<200&&Math.hypot(M.p.x-D.motion.p.x,M.p.z-D.motion.p.z)>1.05;i++){ T.ctl.yaw=Math.atan2(D.motion.p.x-M.p.x,D.motion.p.z-M.p.z); T.frame(1/60); } T.ctl.my=0; for(let i=0;i<20;i++) T.frame(1/60);
    const pl0=D.plates.filter(p=>p.parent&&p.userData.kind==='plate').length, st0=T.core.st; let gmax=0, onMax=0;
    T.ctl.chg=true; const n=Math.round(hold*60); for(let i=0;i<n;i++){ T.frame(1/60); gmax=Math.max(gmax,T.robot.rx.U.uChg.value); onMax=Math.max(onMax,T.robot.rx.U.uChgOn.value); }
    const c=M.chgC; T.ctl.chg=false; T.ctl.chgRel=true; let A0=null; for(let i=0;i<50;i++){ T.frame(1/60); if(M.atk) A0=M.atk; }
    const pl=D.plates.filter(p=>p.parent&&p.userData.kind==='plate').length, cut=A0&&A0.cut?[...A0.cut].map(n=>n.name):[];
    return `${hold}초 모음: 모은 정도 ${c.toFixed(2)} · 게이지 ${gmax.toFixed(2)} (켜짐 ${onMax.toFixed(2)}) · 스테미나 ${st0.toFixed(0)}→${T.core.st.toFixed(0)} · 강공격 ${A0&&A0.strong?'O':'X'} · 떨어진 장갑 ${pl0-pl} · 잘림 [${cut}] · 멈춤 ${A0&&A0.bn?'O':'X'} · 연습로봇 ${D.motion.mode}`; },hold);
  console.log(r); }
for(const hold of [0.5,1.6]){
  const r=await page.evaluate((hold)=>{ const T=window.__T, G=T.GAME; T.startMatch('hard'); for(let i=0;i<60*3.2;i++) T.frame(1/60); const M=T.motion;
    const D=T.dummy; D.ai.update=function(){ const c=this.c, fp=T.robot.motion.p; c.mx=0; c.my=0; c.atkQ=null; c.crouch=false; c.blk=true; c.yaw=Math.atan2(fp.x-this.Rb.motion.p.x,fp.z-this.Rb.motion.p.z); };
    D.motion.p.set(M.p.x,0,M.p.z+0.95); for(let i=0;i<40;i++){ T.ctl.yaw=Math.atan2(D.motion.p.x-M.p.x,D.motion.p.z-M.p.z); T.frame(1/60); }
    const st0=D.core.st; T.ctl.chg=true; for(let i=0;i<Math.round(hold*60);i++) T.frame(1/60); const c=M.chgC; T.ctl.chg=false; T.ctl.chgRel=true;
    let A0=null, stun=0; for(let i=0;i<50;i++){ T.frame(1/60); if(M.atk) A0=M.atk; stun=Math.max(stun,D.motion.stun-T.CLOCK.now); }
    const cut=A0&&A0.cut?[...A0.cut].map(n=>n.name):[];
    return `AI가 막음 · ${hold}초 모음(${c.toFixed(2)}): AI 막기 ${D.motion.blkW.toFixed(1)} · AI 스테미나 ${st0.toFixed(0)}→${D.core.st.toFixed(0)} · AI 휘청 ${stun.toFixed(2)}초 · 가드 깸 ${A0&&A0.gb?'뚫음':'막힘'} · 잘림 [${cut}]`; },hold);
  console.log(r); }
console.log('errors',errs.length); await browser.close();

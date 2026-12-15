// 81 칼 스킬 '칼날 강철 보강': AI가 가득 모은 강공격을 내가 그냥 막으면(패링 아님) → 스킬 없으면 칼을 놓치고, 있으면 휘청만 하고 칼은 그대로 · 스테미나가 바닥나 가드가 깨질 때도
import { chromium } from 'playwright'; import fs from 'fs'; import path from 'path';
const FILE=process.env.FILE||'/home/claude/robot/robot.html';
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'] });
const errs=[];
for(const sk of [0,1]){
  const page=await browser.newPage({ viewport:{width:320,height:240} }); page.on('pageerror', e => { errs.push(e.message); console.log('[pageerror]', e.message); });
  await page.route('https://cdn.jsdelivr.net/npm/three@0.170.0/**', async r => { const u=new URL(r.request().url()); await r.fulfill({status:200,contentType:'application/javascript',body:fs.readFileSync(path.join('/home/claude/robot/node_modules/three',u.pathname.split('/three@0.170.0/')[1]))}); });
  await page.goto('file://'+FILE+'?test'); await page.waitForFunction(() => window.__T && window.__T.ready);
  await page.evaluate(sk=>{ const T=window.__T; T.setRender(false); T.ctl.hold=true; T.startMatch('hard'); T.SKILL.sword=sk;   /* 83: 새 경기면 스킬이 처음부터라 시작한 뒤에 켬 */ for(let i=0;i<60*3.2;i++) T.frame(1/60);
    const M=T.motion, D=T.dummy; let t0=T.CLOCK.now;
    D.ai.update=function(){ const c=this.c, fp=T.robot.motion.p, me=this.Rb.motion.p; c.mx=0; c.my=0; c.atkQ=null; c.crouch=false; c.blk=false; c.live=true; c.yaw=Math.atan2(fp.x-me.x,fp.z-me.z);
      const e=T.CLOCK.now-t0; c.chg=e>0.3&&e<1.9; if(e>=1.9&&!this._rel){ c.chgRel=true; this._rel=true; } };
    D.motion.p.set(M.p.x,0,M.p.z+0.95); window.__t0=()=>{ t0=T.CLOCK.now; }; },sk);
  const r=await page.evaluate(()=>{ const T=window.__T, M=T.motion, D=T.dummy; window.__t0(); let broke=false, toastTxt='';
    for(let i=0;i<60*3.2;i++){ T.ctl.blk=true; T.ctl.yaw=Math.atan2(D.motion.p.x-M.p.x,D.motion.p.z-M.p.z); T.frame(1/60); if(M.blkBreak>T.CLOCK.now) broke=true; const tt=document.getElementById('toast'); if(tt&&tt.textContent) toastTxt=tt.textContent; }
    return {dropped:!!T.robot.katana.dropped, broke, toast:toastTxt}; });
  await page.evaluate(()=>{ window.__T.ctl.blk=false; });
  // 스테미나 바닥 → 가드 깨짐
  const r2=await page.evaluate(()=>{ const T=window.__T, M=T.motion, R=T.robot; if(R.katana.dropped) return {skip:true}; R.core.st=0.3; M.blkBreak=0; const D=T.dummy; let t0=T.CLOCK.now;
    D.ai.update=function(){ const c=this.c, fp=T.robot.motion.p, me=this.Rb.motion.p; c.mx=0; c.my=0; c.chg=false; c.crouch=false; c.blk=false; c.live=true; c.yaw=Math.atan2(fp.x-me.x,fp.z-me.z); c.atkQ=(T.CLOCK.now-t0)%0.9<0.05?{x:0,y:0}:null; };
    return {ok:true}; });
  if(!r2.skip){ const r3=await page.evaluate(()=>{ const T=window.__T, M=T.motion, D=T.dummy, R=T.robot; let broke=false; for(let i=0;i<60*2.5;i++){ R.core.st=Math.min(R.core.st,0.3); T.ctl.blk=true; T.ctl.yaw=Math.atan2(D.motion.p.x-M.p.x,D.motion.p.z-M.p.z); T.frame(1/60); if(M.blkBreak>T.CLOCK.now) broke=true; } return {broke, dropped:!!R.katana.dropped}; });
    console.log(`스킬 ${sk}: 강공격 그냥 막음 → 가드 깨짐 ${r.broke} · 칼 놓침 ${r.dropped} · 알림 "${r.toast}" | 스테미나 바닥 막기 → 가드 깨짐 ${r3.broke} · 칼 놓침 ${r3.dropped}`); }
  else console.log(`스킬 ${sk}: 강공격 그냥 막음 → 가드 깨짐 ${r.broke} · 칼 놓침 ${r.dropped} · 알림 "${r.toast}" | (칼을 놓쳐서 스테미나 시험은 건너뜀)`);
  await page.close();
}
console.log('errors',errs.length); await browser.close();

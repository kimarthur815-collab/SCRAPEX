// 강공격 패리 시험: AI가 강공격을 놓는 순간부터 DLY초 뒤에 막기를 누름 → 패리(완전히 막음·칼만 튕김)인지, 그냥 막기(가드 깨짐·휘청)인지
import { chromium } from 'playwright'; import fs from 'fs'; import path from 'path';
const FILE=process.env.FILE||'/home/claude/robot/robot.html', HOLD=+(process.env.HOLD||1.6), NORMAL=process.env.NORMAL==='1';   // NORMAL=1: 약한 공격(기본베기)으로
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'] });
const page = await browser.newPage({ viewport: {width:320,height:240} }); const errs=[]; page.on('pageerror', e => { errs.push(e.message); console.log('[pageerror]', e.message); });
await page.route('https://cdn.jsdelivr.net/npm/three@0.170.0/**', async r => { const u=new URL(r.request().url()); await r.fulfill({status:200,contentType:'application/javascript',body:fs.readFileSync(path.join('/home/claude/robot/node_modules/three',u.pathname.split('/three@0.170.0/')[1]))}); });
await page.goto('file://'+FILE+'?test'); await page.waitForFunction(() => window.__T && window.__T.ready);
for(const dly of (process.env.DLYS||'-0.4,-0.3,-0.2,-0.15,-0.1,-0.05,0').split(',').map(Number)){
  const r=await page.evaluate(({dly,HOLD,NORMAL})=>{ const T=window.__T; T.setRender(false); T.ctl.hold=true; T.ctl.live=true; T.startMatch('hard'); for(let i=0;i<60*3.2;i++) T.frame(1/60); const M=T.motion, D=T.dummy;
    let blkAt=9e9; D.ai.update=function(){ const c=this.c, fp=T.robot.motion.p; c.mx=0; c.my=0; c.atkQ=null; c.crouch=false; c.chg=false; c.blk=T.CLOCK.now>=blkAt; c.yaw=Math.atan2(fp.x-this.Rb.motion.p.x,fp.z-this.Rb.motion.p.z); c.live=true; };
    D.motion.p.set(M.p.x,0,M.p.z+0.95); for(let i=0;i<40;i++){ T.ctl.yaw=Math.atan2(D.motion.p.x-M.p.x,D.motion.p.z-M.p.z); T.frame(1/60); }
    const st0=D.core.st, n=NORMAL?30:Math.round(HOLD*60); blkAt=T.CLOCK.now+n/60+dly; T.ctl.chg=!NORMAL; for(let i=0;i<n;i++) T.frame(1/60); const c=M.chgC; T.ctl.chg=false; if(NORMAL) T.ctl.atkQ={x:0,y:0,basic:true}; else T.ctl.chgRel=true; const t0=T.CLOCK.now;
    let A0=null, stun=0, myStun=0, hitT=null, brk=0; const toasts=[];
    for(let i=0;i<50;i++){ T.frame(1/60); if(M.atk) A0=M.atk; if(A0&&(A0.bn||(A0.cut&&A0.cut.size))&&hitT===null) hitT=T.CLOCK.now-t0; stun=Math.max(stun,D.motion.stun-T.CLOCK.now); myStun=Math.max(myStun,M.stun-T.CLOCK.now); brk=Math.max(brk,D.motion.blkBreak-T.CLOCK.now); }
    const cut=A0&&A0.cut?[...A0.cut].map(n=>n.name):[];
    return `막기 누름 ${dly>=0?'놓고 '+dly+'초 뒤':'놓기 '+(-dly)+'초 전'} · 모은 정도 ${c.toFixed(2)} · 칼 닿음 ${hitT===null?'-':hitT.toFixed(2)+'초'} · AI 스테미나 ${st0.toFixed(0)}→${D.core.st.toFixed(0)} · AI 휘청 ${stun.toFixed(2)} · AI 가드깨짐 ${brk.toFixed(2)} · 나 휘청 ${myStun.toFixed(2)} · 잘림 [${cut}] · AI 칼 놓침 ${!!(D.katana&&D.katana.dropped)} · 재기불능 "${D.motion.canPickUp()?"":"칼을 놓쳤어요"}"`; },{dly,HOLD,NORMAL});
  console.log(r); }
console.log('errors',errs.length); await browser.close();

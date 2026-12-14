// AI가 내 강공격(다 모음)을 어떻게 받나: 난이도마다 N번 — 패리 / 그냥 막기(가드 깨짐) / 맞음 / 피함·헛침 (AI는 움직이거나 베지 않게 막아 둠, 막기·앉아 피하기는 AI 그대로)
import { chromium } from 'playwright'; import fs from 'fs'; import path from 'path';
const FILE=process.env.FILE||'/home/claude/robot/robot.html', N=+(process.env.N||12), HOLD=+(process.env.HOLD||1.6);
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'] });
const page = await browser.newPage({ viewport: {width:320,height:240} }); const errs=[]; page.on('pageerror', e => { errs.push(e.message); console.log('[pageerror]', e.message); });
await page.addInitScript(()=>{ let s=99; Math.random=()=>{ s=(s*1103515245+12345)&0x7fffffff; return s/0x80000000; }; });
await page.route('https://cdn.jsdelivr.net/npm/three@0.170.0/**', async r => { const u=new URL(r.request().url()); await r.fulfill({status:200,contentType:'application/javascript',body:fs.readFileSync(path.join('/home/claude/robot/node_modules/three',u.pathname.split('/three@0.170.0/')[1]))}); });
await page.goto('file://'+FILE+'?test'); await page.waitForFunction(() => window.__T && window.__T.ready);
for(const diff of (process.env.DIFFS||'easy,normal,hard').split(',')){
  const r=await page.evaluate(({diff,N,HOLD,DBG})=>{ const T=window.__T, cnt={}; const add=k=>cnt[k]=(cnt[k]||0)+1;
    for(let k=0;k<N;k++){ T.setRender(false); T.ctl.hold=true; T.ctl.live=true; T.startMatch(diff); for(let i=0;i<60*3.2;i++) T.frame(1/60); const M=T.motion, D=T.dummy;
      const up=D.ai.update.bind(D.ai); D.ai.update=function(dt){ up(dt); const c=this.c; c.atkQ=null; c.chg=false; c.mx=0; c.my=0; this.chgEnd=0; this.lowQ=null; this.lowT=0; };
      D.motion.p.set(M.p.x,0,M.p.z+0.95); for(let i=0;i<40;i++){ T.ctl.yaw=Math.atan2(D.motion.p.x-M.p.x,D.motion.p.z-M.p.z); T.frame(1/60); }
      const st0=D.core.st; D.ai.bAt=null; D.ai.dAt=null; D.ai.ev=0; T.ctl.chg=true; for(let i=0;i<Math.round(HOLD*60);i++) T.frame(1/60); T.ctl.chg=false; T.ctl.chgRel=true;
      let A0=null, brk=0, duck=0; for(let i=0;i<70;i++){ T.frame(1/60); if(M.atk) A0=M.atk; brk=Math.max(brk,D.motion.blkBreak-T.CLOCK.now); duck=Math.max(duck,D.motion.crW); }
      const cut=A0&&A0.cut&&A0.cut.size, how=D.ai.bAt!=null&&A0?'막기 '+(D.ai.bAt-A0.t0).toFixed(2)+'초':D.ai.dAt!=null?'앉기':'안 막음';
      add(how.split(' ')[0]+'→'+(cut?'맞음':brk>0?'그냥 막기(가드 깨짐)':A0&&A0.bn&&D.core.st>=st0-1?'패리':duck>0.5?'앉아 피함':'헛침·장갑')); if(how.startsWith('막기')) add('누른때 '+how.split(' ')[1]); if(DBG) add(`#${k} seen=${D.ai.seen===A0} ev=${(D.ai.ev||0).toFixed(2)} d=${Math.hypot(D.motion.p.x-M.p.x,D.motion.p.z-M.p.z).toFixed(2)} armed=${D.motion.draw.ph} st=${D.core.st.toFixed(0)}`); }
    return diff+' '+JSON.stringify(cnt); },{diff,N,HOLD,DBG:!!process.env.DBG});
  console.log(r); }
console.log('errors',errs.length); await browser.close();

// 공중 강공격 시험: A 땅에서 모으다 점프해 공중에서 놓기 · B 공중에서 모으기 시작해 놓기 · C 모으며 점프했다가 내려와서 땅에서 놓기 (겹침도 잼)
import { chromium } from 'playwright'; import fs from 'fs'; import path from 'path';
const FILE=process.env.FILE||'/home/claude/robot/robot.html';
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'] });
const page=await browser.newPage({ viewport:{width:320,height:240} }); const errs=[]; page.on('pageerror', e => { errs.push(e.message); console.log('[pageerror]', e.message); });
await page.route('https://cdn.jsdelivr.net/npm/three@0.170.0/**', async r => { const u=new URL(r.request().url()); await r.fulfill({status:200,contentType:'application/javascript',body:fs.readFileSync(path.join('/home/claude/robot/node_modules/three',u.pathname.split('/three@0.170.0/')[1]))}); });
await page.goto('file://'+FILE+'?test'); await page.waitForFunction(() => window.__T && window.__T.ready);
await page.addScriptTag({path:'fx/clip.js'});
for(const cs of (process.env.CASES||'A,B,C').split(',')){
  const r=await page.evaluate(([cs,DIST])=>{ const T=window.__T, C=T.ctl; T.setRender(false); C.hold=true; T.startPractice(); T.resetAll(); for(let i=0;i<175;i++) T.frame(1/60); const M=T.motion, D=T.dummy;
    C.my=1; for(let i=0;i<200&&Math.hypot(M.p.x-D.motion.p.x,M.p.z-D.motion.p.z)>DIST;i++){ C.yaw=Math.atan2(D.motion.p.x-M.p.x,D.motion.p.z-M.p.z); T.frame(1/60); } C.my=0; for(let i=0;i<30;i++) T.frame(1/60);
    const cl=[window.CLIP.build(T.robot,'나')]; let worst={}; const meas=()=>{ const held=R=>Object.entries(R.motion.grip||{}).filter(([k,v])=>v).map(([k])=>'hand'+k); const q=window.CLIP.check(cl,{held}); for(const [k,v] of Object.entries(q.self||{})) if(!worst[k]||v.d>worst[k]) worst[k]=v.d; };
    const nm=mv=>mv?Object.keys(T.KMOVE).find(k=>T.KMOVE[k]===mv)||'S(이번 것)':'-'; const st0=T.robot.core.st; let A0=null, info='', air0=null;
    const step=(n,f)=>{ for(let i=0;i<n;i++){ if(f) f(i); T.frame(1/60); if(M.atk&&!A0){ A0=M.atk; info=`기술 ${nm(A0.mv)} · 공중 ${!!A0.air} · 강공격 ${!!A0.strong} · 모은 정도 ${A0.pow!=null?A0.pow.toFixed(2):'-'} · 놓을 때 공중 ${M.airborne()}`; } if(i%2===0) meas(); } };
    if(cs==='A'){ C.chg=true; step(60); C.jumpQ=true; step(14); C.chg=false; C.chgRel=true; step(60); }
    if(cs==='B'){ C.jumpQ=true; step(4); C.chg=true; step(26); C.chg=false; C.chgRel=true; step(60); }
    if(cs==='C'){ C.chg=true; step(30); C.jumpQ=true; step(50); const still=!!M.chg, gr=!M.jump; step(20); C.chg=false; C.chgRel=true; step(60); info+=` · 내려온 뒤에도 모으는 중 ${still} (땅 ${gr})`; }
    const cut=A0&&A0.cut?[...A0.cut].map(n=>n.name):[], pl=D?[...D.hittables()].filter(o=>o.userData.kind==='plate').length:0;
    const top=Object.entries(worst).sort((a,b)=>b[1]-a[1]).slice(0,3).map(([k,d])=>k.replace(/나:/g,'')+' '+(d*100).toFixed(1)).join(' · ');
    return `${cs}(거리 ${DIST}): ${info} · 잘림 [${cut}] · 스테미나 ${st0.toFixed(0)}→${T.robot.core.st.toFixed(0)} · 겹침 ${top||'-'}`; },[cs,+(process.env.DIST||1.25)]);
  console.log(r); }
console.log('errors',errs.length); await browser.close();

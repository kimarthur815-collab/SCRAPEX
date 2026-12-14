// 로봇끼리 닿기: 걸어가서 붙기 · 밀기 · 둘 다 밀기 · 옆에서 붙기 → 중심 거리, 실제 겹침(검사기), 밀린 거리
import { chromium } from 'playwright'; import fs from 'fs'; import path from 'path';
const FILE=process.env.FILE||'robot.html';
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'] });
const page=await browser.newPage({ viewport:{width:640,height:360} }); const errs=[]; page.on('pageerror', e => { errs.push(e.message); console.log('[pageerror]', e.message); });
await page.route('https://cdn.jsdelivr.net/npm/three@0.170.0/**', async r => { const u=new URL(r.request().url()); await r.fulfill({status:200,contentType:'application/javascript',body:fs.readFileSync(path.join('/home/claude/robot/node_modules/three',u.pathname.replace('/npm/three@0.170.0/','')))}); });
await page.goto('file://'+path.resolve(FILE)+'?test'); await page.waitForFunction(() => window.__T && window.__T.ready);
await page.addScriptTag({path:'fx/clip.js'});
const r=await page.evaluate(()=>{ const T=window.__T, C=T.ctl; T.setRender(false); const out=[];
  const t0=performance.now(); T.bfBuild(T.robot); const bms=performance.now()-t0;
  let npts=0, vox=0; for(const k in T.BF.parts){ npts+=T.BF.parts[k].pts.length/3; vox+=T.BF.parts[k].D.length; }
  out.push(`몸 칸 만들기 ${bms.toFixed(0)}ms · 점 ${npts}개 · 칸 ${vox}`);
  C.hold=true; T.startMatch('normal'); Object.assign(C,{mx:0,my:0,run:false,jumpQ:false,atkQ:null,blk:false,crouch:false,chg:false,chgRel:false,yaw:0,live:true});
  for(let i=0;i<60*3.2;i++) T.frame(1/60);
  let D=T.dummy; let aiMy=0, aiMx=0; D.ai.update=function(){ const c=this.c, fp=T.robot.motion.p; c.mx=aiMx; c.my=aiMy; c.atkQ=null; c.blk=false; c.crouch=false; c.chg=false; c.yaw=Math.atan2(fp.x-this.Rb.motion.p.x,fp.z-this.Rb.motion.p.z); };
  const cs=[CLIP.build(T.robot,'나'),CLIP.build(D,'AI')];
  const held=R=>Object.entries(R.motion.grip||{}).filter(([k,v])=>v).map(([k])=>'hand'+k);
  const dist=()=>Math.hypot(T.motion.p.x-D.motion.p.x,T.motion.p.z-D.motion.p.z);
  let ctms=0, cn=0;
  const run=(label,sec,fn)=>{ let maxPen=0, worst='', minD=9; const a0=D.motion.p.clone(), m0=T.motion.p.clone(); let gapAtStop=null;
    for(let i=0;i<sec*60;i++){ if(fn) fn(i/60); C.yaw=Math.atan2(D.motion.p.x-T.motion.p.x,D.motion.p.z-T.motion.p.z); const q0=performance.now(); T.frame(1/60); ctms+=0; cn++;
      if(i%3===0){ const r=CLIP.check(cs,{held,min:0.003}); for(const [k,o] of Object.entries(r.robot)) if(o.d>maxPen){ maxPen=o.d; worst=k; } }
      minD=Math.min(minD,dist()); }
    const t1=performance.now(); for(let i=0;i<50;i++) T.bodyContact(T.robot,D); const cms=(performance.now()-t1)/50;
    const bc=T.bodyContact(T.robot,D);
    out.push(`${label}: 중심거리 ${dist().toFixed(3)}m (최소 ${minD.toFixed(3)}) · 몸 틈 ${(bc.gap*100).toFixed(1)}cm · 겹침 계산 ${cms.toFixed(2)}ms · 실제 최대 겹침 ${(maxPen*100).toFixed(1)}cm ${worst} · 나 이동 ${m0.distanceTo(T.motion.p).toFixed(2)}m · AI 이동 ${a0.distanceTo(D.motion.p).toFixed(2)}m`); };
  run('앞으로 걸어가 붙기',2.5,()=>{ C.my=1; });
  run('계속 밀기 2초',2,()=>{ C.my=1; });
  run('둘 다 밀기',1.5,()=>{ C.my=1; aiMy=1; });
  run('AI만 밀기',1.5,()=>{ C.my=0; aiMy=1; });
  aiMy=0; run('멈춤',0.8,()=>{ C.my=0; });
  run('달려서 부딪힘',1.2,()=>{ C.my=-1; });
  run('달려서 부딪힘 (앞으로)',2,()=>{ C.my=1; C.run=true; }); C.run=false;
  run('옆걸음으로 비켜 가기',2,()=>{ C.my=0.3; C.mx=1; });
  C.mx=0; run('앉아서 다가가기',2,()=>{ C.crouch=true; C.my=1; }); C.crouch=false;
  return out; });
console.log(r.join('\n')); console.log('errors',errs.length); await browser.close();

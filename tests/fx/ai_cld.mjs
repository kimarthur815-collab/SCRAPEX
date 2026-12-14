// 다리 있는 AI 대 다리 없는 나 (MELEG=ok 면 나도 서 있음): AI가 쓰는 기술 · 앉아서 ↓(CLD) 자세 · 맞힌 결과
import { chromium } from 'playwright'; import fs from 'fs'; import path from 'path';
const FILE=process.env.FILE||'/home/claude/robot/robot.html', DIFF=process.argv[2]||'hard', SEC=+(process.argv[3]||20), MELEG=process.env.MELEG||'none', SEED=+(process.env.SEED||7);
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'] });
const page=await browser.newPage({ viewport:{width:320,height:240} }); const errs=[]; page.on('pageerror', e => { errs.push(e.message); console.log('[pageerror]', e.message); });
await page.addInitScript((SEED)=>{ let s=SEED; Math.random=()=>{ s=(s*1103515245+12345)&0x7fffffff; return s/0x80000000; }; },SEED);
await page.route('https://cdn.jsdelivr.net/npm/three@0.170.0/**', async r => { const u=new URL(r.request().url()); await r.fulfill({status:200,contentType:'application/javascript',body:fs.readFileSync(path.join('/home/claude/robot/node_modules/three',u.pathname.split('/three@0.170.0/')[1]))}); });
await page.goto('file://'+FILE+'?test'); await page.waitForFunction(() => window.__T && window.__T.ready);
const r=await page.evaluate(({DIFF,SEC,MELEG})=>{ const T=window.__T, C=T.ctl; T.setRender(false); C.hold=true; T.startMatch(DIFF); Object.assign(C,{mx:0,my:0,atkQ:null,blk:false,crouch:false,yaw:0,live:true}); for(let i=0;i<60*3.4;i++) T.frame(1/60);
  const D=T.dummy, DM=D.motion, me=T.robot, M=T.motion;
  if(MELEG==='none') for(const S of ['L','R']) for(const ly of [-0.25,-0.2,-0.3]){ if(M.legState(me.legs[S])!=='ok') break; T.slashNode('thigh'+S,ly,[0,0,-1]); for(let i=0;i<3;i++) T.frame(1/60); }
  for(let i=0;i<60;i++) T.frame(1/60);
  const name=mv=>mv?Object.keys(T.KMOVE).find(k=>T.KMOVE[k]===mv)||'gen':'gen', snap=()=>{ let pl=0,nk=0,parts=0; for(const o of me.hittables()){ parts++; if(o.userData.kind==='plate') pl++; } me.root.traverse(o=>{ if(o.userData&&o.userData.nicks) nk+=o.userData.nicks; }); return {pl,nk,parts}; };
  const log=[], cnt={}; let cur=null, s0=null;
  for(let i=0;i<SEC*60;i++){ C.mx=0; C.my=0; C.yaw=Math.atan2(DM.p.x-M.p.x,DM.p.z-M.p.z); me.core.st=100; T.GAME.lastHit=T.CLOCK.now; T.frame(1/60); const A=DM.atk;
    if(A!==(cur&&cur.A)){
      if(cur){ const s1=snap(), res=`${s1.pl<s0.pl?'장갑 '+(s0.pl-s1.pl)+'개 ':''}${s1.nk>s0.nk?'칼자국 ':''}${s1.parts<s0.parts-(s0.pl-s1.pl)?'잘림 ':''}`.trim()||'헛침';
        cnt[cur.k]=(cnt[cur.k]||0)+1; log.push(`${cur.t.toFixed(1)}s ${cur.k} 거리${cur.d.toFixed(2)}${cur.k==='CLD'?` 앉음(베는 중 최소 ${cur.cw.toFixed(2)}) 칼 최저 ${cur.lo.toFixed(2)}m`:''}: ${res}${cur.bn?' (막힘)':''}`); }
      cur=A?{A,k:name(A.mv),t:T.CLOCK.now,d:Math.hypot(DM.p.x-M.p.x,DM.p.z-M.p.z),cw:9,lo:9}:null; s0=snap(); }
    if(cur&&A){ if(A.bn) cur.bn=true; if(DM.atkOn){ cur.cw=Math.min(cur.cw,DM.crW); if(DM.hitSegs) for(const g of DM.hitSegs) cur.lo=Math.min(cur.lo,g.a.y,g.b.y); } }
    if(T.GAME.state!=='fight'){ log.push('경기 상태 '+T.GAME.state+' '+T.CLOCK.now.toFixed(1)+'s'); break; } }
  return {log, cnt, me:M.mode, ai:DM.mode}; },{DIFF,SEC,MELEG});
console.log('나', r.me, 'AI', r.ai, JSON.stringify(r.cnt)); console.log(r.log.join('\n')); console.log('errors',errs.length); await browser.close();

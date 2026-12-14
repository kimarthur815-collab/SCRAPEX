// 다리 없는 AI 대 다리 없는 나: AI 기술마다 실제로 맞힌 결과 (장갑 떨어짐 / 칼자국 / 잘림 / 헛침)
import { chromium } from 'playwright'; import fs from 'fs'; import path from 'path';
const FILE=process.env.FILE||'/home/claude/robot/robot.html', DIFF=process.argv[2]||'hard', SEC=+(process.argv[3]||12), MELEG=process.env.MELEG||'none';
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'] });
const page=await browser.newPage({ viewport:{width:320,height:240} }); const errs=[]; page.on('pageerror', e => { errs.push(e.message); console.log('[pageerror]', e.message); });
await page.addInitScript(()=>{ let s=7; Math.random=()=>{ s=(s*1103515245+12345)&0x7fffffff; return s/0x80000000; }; });
await page.route('https://cdn.jsdelivr.net/npm/three@0.170.0/**', async r => { const u=new URL(r.request().url()); await r.fulfill({status:200,contentType:'application/javascript',body:fs.readFileSync(path.join('/home/claude/robot/node_modules/three',u.pathname.replace('/npm/three@0.170.0/','')))}); });
await page.goto('file://'+FILE+'?test'); await page.waitForFunction(() => window.__T && window.__T.ready);
const r=await page.evaluate(({DIFF,SEC,MELEG})=>{ const T=window.__T, C=T.ctl; T.setRender(false); C.hold=true; T.startMatch(DIFF); Object.assign(C,{mx:0,my:0,atkQ:null,blk:false,crouch:false,yaw:0,live:true}); for(let i=0;i<60*3.4;i++) T.frame(1/60);
  const D=T.dummy, DM=D.motion, me=T.robot, M=T.motion;
  for(const S of ['L','R']) for(const ly of [-0.25,-0.2,-0.3]){ if(DM.legState(D.legs[S])!=='ok') break; T.cutDummy('thigh'+S,ly,[-Math.sin(DM.yaw),0,-Math.cos(DM.yaw)]); for(let i=0;i<3;i++) T.frame(1/60); }
  if(MELEG==='none') for(const S of ['L','R']) for(const ly of [-0.25,-0.2,-0.3]){ if(M.legState(me.legs[S])!=='ok') break; T.slashNode('thigh'+S,ly,[0,0,-1]); for(let i=0;i<3;i++) T.frame(1/60); }
  for(let i=0;i<60;i++) T.frame(1/60);
  const name=mv=>Object.keys(T.KMOVE).find(k=>T.KMOVE[k]===mv)||'gen', snap=()=>{ let pl=0,nk=0,parts=0; for(const o of me.hittables()){ parts++; if(o.userData.kind==='plate') pl++; } me.root.traverse(o=>{ if(o.userData&&o.userData.nicks) nk+=o.userData.nicks; }); return {pl,nk,parts}; };
  const log=[]; let cur=null, s0=null;
  for(let i=0;i<SEC*60;i++){ C.mx=0; C.my=0; C.yaw=Math.atan2(DM.p.x-M.p.x,DM.p.z-M.p.z); me.core.st=100; T.frame(1/60); const A=DM.atk;
    if(A!==(cur&&cur.A)){ if(cur){ const s1=snap(); log.push(`${cur.k}: ${s1.pl<s0.pl?'장갑 '+(s0.pl-s1.pl)+'개 떨어짐 ':''}${s1.nk>s0.nk?'칼자국 ':''}${s1.parts<s0.parts-(s0.pl-s1.pl)?'잘림 ':''}${cur.bn?'(막힘)':''}`.trim()); } cur=A?{A,k:name(A.mv)}:null; s0=snap(); }
    if(cur&&A&&A.bn) cur.bn=true; if(T.GAME.state!=='fight') { log.push('경기 상태 '+T.GAME.state); break; } }
  return {log, me:M.mode, ai:DM.mode}; },{DIFF,SEC,MELEG});
console.log('나', r.me, 'AI', r.ai); console.log(r.log.join('\n')); console.log('errors',errs.length); await browser.close();

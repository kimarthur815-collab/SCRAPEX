// 다리 없는 AI가 고르는 공격 방향: 내가 서 있을 때 / 내가 다리 없을 때 (내 로봇은 안 맞게 해 두고 셈)
import { chromium } from 'playwright'; import fs from 'fs'; import path from 'path';
const FILE=process.env.FILE||'/home/claude/robot/robot.html', DIFF=process.argv[2]||'hard', SEC=+(process.argv[3]||15);
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'] });
const page=await browser.newPage({ viewport:{width:320,height:240} }); const errs=[]; page.on('pageerror', e => { errs.push(e.message); console.log('[pageerror]', e.message); });
await page.addInitScript(()=>{ let s=99; Math.random=()=>{ s=(s*1103515245+12345)&0x7fffffff; return s/0x80000000; }; });
await page.route('https://cdn.jsdelivr.net/npm/three@0.170.0/**', async r => { const u=new URL(r.request().url()); await r.fulfill({status:200,contentType:'application/javascript',body:fs.readFileSync(path.join('/home/claude/robot/node_modules/three',u.pathname.replace('/npm/three@0.170.0/','')))}); });
await page.goto('file://'+FILE+'?test'); await page.waitForFunction(() => window.__T && window.__T.ready);
const r=await page.evaluate(({DIFF,SEC})=>{ const T=window.__T, C=T.ctl; T.setRender(false); C.hold=true; T.startMatch(DIFF); Object.assign(C,{mx:0,my:0,atkQ:null,blk:false,crouch:false,yaw:0,live:true}); for(let i=0;i<60*3.4;i++) T.frame(1/60);
  const D=T.dummy, DM=D.motion, me=T.robot, hit0=me.hittables; me.hittables=()=>[];   // 내 로봇은 안 맞음 (세기만)
  for(const S of ['L','R']) for(const ly of [-0.25,-0.2,-0.3]){ if(DM.legState(D.legs[S])!=='ok') break; T.cutDummy('thigh'+S,ly,[-Math.sin(DM.yaw),0,-Math.cos(DM.yaw)]); for(let i=0;i<3;i++) T.frame(1/60); }
  const name=mv=>Object.keys(T.KMOVE).find(k=>T.KMOVE[k]===mv)||'gen', out={};
  const run=(lab)=>{ const h={}; let last=null, n=0; for(let i=0;i<SEC*60;i++){ C.mx=0; C.my=0; C.yaw=Math.atan2(DM.p.x-T.motion.p.x,DM.p.z-T.motion.p.z); T.GAME.lastHit=T.CLOCK.now; T.frame(1/60); const A=DM.atk; if(A&&A!==last){ last=A; const k=A.air?'공중':name(A.mv); h[k]=(h[k]||0)+1; n++; } if(T.GAME.state!=='fight') break; } out[lab]={n,h,mode:DM.mode,me:T.motion.mode,state:T.GAME.state}; };
  run('내가 서 있을 때');
  me.hittables=hit0; for(const S of ['L','R']) for(const ly of [-0.25,-0.2,-0.3]){ if(T.motion.legState(me.legs[S])!=='ok') break; T.slashNode('thigh'+S,ly,[-Math.sin(T.motion.yaw),0,-Math.cos(T.motion.yaw)].map(v=>-v)); for(let i=0;i<3;i++) T.frame(1/60); } me.hittables=()=>[];
  for(let i=0;i<90;i++) T.frame(1/60);
  run('내가 다리 없을 때');
  return out; },{DIFF,SEC});
for(const [k,v] of Object.entries(r)) console.log(k, 'AI', v.mode, '나', v.me, v.state, '벤 횟수', v.n, JSON.stringify(v.h));
console.log('errors',errs.length); await browser.close();

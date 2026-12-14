// 둘 다 다리 없이 붙어 있을 때 기는 손이 바닥 아래로 들어가나: 손 높이 최저값 (나 · AI)
import { chromium } from 'playwright'; import fs from 'fs'; import path from 'path';
const FILE=process.env.FILE||'/home/claude/robot/robot.html', SEC=+(process.argv[2]||15);
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'] });
const page=await browser.newPage({ viewport:{width:320,height:240} }); page.on('pageerror', e => console.log('[pageerror]', e.message));
await page.addInitScript(()=>{ let s=3; Math.random=()=>{ s=(s*1103515245+12345)&0x7fffffff; return s/0x80000000; }; });
await page.route('https://cdn.jsdelivr.net/npm/three@0.170.0/**', async r => { const u=new URL(r.request().url()); await r.fulfill({status:200,contentType:'application/javascript',body:fs.readFileSync(path.join('/home/claude/robot/node_modules/three',u.pathname.replace('/npm/three@0.170.0/','')))}); });
await page.goto('file://'+FILE+'?test'); await page.waitForFunction(() => window.__T && window.__T.ready);
const r=await page.evaluate((SEC)=>{ const T=window.__T, C=T.ctl, V=T.V; T.setRender(false); C.hold=true; T.aiPlayer('hard'); T.startMatch('hard'); for(let i=0;i<60*3.4;i++) T.frame(1/60);
  const A=T.robot, B=T.dummy; A.hittables=()=>[]; const bh=B.hittables; B.hittables=()=>[];   // 서로 안 잘리게 (손 높이만 봄)
  A.hittables=(h=>()=>[])(); 
  const cut=(R,fn)=>{ for(const S of ['L','R']) for(const ly of [-0.25,-0.2,-0.3]){ if(R.motion.legState(R.legs[S])!=='ok') break; fn(S,ly); for(let i=0;i<3;i++) T.frame(1/60); } };
  B.hittables=bh; cut(B,(S,ly)=>T.cutDummy('thigh'+S,ly,[-Math.sin(B.motion.yaw),0,-Math.cos(B.motion.yaw)])); B.hittables=()=>[];
  const ah=Object.getPrototypeOf(A).hittables; A.hittables=function(){ return ah.call(this); }; cut(A,(S,ly)=>T.slashNode('thigh'+S,ly,[0,0,-1])); A.hittables=()=>[];
  const mn={나L:9,나R:9,AIL:9,AIR:9}, low={};
  for(let i=0;i<SEC*60;i++){ T.GAME.lastHit=T.CLOCK.now; T.robot.core.st=100; T.dummy.core.st=100; T.frame(1/60);
    for(const [R,k] of [[A,'나'],[B,'AI']]) for(const S of ['L','R']){ const h=R.nodes['hand'+S]; if(!R.live(h)) continue; const y=h.getWorldPosition(new V()).y; if(y<mn[k+S]) mn[k+S]=y; if(y<0) low[k+S]=(low[k+S]||0)+1; } }
  return {mn:Object.fromEntries(Object.entries(mn).map(([k,v])=>[k,+v.toFixed(3)])), low, modes:[A.motion.mode,B.motion.mode], d:Math.hypot(A.motion.p.x-B.motion.p.x,A.motion.p.z-B.motion.p.z).toFixed(2)}; },SEC);
console.log(JSON.stringify(r)); await browser.close();

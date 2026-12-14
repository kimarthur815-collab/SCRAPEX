// 맞히는 구간 동안 칼날이 가장 낮게 내려가는 높이 (m): 서서 ↓ · 앉아 ↓ · 점프 내려베기 · 다리 없이 ↓ ↙ ↘
import { chromium } from 'playwright'; import fs from 'fs'; import path from 'path';
const FILE=process.env.FILE||'/home/claude/robot/robot.html', MOVES=process.env.MOVES?JSON.parse(fs.readFileSync(process.env.MOVES,'utf8')):null;
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'] });
const page=await browser.newPage({ viewport:{width:320,height:240} }); page.on('pageerror', e => console.log('[pageerror]', e.message));
await page.route('https://cdn.jsdelivr.net/npm/three@0.170.0/**', async r => { const u=new URL(r.request().url()); await r.fulfill({status:200,contentType:'application/javascript',body:fs.readFileSync(path.join('/home/claude/robot/node_modules/three',u.pathname.replace('/npm/three@0.170.0/','')))}); });
await page.goto('file://'+FILE+'?test'); await page.waitForFunction(() => window.__T && window.__T.ready);
const r=await page.evaluate((MOVES)=>{ const T=window.__T, C=T.ctl, out=[]; T.setRender(false); if(MOVES) for(const k in MOVES) T.KMOVE[k]=MOVES[k];
  const fresh=()=>{ C.hold=true; T.setDummy(false); T.startPractice(); Object.assign(C,{mx:0,my:0,run:false,jumpQ:false,atkQ:null,blk:false,crouch:false,chg:false,chgRel:false,yaw:0,live:true}); for(let i=0;i<240;i++) T.frame(1/60); };
  const low=(lab,setup,q,jump)=>{ fresh(); const M=T.motion; if(setup) setup(); T.core.st=100; if(jump) C.jumpQ=true; C.atkQ={x:q[0],y:q[1]}; let lo=9;
    let nm="-"; for(let i=0;i<70;i++){ T.frame(1/60); if(C.atkQ&&M.atk) C.atkQ=null; if(nm==='-'&&M.atk) nm=name(); C.jumpQ=false; if(M.atkOn&&M.hitSegs) for(const g of M.hitSegs){ lo=Math.min(lo,g.a.y,g.b.y); } }
    out.push(`${lab}(${nm}): ${lo.toFixed(2)}`); C.crouch=false; };
  const name=()=>{ const M=T.motion; return M.atk&&M.atk.mv?Object.keys(T.KMOVE).find(k=>T.KMOVE[k]===M.atk.mv):'-'; }; const legless=()=>{ const M=T.motion; for(const S of ['L','R']) for(const ly of [-0.25,-0.2,-0.3]){ if(M.legState(T.robot.legs[S])!=='ok') break; T.slashNode('thigh'+S,ly,[0,0,-1]); T.frame(1/60); } for(let i=0;i<150;i++) T.frame(1/60); };
  low('서서 ↓',null,[0,-1]); low('앉아 ↓',()=>{ C.crouch=true; for(let i=0;i<40;i++) T.frame(1/60); },[0,-1]); low('점프 내려베기',null,[0,0],true);
  low('다리 없이 ↓',legless,[0,-1]); low('다리 없이 ↙',legless,[-1,-1]); low('다리 없이 ↘',legless,[1,-1]); low('다리 없이 ←',legless,[-1,0]);
  return out; },MOVES);
console.log(r.join(' · ')); await browser.close();

// 칼 줍기 시험 (AI·다리 없음): A AI(서 있음) 오른팔이 잘려 칼을 놓침 → 칼로 가서 앉아 왼손으로 주움
//   B AI(다리 없음, 두 팔) 칼을 놓침 → 기어가 손이 칼자루에 닿으면 주움 · C 나(다리 없음) 칼을 놓침 → 칼 쪽으로 기어가 주움
import { chromium } from 'playwright'; import fs from 'fs'; import path from 'path';
const FILE=process.env.FILE||'/home/claude/robot/robot.html';
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'] });
const page=await browser.newPage({ viewport:{width:320,height:240} }); const errs=[]; page.on('pageerror', e => { errs.push(e.message); console.log('[pageerror]', e.message); });
await page.addInitScript(()=>{ let s=4321; Math.random=()=>{ s=(s*1103515245+12345)&0x7fffffff; return s/0x80000000; }; });
await page.route('https://cdn.jsdelivr.net/npm/three@0.170.0/**', async r => { const u=new URL(r.request().url()); await r.fulfill({status:200,contentType:'application/javascript',body:fs.readFileSync(path.join('/home/claude/robot/node_modules/three',u.pathname.split('/three@0.170.0/')[1]))}); });
await page.goto('file://'+FILE+'?test'); await page.waitForFunction(() => window.__T && window.__T.ready);
for(const cs of (process.env.CASES||'A,B,C').split(',')){
  const r=await page.evaluate((cs)=>{ const T=window.__T, C=T.ctl, V=T.V; T.setRender(false); C.hold=true; T.startMatch('normal'); Object.assign(C,{mx:0,my:0,atkQ:null,blk:false,crouch:false,live:true}); for(let i=0;i<60*3.4;i++) T.frame(1/60);
    const M=T.motion, D=T.dummy, DM=D.motion; T.GAME.lastHit=T.CLOCK.now;
    // 나는 멀리 (AI가 칼 줍는 데 방해 안 되게)
    if(cs!=='C'){ M.p.set(DM.p.x+3,0,DM.p.z+3); for(let i=0;i<20;i++) T.frame(1/60); }
    const W=cs==='C'?T.robot:D, WM=W.motion, K=()=>W.katana;
    if(cs==='A'){ T.cutDummy('forearmR',0.05,[0,0,1]); }
    if(cs==='B'||cs==='C'){ const cut=(n,ly)=>cs==='B'?T.cutDummy(n,ly,[0,0,-1]):T.slashNode(n,ly,[0,0,-1]); for(const S of ['L','R']) for(const ly of [-0.25,-0.2,-0.3]){ if(WM.legState(W.legs[S])!=='ok') break; cut('thigh'+S,ly); for(let i=0;i<3;i++) T.frame(1/60); } for(let i=0;i<90;i++) T.frame(1/60); WM.dropSword(); }
    for(let i=0;i<3;i++) T.frame(1/60);
    const out=[`${cs}: 칼 놓침 ${K().dropped} · 모드 ${WM.mode} · 팔 ${WM.armsLive()} · 재기불능 "${WM.canPickUp()?'':'칼을 놓쳤어요'}"`]; let t0=T.CLOCK.now, pickAt=null, gotAt=null, g0=null;
    for(let i=0;i<60*14;i++){ T.GAME.lastHit=T.CLOCK.now;
      if(cs==='C'&&K().dropped){ const g=K().g; g.updateMatrixWorld(true); const G=g.localToWorld(new V(0,0.2,0)); C.yaw=Math.atan2(G.x-M.p.x,G.z-M.p.z); C.my=1; } else if(cs==='C') C.my=0;
      T.frame(1/60); if(i===80){ const g=K().g; g.updateMatrixWorld(true); const G=g.localToWorld(new V(0,0.2,0)); g0=Math.hypot(G.x-WM.p.x,G.z-WM.p.z); }
      if(WM.draw.ph==='pick'&&pickAt===null) pickAt=T.CLOCK.now-t0; if(pickAt!==null&&WM.draw.ph==='hand'&&gotAt===null){ gotAt=T.CLOCK.now-t0; break; } if(T.GAME.state!=='fight'){ out.push('경기 상태 '+T.GAME.state); break; } }
    out.push(`   칼이 멈춘 뒤 거리 ${g0==null?'-':g0.toFixed(2)}m · ${pickAt==null?'못 주움':pickAt.toFixed(1)+'초에 손 뻗기 · '+(gotAt==null?'-':gotAt.toFixed(1)+'초에 쥠')} · 쥔 손 ${WM.mainHand||WM.swordHand} · 칼 단계 ${WM.draw.ph}`);
    if(cs==='A'&&gotAt!=null){ let atk=false; for(let i=0;i<300;i++){ T.GAME.lastHit=T.CLOCK.now; T.frame(1/60); if(DM.atk) atk=true; } out.push(`   주운 뒤 AI 다시 싸움(벰) ${atk}`); }
    return out.join('\n'); },cs);
  console.log(r); }
console.log('errors',errs.length); await browser.close();

// 다리 없이 벤 칼이 연습 로봇(서 있음)의 어디에 닿는지: 거리마다 한 번씩 벤다 (앉아서 / 기어가다가)
//  DIR="x,y" · DISTS="0.8,0.95,1.1" · MOVES=파일.json (KMOVE 바꿔 끼우기)
import { chromium } from 'playwright'; import fs from 'fs'; import path from 'path';
const FILE=process.env.FILE||'/home/claude/robot/robot.html', DIR=(process.env.DIR||'0,1').split(',').map(Number), DISTS=(process.env.DISTS||'0.8,0.95,1.1').split(',').map(Number);
const MOVES=process.env.MOVES?JSON.parse(fs.readFileSync(process.env.MOVES,'utf8')):null, TURN=+(process.env.TURN||0);
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'] });
const page=await browser.newPage({ viewport:{width:320,height:240} }); const errs=[]; page.on('pageerror', e => { errs.push(e.message); console.log('[pageerror]', e.message); });
await page.addInitScript(()=>{ let s=31; Math.random=()=>{ s=(s*1103515245+12345)&0x7fffffff; return s/0x80000000; }; });
await page.route('https://cdn.jsdelivr.net/npm/three@0.170.0/**', async r => { const u=new URL(r.request().url()); await r.fulfill({status:200,contentType:'application/javascript',body:fs.readFileSync(path.join('/home/claude/robot/node_modules/three',u.pathname.replace('/npm/three@0.170.0/','')))}); });
await page.goto('file://'+FILE+'?test'); await page.waitForFunction(() => window.__T && window.__T.ready);
const out=[];
for(const crawl of [0,1]) for(const dist of DISTS){
  const r=await page.evaluate(({DIR,dist,crawl,MOVES,TURN})=>{ const T=window.__T, C=T.ctl, V=T.V; T.setRender(false);
    if(MOVES) for(const k in MOVES) T.KMOVE[k]=MOVES[k];
    C.hold=true; T.setDummy(true); T.startPractice(); Object.assign(C,{mx:0,my:0,run:false,jumpQ:false,atkQ:null,blk:false,crouch:false,chg:false,chgRel:false,yaw:0,live:true}); for(let i=0;i<230;i++) T.frame(1/60);
    const M=T.motion, R=T.robot, D=T.dummy;
    for(const S of ['L','R']) for(const ly of [-0.25,-0.2,-0.3,-0.22]){ if(M.legState(R.legs[S])!=='ok') break; T.slashNode('thigh'+S,ly,[0,0,-1]); T.frame(1/60); }
    for(let i=0;i<120;i++) T.frame(1/60);
    for(const b of T.physics.bodies){ const o=b.obj; if(o){ o.position.x+=40; b.asleep=true; } }
    const nb0=T.physics.bodies.length;
    // 연습 로봇 쪽으로 기어가서 dist 만큼 떨어진 곳에 멈춤 (기어가다 벨 땐 그대로 누른 채)
    let g=0, dd=9; for(;g<900;g++){ const Dp=D.motion.p; C.yaw=Math.atan2(Dp.x-M.p.x,Dp.z-M.p.z)+TURN; dd=Math.hypot(M.p.x-Dp.x,M.p.z-Dp.z); if(dd<=dist+(crawl?0.0:0.03)) break; C.my=1; T.frame(1/60); }
    if(!crawl){ C.my=0; for(let i=0;i<60;i++){ const Dp=D.motion.p; C.yaw=Math.atan2(Dp.x-M.p.x,Dp.z-M.p.z)+TURN; T.frame(1/60); } } else C.my=0;
    dd=Math.hypot(M.p.x-D.motion.p.x,M.p.z-D.motion.p.z);
    const plate0=D.hittables().filter(o=>o.userData.kind==='plate'); for(const o of plate0){ let p=o; while(p&&!p.name) p=p.parent; o.__nd=p?p.name:'?'; o.__par=o.parent; }
    const nick0={}; D.root.traverse(o=>{ if(o.userData&&o.userData.nicks) nick0[o.name]=o.userData.nicks; });
    R.core.st=100; C.atkQ={x:DIR[0],y:DIR[1]}; let ev=[], mv=null;
    for(let i=0;i<40;i++){ T.frame(1/60); if(C.atkQ&&M.atk) C.atkQ=null; const A=M.atk; if(A&&!mv) mv=Object.keys(T.KMOVE).find(k=>T.KMOVE[k]===A.mv)||'gen'; if(A&&A.bn&&!ev.includes('막힘@f'+i)&&!ev.some(e=>e.startsWith('막힘'))) ev.push('막힘@f'+i); if(A&&A.cut&&A.cut.size&&!ev.some(e=>e.startsWith('잘림'))) ev.push('잘림@f'+i+':'+[...A.cut].map(n=>n.name).join('+')); }
    const nick1=[]; D.root.traverse(o=>{ if(o.userData&&o.userData.nicks&&o.userData.nicks!==(nick0[o.name]||0)) nick1.push(o.name); });
    const plates=[]; for(const o of plate0){ if(o.parent!==o.__par||o.userData.detached) plates.push(o.__nd); }
    return `${crawl?'기며':'앉아'} 거리${dd.toFixed(2)} ${mv} ${ev.join(' ')||'안 닿음'} | 칼자국:${nick1.join(',')||'-'} | 떨어진것:${plates.join(',')||'-'} | 코어:${D.core&&D.core.on!==undefined?D.core.on:'?'}`; },{DIR,dist,crawl,MOVES,TURN});
  out.push(r); console.log(r);
}
console.log('errors',errs.length); await browser.close();

// 다리 없이 한 방향 공격을 하며 프레임마다 칼·몸 겹침(cm)을 찍어 봄 — DIR · CRAWL · MOVES
import { chromium } from 'playwright'; import fs from 'fs'; import path from 'path';
const FILE=process.env.FILE||'/home/claude/robot/robot.html', DIR=(process.env.DIR||'0,1').split(',').map(Number), CRAWL=process.env.CRAWL==='1', MOVES=process.env.MOVES?JSON.parse(fs.readFileSync(process.env.MOVES,'utf8')):null;
const LEFT=process.env.LEFT==='1', ONEARM=process.env.ONEARM==='1';
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'] });
const page=await browser.newPage({ viewport:{width:320,height:240} }); page.on('pageerror', e => console.log('[pageerror]', e.message));
await page.addInitScript(()=>{ let s=12345; Math.random=()=>{ s=(s*1103515245+12345)&0x7fffffff; return s/0x80000000; }; });
await page.route('https://cdn.jsdelivr.net/npm/three@0.170.0/**', async r => { const u=new URL(r.request().url()); await r.fulfill({status:200,contentType:'application/javascript',body:fs.readFileSync(path.join('/home/claude/robot/node_modules/three',u.pathname.replace('/npm/three@0.170.0/','')))}); });
await page.goto('file://'+FILE+'?test'); await page.waitForFunction(() => window.__T && window.__T.ready);
await page.addScriptTag({path:'/home/claude/robot/fx/clip.js'});
const r=await page.evaluate(({DIR,CRAWL,MOVES,LEFT,ONEARM})=>{ const T=window.__T, C=T.ctl, out=[]; T.setRender(false); if(MOVES) for(const k in MOVES) T.KMOVE[k]=MOVES[k];
  C.hold=true; T.setDummy(false); T.startPractice(); Object.assign(C,{mx:0,my:0,run:false,jumpQ:false,atkQ:null,blk:false,crouch:false,chg:false,chgRel:false,yaw:0,live:true}); for(let i=0;i<120;i++) T.frame(1/60);
  const M=T.motion, R=T.robot; T.slashNode('thighL',-0.25,[0,0,-1]); for(let i=0;i<5;i++) T.frame(1/60); T.slashNode('thighR',-0.25,[0,0,-1]); for(let i=0;i<120;i++) T.frame(1/60);
  if(LEFT||ONEARM){ const S=LEFT?'R':'L'; for(const ly of [-0.12,-0.08,-0.16]){ if(!M.armsLive().includes(S)) break; T.slashNode('upperArm'+S,ly,[0,0,-1]); T.frame(1/60); } for(let i=0;i<60;i++) T.frame(1/60); }
  if(CRAWL){ C.my=1; for(let i=0;i<30;i++) T.frame(1/60); }
  const held=R=>Object.entries(R.motion.grip||{}).filter(([k,v])=>v).map(([k])=>'hand'+k);
  const cs=[CLIP.build(T.robot,'나')]; C.atkQ={x:DIR[0],y:DIR[1]};
  for(let i=0;i<34;i++){ T.frame(1/60); if(C.atkQ&&M.atk) C.atkQ=null; const res=CLIP.check(cs,{held}), parts=[];
    for(const ty of ['sword','self']) for(const k in (res[ty]||{})){ const d=res[ty][k].d; if(d>0.012) parts.push(`${ty==='sword'?'':'몸 '}${k.replace(/나:/g,'')} ${(d*100).toFixed(1)}`); }
    const A=M.atk; out.push(`f${i} ${A?A.ph+' el'+M.atkEl(T.CLOCK.now).toFixed(3):'-'}  ${parts.join(' · ')}`); }
  return out; },{DIR,CRAWL,MOVES,LEFT,ONEARM});
console.log(r.join('\n')); await browser.close();

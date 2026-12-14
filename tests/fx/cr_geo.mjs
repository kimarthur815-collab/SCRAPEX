// 다리 없이 한 방향 공격 중 프레임마다 손·팔꿈치·칼자루 끝 자리 (가슴 수평 기준: x 왼쪽, y 위, z 앞) — DIR · CRAWL · MOVES · F0 F1
import { chromium } from 'playwright'; import fs from 'fs'; import path from 'path';
const FILE=process.env.FILE||'/home/claude/robot/robot.html', DIR=(process.env.DIR||'0,1').split(',').map(Number), CRAWL=process.env.CRAWL==='1', MOVES=process.env.MOVES?JSON.parse(fs.readFileSync(process.env.MOVES,'utf8')):null;
const F0=+(process.env.F0||0), F1=+(process.env.F1||33);
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'] });
const page=await browser.newPage({ viewport:{width:320,height:240} }); page.on('pageerror', e => console.log('[pageerror]', e.message));
await page.addInitScript(()=>{ let s=12345; Math.random=()=>{ s=(s*1103515245+12345)&0x7fffffff; return s/0x80000000; }; });
await page.route('https://cdn.jsdelivr.net/npm/three@0.170.0/**', async r => { const u=new URL(r.request().url()); await r.fulfill({status:200,contentType:'application/javascript',body:fs.readFileSync(path.join('/home/claude/robot/node_modules/three',u.pathname.replace('/npm/three@0.170.0/','')))}); });
await page.goto('file://'+FILE+'?test'); await page.waitForFunction(() => window.__T && window.__T.ready);
const r=await page.evaluate(({DIR,CRAWL,MOVES,F0,F1})=>{ const T=window.__T, C=T.ctl, V=T.V, out=[]; T.setRender(false); if(MOVES) for(const k in MOVES) T.KMOVE[k]=MOVES[k];
  C.hold=true; T.setDummy(false); T.startPractice(); Object.assign(C,{mx:0,my:0,run:false,jumpQ:false,atkQ:null,blk:false,crouch:false,chg:false,chgRel:false,yaw:0,live:true}); for(let i=0;i<120;i++) T.frame(1/60);
  const M=T.motion, R=T.robot, N=R.nodes, K=R.katana; T.slashNode('thighL',-0.25,[0,0,-1]); for(let i=0;i<5;i++) T.frame(1/60); T.slashNode('thighR',-0.25,[0,0,-1]); for(let i=0;i<120;i++) T.frame(1/60);
  if(CRAWL){ C.my=1; for(let i=0;i<30;i++) T.frame(1/60); }
  C.atkQ={x:DIR[0],y:DIR[1]};
  const lv=p=>{ const cp=N.chest.getWorldPosition(new V()), c=Math.cos(M.yaw), s=Math.sin(M.yaw), d=p.clone().sub(cp); return [d.x*c-d.z*s, d.y, d.x*s+d.z*c].map(x=>(x>=0?' ':'')+x.toFixed(2)).join(','); };
  for(let i=0;i<=F1;i++){ T.frame(1/60); if(C.atkQ&&M.atk) C.atkQ=null; if(i<F0) continue; R.root.updateMatrixWorld(true); K.g.updateMatrixWorld(true);
    const hand=N.handR.getWorldPosition(new V()), el=N.elbowR.getWorldPosition(new V()), sh=N.upperArmR.getWorldPosition(new V()), pom=new V(0,-0.298,0).applyMatrix4(K.g.matrixWorld), gd=new V(0,0,0).applyMatrix4(K.g.matrixWorld);
    out.push(`f${i} ${M.atk?M.atk.ph:'-'} 어깨(${lv(sh)}) 팔꿈치(${lv(el)}) 손(${lv(hand)}) 칼자루끝(${lv(pom)}) 코등이(${lv(gd)})`); }
  return out; },{DIR,CRAWL,MOVES,F0,F1});
console.log(r.join('\n')); await browser.close();

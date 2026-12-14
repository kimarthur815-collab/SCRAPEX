// 공중 내려베기 세기 비교: 멈춰 선 AI 앞에서 (보통 ↓베기 vs 점프 내려베기) — 떨어진 장갑·칼자국·잘린 마디
import { chromium } from 'playwright'; import fs from 'fs'; import path from 'path';
const FILE=process.env.FILE||'robot.html';
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'] });
const page=await browser.newPage({ viewport:{width:640,height:360} }); const errs=[]; page.on('pageerror', e => { errs.push(e.message); console.log('[pageerror]', e.message); });
await page.addInitScript(()=>{ let s=77; Math.random=()=>{ s=(s*1103515245+12345)&0x7fffffff; return s/0x80000000; }; });
await page.route('https://cdn.jsdelivr.net/npm/three@0.170.0/**', async r => { const u=new URL(r.request().url()); await r.fulfill({status:200,contentType:'application/javascript',body:fs.readFileSync(path.join('/home/claude/robot/node_modules/three',u.pathname.replace('/npm/three@0.170.0/','')))}); });
await page.goto('file://'+path.resolve(FILE)+'?test'); await page.waitForFunction(() => window.__T && window.__T.ready);
const out=await page.evaluate(()=>{ const T=window.__T, C=T.ctl, o=[]; T.setRender(false);
  const trial=(kind,dist)=>{ C.hold=true; T.startMatch('normal'); Object.assign(C,{mx:0,my:0,jumpQ:false,atkQ:null,blk:false,crouch:false,chg:false,chgRel:false,yaw:0,live:true}); for(let i=0;i<60*3.3;i++) T.frame(1/60);
    const M=T.motion, D=T.dummy; D.ai.update=function(){ const c=this.c, fp=T.robot.motion.p; c.mx=0; c.my=0; c.atkQ=null; c.blk=false; c.crouch=false; c.yaw=Math.atan2(fp.x-this.Rb.motion.p.x,fp.z-this.Rb.motion.p.z); };
    const f=new T.V(Math.sin(M.yaw),0,Math.cos(M.yaw)); D.motion.p.copy(M.p).addScaledVector(f,dist); D.motion.v.set(0,0,0); for(let i=0;i<40;i++) T.frame(1/60); if(window.STRIP){ for(const pl of D.plates.filter(p=>p.userData.kind==='plate'&&p.parent)) T.detachPlate(pl,null,null); for(let i=0;i<60;i++) T.frame(1/60); D.motion.p.copy(M.p).addScaledVector(f,dist); } T.robot.core.st=100;
    const st=()=>{ let pl=0, nk=0, det=0; D.root.traverse(x=>{ if(x.isMesh&&x.userData.kind==='plate'&&!x.userData.detached) pl++; if(x.userData&&x.userData.nicks) nk+=x.userData.nicks; }); for(const n of Object.values(D.nodes)) if(n.userData.detached) det++; return {pl,nk,det}; };
    window.__HITLOG=[]; const segs0=[]; const a=st(); if(kind==='air'){ C.jumpQ=true; C.atkQ={x:0,y:0}; } else C.atkQ={x:0,y:-1};
    let on=0, tips=[]; for(let i=0;i<90;i++){ T.frame(1/60); if(M.atkOn){ on++; const K=T.robot.katana; K.g.updateMatrixWorld(true); const tp=new T.V(0,0.9,0).applyMatrix4(K.g.matrixWorld); if(on%3===1) tips.push(`(${(tp.y).toFixed(2)},${((tp.x-M.p.x)*Math.sin(M.yaw)+(tp.z-M.p.z)*Math.cos(M.yaw)).toFixed(2)})`); } } const b=st(); const HL=window.__HITLOG.slice(0,8).map(x=>x.join('/')).join(' '); window.__HITLOG=null;
    return `${kind==='air'?'점프 내려베기':'보통 ↓베기'} 거리 ${dist}: 장갑 ${a.pl-b.pl}개 떨어짐 · 칼자국 ${b.nk-a.nk} · 잘린 마디 ${b.det-a.det} · 코어 ${D.core.dead?'두동강':'멀쩡'} · 맞음[${HL}] · 칼끝(높이,앞) ${tips.join(' ')}`; };
  for(const sp of [false,true]){ window.STRIP=sp; o.push(sp?'— 장갑 다 떼고 —':'— 장갑 그대로 —'); for(const d of [0.95,1.1]) for(const k of ['norm','air']) o.push(trial(k,d)); }
  return o; });
console.log(out.join('\n')); console.log('errors',errs.length); await browser.close();

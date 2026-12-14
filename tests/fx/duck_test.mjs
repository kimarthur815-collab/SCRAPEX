// 앉아서 피하기: 내가 방향마다 베고, AI는 (1) 서 있음 (2) 앉아 있음 — 닿았는지(튕김·칼자국·잘림)와 칼끝 높이
import { chromium } from 'playwright'; import fs from 'fs'; import path from 'path';
const FILE=process.env.FILE||'robot.html';
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'] });
const page = await browser.newPage({ viewport: {width:320,height:240} });
const errs=[]; page.on('pageerror', e => { errs.push(e.message); console.log('[pageerror]', e.message, (e.stack||'').split('\n').slice(0,4).join(' | ')); });
await page.route('https://cdn.jsdelivr.net/npm/three@0.170.0/**', async r => { const u=new URL(r.request().url()); await r.fulfill({status:200,contentType:'application/javascript',body:fs.readFileSync(path.join('/home/claude/robot/node_modules/three',u.pathname.replace('/npm/three@0.170.0/','')))}); });
await page.goto('file://'+path.resolve(FILE)+'?test'); await page.waitForFunction(() => window.__T && window.__T.ready);
for(const duck of [false,true]){
  const r=await page.evaluate((duck)=>{ const T=window.__T, G=T.GAME, V=T.V, out=[]; T.setRender(false); T.ctl.hold=true; T.ctl.live=true; T.aiPlayer(null);
    for(const dir of [[0,0],[0,1],[0,-1],[1,0],[-1,0],[1,1],[-1,1]]){
      T.startMatch('normal'); for(let i=0;i<60*3.2;i++) T.frame(1/60);
      const D=T.dummy, M=T.motion; D.ai.update=function(){ const c=this.c; c.mx=0; c.my=0; c.atkQ=null; c.blk=false; c.crouch=duck; const fp=T.robot.motion.p; c.yaw=Math.atan2(fp.x-this.Rb.motion.p.x,fp.z-this.Rb.motion.p.z); };
      D.motion.p.set(M.p.x,0,M.p.z+1.0); for(let i=0;i<40;i++){ T.ctl.yaw=Math.atan2(D.motion.p.x-M.p.x,D.motion.p.z-M.p.z); T.frame(1/60); }
      const head=D.nodes.head.getWorldPosition(new V()).y; const pl0=new Set(D.plates.filter(p=>p.parent&&p.userData.kind==='plate'));
      T.core.st=100; T.ctl.atkQ={x:dir[0],y:dir[1]}; let A0=null, tipMin=9, tipMax=0;
      for(let i=0;i<40;i++){ T.frame(1/60); if(M.atk) A0=M.atk; if(M.atkOn){ const K=T.robot.katana; K.g.updateMatrixWorld(true); const tip=new V(0,0.72,0).applyMatrix4(K.g.matrixWorld); const dz=Math.hypot(tip.x-M.p.x,tip.z-M.p.z); if(dz>0.75){ tipMin=Math.min(tipMin,tip.y); tipMax=Math.max(tipMax,tip.y); } } }
      const gone=[...pl0].filter(p=>!(p.parent&&p.userData.kind==='plate')||(()=>{let q=p;while(q&&q!==D.root)q=q.parent;return !q;})()).map(p=>{ let n=p.parent; while(n&&!(n.isGroup&&n.name)) n=n.parent; return (n?n.name:'?')+'@'+p.getWorldPosition(new V()).y.toFixed(2); });
      const nk=Object.values(D.nodes).filter(n=>n.userData.nicks).map(n=>n.name);
      out.push(`떨어진 장갑 [${gone.join(',')}] 칼자국 [${nk}]`);
      out.push(`${JSON.stringify(dir)} ${A0&&A0.mv?'열쇠':'phi'} 상대 머리 ${head.toFixed(2)} 칼끝(0.75m 밖) ${tipMin.toFixed(2)}~${tipMax.toFixed(2)} → ${A0&&A0.bn?'닿음(튕김)':A0&&A0.cut&&A0.cut.size?'잘림':'안 닿음'}`); }
    return out; },duck);
  console.log(duck?'== AI 앉음':'== AI 서 있음'); console.log(r.join('\n')); }
console.log('errors',errs.length); await browser.close();

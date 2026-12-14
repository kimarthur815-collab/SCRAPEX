// 로봇 몸 크기 재기: 마주 보고 다가갈 때 실제로 몸(칼 제외)이 닿는 중심 거리
import { chromium } from 'playwright'; import fs from 'fs'; import path from 'path';
const FILE=process.env.FILE||'robot.html';
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'] });
const page=await browser.newPage({ viewport:{width:640,height:360} }); page.on('pageerror', e => console.log('[pageerror]', e.message));
await page.route('https://cdn.jsdelivr.net/npm/three@0.170.0/**', async r => { const u=new URL(r.request().url()); await r.fulfill({status:200,contentType:'application/javascript',body:fs.readFileSync(path.join('/home/claude/robot/node_modules/three',u.pathname.replace('/npm/three@0.170.0/','')))}); });
await page.goto('file://'+path.resolve(FILE)+'?test'); await page.waitForFunction(() => window.__T && window.__T.ready);
const out=await page.evaluate(()=>{ const T=window.__T; T.setRender(false); T.startMatch('normal'); for(let i=0;i<60*4;i++) T.frame(1/60);   // 라운드 시작 → 둘 다 칼 뽑고 섬
  const V=T.V; const res={};
  for(const [nm,R] of [['나',T.robot],['AI',T.dummy]]){
    R.root.updateMatrixWorld(true); const M=R.motion, fx=Math.sin(M.yaw), fz=Math.cos(M.yaw), rx=fz, rz=-fx;
    const bands={}; let side=0, back=0; const v=new V();
    R.root.traverse(o=>{ if(!o.isMesh||!o.visible) return; let k=o; while(k){ if(k===R.katana?.g) return; k=k.parent; }
      const g=o.geometry, p=g.attributes.position; for(let i=0;i<p.count;i+=1){ v.fromBufferAttribute(p,i).applyMatrix4(o.matrixWorld);
        const dx=v.x-M.p.x, dz=v.z-M.p.z, f=dx*fx+dz*fz, s=Math.abs(dx*rx+dz*rz), h=Math.floor(v.y*10)/10;
        if(v.y<0.5) continue;   // 무릎 아래(발)는 빼고
        bands[h]=Math.max(bands[h]??-9,f); side=Math.max(side,s); back=Math.min(back,f); } });
    res[nm]={앞:Object.fromEntries(Object.entries(bands).sort((a,b)=>a[0]-b[0]).map(([h,f])=>[h,+f.toFixed(3)])), 옆반폭:+side.toFixed(3), 뒤:+back.toFixed(3), 거리:+Math.hypot(T.robot.motion.p.x-T.dummy.motion.p.x,T.robot.motion.p.z-T.dummy.motion.p.z).toFixed(2)};
  }
  return res; });
console.log(JSON.stringify(out,null,0)); await browser.close();

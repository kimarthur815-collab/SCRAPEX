import { chromium } from 'playwright'; import fs from 'fs'; import path from 'path';
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'] });
const page=await browser.newPage({ viewport:{width:640,height:360} }); page.on('pageerror', e => console.log('[pageerror]', e.message));
await page.route('https://cdn.jsdelivr.net/npm/three@0.170.0/**', async r => { const u=new URL(r.request().url()); await r.fulfill({status:200,contentType:'application/javascript',body:fs.readFileSync(path.join('/home/claude/robot/node_modules/three',u.pathname.replace('/npm/three@0.170.0/','')))}); });
await page.goto('file://'+path.resolve('robot.html')+'?test'); await page.waitForFunction(() => window.__T && window.__T.ready);
await page.addScriptTag({path:'fx/clip.js'});
const r=await page.evaluate(()=>{ const T=window.__T, C=T.ctl, V=T.V; T.setRender(false); C.hold=true; T.startPractice(); T.setDummy(false); Object.assign(C,{mx:0,my:0,atkQ:null,blk:false,crouch:false,chg:false,chgRel:false,yaw:0,live:true}); for(let i=0;i<120;i++) T.frame(1/60);
  const cs=[CLIP.build(T.robot,'나')]; const out=[];
  C.mx=1; for(let i=0;i<60;i++){ T.frame(1/60); const R=T.robot; R.root.updateMatrixWorld(true);
    const ck=CLIP.check(cs,{min:0.004}); const k=Object.entries(ck.self).find(([k])=>k.includes('handL>thighL'));
    const L=T.bfLive(R).filter(b=>b.nm==='thighL'); const hd=R.nodes.handL, wr=hd.getWorldPosition(new V()), n=new V();
    const dW=T.bfDeep(L,wr,n,0); const tip=hd.localToWorld(new V(0,-0.08,0)), dT=T.bfDeep(L,tip,n,0);
    // 손의 실제 점들 중 가장 깊은 곳 (게임 필드로)
    let dm=0; hd.traverse(o=>{ if(!o.isMesh) return; const p=o.geometry.attributes.position; for(let q=0;q<p.count;q+=7){ const w=new V().fromBufferAttribute(p,q).applyMatrix4(o.matrixWorld); const d=T.bfDeep(L,w,n,0); if(d>dm) dm=d; } });
    if(k||dm>0.01) out.push(`f${i} 검사기 ${k?(k[1].d*100).toFixed(1):'-'}cm · 게임필드 손목 ${(dW*100).toFixed(1)} 끝 ${(dT*100).toFixed(1)} 손 전체 ${(dm*100).toFixed(1)} · 손끝 로컬 ${hd.worldToLocal(tip.clone()).toArray().map(v=>v.toFixed(2))}`); }
  const hd=T.robot.nodes.handL; let mn=[9,9,9], mx=[-9,-9,-9]; hd.traverse(o=>{ if(!o.isMesh) return; o.geometry.computeBoundingBox(); });
  return out.slice(0,12); });
console.log(r.join('\n')); await browser.close();

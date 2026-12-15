// 강공격 가득 모은 자세에서 왼쪽 어깨 가까이 그림 (뒤틀림 확인) — VIEWS: lf(왼앞) f(앞) lb(왼뒤) b(뒤) top(위) game(게임 기본 카메라) · HOLD초 · OUT
import { chromium } from 'playwright'; import fs from 'fs'; import path from 'path';
const FILE=process.env.FILE||'/home/claude/robot/robot.html', HOLD=+(process.env.HOLD||1.6), OUT=process.env.OUT||'/tmp/lsh', VIEWS=(process.env.VIEWS||'lf,f,lb,b,top,game').split(','), REL=(process.env.REL||'').split(',').filter(Boolean).map(Number);
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'] });
const page=await browser.newPage({ viewport:{width:480,height:400} }); const errs=[]; page.on('pageerror', e => { errs.push(e.message); console.log('[pageerror]', e.message); });
await page.addInitScript(()=>{ let s=4242; Math.random=()=>{ s=(s*1103515245+12345)&0x7fffffff; return s/0x80000000; }; });
await page.route('https://cdn.jsdelivr.net/npm/three@0.170.0/**', async r => { const u=new URL(r.request().url()); await r.fulfill({status:200,contentType:'application/javascript',body:fs.readFileSync(path.join('/home/claude/robot/node_modules/three',u.pathname.split('/three@0.170.0/')[1]))}); });
await page.goto('file://'+FILE+'?test'); await page.waitForFunction(() => window.__T && window.__T.ready);
await page.evaluate(()=>document.querySelectorAll('#top,#viewSw,#camSw,#dumSw,#keys,#toast,#pad,#bJump,#bAtk,#bBlk,#heads,#hint,#hud,#banner,#menu,#bFull').forEach(e=>e.style.display='none'));
const r=await page.evaluate(({HOLD,VIEWS,REL})=>{ const T=window.__T, C=T.ctl, THREE=T.THREE, shots=[]; T.setRender(false); C.hold=true; T.setDummy(false); T.startPractice(); for(let i=0;i<240;i++) T.frame(1/60); const M=T.motion, N=M.r.nodes;
  let t=0; C.chg=true; while(t<HOLD-1e-6){ T.frame(1/60); t+=1/60; }
  const cam=T.camera, sh=N.upperArmL.getWorldPosition(new THREE.Vector3()), q=N.chest.getWorldQuaternion(new THREE.Quaternion()), ax=(x,y,z)=>new THREE.Vector3(x,y,z).applyQuaternion(q);
  // 왼 위팔의 돌림 정보: 위팔 아래 방향(팔꿈치 쪽) · 어깨 장갑 바깥 방향(위팔의 +x)
  const qa=N.upperArmL.getWorldQuaternion(new THREE.Quaternion()), down=new THREE.Vector3(0,-1,0).applyQuaternion(qa), out=new THREE.Vector3(1,0,0).applyQuaternion(qa), fwd=new THREE.Vector3(0,0,1).applyQuaternion(qa);
  const inv=q.clone().invert(), toC=v=>v.clone().applyQuaternion(inv).toArray().map(x=>+x.toFixed(2));
  const info={elbowDir:toC(down), armOut:toC(out), armFwd:toC(fwd), uaLocalEuler:N.upperArmL.rotation.toArray().slice(0,3).map(x=>+x.toFixed(2))};
  for(const v of VIEWS){ let p; const c0=cam.position.clone(), q0=cam.quaternion.clone();
    if(v==='game'){ T.render(); shots.push([v,T.renderer.domElement.toDataURL('image/jpeg',0.88)]); continue; }
    if(v==='rig'||v==='rig2'){ const yaw=M.yaw, pp=-0.22, cp=Math.cos(pp), dist=v==='rig'?3.6:1.9, sh2=0.55, rp=M.r.root.position, py=N.chest.getWorldPosition(new THREE.Vector3()).y-0.04;   // 게임 뒤 카메라 그대로 (rig2는 더 가까이)
      const tg=new THREE.Vector3(rp.x-Math.cos(yaw)*sh2, py, rp.z+Math.sin(yaw)*sh2); cam.position.set(tg.x-Math.sin(yaw)*cp*dist, py-Math.sin(pp)*dist, tg.z-Math.cos(yaw)*cp*dist); cam.fov=50; cam.updateProjectionMatrix(); cam.up.set(0,1,0); cam.lookAt(tg); cam.updateMatrixWorld(); T.render(); shots.push([v,T.renderer.domElement.toDataURL('image/jpeg',0.88)]); cam.position.copy(c0); cam.quaternion.copy(q0); cam.updateMatrixWorld(); continue; }
    if(v==='lf') p=ax(0.55,0.15,0.55); if(v==='f') p=ax(0.05,0.1,0.85); if(v==='lb') p=ax(0.55,0.2,-0.6); if(v==='b') p=ax(-0.1,0.25,-0.85); if(v==='top') p=ax(0.25,0.8,0.1); if(v==='l') p=ax(0.85,0.1,0);
    cam.position.copy(sh).add(p); cam.fov=40; cam.updateProjectionMatrix(); cam.up.set(0,1,0); cam.lookAt(sh.x,sh.y+0.05,sh.z); cam.updateMatrixWorld(); T.render(); shots.push([v,T.renderer.domElement.toDataURL('image/jpeg',0.88)]);
    cam.position.copy(c0); cam.quaternion.copy(q0); cam.updateMatrixWorld(); }
  if(REL.length){ C.chg=false; C.chgRel=true; let u=0; for(const at of REL){ while(u<at-1e-6){ T.frame(1/60); u+=1/60; }   // 놓은 뒤 벨 때도 몇 장
      const yaw=M.yaw, pp=-0.22, cp=Math.cos(pp), dist=1.9, sh2=0.55, rp=M.r.root.position, py=N.chest.getWorldPosition(new THREE.Vector3()).y-0.04, tg=new THREE.Vector3(rp.x-Math.cos(yaw)*sh2, py, rp.z+Math.sin(yaw)*sh2);
      cam.position.set(tg.x-Math.sin(yaw)*cp*dist, py-Math.sin(pp)*dist, tg.z-Math.cos(yaw)*cp*dist); cam.fov=50; cam.updateProjectionMatrix(); cam.lookAt(tg); cam.updateMatrixWorld(); T.render(); shots.push(['rel'+at.toFixed(2),T.renderer.domElement.toDataURL('image/jpeg',0.88)]); } }
  return {shots,info}; },{HOLD,VIEWS,REL});
fs.mkdirSync(OUT,{recursive:true}); r.shots.forEach(([n,u],i)=>fs.writeFileSync(path.join(OUT,i+'_'+n+'.jpg'),Buffer.from(u.split(',')[1],'base64')));
console.log(JSON.stringify(r.info)); console.log('errors',errs.length); await browser.close();

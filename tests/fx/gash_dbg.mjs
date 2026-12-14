import { chromium } from 'playwright'; import fs from 'fs'; import path from 'path';
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'] });
const page = await browser.newPage({ viewport: {width:640,height:480} });
page.on('pageerror', e => console.log('[pageerror]', e.message));
await page.route('https://cdn.jsdelivr.net/npm/three@0.170.0/**', async r => { const u=new URL(r.request().url()); await r.fulfill({status:200,contentType:'application/javascript',body:fs.readFileSync(path.join('/home/claude/robot/node_modules/three',u.pathname.replace('/npm/three@0.170.0/','')))}); });
await page.goto('file://'+path.resolve('robot.html')+'?test'); await page.waitForFunction(() => window.__T && window.__T.ready); await page.evaluate(n=>{ window.__NODE=n; }, process.argv[2]||'thighL');
const r=await page.evaluate(()=>{ document.querySelectorAll('#top,#viewSw,#camSw,#dumSw,#keys,#toast,#pad,#bJump,#bAtk,#heads,#hint').forEach(e=>e.style.display='none');
  const T=window.__T, V=T.V; T.setRender(false); T.setView('play'); T.ctl.hold=true; T.ctl.live=true; T.resetAll(); for(let i=0;i<60;i++) T.frame(1/60);
  // 연습 로봇 왼쪽 위팔(고무)에 직접 칼자국: 앞에서 가로로 베는 칼
  const D=T.dummy; for(const p of [...D.plates]) if(p.parent) p.parent.remove(p); D.root.updateMatrixWorld(true); const NODE=window.__NODE||'thighL'; let soft=null; D.nodes[NODE].traverse(o=>{ if(o.isMesh&&o.userData.kind==='soft'&&!soft) soft=o; });
  const c=new V(0,-0.2,0).applyMatrix4(D.nodes[NODE].matrixWorld), fwd=new V(Math.sin(D.motion.yaw),0,Math.cos(D.motion.yaw));
  const rc=new T.Raycaster(c.clone().addScaledVector(fwd,0.4), fwd.clone().negate()); const h=rc.intersectObject(soft,false)[0]; if(!h) return 'miss';
  const Nw=h.face.normal.clone().transformDirection(soft.matrixWorld), d=new V(Math.cos(D.motion.yaw),0,-Math.sin(D.motion.yaw)), mv=fwd.clone().negate().add(new V(0,-0.3,0)).normalize();
  const ok=window.__T.gash?window.__T.gash(soft,h.point,d,mv,Nw):'no gash api';
  window.__g=null; soft.traverse(o=>{ if(o.userData.ownMat) window.__g={mesh:o}; });
  return {ok, kind:soft.userData.kind, r:soft.userData.radius, n:window.__g?window.__g.mesh.geometry.attributes.position.count:0};
});
console.log(JSON.stringify(r));
for(const [nm,hideW,az] of [['front',false,0],['front_nowire',true,0],['side',false,0.9]]){
  const img=await page.evaluate(([hideW,az])=>{ const T=window.__T, V=T.V, cam=T.camera, g=window.__g.mesh; g.updateMatrixWorld(true);
    const c=g.userData.c.clone().applyMatrix4(g.matrixWorld), n=g.userData.n.clone().transformDirection(g.matrixWorld).applyAxisAngle(new V(0,1,0),az);
    const ws=[]; if(hideW) T.scene.traverse(o=>{ if(o.isMesh&&o.parent&&o.parent.type==='Group'&&o.material&&o.material.type==='MeshStandardMaterial'&&o.geometry&&o.geometry.type==='TubeGeometry'){ ws.push(o); o.visible=false; } });
    cam.position.copy(c).addScaledVector(n,0.2); cam.fov=40; cam.updateProjectionMatrix(); cam.lookAt(c); cam.updateMatrixWorld();
    T.render(); const s=T.renderer.domElement.toDataURL('image/jpeg',0.92); ws.forEach(o=>o.visible=true); return s; },[hideW,az]);
  fs.writeFileSync('/tmp/gd_'+nm+'.jpg',Buffer.from(img.split(',')[1],'base64')); }
await page.evaluate(()=>{ for(let i=0;i<150;i++) window.__T.frame(1/60); });
const img=await page.evaluate(()=>{ const T=window.__T, cam=T.camera, g=window.__g.mesh; g.updateMatrixWorld(true); const c=g.userData.c.clone().applyMatrix4(g.matrixWorld), n=g.userData.n.clone().transformDirection(g.matrixWorld);
  cam.position.copy(c).addScaledVector(n,0.2); cam.lookAt(c); cam.updateMatrixWorld(); T.render(); return T.renderer.domElement.toDataURL('image/jpeg',0.92); });
fs.writeFileSync('/tmp/gd_cool.jpg',Buffer.from(img.split(',')[1],'base64'));
await browser.close();

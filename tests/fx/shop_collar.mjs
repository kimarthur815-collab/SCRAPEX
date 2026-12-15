// 목 둘레 재기: 가슴 윗면 높이 (x·z 격자, 위에서 아래 레이) · 목 굵기 · 등 겉면
import { chromium } from 'playwright'; import fs from 'fs'; import path from 'path';
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'] });
const page=await browser.newPage({ viewport:{width:400,height:300} }); page.on('pageerror', e => console.log('[pageerror]', e.message));
await page.route('https://cdn.jsdelivr.net/npm/three@0.170.0/**', async r => { const u=new URL(r.request().url()); await r.fulfill({status:200,contentType:'application/javascript',body:fs.readFileSync(path.join('/home/claude/robot/node_modules/three',u.pathname.split('/three@0.170.0/')[1]))}); });
await page.goto('file:///home/claude/robot/robot.html?test'); await page.waitForFunction(() => window.__T && window.__T.ready);
const r=await page.evaluate(()=>{ const T=window.__T, THREE=T.THREE; T.openShop(); T.SHOP.on=false; const b=T.SHOP.bot, N=b.nodes;
  for(const k of ['spine','chest','neck']) N[k].rotation.set(0,0,0); b.root.position.set(0,0,0); b.root.updateMatrixWorld(true);
  const skip=new Set(); for(const k of ['upperArmL','upperArmR','head']) N[k].traverse(o=>skip.add(o));
  const meshes=[]; b.root.traverse(o=>{ if(o.isMesh&&o.visible&&!skip.has(o)&&o.material&&o.material.vertexColors) meshes.push(o); });
  const rc=new THREE.Raycaster(), hit=(o,d)=>{ rc.set(o,d); const h=rc.intersectObjects(meshes,false)[0]; return h?h:null; };
  const xs=[0,0.03,0.05,0.07,0.09,0.11,0.13,0.15,0.17], zs=[0.08,0.06,0.04,0.02,0,-0.02,-0.04,-0.06,-0.08,-0.1,-0.12];
  const top=zs.map(z=>[z, xs.map(x=>{ const h=hit(new THREE.Vector3(x,2.2,z),new THREE.Vector3(0,-1,0)); return h?+h.point.y.toFixed(3)+(h.object.name&&h.object.name!=='chest'?'('+h.object.name+')':''):null; })]);
  // 목 굵기: 목 높이에서 옆으로
  const neck=[1.71,1.73,1.75,1.77].map(y=>[y, (()=>{ const h=hit(new THREE.Vector3(0.5,y,-0.022),new THREE.Vector3(-1,0,0)); return h?+h.point.x.toFixed(3)+':'+(h.object.name||h.object.parent.name):null; })(), (()=>{ const h=hit(new THREE.Vector3(0,y,0.5),new THREE.Vector3(0,0,-1)); return h?+h.point.z.toFixed(3)+':'+(h.object.name||h.object.parent.name):null; })()]);
  const back=[1.48,1.52,1.56,1.6,1.64,1.68].map(y=>[y,[-0.08,0,0.08].map(x=>{ const h=hit(new THREE.Vector3(x,y,-1),new THREE.Vector3(0,0,1)); return h?+h.point.z.toFixed(3):null; })]);
  return {xs,top,neck,back}; });
console.log('top y   x=',JSON.stringify(r.xs)); for(const [z,row] of r.top) console.log(' z',z,JSON.stringify(row));
console.log('neck [y, side x, front z]',JSON.stringify(r.neck)); console.log('back z',JSON.stringify(r.back));
await browser.close();

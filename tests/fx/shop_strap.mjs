// 어깨끈 자리 재기: x=±0.1에서 가슴 앞면(가로 레이) · 윗면(위에서 아래 레이) · 등(뒤에서) — 덧붙인 앞치마는 빼고
import { chromium } from 'playwright'; import fs from 'fs'; import path from 'path';
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'] });
const page=await browser.newPage({ viewport:{width:400,height:300} }); page.on('pageerror', e => console.log('[pageerror]', e.message));
await page.route('https://cdn.jsdelivr.net/npm/three@0.170.0/**', async r => { const u=new URL(r.request().url()); await r.fulfill({status:200,contentType:'application/javascript',body:fs.readFileSync(path.join('/home/claude/robot/node_modules/three',u.pathname.split('/three@0.170.0/')[1]))}); });
await page.goto('file:///home/claude/robot/robot.html?test'); await page.waitForFunction(() => window.__T && window.__T.ready);
const X=+(process.env.SX||0.1);
const r=await page.evaluate((X)=>{ const T=window.__T, THREE=T.THREE; T.openShop(); T.SHOP.on=false; const b=T.SHOP.bot, N=b.nodes;
  for(const k of ['spine','chest','neck']) N[k].rotation.set(0,0,0); b.root.position.set(0,0,0); b.root.updateMatrixWorld(true);
  const orig=new Set(); // 처음 로봇 몸 메시만: 상점에서 덧붙인 것(꼭짓점 색 없는 재질)은 빼기
  const skip=new Set(); for(const k of ['upperArmL','upperArmR','head']) N[k].traverse(o=>skip.add(o));
  const meshes=[]; b.root.traverse(o=>{ if(o.isMesh&&o.visible&&!skip.has(o)&&o.material&&o.material.vertexColors) meshes.push(o); });
  const rc=new THREE.Raycaster(), hit=(o,d)=>{ rc.set(o,d); const h=rc.intersectObjects(meshes,false)[0]; return h?[+h.point.x.toFixed(3),+h.point.y.toFixed(3),+h.point.z.toFixed(3),h.object.name||h.object.parent.name]:null; };
  const out={front:[],top:[],back:[]};
  for(let y=1.58;y<=1.735;y+=0.01) out.front.push([+y.toFixed(2),hit(new THREE.Vector3(X,y,1),new THREE.Vector3(0,0,-1))]);
  for(let z=0.16;z>=-0.16;z-=0.02) out.top.push([+z.toFixed(2),hit(new THREE.Vector3(X,2.2,z),new THREE.Vector3(0,-1,0))]);
  for(let y=1.3;y<=1.735;y+=0.05) out.back.push([+y.toFixed(2),hit(new THREE.Vector3(X,y,-1),new THREE.Vector3(0,0,1))]);
  return out; },X);
console.log('front'); for(const [y,h] of r.front) console.log(' ',y,JSON.stringify(h));
console.log('top'); for(const [z,h] of r.top) console.log(' ',z,JSON.stringify(h));
console.log('back'); for(const [y,h] of r.back) console.log(' ',y,JSON.stringify(h));
await browser.close();

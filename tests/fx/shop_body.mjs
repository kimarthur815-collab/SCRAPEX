// 상점 로봇 몸통 겉면 재기 (앞치마 자리 잡기용): 앞·옆·뒤에서 레이캐스트 · 팔·머리·덧붙인 것 빼고
import { chromium } from 'playwright'; import fs from 'fs'; import path from 'path';
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'] });
const page=await browser.newPage({ viewport:{width:400,height:300} }); page.on('pageerror', e => console.log('[pageerror]', e.message));
await page.route('https://cdn.jsdelivr.net/npm/three@0.170.0/**', async r => { const u=new URL(r.request().url()); await r.fulfill({status:200,contentType:'application/javascript',body:fs.readFileSync(path.join('/home/claude/robot/node_modules/three',u.pathname.split('/three@0.170.0/')[1]))}); });
await page.goto('file:///home/claude/robot/robot.html?test'); await page.waitForFunction(() => window.__T && window.__T.ready);
const r=await page.evaluate(()=>{ const T=window.__T, THREE=T.THREE; T.openShop(); T.SHOP.on=false; const b=T.SHOP.bot, N=b.nodes;
  for(const k of ['spine','chest','neck']) N[k].rotation.set(0,0,0); b.root.position.set(0,0,0); b.root.updateMatrixWorld(true);
  const skip=new Set(); for(const k of ['upperArmL','upperArmR','head']) N[k].traverse(o=>skip.add(o));
  const added=new Set(); for(const k of ['chest','hips','spine']) for(const c of N[k].children) if(c.isMesh&&c.userData.kind===undefined&&c.geometry&&(c.geometry.type==='RoundedBoxGeometry'||c.geometry.type==='BoxGeometry'||c.geometry.type==='PlaneGeometry')&&c.material&&!c.material.vertexColors) added.add(c);
  const meshes=[]; b.root.traverse(o=>{ if(o.isMesh&&o.visible&&!skip.has(o)&&!added.has(o)) meshes.push(o); });
  const rc=new THREE.Raycaster(), hit=(o,d)=>{ rc.set(o,d); const h=rc.intersectObjects(meshes,false)[0]; return h?h:null; };
  const out={front:{},side:{},back:{}, nodes:{}};
  for(let y=1.05;y<=1.72;y+=0.025){ const k=y.toFixed(3);
    out.front[k]=[-0.12,-0.06,0,0.06,0.12].map(x=>{ const h=hit(new THREE.Vector3(x,y,1),new THREE.Vector3(0,0,-1)); return h?+h.point.z.toFixed(3):null; });
    out.back[k]=[0].map(x=>{ const h=hit(new THREE.Vector3(x,y,-1),new THREE.Vector3(0,0,1)); return h?+h.point.z.toFixed(3):null; })[0];
    out.side[k]=[0.05,0,-0.05].map(z=>{ const h=hit(new THREE.Vector3(1,y,z),new THREE.Vector3(-1,0,0)); return h?+h.point.x.toFixed(3)+':'+(h.object.parent?h.object.parent.name||'':''):null; }); }
  for(const k of ['hips','spine','chest','neck','thighL','thighR','shinL','upperArmL']){ const n=N[k]; if(n) out.nodes[k]=n.getWorldPosition(new THREE.Vector3()).toArray().map(v=>+v.toFixed(3)); }
  // 허벅지 겉면 (앞에서)
  out.thigh={}; for(let y=0.6;y<=1.2;y+=0.1){ out.thigh[y.toFixed(2)]=[-0.1,0.1].map(x=>{ const h=hit(new THREE.Vector3(x,y,1),new THREE.Vector3(0,0,-1)); return h?+h.point.z.toFixed(3):null; }); }
  out.thighSide={}; for(let y=0.6;y<=1.2;y+=0.1){ const h=hit(new THREE.Vector3(1,y,0),new THREE.Vector3(-1,0,0)); out.thighSide[y.toFixed(2)]=h?+h.point.x.toFixed(3):null; }
  return out; });
console.log('nodes',JSON.stringify(r.nodes));
for(const k of Object.keys(r.front)) console.log(k,'front',JSON.stringify(r.front[k]),'back',r.back[k],'side',JSON.stringify(r.side[k]));
console.log('thigh front',JSON.stringify(r.thigh)); console.log('thigh side',JSON.stringify(r.thighSide));
await browser.close();

// 부위 겉면 지도: 노드 기준으로 한쪽에서 격자 레이를 쏴서 처음 닿는 것이 장갑판(P)인지 검은 몸(#)인지 · 깊이 · 이름 — 강철 보강 판 자리 잡기용
// NODE=head DIR=back|front|left|right|top|bottom  U=-0.08,0.08,0.01 (가로축 범위)  V=0,0.24,0.01 (세로축 범위)  DEPTH=1이면 깊이(cm) 지도도 · ONLY=1이면 그 노드 아래 메시만
import { chromium } from 'playwright'; import fs from 'fs'; import path from 'path';
const FILE=process.env.FILE||'/home/claude/robot/robot.html', NODE=process.env.NODE||'head', DIR=process.env.DIR||'back', U=(process.env.U||'-0.08,0.08,0.01').split(',').map(Number), Vr=(process.env.V||'0,0.24,0.01').split(',').map(Number);
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'] });
const page=await browser.newPage({ viewport:{width:300,height:200} }); page.on('pageerror', e => console.log('[pageerror]', e.message));
await page.route('https://cdn.jsdelivr.net/npm/three@0.170.0/**', async r => { const u=new URL(r.request().url()); await r.fulfill({status:200,contentType:'application/javascript',body:fs.readFileSync(path.join('/home/claude/robot/node_modules/three',u.pathname.split('/three@0.170.0/')[1]))}); });
await page.goto('file://'+FILE+'?test'); await page.waitForFunction(() => window.__T && window.__T.ready);
const r=await page.evaluate(({NODE,DIR,U,Vr,ONLY})=>{ const T=window.__T, THREE=T.THREE; T.openShop(); T.openGear(); const G=T.GEAR, bot=G.bot, N=bot.nodes, nd=N[NODE]||bot.root.getObjectByName(NODE); G.scene.updateMatrixWorld(true);
  const meshes=[]; (ONLY?nd:bot.root).traverse(o=>{ if(o.isMesh&&o.visible) meshes.push(o); });   // ONLY=1: 그 노드 아래 것만 (몸통에 가리지 않게)
  // 방향: 레이가 나아가는 쪽 · 가로(u)·세로(v) 축 (노드 기준)
  const D={back:{o:[0,0,-1],d:[0,0,1],u:[1,0,0],v:[0,1,0],k:2}, front:{o:[0,0,1],d:[0,0,-1],u:[1,0,0],v:[0,1,0],k:2}, left:{o:[1,0,0],d:[-1,0,0],u:[0,0,1],v:[0,1,0],k:0}, right:{o:[-1,0,0],d:[1,0,0],u:[0,0,1],v:[0,1,0],k:0},
    top:{o:[0,1,0],d:[0,-1,0],u:[1,0,0],v:[0,0,1],k:1}, bottom:{o:[0,-1,0],d:[0,1,0],u:[1,0,0],v:[0,0,1],k:1}}[DIR];
  const rc=new THREE.Raycaster(), rows=[], deps=[], names=new Set();
  for(let v=Vr[1];v>=Vr[0]-1e-9;v-=Vr[2]){ let line='', dl=[]; for(let u=U[0];u<=U[1]+1e-9;u+=U[2]){
      const ol=new THREE.Vector3(...D.o).multiplyScalar(0.6).addScaledVector(new THREE.Vector3(...D.u),u).addScaledVector(new THREE.Vector3(...D.v),v);
      const ow=nd.localToWorld(ol.clone()), tw=nd.localToWorld(ol.clone().add(new THREE.Vector3(...D.d))), dw=tw.sub(ow).normalize(); rc.set(ow,dw);
      const h=rc.intersectObjects(meshes,false)[0]; if(!h){ line+='.'; dl.push('  .'); continue; }
      const k=h.object.userData.kind, nm=h.object.userData.name||''; const pl=nd.worldToLocal(h.point.clone());
      line+=k==='plate'?'P':k==='soft'?'s':'#'; if(k==='plate') names.add(nm); dl.push((pl.getComponent(D.k)*100).toFixed(0).padStart(3)); }
    rows.push(v.toFixed(3)+' '+line); deps.push(v.toFixed(3)+' '+dl.join('')); }
  return {rows, deps, names:[...names]}; },{NODE,DIR,U,Vr,ONLY:!!process.env.ONLY});
console.log(`${NODE} ${DIR}  u=${U}  (P 장갑판 · # 검은 몸 · s 부드러운 관절 · . 없음)`); for(const l of r.rows) console.log(l);
if(process.env.DEPTH){ console.log('깊이(cm, 노드 기준 그 축 좌표)'); for(const l of r.deps) console.log(l); }
console.log('판 이름:', r.names.join(', ')); await browser.close();

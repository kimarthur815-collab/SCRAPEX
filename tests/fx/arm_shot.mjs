// 한 부위만 보이게 하고 그 노드 기준 여러 쪽에서 그림 (보강 판 모양 확인) — NODE=upperArmL · VIEWS=in,front,back,out · UNLOCK=armL · DIST · LOOKY(노드 기준 바라볼 높이)
import { chromium } from 'playwright'; import fs from 'fs'; import path from 'path';
const FILE=process.env.FILE||'/home/claude/robot/robot.html', OUT=process.env.OUT||'/tmp/gpart', NODE=process.env.NODE||'upperArmL', VIEWS=(process.env.VIEWS||'in,front,back,out').split(','), DIST=+(process.env.DIST||0.7), LOOKY=+(process.env.LOOKY||-0.28), UNLOCK=process.env.UNLOCK||'armL';
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'] });
const page=await browser.newPage({ viewport:{width:480,height:480} }); const errs=[]; page.on('pageerror', e => { errs.push(e.message); console.log('[pageerror]', e.message); });
await page.route('https://cdn.jsdelivr.net/npm/three@0.170.0/**', async r => { const u=new URL(r.request().url()); await r.fulfill({status:200,contentType:'application/javascript',body:fs.readFileSync(path.join('/home/claude/robot/node_modules/three',u.pathname.split('/three@0.170.0/')[1]))}); });
await page.goto('file://'+FILE+'?test'); await page.waitForFunction(() => window.__T && window.__T.ready);
fs.mkdirSync(OUT,{recursive:true});
const shots=await page.evaluate(({NODE,VIEWS,DIST,LOOKY,UNLOCK})=>{ const T=window.__T, THREE=T.THREE, G=T.GEAR; T.openShop(); T.openGear(); T.setRender(true); for(const k of UNLOCK.split(',')) if(k){ T.CREDIT.n+=100; T.skillUnlock(k,1); }
  for(let i=0;i<10;i++) T.frame(1/60); const bot=G.bot, nd=bot.nodes[NODE]; const keep=new Set(); nd.traverse(o=>keep.add(o)); bot.root.traverse(o=>{ if(o.isMesh&&!keep.has(o)) o.visible=false; });
  G.scene.updateMatrixWorld(true); const c=G.cam, out=[], s=NODE.endsWith('L')?1:-1, look=nd.localToWorld(new THREE.Vector3(0,LOOKY,0));
  const dirs={in:[-s,0,0], out:[s,0,0], front:[0,0,1], back:[0,0,-1], inf:[-s*0.7,0,0.7], inb:[-s*0.7,0,-0.7]};
  for(const v of VIEWS){ const d=new THREE.Vector3(...dirs[v]); const p=nd.localToWorld(new THREE.Vector3(0,LOOKY,0).addScaledVector(d,DIST)); c.position.copy(p); c.up.set(0,1,0); c.lookAt(look); c.clearViewOffset(); c.aspect=1; c.updateProjectionMatrix();
    const rp=T.composer?null:null; T.renderer.setSize(480,480,false); G.off=0; const rr=T.renderGearStatic?T.renderGearStatic():null; T.renderer.render(G.scene,c); out.push(T.renderer.domElement.toDataURL('image/jpeg',0.88)); }
  return out; },{NODE,VIEWS,DIST,LOOKY,UNLOCK});
shots.forEach((u,i)=>fs.writeFileSync(path.join(OUT,`${NODE}_${VIEWS[i]}.jpg`),Buffer.from(u.split(',')[1],'base64')));
console.log('errors',errs.length); await browser.close();

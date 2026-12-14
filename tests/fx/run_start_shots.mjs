// 서 있다가 달리기 시작하는 순간 (옆에서): 프레임마다 그림 + 두 발 다 뜬 프레임 표시
import { chromium } from 'playwright'; import fs from 'fs'; import path from 'path';
const FILE=process.argv[2], out=process.argv[3], frames=JSON.parse(process.argv[4]); fs.rmSync(out,{recursive:true,force:true}); fs.mkdirSync(out,{recursive:true});
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'] });
const page = await browser.newPage({ viewport: {width:640,height:480} });
page.on('pageerror', e => console.log('[pageerror]', e.message));
await page.route('https://cdn.jsdelivr.net/npm/three@0.170.0/**', async r => { const u=new URL(r.request().url()); await r.fulfill({status:200,contentType:'application/javascript',body:fs.readFileSync(path.join('/home/claude/robot/node_modules/three',u.pathname.replace('/npm/three@0.170.0/','')))}); });
await page.goto('file://'+path.resolve(FILE)+'?test'); await page.waitForFunction(() => window.__T && window.__T.ready);
await page.evaluate(()=>{ document.querySelectorAll('#top,#viewSw,#camSw,#dumSw,#keys,#toast,#pad,#bJump,#bAtk,#heads,#hint').forEach(e=>e.style.display='none'); });
const r=await page.evaluate((frames)=>{ const T=window.__T, V=T.V; T.setRender(false); T.setView('play'); T.ctl.hold=true; T.ctl.live=true; if(T.setDummy) T.setDummy(false); T.resetAll(); T.STAM.run=0; for(let i=0;i<175;i++) T.frame(1/60);
  const N=T.robot.nodes, sole=n=>Math.min(n.localToWorld(new V(0,-0.15,-0.085)).y, n.localToWorld(new V(0,-0.15,0.158)).y, n.localToWorld(new V(0,-0.15,0.03)).y);
  const want=new Set(frames), imgs=[], last=Math.max(...frames); let cam=null;
  Object.assign(T.ctl,{my:1,run:true});
  for(let f=0; f<=last; f++){ if(f===18) Object.assign(T.ctl,{my:0,run:false}); T.frame(1/60);
    if(want.has(f)){ T.scene.updateMatrixWorld(true); const p=T.robot.motion.p; if(!cam) cam=p.clone();
      T.camera.position.set(cam.x-3.0,1.0,p.z+0.25); T.camera.up.set(0,1,0); T.camera.lookAt(cam.x,0.75,p.z+0.25); T.camera.updateMatrixWorld(); T.render();
      const yl=sole(N.footL), yr=sole(N.footR); imgs.push([f, yl>0.015&&yr>0.015, T.renderer.domElement.toDataURL('image/jpeg',0.9)]); } }
  return imgs; },frames);
for(const [f,air,d] of r) fs.writeFileSync(path.join(out,`f${String(f).padStart(3,'0')}${air?'_air':''}.jpg`),Buffer.from(d.split(',')[1],'base64'));
console.log(r.map(([f,a])=>f+(a?'▲':'')).join(' ')); await browser.close();

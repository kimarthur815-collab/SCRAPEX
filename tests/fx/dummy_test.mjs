// 연습 로봇 시험: 앞으로 걸어가 여러 방향으로 베고, 장갑판이 떨어지는지·잘리는지·다시 서는지
import { chromium } from 'playwright'; import fs from 'fs'; import path from 'path';
const out=process.argv[2]||'dumtest'; fs.rmSync(out,{recursive:true,force:true}); fs.mkdirSync(out,{recursive:true});
const plan=JSON.parse(process.argv[3]||'[]');
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'] });
const page = await browser.newPage({ viewport: {width:800,height:500} });
const errs=[]; page.on('pageerror', e => { errs.push(e.message); console.log('[pageerror]', e.message); }); page.on('console', m => { if(m.type()==='error') errs.push(m.text().slice(0,200)); });
await page.route('https://cdn.jsdelivr.net/npm/three@0.170.0/**', async r => { const u=new URL(r.request().url()); await r.fulfill({status:200,contentType:'application/javascript',body:fs.readFileSync(path.join('/home/claude/robot/node_modules/three',u.pathname.replace('/npm/three@0.170.0/','')))}); });
await page.route('https://cdn.jsdelivr.net/npm/@fontsource/**', async r => { const u=new URL(r.request().url()), f=path.join('/home/claude/fonts/node_modules/@fontsource',u.pathname.split('/@fontsource/')[1].replace(/^([^/]+)@[^/]+/,'$1')); await r.fulfill({status:200,contentType:f.endsWith('.css')?'text/css':'font/woff2',body:fs.readFileSync(f)}); });   // 87: 인게임 글꼴도 로컬에서
await page.goto('file://'+path.resolve('robot.html')+'?test'); await page.waitForFunction(() => window.__T && window.__T.ready);
await page.evaluate(()=>{ document.querySelectorAll('#top,#viewSw,#camSw,#dumSw,#keys,#pad,#bJump,#bAtk,#heads,#hint').forEach(e=>e.style.display='none'); });
let shot=0;
for(const st of plan){
  const r=await page.evaluate((st)=>{ const T=window.__T, V=T.V;
    if(st.reset){ T.setRender(false); T.setView('play'); T.ctl.hold=true; T.ctl.live=true; T.resetAll(); for(let i=0;i<175;i++) T.frame(1/60); }
    if(st.ctl) Object.assign(T.ctl,st.ctl); if(st.setcam) window.__CAM=st.setcam;
    const log=[]; let ms=0;
    for(let f=0;f<(st.n||1);f++){ if(st.atk&&f%(st.every||40)===0) T.ctl.atkQ={x:st.atk[0],y:st.atk[1]}; if(st.key==='R'&&f===0) T.spawnDummy();
      const pl=T.physics.bodies.length, t0=performance.now(); T.frame(1/60); const dt=performance.now()-t0; if(dt>ms) ms=dt;
      const A=T.motion.atk; if(A&&A.hit&&!A._lg){ A._lg=1; log.push(`f${f} ${A.hit} bodies ${pl}->${T.physics.bodies.length} ${(window.__lastSliceMs||0).toFixed(0)}ms`); } }
    const D=T.dummy, N=D&&D.nodes, me=T.robot.motion.p;
    const info={dummy:!!D, mode:D&&D.motion.mode, plates:D?D.plates.filter(p=>p.parent&&!p.userData.detached&&p.userData.kind==='plate').length:0, bodies:T.physics.bodies.length, wires:T.wires.list.length, dist:D?+Math.hypot(D.motion.p.x-me.x,D.motion.p.z-me.z).toFixed(2):null, maxFrameMs:+ms.toFixed(0), stam:+T.core.st.toFixed(0)};
    let img=null; if(st.shot){ const keep=T.camera.position.clone(), kq=T.camera.quaternion.clone(); const cam=st.cam||window.__CAM;
      if(cam){ const R=T.robot; T.camera.position.copy(R.root.localToWorld(new V(...cam[0]))); T.camera.up.set(0,1,0); T.camera.lookAt(R.root.localToWorld(new V(...cam[1]))); T.camera.updateMatrixWorld(); }
      T.render(); img=T.renderer.domElement.toDataURL('image/jpeg',0.88); T.camera.position.copy(keep); T.camera.quaternion.copy(kq); T.camera.updateMatrixWorld(); }
    return {log,info,img}; },st);
  console.log(st.label, JSON.stringify(r.info), r.log.join(' | '));
  if(r.img){ fs.writeFileSync(path.join(out,`${String(shot).padStart(2,'0')}_${st.label}.jpg`),Buffer.from(r.img.split(',')[1],'base64')); shot++; }
}
console.log('errors',errs.length); await browser.close();

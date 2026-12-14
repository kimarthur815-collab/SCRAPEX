// 빠르기 비교 영상: 걷기 1.5초 → 달리기 2초 (옆에서 따라가는 카메라, 바닥 격자가 지나가는 빠르기로 보임)
import { chromium } from 'playwright'; import fs from 'fs'; import path from 'path';
const FILE=process.argv[2], out=process.argv[3]; fs.rmSync(out,{recursive:true,force:true}); fs.mkdirSync(out,{recursive:true});
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'] });
const page = await browser.newPage({ viewport: {width:640,height:400} });
page.on('pageerror', e => console.log('[pageerror]', e.message));
await page.route('https://cdn.jsdelivr.net/npm/three@0.170.0/**', async r => { const u=new URL(r.request().url()); await r.fulfill({status:200,contentType:'application/javascript',body:fs.readFileSync(path.join('/home/claude/robot/node_modules/three',u.pathname.replace('/npm/three@0.170.0/','')))}); });
await page.goto('file://'+path.resolve(FILE)+'?test'); await page.waitForFunction(() => window.__T && window.__T.ready);
await page.evaluate(()=>{ document.querySelectorAll('#top,#viewSw,#camSw,#dumSw,#keys,#toast,#pad,#bJump,#bAtk,#heads,#hint').forEach(e=>e.style.display='none');
  const T=window.__T; T.setRender(false); T.setView('play'); T.ctl.hold=true; T.ctl.live=true; if(T.setDummy) T.setDummy(false); T.resetAll(); T.STAM.run=0; for(let i=0;i<175;i++) T.frame(1/60); window.__cz=null; });
const N=126; const info=[];
for(let k=0;k<N;k++){
  const r=await page.evaluate((k)=>{ const T=window.__T, V=T.V;
    for(let i=0;i<2;i++){ const f=k*2+i; if(f===6) Object.assign(T.ctl,{my:1}); if(f===96) Object.assign(T.ctl,{my:1,run:true}); if(f===216) Object.assign(T.ctl,{my:0,run:false}); T.frame(1/60); }
    const p=T.robot.motion.p; if(window.__cz===null) window.__cz=p.z; const cz=window.__cz+(p.z-window.__cz)*1;   // 카메라는 로봇을 옆에서 따라감
    T.camera.position.set(p.x-4.2,1.25,cz+0.2); T.camera.up.set(0,1,0); T.camera.lookAt(p.x,0.85,cz+0.2); T.camera.updateMatrixWorld(); T.render();
    return {img:T.renderer.domElement.toDataURL('image/jpeg',0.88), v:T.robot.motion.v.length()}; },k);
  fs.writeFileSync(path.join(out,`${String(k).padStart(4,'0')}.jpg`),Buffer.from(r.img.split(',')[1],'base64')); info.push(r.v.toFixed(2));
}
fs.writeFileSync(path.join(out,'v.txt'),info.join('\n')); console.log('done',N); await browser.close();

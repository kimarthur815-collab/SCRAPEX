// 연습 로봇 영상: 다가가서 여러 번 베기 → 장갑판이 떨어지고 검은 부분이 잘림 → 쓰러지면 3초 뒤 새로
import { chromium } from 'playwright'; import fs from 'fs'; import path from 'path';
const out=process.argv[2]||'dumfilm'; fs.rmSync(out,{recursive:true,force:true}); fs.mkdirSync(out,{recursive:true});
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'] });
const page = await browser.newPage({ viewport: {width:960,height:540} });
const errs=[]; page.on('pageerror', e => { errs.push(e.message); console.log('[pageerror]', e.message); });
await page.route('https://cdn.jsdelivr.net/npm/three@0.170.0/**', async r => { const u=new URL(r.request().url()); await r.fulfill({status:200,contentType:'application/javascript',body:fs.readFileSync(path.join('/home/claude/robot/node_modules/three',u.pathname.replace('/npm/three@0.170.0/','')))}); });
await page.goto('file://'+path.resolve('robot.html')+'?test'); await page.waitForFunction(() => window.__T && window.__T.ready);
await page.evaluate(()=>{ document.querySelectorAll('#top,#viewSw,#camSw,#dumSw,#keys,#toast,#pad,#bJump,#bAtk,#heads,#hint').forEach(e=>e.style.display='none');
  const T=window.__T; T.setRender(false); T.setView('play'); T.ctl.hold=true; T.ctl.live=true; T.resetAll(); for(let i=0;i<175;i++) T.frame(1/60); window.__F=0; window.__down=null; });
const presses={0:[0,0],40:[0,-1],80:[0,1],120:[0,0],160:[0,-1],200:[0,0],240:[0,-1],280:[0,1],320:[0,0],360:[0,-1],400:[0,0]};
let idx=0; const total=1080, every=3;
for(let f=0; f<total; f+=every){
  const r=await page.evaluate(([f,every,presses])=>{ const T=window.__T, V=T.V, res=[];
    for(let k=0;k<every;k++){ const g=f+k;
      if(g===20) Object.assign(T.ctl,{my:1}); if(g===74) Object.assign(T.ctl,{my:0});
      const a=g-100; if(a>=0&&presses[a]) T.ctl.atkQ={x:presses[a][0],y:presses[a][1]};
      T.frame(1/60); }
    const R=T.robot, keep=T.camera.position.clone(), kq=T.camera.quaternion.clone();
    T.camera.position.copy(R.root.localToWorld(new V(-3.6,1.55,0.95))); T.camera.up.set(0,1,0); T.camera.lookAt(R.root.localToWorld(new V(0,1.0,0.95))); T.camera.updateMatrixWorld(); T.render(); res.push(T.renderer.domElement.toDataURL('image/jpeg',0.88));
    T.camera.position.copy(keep); T.camera.quaternion.copy(kq); T.camera.updateMatrixWorld(); T.render(); res.push(T.renderer.domElement.toDataURL('image/jpeg',0.88));
    const D=T.dummy; return {res, st:`f${f} mode=${D?D.motion.mode:'-'} stam=${T.core.st.toFixed(0)} atk=${T.motion.atk?T.motion.atk.ph:'-'}`}; },[f,every,presses]);
  const nm=String(idx).padStart(4,'0'); fs.writeFileSync(path.join(out,`${nm}_s.jpg`),Buffer.from(r.res[0].split(',')[1],'base64')); fs.writeFileSync(path.join(out,`${nm}_g.jpg`),Buffer.from(r.res[1].split(',')[1],'base64'));
  if(f%90===0) console.log(r.st); idx++;
}
console.log('frames',idx,'errors',errs.length); await browser.close();

// 쿨타임·스테미나 그림: 등 뒤 코어 링이 베기마다 줄고, 모자라면 빨갛게 깜빡
import { chromium } from 'playwright'; import fs from 'fs'; import path from 'path';
const out=process.argv[2]||'cdshots'; fs.rmSync(out,{recursive:true,force:true}); fs.mkdirSync(out,{recursive:true});
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'] });
const page = await browser.newPage({ viewport: {width:640,height:480} });
page.on('pageerror', e => console.log('[pageerror]', e.message));
await page.route('https://cdn.jsdelivr.net/npm/three@0.170.0/**', async r => { const u=new URL(r.request().url()); await r.fulfill({status:200,contentType:'application/javascript',body:fs.readFileSync(path.join('/home/claude/robot/node_modules/three',u.pathname.replace('/npm/three@0.170.0/','')))}); });
await page.goto('file://'+path.resolve('robot.html')+'?test'); await page.waitForFunction(() => window.__T && window.__T.ready);
await page.evaluate(()=>{ document.querySelectorAll('#top,#viewSw,#camSw,#keys,#toast,#pad,#bJump,#bAtk,#heads,#hint').forEach(e=>e.style.display='none'); });
const shots=JSON.parse(process.argv[3]);   // [[프레임, 이름], ...] — 0.1초마다 H를 누르며 진행
const res=await page.evaluate((shots)=>{ const T=window.__T, V=T.V; T.setRender(false); T.setView('play'); T.ctl.hold=true; T.ctl.live=true; T.resetAll(); for(let i=0;i<175;i++) T.frame(1/60);
  const want=new Map(shots.map(([f,n])=>[f,n])), last=Math.max(...shots.map(s=>s[0])), imgs=[], info=[];
  for(let f=-1; f<=last; f++){ if(f>=0){ if(f%6===0&&f<=400) T.ctl.atkQ={x:0,y:0}; T.frame(1/60); }
    if(want.has(f)){ const R=T.robot, keep=T.camera.position.clone(), kq=T.camera.quaternion.clone(), res=[];
      T.render(); res.push(T.renderer.domElement.toDataURL('image/jpeg',0.92));   // 게임 화면
      T.camera.position.copy(R.nodes.chest.localToWorld(new V(0.05,0.12,-0.75))); T.camera.up.set(0,1,0); T.camera.lookAt(R.nodes.chest.localToWorld(new V(0,0.05,-0.1))); T.camera.updateMatrixWorld(); T.render(); res.push(T.renderer.domElement.toDataURL('image/jpeg',0.92));
      T.camera.position.copy(keep); T.camera.quaternion.copy(kq); T.camera.updateMatrixWorld();
      imgs.push([want.get(f),res]); info.push(`${want.get(f)} f${f} 스테미나=${T.core.st.toFixed(0)} 경고=${T.robot.rx.U.uWarn.value.toFixed(2)} 베기=${T.motion.atk?T.motion.atk.ph:'-'} 횟수=${T.motion.atkN}`); } }
  return {imgs,info}; },shots);
for(const [n,r] of res.imgs) r.forEach((d,c)=>fs.writeFileSync(path.join(out,`${n}_c${c}.jpg`),Buffer.from(d.split(',')[1],'base64')));
console.log(res.info.join('\n')); await browser.close();

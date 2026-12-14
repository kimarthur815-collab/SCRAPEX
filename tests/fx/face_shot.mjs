// 얼굴 가까이 그림: 나 · 연습 로봇 · AI(쉬움·보통·어려움) — 머리 앞에서 (OUT 폴더에 jpg)
import { chromium } from 'playwright'; import fs from 'fs'; import path from 'path';
const FILE=process.env.FILE||'/home/claude/robot/robot.html', OUT=process.env.OUT||'/tmp/face';
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'] });
const page=await browser.newPage({ viewport:{width:360,height:360} }); const errs=[]; page.on('pageerror', e => { errs.push(e.message); console.log('[pageerror]', e.message); });
await page.route('https://cdn.jsdelivr.net/npm/three@0.170.0/**', async r => { const u=new URL(r.request().url()); await r.fulfill({status:200,contentType:'application/javascript',body:fs.readFileSync(path.join('/home/claude/robot/node_modules/three',u.pathname.split('/three@0.170.0/')[1]))}); });
await page.goto('file://'+FILE+'?test'); await page.waitForFunction(() => window.__T && window.__T.ready);
await page.evaluate(()=>document.querySelectorAll('#top,#viewSw,#camSw,#dumSw,#keys,#toast,#pad,#bJump,#bAtk,#bBlk,#heads,#hint,#hud,#banner,#menu,#bFull').forEach(e=>e.style.display='none'));
const shots=[];
for(const [mode,who] of [['practice','나'],['practice','연습'],['easy','AI쉬움'],['hard','AI어려움']]){
  const r=await page.evaluate(([mode,who])=>{ const T=window.__T, C=T.ctl, V=T.V; T.setRender(false); C.hold=true; if(mode==='practice') T.startPractice(); else T.startMatch(mode); for(let i=0;i<240;i++) T.frame(1/60);
    const R=who==='나'?T.robot:T.dummy; if(!R) return null; const hd=R.nodes.head; hd.updateMatrixWorld(true); const c=hd.localToWorld(new V(0,0.11,0)), f=new V(0,0,1).transformDirection(hd.matrixWorld);
    const cam=T.camera; cam.position.copy(c).addScaledVector(f,0.55).add(new V(0,0.03,0)); cam.fov=30; cam.updateProjectionMatrix(); cam.lookAt(c); cam.updateMatrixWorld(); T.render(); return T.renderer.domElement.toDataURL('image/jpeg',0.9); },[mode,who]);
  if(r) shots.push([who,r]); }
fs.mkdirSync(OUT,{recursive:true}); shots.forEach(([n,u],i)=>fs.writeFileSync(path.join(OUT,i+'_'+n+'.jpg'),Buffer.from(u.split(',')[1],'base64'))); console.log('shots',shots.length,'errors',errs.length); await browser.close();

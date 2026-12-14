// 칼 뽑기 동안 칼이 오른 팔뚝을 뚫는 곳: 칼의 어느 부분인지
import { chromium } from 'playwright'; import fs from 'fs'; import path from 'path';
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'] });
const page=await browser.newPage({ viewport:{width:480,height:480} }); page.on('pageerror', e => console.log('[pageerror]', e.message));
await page.route('https://cdn.jsdelivr.net/npm/three@0.170.0/**', async r => { const u=new URL(r.request().url()); await r.fulfill({status:200,contentType:'application/javascript',body:fs.readFileSync(path.join('/home/claude/robot/node_modules/three',u.pathname.replace('/npm/three@0.170.0/','')))}); });
await page.goto('file://'+path.resolve('robot.html')+'?test'); await page.waitForFunction(() => window.__T && window.__T.ready);
await page.addScriptTag({path:'fx/clip.js'});
await page.evaluate(()=>document.querySelectorAll('#top,#viewSw,#camSw,#dumSw,#keys,#toast,#pad,#bJump,#bAtk,#bBlk,#heads,#hint,#hud,#banner,#menu').forEach(e=>e.style.display='none'));
const r=await page.evaluate(()=>{ const T=window.__T, C=T.ctl, V=T.V; T.setRender(false); C.hold=true; T.startPractice(); T.setDummy(false); Object.assign(C,{mx:0,my:0,atkQ:null,blk:false,crouch:false,chg:false,chgRel:false,yaw:0,live:true});
  const cs=[CLIP.build(T.robot,'나')]; const out=[]; let best=null;
  for(let i=0;i<180;i++){ T.frame(1/60); const ck=CLIP.check(cs,{min:0.004,held:R=>Object.entries(R.motion.grip||{}).filter(([k,v])=>v).map(([k])=>'hand'+k)}); const k=ck.sword['나:칼>나:forearmR'];
    if(k){ const K=T.robot.katana.g, loc=K.worldToLocal(new V(...k.p)); out.push(`f${i} ${T.motion.draw.ph} ${(k.d*100).toFixed(1)}cm 칼 기준 y=${loc.y.toFixed(3)}`); if(!best||k.d>best.d) best={i,d:k.d,p:k.p}; } }
  let img=null; if(best){ T.startPractice(); T.setDummy(false); for(let i=0;i<=best.i;i++) T.frame(1/60); const cam=T.camera, c=new V(...best.p); cam.position.set(c.x+0.5,c.y+0.2,c.z+0.5); cam.fov=40; cam.updateProjectionMatrix(); cam.lookAt(c); cam.updateMatrixWorld(); T.render(); img=T.renderer.domElement.toDataURL('image/jpeg',0.85); }
  return {out,img}; });
console.log(r.out.join('\n')); if(r.img) fs.writeFileSync('/tmp/draw_dbg.jpg',Buffer.from(r.img.split(',')[1],'base64')); await browser.close();

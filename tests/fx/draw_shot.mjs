// 칼 뽑기 f프레임에서 오른손 가까이 두 방향 사진
import { chromium } from 'playwright'; import fs from 'fs'; import path from 'path';
const FILE=process.env.FILE||'/home/claude/robot/robot.html', F=+(process.argv[2]||131), OUT=process.argv[3]||'/tmp/drawshot';
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'] });
const page=await browser.newPage({ viewport:{width:360,height:360} }); page.on('pageerror', e => console.log('[pageerror]', e.message));
await page.addInitScript(()=>{ let s=12345; Math.random=()=>{ s=(s*1103515245+12345)&0x7fffffff; return s/0x80000000; }; });
await page.route('https://cdn.jsdelivr.net/npm/three@0.170.0/**', async r => { const u=new URL(r.request().url()); await r.fulfill({status:200,contentType:'application/javascript',body:fs.readFileSync(path.join('/home/claude/robot/node_modules/three',u.pathname.replace('/npm/three@0.170.0/','')))}); });
await page.goto('file://'+FILE+'?test'); await page.waitForFunction(() => window.__T && window.__T.ready);
await page.evaluate(()=>document.querySelectorAll('#top,#viewSw,#camSw,#dumSw,#keys,#toast,#pad,#bJump,#bAtk,#bBlk,#heads,#hint,#hud,#banner,#menu').forEach(e=>e.style.display='none'));
const shots=await page.evaluate((F)=>{ const T=window.__T, C=T.ctl, V=T.V, out=[]; T.setRender(false); C.hold=true; T.setDummy(false); T.startPractice(); Object.assign(C,{mx:0,my:0,run:false,jumpQ:false,atkQ:null,blk:false,crouch:false,chg:false,chgRel:false,yaw:0,live:true});
  for(let i=0;i<=F;i++) T.frame(1/60); const R=T.robot, M=T.motion, h=R.nodes.handR.getWorldPosition(new V()), cam=T.camera;
  for(const a of [M.yaw-Math.PI/2+0.3, M.yaw-Math.PI*0.85]){ cam.position.set(h.x+Math.sin(a)*0.55,h.y+0.05,h.z+Math.cos(a)*0.55); cam.fov=50; cam.updateProjectionMatrix(); cam.up.set(0,1,0); cam.lookAt(h.x,h.y-0.08,h.z); cam.updateMatrixWorld(); T.render(); out.push(T.renderer.domElement.toDataURL('image/jpeg',0.85)); }
  return out; },F);
shots.forEach((u,i)=>fs.writeFileSync(`${OUT}_${i}.jpg`,Buffer.from(u.split(',')[1],'base64'))); await browser.close();

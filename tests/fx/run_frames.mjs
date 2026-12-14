// 게임 속 걷기 → 칼 들고 뛰기(나루토) 전환: 나루토 정도가 0 · ⅓ · ⅔ · 1 쯤인 순간을 로봇 기준 카메라로 찍는다
import { chromium } from 'playwright'; import fs from 'fs'; import path from 'path';
const out=process.argv[2]||'runframes'; const cams=JSON.parse(process.argv[3]); fs.mkdirSync(out,{recursive:true});
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'] });
const page = await browser.newPage({ viewport: {width:520,height:560} });
page.on('pageerror', e => console.log('[pageerror]', e.message));
await page.route('https://cdn.jsdelivr.net/npm/three@0.170.0/**', async r => { const u=new URL(r.request().url()); await r.fulfill({status:200,contentType:'application/javascript',body:fs.readFileSync(path.join('/home/claude/robot/node_modules/three',u.pathname.replace('/npm/three@0.170.0/','')))}); });
await page.goto('file://'+path.resolve('robot.html')+'?test'); await page.waitForFunction(() => window.__T && window.__T.ready);
const res=await page.evaluate((cams)=>{ document.querySelectorAll('#top,#viewSw,#camSw,#keys,#toast,#pad,#bJump,#heads,#hint').forEach(e=>e.style.display='none');
  const T=window.__T, V=T.V; T.setRender(false); T.setView('inspect'); T.ctl.hold=true; T.ctl.live=true; T.resetAll(); T.STAM.run=0;
  for(let i=0;i<170;i++) T.frame(1/60);
  Object.assign(T.ctl,{my:1,run:false}); for(let i=0;i<60;i++) T.frame(1/60);
  const shots=[], want=[0,0.33,0.67,0.97]; let wi=0;
  const snap=(tag)=>{ const R=T.robot, imgs=[]; for(const [c,tg] of cams){ T.camera.position.copy(R.root.localToWorld(new V(...c))); T.camera.up.set(0,1,0); T.camera.lookAt(R.root.localToWorld(new V(...tg))); T.camera.updateMatrixWorld(); T.render(); imgs.push(T.renderer.domElement.toDataURL('image/jpeg',0.92)); } shots.push({tag, nw:+T.motion.nw.toFixed(2), imgs}); };
  snap('walk'); wi=1;
  Object.assign(T.ctl,{my:1,run:true});
  for(let i=0;i<120&&wi<want.length;i++){ T.frame(1/60); if(T.motion.nw>=want[wi]){ snap('n'+wi); wi++; } }
  for(let i=0;i<40;i++) T.frame(1/60); snap('run');
  return shots.map(s=>({tag:s.tag,nw:s.nw,imgs:s.imgs})); },cams);
for(const s of res){ s.imgs.forEach((d,i)=>fs.writeFileSync(path.join(out,`${s.tag}_c${i}.jpg`),Buffer.from(d.split(',')[1],'base64'))); console.log(s.tag,s.nw); }
await browser.close();

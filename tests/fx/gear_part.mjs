// 정비 화면에서 한 부위를 확대해 돌려 가며 그림 (옆 창 숨김 · 고른 부위 빛은 끔, GLOW=1이면 켬) — PART=head · YAWS=0,1.57,3.14,-1.57 · DIST=거리(없으면 자동) · OUT · UNLOCK=1이면 그 부위 1단계를 연 뒤
import { chromium } from 'playwright'; import fs from 'fs'; import path from 'path';
const FILE=process.env.FILE||'/home/claude/robot/robot.html', OUT=process.env.OUT||'/tmp/gpart', PART=process.env.PART||'head', YAWS=(process.env.YAWS||'0,1.57,3.14,-1.57').split(',').map(Number), DIST=process.env.DIST?+process.env.DIST:null, PITCH=+(process.env.PITCH||0);
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'] });
const page=await browser.newPage({ viewport:{width:640,height:480} }); const errs=[]; page.on('pageerror', e => { errs.push(e.message); console.log('[pageerror]', e.message); });
await page.route('https://cdn.jsdelivr.net/npm/three@0.170.0/**', async r => { const u=new URL(r.request().url()); await r.fulfill({status:200,contentType:'application/javascript',body:fs.readFileSync(path.join('/home/claude/robot/node_modules/three',u.pathname.split('/three@0.170.0/')[1]))}); });
await page.goto('file://'+FILE+'?test'); await page.waitForFunction(() => window.__T && window.__T.ready);
fs.mkdirSync(OUT,{recursive:true});
const shots=await page.evaluate(({PART,YAWS,DIST,PITCH,UNLOCK,process_noglow})=>{ const T=window.__T, G=T.GEAR; T.openShop(); T.openGear(); T.setRender(true);
  if(UNLOCK&&T.skillUnlock){ T.CREDIT.n+=100; T.skillUnlock(PART,1); }   // 82: 스킬은 크레딧으로
  T.gearSelect(PART); document.getElementById('gearPanel').style.visibility='hidden'; const out=[];
  for(const y of YAWS){ G.yaw=y; if(DIST) G.distT=DIST; G.offT=0; for(let i=0;i<90;i++) T.frame(1/60); if(PITCH){ const c=G.cam; c.position.y+=PITCH; c.lookAt(G.look); } if(process_noglow){ for(const id in G.mats){ const m=G.mats[id]; m.emissive.copy(m.userData.e0); m.emissiveIntensity=m.userData.ei0; } } T.renderGear(); out.push(T.renderer.domElement.toDataURL('image/jpeg',0.88)); }
  return out; },{PART,YAWS,DIST,PITCH,UNLOCK:!!process.env.UNLOCK,process_noglow:!process.env.GLOW});
shots.forEach((u,i)=>fs.writeFileSync(path.join(OUT,`${PART}_${i}.jpg`),Buffer.from(u.split(',')[1],'base64')));
console.log('errors',errs.length); await browser.close();

// 자세 몇 개를 옆·앞에서 찍어 봄: 앉아 막기, 앉아 모으기, 앉아 걷기
import { chromium } from 'playwright'; import fs from 'fs'; import path from 'path';
const FILE=process.env.FILE||'robot.html';
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'] });
const page=await browser.newPage({ viewport:{width:480,height:480} }); page.on('pageerror', e => console.log('[pageerror]', e.message));
await page.route('https://cdn.jsdelivr.net/npm/three@0.170.0/**', async r => { const u=new URL(r.request().url()); await r.fulfill({status:200,contentType:'application/javascript',body:fs.readFileSync(path.join('/home/claude/robot/node_modules/three',u.pathname.replace('/npm/three@0.170.0/','')))}); });
await page.goto('file://'+path.resolve(FILE)+'?test'); await page.waitForFunction(() => window.__T && window.__T.ready);
await page.addScriptTag({path:'fx/clip.js'});
await page.evaluate(()=>document.querySelectorAll('#top,#viewSw,#camSw,#dumSw,#keys,#toast,#pad,#bJump,#bAtk,#bBlk,#heads,#hint,#hud,#banner,#menu').forEach(e=>e.style.display='none'));
const poses=(process.env.POSES||'cblk,cchg,cwalk').split(',');
const r=await page.evaluate((poses)=>{ const T=window.__T, C=T.ctl, V=T.V; T.setRender(false); const out=[];
  for(const ps of poses){ C.hold=true; T.startPractice(); T.setDummy(false); Object.assign(C,{mx:0,my:0,atkQ:null,blk:false,crouch:false,chg:false,chgRel:false,yaw:0,live:true}); for(let i=0;i<200;i++) T.frame(1/60);
    if(ps==='cblk'){ C.crouch=true; C.blk=true; } if(ps==='cchg'){ C.crouch=true; C.chg=true; } if(ps==='cwalk'){ C.crouch=true; C.my=1; } if(ps==='blk'){ C.blk=true; } if(ps==='chg'){ C.chg=true; }
    for(let i=0;i<70;i++) T.frame(1/60);
    const cs=[CLIP.build(T.robot,'나')]; const ck=CLIP.check(cs,{min:0.004, held:R=>Object.entries(R.motion.grip||{}).filter(([k,v])=>v).map(([k])=>'hand'+k)});
    const top=Object.entries({...ck.self,...ck.sword}).sort((a,b)=>b[1].d-a[1].d).slice(0,4).map(([k,o])=>k+' '+(o.d*100).toFixed(1));
    const M=T.motion, cam=T.camera; const imgs=[];
    for(const a of [Math.PI/2, Math.PI*0.2]){ const c=new V(M.p.x,0.75,M.p.z), dir=new V(Math.sin(M.yaw+a),0.25,Math.cos(M.yaw+a)).normalize(); cam.position.copy(c).addScaledVector(dir,2.0); cam.fov=40; cam.updateProjectionMatrix(); cam.lookAt(c); cam.updateMatrixWorld(); T.render(); imgs.push(T.renderer.domElement.toDataURL('image/jpeg',0.85)); }
    out.push({ps,top,imgs}); }
  return out; },poses);
for(const o of r){ console.log(o.ps, o.top.join(' | ')); o.imgs.forEach((d,i)=>fs.writeFileSync(`/tmp/pp_${o.ps}_${i}.jpg`,Buffer.from(d.split(',')[1],'base64'))); }
await browser.close();

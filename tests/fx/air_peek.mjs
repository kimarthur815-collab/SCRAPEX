// 공중 내려베기 동작 그림: 옆에서 프레임마다 (서서 · 다리 없이)
import { chromium } from 'playwright'; import fs from 'fs'; import path from 'path';
const FILE=process.env.FILE||'robot.html', LEG=process.env.LEG==='none', OUT=process.env.OUT||'/tmp/airpk';
fs.rmSync(OUT,{recursive:true,force:true}); fs.mkdirSync(OUT,{recursive:true});
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'] });
const page=await browser.newPage({ viewport:{width:480,height:480} }); const errs=[]; page.on('pageerror', e => { errs.push(e.message); console.log('[pageerror]', e.message); });
await page.addInitScript(()=>{ let s=31; Math.random=()=>{ s=(s*1103515245+12345)&0x7fffffff; return s/0x80000000; }; });
await page.route('https://cdn.jsdelivr.net/npm/three@0.170.0/**', async r => { const u=new URL(r.request().url()); await r.fulfill({status:200,contentType:'application/javascript',body:fs.readFileSync(path.join('/home/claude/robot/node_modules/three',u.pathname.replace('/npm/three@0.170.0/','')))}); });
await page.goto('file://'+path.resolve(FILE)+'?test'); await page.waitForFunction(() => window.__T && window.__T.ready);
await page.evaluate(()=>{ document.querySelectorAll('#top,#viewSw,#camSw,#dumSw,#keys,#toast,#pad,#bJump,#bAtk,#bBlk,#heads,#hint,#hud,#banner,#menu').forEach(e=>e.style.display='none'); });
const shots=await page.evaluate(({LEG})=>{ const T=window.__T, C=T.ctl, V=T.V, out=[]; T.setRender(false);
  C.hold=true; T.setDummy(false); T.startPractice(); Object.assign(C,{mx:0,my:0,run:false,jumpQ:false,atkQ:null,blk:false,crouch:false,chg:false,chgRel:false,yaw:0,live:true}); for(let i=0;i<230;i++) T.frame(1/60);
  const M=T.motion, R=T.robot; if(LEG){ for(const S of ['L','R']) for(const ly of [-0.25,-0.2,-0.3]){ if(M.legState(R.legs[S])!=='ok') break; T.slashNode('thigh'+S,ly,[0,0,-1]); T.frame(1/60); } for(let i=0;i<150;i++) T.frame(1/60); for(const b of T.physics.bodies){ const o=b.obj; if(o){ o.position.x+=40; b.asleep=true; } } }
  R.core.st=100; const snap=(nm)=>{ const b=M.p, a=M.yaw+Math.PI/2, cam=T.camera; cam.position.set(b.x+Math.sin(a)*(LEG?3.0:4.3),LEG?0.8:1.3,b.z+Math.cos(a)*(LEG?3.0:4.3)); cam.fov=42; cam.updateProjectionMatrix(); cam.up.set(0,1,0); cam.lookAt(b.x+Math.sin(M.yaw)*0.5,LEG?0.45:1.2,b.z+Math.cos(M.yaw)*0.5); cam.updateMatrixWorld(); T.render(); out.push([nm,T.renderer.domElement.toDataURL('image/jpeg',0.88)]); };
  C.jumpQ=true; C.atkQ={x:0,y:0}; let k=0; for(let i=0;i<(LEG?85:62);i++){ T.frame(1/60); if(M.atk&&(i%3===0)) snap(String(k++).padStart(2,'0')+'_'+i); } for(let i=0;i<14;i++){ T.frame(1/60); if(i%4===0) snap(String(k++).padStart(2,'0')+'_end'+i); }
  return out; },{LEG});
for(const [n,u] of shots) fs.writeFileSync(path.join(OUT,n+'.jpg'),Buffer.from(u.split(',')[1],'base64'));
console.log('shots',shots.length,'errors',errs.length); await browser.close();

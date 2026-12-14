// 새 강공격: 모은 자세 + 휘두르는 동안 몇 장 (옆에서) + 자기 몸 겹침 검사
import { chromium } from 'playwright'; import fs from 'fs'; import path from 'path';
const FILE=process.env.FILE||'robot.html';
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'] });
const page=await browser.newPage({ viewport:{width:640,height:480} }); const errs=[]; page.on('pageerror', e => { errs.push(e.message); console.log('[pageerror]', e.message); });
await page.route('https://cdn.jsdelivr.net/npm/three@0.170.0/**', async r => { const u=new URL(r.request().url()); await r.fulfill({status:200,contentType:'application/javascript',body:fs.readFileSync(path.join('/home/claude/robot/node_modules/three',u.pathname.replace('/npm/three@0.170.0/','')))}); });
await page.goto('file://'+path.resolve(FILE)+'?test'); await page.waitForFunction(() => window.__T && window.__T.ready);
await page.addScriptTag({path:'fx/clip.js'});
await page.evaluate(()=>document.querySelectorAll('#top,#viewSw,#camSw,#dumSw,#keys,#toast,#pad,#bJump,#bAtk,#bBlk,#heads,#hint,#hud,#banner,#menu').forEach(e=>e.style.display='none'));
const r=await page.evaluate(()=>{ const T=window.__T, C=T.ctl, V=T.V; T.setRender(false); C.hold=true; T.startPractice(); T.setDummy(false); Object.assign(C,{mx:0,my:0,atkQ:null,blk:false,crouch:false,chg:false,chgRel:false,yaw:0,live:true}); for(let i=0;i<120;i++) T.frame(1/60);
  const cs=[CLIP.build(T.robot,'나')], held=R=>Object.entries(R.motion.grip||{}).filter(([k,v])=>v).map(([k])=>'hand'+k);
  const imgs=[], worst={}; const cam=T.camera;
  const shot=(ang)=>{ const M=T.motion, c=new V(M.p.x,1.15,M.p.z), dir=new V(Math.sin(M.yaw+ang),0.12,Math.cos(M.yaw+ang)).normalize(); cam.position.copy(c).addScaledVector(dir,2.6); cam.fov=40; cam.updateProjectionMatrix(); cam.lookAt(c); cam.updateMatrixWorld(); T.render(); imgs.push(T.renderer.domElement.toDataURL('image/jpeg',0.85)); };
  const chk=lab=>{ const r=CLIP.check(cs,{held,min:0.004}); for(const ty of ['self','sword']) for(const [k,o] of Object.entries(r[ty])) if(!worst[ty+' '+k]||o.d>worst[ty+' '+k].d) worst[ty+' '+k]={d:o.d,lab}; };
  C.chg=true; for(let i=0;i<100;i++){ T.frame(1/60); chk('모으기'); }
  shot(Math.PI/2); shot(Math.PI*1.25);
  C.chg=false; C.chgRel=true; for(let i=0;i<48;i++){ T.frame(1/60); chk('강공격'); if(i%3===2) shot(Math.PI/2); }
  return {imgs, worst:Object.entries(worst).sort((a,b)=>b[1].d-a[1].d).slice(0,10).map(([k,o])=>k+' '+(o.d*100).toFixed(1)+'cm '+o.lab)}; });
console.log(r.worst.join('\n')); r.imgs.forEach((d,i)=>fs.writeFileSync(`/tmp/s2_${String(i).padStart(2,'0')}.jpg`,Buffer.from(d.split(',')[1],'base64'))); console.log('imgs',r.imgs.length,'errors',errs.length); await browser.close();

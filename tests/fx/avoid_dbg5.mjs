import { chromium } from 'playwright'; import fs from 'fs'; import path from 'path';
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'] });
const page=await browser.newPage({ viewport:{width:640,height:360} }); page.on('pageerror', e => console.log('[pageerror]', e.message));
await page.route('https://cdn.jsdelivr.net/npm/three@0.170.0/**', async r => { const u=new URL(r.request().url()); await r.fulfill({status:200,contentType:'application/javascript',body:fs.readFileSync(path.join('/home/claude/robot/node_modules/three',u.pathname.replace('/npm/three@0.170.0/','')))}); });
await page.goto('file://'+path.resolve('robot.html')+'?test'); await page.waitForFunction(() => window.__T && window.__T.ready);
await page.addScriptTag({path:'fx/clip.js'});
const r=await page.evaluate(()=>{ const T=window.__T, C=T.ctl, V=T.V; T.setRender(false); C.hold=true; T.startPractice(); T.setDummy(false); Object.assign(C,{mx:0,my:0,atkQ:null,blk:false,crouch:false,chg:false,chgRel:false,yaw:0,live:true}); for(let i=0;i<200;i++) T.frame(1/60);
  const cs=[CLIP.build(T.robot,'나')]; C.crouch=true; for(let i=0;i<60;i++) T.frame(1/60); C.atkQ={x:1,y:0}; const out=[];
  for(let i=0;i<40;i++){ window.__AD=[]; T.frame(1/60); C.atkQ=null; const a=window.__AD; window.__AD=null; const ck=CLIP.check(cs,{min:0.004}); const k=ck.self['나:upperArmL>thighL']; out.push(`f${i} 검사기 ${k?(k.d*100).toFixed(1):'-'} · 피하기 ${JSON.stringify(a.filter(x=>x[0]==='L'))} atk ${T.motion.atk?T.motion.atk.mv&&'mv':'-'} hold ${JSON.stringify(T.motion.grip)}`); }
  return out; });
console.log(r.filter((x,i)=>i%3===0).join('\n')); await browser.close();

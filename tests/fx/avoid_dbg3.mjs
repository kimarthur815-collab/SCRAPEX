import { chromium } from 'playwright'; import fs from 'fs'; import path from 'path';
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'] });
const page=await browser.newPage({ viewport:{width:640,height:360} }); page.on('pageerror', e => console.log('[pageerror]', e.message));
await page.route('https://cdn.jsdelivr.net/npm/three@0.170.0/**', async r => { const u=new URL(r.request().url()); await r.fulfill({status:200,contentType:'application/javascript',body:fs.readFileSync(path.join('/home/claude/robot/node_modules/three',u.pathname.replace('/npm/three@0.170.0/','')))}); });
await page.goto('file://'+path.resolve('robot.html')+'?test'); await page.waitForFunction(() => window.__T && window.__T.ready);
const r=await page.evaluate(()=>{ const T=window.__T, C=T.ctl, V=T.V; T.setRender(false); C.hold=true; T.startPractice(); T.setDummy(false); Object.assign(C,{mx:0,my:0,atkQ:null,blk:false,crouch:false,chg:false,chgRel:false,yaw:0,live:true}); for(let i=0;i<120;i++) T.frame(1/60);
  C.mx=1; for(let i=0;i<20;i++) T.frame(1/60); window.__AD=[]; for(let i=0;i<6;i++) T.frame(1/60); const a=window.__AD; window.__AD=null;
  const R=T.robot, L=T.bfLive(R); return {ad:a.slice(0,30), names:L.map(b=>b.nm), pts:Object.fromEntries(Object.entries(T.BF.parts).map(([k,v])=>[k,v.pts.length/3]))}; });
console.log(JSON.stringify(r)); await browser.close();

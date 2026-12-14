import { chromium } from 'playwright'; import fs from 'fs'; import path from 'path';
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'] });
const page=await browser.newPage({ viewport:{width:640,height:360} }); page.on('pageerror', e => console.log('[pageerror]', e.message));
await page.route('https://cdn.jsdelivr.net/npm/three@0.170.0/**', async r => { const u=new URL(r.request().url()); await r.fulfill({status:200,contentType:'application/javascript',body:fs.readFileSync(path.join('/home/claude/robot/node_modules/three',u.pathname.replace('/npm/three@0.170.0/','')))}); });
await page.goto('file://'+path.resolve('robot.html')+'?test'); await page.waitForFunction(() => window.__T && window.__T.ready);
const r=await page.evaluate(()=>{ const T=window.__T, C=T.ctl; T.setRender(false); C.hold=true; T.startPractice(); T.setDummy(false); Object.assign(C,{mx:0,my:0,atkQ:null,blk:false,crouch:false,chg:false,chgRel:false,yaw:0,live:true}); for(let i=0;i<120;i++) T.frame(1/60);
  const M=T.motion, P=Object.getPrototypeOf(M); let calls=0, fixes=0, sw=0; const oa=P.armAvoid, os=P.swordAvoid;
  P.armAvoid=function(h,m){ calls++; const before=this.r.nodes.handL.getWorldPosition(new T.V()); oa.call(this,h,m); const after=this.r.nodes.handL.getWorldPosition(new T.V()); if(before.distanceTo(after)>1e-4) fixes++; };
  P.swordAvoid=function(a,b,c){ sw++; os.call(this,a,b,c); };
  const L=T.BF; const out=[];
  C.mx=1; for(let i=0;i<90;i++){ T.frame(1/60); }
  // 지금 손이 허벅지에 얼마나 들어가 있나 (게임 필드로)
  const R=T.robot; R.root.updateMatrixWorld(true);
  return {calls, fixes, sw, parts:Object.keys(T.BF.parts).length}; });
console.log(JSON.stringify(r)); await browser.close();

// 어깨 너머 카메라 + 연습 로봇에 부딪혀 막히는지: 걸어 들어가기·비스듬히 비껴가기·가까이서 베기 (게임 화면)
import { chromium } from 'playwright'; import fs from 'fs'; import path from 'path';
const out=process.argv[2]||'camblock'; fs.rmSync(out,{recursive:true,force:true}); fs.mkdirSync(out,{recursive:true});
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'] });
const page = await browser.newPage({ viewport: {width:960,height:540} });
const errs=[]; page.on('pageerror', e => { errs.push(e.message); console.log('[pageerror]', e.message); });
await page.route('https://cdn.jsdelivr.net/npm/three@0.170.0/**', async r => { const u=new URL(r.request().url()); await r.fulfill({status:200,contentType:'application/javascript',body:fs.readFileSync(path.join('/home/claude/robot/node_modules/three',u.pathname.replace('/npm/three@0.170.0/','')))}); });
await page.goto('file://'+path.resolve('robot.html')+'?test'); await page.waitForFunction(() => window.__T && window.__T.ready);
await page.evaluate(()=>{ document.querySelectorAll('#top,#viewSw,#camSw,#dumSw,#keys,#toast,#pad,#bJump,#bAtk,#heads,#hint').forEach(e=>e.style.display='none'); });
const steps=[['start',{},60],['walk in',{my:1},120],['keep pushing',{my:1},60],['slide right',{my:1,mx:1},60],['stop',{my:0,mx:0},40],['run in',{my:1,mx:-1,run:true},70],['stop2',{my:0,mx:0,run:false},40],['slash',{},1]];
for(const [lab,c,n] of steps){
  const r=await page.evaluate(([lab,c,n])=>{ const T=window.__T; if(lab==='start'){ T.setRender(false); T.setView('play'); T.ctl.hold=true; T.ctl.live=true; T.resetAll(); for(let i=0;i<175;i++) T.frame(1/60); }
    Object.assign(T.ctl,c); if(lab==='slash'){ T.ctl.atkQ={x:0,y:0}; for(let i=0;i<17;i++) T.frame(1/60); } else for(let i=0;i<n;i++) T.frame(1/60);
    const p=T.robot.motion.p, D=T.dummy.motion.p; T.render();
    return {d:+Math.hypot(p.x-D.x,p.z-D.z).toFixed(3), v:+T.robot.motion.v.length().toFixed(2), img:T.renderer.domElement.toDataURL('image/jpeg',0.88)}; },[lab,c,n]);
  console.log(lab.padEnd(13),'연습 로봇까지',r.d,'m · 속도',r.v);
  fs.writeFileSync(path.join(out,lab.replace(/ /g,'_')+'.jpg'),Buffer.from(r.img.split(',')[1],'base64'));
}
console.log('errors',errs.length); await browser.close();

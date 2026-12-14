import { chromium } from 'playwright'; import fs from 'fs'; import path from 'path';
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'] });
for(const n of (process.env.NS||'A,B,C,D').split(',')){
const page = await browser.newPage({ viewport: {width:960,height:540} });
page.on('pageerror', e => console.log('[pageerror]', e.message));
await page.route('https://cdn.jsdelivr.net/npm/three@0.170.0/**', async r => { const u=new URL(r.request().url()); await r.fulfill({status:200,contentType:'application/javascript',body:fs.readFileSync(path.join('/home/claude/robot/node_modules/three',u.pathname.replace('/npm/three@0.170.0/','')))}); });
await page.goto('file:///tmp/gold/'+n+'.html?test'); await page.waitForFunction(() => window.__T && window.__T.ready);
await page.evaluate(()=>{ document.querySelectorAll('#top,#viewSw,#camSw,#dumSw,#keys,#toast,#pad,#bJump,#bAtk,#bBlk,#heads,#hint,#hud,#banner,#menu').forEach(e=>e.style.display='none'); });
const out=[];
for(const c of [0.35,0.7,1.0]){
  const d=await page.evaluate((c)=>{ const T=window.__T; T.setRender(false); T.ctl.hold=true; T.ctl.live=true; T.startPractice(); T.resetAll(); for(let i=0;i<60;i++) T.frame(1/60);
    T.ctl.chg=true; let k=0; while(k<400){ T.frame(1/60); k++; if((T.motion.chgC||0)>=c-0.001) break; }
    for(let i=0;i<2;i++) T.frame(1/60);
    T.render(); return T.renderer.domElement.toDataURL('image/png'); },c);
  fs.writeFileSync(`/tmp/gold/${n}_${c}.png`,Buffer.from(d.split(',')[1],'base64'));
}
await page.close(); }
await browser.close();

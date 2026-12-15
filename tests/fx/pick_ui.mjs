import { chromium, devices } from 'playwright'; import fs from 'fs'; import path from 'path';
const out='fxpick_ui'; fs.mkdirSync(out,{recursive:true});
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'] });
async function run(name, ctxOpts, clicks){
  const ctx=await browser.newContext(ctxOpts); const page=await ctx.newPage(); const errs=[];
  page.on('pageerror', e => { errs.push(e.message); console.log(name,'[pageerror]', e.message); });
  page.on('console', m => { if(m.type()==='error') console.log(name,'[console.error]', m.text().slice(0,300)); });
  await page.route('https://cdn.jsdelivr.net/npm/three@0.170.0/**', async r => { const u=new URL(r.request().url()); await r.fulfill({status:200,contentType:'application/javascript',body:fs.readFileSync(path.join('/home/claude/robot/node_modules/three',u.pathname.replace('/npm/three@0.170.0/','')))}); });
await page.route('https://cdn.jsdelivr.net/npm/@fontsource/**', async r => { const u=new URL(r.request().url()), f=path.join('/home/claude/fonts/node_modules/@fontsource',u.pathname.split('/@fontsource/')[1].replace(/^([^/]+)@[^/]+/,'$1')); await r.fulfill({status:200,contentType:f.endsWith('.css')?'text/css':'font/woff2',body:fs.readFileSync(f)}); });   // 87: 인게임 글꼴도 로컬에서
  await page.goto('file://'+path.resolve('fxpick/index.html')); await page.waitForFunction(() => window.__T && window.__T.ready, null, {timeout:60000});
  for(const [sel,ph,shot] of clicks){
    if(sel) await page.click(sel);
    if(ph){ await page.waitForFunction((ph)=>window.__T.motion.draw.ph===ph, ph, {timeout:120000}); }
    if(shot) await page.screenshot({path:path.join(out,name+'_'+shot+'.jpg'), type:'jpeg', quality:85});
  }
  const st=await page.evaluate(()=>({style:window.__T.FX.style, ember:window.__T.FX.ember, speed:window.__T.FXPICK.speed, desc:document.getElementById('fxDesc').textContent}));
  console.log(name, JSON.stringify(st), 'errors', errs.length);
  await ctx.close();
}
await run('pc', {viewport:{width:1280,height:720}}, [[null,'settle','A_hit'],['#fxSt button[data-s="B"]','settle','B_hit'],['#fxOpt [data-e="blue"]',null,null],['#fxOpt [data-c="2"]','settle','B_blue_front']]);
await run('phone', {...devices['iPhone 13'], defaultBrowserType:undefined}, [[null,null,'layout'],['#fxSt button[data-s="D"]','settle','D_hit'],['#fxOpt [data-sp="0.25"]','slash','D_slow_slash']]);
await browser.close();

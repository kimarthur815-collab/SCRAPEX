// 74 정비 화면 (어두운 설계도): 상점 '다음' → 정비 화면 · 전체 · 부위를 실제로 눌러 확대(스킬 탭) · 다른 부위(부품 탭) 화면 · 끌어서 돌리기 · '← 상점' (OUT에 jpg)
import { chromium } from 'playwright'; import fs from 'fs'; import path from 'path';
const FILE=process.env.FILE||'/home/claude/robot/robot.html', OUT=process.env.OUT||'/tmp/gear', W=+(process.env.W||800), H=+(process.env.H||450), PICKS=(process.env.PICKS||'head,armL:part,sword').split(',');
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'] });
const page=await browser.newPage({ viewport:{width:W,height:H} }); const errs=[]; page.on('pageerror', e => { errs.push(e.message); console.log('[pageerror]', e.message); });
await page.route('https://cdn.jsdelivr.net/npm/three@0.170.0/**', async r => { const u=new URL(r.request().url()); await r.fulfill({status:200,contentType:'application/javascript',body:fs.readFileSync(path.join('/home/claude/robot/node_modules/three',u.pathname.split('/three@0.170.0/')[1]))}); });
await page.goto('file://'+FILE+'?test'); await page.waitForFunction(() => window.__T && window.__T.ready);
fs.mkdirSync(OUT,{recursive:true});
const run=async(n)=>page.evaluate(n=>{ const T=window.__T; T.setRender(true); for(let i=0;i<n;i++) T.frame(1/60); },n);
await page.evaluate(()=>window.__T.showMenu()); await page.click('#mMain button[data-go="shop"]'); await run(5);
await page.click('#shopNext'); await run(5);
console.log('gear open', JSON.stringify(await page.evaluate(()=>({on:window.__T.GEAR.on, shop:window.__T.SHOP.on, ov:!document.getElementById('gearOv').hidden}))));
{ const th='gear'; await run(70);
  await page.screenshot({path:path.join(OUT,th+'_0all.jpg'),quality:85});
  let i=1; for(const pk of PICKS){ const [part,tab]=pk.split(':');
    await page.evaluate(()=>window.__T.gearSelect(null)); await run(50);   // 전체로 돌아간 뒤
    const xy=await page.evaluate(part=>{ const T=window.__T, G=T.GEAR, THREE=T.THREE, b=new THREE.Box3(); for(const m of G.parts[part]) b.expandByObject(m); const c=b.getCenter(new THREE.Vector3());
      if(part==='sword') c.y+=0.15; if(part==='armL'||part==='armR') c.y-=0.05; const v=c.clone().project(G.cam); return {x:(v.x+1)/2*innerWidth, y:(1-v.y)/2*innerHeight}; },part);
    await page.mouse.click(xy.x,xy.y); await run(4);   // 진짜로 눌러서 고르기
    if(tab) await page.click(`.gpTabs button[data-t="${tab}"]`);
    await run(60); const sel=await page.evaluate(()=>window.__T.GEAR.sel);
    console.log(th, 'click', part, '→ sel', sel, 'name', await page.evaluate(()=>document.getElementById('gpName').textContent));
    await page.screenshot({path:path.join(OUT,`${th}_${i++}${part}.jpg`),quality:85});
    if(tab) await page.click('.gpTabs button[data-t="skill"]');
  }
}
// 끌어서 돌리기 · 빈 곳 누르면 전체 · '← 상점'
await page.evaluate(()=>window.__T.gearSelect(null)); await run(10);
const y0=await page.evaluate(()=>window.__T.GEAR.yaw); await page.mouse.move(150,300); await page.mouse.down(); await page.mouse.move(260,300,{steps:6}); await page.mouse.up(); await run(5);
console.log('drag yaw', y0.toFixed(2), '→', (await page.evaluate(()=>window.__T.GEAR.yaw)).toFixed(2), 'sel', await page.evaluate(()=>window.__T.GEAR.sel));
await page.click('#gearX'); await run(5);
console.log('back', JSON.stringify(await page.evaluate(()=>({gear:window.__T.GEAR.on, shop:window.__T.SHOP.on, shopOv:!document.getElementById('shopOv').hidden}))));
console.log('errors',errs.length); await browser.close();

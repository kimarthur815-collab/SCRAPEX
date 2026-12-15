// 상점 화면: 메뉴 '상점' 버튼 → 탁자 + 상점 로봇 · 숨쉬기/갸웃 여러 순간 · 돌아가기 (OUT 폴더에 jpg)
import { chromium } from 'playwright'; import fs from 'fs'; import path from 'path';
const FILE=process.env.FILE||'/home/claude/robot/robot.html', OUT=process.env.OUT||'/tmp/shop', W=+(process.env.W||800), H=+(process.env.H||450);
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'] });
const page=await browser.newPage({ viewport:{width:W,height:H} }); const errs=[]; page.on('pageerror', e => { errs.push(e.message); console.log('[pageerror]', e.message); });
await page.route('https://cdn.jsdelivr.net/npm/three@0.170.0/**', async r => { const u=new URL(r.request().url()); await r.fulfill({status:200,contentType:'application/javascript',body:fs.readFileSync(path.join('/home/claude/robot/node_modules/three',u.pathname.split('/three@0.170.0/')[1]))}); });
await page.goto('file://'+FILE+'?test'); await page.waitForFunction(() => window.__T && window.__T.ready);
fs.mkdirSync(OUT,{recursive:true});
// 1) 메뉴에서 '상점' 버튼 누르기
await page.evaluate(()=>{ window.__T.showMenu(); });
const btn=await page.$('#mMain button[data-go="shop"]'); console.log('shop button', !!btn, btn?await btn.textContent():'');
await btn.click();
const st=await page.evaluate(()=>({ on:window.__T.SHOP.on, ov:!document.getElementById('shopOv').hidden, menu:!document.getElementById('menu').hidden }));
console.log('after click', JSON.stringify(st));
// 2) 여러 순간 그림 (숨쉬기·갸웃·깜박)
const CAMS=(process.env.CAMS||'main').split(',');
for(const [i,t] of [[0,0.5],[1,1.9],[2,3.9]]){
  const u=await page.evaluate(([t,cams])=>{ const T=window.__T, S=T.SHOP; const out=[];
    while(S.t<t) T.frame(1/60);
    for(const c of cams){ const cam=S.cam, p0=cam.position.clone(), q0=cam.quaternion.clone(), X=S.x||0, hid=[];
      if(c==='close'){ cam.position.set(X+0.35,1.62,1.05); cam.lookAt(X,1.47,-0.25); }
      if(c==='side'){ cam.position.set(X+2.0,1.55,0.9); cam.lookAt(X,1.25,-0.2); }
      if(c==='high'){ cam.position.set(0,2.5,1.8); cam.lookAt(0,1.0,0); }
      if(c==='face'){ cam.position.set(X,2.0,0.55); cam.lookAt(X,1.96,-0.35); }
      if(c==='q'){ cam.position.set(X+0.6,2.06,0.3); cam.lookAt(X,1.95,-0.33); }
      if(c==='prof'){ cam.position.set(X+1.1,1.95,-0.3); cam.lookAt(X,1.9,-0.33); }
      if(c==='neck'){ cam.position.set(X+0.2,1.78,0.45); cam.lookAt(X,1.74,-0.42); }
      if(c==='neckb'){ cam.position.set(X+0.5,1.92,-1.05); cam.lookAt(X,1.76,-0.45); }
      if(c==='shelf'){ cam.position.set(1.1,1.75,0.4); cam.lookAt(1.75,1.55,-2.25); }
      if(c==='wall'){ cam.position.set(0.3,1.8,1.6); cam.lookAt(0.6,1.7,-2.4); }
      if(c==='sign'){ cam.position.set(1.3,2.3,0.2); cam.lookAt(1.7,2.45,-2.4); }
      if(c==='apron'){ cam.position.set(X+0.12,1.55,0.75); cam.lookAt(X,1.38,-0.3); }
      if(c==='skirt'||c==='skirtq'||c==='back'){ for(const o of S.scene.children) if(o!==S.bot.root&&o.isMesh&&o.visible){ o.visible=false; hid.push(o); }   // 탁자·벽 숨기고 치마 보기
        if(c==='skirt'){ cam.position.set(X+0.05,1.15,1.6); cam.lookAt(X,1.0,-0.4); }
        if(c==='skirtq'){ cam.position.set(X+1.2,1.2,0.9); cam.lookAt(X,1.0,-0.4); }
        if(c==='back'){ cam.position.set(X-0.6,1.6,-2.2); cam.lookAt(X,1.25,-0.42); } }
      T.renderShop(); out.push(T.renderer.domElement.toDataURL('image/jpeg',0.85)); cam.position.copy(p0); cam.quaternion.copy(q0); for(const o of hid) o.visible=true; }
    return out; },[t,CAMS]);
  u.forEach((d,k)=>fs.writeFileSync(path.join(OUT,`${i}_${CAMS[k]}.jpg`),Buffer.from(d.split(',')[1],'base64')));
}
// 화면 전체(글자·버튼 포함) 한 장
await page.evaluate(()=>{ window.__T.setRender(true); window.__T.frame(1/60); }); await page.screenshot({path:path.join(OUT,'page.jpg'),quality:85});
console.log('visible ui', await page.evaluate(()=>[...document.body.children].filter(e=>e.tagName!=='SCRIPT'&&e.tagName!=='CANVAS'&&getComputedStyle(e).display!=='none').map(e=>e.id||e.className).join(',')));
// 3) 돌아가기
await page.click('#shopX');
const st2=await page.evaluate(()=>({ on:window.__T.SHOP.on, ov:!document.getElementById('shopOv').hidden, menu:!document.getElementById('menu').hidden }));
console.log('after back', JSON.stringify(st2));
// 4) 다시 들어가도 되나 · 그다음 연습 시작해도 괜찮나
await page.click('#mMain button[data-go="shop"]'); await page.evaluate(()=>{ for(let i=0;i<30;i++) window.__T.frame(1/60); }); await page.click('#shopX');
await page.click('#mMain button[data-go="practice"]'); await page.evaluate(()=>{ const T=window.__T; T.setRender(true); for(let i=0;i<60;i++) T.frame(1/60); });
console.log('practice ok', await page.evaluate(()=>!!window.__T.dummy && !window.__T.SHOP.on));
console.log('errors', errs.length); await browser.close();

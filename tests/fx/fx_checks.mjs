// 이펙트 점검: 스타일별 리셋 반복(장면 물체 수 그대로) · 휘두르는 도중 가슴째 떨어져 칼을 놓쳐도 이펙트가 멈춰 남지 않음 · 메모리(지오메트리/텍스처 수)
import { chromium } from 'playwright'; import fs from 'fs'; import path from 'path';
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'] });
const page = await browser.newPage({ viewport: {width:400,height:300} });
const errs=[]; page.on('pageerror', e => errs.push(e.message));
await page.route('https://cdn.jsdelivr.net/npm/three@0.170.0/**', async r => { const u=new URL(r.request().url()); await r.fulfill({status:200,contentType:'application/javascript',body:fs.readFileSync(path.join('/home/claude/robot/node_modules/three',u.pathname.replace('/npm/three@0.170.0/','')))}); });
await page.goto('file://'+path.resolve(process.argv[2]||'robot.html')+'?test'); await page.waitForFunction(() => window.__T && window.__T.ready);
const r=await page.evaluate(()=>{ const T=window.__T, out={}; T.setRender(true); T.setView('play');
  const run=(n)=>{ for(let i=0;i<n;i++) T.frame(1/60); };
  T.resetAll(); run(20); const base={kids:T.scene.children.length, geo:T.renderer.info.memory.geometries, prog:T.renderer.info.programs.length};
  for(let k=0;k<8;k++){ T.resetAll(); run(136+k); }   // 팍 바로 뒤에 리셋
  T.resetAll(); run(20); out.reset={base, after:{kids:T.scene.children.length, geo:T.renderer.info.memory.geometries, prog:T.renderer.info.programs.length}};
  // 휘두르는 도중 칼 놓침
  const drop={};
  for(const s of ['x1','x2','x3']){ T.resetAll(); run(136); const K=T.robot.katana; T.robot.motion.dropSword(); run(2); const vis0=K.fx.g.children.filter(c=>c.visible).length; run(90);
    drop[s]={ph:T.motion.draw.ph, dropped:K.dropped, visAfterDrop:vis0, visLater:K.fx.g.children.filter(c=>c.visible).length}; }
  out.drop=drop; return out; });
console.log(JSON.stringify(r)); console.log('errors:', errs.length?errs:'none');
await browser.close();

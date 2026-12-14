import { chromium } from 'playwright'; import fs from 'fs'; import path from 'path';
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'] });
const page=await browser.newPage({ viewport:{width:400,height:300} }); page.on('pageerror', e => console.log('[pageerror]', e.message));
await page.route('https://cdn.jsdelivr.net/npm/three@0.170.0/**', async r => { const u=new URL(r.request().url()); await r.fulfill({status:200,contentType:'application/javascript',body:fs.readFileSync(path.join('/home/claude/robot/node_modules/three',u.pathname.split('/three@0.170.0/')[1]))}); });
await page.goto('file:///home/claude/robot/robot.html?test'); await page.waitForFunction(() => window.__T && window.__T.ready);
const r=await page.evaluate(()=>{ const T=window.__T; T.openShop(); T.SHOP.on=false; const b=T.SHOP.bot; b.root.updateMatrixWorld(true); const o={};
  for(const k of ['hips','spine','chest','neck','head','upperArmL','forearmL','handL','thighL']){ const n=b.nodes[k]; if(!n) continue; const p=n.getWorldPosition(new T.V()); o[k]=p.toArray().map(v=>+v.toFixed(3)); }
  const bb=new T.THREE.Box3().setFromObject(b.root); o.box=[bb.min.toArray().map(v=>+v.toFixed(2)),bb.max.toArray().map(v=>+v.toFixed(2))];
  // 가슴 앞면 z (가슴 노드 기준 앞쪽 끝)
  const cb=new T.THREE.Box3(); b.nodes.chest.traverse(m=>{ if(m.isMesh&&m.visible&&!m.parent.isBone) cb.expandByObject(m); }); o.chestBox=[cb.min.toArray().map(v=>+v.toFixed(2)),cb.max.toArray().map(v=>+v.toFixed(2))];
  return o; });
console.log(JSON.stringify(r)); await browser.close();

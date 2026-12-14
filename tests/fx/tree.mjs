import { chromium } from 'playwright'; import fs from 'fs'; import path from 'path';
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'] });
const page=await browser.newPage({ viewport:{width:640,height:360} }); page.on('pageerror', e => console.log('[pageerror]', e.message));
await page.route('https://cdn.jsdelivr.net/npm/three@0.170.0/**', async r => { const u=new URL(r.request().url()); await r.fulfill({status:200,contentType:'application/javascript',body:fs.readFileSync(path.join('/home/claude/robot/node_modules/three',u.pathname.replace('/npm/three@0.170.0/','')))}); });
await page.goto('file://'+path.resolve('robot.html')+'?test'); await page.waitForFunction(() => window.__T && window.__T.ready);
const out=await page.evaluate(()=>{ const T=window.__T, R=T.robot, lines=[];
  const walk=(o,dep)=>{ if(o.isMesh) return; const ms=o.children.filter(c=>c.isMesh); const kinds={}; let nv=0; for(const m of ms){ const k=m.userData.kind||'?'; kinds[k]=(kinds[k]||0)+1; nv+=m.geometry.attributes.position.count; }
    lines.push('  '.repeat(dep)+(o.name||'(group)')+(o.userData.cut?' [cut]':'')+' meshes:'+ms.length+' v:'+nv+' '+JSON.stringify(kinds)); for(const c of o.children) walk(c,dep+1); };
  walk(R.root,0); return lines.join('\n'); });
console.log(out); await browser.close();

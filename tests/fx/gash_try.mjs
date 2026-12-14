// 다리 장갑을 뗀 연습 로봇에 여러 방향으로 베어, 첫 칼자국이 어디 생기는지 본다
import { chromium } from 'playwright'; import fs from 'fs'; import path from 'path';
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'] });
const page = await browser.newPage({ viewport: {width:320,height:240} });
page.on('pageerror', e => console.log('[pageerror]', e.message));
await page.route('https://cdn.jsdelivr.net/npm/three@0.170.0/**', async r => { const u=new URL(r.request().url()); await r.fulfill({status:200,contentType:'application/javascript',body:fs.readFileSync(path.join('/home/claude/robot/node_modules/three',u.pathname.replace('/npm/three@0.170.0/','')))}); });
await page.goto('file://'+path.resolve('robot.html')+'?test'); await page.waitForFunction(() => window.__T && window.__T.ready); await page.evaluate(()=>{ window.__ALL=true; });
for(const dir of [[0,0],[0,-1],[0,1],[1,0]]) for(const dist of [0.75,0.95]){
  const r=await page.evaluate(([dir,dist])=>{ const T=window.__T, V=T.V; T.setRender(false); T.setView('play'); T.ctl.hold=true; T.ctl.live=true; T.resetAll(); T.STAM.run=0; for(let i=0;i<175;i++) T.frame(1/60);
    const M=T.motion, D=T.dummy; Object.assign(T.ctl,{my:1}); for(let i=0;i<200&&Math.hypot(M.p.x-D.motion.p.x,M.p.z-D.motion.p.z)>dist;i++) T.frame(1/60); Object.assign(T.ctl,{my:0}); for(let i=0;i<30;i++) T.frame(1/60);
    for(const p of [...D.plates]) if(p.parent){ let n=p.parent; while(n&&!(n.isGroup&&n.name)) n=n.parent; if(n&&(window.__ALL||/^(hip[LR]|thigh|shin|knee|ankle)/.test(n.name))) p.parent.remove(p); }
    T.core.st=100; T.ctl.atkQ={x:dir[0],y:dir[1]}; let g=null, f0=null;
    for(let f=0;f<40&&!g;f++){ T.frame(1/60); D.root.traverse(o=>{ if(o.userData&&o.userData.ownMat&&!g){ g=o; f0=f; } }); }
    if(!g) return 'none'; let n=g.parent; while(n&&!(n.isGroup&&n.name)) n=n.parent; return `${n.name} ${g.parent.userData.kind} f${f0} dist ${Math.hypot(M.p.x-D.motion.p.x,M.p.z-D.motion.p.z).toFixed(2)}`; },[dir,dist]);
  console.log(JSON.stringify(dir),dist,r); }
await browser.close();

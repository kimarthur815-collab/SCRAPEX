// 막는 쪽 겹침: AI가 막기를 들고 있을 때 내 강공격(다 모음)이 들어오면 — 머리 위로 칼을 가로 드는 막기 자세에서 AI 몸 겹침
import { chromium } from 'playwright'; import fs from 'fs'; import path from 'path';
const FILE=process.env.FILE||'/home/claude/robot/robot.html';
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'] });
const page=await browser.newPage({ viewport:{width:320,height:240} }); const errs=[]; page.on('pageerror', e => { errs.push(e.message); console.log('[pageerror]', e.message); });
await page.route('https://cdn.jsdelivr.net/npm/three@0.170.0/**', async r => { const u=new URL(r.request().url()); await r.fulfill({status:200,contentType:'application/javascript',body:fs.readFileSync(path.join('/home/claude/robot/node_modules/three',u.pathname.split('/three@0.170.0/')[1]))}); });
await page.goto('file://'+FILE+'?test'); await page.waitForFunction(() => window.__T && window.__T.ready);
await page.addScriptTag({path:'fx/clip.js'});
const r=await page.evaluate(()=>{ const T=window.__T; T.setRender(false); T.ctl.hold=true; T.ctl.live=true; T.startMatch('hard'); for(let i=0;i<60*3.2;i++) T.frame(1/60); const M=T.motion, D=T.dummy;
  D.ai.update=function(){ const c=this.c, fp=T.robot.motion.p; c.mx=0; c.my=0; c.atkQ=null; c.crouch=false; c.chg=false; c.blk=T.CLOCK.now>=(window.__bAt??9e9); c.yaw=Math.atan2(fp.x-this.Rb.motion.p.x,fp.z-this.Rb.motion.p.z); c.live=true; };
  D.motion.p.set(M.p.x,0,M.p.z+0.95); for(let i=0;i<40;i++){ T.ctl.yaw=Math.atan2(D.motion.p.x-M.p.x,D.motion.p.z-M.p.z); T.frame(1/60); }
  const held=Rr=>Object.entries(Rr.motion.grip||{}).filter(([k,v])=>v).map(([k])=>'hand'+k); const cl=[window.CLIP.build(D,'AI')], worst={};
  window.__bAt=T.CLOCK.now+96/60+(+(window.__DLY??0.29)); T.ctl.chg=true; for(let i=0;i<96;i++) T.frame(1/60); T.ctl.chg=false; T.ctl.chgRel=true;
  for(let i=0;i<40;i++){ T.frame(1/60); if(!D.motion.blk.on||(M.atk&&M.atk.bn)) continue; const q=window.CLIP.check(cl,{held}); for(const [k,v] of Object.entries(q.self||{})) if(!worst[k]||v.d>worst[k]) worst[k]=v.d; }
  return Object.entries(worst).sort((a,b)=>b[1]-a[1]).slice(0,4).map(([k,d])=>k.replace(/AI:/g,'')+' '+(d*100).toFixed(1)).join(' · ')||'-'; });
console.log('AI 머리 위 막기 겹침:', r); console.log('errors',errs.length); await browser.close();

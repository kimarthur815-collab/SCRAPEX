// 칼 뽑기: 프레임마다 단계(draw.ph)와 칼·몸 겹침(cm) — 1.2cm 넘는 것만
import { chromium } from 'playwright'; import fs from 'fs'; import path from 'path';
const FILE=process.env.FILE||'/home/claude/robot/robot.html';
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'] });
const page=await browser.newPage({ viewport:{width:320,height:240} }); page.on('pageerror', e => console.log('[pageerror]', e.message));
await page.addInitScript(()=>{ let s=12345; Math.random=()=>{ s=(s*1103515245+12345)&0x7fffffff; return s/0x80000000; }; });
await page.route('https://cdn.jsdelivr.net/npm/three@0.170.0/**', async r => { const u=new URL(r.request().url()); await r.fulfill({status:200,contentType:'application/javascript',body:fs.readFileSync(path.join('/home/claude/robot/node_modules/three',u.pathname.replace('/npm/three@0.170.0/','')))}); });
await page.goto('file://'+FILE+'?test'); await page.waitForFunction(() => window.__T && window.__T.ready);
await page.addScriptTag({path:'/home/claude/robot/fx/clip.js'});
const KA=process.env.KA?JSON.parse(process.env.KA):null;
const r=await page.evaluate((KA)=>{ const T=window.__T, C=T.ctl, out=[]; T.setRender(false); if(KA){ if(KA.a) T.KRISE[KA.i].a=KA.a; if(KA.h) T.KRISE[KA.i].h=KA.h; if(KA.sa) T.KMOVE.__sa=1; } C.hold=true; T.setDummy(false); T.startPractice(); Object.assign(C,{mx:0,my:0,run:false,jumpQ:false,atkQ:null,blk:false,crouch:false,chg:false,chgRel:false,yaw:0,live:true});
  const M=T.motion, held=R=>Object.entries(R.motion.grip||{}).filter(([k,v])=>v).map(([k])=>'hand'+k).concat(R.motion.D&&R.motion.D.ph==='back'?['chest','spine']:[]); let cs=null;
  for(let i=0;i<240;i++){ T.frame(1/60); if(!cs) cs=[CLIP.build(T.robot,'나')]; const res=CLIP.check(cs,{held}), parts=[];
    for(const ty of ['sword','self']) for(const k in (res[ty]||{})){ const d=res[ty][k].d; if(d>0.012) parts.push(`${k.replace(/나:/g,'')} ${(d*100).toFixed(1)}`); }
    if(parts.length) out.push(`f${i} ${M.draw.ph} t${(M.draw.t0!=null?(T.CLOCK.now-M.draw.t0):0).toFixed(2)}  ${parts.join(' · ')}`); }
  return out; },KA);
console.log(r.join('\n')); await browser.close();

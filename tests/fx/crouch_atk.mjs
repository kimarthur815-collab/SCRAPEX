// 앉아서 약한 공격(DIR): 프레임마다 겹침 (2.5cm 넘는 것) · MOVES=json 으로 KMOVE 바꿔 끼우기
import { chromium } from 'playwright'; import fs from 'fs'; import path from 'path';
const FILE=process.env.FILE||'/home/claude/robot/robot.html', DIR=(process.env.DIR||'0,0').split(',').map(Number), MOVES=process.env.MOVES?JSON.parse(fs.readFileSync(process.env.MOVES,'utf8')):null;
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'] });
const page=await browser.newPage({ viewport:{width:320,height:240} }); page.on('pageerror', e => console.log('[pageerror]', e.message));
await page.addInitScript(()=>{ let s=12345; Math.random=()=>{ s=(s*1103515245+12345)&0x7fffffff; return s/0x80000000; }; });
await page.route('https://cdn.jsdelivr.net/npm/three@0.170.0/**', async r => { const u=new URL(r.request().url()); await r.fulfill({status:200,contentType:'application/javascript',body:fs.readFileSync(path.join('/home/claude/robot/node_modules/three',u.pathname.replace('/npm/three@0.170.0/','')))}); });
await page.goto('file://'+FILE+'?test'); await page.waitForFunction(() => window.__T && window.__T.ready);
await page.addScriptTag({path:'/home/claude/robot/fx/clip.js'});
const r=await page.evaluate(({DIR,MOVES})=>{ const T=window.__T, C=T.ctl, out=[]; T.setRender(false); if(MOVES) for(const k in MOVES) T.KMOVE[k]=MOVES[k]; C.hold=true; T.setDummy(false); T.startPractice(); Object.assign(C,{mx:0,my:0,run:false,jumpQ:false,atkQ:null,blk:false,crouch:false,chg:false,chgRel:false,yaw:0,live:true}); for(let i=0;i<240;i++) T.frame(1/60);
  const M=T.motion, held=R=>Object.entries(R.motion.grip||{}).filter(([k,v])=>v).map(([k])=>'hand'+k); const cs=[CLIP.build(T.robot,'나')];
  C.crouch=true; for(let i=0;i<40;i++) T.frame(1/60); C.atkQ={x:DIR[0],y:DIR[1]};
  for(let i=0;i<34;i++){ T.frame(1/60); if(C.atkQ&&M.atk) C.atkQ=null; const res=CLIP.check(cs,{held}), parts=[]; for(const ty of ['sword','self']) for(const k in (res[ty]||{})){ const d=res[ty][k].d; if(d>0.025) parts.push(`${k.replace(/나:/g,'')} ${(d*100).toFixed(1)}`); }
    const A=M.atk; if(parts.length) out.push(`f${i} ${A?(A.strong?'강':'')+' el'+M.atkEl(T.CLOCK.now).toFixed(2):'-'}  ${parts.join(' · ')}`); }
  return out; },{DIR,MOVES});
console.log(r.join('\n')); await browser.close();

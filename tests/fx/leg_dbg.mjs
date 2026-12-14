// 다리 겹침 자세히: 그 프레임에서 발 상태 + 위·옆에서 발 쪽 사진
import { chromium } from 'playwright'; import fs from 'fs'; import path from 'path';
const FILE=process.env.FILE||'robot.html', STOP=(process.argv[2]||'132').split(',').map(Number);
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'] });
const page = await browser.newPage({ viewport: {width:800,height:600} }); page.on('pageerror', e => console.log('[pageerror]', e.message));
await page.addInitScript(()=>{ let s=777; Math.random=()=>{ s=(s*1103515245+12345)&0x7fffffff; return s/0x80000000; }; });
await page.route('https://cdn.jsdelivr.net/npm/three@0.170.0/**', async r => { const u=new URL(r.request().url()); await r.fulfill({status:200,contentType:'application/javascript',body:fs.readFileSync(path.join('/home/claude/robot/node_modules/three',u.pathname.replace('/npm/three@0.170.0/','')))}); });
await page.goto('file://'+path.resolve(FILE)+'?test'); await page.waitForFunction(() => window.__T && window.__T.ready);
await page.addScriptTag({path:'fx/clip.js'});
await page.evaluate(()=>{ document.querySelectorAll('#top,#viewSw,#camSw,#dumSw,#keys,#toast,#pad,#bJump,#bAtk,#bBlk,#heads,#hint,#hud,#banner,#menu').forEach(e=>e.style.display='none');
  const T=window.__T, C=T.ctl; T.setRender(false); C.hold=true; T.startMatch('normal'); Object.assign(C,{mx:0,my:0,run:false,jumpQ:false,atkQ:null,blk:false,crouch:false,chg:false,chgRel:false,yaw:0,live:true});
  for(let i=0;i<60*3.2;i++) T.frame(1/60);
  const D=T.dummy; window.AI={mx:0,my:0}; D.ai.update=function(){ const c=this.c, fp=T.robot.motion.p; c.mx=AI.mx; c.my=AI.my; c.atkQ=null; c.blk=false; c.crouch=false; c.chg=false; c.yaw=Math.atan2(fp.x-this.Rb.motion.p.x,fp.z-this.Rb.motion.p.z); };
  window.CS=[CLIP.build(T.robot,'나'),CLIP.build(D,'AI')]; window.G=0; });
for(const stop of STOP){
  const r=await page.evaluate((stop)=>{ const T=window.__T, V=T.V; while(G<stop){ const g=G, C=T.ctl; if(g<330){ C.my=1; AI.my=0; } else if(g<420){ C.my=1; AI.my=1; } else if(g<540){ C.my=0; AI.my=1; } else { C.my=0; AI.my=0; } C.yaw=Math.atan2(T.dummy.motion.p.x-T.motion.p.x,T.dummy.motion.p.z-T.motion.p.z); T.frame(1/60); G++; }
    const chk=CLIP.check(CS,{min:0.003}); const rob=Object.entries(chk.robot).sort((a,b)=>b[1].d-a[1].d).slice(0,4).map(([k,o])=>k+' '+(o.d*100).toFixed(1)+'cm @'+o.p);
    const ft=R=>['L','R'].map(S=>{ const f=R.motion.feet[S]; return S+(f.sw?'(들림→'+f.sw.to.x.toFixed(2)+','+f.sw.to.z.toFixed(2)+')':'(디딤)')+' '+f.pos.x.toFixed(2)+','+f.pos.z.toFixed(2)+' yaw'+f.yaw.toFixed(2); }).join(' | ');
    const cam=T.camera, P=new V(...(chk.robot[Object.keys(chk.robot)[0]]?.p||[0,0.3,0])); const imgs=[];
    for(const [o,up] of [[[0,1.3,0.01],[0,0,-1]],[[1.1,0.35,0],[0,1,0]],[[-1.1,0.35,0],[0,1,0]]]){ cam.position.set(P.x+o[0],P.y+o[1],P.z+o[2]); cam.up.set(...up); cam.fov=45; cam.updateProjectionMatrix(); cam.lookAt(P); cam.updateMatrixWorld(); T.render(); imgs.push(T.renderer.domElement.toDataURL('image/jpeg',0.85)); }
    cam.up.set(0,1,0);
    return {rob, me:ft(T.robot), ai:ft(T.dummy), d:Math.hypot(T.motion.p.x-T.dummy.motion.p.x,T.motion.p.z-T.dummy.motion.p.z).toFixed(3), imgs}; },stop);
  console.log(`== f${stop} 거리 ${r.d}\n  겹침: ${r.rob.join(' / ')}\n  나: ${r.me}\n  AI: ${r.ai}`);
  r.imgs.forEach((d,i)=>fs.writeFileSync(`/tmp/leg_${stop}_${i}.jpg`,Buffer.from(d.split(',')[1],'base64')));
}
await browser.close();

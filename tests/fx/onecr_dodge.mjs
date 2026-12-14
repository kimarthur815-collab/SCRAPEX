// 외다리로 앉아 AI의 가로베기 피하기: 서 있으면 맞고, 앉으면 머리 위로 지나가는지
import { chromium } from 'playwright'; import fs from 'fs'; import path from 'path';
const FILE=process.env.FILE||'robot.html';
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'] });
const page=await browser.newPage({ viewport:{width:640,height:360} }); const errs=[]; page.on('pageerror', e => { errs.push(e.message); console.log('[pageerror]', e.message); });
await page.addInitScript(()=>{ let s=4242; Math.random=()=>{ s=(s*1103515245+12345)&0x7fffffff; return s/0x80000000; }; });
await page.route('https://cdn.jsdelivr.net/npm/three@0.170.0/**', async r => { const u=new URL(r.request().url()); await r.fulfill({status:200,contentType:'application/javascript',body:fs.readFileSync(path.join('/home/claude/robot/node_modules/three',u.pathname.replace('/npm/three@0.170.0/','')))}); });
await page.goto('file://'+path.resolve(FILE)+'?test'); await page.waitForFunction(() => window.__T && window.__T.ready);
const out=await page.evaluate(()=>{ const T=window.__T, C=T.ctl, o=[]; T.setRender(false);
  const trial=(crouch,dir,dist)=>{ C.hold=true; T.startMatch('normal'); Object.assign(C,{mx:0,my:0,atkQ:null,blk:false,crouch:false,chg:false,chgRel:false,yaw:0,live:true}); for(let i=0;i<60*3.3;i++) T.frame(1/60);
    const M=T.motion, R=T.robot, D=T.dummy; let q=null;
    D.ai.update=function(){ const c=this.c, fp=T.robot.motion.p; c.mx=0; c.my=0; c.blk=false; c.crouch=false; c.atkQ=q; q=null; c.yaw=Math.atan2(fp.x-this.Rb.motion.p.x,fp.z-this.Rb.motion.p.z); };
    for(const ly of [-0.25,-0.2,-0.3]){ if(M.legState(R.legs.L)!=='ok') break; T.slashNode('thighL',ly,[0,0,-1]); T.frame(1/60); }
    for(let i=0;i<90;i++) T.frame(1/60);
    // 거리 맞추기: AI를 내 앞 dist m 로 옮김
    const f=new T.V(Math.sin(M.yaw),0,Math.cos(M.yaw)); D.motion.p.copy(M.p).addScaledVector(f,dist); D.motion.v.set(0,0,0); C.yaw=M.yaw;
    for(let i=0;i<30;i++) T.frame(1/60);
    if(crouch){ C.crouch=true; for(let i=0;i<50;i++) T.frame(1/60); }
    const cnt=()=>{ let n=0; R.root.traverse(x=>{ if(x.isMesh&&!x.userData.detached) n++; }); return n; };
    const n0=cnt(), hp0=R.core.hp??0, head=R.nodes.head.getWorldPosition(new T.V()).y;
    q=dir; let hit=false, aid=''; for(let i=0;i<70;i++){ T.frame(1/60); if(D.motion.atk&&!aid) aid=JSON.stringify(D.motion.atk.D&&D.motion.atk.D.id||'?'); }
    const n1=cnt(); C.crouch=false;
    return `${crouch?'앉음':'서 있음'} 거리 ${dist} 방향 ${JSON.stringify(dir)} AI공격 ${aid} 머리 높이 ${head.toFixed(2)} · 부품 ${n0}→${n1} ${n1<n0?'맞음':'안 맞음'}`; };
  for(const dist of [1.0,1.2]) for(const dir of [{x:1,y:0},{x:-1,y:0}]) for(const cr of [false,true]) o.push(trial(cr,dir,dist));
  return o; });
console.log(out.join('\n')); console.log('errors',errs.length); await browser.close();

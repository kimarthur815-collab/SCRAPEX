// 고치기 전/후 나란히: ① 옆으로 걸을 때 빈손 ② 앉아 막기 ③ 잘린 다리 조각 (바닥에 묻힘)
import { chromium } from 'playwright'; import fs from 'fs'; import path from 'path';
const out=process.argv[2]||'fixfilm', A=process.env.FA||'robot_v31_contact.html', B=process.env.FB||'robot.html';
fs.rmSync(out,{recursive:true,force:true}); fs.mkdirSync(out,{recursive:true});
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'] });
async function open(file){ const page=await browser.newPage({ viewport:{width:640,height:540} }); page.on('pageerror', e => console.log('[pageerror]', file, e.message));
  await page.addInitScript(()=>{ let s=99; Math.random=()=>{ s=(s*1103515245+12345)&0x7fffffff; return s/0x80000000; }; });
  await page.route('https://cdn.jsdelivr.net/npm/three@0.170.0/**', async r => { const u=new URL(r.request().url()); await r.fulfill({status:200,contentType:'application/javascript',body:fs.readFileSync(path.join('/home/claude/robot/node_modules/three',u.pathname.replace('/npm/three@0.170.0/','')))}); });
  await page.goto('file://'+path.resolve(file)+'?test'); await page.waitForFunction(() => window.__T && window.__T.ready);
  await page.evaluate(()=>{ document.querySelectorAll('#top,#viewSw,#camSw,#dumSw,#keys,#toast,#pad,#bJump,#bAtk,#bBlk,#heads,#hint,#hud,#banner,#menu').forEach(e=>e.style.display='none'); const T=window.__T; T.setRender(false);
    window.SC={
      walk:{setup(){ const C=T.ctl; C.hold=true; T.startPractice(); T.setDummy(false); Object.assign(C,{mx:0,my:0,atkQ:null,blk:false,crouch:false,chg:false,chgRel:false,yaw:0,live:true}); for(let i=0;i<200;i++) T.frame(1/60); C.mx=1; },
        cam(){ const M=T.motion, h=T.robot.nodes.hips.getWorldPosition(new T.V()); return {p:[h.x+Math.sin(M.yaw+0.5)*1.3,h.y+0.05,h.z+Math.cos(M.yaw+0.5)*1.3], l:[h.x,h.y-0.12,h.z]}; }},
      cblk:{setup(){ const C=T.ctl; C.hold=true; T.startPractice(); T.setDummy(false); Object.assign(C,{mx:0,my:0,atkQ:null,blk:false,crouch:false,chg:false,chgRel:false,yaw:0,live:true}); for(let i=0;i<200;i++) T.frame(1/60); C.crouch=true; C.blk=true; },
        cam(){ const M=T.motion, h=T.robot.nodes.hips.getWorldPosition(new T.V()); return {p:[h.x+Math.sin(M.yaw+1.1)*1.7,h.y+0.25,h.z+Math.cos(M.yaw+1.1)*1.7], l:[h.x,h.y+0.15,h.z]}; }},
      leg:{setup(){ const C=T.ctl; C.hold=true; T.startMatch('normal'); Object.assign(C,{mx:0,my:0,atkQ:null,blk:false,crouch:false,yaw:0,live:true}); for(let i=0;i<200;i++) T.frame(1/60); const D=T.dummy; D.ai.update=function(){ const c=this.c, fp=T.robot.motion.p; c.mx=0; c.my=0.6; c.atkQ=null; c.blk=false; c.yaw=Math.atan2(fp.x-this.Rb.motion.p.x,fp.z-this.Rb.motion.p.z)+1.2; };
          window.LEG=D.nodes.shinL; T.cutDummy('thighL',-0.18,[-Math.sin(D.motion.yaw),0,-Math.cos(D.motion.yaw)]); },
        cam(){ const s=LEG.getWorldPosition(new T.V()); if(!window.LC) window.LC=new T.V(s.x+0.9,0.55,s.z+0.9); return {p:[LC.x,LC.y,LC.z], l:[s.x,0.08,s.z]}; }}
    };
    window.shot=(nm)=>{ const c=SC[nm].cam(), cam=T.camera; cam.position.set(...c.p); cam.fov=40; cam.updateProjectionMatrix(); cam.up.set(0,1,0); cam.lookAt(new T.V(...c.l)); cam.updateMatrixWorld(); T.render(); return T.renderer.domElement.toDataURL('image/jpeg',0.88); }; });
  return page; }
const pa=await open(A), pb=await open(B);
const plan=[['walk',90,'① 옆으로 걸을 때: 빈손(손가락)이 허벅지에 박힘 → 이제 팔을 살짝 벌려 피함'],['cblk',70,'② 앉아 막기: 칼이 앞으로 눕고 팔이 허벅지를 뚫음 → 이제 칼을 세우고 팔꿈치를 벌림'],['leg',150,'③ 잘린 다리 조각: 떨어진 정강이가 계속 돌아가서 바닥에 묻힘 → 이제 그대로']];
const labels=[]; let idx=0;
for(const [nm,n,lab] of plan){ for(const p of [pa,pb]) await p.evaluate(nm=>{ window.LC=null; SC[nm].setup(); },nm);
  for(let i=0;i<n;i++){ const [ia,ib]=await Promise.all([pa,pb].map(p=>p.evaluate(nm=>{ for(let k=0;k<2;k++) window.__T.frame(1/60); return shot(nm); },nm)));
    const k=String(idx).padStart(4,'0'); fs.writeFileSync(`${out}/${k}_a.jpg`,Buffer.from(ia.split(',')[1],'base64')); fs.writeFileSync(`${out}/${k}_b.jpg`,Buffer.from(ib.split(',')[1],'base64')); labels.push(lab); idx++; } }
fs.writeFileSync(`${out}/labels.json`,JSON.stringify(labels)); console.log('frames',idx); await browser.close();

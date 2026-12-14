// 외다리 앉기 확인: 자세별 그림 (옆·앞 비스듬히) + 바닥 뚫림 수치
import { chromium } from 'playwright'; import fs from 'fs'; import path from 'path';
const FILE=process.env.FILE||'robot.html', CUT=process.env.CUT||'thigh', OUT=process.env.OUT||'/tmp/onecr';
fs.rmSync(OUT,{recursive:true,force:true}); fs.mkdirSync(OUT,{recursive:true});
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'] });
const page=await browser.newPage({ viewport:{width:640,height:480} }); const errs=[]; page.on('pageerror', e => { errs.push(e.message); console.log('[pageerror]', e.message); });
await page.addInitScript(()=>{ let s=99; Math.random=()=>{ s=(s*1103515245+12345)&0x7fffffff; return s/0x80000000; }; });
await page.route('https://cdn.jsdelivr.net/npm/three@0.170.0/**', async r => { const u=new URL(r.request().url()); await r.fulfill({status:200,contentType:'application/javascript',body:fs.readFileSync(path.join('/home/claude/robot/node_modules/three',u.pathname.replace('/npm/three@0.170.0/','')))}); });
await page.goto('file://'+path.resolve(FILE)+'?test'); await page.waitForFunction(() => window.__T && window.__T.ready);
await page.evaluate(()=>{ document.querySelectorAll('#top,#viewSw,#camSw,#dumSw,#keys,#toast,#pad,#bJump,#bAtk,#bBlk,#heads,#hint,#hud,#banner,#menu').forEach(e=>e.style.display='none'); });
const shots=await page.evaluate(({CUT})=>{ const T=window.__T, C=T.ctl, V=T.V, out=[], info=[]; T.setRender(false);
  C.hold=true; T.startPractice(); T.setDummy(false); Object.assign(C,{mx:0,my:0,run:false,jumpQ:false,atkQ:null,blk:false,crouch:false,chg:false,chgRel:false,yaw:0,live:true}); for(let i=0;i<230;i++) T.frame(1/60);
  const M=T.motion, R=T.robot;
  const cuts=[]; if(CUT==='thigh'){ for(const ly of [-0.22,-0.18,-0.27]){ if(M.legState(R.legs.L)!=='ok') break; cuts.push(T.slashNode('thighL',ly,[0,0,-1])); for(let i=0;i<3;i++) T.frame(1/60); } }
  else { for(const ly of [-0.2,-0.15,-0.25]){ if(M.legState(R.legs.L)!=='ok') break; cuts.push(T.slashNode('shinL',ly,[0,0,-1])); for(let i=0;i<3;i++) T.frame(1/60); } }
  for(let i=0;i<120;i++) T.frame(1/60);
  for(const b of T.physics.bodies){ const o=b.obj||b.holder; if(o){ o.position.x+=40; b.asleep=true; } }   // 떨어진 조각은 치움 (그림 보기 쉽게)
  const low=()=>{ // 몸에서 가장 낮은 점 (발 빼고) · 잘린 다리 끝 높이
    R.root.updateMatrixWorld(true); let mn=9, who=''; const bb=new T.THREE.Box3();
    R.root.traverse(o=>{ if(!o.isMesh||o.userData.detached) return; let p=o; while(p&&p!==R.root){ if(p.userData&&p.userData.detached) return; p=p.parent; } if(!p) return;
      const nm=(o.parent&&o.parent.name)||o.name; if(/foot|toe/i.test(nm)) return; bb.setFromObject(o); if(bb.min.y<mn){ mn=bb.min.y; who=nm; } });
    return [mn,who]; };
  const snap=(name,ang,h=1.0,d=2.6,ly=0.55)=>{ const b=M.p, a=M.yaw+ang, cam=T.camera; cam.position.set(b.x+Math.sin(a)*d,h,b.z+Math.cos(a)*d); cam.fov=40; cam.updateProjectionMatrix(); cam.up.set(0,1,0); cam.lookAt(b.x,ly,b.z); cam.updateMatrixWorld(); T.render(); out.push([name,T.renderer.domElement.toDataURL('image/jpeg',0.9)]); };
  const lo=()=>{ const [y,w]=low(); return `${(y*100).toFixed(1)}cm(${w})`; };
  info.push(`자름 ${JSON.stringify(cuts)} 코어 ${T.core.dead?'죽음':'삶'} 모드 ${M.mode} · 서 있음: 가장 낮은 곳 ${lo()}`);
  snap('a_stand_side',Math.PI/2);
  C.crouch=true; for(let i=0;i<60;i++) T.frame(1/60); info.push(`앉음 crW ${M.crW.toFixed(2)} 골반 ${R.nodes.hips.getWorldPosition(new V()).y.toFixed(2)} · 가장 낮은 곳 ${lo()}`);
  { const L=M.bad&&M.bad.L, se=L&&L.stumpEnd; if(se){ const H=L.th.getWorldPosition(new V()), E=se.obj.localToWorld(se.p.clone()), f=new V(Math.sin(M.yaw),0,Math.cos(M.yaw)), d=E.clone().sub(H);
      info.push(`잘린 다리: 끝 ${se.obj.name||'?'} p.y ${se.p.y.toFixed(2)} r ${se.r.toFixed(2)} · 엉덩이 ${H.y.toFixed(2)} 끝 높이 ${E.y.toFixed(2)} 앞쪽 ${d.dot(f).toFixed(2)} · th=${se.obj===L.th} kc=${se.obj===L.kc} sh=${se.obj===L.sh} det ${!!se.obj.userData.detached}`); } else info.push('bad.L 없음 '+JSON.stringify(Object.keys(M.bad||{}))); }
  snap('b_crouch_side',Math.PI/2,0.8,2.2,0.5); snap('c_crouch_front',Math.PI*0.3,0.9,2.2,0.5); snap('d_crouch_back',Math.PI*1.25,0.9,2.2,0.5); snap('d2_crouch_fl',-Math.PI*0.25+Math.PI*0.6,0.7,2.0,0.45);
  const pm=M.p.clone(); C.my=1; let mx=0, mnL=9; for(let i=0;i<90;i++){ T.frame(1/60); const [y]=low(); mnL=Math.min(mnL,y); if(i===50) snap('e_crouch_move',Math.PI/2); } C.my=0; for(let i=0;i<40;i++) T.frame(1/60);
  info.push(`앉아 움직임: 1.5초 동안 ${pm.distanceTo(M.p).toFixed(2)}m · 가장 낮은 곳 최소 ${(mnL*100).toFixed(1)}cm`);
  C.atkQ={x:1,y:0}; for(let i=0;i<14;i++){ T.frame(1/60); if(M.atk) C.atkQ=null; } info.push(`앉아 베기: ${M.atk?JSON.stringify(Object.keys(M.atk)).slice(0,120)+' '+(M.atk.id||M.atk.k||M.atk.name):'-'}`); snap('f_crouch_slash',Math.PI*0.3); for(let i=0;i<50;i++) T.frame(1/60);
  C.blk=true; for(let i=0;i<30;i++) T.frame(1/60); info.push(`앉아 막기 blkW ${M.blkW.toFixed(2)}`); snap('g_crouch_block',Math.PI*0.3); C.blk=false; for(let i=0;i<30;i++) T.frame(1/60);
  C.chg=true; for(let i=0;i<70;i++) T.frame(1/60); info.push(`앉아 모으기 chgW ${M.chgW.toFixed(2)} · 가장 낮은 곳 ${lo()}`); snap('h_crouch_charge',Math.PI/2);
  C.chg=false; C.chgRel=true; for(let i=0;i<16;i++) T.frame(1/60); snap('i_crouch_strong',Math.PI*0.3); for(let i=0;i<60;i++) T.frame(1/60);
  C.crouch=false; for(let i=0;i<60;i++) T.frame(1/60); info.push(`일어섬 crW ${M.crW.toFixed(2)} · 가장 낮은 곳 ${lo()}`); snap('j_up_side',Math.PI/2);
  return {out,info}; },{CUT});
for(const [n,u] of shots.out) fs.writeFileSync(path.join(OUT,n+'.jpg'),Buffer.from(u.split(',')[1],'base64'));
console.log(shots.info.join('\n')); console.log('errors',errs.length); await browser.close();

// 모든 동작을 돌리며 겹침을 찾는다: 바닥 · 자기 부위끼리 · 로봇끼리 · 칼 · 떨어진 조각
// node fx/clip_tour.mjs [시나리오 이름들(쉼표)] → /tmp/clip_tour.json
import { chromium } from 'playwright'; import fs from 'fs'; import path from 'path';
const FILE=process.env.FILE||'robot.html', ONLY=(process.argv[2]||'').split(',').filter(Boolean), EVERY=+(process.env.EVERY||2);
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'] });
const page=await browser.newPage({ viewport:{width:640,height:360} }); const errs=[]; page.on('pageerror', e => { errs.push(e.message); console.log('[pageerror]', e.message); });
await page.addInitScript(()=>{ let s=12345; Math.random=()=>{ s=(s*1103515245+12345)&0x7fffffff; return s/0x80000000; }; window.__rs=v=>{ s=v; }; });   // 매번 똑같이 되풀이되게
await page.route('https://cdn.jsdelivr.net/npm/three@0.170.0/**', async r => { const u=new URL(r.request().url()); await r.fulfill({status:200,contentType:'application/javascript',body:fs.readFileSync(path.join('/home/claude/robot/node_modules/three',u.pathname.replace('/npm/three@0.170.0/','')))}); });
await page.goto('file://'+path.resolve(FILE)+'?test'); await page.waitForFunction(() => window.__T && window.__T.ready);
await page.addScriptTag({path:'fx/clip.js'});
await page.evaluate(()=>{
  const T=window.__T, C=T.ctl; T.setRender(false);
  const held=R=>Object.entries(R.motion.grip||{}).filter(([k,v])=>v).map(([k])=>'hand'+k).concat(R.motion.D&&R.motion.D.ph==='back'?['chest','spine']:[]);
  const S=window.S={res:{}, cs:null, f:0, scen:'', every:1};
  S.sig=R=>{ let n=0; R.root.traverse(o=>{ if(o.isMesh) n++; }); return n; };
  S.rebuild=()=>{ S.cs=[CLIP.build(T.robot,'나')].concat(T.dummy?[CLIP.build(T.dummy,T.dummy.foe?'AI':'연습')]:[]); for(const c of S.cs) c.sig=S.sig(c.R); };
  S.fresh=()=>{ if(!S.cs||S.cs[0].R!==T.robot||(T.dummy&&(!S.cs[1]||S.cs[1].R!==T.dummy))) return S.rebuild(); S.cs=S.cs.map(c=>{ const g=S.sig(c.R); if(g===c.sig) return c; const n=CLIP.build(c.R,c.label); n.sig=g; return n; }); };   // 잘려서 부품이 바뀌면 다시 만듦
  S.loose=()=>{ let md=0, n=0, w='', wp=null; T.scene.traverse(o=>{ if(!o.isMesh||!o.userData.detached||!o.visible) return; let k=o; while(k){ if(!k.visible) return; k=k.parent; } const p=o.geometry.attributes.position, e=o.matrixWorld.elements, st=Math.max(1,Math.floor(p.count/200));
      for(let i=0;i<p.count;i+=st){ const x=p.getX(i),y=p.getY(i),z=p.getZ(i), wy=e[1]*x+e[5]*y+e[9]*z+e[13]; if(wy<-0.004){ n++; if(-wy>md){ md=-wy; w=o.userData.kind||'?'; wp=[e[0]*x+e[4]*y+e[8]*z+e[12],wy,e[2]*x+e[6]*y+e[10]*z+e[14]].map(v=>+v.toFixed(3)); } } } }); return n?{d:md,n,w,p:wp}:null; };
  S.step=(label)=>{ T.frame(1/60); S.f++; if(S.f%S.every) return; S.fresh(); const r=CLIP.check(S.cs,{held}); const L=S.loose(); if(L) r.floor['떨어진 조각('+L.w+')']={d:L.d,n:L.n,p:L.p}; if(S.stopAt&&S.f>=S.stopAt) throw 'STOP';
    for(const ty in r) for(const k in r[ty]){ const key=S.scen+(S.split?' ['+label+']':'')+' | '+ty+' | '+k, o=S.res[key]||(S.res[key]={d:0,fr:0,f:0,act:'',p:null}); o.fr++; if(r[ty][k].d>o.d){ o.d=r[ty][k].d; o.f=S.f; o.act=label; o.p=r[ty][k].p||null; } } };
  S.run=(label,sec,set)=>{ const n=Math.round(sec*60); for(let i=0;i<n;i++){ if(set) set(i/60); S.step(label); } };
  S.reset=(mode)=>{ C.hold=true; if(mode==='ai'){ T.startMatch('normal'); } else { T.startPractice(); T.setDummy(mode==='dummy'); } Object.assign(C,{mx:0,my:0,run:false,jumpQ:false,atkQ:null,blk:false,crouch:false,chg:false,chgRel:false,yaw:0,live:true}); for(let i=0;i<(mode==='ai'?60*3.2:120);i++) T.frame(1/60); S.rebuild(); };
  S.idle=()=>Object.assign(C,{mx:0,my:0,run:false,atkQ:null,blk:false,crouch:false,chg:false});
  const DIRS={'기본':{x:0,y:0},'↑':{x:0,y:1},'↓':{x:0,y:-1},'←':{x:-1,y:0},'→':{x:1,y:0},'↖':{x:-1,y:1},'↗':{x:1,y:1},'↙':{x:-1,y:-1},'↘':{x:1,y:-1}};
  S.SC={
    '서기·걷기':()=>{ S.reset('none'); S.run('서 있기',1.5); for(const [nm,x,y] of [['앞',0,1],['뒤',0,-1],['왼쪽',-1,0],['오른쪽',1,0],['앞왼',-0.7,0.7],['뒤오른',0.7,-0.7]]){ S.run('걷기 '+nm,1.6,()=>{ C.mx=x; C.my=y; }); S.idle(); S.run('멈춤',0.6); } },
    '달리기·돌기':()=>{ S.reset('none'); S.run('달리기',2,()=>{ C.my=1; C.run=true; }); S.idle(); S.run('멈춤',0.8); S.run('제자리 돌기',2,t=>{ C.yaw=t*3.2; }); S.run('걸으며 돌기',2,t=>{ C.my=1; C.yaw=3.2*2+t*2.4; }); S.idle(); S.run('빠르게 뒤돌기',1.2,t=>{ C.yaw=3.2*2+2.4*2+(t<0.1?0:Math.PI); }); },
    '점프':()=>{ S.reset('none'); S.run('제자리 점프',1.6,t=>{ if(t===0) C.jumpQ=true; }); S.run('달려서 점프',2.2,t=>{ C.my=1; C.run=true; if(Math.abs(t-0.8)<0.01) C.jumpQ=true; }); S.idle(); S.run('착지 뒤',1); },
    '앉기':()=>{ S.reset('none'); S.run('앉기',1.4,()=>{ C.crouch=true; }); for(const [nm,x,y] of [['앞',0,1],['뒤',0,-1],['왼쪽',-1,0],['오른쪽',1,0]]) S.run('앉아 걷기 '+nm,1.4,()=>{ C.crouch=true; C.mx=x; C.my=y; }); S.idle(); C.crouch=true; S.run('앉아 서기',0.4); S.run('앉아 점프',1.6,t=>{ C.crouch=true; if(t===0) C.jumpQ=true; }); S.idle(); S.run('일어서기',1); },
    '공격 8방향':()=>{ S.reset('none'); for(const [nm,D] of Object.entries(DIRS)){ S.run('공격 '+nm,0.9,t=>{ C.atkQ=t===0?D:null; }); S.run('쉼',0.5); } },
    '이어 베기·걸으며':()=>{ S.reset('none'); S.run('3번 이어 베기',1.6,t=>{ C.atkQ=(Math.abs(t-0)<0.01||Math.abs(t-0.35)<0.01||Math.abs(t-0.7)<0.01)?{x:0,y:0}:null; }); S.run('쉼',1); S.run('걸으며 베기',2,t=>{ C.my=1; C.atkQ=(Math.abs(t-0.3)<0.01||Math.abs(t-1.2)<0.01)?{x:t<1?1:-1,y:0}:null; }); S.idle(); S.run('쉼',0.8); },
    '앉아 공격':()=>{ S.reset('none'); S.run('앉기',1,()=>{ C.crouch=true; }); for(const [nm,D] of [['낮게 베기',{x:0,y:0}],['올려베기',{x:0,y:1}],['낮게 →',{x:1,y:0}]]){ S.run('앉아 '+nm,1,t=>{ C.crouch=true; C.atkQ=t===0?D:null; }); S.run('쉼',0.4,()=>{ C.crouch=true; }); } S.idle(); S.run('일어서기',0.8); },
    '강공격':()=>{ S.reset('none'); S.run('모으기 끝까지',1.7,()=>{ C.chg=true; }); C.chg=false; C.chgRel=true; S.run('강공격 베기',1.4,()=>{ }); S.run('쉼',1.2); S.run('조금 모으기',0.5,()=>{ C.chg=true; }); C.chg=false; C.chgRel=true; S.run('약하게 강공격',1.4); S.run('앉아 모으기',1.2,()=>{ C.crouch=true; C.chg=true; }); C.chg=false; C.chgRel=true; S.run('앉아 강공격',1.4,()=>{ C.crouch=true; }); S.idle(); S.run('쉼',0.8); },
    '막기':()=>{ S.reset('none'); S.run('막기',1.2,()=>{ C.blk=true; }); for(const [nm,x,y] of [['앞',0,1],['왼쪽',-1,0],['뒤',0,-1]]) S.run('막으며 걷기 '+nm,1.2,()=>{ C.blk=true; C.mx=x; C.my=y; }); S.idle(); S.run('앉아 막기',1.2,()=>{ C.crouch=true; C.blk=true; }); S.idle(); S.run('쉼',0.8); },
    '휘청':()=>{ S.reset('none'); const M=T.motion; S.run('휘청(앞에서 맞음)',1.4,t=>{ if(t===0) M.stagger(T.CLOCK.now,0.8,new T.V(0,0,-1),1); }); S.run('휘청(옆에서)',1.4,t=>{ if(t===0) M.stagger(T.CLOCK.now,0.8,new T.V(1,0,0),1); }); },
    '외다리':()=>{ S.reset('none'); T.slashNode('thighL',-0.25,[0,0,-1]); S.run('다리 잘림',1.5); S.rebuild(); S.run('외다리 서기',1); S.run('외다리 걷기',2.5,()=>{ C.my=1; }); S.idle(); S.run('외다리 공격',1,t=>{ C.atkQ=t===0?{x:0,y:0}:null; }); S.run('외다리 점프',1.6,t=>{ if(t===0) C.jumpQ=true; }); S.run('쉼',1); },
    '외다리 앉기':()=>{ for(const [cut,ly] of [['thighL',-0.25],['shinL',-0.2]]){ S.reset('none'); T.slashNode(cut,ly,[0,0,-1]); S.run('다리 잘림('+cut+')',1.5); S.rebuild(); S.run('외다리로 쪼그려 앉기',1.4,()=>{ C.crouch=true; });
        for(const [nm,x,y] of [['앞',0,1],['왼쪽',-1,0],['뒤',0,-1]]) S.run('앉아 콩콩 '+nm,1.4,()=>{ C.crouch=true; C.mx=x; C.my=y; }); S.idle();
        for(const [nm,D] of [['낮게 베기',{x:0,y:0}],['올려베기',{x:0,y:1}],['낮게 →',{x:1,y:0}]]){ S.run('앉아 '+nm,1,t=>{ C.crouch=true; C.atkQ=t===0?D:null; }); S.run('쉼',0.4,()=>{ C.crouch=true; }); }
        S.run('앉아 막기',1.2,()=>{ C.crouch=true; C.blk=true; }); S.idle(); S.run('앉아 모으기',1.2,()=>{ C.crouch=true; C.chg=true; }); C.chg=false; C.chgRel=true; S.run('앉아 강공격',1.4,()=>{ C.crouch=true; }); S.idle(); S.run('일어서기',1); } },
    '기기':()=>{ S.reset('none'); T.slashNode('thighL',-0.25,[0,0,-1]); for(let i=0;i<5;i++) T.frame(1/60); T.slashNode('thighR',-0.25,[0,0,-1]); S.run('두 다리 잘림',2); S.rebuild(); S.run('엎드림',1); for(const [nm,x,y] of [['앞',0,1],['왼쪽',-1,0],['뒤',0,-1]]) S.run('기기 '+nm,2,()=>{ C.mx=x; C.my=y; }); S.idle(); S.run('기며 가로베기',1.2,t=>{ C.atkQ=t===0?{x:0,y:0}:null; }); S.run('기며 내려찍기',1.2,t=>{ C.atkQ=t===0?{x:0,y:-1}:null; }); S.run('팔 점프',2,t=>{ if(t===0) C.jumpQ=true; }); S.run('쉼',1); },
    '기며 방향별':()=>{ S.reset('none'); T.slashNode('thighL',-0.25,[0,0,-1]); for(let i=0;i<5;i++) T.frame(1/60); T.slashNode('thighR',-0.25,[0,0,-1]); S.run('두 다리 잘림',2); S.rebuild(); S.run('엎드림',1);
      for(const [nm,D] of Object.entries(DIRS)){ S.run('쉼',0.8); S.run('앉아 '+nm,0.9,t=>{ C.atkQ=t===0?D:null; }); S.run('기며 '+nm,1.3,t=>{ C.my=1; C.atkQ=Math.abs(t-0.5)<0.01?D:null; }); S.idle(); } },
    '칼 뽑기·AI 앞':()=>{ C.hold=true; T.startMatch('normal'); Object.assign(C,{mx:0,my:0,run:false,jumpQ:false,atkQ:null,blk:false,crouch:false,chg:false,chgRel:false,yaw:0,live:true}); S.rebuild(); const D=T.dummy; D.ai.update=function(){ const c=this.c, fp=T.robot.motion.p; c.mx=0; c.my=0; c.atkQ=null; c.blk=false; c.crouch=false; c.yaw=Math.atan2(fp.x-this.Rb.motion.p.x,fp.z-this.Rb.motion.p.z); };
      S.run('라운드 시작·칼 뽑기',3.5); S.run('AI에게 걸어가기',3,()=>{ C.my=1; }); S.idle(); S.run('붙어 서기',1); S.run('붙어서 베기',1,t=>{ C.atkQ=t===0?{x:0,y:0}:null; }); S.run('붙어서 막기',1,()=>{ C.blk=true; }); S.idle(); S.run('붙어서 앉기',1.2,()=>{ C.crouch=true; }); S.idle();
      S.run('옆으로 돌며 붙기',3,()=>{ C.mx=1; C.my=0.4; C.yaw=Math.atan2(T.dummy.motion.p.x-T.motion.p.x,T.dummy.motion.p.z-T.motion.p.z); }); S.idle(); S.run('쉼',0.6); },
    'AI끼리 싸움':()=>{ C.hold=true; T.aiPlayer('hard'); T.startMatch('hard'); S.rebuild(); let built=0; S.run('AI 대 AI',45,()=>{ if(T.GAME.state==='intro'&&!built){ S.rebuild(); built=1; } if(T.GAME.state!=='intro') built=0; }); T.aiPlayer(null); },
    '쓰러짐':()=>{ C.hold=true; T.startMatch('normal'); Object.assign(C,{mx:0,my:0,atkQ:null,blk:false,crouch:false,yaw:0,live:true}); for(let i=0;i<60*3.2;i++) T.frame(1/60); S.rebuild(); const D=T.dummy; D.ai.update=function(){ const c=this.c; c.mx=0; c.my=0; c.atkQ=null; };
      T.cutDummy('chest',0.118,[-Math.sin(D.motion.yaw),0,-Math.cos(D.motion.yaw)]); S.run('코어 두동강 → 무릎',3); S.rebuild(); S.run('쓰러진 뒤',2); }
  };
});
if(process.env.DEBTRACE){ // 떨어진 조각: 충돌점과 실제 모양이 어긋나기 시작하는 순간 찾기
  const nm=process.env.DEBTRACE;
  const r=await page.evaluate((nm)=>{ window.__rs(12345); S.res={}; S.f=0; S.every=60; S.scen=nm; const T=window.__T, V=T.V, ev=[]; const st0=S.step;
    S.step=(label)=>{ st0(label); if(S.f%6) return; for(const b of T.physics.bodies){ b._id=b._id||Math.random().toString(36).slice(2,6); let mn=9; b.obj.updateMatrixWorld(true); b.obj.traverse(o=>{ if(!o.isMesh) return; const p=o.geometry.attributes.position; for(let i=0;i<p.count;i+=7){ const w=new V().fromBufferAttribute(p,i).applyMatrix4(o.matrixWorld); if(w.y<mn) mn=w.y; } });
        let pm=9; for(const q of b.pts){ const w=q.clone().applyQuaternion(b.obj.quaternion).add(b.obj.position); if(w.y<pm) pm=w.y; } const mis=pm-mn;
        if(!b._q0){ b._q0=new Map(); b.obj.traverse(o=>{ if(o.name&&!o.isMesh) b._q0.set(o,{q:o.quaternion.clone(),p:o.position.clone()}); }); }
        if(mis>(b._mis||0)+0.03){ const mv=[]; for(const [o,v] of b._q0){ const a=2*Math.acos(Math.min(1,Math.abs(v.q.dot(o.quaternion))))*57.3, d=v.p.distanceTo(o.position); if(a>2||d>0.01) mv.push(o.name+' '+a.toFixed(0)+'° '+(d*100).toFixed(1)+'cm'); } ev.push('   움직인 마디: '+mv.join(', '));
          ev.push(`f${S.f} 조각${b._id} 어긋남 ${(mis*100).toFixed(1)}cm (실제 ${(mn*100).toFixed(1)} 충돌점 ${(pm*100).toFixed(1)}) 나이 ${b.age.toFixed(2)} 잠듦 ${b.asleep} v${b.v.length().toFixed(2)} w${b.w.length().toFixed(1)}`); b._mis=mis; } } };
    try{ S.SC[nm](); }catch(e){ if(e!=='STOP') throw e; } return ev; },nm);
  console.log(r.slice(0,30).join('\n')); await browser.close(); process.exit(0); }
if(process.env.TRACE){ // TRACE="시나리오|시작|끝|x,y,z" : 그 사이 프레임마다 상태와 사진
  const [nm,f0,f1,pt]=process.env.TRACE.split('|'); const P=pt.split(',').map(Number);
  await page.evaluate(()=>document.querySelectorAll('#top,#viewSw,#camSw,#dumSw,#keys,#toast,#pad,#bJump,#bAtk,#bBlk,#heads,#hint,#hud,#banner,#menu').forEach(e=>e.style.display='none'));
  await page.evaluate(([nm,f0,f1,P,ev])=>{ window.__rs(12345); S.res={}; S.f=0; S.every=ev; S.scen=nm; S.stopAt=+f0; window.TR=[]; const T=window.__T;
    const st0=S.step; S.step=(label)=>{ st0(label); if(S.f>=+f0&&S.f<=+f1){ const R=T.robot, D=T.dummy, bc=T.bodyContact(R,D), M=R.motion, MD=D.motion;
        const cam=T.camera, V=T.V, c=new V(...P), dir=new V(Math.sin(MD.yaw+Math.PI/2),0.3,Math.cos(MD.yaw+Math.PI/2)).normalize(); cam.position.copy(c).addScaledVector(dir,1.3); cam.fov=45; cam.updateProjectionMatrix(); cam.lookAt(c); cam.updateMatrixWorld(); T.render();
        const AA=MD.atk; TR.push({f:S.f, img:T.renderer.domElement.toDataURL('image/jpeg',0.8), s:`AI공격 ${AA?(AA.mv?'mv':'')+(AA.strong?'강':'')+' bn'+(AA.bn?1:0)+' el'+(MD.atkEl(T.CLOCK.now)).toFixed(3)+' on'+(MD.atkOn?1:0):'-'} 나막기${M.blkW.toFixed(2)} | f${S.f} need${bc.need.toFixed(3)} gap${bc.gap.toFixed(3)} d${bc.d.toFixed(2)} | 나 ${M.mode} atk:${M.atk?M.atk.id:'-'} jump:${M.jump?M.jump.ph:'-'} p${M.p.x.toFixed(2)},${M.p.z.toFixed(2)} | AI atk:${MD.atk?MD.atk.id+(MD.atk.step?'+step':''):'-'} jump:${MD.jump?MD.jump.ph:'-'} p${MD.p.x.toFixed(2)},${MD.p.z.toFixed(2)} v${Math.hypot(MD.v.x,MD.v.z).toFixed(2)} cap${MD.vCap?MD.vCap.max.toFixed(2):'-'} feet ${['L','R'].map(k=>MD.feet[k].sw?k+'↑':k).join('')}`}); } if(S.f>=+f1) throw 'STOP'; };
    S.stopAt=0; try{ S.SC[nm](); }catch(e){ if(e!=='STOP') throw e; } },[nm,f0,f1,P,EVERY]);
  const tr=await page.evaluate(()=>window.TR); for(const t of tr){ console.log(t.s); fs.writeFileSync(`/tmp/tr_${t.f}.jpg`,Buffer.from(t.img.split(',')[1],'base64')); } await browser.close(); process.exit(0); }
if(process.env.SHOT){ // SHOT="시나리오|프레임|x,y,z|파일앞부분" : 그 프레임에서 멈추고 그 점을 두 방향에서 찍음
  const [nm,fr,pt,outp]=process.env.SHOT.split('|'); const P=pt.split(',').map(Number);
  await page.evaluate(()=>document.querySelectorAll('#top,#viewSw,#camSw,#dumSw,#keys,#toast,#pad,#bJump,#bAtk,#bBlk,#heads,#hint,#hud,#banner,#menu').forEach(e=>e.style.display='none'));
  if(process.env.UNDER) await page.evaluate(()=>{ window.__under=1; });
  const imgs=await page.evaluate(([nm,fr,P,ev])=>{ window.__rs(12345); S.res={}; S.f=0; S.every=ev; S.scen=nm; S.stopAt=+fr; try{ S.SC[nm](); }catch(e){ if(e!=='STOP') throw e; }
    const T=window.__T, cam=T.camera, V=T.V, c=new V(...P), M=T.motion, yaw=M.yaw, out=[], D=+(window.__camD||0.95);
    const bc=T.dummy?T.bodyContact(T.robot,T.dummy):null, names=R=>T.BF.names.filter(n=>R.nodes[n]&&R.live(R.nodes[n])&&(()=>{ let q=R.nodes[n]; while(q){ if(q===R.root) return true; q=q.parent; } return false; })());
    out.loose=[]; { const inPhys=new Set(); for(const b of (T.physics?T.physics.bodies:[])) b.obj.traverse(o=>inPhys.add(o));
      T.scene.traverse(o=>{ if(!o.isMesh||!o.userData.detached||!o.visible) return; let k=o; while(k){ if(!k.visible) return; k=k.parent; } const p=o.geometry.attributes.position; let mn=9; for(let i=0;i<p.count;i+=3){ const w=new V().fromBufferAttribute(p,i).applyMatrix4(o.matrixWorld); if(w.y<mn) mn=w.y; }
        if(mn<-0.03){ const ch=[]; let q=o; while(q&&ch.length<8){ ch.push((q.name||q.type)+(q.userData.kind?'['+q.userData.kind+']':'')); q=q.parent; } out.loose.push({mn:+mn.toFixed(3), phys:inPhys.has(o), chain:ch.join('<')}); } }); }
    out.phys=(T.physics?T.physics.bodies:[]).map(b=>{ let mn=9, n=0; b.obj.updateMatrixWorld(true); b.obj.traverse(o=>{ if(!o.isMesh) return; const p=o.geometry.attributes.position; for(let i=0;i<p.count;i+=3){ const w=new V().fromBufferAttribute(p,i).applyMatrix4(o.matrixWorld); if(w.y<mn) mn=w.y; n++; } });
      let pm=9; for(const q of b.pts){ const w=q.clone().applyQuaternion(b.obj.quaternion).add(b.obj.position); if(w.y<pm) pm=w.y; }
      return {mn:+mn.toFixed(3), pm:+pm.toFixed(3), np:b.pts.length, sleep:b.asleep, age:+b.age.toFixed(1), y:+b.obj.position.y.toFixed(3), n}; }).filter(o=>o.mn<-0.03);
    out.dbg=T.dummy&&{bc, me:names(T.robot), ai:names(T.dummy), meMode:T.robot.motion.mode, meCore:T.robot.core.state, aiCore:T.dummy.core.state, aiMode:T.dummy.motion.mode, cgap:T.robot.motion.cgap, vCap:T.robot.motion.vCap, aiCap:T.dummy.motion.vCap, d:Math.hypot(T.robot.motion.p.x-T.dummy.motion.p.x,T.robot.motion.p.z-T.dummy.motion.p.z)};
    const UNDER=!!window.__under; for(const a of [Math.PI/2, Math.PI*0.15, -Math.PI/2]){ const dir=new V(Math.sin(yaw+a),UNDER?-0.5:0.35,Math.cos(yaw+a)).normalize(); cam.position.copy(c).addScaledVector(dir,D); if(!UNDER&&cam.position.y<0.05) cam.position.y=0.05; cam.fov=45; cam.updateProjectionMatrix(); cam.up.set(0,1,0); cam.lookAt(c); cam.updateMatrixWorld(); T.render(); out.push(T.renderer.domElement.toDataURL('image/png')); }
    return {imgs:out, dbg:out.dbg, phys:out.phys, loose:out.loose}; },[nm,fr,P,EVERY]);
  console.log(JSON.stringify(imgs.phys)); console.log(JSON.stringify(imgs.loose.slice(0,8))); imgs.imgs.forEach((d,i)=>fs.writeFileSync(`${outp}_${i}.png`,Buffer.from(d.split(',')[1],'base64'))); console.log('shot ok', imgs.imgs.length); await browser.close(); process.exit(0); }
const names=ONLY.length?ONLY:await page.evaluate(()=>Object.keys(S.SC));
const all={};
for(const nm of names){ const t0=Date.now();
  const r=await page.evaluate(([nm,ev,sp])=>{ window.__rs(12345); S.res={}; S.f=0; S.every=ev; S.scen=nm; S.split=sp; S.SC[nm](); return S.res; },[nm,EVERY,!!process.env.SPLIT]);
  if(process.env.SPLIT){ const g={}; for(const [k,o] of Object.entries(r)){ const lab=k.slice(k.indexOf('[')+1,k.indexOf(']')), kk=k.split(' | ').slice(1).join(' | '); if(process.env.SPLIT!=='1'&&!kk.includes(process.env.SPLIT)) continue; (g[lab]=g[lab]||[]).push([kk,o]); }
    for(const [lab,arr] of Object.entries(g)){ arr.sort((a,b)=>b[1].d-a[1].d); console.log(`[${lab}] `+arr.slice(0,4).map(([kk,o])=>`${kk.replace('나:','').replace('나:','')} ${(o.d*100).toFixed(1)}cm×${o.fr}`).join(' · ')); } }
  Object.assign(all,r); const top=Object.entries(r).sort((a,b)=>b[1].d-a[1].d).slice(0,12);
  console.log(`\n== ${nm} (${((Date.now()-t0)/1000).toFixed(0)}초, 프레임 ${await page.evaluate(()=>S.f)})`); for(const [k,o] of top) console.log(`  ${(o.d*100).toFixed(1).padStart(5)}cm  ${String(o.fr).padStart(4)}회  ${k.split(' | ').slice(1).join(' | ')}  @${o.f} ${o.act}`);
}
fs.writeFileSync('/tmp/clip_tour.json',JSON.stringify(all)); console.log('\nerrors',errs.length); await browser.close();

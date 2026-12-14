// 공중 내려베기 확인: 서서 점프(누르는 때 여러 가지) · 다리 없을 때 팔 점프 · 착지 뒤 쉼 · 연습 로봇에 맞히기
import { chromium } from 'playwright'; import fs from 'fs'; import path from 'path';
const FILE=process.env.FILE||'robot.html';
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'] });
const page=await browser.newPage({ viewport:{width:640,height:360} }); const errs=[]; page.on('pageerror', e => { errs.push(e.message); console.log('[pageerror]', e.message); });
await page.addInitScript(()=>{ let s=31; Math.random=()=>{ s=(s*1103515245+12345)&0x7fffffff; return s/0x80000000; }; });
await page.route('https://cdn.jsdelivr.net/npm/three@0.170.0/**', async r => { const u=new URL(r.request().url()); await r.fulfill({status:200,contentType:'application/javascript',body:fs.readFileSync(path.join('/home/claude/robot/node_modules/three',u.pathname.replace('/npm/three@0.170.0/','')))}); });
await page.goto('file://'+path.resolve(FILE)+'?test'); await page.waitForFunction(() => window.__T && window.__T.ready);
const out=await page.evaluate(()=>{ const T=window.__T, C=T.ctl, o=[]; T.setRender(false);
  const fresh=(legless,dum)=>{ C.hold=true; T.setDummy(!!dum); T.startPractice(); Object.assign(C,{mx:0,my:0,run:false,jumpQ:false,atkQ:null,blk:false,crouch:false,chg:false,chgRel:false,yaw:0,live:true}); for(let i=0;i<230;i++) T.frame(1/60);
    const M=T.motion, R=T.robot; if(legless){ for(const S of ['L','R']) for(const ly of [-0.25,-0.2,-0.3]){ if(M.legState(R.legs[S])!=='ok') break; T.slashNode('thigh'+S,ly,[0,0,-1]); T.frame(1/60); } for(let i=0;i<150;i++) T.frame(1/60); } R.core.st=100; return [M,R]; };
  const run=(M,n,atAtk,tag)=>{ let st='', rec=-1, land=-1, prevJ=!!M.jump; for(let i=0;i<n;i++){ if(i===atAtk) C.atkQ={x:1,y:0}; T.frame(1/60);
      if(M.atk&&!st) st=`${i}f ${M.atk.air?'공중':'땅'}베기 mv=${Object.keys(window.__T.KMOVE||{}).length?'':''}${M.atk.mv===T.KMOVE.JD?'JD':M.atk.mv===T.KMOVE.CRD?'CRD':'other'} (점프 ${M.jump?M.jump.ph:'없음'})`;
      if(prevJ&&(!M.jump||M.jump.ph==='land')&&land<0) land=i; prevJ=!!M.jump&&M.jump.ph!=='land'; if(M.airRec>T.CLOCK.now&&rec<0) rec=i; }
    return `${tag}: ${st||'안 벰'} · 착지 ${land}f · 쉼 시작 ${rec}f`; };
  if(!T.KMOVE) o.push('(T.KMOVE 없음)');
  { const [M]=fresh(false); C.jumpQ=true; o.push(run(M,70,2,'① 서서: 점프 누르고 2프레임 뒤 공격 (뜨기 전)')); }
  { const [M]=fresh(false); C.jumpQ=true; o.push(run(M,70,20,'② 서서: 떠 있을 때 공격')); }
  { const [M]=fresh(false); C.jumpQ=true; let i0=0; for(;i0<70;i0++){ T.frame(1/60); if(!M.jump) break; } C.atkQ={x:1,y:0}; let st=''; for(let i=0;i<20;i++){ T.frame(1/60); if(M.atk&&!st) st=M.atk.air?'공중':'땅'; } o.push(`③ 서서: 그냥 점프 착지 뒤 공격 → ${st||'안 벰'} (쉼 없음 ${M.airRec<T.CLOCK.now})`); }
  { const [M]=fresh(false); C.jumpQ=true; for(let i=0;i<20;i++) T.frame(1/60); C.atkQ={x:0,y:0}; let landF=-1; for(let i=0;i<60;i++){ T.frame(1/60); if(!M.jump&&landF<0){ landF=i; C.jumpQ=true; C.my=1; } }
    const p0=M.p.clone(); for(let i=0;i<12;i++) T.frame(1/60); o.push(`④ 서서: 공중 베기 → 착지 직후 점프 눌러도 ${M.jump?'뜀(안 됨!)':'안 뜀'} · 쉬는 동안 0.2초에 ${p0.distanceTo(M.p).toFixed(2)}m`); C.my=0; }
  { const [M]=fresh(true); C.jumpQ=true; o.push(run(M,80,3,'⑤ 다리 없음: 팔 점프 누르고 바로 공격')); }
  { const [M]=fresh(true); C.jumpQ=true; o.push(run(M,80,25,'⑥ 다리 없음: 떠 있을 때 공격')); }
  // ⑦ 맞히기: 연습 로봇 앞 1.0m 에서 점프 내려베기 → 잘린 마디 수
  { const [M,R]=fresh(false,true); const D=T.dummy; const f=new T.V(Math.sin(M.yaw),0,Math.cos(M.yaw)); D.root.position.copy(M.p).addScaledVector(f,1.05); if(D.motion){ D.motion.p.copy(D.root.position); }
    for(let i=0;i<20;i++) T.frame(1/60); const cnt=()=>{ let n=0,pl=0; D.root.traverse(x=>{ if(x.isMesh&&!x.userData.detached){ n++; if(x.userData.kind==='plate') pl++; } }); return [n,pl]; };
    const [n0,p0]=cnt(); C.jumpQ=true; for(let i=0;i<14;i++) T.frame(1/60); C.atkQ={x:0,y:0}; for(let i=0;i<60;i++) T.frame(1/60); const [n1,p1]=cnt();
    o.push(`⑦ 연습 로봇에 점프 내려베기: 부품 ${n0}→${n1} 장갑 ${p0}→${p1} · 자른 마디 ${[...(M._lastCut||[])].length}`); }
  return o; });
console.log(out.join('\n')); console.log('errors',errs.length); await browser.close();

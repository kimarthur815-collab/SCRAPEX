// 지금 상태 확인: 다리 없을 때 팔 점프 방향 · 베는 중/쉬는 중 점프 · 공중 베기 · 서서 점프 방향 · 서서 점프 중 베기
import { chromium } from 'playwright'; import fs from 'fs'; import path from 'path';
const FILE=process.env.FILE||'robot.html';
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'] });
const page=await browser.newPage({ viewport:{width:640,height:360} }); const errs=[]; page.on('pageerror', e => { errs.push(e.message); console.log('[pageerror]', e.message); });
await page.route('https://cdn.jsdelivr.net/npm/three@0.170.0/**', async r => { const u=new URL(r.request().url()); await r.fulfill({status:200,contentType:'application/javascript',body:fs.readFileSync(path.join('/home/claude/robot/node_modules/three',u.pathname.replace('/npm/three@0.170.0/','')))}); });
await page.goto('file://'+path.resolve(FILE)+'?test'); await page.waitForFunction(() => window.__T && window.__T.ready);
const out=await page.evaluate(()=>{ const T=window.__T, C=T.ctl, o=[]; T.setRender(false);
  const fresh=(legless)=>{ C.hold=true; T.startPractice(); T.setDummy(false); Object.assign(C,{mx:0,my:0,run:false,jumpQ:false,atkQ:null,blk:false,crouch:false,chg:false,chgRel:false,yaw:0,live:true}); for(let i=0;i<230;i++) T.frame(1/60);
    const M=T.motion, R=T.robot; if(legless){ for(const S of ['L','R']) for(const ly of [-0.25,-0.2,-0.3]){ if(M.legState(R.legs[S])!=='ok') break; T.slashNode('thigh'+S,ly,[0,0,-1]); T.frame(1/60); } for(let i=0;i<150;i++) T.frame(1/60); } return [M,R]; };
  const loc=(M,p0)=>{ const d=M.p.clone().sub(p0), c=Math.cos(M.yaw), s=Math.sin(M.yaw); return `앞 ${(d.x*s+d.z*c).toFixed(2)} 왼 ${(d.x*c-d.z*s).toFixed(2)}`; };
  // ① 다리 없을 때 방향별 팔 점프
  for(const [nm,x,y] of [['제자리',0,0],['앞',0,1],['왼쪽',-1,0],['뒤',0,-1]]){ const [M]=fresh(true); const p0=M.p.clone(); C.mx=x; C.my=y; T.frame(1/60); C.jumpQ=true; let air=0; for(let i=0;i<70;i++){ T.frame(1/60); if(M.jump&&M.jump.ph==='air') air++; } C.mx=0; C.my=0; for(let i=0;i<30;i++) T.frame(1/60);
    o.push(`① 다리 없음 팔 점프 ${nm}: ${loc(M,p0)} (공중 ${(air/60).toFixed(2)}초)`); }
  // ② 다리 없음: 베는 중에 점프 · 쉬는 중에 점프
  { const [M]=fresh(true); C.atkQ={x:1,y:0}; T.frame(1/60); let f0=-1, js=-1; for(let i=0;i<90;i++){ if(i===8) C.jumpQ=true; T.frame(1/60); if(M.jump&&js<0) js=i; if(!M.atk&&f0<0) f0=i; }
    o.push(`② 다리 없음: 베기 시작 8프레임 뒤 점프 눌림 → 점프 시작 ${js}프레임 · 베기 끝 ${f0}프레임`); }
  { const [M]=fresh(true); C.atkQ={x:1,y:0}; T.frame(1/60); let e=-1; for(let i=0;i<60;i++){ T.frame(1/60); if(!M.atk&&e<0){ e=i; C.jumpQ=true; } } o.push(`   베기 끝난 직후 점프 → ${M.jump?'점프 중':'점프 '+(M.jumpDone?'함':'?')} (cd ${(M.atkCD-T.CLOCK.now).toFixed(2)})`); }
  // ③ 다리 없음: 점프 중 베기
  { const [M]=fresh(true); C.jumpQ=true; let got=''; for(let i=0;i<50;i++){ if(i===16) C.atkQ={x:0,y:0}; T.frame(1/60); if(M.atk&&!got) got=`프레임 ${i} (${M.jump?M.jump.ph:'착지 뒤'})`; } o.push(`③ 다리 없음: 점프 중 공격 → ${got||'안 벰'}`); }
  // ④ 서서 방향 점프
  for(const [nm,x,y] of [['제자리',0,0],['왼쪽',-1,0],['뒤',0,-1]]){ const [M]=fresh(false); const p0=M.p.clone(); C.mx=x; C.my=y; T.frame(1/60); C.jumpQ=true; for(let i=0;i<70;i++) T.frame(1/60); C.mx=0; C.my=0; for(let i=0;i<20;i++) T.frame(1/60); o.push(`④ 서서 점프 ${nm} (누르자마자): ${loc(M,p0)}`); }
  // ⑤ 서서 점프 중 베기
  { const [M]=fresh(false); C.jumpQ=true; let got=''; for(let i=0;i<60;i++){ if(i===18) C.atkQ={x:0,y:0}; T.frame(1/60); if(M.atk&&!got) got=`프레임 ${i} (${M.jump?M.jump.ph:'착지 뒤'})`; } o.push(`⑤ 서서 점프 중 공격 → ${got||'안 벰'}`); }
  // ⑥ 서서 베는 중 점프
  { const [M]=fresh(false); C.atkQ={x:1,y:0}; T.frame(1/60); let js=-1, f0=-1; for(let i=0;i<60;i++){ if(i===8) C.jumpQ=true; T.frame(1/60); if(M.jump&&js<0) js=i; if(!M.atk&&f0<0) f0=i; } o.push(`⑥ 서서 베기 8프레임 뒤 점프 → 점프 시작 ${js} · 베기 끝 ${f0}`); }
  return o; });
console.log(out.join('\n')); console.log('errors',errs.length); await browser.close();

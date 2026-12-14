// ① 다리 없고 왼팔도 잘림 → 오른손으로 칼 쥔 채 제자리 (기지 못함, 베기는 됨)  ② AI 대전: 칼 쥔 팔이 잘림 → 재기불능 3·2·1 → 패배
import { chromium } from 'playwright'; import fs from 'fs'; import path from 'path';
const FILE=process.env.FILE||'robot.html';
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'] });
const page=await browser.newPage({ viewport:{width:640,height:360} }); const errs=[]; page.on('pageerror', e => { errs.push(e.message); console.log('[pageerror]', e.message); });
await page.route('https://cdn.jsdelivr.net/npm/three@0.170.0/**', async r => { const u=new URL(r.request().url()); await r.fulfill({status:200,contentType:'application/javascript',body:fs.readFileSync(path.join('/home/claude/robot/node_modules/three',u.pathname.replace('/npm/three@0.170.0/','')))}); });
await page.goto('file://'+path.resolve(FILE)+'?test'); await page.waitForFunction(() => window.__T && window.__T.ready);
const r=await page.evaluate(()=>{ const T=window.__T, C=T.ctl, out=[]; T.setRender(false);
  C.hold=true; T.startPractice(); T.setDummy(false); Object.assign(C,{mx:0,my:0,atkQ:null,blk:false,crouch:false,chg:false,chgRel:false,yaw:0,live:true}); for(let i=0;i<200;i++) T.frame(1/60);
  T.slashNode('thighL',-0.25,[0,0,-1]); for(let i=0;i<5;i++) T.frame(1/60); T.slashNode('thighR',-0.25,[0,0,-1]); for(let i=0;i<120;i++) T.frame(1/60);
  T.slashNode('upperArmL',-0.12,[0,0,-1]); for(let i=0;i<90;i++) T.frame(1/60);
  const M=T.motion, K=T.robot.katana, p0=M.p.clone(); C.my=1; for(let i=0;i<120;i++) T.frame(1/60); C.my=0;
  out.push(`① 다리 없고 팔 하나: 모드 ${M.mode} · 칼 ${K.dropped?'놓침':'쥠'} · 쥔 손 ${M.swordHand} · 2초 앞으로 눌러 움직인 거리 ${p0.distanceTo(M.p).toFixed(3)}m`);
  C.atkQ={x:0,y:0}; let atk=false; for(let i=0;i<40;i++){ T.frame(1/60); C.atkQ=null; if(M.atk) atk=true; } out.push(`   베기 ${atk?'됨':'안 됨'}`);
  // ②
  T.startMatch('normal'); Object.assign(C,{mx:0,my:0,atkQ:null,blk:false,crouch:false,yaw:0,live:true}); for(let i=0;i<60*3.3;i++) T.frame(1/60);
  T.dummy.ai.update=function(){ const c=this.c; c.mx=0; c.my=0; c.atkQ=null; c.blk=false; };
  T.slashNode('upperArmR',-0.12,[0,0,-1]); for(let i=0;i<20;i++) T.frame(1/60); out.push(`   오른팔 잘림 → 칼 ${T.robot.katana.dropped?'놓침':'쥠'} (쥔 손 ${T.motion.holders?T.motion.holders(T.motion.mode,T.motion.armsLive()).join(''):'?'})`); T.slashNode('upperArmL',-0.12,[0,0,-1]); const banners=[]; let last='';
  for(let i=0;i<60*5;i++){ T.frame(1/60); const b=document.getElementById('banner'); const tx=b&&b.classList.contains('show')?b.textContent:''; if(tx&&tx!==last){ banners.push(`${(i/60).toFixed(2)}s ${tx}`); last=tx; } }
  out.push(`② 두 팔 다 잘림 → ${banners.join(' / ')} · 상태 ${T.GAME.state} 결과 ${T.GAME.res} 점수 ${T.GAME.wins.join(':')}`);
  return out; });
console.log(r.join('\n')); console.log('errors',errs.length); await browser.close();

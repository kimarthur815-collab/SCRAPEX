// 막힌 판 재현: 내 로봇은 다리·팔 없이 앉아 있고, AI는 다리 없이 기며 벤다 — 베기마다 무엇에 닿는지
import { chromium } from 'playwright'; import fs from 'fs'; import path from 'path';
const SC=process.argv[2]||'crawl', DIFF=process.argv[3]||'normal', FILE=process.env.FILE||'robot.html', out=process.argv[4]||'';
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'] });
const page = await browser.newPage({ viewport: {width:640,height:400} });
const errs=[]; page.on('pageerror', e => { errs.push(e.message); console.log('[pageerror]', e.message, (e.stack||'').split('\n').slice(0,4).join(' | ')); });
await page.route('https://cdn.jsdelivr.net/npm/three@0.170.0/**', async r => { const u=new URL(r.request().url()); await r.fulfill({status:200,contentType:'application/javascript',body:fs.readFileSync(path.join('/home/claude/robot/node_modules/three',u.pathname.replace('/npm/three@0.170.0/','')))}); });
await page.goto('file://'+path.resolve(FILE)+'?test'); await page.waitForFunction(() => window.__T && window.__T.ready);
const r=await page.evaluate(([SC,DIFF])=>{ const T=window.__T, G=T.GAME, V=T.V, log=[]; T.setRender(false); T.ctl.hold=true; T.ctl.live=true; T.startMatch(DIFF);
  for(let i=0;i<60;i++) T.frame(1/60);
  T.slashNode('thighL',-0.25,[0,0,-1]); T.frame(1/60); T.slashNode('thighR',-0.25,[0,0,-1]); T.frame(1/60);
  T.slashNode('upperArmL',-0.12,[0,0,-1]); T.frame(1/60); T.slashNode('upperArmR',-0.12,[0,0,-1]); for(let i=0;i<5;i++) T.frame(1/60);
  if(SC==='crawl'){ const D=T.dummy; for(const nm of ['thighL','thighR']){ T.cutDummy(nm,-0.25,[0,0,1]); T.frame(1/60); } }
  for(let i=0;i<200;i++) T.frame(1/60);   // 칼 다 뽑을 때까지
  // AI를 0.95m 앞에
  const P=T.robot.motion.p, D=T.dummy; D.motion.p.set(P.x,0,P.z+0.95); for(let i=0;i<30;i++) T.frame(1/60);
  log.push(`상태 ${G.state} 나 ${T.robot.motion.mode} 팔${T.robot.motion.armsLive().join('')} AI ${D.motion.mode} 칼 ${D.motion.draw.ph}`);
  let prev=null, n=0, hits=[];
  const nodeOf=o=>{ while(o&&!(o.isGroup&&o.name)) o=o.parent; return o; };
  for(let i=0;i<60*25&&!T.robot.core.dead;i++){ T.frame(1/60); const A=D.motion.atk;
    if(A&&A!==prev){ if(prev) log.push(`베기${n}: ${prev.bn?'막힘':''}${prev.cut&&prev.cut.size?'잘림 '+[...prev.cut].map(x=>x.name).join(','):''}${!prev.bn&&!(prev.cut&&prev.cut.size)?'안 닿음':''}`); prev=A; n++; } }
  const Ch=T.robot.nodes.chest; Ch.updateMatrixWorld(true); const cw=Ch.localToWorld(new V(0,0.118,0.143));
  log.push(`끝: 내 코어 ${T.robot.core.state} 내 가슴 칼자국 ${Ch.userData.nicks||0} 코어 앞면 높이 ${cw.y.toFixed(2)} 거리 ${Math.hypot(P.x-D.motion.p.x,P.z-D.motion.p.z).toFixed(2)} AI 베기 ${n} 상태 ${G.state}`);
  return log; },[SC,DIFF]);
console.log(r.join('\n')); console.log('errors',errs.length); await browser.close();

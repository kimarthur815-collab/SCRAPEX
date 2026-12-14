// 강공격 모으며 움직일 때 겹침: 제자리·앞·뒤·옆으로 걷기·제자리 돌기 (모으는 내내) — 부위별 가장 깊은 겹침
import { chromium } from 'playwright'; import fs from 'fs'; import path from 'path';
const FILE=process.env.FILE||'/home/claude/robot/robot.html';
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'] });
const page=await browser.newPage({ viewport:{width:320,height:240} }); const errs=[]; page.on('pageerror', e => { errs.push(e.message); console.log('[pageerror]', e.message); });
await page.route('https://cdn.jsdelivr.net/npm/three@0.170.0/**', async r => { const u=new URL(r.request().url()); await r.fulfill({status:200,contentType:'application/javascript',body:fs.readFileSync(path.join('/home/claude/robot/node_modules/three',u.pathname.split('/three@0.170.0/')[1]))}); });
await page.goto('file://'+FILE+'?test'); await page.waitForFunction(() => window.__T && window.__T.ready);
await page.addScriptTag({path:'fx/clip.js'});
const r=await page.evaluate((SC)=>{ const T=window.__T, C=T.ctl, out=[]; T.setRender(false); C.hold=true; T.startPractice(); T.setDummy(false); for(let i=0;i<240;i++) T.frame(1/60); const M=T.motion, R=T.robot;
  const held=Rr=>Object.entries(Rr.motion.grip||{}).filter(([k,v])=>v).map(([k])=>'hand'+k); const cl=[window.CLIP.build(R,'나')];
  for(const [nm,set] of [['제자리',()=>{}],['앞으로',()=>{C.my=1;}],['뒤로',()=>{C.my=-1;}],['왼쪽',()=>{C.mx=-1;}],['오른쪽',()=>{C.mx=1;}],['제자리 돌기',(i)=>{C.yaw+=0.05;}],['앉아서',()=>{C.crouch=true;}]].filter(([nm])=>!SC||SC.includes(nm))){
    const worst={}; C.chg=true; for(let i=0;i<110;i++){ C.mx=0; C.my=0; set(i); T.frame(1/60); if(i>12&&i%2===0){ const q=window.CLIP.check(cl,{held}); for(const [k,v] of Object.entries(q.self||{})) if(!worst[k]||v.d>worst[k]) worst[k]=v.d; } }
    C.chg=false; C.crouch=false; C.mx=0; C.my=0; for(let i=0;i<50;i++) T.frame(1/60);   // 모은 걸 취소 (놓기 대신: 놓으면 베기)
    const top=Object.entries(worst).sort((a,b)=>b[1]-a[1]).slice(0,3).map(([k,d])=>k.replace(/나:/g,'')+' '+(d*100).toFixed(1)).join(' · ');
    out.push(`${nm}: ${top||'-'}`); for(let i=0;i<60;i++) T.frame(1/60); }
  return out.join('\n'); },process.env.SCEN?process.env.SCEN.split(','):null);
console.log(r); console.log('errors',errs.length); await browser.close();

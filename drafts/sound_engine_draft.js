/* =====================================================================
   0-1. 소리 (92) — 효과음은 지금 코드로 만든 임시 소리 (일레븐랩스 크레딧이 1월 4일에 다시 차면 파일로 바꿈)
   - SND.play(이름,{at:월드 위치, vol, rate}) → 멀수록 작게 · 카메라 기준 왼쪽/오른쪽 · 같은 소리는 너무 붙어서 안 남
   - 소리 파일로 바꾸는 법: SND_FILES에 {이름:['sfx/이름_1.mp3', ...]}를 넣으면 그 파일을 씀 (여러 개면 무작위)
   - 첫 터치·클릭·키 때 AudioContext를 켬 (아이폰은 사용자 동작이 있어야 소리 남) · ?test면 소리 안 냄
   - 메뉴 아래 소리 막대 + 끄기 (기기에 저장)
   ===================================================================== */
const SND_FILES={};   // 예: {swing:['sfx/swing_1.mp3','sfx/swing_2.mp3']}
const SYN=(()=>{ // 소리 만들기: 모노 Float32Array (44.1kHz). 같은 이름·번호는 늘 같은 소리
  const SR=44100;
  const rng=a=>()=>{ a|=0; a=a+0x6D2B79F5|0; let t=Math.imul(a^a>>>15,1|a); t=t+Math.imul(t^t>>>7,61|t)^t; return ((t^t>>>14)>>>0)/4294967296; };
  const B=d=>new Float32Array(Math.ceil(d*SR));
  const ex=(t,d)=>Math.exp(-t/d);
  function band(a,r,t0,dur,fc,Q,env,amp){ // 거른 잡음 (가운데 주파수 fc(u), u=0~1)
    const i0=Math.floor(t0*SR), n=Math.floor(dur*SR), q=1/Q; let lp=0,bp=0;
    for(let i=0;i<n&&i0+i<a.length;i++){ const u=i/n, f=2*Math.sin(Math.PI*Math.min(0.45*SR,fc(u))/SR), x=r()*2-1;
      lp+=f*bp; const hp=x-lp-q*bp; bp+=f*hp; a[i0+i]+=bp*env(u,i/SR)*amp; } }
  function ring(a,t0,f,dec,amp,att=0.0008){ // 쇠 울림 하나 (사인 · 지수 감쇠)
    const i0=Math.floor(t0*SR), n=Math.min(a.length-i0,Math.floor(dec*7*SR)), w=2*Math.PI*f/SR, ph=f*0.37;
    for(let i=0;i<n;i++){ const t=i/SR; a[i0+i]+=Math.sin(w*i+ph)*amp*Math.min(1,t/att)*ex(t,dec); } }
  function metal(a,t0,f0,R,A,D,amp,dk=1){ for(let k=0;k<R.length;k++) ring(a,t0,f0*R[k],D[k]*dk,A[k]*amp); }
  function tone(a,t0,dur,f,env,amp,H=[1]){ // 소리 높이 f(u)로 바뀌는 음 (배음 H)
    const i0=Math.floor(t0*SR), n=Math.floor(dur*SR); let ph=0;
    for(let i=0;i<n&&i0+i<a.length;i++){ const u=i/n; ph+=2*Math.PI*f(u)/SR; let s=0; for(let h=0;h<H.length;h++) s+=Math.sin(ph*(h+1))*H[h]; a[i0+i]+=s*env(u,i/SR)*amp; } }
  function thump(a,t0,f0,f1,dur,amp){ tone(a,t0,dur,u=>f1+(f0-f1)*Math.exp(-u*5),(u,t)=>Math.min(1,t/0.002)*Math.exp(-u*5),amp); }
  function clicks(a,r,t0,dur,dens,amp,fc=4000){ // 우두둑: 짧은 딸깍들 (뒤로 갈수록 드묾)
    const c=B(dur); for(let i=0;i<c.length;i++){ const u=i/c.length; if(r()<dens*(1-u)/SR){ const g=(0.4+0.6*r())*amp, L=Math.floor(SR*(0.0015+0.003*r())); for(let j=0;j<L&&i+j<c.length;j++) c[i+j]+=(r()*2-1)*g*(1-j/L); } }
    let p=0; const k=Math.exp(-2*Math.PI*fc/SR); const i0=Math.floor(t0*SR); for(let i=0;i<c.length&&i0+i<a.length;i++){ const x=c[i]; p=k*p+(1-k)*x; a[i0+i]+=x-p; } }   // 높은 소리만
  const att=(A,D)=>(u,t)=>t<A?t/A:Math.exp(-(t-A)/D);
  const bell=p=>(u)=>Math.pow(Math.sin(Math.PI*u),p);
  const SQ=[1,0,0.3,0,0.15];   // 부드러운 네모파
  function fin(a,peak){ let m=1e-6; for(const x of a) m=Math.max(m,Math.abs(x)); const g=peak/m, F=Math.min(a.length,Math.floor(0.008*SR)); for(let i=0;i<a.length;i++){ a[i]*=g; if(i>=a.length-F) a[i]*=(a.length-i)/F; } return a; }
  const MR=[1,1.47,2.09,2.76,3.63,4.95], MA=[1,.7,.55,.4,.3,.2], MD=[.45,.35,.3,.22,.16,.12];   // 칼날 울림 (어긋난 배음)
  const R={ // 이름: (r=난수, v=번호) → 소리
    swing(r){ const d=0.24+0.06*r(), a=B(d+0.02), c=500+300*r(); band(a,r,0,d,u=>c+2400*Math.pow(Math.sin(Math.PI*u),1.5),1.6,bell(2),1); band(a,r,0,d,u=>3800+1500*u,0.9,bell(3),0.25); tone(a,0,d,u=>1300+800*Math.sin(Math.PI*u),bell(3),0.03); return fin(a,0.8); },
    swingS(r){ const d=0.42+0.05*r(), a=B(d+0.03); band(a,r,0,d,u=>260+1500*Math.pow(Math.sin(Math.PI*u),1.3),1.2,bell(1.6),1); band(a,r,0,d,u=>170,2,bell(2),0.6); band(a,r,0,d,u=>3200,0.8,bell(4),0.2); return fin(a,0.9); },
    charge(r){ const d=1.3, a=B(d); tone(a,0,d,u=>140*Math.pow(3,u),(u,t)=>Math.min(1,t/0.06)*(0.35+0.65*u),0.35,[1,0.5,0.3,0.15]); band(a,r,0,d,u=>700+2600*u,3,(u)=>0.2+0.8*u*u,0.25); tone(a,0,d,u=>9*Math.pow(2,u*2),()=>1,0); return fin(a,0.55); },
    chargeFull(r){ const a=B(0.9); metal(a,0,2350,[1,1.655,2.4,3.1],[1,.6,.4,.25],[.5,.35,.25,.15],0.7); ring(a,0,1175,0.35,0.3); return fin(a,0.6); },
    clash(r){ const a=B(1.0), f=1100+400*r(); metal(a,0,f,MR,MA,MD,0.6,0.8+0.4*r()); band(a,r,0,0.02,u=>6500,0.7,(u,t)=>Math.exp(-t/0.004),1.6); thump(a,0,230,140,0.07,0.5); return fin(a,0.95); },
    parry(r){ const a=B(1.2), f=1650+250*r(); metal(a,0,f,MR,MA,MD,0.6,1.1); metal(a,0.065,f*1.26,MR,MA,MD,0.4,0.9); band(a,r,0,0.02,u=>7000,0.7,(u,t)=>Math.exp(-t/0.004),1.4); tone(a,0.02,0.3,u=>2500+2600*u,(u)=>Math.sin(Math.PI*u),0.08); return fin(a,0.95); },
    guardBreak(r){ const a=B(1.3); metal(a,0,520+60*r(),MR,MA,MD,0.7,1.5); thump(a,0,150,55,0.3,1.2); band(a,r,0,0.16,u=>1500-800*u,0.8,(u,t)=>Math.exp(-t/0.05),1.2); clicks(a,r,0.02,0.3,900,0.5,2500); return fin(a,0.98); },
    hit(r){ const a=B(0.6), f=380+220*r(); metal(a,0,f,[1,1.71,2.53,3.4,4.6],[1,.6,.45,.3,.2],[.2,.13,.09,.06,.04],0.6); thump(a,0,170,85,0.1,1); band(a,r,0,0.02,u=>3600,0.8,(u,t)=>Math.exp(-t/0.005),1.1); return fin(a,0.95); },
    gash(r){ const d=0.2+0.05*r(), a=B(d+0.25); const g=[]; for(let i=0;i<40;i++) g.push(r()); band(a,r,0,d,u=>3600-1500*u,2,(u)=>(0.4+0.6*g[Math.floor(u*40)])*Math.sin(Math.PI*Math.min(1,u*1.4)),1); ring(a,0,900+200*r(),0.12,0.35); thump(a,0,140,80,0.06,0.5); return fin(a,0.8); },
    sever(r){ const d=0.32, a=B(0.9); const g=[]; for(let i=0;i<60;i++) g.push(r()); band(a,r,0,d,u=>4200-2400*u,1.6,(u)=>(0.3+0.7*g[Math.floor(u*60)])*Math.sin(Math.PI*Math.min(1,u*1.2)),1); clicks(a,r,0.05,0.18,2500,0.8,2000); metal(a,0.02,680+120*r(),[1,1.6,2.7],[1,.5,.3],[.35,.2,.12],0.45); thump(a,0.03,120,55,0.16,0.8); return fin(a,0.95); },
    clunk(r){ const a=B(0.55); thump(a,0,95+20*r(),50,0.2,1); metal(a,0,240+160*r(),[1,2.31,3.86],[1,.55,.3],[.22,.13,.08],0.45); band(a,r,0,0.012,u=>1800,0.8,(u,t)=>Math.exp(-t/0.003),0.6); return fin(a,0.8); },
    clank(r){ const a=B(0.7); metal(a,0,1700+500*r(),MR,MA,[.25,.2,.16,.12,.09,.07],0.5); band(a,r,0,0.01,u=>6000,0.8,(u,t)=>Math.exp(-t/0.002),0.8); return fin(a,0.7); },
    coreBreak(r){ const a=B(1.6); thump(a,0,95,38,0.5,1.2); clicks(a,r,0,0.45,5000,1,3000); for(let k=0;k<8;k++) band(a,r,0.03+k*0.045,0.03,u=>2600,4,(u)=>Math.sin(Math.PI*u),0.7*(1-k/9));
      tone(a,0.05,1.4,u=>520*Math.pow(0.07,u),(u,t)=>Math.min(1,t/0.01)*(1-u),0.45,[1,0.4,0.2]); metal(a,0,1900,[1,1.5,2.2],[1,.6,.4],[.3,.2,.12],0.35); return fin(a,0.98); },
    swordDrop(r){ const a=B(1.0); for(let k=0;k<3;k++) metal(a,[0,0.14,0.27][k]+0.02*r(),1900+400*r(),MR,MA,[.2,.16,.12,.1,.08,.06],[0.6,0.4,0.25][k]); clicks(a,r,0.02,0.4,400,0.35); return fin(a,0.75); },
    pickup(r){ const a=B(0.3); band(a,r,0,0.006,u=>4500,0.8,(u,t)=>Math.exp(-t/0.0015),1); ring(a,0.004,1500,0.06,0.3); tone(a,0.02,0.14,u=>300+140*u,bell(1),0.18,[1,.5,.3]); return fin(a,0.55); },
    step(r){ const a=B(0.22); thump(a,0,75+18*r(),45,0.09,1); ring(a,0.002,1050+350*r(),0.03,0.22); band(a,r,0,0.015,u=>650,1,(u,t)=>Math.exp(-t/0.004),0.5); tone(a,0.01,0.08,u=>420+80*r(),bell(2),0.04,[1,.5]); return fin(a,0.6); },
    jump(r){ const a=B(0.35); band(a,r,0,0.24,u=>1900-900*u,1,(u,t)=>Math.min(1,t/0.01)*(1-u),0.6); thump(a,0,115,60,0.1,0.8); return fin(a,0.6); },
    land(r){ const a=B(0.5); thump(a,0,82,38,0.2,1); band(a,r,0,0.05,u=>420,0.8,(u,t)=>Math.exp(-t/0.015),0.7); metal(a,0.005,300+60*r(),[1,2.31,3.86],[1,.5,.3],[.12,.08,.05],0.3); return fin(a,0.8); },
    crouch(r){ const a=B(0.32); tone(a,0,0.28,u=>165-50*u,bell(1.2),0.3,[1,.6,.4,.2]); band(a,r,0,0.28,u=>2100,2,bell(2),0.12); return fin(a,0.4); },
    boot(r){ const a=B(1.25); tone(a,0,0.6,u=>70*Math.pow(7.5,u),(u,t)=>Math.min(1,t/0.05)*(0.4+0.6*u),0.4,[1,.5,.25]); tone(a,0.6,0.09,u=>880,(u)=>1-u,0.35,SQ);
      band(a,r,0.62,0.36,u=>5200-2200*u,1.4,bell(1.5),0.5); ring(a,0.95,2600,0.35,0.35); return fin(a,0.7); },
    ui(r){ const a=B(0.08); band(a,r,0,0.004,u=>5000,0.8,(u,t)=>Math.exp(-t/0.001),0.8); tone(a,0,0.05,u=>1250,(u,t)=>Math.exp(-t/0.012),0.45); return fin(a,0.4); },
    unlock(r){ const a=B(0.75); thump(a,0,300,180,0.05,0.6); ring(a,0,900,0.08,0.4); [1319,1760,2637].forEach((f,k)=>tone(a,0.06+0.07*k,0.4,u=>f,(u,t)=>Math.min(1,t/0.004)*Math.exp(-t/0.12),0.3,[1,.2])); band(a,r,0.05,0.5,u=>7000,1,(u)=>(1-u)*0.5,0.15); return fin(a,0.6); },
    coin(r){ const a=B(0.4); tone(a,0,0.07,u=>1568,(u)=>1,0.35,[1,0,.2]); tone(a,0.07,0.3,u=>2093,(u,t)=>Math.exp(-t/0.09),0.35,[1,0,.2]); return fin(a,0.45); },
    rStart(r){ const a=B(0.2); tone(a,0,0.13,u=>660,(u,t)=>Math.min(1,t/0.004)*(1-u),0.5,SQ); return fin(a,0.45); },
    rGo(r){ const a=B(0.6); tone(a,0,0.5,u=>990,(u,t)=>Math.min(1,t/0.004)*Math.exp(-t/0.2),0.5,[1,.5,.3,.15]); tone(a,0,0.5,u=>1980,(u,t)=>Math.exp(-t/0.12),0.15); return fin(a,0.55); },
    koBeep(r){ const a=B(0.1); tone(a,0,0.08,u=>1000,(u,t)=>Math.min(1,t/0.003)*(1-u*0.5),0.4,SQ); return fin(a,0.38); },
    stamWarn(r){ const a=B(0.22); [0,0.11].forEach(t0=>tone(a,t0,0.07,u=>300,(u,t)=>Math.min(1,t/0.003)*(1-u),0.4,SQ)); return fin(a,0.35); },
    win(r){ const a=B(1.0); [523,659,784,1047].forEach((f,k)=>tone(a,k*0.1,k<3?0.14:0.6,u=>f,(u,t)=>Math.min(1,t/0.005)*Math.exp(-t/(k<3?0.1:0.25)),0.4,[1,.3,.1])); return fin(a,0.55); },
    lose(r){ const a=B(1.0); [523,415,349].forEach((f,k)=>tone(a,k*0.16,k<2?0.18:0.6,u=>f*(k<2?1:1-0.04*u),(u,t)=>Math.min(1,t/0.005)*Math.exp(-t/(k<2?0.12:0.3)),0.4,[1,.4,.2])); return fin(a,0.5); },
    draw(r){ const a=B(0.6); [0,0.18].forEach(t0=>tone(a,t0,0.3,u=>587,(u,t)=>Math.min(1,t/0.005)*Math.exp(-t/0.12),0.4,[1,.3])); return fin(a,0.45); },
    finalWin(r){ const a=B(2.0); [523,659,784,1047,1319].forEach((f,k)=>tone(a,k*0.12,0.3,u=>f,(u,t)=>Math.min(1,t/0.005)*Math.exp(-t/0.12),0.35,[1,.3])); [523,659,784,1047].forEach(f=>tone(a,0.62,1.3,u=>f,(u,t)=>Math.min(1,t/0.03)*Math.exp(-t/0.5),0.2,[1,.3,.1])); return fin(a,0.6); },
    finalLose(r){ const a=B(2.0); [392,349,311,262].forEach((f,k)=>tone(a,k*0.22,k<3?0.25:1.2,u=>f,(u,t)=>Math.min(1,t/0.005)*Math.exp(-t/(k<3?0.18:0.5)),0.35,[1,.4,.2])); tone(a,0,1.9,u=>65,(u,t)=>Math.min(1,t/0.2)*(1-u),0.25,[1,.5]); return fin(a,0.55); },
  };
  return { SR, names:Object.keys(R), make(name,v){ const f=R[name]; return f?f(rng(name.length*7919+v*104729+name.charCodeAt(0))):null; } };
})();
const SND={ ctx:null, out:null, comp:null, buf:{}, last:{}, voices:0, vol:0.8, mute:false, on:!TEST,
  VAR:{swing:3, swingS:2, clash:3, parry:2, hit:3, gash:3, sever:2, clunk:4, clank:3, step:4, land:2, jump:2},   // 소리마다 만들어 둘 개수 (무작위로 골라 씀)
  LVL:{swing:0.5, swingS:0.75, charge:0.45, chargeFull:0.55, clash:0.8, parry:0.9, guardBreak:1, hit:0.75, gash:0.6, sever:0.9, clunk:0.55, clank:0.45, coreBreak:1, swordDrop:0.7, pickup:0.5,
    step:0.32, jump:0.45, land:0.6, crouch:0.35, boot:0.6, ui:0.4, unlock:0.6, coin:0.5, rStart:0.5, rGo:0.6, koBeep:0.5, stamWarn:0.45, win:0.6, lose:0.6, draw:0.55, finalWin:0.7, finalLose:0.7},
  GAP:{step:0.04, clunk:0.05, clank:0.06, hit:0.03, gash:0.04, swing:0.03, ui:0.03, koBeep:0.2, stamWarn:0.35},   // 같은 소리끼리 최소 간격(초)
  load(){ try{ const v=localStorage.getItem('scrapex.vol'), m=localStorage.getItem('scrapex.mute'); if(v!==null) this.vol=clamp(+v,0,1); this.mute=m==='1'; }catch(_){} },
  save(){ try{ localStorage.setItem('scrapex.vol',String(this.vol)); localStorage.setItem('scrapex.mute',this.mute?'1':'0'); }catch(_){} },
  setVol(v){ this.vol=clamp(v,0,1); if(this.vol>0&&this.mute) this.mute=false; this.apply(); this.save(); },
  setMute(m){ this.mute=m; this.apply(); this.save(); },
  apply(){ if(this.out) this.out.gain.setTargetAtTime(this.mute?0:this.vol*this.vol,this.ctx.currentTime,0.02); },   // 막대는 귀에 고르게 들리게 제곱
  unlock(){ if(!this.on) return; if(!this.ctx){ const AC=window.AudioContext||window.webkitAudioContext; if(!AC){ this.on=false; return; }
      this.ctx=new AC(); this.comp=this.ctx.createDynamicsCompressor(); this.comp.threshold.value=-10; this.comp.ratio.value=6; this.comp.connect(this.ctx.destination);   // 한꺼번에 많이 나도 찢어지지 않게
      this.out=this.ctx.createGain(); this.out.gain.value=this.mute?0:this.vol*this.vol; this.out.connect(this.comp); this.loadFiles(); this.warm(); }
    if(this.ctx.state==='suspended') this.ctx.resume(); },
  warm(){ const L=SYN.names.slice(); const go=()=>{ const t=performance.now(); while(L.length&&performance.now()-t<6){ const n=L.shift(); for(let v=0;v<(this.VAR[n]||1);v++) this.get(n,v); } if(L.length) setTimeout(go,30); }; setTimeout(go,200); },   // 쉬는 틈에 미리 만들어 둠
  loadFiles(){ for(const n in SND_FILES) SND_FILES[n].forEach((u,v)=>fetch(u).then(r=>r.ok?r.arrayBuffer():null).then(b=>b&&this.ctx.decodeAudioData(b)).then(ab=>{ if(ab) (this.buf[n]||(this.buf[n]=[]))[v]={ab, file:true}; }).catch(()=>{})); },
  get(n,v){ const L=this.buf[n]||(this.buf[n]=[]); if(L[v]) return L[v].ab; const d=SYN.make(n,v); if(!d) return null; const ab=this.ctx.createBuffer(1,d.length,SYN.SR); ab.getChannelData(0).set(d); L[v]={ab}; return ab; },
  play(n,o={}){ if(!this.ctx||this.ctx.state!=='running'||this.mute||this.vol<=0) return null;
    const now=this.ctx.currentTime, gap=this.GAP[n]??0.02; if(now-(this.last[n]??-9)<gap||this.voices>28) return null; this.last[n]=now;
    const files=(this.buf[n]||[]).filter(x=>x&&x.file), nv=files.length?files.length:(this.VAR[n]||1), v=Math.floor(Math.random()*nv);
    const ab=files.length?files[v].ab:this.get(n,v); if(!ab) return null;
    let g=(this.LVL[n]??0.6)*(o.vol??1), pan=0;
    if(o.at){ camera.updateMatrixWorld(); const e=camera.matrixWorld.elements, dx=o.at.x-e[12], dy=o.at.y-e[13], dz=o.at.z-e[14], d=Math.hypot(dx,dy,dz);
      g*=clamp(2.2/Math.max(2.2,d),0.12,1); pan=clamp((dx*e[0]+dy*e[1]+dz*e[2])/Math.max(0.5,d),-1,1)*0.6; }   // 멀면 작게 · 카메라 오른쪽이면 오른쪽 귀
    if(g<0.01) return null;
    const s=this.ctx.createBufferSource(); s.buffer=ab; s.playbackRate.value=(o.rate??1)*(1+(Math.random()-0.5)*(o.jit??0.08));   // 높낮이 살짝 흔들기
    const G=this.ctx.createGain(); G.gain.value=g; let tail=G;
    if(pan&&this.ctx.createStereoPanner){ const P=this.ctx.createStereoPanner(); P.pan.value=pan; G.connect(P); tail=P; }
    s.connect(G); tail.connect(this.out); this.voices++; s.onended=()=>{ this.voices--; }; s.start(now+(o.delay||0));
    return { stop:(f=0.06)=>{ try{ G.gain.setTargetAtTime(0,this.ctx.currentTime,f/3); s.stop(this.ctx.currentTime+f); }catch(_){} } }; },
};
SND.load();
for(const ev of ['pointerdown','keydown','touchend']) addEventListener(ev,()=>SND.unlock(),{capture:true,passive:true});
addEventListener('click',e=>{ const b=e.target&&e.target.closest&&e.target.closest('button'); if(b&&!b.closest('#pad')) SND.play('ui'); },{capture:true});   // 버튼 누름

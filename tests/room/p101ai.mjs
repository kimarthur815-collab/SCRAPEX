import './stub.mjs'; import './tstub.mjs'; await import('./game.mjs');
const T=globalThis.__T; T.setRender(false); const dt=1/60;
for(let i=0;i<12;i++) T.frame(dt); T.GAME.prepAuto=true; T.startMatch('hard'); for(let i=0;i<12;i++) T.frame(dt);
T.OWN.ai.add('grapple'); T.OWN.ai.add('ghost'); T.resetAll(); T.aiPlayer('hard'); for(let i=0;i<10;i++) T.frame(dt);
const d=T.dummy, r=T.robot; let uses={}, last={}, hist={near:0,mid:0,far:0};
for(let i=0;i<60*40;i++){ T.frame(dt); const L=Math.hypot(r.motion.p.x-d.motion.p.x,r.motion.p.z-d.motion.p.z); hist[L<2?'near':L<4.4?'mid':'far']++;
  for(const k in d.pcd||{}) if(d.pcd[k]!==last[k]){ uses[k]=(uses[k]||0)+1; last[k]=d.pcd[k]; } }
console.log('uses',JSON.stringify(uses),'dist frames',JSON.stringify(hist),'state',T.GAME.state);

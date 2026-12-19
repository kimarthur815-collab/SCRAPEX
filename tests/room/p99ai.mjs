import './stub.mjs'; import './tstub.mjs'; await import('./game.mjs');
const T=globalThis.__T, THREE=T.THREE; T.setRender(false); const dt=1/60;
for(let i=0;i<12;i++) T.frame(dt); T.GAME.prepAuto=true; T.startMatch('hard'); for(let i=0;i<12;i++) T.frame(dt);
T.OWN.ai.add('crawler'); T.OWN.pl.add('rocket'); T.OWN.pl.add('blast');
T.resetAll(); for(let i=0;i<10;i++) T.frame(dt);
const d=T.dummy; console.log('ai parts',[...d.parts]);
let uses={}, t0=performance.now(); const orig=T.partUse;
let lastCd={}, walls=0, was=false; for(let i=0;i<60*40;i++){ T.frame(dt); const w=!!(T.dummy&&T.dummy.wallRun); if(w&&!was) walls++; was=w; const pc=T.dummy&&T.dummy.pcd||{}; for(const k in pc){ if(pc[k]!==lastCd[k]){ uses[k]=(uses[k]||0)+1; lastCd[k]=pc[k]; } } }
console.log('ai wall runs',walls,'ai part uses',JSON.stringify(uses),'state',T.GAME.state,'round',T.GAME.round,'ms/frame',((performance.now()-t0)/(60*25)).toFixed(2));

import './stub.mjs'; import './tstub.mjs';
await import('./game.mjs');
const T=globalThis.__T; T.setRender(false);
const dt=1/60, run=s=>{ for(let i=0;i<Math.round(s/dt);i++) T.frame(dt); };
run(1); T.startMatch('hard'); run(0.5); if(T.GAME.state==='prep') T.gearStart(); T.aiPlayer('hard');
const t0=Date.now(); let st=[]; for(let k=0;k<6;k++){ run(5); const f=T.dummy, R=T.robot; st.push(`${T.GAME.state} me:${R.plates.filter(p=>p.parent&&p.userData.kind==='plate').length}/${R.wt.M.toFixed(0)} foe:${f?f.plates.filter(p=>p.parent&&p.userData.kind==='plate').length:'-'}/${f?f.wt.M.toFixed(0):''}`); }
console.log(st.join(' | ')); console.log('ms per frame', ((Date.now()-t0)/(30*60)).toFixed(2));
try{ T.openShop(); console.log('shop ok'); }catch(e){ console.log('shop err', e.message); }

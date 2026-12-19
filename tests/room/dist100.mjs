import './stub.mjs'; import './tstub.mjs'; await import('./game.mjs');
const T=globalThis.__T, THREE=T.THREE; T.setRender(false); const dt=1/60, run=s=>{ for(let i=0;i<Math.round(s/dt);i++) T.frame(dt); };
run(1); T.startMatch('hard'); run(0.5); if(T.GAME.state==='prep') T.gearStart(); T.aiPlayer('hard');
const O=[]; const a=new THREE.Vector3(), b=new THREE.Vector3(), H=[], F=[];
for(let i=0;i<60*60;i++){ T.frame(dt); if(T.GAME.state!=='fight'||!T.dummy) continue; const r=T.robot,d=T.dummy; if(r.core.dead||d.core.dead) continue;
  H.push(r.core.faceW(0,a).distanceTo(d.core.faceW(0,b))); O.push(Math.hypot(a.x-d.motion.p.x,a.z-d.motion.p.z)); F.push(Math.hypot(r.motion.p.x-d.motion.p.x,r.motion.p.z-d.motion.p.z)); }
H.sort((x,y)=>x-y); F.sort((x,y)=>x-y); const q=(A,f)=>A[Math.floor(A.length*f)].toFixed(2);
console.log('core-core min',q(H,0),'p5',q(H,0.05),'p25',q(H,0.25),'median',q(H,0.5),' | feet min',q(F,0),'p5',q(F,0.05),'median',q(F,0.5));
const fr=(A,t)=>(A.filter(x=>x<t).length/A.length*100).toFixed(0)+'%'; console.log('old rule <1.0:',fr(O,1.0),' core<0.6:',fr(H,0.6),' core<0.45:',fr(H,0.45),' core<0.35:',fr(H,0.35));

import './stub.mjs'; import './tstub.mjs'; await import('./game.mjs');
const T=globalThis.__T, THREE=T.THREE; T.setRender(false); const dt=1/60, run=s=>{ for(let i=0;i<Math.round(s/dt);i++) T.frame(dt); };
run(0.2); T.GAME.prepAuto=true; T.startMatch('normal'); run(3.0);
let r=T.robot, d=T.dummy; d.ai=null; d.motion.ctl.mx=d.motion.ctl.my=0; T.partsDress(r,['crawler']);
// put me near +x wall (H=10): x=9.3, foe at x=6.3
r.motion.p.set(9.3,0,0); d.motion.p.set(6.6,0,0); r.motion.ctl.yaw=-Math.PI/2; r.motion.yaw=-Math.PI/2; run(0.6);
const n0=d.plates.filter(p=>p.userData.kind==='plate'&&p.parent&&p.parent!==T.scene).length;
r.motion.ctl.jumpQ=true; let maxY=0, atk=false, ph=[]; 
for(let i=0;i<120;i++){ T.frame(dt); maxY=Math.max(maxY,r.motion.y); if(r.motion.atk&&r.motion.atk.air) atk=true; const w=r.wallRun; const s=w?w.ph:'-'; if(ph[ph.length-1]!==s) ph.push(s); }
const n1=d.plates.filter(p=>p.userData.kind==='plate'&&p.parent&&p.parent!==T.scene).length;
const cut=Object.values(d.nodes).filter(n=>n.userData.detached).length; console.log('foe cut nodes',cut,'nicks',Object.values(d.nodes).reduce((a,n)=>a+(n.userData.nicks||0),0)); console.log('phases',ph.join('>'),'maxY',maxY.toFixed(2),'air attack',atk,'me x',r.motion.p.x.toFixed(2),'foe x',d.motion.p.x.toFixed(2),'foe plates',n0,'->',n1, 'jump', !!r.motion.jump);
// far from wall: normal jump
r.motion.p.set(0,0,0); run(0.8); r.motion.ctl.jumpQ=true; let my=0, wr=false; for(let i=0;i<60;i++){ T.frame(dt); my=Math.max(my,r.motion.y); if(r.wallRun) wr=true; } console.log('normal jump maxY',my.toFixed(2),'wallRun',wr);

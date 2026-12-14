// 겹침 검사기 (시험용): 바닥 뚫림 · 자기 부위끼리 · 로봇끼리 · 칼
// 부위마다 "속이 찬 칸"(복셀)과 겉면까지 깊이를 미리 만들어 두고, 다른 부위의 점이 그 안에 몇 cm 들어갔는지 잰다.
(function(){
  const T=window.__T, THREE=T.THREE;
  const BODY=['hips','spine','chest','neck','head','upperArmL','forearmL','handL','upperArmR','forearmR','handR','thighL','shinL','footL','thighR','shinR','footR'];
  const ADJ=new Set([['hips','spine'],['spine','chest'],['chest','neck'],['neck','head'],['chest','upperArmL'],['upperArmL','forearmL'],['forearmL','handL'],
    ['chest','upperArmR'],['upperArmR','forearmR'],['forearmR','handR'],['hips','thighL'],['thighL','shinL'],['shinL','footL'],['hips','thighR'],['thighR','shinR'],['shinR','footR']].flatMap(([a,b])=>[a+'|'+b,b+'|'+a]));
  const H=0.008, CAP=900;
  const _m=new THREE.Matrix4(), _v=new THREE.Vector3();
  function ownerBody(R,o){ let k=o.parent, finger=false, piston=false;
    while(k&&k!==R.root){ if(BODY.includes(k.name)&&R.nodes[k.name]===k) return {b:k.name,finger,piston}; if(/^[ft][LR]\d+$/.test(k.name)) finger=true; if(!k.name&&!(k.userData&&k.userData.cut)) piston=true; k=k.parent; }
    return null; }
  function edt1(f,n){ // 1D 제곱 거리 (Felzenszwalb)
    const d=new Float32Array(n), v=new Int32Array(n), z=new Float32Array(n+1); let k=0; v[0]=0; z[0]=-1e20; z[1]=1e20;
    for(let q=1;q<n;q++){ let s; for(;;){ const p=v[k]; s=((f[q]+q*q)-(f[p]+p*p))/(2*q-2*p); if(s<=z[k]){ k--; if(k<0){ k=0; break; } } else break; } k++; v[k]=q; z[k]=s; z[k+1]=1e20; }
    k=0; for(let q=0;q<n;q++){ while(z[k+1]<q) k++; const p=v[k]; d[q]=(q-p)*(q-p)+f[p]; } return d; }
  function buildSDF(tris){ // tris: Float32Array (9개씩, 부위 기준 좌표)
    const mn=[1e9,1e9,1e9], mx=[-1e9,-1e9,-1e9]; for(let i=0;i<tris.length;i+=3) for(let a=0;a<3;a++){ mn[a]=Math.min(mn[a],tris[i+a]); mx[a]=Math.max(mx[a],tris[i+a]); }
    for(let a=0;a<3;a++){ mn[a]-=2*H; mx[a]+=2*H; }
    const nx=Math.ceil((mx[0]-mn[0])/H), ny=Math.ceil((mx[1]-mn[1])/H), nz=Math.ceil((mx[2]-mn[2])/H);
    const cols=new Array(nx*ny); for(let i=0;i<cols.length;i++) cols[i]=null;
    const jx=0.000137, jy=0.000071;   // 모서리를 정확히 지나는 일이 없게 살짝 비킴
    for(let t=0;t<tris.length;t+=9){
      const ax=tris[t],ay=tris[t+1],az=tris[t+2],bx=tris[t+3],by=tris[t+4],bz=tris[t+5],cx=tris[t+6],cy=tris[t+7],cz=tris[t+8];
      const area=(bx-ax)*(cy-ay)-(cx-ax)*(by-ay); if(Math.abs(area)<1e-12) continue; const sg=area>0?1:-1;   // 위(+z)를 보면 나가는 면
      const i0=Math.max(0,Math.floor((Math.min(ax,bx,cx)-mn[0])/H-0.5)), i1=Math.min(nx-1,Math.ceil((Math.max(ax,bx,cx)-mn[0])/H-0.5));
      const j0=Math.max(0,Math.floor((Math.min(ay,by,cy)-mn[1])/H-0.5)), j1=Math.min(ny-1,Math.ceil((Math.max(ay,by,cy)-mn[1])/H-0.5));
      for(let i=i0;i<=i1;i++){ const px=mn[0]+(i+0.5)*H+jx; for(let j=j0;j<=j1;j++){ const py=mn[1]+(j+0.5)*H+jy;
        const w0=((bx-px)*(cy-py)-(cx-px)*(by-py))/area, w1=((cx-px)*(ay-py)-(ax-px)*(cy-py))/area, w2=1-w0-w1; if(w0<0||w1<0||w2<0) continue;
        const zz=w0*az+w1*bz+w2*cz, c=i*ny+j; (cols[c]||(cols[c]=[])).push(zz,sg); } } }
    const occ=new Uint8Array(nx*ny*nz);
    for(let i=0;i<nx;i++) for(let j=0;j<ny;j++){ const L=cols[i*ny+j]; if(!L) continue; const idx=[]; for(let q=0;q<L.length;q+=2) idx.push(q); idx.sort((a,b)=>L[a]-L[b]);
      let w=0, zp=null; for(const q of idx){ const zz=L[q], s=L[q+1]; if(w>0&&zp!==null){ const k0=Math.max(0,Math.ceil((zp-mn[2])/H-0.5)), k1=Math.min(nz-1,Math.floor((zz-mn[2])/H-0.5)); for(let k=k0;k<=k1;k++) occ[(i*ny+j)*nz+k]=1; } w+=(s<0?1:-1); zp=zz; } }
    // 안쪽 칸마다 겉면까지 거리 (3축 1D 거리 변환)
    const INF=1e10, D=new Float32Array(nx*ny*nz); for(let q=0;q<D.length;q++) D[q]=occ[q]?INF:0;
    const f=new Float32Array(Math.max(nx,ny,nz));
    for(let i=0;i<nx;i++) for(let j=0;j<ny;j++){ const o=(i*ny+j)*nz; for(let k=0;k<nz;k++) f[k]=D[o+k]; const d=edt1(f,nz); for(let k=0;k<nz;k++) D[o+k]=d[k]; }
    for(let i=0;i<nx;i++) for(let k=0;k<nz;k++){ for(let j=0;j<ny;j++) f[j]=D[(i*ny+j)*nz+k]; const d=edt1(f,ny); for(let j=0;j<ny;j++) D[(i*ny+j)*nz+k]=d[j]; }
    for(let j=0;j<ny;j++) for(let k=0;k<nz;k++){ for(let i=0;i<nx;i++) f[i]=D[(i*ny+j)*nz+k]; const d=edt1(f,nx); for(let i=0;i<nx;i++) D[(i*ny+j)*nz+k]=d[i]; }
    // 바깥 칸마다 몸까지 거리 (캡슐이 몸보다 얼마나 튀어나왔나 볼 때)
    const O=new Float32Array(nx*ny*nz); for(let q=0;q<O.length;q++) O[q]=occ[q]?0:INF;
    for(let i=0;i<nx;i++) for(let j=0;j<ny;j++){ const o=(i*ny+j)*nz; for(let k=0;k<nz;k++) f[k]=O[o+k]; const d=edt1(f,nz); for(let k=0;k<nz;k++) O[o+k]=d[k]; }
    for(let i=0;i<nx;i++) for(let k=0;k<nz;k++){ for(let j=0;j<ny;j++) f[j]=O[(i*ny+j)*nz+k]; const d=edt1(f,ny); for(let j=0;j<ny;j++) O[(i*ny+j)*nz+k]=d[j]; }
    for(let j=0;j<ny;j++) for(let k=0;k<nz;k++){ for(let i=0;i<nx;i++) f[i]=O[(i*ny+j)*nz+k]; const d=edt1(f,nx); for(let i=0;i<nx;i++) O[(i*ny+j)*nz+k]=d[i]; }
    for(let q=0;q<O.length;q++) O[q]=Math.sqrt(O[q])*H;
    for(let q=0;q<D.length;q++) D[q]=occ[q]?Math.sqrt(D[q])*H:0;
    let filled=0; for(let q=0;q<occ.length;q++) filled+=occ[q];
    return {mn,nx,ny,nz,D,O,occ,filled};
  }
  function build(R,label){
    R.root.updateMatrixWorld(true);
    const bodies={}; for(const n of BODY){ const node=R.nodes[n]; bodies[n]={name:n,node,samp:[],sdfTris:[],lmn:[1e9,1e9,1e9],lmx:[-1e9,-1e9,-1e9]}; }
    const inv=new THREE.Matrix4();
    R.root.traverse(o=>{ if(!o.isMesh||!o.geometry) return; const ow=ownerBody(R,o); if(!ow||ow.piston) return; const B=bodies[ow.b];
      const pos=o.geometry.attributes.position, n=pos.count, step=Math.max(1,Math.floor(n/ (ow.finger?40:CAP)));
      const idx=[]; for(let i=0;i<n;i+=step) idx.push(i); B.samp.push({m:o,idx:new Int32Array(idx),pos});
      inv.copy(B.node.matrixWorld).invert(); _m.multiplyMatrices(inv,o.matrixWorld);
      for(let i=0;i<n;i++){ _v.fromBufferAttribute(pos,i).applyMatrix4(_m); for(let a=0;a<3;a++){ const c=_v.getComponent(a); B.lmn[a]=Math.min(B.lmn[a],c); B.lmx[a]=Math.max(B.lmx[a],c); } }
      if(ow.finger) return;
      const ix=o.geometry.index, tc=ix?ix.count:n, arr=new Float32Array(tc*3);
      for(let t=0;t<tc;t++){ _v.fromBufferAttribute(pos,ix?ix.getX(t):t).applyMatrix4(_m); arr[t*3]=_v.x; arr[t*3+1]=_v.y; arr[t*3+2]=_v.z; }
      B.sdfTris.push(arr); });
    const t0=performance.now();
    for(const n of BODY){ const B=bodies[n]; let L=0; for(const a of B.sdfTris) L+=a.length; if(L<27){ B.sdf=null; B.dead=true; B.c=new THREE.Vector3(); B.r=0; continue; } const all=new Float32Array(L); let o=0; for(const a of B.sdfTris){ all.set(a,o); o+=a.length; } B.sdf=buildSDF(all); B.sdfTris=null;
      B.c=new THREE.Vector3((B.lmn[0]+B.lmx[0])/2,(B.lmn[1]+B.lmx[1])/2,(B.lmn[2]+B.lmx[2])/2); B.r=Math.hypot(B.lmx[0]-B.lmn[0],B.lmx[1]-B.lmn[1],B.lmx[2]-B.lmn[2])/2; }
    const kat=R.katana&&R.katana.g, ksamp=[]; if(kat) kat.traverse(o=>{ if(!o.isMesh) return; const pos=o.geometry.attributes.position, step=Math.max(1,Math.floor(pos.count/400)); const idx=[]; for(let i=0;i<pos.count;i+=step) idx.push(i); ksamp.push({m:o,idx:new Int32Array(idx),pos}); });
    return {R,label,bodies,ksamp,ms:Math.round(performance.now()-t0)};
  }
  const _inv=new THREE.Matrix4(), _c=new THREE.Vector3(), _p=new THREE.Vector3();
  function depthIn(B,pw){ _p.copy(pw).applyMatrix4(B._inv); const S=B.sdf, i=Math.floor((_p.x-S.mn[0])/H), j=Math.floor((_p.y-S.mn[1])/H), k=Math.floor((_p.z-S.mn[2])/H);
    if(i<0||j<0||k<0||i>=S.nx||j>=S.ny||k>=S.nz) return 0; return S.D[(i*S.ny+j)*S.nz+k]; }
  function live(C,n){ const B=C.bodies[n]; let k=B.node; while(k){ if(k===C.R.root) return true; if(k.userData&&k.userData.detached) return false; k=k.parent; } return false; }
  function prep(C){ for(const n of BODY){ const B=C.bodies[n]; B.on=!B.dead&&live(C,n); B._inv=(B._inv||new THREE.Matrix4()).copy(B.node.matrixWorld).invert(); B.wc=(B.wc||new THREE.Vector3()).copy(B.c).applyMatrix4(B.node.matrixWorld); } }
  function pts(s,fn){ const e=s.m.matrixWorld.elements; for(let q=0;q<s.idx.length;q++){ const i=s.idx[q]; const x=s.pos.getX(i), y=s.pos.getY(i), z=s.pos.getZ(i);
    _v.set(e[0]*x+e[4]*y+e[8]*z+e[12], e[1]*x+e[5]*y+e[9]*z+e[13], e[2]*x+e[6]*y+e[10]*z+e[14]); fn(_v); } }
  function pairCheck(A,B,out,key,min){ if(!A.on||!B.on) return; if(A.wc.distanceTo(B.wc)>A.r+B.r) return; let md=0, n=0; const wp=new THREE.Vector3();
    for(const s of A.samp){ if(!s.m.visible) continue; pts(s,p=>{ const d=depthIn(B,p); if(d>min){ n++; if(d>md){ md=d; wp.copy(p); } } }); }
    if(n){ const o=out[key]||(out[key]={d:0,n:0,p:null}); o.n+=n; if(md>o.d){ o.d=md; o.p=wp.toArray().map(v=>+v.toFixed(3)); } } }
  function check(Cs,opt={}){ // Cs: build 결과들 · 반환: {floor:{부위:{d,n}}, self:{'A>B':{d,n}}, robot:{...}, sword:{...}}
    const min=opt.min??0.004; T.scene.updateMatrixWorld(true); for(const C of Cs) prep(C);
    const out={floor:{},self:{},robot:{},sword:{}};
    for(const C of Cs){ for(const a of BODY){ const A=C.bodies[a]; if(!A.on) continue;
        let fm=0, fn=0, fp=null; for(const s of A.samp){ if(!s.m.visible) continue; pts(s,p=>{ if(p.y<-min){ fn++; if(-p.y>fm){ fm=-p.y; fp=p.toArray(); } } }); } if(fn) out.floor[C.label+':'+a]={d:fm,n:fn,p:fp.map(v=>+v.toFixed(3))};
        for(const b of BODY){ if(a===b||ADJ.has(a+'|'+b)) continue; pairCheck(A,C.bodies[b],out.self,C.label+':'+a+'>'+b,min); }
        for(const D of Cs){ if(D===C) continue; for(const b of BODY) pairCheck(A,D.bodies[b],out.robot,C.label+':'+a+'>'+D.label+':'+b,min); } }
      // 칼: 쥔 손 빼고 내 몸 · 상대 몸 · 바닥
      const kg=C.R.katana&&C.R.katana.g; if(kg&&kg.visible&&kg.parent){ const held=opt.held?opt.held(C.R):[];
        let fm=0, fn=0, fp=null; for(const s of C.ksamp) pts(s,p=>{ if(p.y<-min){ fn++; if(-p.y>fm){ fm=-p.y; fp=p.toArray(); } } }); if(fn) out.floor[C.label+':칼']={d:fm,n:fn,p:fp.map(v=>+v.toFixed(3))};
        for(const D of Cs) for(const b of BODY){ if(D===C&&held.includes(b)) continue; const B=D.bodies[b]; if(!B.on) continue; let md=0,n=0;
          let sp=null; for(const s of C.ksamp) pts(s,p=>{ if(B.wc.distanceTo(p)>B.r) return; const d=depthIn(B,p); if(d>min){ n++; if(d>md){ md=d; sp=p.toArray(); } } });
          if(n) out.sword[C.label+':칼>'+D.label+':'+b]={d:md,n,p:sp.map(v=>+v.toFixed(3))}; } } }
    return out; }
  function segD(p,a,b){ const ab=_c.copy(b).sub(a), t=Math.max(0,Math.min(1,_v.copy(p).sub(a).dot(ab)/Math.max(1e-9,ab.lengthSq()))); return p.distanceTo(_v.copy(a).addScaledVector(ab,t)); }
  function capFit(C,caps){ // 캡슐이 몸 모양과 얼마나 맞나: over = 캡슐이 몸 밖으로 튀어나온 정도, under = 몸이 캡슐 밖으로 삐져나온 정도
    caps=caps||C.R.capsules; C.R.root.updateMatrixWorld(true); const res={}, inv=new THREE.Matrix4();
    const own=o=>{ let k=o; while(k&&k!==C.R.root){ if(BODY.includes(k.name)&&C.R.nodes[k.name]===k) return k.name; k=k.parent; } return null; };
    const byB={}; for(const c of caps){ const b=own(c.obj); if(!b) continue; const B=C.bodies[b]; inv.copy(B.node.matrixWorld).invert(); const m=new THREE.Matrix4().multiplyMatrices(inv,c.obj.matrixWorld);
      (byB[b]||(byB[b]=[])).push({a:c.a.clone().applyMatrix4(m), b:c.b.clone().applyMatrix4(m), r:c.r}); }
    for(const b of BODY){ const B=C.bodies[b], S=B.sdf, L=byB[b]||[]; if(!S) continue; let over=[], under=[];
      const look=(p,F)=>{ const i=Math.floor((p.x-S.mn[0])/H), j=Math.floor((p.y-S.mn[1])/H), k=Math.floor((p.z-S.mn[2])/H); if(i<0||j<0||k<0||i>=S.nx||j>=S.ny||k>=S.nz) return F===S.O?0.05:0; return F[(i*S.ny+j)*S.nz+k]; };
      for(const c of L){ const ax=c.b.clone().sub(c.a), len=ax.length(), u=len>1e-6?ax.clone().divideScalar(len):new THREE.Vector3(0,1,0), t1=new THREE.Vector3(1,0,0); if(Math.abs(u.dot(t1))>0.9) t1.set(0,0,1); const e1=t1.clone().cross(u).normalize(), e2=u.clone().cross(e1);
        for(let q=0;q<400;q++){ const t=Math.random()*(len+2*c.r)-c.r, th=Math.random()*Math.PI*2; let p;
          if(t<0||t>len){ const cen=t<0?c.a:c.b, dir=new THREE.Vector3().randomDirection(); if(dir.dot(u)*(t<0?-1:1)<0) dir.negate(); p=cen.clone().addScaledVector(dir,c.r); }
          else p=c.a.clone().addScaledVector(u,t).addScaledVector(e1,Math.cos(th)*c.r).addScaledVector(e2,Math.sin(th)*c.r);
          over.push(look(p,S.O)); } }
      const P=new THREE.Vector3(); for(let i=1;i<S.nx-1;i++) for(let j=1;j<S.ny-1;j++) for(let k=1;k<S.nz-1;k++){ const q=(i*S.ny+j)*S.nz+k; if(!S.occ[q]) continue;
        if(S.occ[q-1]&&S.occ[q+1]&&S.occ[q-S.nz]&&S.occ[q+S.nz]&&S.occ[q-S.ny*S.nz]&&S.occ[q+S.ny*S.nz]) continue;   // 겉면 칸만
        P.set(S.mn[0]+(i+0.5)*H,S.mn[1]+(j+0.5)*H,S.mn[2]+(k+0.5)*H); let md=1e9; for(const c of L) md=Math.min(md,segD(P,c.a,c.b)-c.r); under.push(L.length?Math.max(0,md):0.2); }
      const pct=(A,f)=>{ if(!A.length) return 0; A.sort((x,y)=>x-y); return A[Math.min(A.length-1,Math.floor(A.length*f))]; };
      res[b]={n:L.length, over90:+(pct(over,0.9)*100).toFixed(1), overMax:+(pct(over,1)*100).toFixed(1), under90:+(pct(under,0.9)*100).toFixed(1), underMax:+(pct(under,1)*100).toFixed(1)}; }
    return res; }
  function fitCaps(C,b,K,q){ // 부위 하나를 캡슐 K개로: 속 칸을 K무리로 나누고(k-means) 무리마다 긴 축을 따라 캡슐 · q: 반지름을 겉면 칸의 몇 % 덮게
    const B=C.bodies[b], S=B.sdf; if(!S) return []; const P=[], Bd=[];
    for(let i=0;i<S.nx;i++) for(let j=0;j<S.ny;j++) for(let k=0;k<S.nz;k++){ const x=(i*S.ny+j)*S.nz+k; if(!S.occ[x]) continue; const v=[S.mn[0]+(i+0.5)*H,S.mn[1]+(j+0.5)*H,S.mn[2]+(k+0.5)*H]; P.push(v);
      const bd=i===0||j===0||k===0||i===S.nx-1||j===S.ny-1||k===S.nz-1||!(S.occ[x-1]&&S.occ[x+1]&&S.occ[x-S.nz]&&S.occ[x+S.nz]&&S.occ[x-S.ny*S.nz]&&S.occ[x+S.ny*S.nz]); if(bd) Bd.push(v); }
    // k-means (처음 중심: 긴 축을 따라 고르게)
    const mean=a=>{ const m=[0,0,0]; for(const v of a){ m[0]+=v[0]; m[1]+=v[1]; m[2]+=v[2]; } return m.map(x=>x/Math.max(1,a.length)); };
    const pca=a=>{ const m=mean(a); let c=[[0,0,0],[0,0,0],[0,0,0]]; for(const v of a){ const d=[v[0]-m[0],v[1]-m[1],v[2]-m[2]]; for(let r=0;r<3;r++) for(let s2=0;s2<3;s2++) c[r][s2]+=d[r]*d[s2]; }
      let u=[1,0.3,0.2]; for(let it=0;it<40;it++){ const w=[c[0][0]*u[0]+c[0][1]*u[1]+c[0][2]*u[2], c[1][0]*u[0]+c[1][1]*u[1]+c[1][2]*u[2], c[2][0]*u[0]+c[2][1]*u[1]+c[2][2]*u[2]]; const l=Math.hypot(...w)||1; u=w.map(x=>x/l); } return {m,u}; };
    const g=pca(P); const pr=P.map(v=>(v[0]-g.m[0])*g.u[0]+(v[1]-g.m[1])*g.u[1]+(v[2]-g.m[2])*g.u[2]); const lo=Math.min(...pr), hi=Math.max(...pr);
    let cen=[]; for(let k=0;k<K;k++){ const t=lo+(hi-lo)*(k+0.5)/K; cen.push([g.m[0]+g.u[0]*t,g.m[1]+g.u[1]*t,g.m[2]+g.u[2]*t]); }
    let as=new Int32Array(P.length);
    for(let it=0;it<25;it++){ for(let i=0;i<P.length;i++){ let bd=1e9, bi=0; for(let k=0;k<K;k++){ const d=(P[i][0]-cen[k][0])**2+(P[i][1]-cen[k][1])**2+(P[i][2]-cen[k][2])**2; if(d<bd){ bd=d; bi=k; } } as[i]=bi; }
      for(let k=0;k<K;k++){ const a=P.filter((_,i)=>as[i]===k); if(a.length) cen[k]=mean(a); } }
    const V3=THREE.Vector3, caps=[];
    for(let k=0;k<K;k++){ const a=P.filter((_,i)=>as[i]===k); if(a.length<4) continue; const e=pca(a); const t=a.map(v=>(v[0]-e.m[0])*e.u[0]+(v[1]-e.m[1])*e.u[1]+(v[2]-e.m[2])*e.u[2]); t.sort((x,y)=>x-y);
      const t0=t[Math.floor(t.length*0.02)], t1=t[Math.floor(t.length*0.98)], A=new V3(e.m[0]+e.u[0]*t0,e.m[1]+e.u[1]*t0,e.m[2]+e.u[2]*t0), Bp=new V3(e.m[0]+e.u[0]*t1,e.m[1]+e.u[1]*t1,e.m[2]+e.u[2]*t1);
      caps.push({a:A,b:Bp,k}); }
    // 반지름: 그 캡슐에 가장 가까운 겉면 칸들을 q 만큼 덮게, 그리고 끝을 반지름만큼 줄임
    const Q=new V3(); const near=Bd.map(v=>{ Q.set(...v); let bd=1e9, bi=0; for(let i=0;i<caps.length;i++){ const d=segD(Q,caps[i].a,caps[i].b); if(d<bd){ bd=d; bi=i; } } return [bi,bd]; });
    for(let i=0;i<caps.length;i++){ const ds=near.filter(x=>x[0]===i).map(x=>x[1]).sort((x,y)=>x-y); const r=ds.length?ds[Math.min(ds.length-1,Math.floor(ds.length*q))]:0.03; caps[i].r=Math.max(0.02,r);
      const ax=caps[i].b.clone().sub(caps[i].a), L=ax.length(), sh=Math.min(L/2,caps[i].r*0.6); if(L>1e-6){ ax.normalize(); caps[i].a.addScaledVector(ax,sh); caps[i].b.addScaledVector(ax,-sh); } }
    return caps.map(c=>({obj:B.node,a:c.a,b:c.b,r:c.r})); }
  window.CLIP={build,check,capFit,fitCaps,BODY,ADJ,H};
})();

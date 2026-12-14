// ---- 칼 이펙트 (대안을 고르는 중 — 고르면 하나만 남긴다) ----
//  A 에너지 검기: 초승달 모양 파란 에너지 띠, 안에 가는 속도선이 흐르고 꼬리부터 빛 테두리를 남기며 흩어짐
//  B 번개: 옅은 띠 위로 파란 번개가 지직거리며 궤적과 칼을 타고, 팍 멈출 때 사방으로 튐
//  C 홀로그램 잔상: 지나간 자리마다 칼 모양 파란 홀로그램이 부채꼴로 남았다가 지직거리며 꺼짐
//  D 빛 입자: 칼날에서 파란 빛 가루가 쏟아져 흩날리다 반짝이며 사라짐
//  넷 다 밑에 같은 '궤적'(칼날이 쓸고 간 면 + 칼끝 길을 따라 카메라를 향한 띠)을 깔고 세기만 다르게.
//  - 뒤(게임 화면)에서 보면 세로로 베는 면이 거의 옆면만 보여 가는 줄이 되므로, 칼끝 길 띠가 그때 굵게 살아난다
//  - 색은 톤매핑 뒤에도 하얗게 날아가지 않을 만큼만 밝게 (밝은 건 아주 가는 선만), 밝은 바닥 위에선 바닥을 조금 가려 파란색을 지킴
const FX={style:'A', ember:'hot'};
const emberTint=()=>FX.ember==='blue'?'blue':'hot';
const FXP={ A:{I:1.0,W:0.52,S:1.0,life:0.3}, B:{I:0.4,W:0.3,S:0.55,life:0.2}, C:{I:0.3,W:0.4,S:0.45,life:0.2}, D:{I:0.38,W:0.3,S:0.5,life:0.24} };
const _fv=[...Array(10)].map(()=>V());
const FX_NOISE=`
float fxH(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
float fxN(vec2 p){ vec2 i=floor(p), f=fract(p); vec2 u=f*f*(3.0-2.0*f);
  return mix(mix(fxH(i),fxH(i+vec2(1.0,0.0)),u.x),mix(fxH(i+vec2(0.0,1.0)),fxH(i+vec2(1.0,1.0)),u.x),u.y); }
float fxF(vec2 p){ float s=0.0, a=0.5; for(int i=0;i<4;i++){ s+=a*fxN(p); p=p*2.03+vec2(17.1,9.7); a*=0.5; } return s*1.0667; }
float fxL(vec2 p){ return pow(1.0-abs(2.0*fxN(p)-1.0),6.0); }`;   // 가는 선 무늬
// 빛(더하기) + 덮기(알파): rgb는 내는 빛, a는 뒤를 얼마나 가릴지 → 밝은 바닥 위에서도 파랗게
const FX_BLEND={transparent:true, depthWrite:false, blending:THREE.CustomBlending, blendSrc:THREE.OneFactor, blendDst:THREE.OneMinusSrcAlphaFactor, blendSrcAlpha:THREE.OneFactor, blendDstAlpha:THREE.OneMinusSrcAlphaFactor};
function fxDyn(g,name,arr,n){ g.setAttribute(name,new THREE.BufferAttribute(arr,n).setUsage(THREE.DynamicDrawUsage)); }
function fxStripIdx(n){ const idx=[]; for(let i=0;i<n-1;i++){ const a=i*2; idx.push(a,a+1,a+2,a+2,a+1,a+3); } return idx; }

class FxRibbon{ // 궤적: 칼날이 쓸고 간 면(초승달) + 칼끝 길을 따라 카메라를 향한 띠
  constructor(){
    const N=this.N=260; this.s=[]; this.life=0.3;
    { const g=new THREE.BufferGeometry(), ay=new Float32Array(N*2);
      for(let i=0;i<N;i++){ ay[i*2]=0.2; ay[i*2+1]=0.8; }   // 칼날 20cm 자리 ~ 칼끝(72cm) 너머 8cm
      this.pos=new Float32Array(N*6); this.age=new Float32Array(N*2); this.arc=new Float32Array(N*2);
      fxDyn(g,'position',this.pos,3); g.setAttribute('aY',new THREE.BufferAttribute(ay,1)); fxDyn(g,'aAge',this.age,1); fxDyn(g,'aS',this.arc,1);
      g.setIndex(fxStripIdx(N)); g.setDrawRange(0,0); this.geo=g; }
    this.mat=new THREE.ShaderMaterial({ ...FX_BLEND, side:THREE.DoubleSide, uniforms:{uT:{value:0},uI:{value:1},uW:{value:0.5}},
      vertexShader:`attribute float aY, aAge, aS; varying float vY, vA, vS; void main(){ vY=aY; vA=aAge; vS=aS; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }`,
      fragmentShader:`uniform float uT, uI, uW; varying float vY, vA, vS; ${FX_NOISE}
        void main(){
          float u=clamp(vA,0.0,1.0), d=vY-0.72;                    // d: 칼끝에서 잰 거리 (− 칼날 쪽, + 칼끝 너머)
          float L=uW*pow(1.0-u,0.85)+0.012, x=clamp(1.0+d/L,0.0,1.0), inb=step(d,0.0);
          float body=x*x*x*inb, halo=exp(-max(d,0.0)*60.0)*(1.0-inb), core=exp(-d*d*40000.0);
          float n=fxF(vec2(vS*2.5+uT*2.5, d*30.0)), ln=fxL(vec2(vS*1.4+uT*3.0, d*75.0));   // 결 + 가는 속도선 (베는 방향으로 길게)
          float e=fxF(vec2(vS*3.0, d*22.0)+5.3), th=u*1.3-0.35+(1.0-x)*0.35*inb;
          float er=smoothstep(th,th+0.08,e), rim=(smoothstep(th-0.07,th,e)-smoothstep(th,th+0.07,e))*smoothstep(0.05,0.2,u);   // 흩어질 때 구멍 테두리가 빛남
          vec3 cy=vec3(0.08,0.7,2.2);
          vec3 c=er*(vec3(0.01,0.06,0.42)*(body*0.9+halo*0.8)+vec3(0.03,0.3,1.35)*body*(0.3+1.2*n)+cy*ln*body*1.3)+cy*(core*(1.0-u)*1.5*er+rim*body*1.6);
          float f=(1.0-u*u)*uI;
          gl_FragColor=vec4(c*f,(body*0.75+halo*0.2)*er*f); }` });
    this.mesh=new THREE.Mesh(this.geo,this.mat); this.mesh.frustumCulled=false; this.mesh.renderOrder=4;
    { const g=new THREE.BufferGeometry(), au=new Float32Array(N*2);
      for(let i=0;i<N;i++){ au[i*2]=-1; au[i*2+1]=1; }
      this.spos=new Float32Array(N*6); this.sage=new Float32Array(N*2); this.sarc=new Float32Array(N*2); this.sed=new Float32Array(N*2);
      fxDyn(g,'position',this.spos,3); g.setAttribute('aU',new THREE.BufferAttribute(au,1)); fxDyn(g,'aAge',this.sage,1); fxDyn(g,'aS',this.sarc,1); fxDyn(g,'aE',this.sed,1);
      g.setIndex(fxStripIdx(N)); g.setDrawRange(0,0); this.sgeo=g; }
    this.smat=new THREE.ShaderMaterial({ ...FX_BLEND, side:THREE.DoubleSide, uniforms:{uT:{value:0},uI:{value:1}},
      vertexShader:`attribute float aU, aAge, aS, aE; varying float vU, vA, vS, vE; void main(){ vU=aU; vA=aAge; vS=aS; vE=aE; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }`,
      fragmentShader:`uniform float uT, uI; varying float vU, vA, vS, vE; ${FX_NOISE}
        void main(){
          float u=clamp(vA,0.0,1.0), r=abs(vU), core=exp(-r*r*28.0), glow=exp(-r*r*3.5)*(1.0-r);
          float n=fxF(vec2(vS*3.0+uT*3.0, vU*2.5)), ln=fxL(vec2(vS*1.6+uT*4.0, vU*7.0));
          float e=fxF(vec2(vS*4.0, vU*1.5)+11.0), th=u*1.3-0.3, er=smoothstep(th,th+0.1,e);
          float k=er*(1.0-u*u)*uI*mix(0.3,1.0,vE);                // 베는 면이 옆으로 보일수록(뒤에서 볼 때) 굵게 살아남
          vec3 c=vec3(0.015,0.13,0.85)*glow*(0.5+0.9*n)+vec3(0.06,0.6,2.1)*(core*(1.0-u)+ln*glow*0.6);
          gl_FragColor=vec4(c*k,glow*0.45*k); }` });
    this.smesh=new THREE.Mesh(this.sgeo,this.smat); this.smesh.frustumCulled=false; this.smesh.renderOrder=4;
  }
  add(p,q,ageOff,arc){
    this.s.push({b:V(0,0.2,0).applyQuaternion(q).add(p), t:V(0,0.8,0).applyQuaternion(q).add(p), c:V(0,0.72,0).applyQuaternion(q).add(p), n:V(1,0,0).applyQuaternion(q), age:ageOff, arc});
    if(this.s.length>this.N) this.s.shift(); }
  step(dt){ for(const p of this.s) p.age+=dt; while(this.s.length&&this.s[0].age>this.life) this.s.shift(); }
  write(t,o){
    const s=this.s, n=s.length, P=this.pos, A=this.age, S=this.arc, SP=this.spos, SA=this.sage, SS=this.sarc, SE=this.sed, cam=camera.position;
    for(let i=0;i<n;i++){ const p=s[i], k=i*6, a=p.age/this.life;
      P[k]=p.b.x; P[k+1]=p.b.y; P[k+2]=p.b.z; P[k+3]=p.t.x; P[k+4]=p.t.y; P[k+5]=p.t.z; A[i*2]=A[i*2+1]=a; S[i*2]=S[i*2+1]=p.arc;
      const toC=_fv[2].subVectors(cam,p.c), side=_fv[0].crossVectors(_fv[1].subVectors(s[Math.min(n-1,i+1)].c,s[Math.max(0,i-1)].c),toC).normalize().multiplyScalar(0.065*Math.pow(Math.max(0,1-a),0.6)+0.008);
      SP[k]=p.c.x-side.x; SP[k+1]=p.c.y-side.y; SP[k+2]=p.c.z-side.z; SP[k+3]=p.c.x+side.x; SP[k+4]=p.c.y+side.y; SP[k+5]=p.c.z+side.z;
      SA[i*2]=SA[i*2+1]=a; SS[i*2]=SS[i*2+1]=p.arc; SE[i*2]=SE[i*2+1]=1-Math.abs(p.n.dot(toC.normalize())); }
    for(const a of ['position','aAge','aS']){ this.geo.attributes[a].needsUpdate=true; this.sgeo.attributes[a].needsUpdate=true; } this.sgeo.attributes.aE.needsUpdate=true;
    const dr=Math.max(0,n-1)*6; this.geo.setDrawRange(0,dr); this.sgeo.setDrawRange(0,dr); this.mesh.visible=this.smesh.visible=n>1;
    const U=this.mat.uniforms, SU=this.smat.uniforms; U.uT.value=SU.uT.value=t%100; U.uI.value=o.I; U.uW.value=o.W; SU.uI.value=o.I*o.S;
  }
  dispose(){ this.geo.dispose(); this.mat.dispose(); this.sgeo.dispose(); this.smat.dispose(); }
}

function boltPts(A,B,rough,depth){ // 꺾인 번개 선: 가운데를 계속 쪼개며 옆으로 흔든다
  let pts=[A.clone(),B.clone()], amp=A.distanceTo(B)*rough;
  for(let k=0;k<depth;k++){ const np=[pts[0]];
    for(let i=0;i<pts.length-1;i++) np.push(pts[i].clone().lerp(pts[i+1],0.5).add(randUnit(_fv[9]).multiplyScalar(amp*R(0.2,1))), pts[i+1]);
    pts=np; amp*=0.55; }
  return pts;
}
class FxBolts{ // 번개: 카메라를 향한 띠로 그림 (가운데 가늘고 밝게, 밖은 파랗게 번짐), 아주 짧게 살다 새로 생겨서 지직거림
  constructor(){
    const MV=this.MV=3600; this.list=[];
    const g=new THREE.BufferGeometry();
    this.pos=new Float32Array(MV*3); this.au=new Float32Array(MV); this.ai=new Float32Array(MV); this.idx=new Uint16Array(MV*3);
    fxDyn(g,'position',this.pos,3); fxDyn(g,'aU',this.au,1); fxDyn(g,'aI',this.ai,1);
    g.setIndex(new THREE.BufferAttribute(this.idx,1).setUsage(THREE.DynamicDrawUsage)); g.setDrawRange(0,0);
    this.geo=g;
    this.mat=new THREE.ShaderMaterial({ ...FX_BLEND, side:THREE.DoubleSide,
      vertexShader:`attribute float aU, aI; varying float vU, vI; void main(){ vU=aU; vI=aI; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }`,
      fragmentShader:`varying float vU, vI; void main(){ float r=clamp(abs(vU),0.0,1.0), core=exp(-r*r*55.0), glow=exp(-r*r*5.0)*(1.0-r);
        gl_FragColor=vec4((vec3(0.02,0.2,1.3)*glow*0.8+vec3(0.12,0.62,2.1)*core)*vI,glow*0.35*vI); }` });
    this.mesh=new THREE.Mesh(g,this.mat); this.mesh.frustumCulled=false; this.mesh.renderOrder=6;
  }
  zap(A,B,{rough=0.22,depth=4,life=0.06,w=0.02,I=1,br=1}={}){
    const pts=boltPts(A,B,rough,depth); this.list.push({pts,age:0,life,w,I});
    const dir=_fv[6].copy(B).sub(A), L=dir.length(); dir.divideScalar(L||1);
    for(let k=0;k<br;k++){ const s=pts[1+Math.floor(Math.random()*(pts.length-2))], d=_fv[7].copy(dir).add(randUnit(_fv[8]).multiplyScalar(1.1)).normalize();
      this.list.push({pts:boltPts(s,s.clone().addScaledVector(d,L*R(0.2,0.45)),rough,Math.max(2,depth-1)),age:0,life,w:w*0.6,I:I*0.65}); }
  }
  step(dt){ const L=this.list; for(let i=L.length-1;i>=0;i--){ L[i].age+=dt; if(L[i].age>L[i].life) L.splice(i,1); } }
  write(){
    const cam=camera.position, P=this.pos, U=this.au, I=this.ai, X=this.idx; let v=0, ix=0;
    for(const b of this.list){ const n=b.pts.length; if(v+n*2>this.MV) break;
      const fl=b.I*Math.sqrt(Math.max(0,1-b.age/b.life))*R(0.55,1.15);   // 매 프레임 깜빡임
      for(let k=0;k<n;k++){ const p=b.pts[k], a=b.pts[Math.max(0,k-1)], c=b.pts[Math.min(n-1,k+1)];
        const side=_fv[0].crossVectors(_fv[1].subVectors(c,a),_fv[2].subVectors(cam,p)).normalize().multiplyScalar(b.w*(0.35+0.65*Math.sqrt(Math.sin(Math.PI*k/(n-1)))));
        const o=v*3; P[o]=p.x-side.x; P[o+1]=p.y-side.y; P[o+2]=p.z-side.z; P[o+3]=p.x+side.x; P[o+4]=p.y+side.y; P[o+5]=p.z+side.z;
        U[v]=-1; U[v+1]=1; I[v]=I[v+1]=fl;
        if(k<n-1){ X[ix]=v; X[ix+1]=v+1; X[ix+2]=v+2; X[ix+3]=v+2; X[ix+4]=v+1; X[ix+5]=v+3; ix+=6; }
        v+=2; }
    }
    for(const a of ['position','aU','aI']) this.geo.attributes[a].needsUpdate=true; this.geo.index.needsUpdate=true;
    this.geo.setDrawRange(0,ix); this.mesh.visible=ix>0;
  }
  dispose(){ this.geo.dispose(); this.mat.dispose(); }
}

class FxGhosts{ // 홀로그램 잔상: 지나간 자리에 칼 모양(늘 카메라를 향한 칼 그림)이 파랗게 남았다가 꺼짐 — 최근 것일수록 밝은 하늘색, 오래될수록 짙은 파랑
  constructor(){
    const M=this.M=40; this.list=[];
    const g=new THREE.BufferGeometry();
    this.pos=new Float32Array(M*4*3); this.uv=new Float32Array(M*4*2); this.ak=new Float32Array(M*4*3);
    fxDyn(g,'position',this.pos,3); fxDyn(g,'aUV',this.uv,2); fxDyn(g,'aK',this.ak,3);
    const idx=new Uint16Array(M*6); for(let i=0;i<M;i++) idx.set([i*4,i*4+1,i*4+2,i*4+2,i*4+1,i*4+3],i*6); g.setIndex(new THREE.BufferAttribute(idx,1)); g.setDrawRange(0,0);
    for(let i=0;i<M;i++) this.uv.set([-1,0,1,0,-1,1,1,1],i*8);
    this.geo=g;
    this.mat=new THREE.ShaderMaterial({ ...FX_BLEND, side:THREE.DoubleSide, uniforms:{uT:{value:0}},
      vertexShader:`attribute vec2 aUV; attribute vec3 aK; varying vec2 vUV; varying vec3 vK; void main(){ vUV=aUV; vK=aK; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }`,
      fragmentShader:`uniform float uT; varying vec2 vUV; varying vec3 vK;
        void main(){
          float y=vUV.y, x=abs(vUV.x), k=vK.x;
          float w=(y<0.86?1.0:sqrt(max(0.0,1.0-pow((y-0.86)/0.14,2.0))))*mix(0.8,1.0,smoothstep(0.0,0.25,y));   // 칼 모양: 끝은 둥글게 뾰족
          float cov=1.0-smoothstep(w-0.14,w,x), rim=smoothstep(w*0.4,w,x);
          float scan=pow(0.5+0.5*sin(y*110.0-uT*55.0+vK.z*40.0),3.0);   // 홀로그램 줄무늬(가는 선)가 칼끝 쪽으로 흐름
          vec3 c=mix(vec3(0.06,0.42,1.7),vec3(0.015,0.09,0.75),k)*(0.35+0.9*scan)+mix(vec3(0.1,0.8,2.3),vec3(0.03,0.25,1.3),k)*rim;
          float A=vK.y*cov*smoothstep(0.0,0.15,y);
          gl_FragColor=vec4(c*A,A*0.5); }` });
    this.mesh=new THREE.Mesh(g,this.mat); this.mesh.frustumCulled=false; this.mesh.renderOrder=5;
  }
  spawn(p,q,life,jit=0){
    if(this.list.length>=this.M) this.list.shift();
    const o={p:p.clone(), a:V(0,1,0).applyQuaternion(q), age:0, life, gl:jit>0, sd:Math.random()};
    if(jit){ o.p.add(randUnit(_fv[3]).multiplyScalar(jit)); o.a.add(randUnit(_fv[3]).multiplyScalar(0.06)).normalize(); }
    this.list.push(o);
  }
  step(dt){ const L=this.list; for(let i=L.length-1;i>=0;i--){ L[i].age+=dt; if(L[i].age>L[i].life) L.splice(i,1); } }
  write(t){
    const L=this.list, P=this.pos, K=this.ak, cam=camera.position;
    for(let i=0;i<L.length;i++){ const o=L[i], k=o.age/o.life, A=Math.pow(1-k,1.3)*(o.gl?R(0.2,1.3):1);
      const tip=_fv[0].copy(o.p).addScaledVector(o.a,0.76), mid=_fv[1].copy(o.p).addScaledVector(o.a,0.38);
      const side=_fv[2].crossVectors(o.a,_fv[3].subVectors(cam,mid)).normalize().multiplyScalar(0.026);
      P.set([o.p.x-side.x,o.p.y-side.y,o.p.z-side.z, o.p.x+side.x,o.p.y+side.y,o.p.z+side.z, tip.x-side.x,tip.y-side.y,tip.z-side.z, tip.x+side.x,tip.y+side.y,tip.z+side.z],i*12);
      for(let j=0;j<4;j++) K.set([k,A,o.sd],i*12+j*3); }
    for(const a of ['position','aK']) this.geo.attributes[a].needsUpdate=true;
    this.geo.setDrawRange(0,L.length*6); this.mesh.visible=L.length>0; this.mat.uniforms.uT.value=t%100;
  }
  dispose(){ this.geo.dispose(); this.mat.dispose(); }
}

class FxMotes{ // 빛 입자: 칼날에서 쏟아져 흩날리며 반짝이다 사라지는 파란 빛 가루
  constructor(){
    const M=this.M=1600; this.list=[];
    const g=new THREE.BufferGeometry(); this.pos=new Float32Array(M*3); this.col=new Float32Array(M*3); this.sz=new Float32Array(M);
    fxDyn(g,'position',this.pos,3); fxDyn(g,'aC',this.col,3); fxDyn(g,'aZ',this.sz,1); g.setDrawRange(0,0); this.geo=g;
    this.mat=new THREE.ShaderMaterial({ ...FX_BLEND, uniforms:{uScale:{value:800}},
      vertexShader:`attribute vec3 aC; attribute float aZ; uniform float uScale; varying vec3 vC; void main(){ vec4 mv=modelViewMatrix*vec4(position,1.0); vC=aC; gl_PointSize=max(1.5,aZ*uScale/max(-mv.z,0.05)); gl_Position=projectionMatrix*mv; }`,
      fragmentShader:`varying vec3 vC; void main(){ vec2 q=gl_PointCoord*2.0-1.0; float r2=dot(q,q); if(r2>1.0) discard; float g=exp(-r2*4.0), c=exp(-r2*22.0); gl_FragColor=vec4(vC*(g*0.45+c),g*0.25*min(1.0,vC.b)); }` });
    this.mesh=new THREE.Points(g,this.mat); this.mesh.frustumCulled=false; this.mesh.renderOrder=6;
  }
  add(p,v,life,size){ if(this.list.length>=this.M) this.list.shift(); this.list.push({p:p.clone(),v:v.clone(),age:0,life,size,ph:Math.random()*6.28}); }
  step(dt){ const L=this.list, dr=Math.exp(-3.2*dt); for(let i=L.length-1;i>=0;i--){ const s=L[i]; s.age+=dt; if(s.age>s.life){ L.splice(i,1); continue; } s.v.multiplyScalar(dr); s.v.y+=0.3*dt; s.p.addScaledVector(s.v,dt); } }
  write(){
    const L=this.list, P=this.pos, C=this.col, Z=this.sz;
    for(let i=0;i<L.length;i++){ const s=L[i], k=s.age/s.life, I=Math.pow(1-k,0.9)*(0.55+0.45*Math.sin(s.age*38+s.ph)), m=smooth(0,0.3,k), m2=smooth(0.3,1,k);   // 반짝반짝
      P[i*3]=s.p.x; P[i*3+1]=s.p.y; P[i*3+2]=s.p.z;
      C[i*3]=lerp(lerp(0.3,0.04,m),0.012,m2)*I; C[i*3+1]=lerp(lerp(0.95,0.42,m),0.1,m2)*I; C[i*3+2]=lerp(lerp(2.3,1.7,m),0.7,m2)*I;   // 하늘색 → 파랑 → 짙은 파랑
      Z[i]=s.size*(1-0.45*k); }
    for(const a of ['position','aC','aZ']) this.geo.attributes[a].needsUpdate=true;
    this.geo.setDrawRange(0,L.length); this.mesh.visible=L.length>0;
    this.mat.uniforms.uScale.value=renderer.getDrawingBufferSize(_fv[3]).y/(2*Math.tan(camera.fov*Math.PI/360));
  }
  dispose(){ this.geo.dispose(); this.mat.dispose(); }
}

class SwordFX{ // 칼 하나의 이펙트 묶음: 매 프레임 지난 프레임과 이번 사이를 잘게 나눠 (빨리 휘둘러도 매끈하게) 각 효과에 넘긴다
  constructor(){
    this.rib=new FxRibbon(); this.bolts=new FxBolts(); this.ghosts=new FxGhosts(); this.motes=new FxMotes();
    this.g=new THREE.Group(); this.g.add(this.rib.mesh,this.rib.smesh,this.bolts.mesh,this.ghosts.mesh,this.motes.mesh);
    this.last=null; this.arc=0; this.gTip=null; this.zAcc=0; this.cAcc=0; this.crackle=0; this.later=[];
  }
  update(dt,obj,on,t,sub=null){ // sub: 이번 프레임 사이사이 칼 자리 [{p,q}] (있으면)
    const st=FX.style, o=FXP[st];
    this.rib.life=o.life; this.rib.step(dt); this.bolts.step(dt); this.ghosts.step(dt); this.motes.step(dt);
    if(on&&obj){
      const P=obj.getWorldPosition(V()), Q=obj.getWorldQuaternion(new THREE.Quaternion());
      if(!this.last&&!sub){ this.arc=0; this.gTip=null; }
      const L0=this.last||(sub?{p:P,q:Q}:null);
      if(L0){ // 칼 자리들: 길에서 뽑아 준 게 있으면 그걸로 (곡선 그대로), 없으면 지난 프레임과 이번 사이를 잘게 나눔
        let poses=sub;
        if(!poses){ const tipA=V(0,0.72,0).applyQuaternion(L0.q).add(L0.p), tipB=V(0,0.72,0).applyQuaternion(Q).add(P), n=clamp(Math.ceil(tipA.distanceTo(tipB)/0.035),2,20); poses=[];
          for(let j=1;j<=n;j++) poses.push({p:L0.p.clone().lerp(P,j/n), q:L0.q.clone().slerp(Q,j/n)}); }
        let prev=this.last?V(0,0.72,0).applyQuaternion(L0.q).add(L0.p):null; const n=poses.length;
        for(let j=0;j<n;j++){ const f=(j+1)/n, {p,q}=poses[j], tip=V(0,0.72,0).applyQuaternion(q).add(p);
          if(prev) this.arc+=tip.distanceTo(prev); prev=tip;
          this.rib.add(p,q,(1-f)*dt,this.arc);
          if(st==='C'&&(!this.gTip||this.gTip.distanceTo(tip)>=0.16)){ this.ghosts.spawn(p,q,0.2); this.gTip=tip; }
          if(st==='D') this.dust(p,q,L0,P,Q,dt);
        }
        if(st==='B') this.zapTrail(dt);
      }
      this.last={p:P,q:Q};
    } else { this.last=null; this.gTip=null; }
    for(let i=this.later.length-1;i>=0;i--) if(t>=this.later[i].t){ const f=this.later[i].fn; this.later.splice(i,1); f(); }
    if(this.crackle>0&&obj) this.crackleBlade(obj,dt); else this.crackle=0;
    this.rib.write(t,o); this.bolts.write(); this.ghosts.write(t); this.motes.write();
  }
  dust(p,q,L0,P,Q,dt){ // D: 칼날을 따라 빛 가루를 흘림 (칼이 움직이는 속도를 조금 물려받음)
    for(let i=0;i<7;i++){ const y=0.2+0.52*Math.sqrt(Math.random()), z=R(-0.006,0.016);
      const a=_fv[0].set(0,y,z).applyQuaternion(L0.q).add(L0.p), b=_fv[1].set(0,y,z).applyQuaternion(Q).add(P), vel=_fv[2].subVectors(b,a).divideScalar(Math.max(dt,1e-4));
      const pos=_fv[3].set(0,y,z).applyQuaternion(q).add(p);
      vel.multiplyScalar(R(0.03,0.14)).add(randUnit(_fv[4]).multiplyScalar(R(0.05,0.35))).addScaledVector(_fv[5].set(0,1,0).applyQuaternion(q),R(0,0.25));
      this.motes.add(pos,vel,R(0.35,0.9),R(0.024,0.06)); }
  }
  zapTrail(dt){ // B: 궤적을 따라 번개가 지직
    const s=this.rib.s, n=s.length; this.crackle=Math.max(this.crackle,0.06); if(n<6) return;
    this.zAcc+=dt;
    while(this.zAcc>0.011){ this.zAcc-=0.011;
      const i=Math.floor(n*R(0.35,0.99)), j=Math.max(0,i-Math.floor(n*R(0.15,0.4)));
      this.bolts.zap(s[i].b.clone().lerp(s[i].t,R(0.5,0.95)), s[j].b.clone().lerp(s[j].t,R(0.45,0.95)), {rough:0.28,depth:5,life:R(0.05,0.09),w:0.026,I:1.1,br:Math.random()<0.6?1:0}); }
  }
  crackleBlade(obj,dt){ // B: 칼날 위를 기어다니는 번개
    this.crackle-=dt; this.cAcc+=dt;
    while(this.cAcc>0.03){ this.cAcc-=0.03;
      this.bolts.zap(obj.localToWorld(V(R(-0.01,0.01),R(0.03,0.3),R(-0.01,0.02))), obj.localToWorld(V(R(-0.01,0.01),R(0.45,0.74),R(-0.01,0.03))), {rough:0.12,depth:4,life:R(0.03,0.06),w:0.014,I:0.9,br:1}); }
  }
  hit(obj,dir,edge,t){ // 팍 멈춘 순간
    const st=FX.style;
    if(st==='B'){ const burst=(cnt,I)=>{ for(let k=0;k<cnt;k++){ const A=obj.localToWorld(V(0,R(0.35,0.74),0.01)), d=_fv[4].copy(dir).multiplyScalar(0.6).addScaledVector(edge,0.3).add(randUnit(_fv[5]).multiplyScalar(0.8)).normalize();
          this.bolts.zap(A,A.clone().addScaledVector(d,R(0.15,0.45)),{rough:0.3,depth:4,life:R(0.06,0.12),w:0.022,I,br:2}); } };
      burst(7,1.3); this.later.push({t:t+0.05,fn:()=>burst(4,1.0)},{t:t+0.11,fn:()=>burst(3,0.8)},{t:t+0.2,fn:()=>burst(2,0.6)}); this.crackle=0.45; }
    if(st==='C'){ const p=obj.getWorldPosition(V()), q=obj.getWorldQuaternion(new THREE.Quaternion()); for(let k=0;k<4;k++) this.ghosts.spawn(p,q,R(0.1,0.22),0.02); }
    if(st==='D'){ for(let k=0;k<260;k++){ const y=R(0.3,0.74), p=obj.localToWorld(_fv[0].set(0,y,0.012));
        const v=k<110?_fv[1].copy(dir).multiplyScalar(R(0.8,3.2)).addScaledVector(edge,R(0,1)).add(randUnit(_fv[2]).multiplyScalar(R(0.2,1.2))):randUnit(_fv[1]).multiplyScalar(R(0.2,0.9));
        this.motes.add(p,v,R(0.5,1.2),R(0.026,0.065)); } }
  }
  dispose(){ this.rib.dispose(); this.bolts.dispose(); this.ghosts.dispose(); this.motes.dispose(); }
}

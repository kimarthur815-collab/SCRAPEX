// 장면을 소프트웨어로 그림 (z-버퍼 · 빛 하나 + 주변광 · 재질 색 · 정점 색 · 텍스처(image.data가 있을 때))
import fs from 'fs';
export function renderScene(THREE, scene, camera, W, H, file, opt={}){
  scene.updateMatrixWorld(true); camera.updateMatrixWorld(true); camera.updateProjectionMatrix();
  const VP=new THREE.Matrix4().multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
  const img=new Float32Array(W*H*3), zb=new Float32Array(W*H).fill(Infinity);
  const bg=opt.bg||[0.19,0.2,0.23]; for(let i=0;i<W*H;i++){ img[i*3]=bg[0]; img[i*3+1]=bg[1]; img[i*3+2]=bg[2]; }
  const L=new THREE.Vector3(...(opt.light||[-0.45,0.8,0.55])).normalize(), L2=new THREE.Vector3(0.6,0.3,-0.7).normalize();
  const camPos=camera.getWorldPosition(new THREE.Vector3());
  const a=new THREE.Vector3(), b=new THREE.Vector3(), c=new THREE.Vector3(), n=new THREE.Vector3(), e1=new THREE.Vector3(), e2=new THREE.Vector3(), pa=new THREE.Vector4(), pb=new THREE.Vector4(), pc=new THREE.Vector4();
  let tris=0;
  scene.traverseVisible(o=>{
    if(!o.isMesh||o.isInstancedMesh) return; if(opt.filter&&!opt.filter(o)) return;
    const g=o.geometry, P=g.attributes.position; if(!P) return; const I=g.index, UV=g.attributes.uv, CO=g.attributes.color;
    const mats=Array.isArray(o.material)?o.material:[o.material];
    const groups=g.groups.length?g.groups:[{start:0,count:I?I.count:P.count,materialIndex:0}];
    let bones=null; if(o.isSkinnedMesh){ o.skeleton.update(); }
    const M=o.matrixWorld;
    const tp=(i,out)=>{ out.fromBufferAttribute(P,i); if(o.isSkinnedMesh) o.applyBoneTransform(i,out); return out.applyMatrix4(M); };
    for(const gr of groups){ const mat=mats.length===1?mats[0]:mats[gr.materialIndex||0]; if(!mat||mat.visible===false||mat.opacity<0.05) continue; if(mat.isLineBasicMaterial||mat.isPointsMaterial) continue;
      const base=mat.color?[mat.color.r,mat.color.g,mat.color.b]:[1,1,1], em=mat.emissive?[mat.emissive.r*(mat.emissiveIntensity??1),mat.emissive.g*(mat.emissiveIntensity??1),mat.emissive.b*(mat.emissiveIntensity??1)]:[0,0,0];
      const tex=mat.map&&mat.map.image&&mat.map.image.data&&mat.map.image.width?mat.map.image:null; const etex=mat.emissiveMap&&mat.emissiveMap.image&&mat.emissiveMap.image.data?mat.emissiveMap.image:null;
      const basic=mat.isMeshBasicMaterial;
      const end=Math.min(gr.start+gr.count, I?I.count:P.count);
      for(let k=gr.start;k+2<end;k+=3){
        const i0=I?I.getX(k):k, i1=I?I.getX(k+1):k+1, i2=I?I.getX(k+2):k+2;
        tp(i0,a); tp(i1,b); tp(i2,c);
        e1.subVectors(b,a); e2.subVectors(c,a); n.crossVectors(e1,e2); const nl=n.length(); if(nl<1e-12) continue; n.divideScalar(nl);
        const toCam=e1.subVectors(camPos,a); let facing=n.dot(toCam);
        if(mat.side===THREE.FrontSide&&facing<0) continue; if(facing<0) n.negate();
        pa.set(a.x,a.y,a.z,1).applyMatrix4(VP); pb.set(b.x,b.y,b.z,1).applyMatrix4(VP); pc.set(c.x,c.y,c.z,1).applyMatrix4(VP);
        if(pa.w<0.01||pb.w<0.01||pc.w<0.01) continue;
        const X=[(pa.x/pa.w+1)*W/2,(pb.x/pb.w+1)*W/2,(pc.x/pc.w+1)*W/2], Y=[(1-pa.y/pa.w)*H/2,(1-pb.y/pb.w)*H/2,(1-pc.y/pc.w)*H/2], Z=[pa.z/pa.w,pb.z/pb.w,pc.z/pc.w], Wv=[pa.w,pb.w,pc.w];
        const x0=Math.max(0,Math.floor(Math.min(...X))), x1=Math.min(W-1,Math.ceil(Math.max(...X))), y0=Math.max(0,Math.floor(Math.min(...Y))), y1=Math.min(H-1,Math.ceil(Math.max(...Y)));
        if(x0>x1||y0>y1) continue;
        const den=(Y[1]-Y[2])*(X[0]-X[2])+(X[2]-X[1])*(Y[0]-Y[2]); if(Math.abs(den)<1e-9) continue;
        const dif=basic?1:0.28+0.72*Math.max(0,n.dot(L))+0.25*Math.max(0,n.dot(L2));
        const cols=[i0,i1,i2].map(i=>CO&&mat.vertexColors?[CO.getX(i),CO.getY(i),CO.getZ(i)]:[1,1,1]);
        const uvs=(tex||etex)&&UV?[i0,i1,i2].map(i=>[UV.getX(i),UV.getY(i)]):null;
        tris++;
        for(let y=y0;y<=y1;y++) for(let x=x0;x<=x1;x++){ const px=x+0.5, py=y+0.5;
          const w0=((Y[1]-Y[2])*(px-X[2])+(X[2]-X[1])*(py-Y[2]))/den, w1=((Y[2]-Y[0])*(px-X[2])+(X[0]-X[2])*(py-Y[2]))/den, w2=1-w0-w1;
          if(w0<0||w1<0||w2<0) continue; const z=w0*Z[0]+w1*Z[1]+w2*Z[2], id=y*W+x; if(z>=zb[id]) continue; zb[id]=z;
          // 원근 보정
          const q0=w0/Wv[0], q1=w1/Wv[1], q2=w2/Wv[2], qs=q0+q1+q2;
          let cr=base[0]*(cols[0][0]*q0+cols[1][0]*q1+cols[2][0]*q2)/qs, cg=base[1]*(cols[0][1]*q0+cols[1][1]*q1+cols[2][1]*q2)/qs, cb=base[2]*(cols[0][2]*q0+cols[1][2]*q1+cols[2][2]*q2)/qs;
          let eR=em[0],eG=em[1],eB=em[2], u=0, v=0; if(uvs){ u=(uvs[0][0]*q0+uvs[1][0]*q1+uvs[2][0]*q2)/qs; v=(uvs[0][1]*q0+uvs[1][1]*q1+uvs[2][1]*q2)/qs; const rp=(mat.map||mat.emissiveMap).repeat; u=u*rp.x; v=v*rp.y; u-=Math.floor(u); v-=Math.floor(v); if(etex){ const tx=Math.min(etex.width-1,(u*etex.width)|0), ty=Math.min(etex.height-1,((1-v)*etex.height)|0), ti=(ty*etex.width+tx)*4, D=etex.data, s2=x=>{x/=255; return x<=0.04045?x/12.92:Math.pow((x+0.055)/1.055,2.4);}; eR*=s2(D[ti]); eG*=s2(D[ti+1]); eB*=s2(D[ti+2]); } } if(uvs&&tex){ const flip=mat.map.flipY!==false; const tx=Math.min(tex.width-1,(u*tex.width)|0), ty=Math.min(tex.height-1,((flip?1-v:v)*tex.height)|0), ti=(ty*tex.width+tx)*4; const D=tex.data; const s=x=>{x/=255; return x<=0.04045?x/12.92:Math.pow((x+0.055)/1.055,2.4);}; cr*=s(D[ti]); cg*=s(D[ti+1]); cb*=s(D[ti+2]); }
          let fo=0; if(opt.fog){ const wz=1/qs; fo=Math.max(0,Math.min(1,(wz-opt.fog[0])/(opt.fog[1]-opt.fog[0]))); } const FC=opt.fogC||[0,0,0]; img[id*3]=(cr*dif+eR)*(1-fo)+FC[0]*fo; img[id*3+1]=(cg*dif+eG)*(1-fo)+FC[1]*fo; img[id*3+2]=(cb*dif+eB)*(1-fo)+FC[2]*fo; }
      } }
  });
  const out=Buffer.alloc(W*H*3); for(let i=0;i<W*H*3;i++){ let v=img[i]; v=v<=0.0031308?v*12.92:1.055*Math.pow(v,1/2.4)-0.055; out[i]=Math.max(0,Math.min(255,Math.round(v*255))); }
  fs.writeFileSync(file+'.rgb',out); fs.writeFileSync(file+'.json',JSON.stringify({W,H})); return tris;
}

// 캔버스 2D 일부를 진짜 픽셀로 그림 (방 텍스처 확인용): fillRect · 색 · 선형/원형 그라데이션 · getImageData/putImageData · drawImage · 축 방향 선
const parse=s=>{ if(typeof s!=='string') return s; s=s.trim(); if(s[0]==='#'){ const h=s.slice(1); const v=h.length===3?h.split('').map(c=>parseInt(c+c,16)):[0,2,4].map(i=>parseInt(h.slice(i,i+2),16)); return [...v,1]; }
  const m=s.match(/rgba?\(([^)]+)\)/); if(m){ const p=m[1].split(',').map(Number); return [p[0],p[1],p[2],p.length>3?p[3]:1]; } return [0,0,0,1]; };
function grad(kind,args){ const stops=[]; return {kind,args,stops,addColorStop(o,c){ stops.push([o,parse(c)]); stops.sort((a,b)=>a[0]-b[0]); },
  at(x,y){ let t; if(kind==='lin'){ const [x0,y0,x1,y1]=args, dx=x1-x0, dy=y1-y0; t=((x-x0)*dx+(y-y0)*dy)/(dx*dx+dy*dy||1); } else { const [x0,y0,r0,,,r1]=args; t=(Math.hypot(x-x0,y-y0)-r0)/((r1-r0)||1); }
    t=Math.max(0,Math.min(1,t)); let a=stops[0], b=stops[stops.length-1]; for(let i=0;i+1<stops.length;i++) if(t>=stops[i][0]&&t<=stops[i+1][0]){ a=stops[i]; b=stops[i+1]; break; }
    const u=(t-a[0])/((b[0]-a[0])||1); return a[1].map((v,i)=>v+(b[1][i]-v)*u); } }; }
export function makeCtx(c){
  if(!c._px||c._px.length!==c.width*c.height*4){ c._px=new Uint8ClampedArray(c.width*c.height*4); }
  const W=()=>c.width, H=()=>c.height;
  const blend=(x,y,col)=>{ if(x<0||y<0||x>=W()||y>=H()) return; const k=(y*W()+x)*4, a=col[3]*(ctx.globalAlpha??1), P=c._px; P[k]=P[k]*(1-a)+col[0]*a; P[k+1]=P[k+1]*(1-a)+col[1]*a; P[k+2]=P[k+2]*(1-a)+col[2]*a; P[k+3]=255; };
  const fill=(x0,y0,w,h,style)=>{ const g=typeof style==='object'&&style.at?style:null, col=g?null:parse(style);
    const xa=Math.max(0,Math.round(x0)), ya=Math.max(0,Math.round(y0)), xb=Math.min(W(),Math.round(x0+w)), yb=Math.min(H(),Math.round(y0+h));
    for(let y=ya;y<yb;y++) for(let x=xa;x<xb;x++) blend(x,y,g?g.at(x+0.5,y+0.5):col); };
  let path=[];
  const ctx={ canvas:c, globalAlpha:1, fillStyle:'#000', strokeStyle:'#000', lineWidth:1, filter:'none', font:'', textAlign:'', textBaseline:'', shadowColor:'', shadowBlur:0,
    fillRect(x,y,w,h){ fill(x,y,w,h,this.fillStyle); }, clearRect(){ c._px.fill(0); },
    createLinearGradient(...a){ return grad('lin',a); }, createRadialGradient(...a){ return grad('rad',a); },
    getImageData(x,y,w,h){ const d=new Uint8ClampedArray(w*h*4); for(let j=0;j<h;j++) d.set(c._px.subarray(((y+j)*W()+x)*4,((y+j)*W()+x+w)*4),j*w*4); return {width:w,height:h,data:d}; },
    createImageData(w,h){ if(typeof w==='object'){ h=w.height; w=w.width; } return {width:w,height:h,data:new Uint8ClampedArray(w*h*4)}; },
    putImageData(id,x,y){ for(let j=0;j<id.height;j++) c._px.set(id.data.subarray(j*id.width*4,(j+1)*id.width*4),((y+j)*W()+x)*4); },
    drawImage(src){ if(src===c){ const m=/blur\(([\d.]+)px\)/.exec(this.filter||''); if(m){ const r=Math.max(1,Math.round(+m[1])), P=c._px, w=W(), h=H(), T=new Float32Array(w*h); for(let i=0;i<w*h;i++) T[i]=P[i*4];
        const B=new Float32Array(w*h); for(let y=0;y<h;y++) for(let x=0;x<w;x++){ let s=0,n=0; for(let dx=-r;dx<=r;dx++){ const xx=x+dx; if(xx>=0&&xx<w){ s+=T[y*w+xx]; n++; } } B[y*w+x]=s/n; }
        for(let y=0;y<h;y++) for(let x=0;x<w;x++){ let s=0,n=0; for(let dy=-r;dy<=r;dy++){ const yy=y+dy; if(yy>=0&&yy<h){ s+=B[yy*w+x]; n++; } } const v=s/n; P[(y*w+x)*4]=P[(y*w+x)*4+1]=P[(y*w+x)*4+2]=v; } } return; }
      if(src&&src._px) c._px.set(src._px.subarray(0,Math.min(src._px.length,c._px.length))); },
    beginPath(){ path=[]; }, moveTo(x,y){ path.push([x,y,true]); }, lineTo(x,y){ path.push([x,y,false]); },
    stroke(){ const lw=this.lineWidth; for(let i=1;i<path.length;i++){ if(path[i][2]) continue; const [x0,y0]=path[i-1], [x1,y1]=path[i]; fill(Math.min(x0,x1)-lw/2,Math.min(y0,y1)-lw/2,Math.abs(x1-x0)+lw,Math.abs(y1-y0)+lw,this.strokeStyle); } },
    fillText(t,x,y){ const n=String(t).length, w=n*60, h=90; fill(x-w/2,y-h/2,w,h,'rgba(190,238,255,.85)'); },   // 글자 대신 자리만
    measureText(){ return {width:10}; }, save(){}, restore(){}, translate(){}, rotate(){}, scale(){}, setTransform(){}, arc(){}, fill(){}, closePath(){}, rect(){}, clip(){},
  };
  return new Proxy(ctx,{get:(t,k)=>k in t?t[k]:(()=>({addColorStop(){}}))});
}
export function patch(El){
  El.prototype.getContext=function(k){ if(k!=='2d') return null; if(!this._ctx) this._ctx=makeCtx(this); return this._ctx; };
  Object.defineProperty(El.prototype,'data',{get(){ return this._px; }, configurable:true});
}

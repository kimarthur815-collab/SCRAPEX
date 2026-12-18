# 트리포 로봇 GLB → SCRAPEX 몸 조각 (관절마다 · 흰 장갑판 / 검은 몸)
#   python3 -I tools/tripo_prep.py robot.glb gamenodes.json outdir   (gamenodes.json: 게임 로봇의 관절 위치, 모든 관절 회전 0 자세)
# 좌표: 게임 로봇의 '모든 관절 회전 0' 자세 기준으로 맞춘 뒤, 각 조각을 붙을 관절 기준 좌표로 저장
import sys, json, numpy as np
import os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__))); import glb   # 같은 폴더의 glb.py
from PIL import Image
GLB, NODES, OUT = sys.argv[1], sys.argv[2], sys.argv[3]
j,acc,img=glb.load(GLB)
G={k:np.array(v) for k,v in json.load(open(NODES)).items() if not k.endswith('.parent')}
# --- 트리포 관절 (×2) ---
sk=j['skins'][0]; joints=sk['joints']; IB=acc(sk['inverseBindMatrices']).reshape(-1,4,4)
JN=[j['nodes'][ji]['name'].replace('mixamorig:','') for ji in joints]
J={JN[k]:np.linalg.inv(IB[k].T)[:3,3]*2 for k in range(len(joints))}
tex=np.asarray(img(1)).astype(np.float32)/255; TH_,TW_=tex.shape[:2]; lum=tex@np.array([0.299,0.587,0.114])
def samp(uv): x=np.clip((uv[:,0]%1)*TW_,0,TW_-1).astype(int); y=np.clip((uv[:,1]%1)*TH_,0,TH_-1).astype(int); return lum[y,x]
def rot(a,b):
    a=a/np.linalg.norm(a); b=b/np.linalg.norm(b); v=np.cross(a,b); c=a@b
    if np.linalg.norm(v)<1e-9: return np.eye(3)
    K=np.array([[0,-v[2],v[1]],[v[2],0,-v[0]],[-v[1],v[0],0]]); return np.eye(3)+K+K@K/(1+c)
SX=float(sys.argv[4]) if len(sys.argv)>4 else 1.15
class X:   # p' = tgt + S·R·(p - piv)   (S: 축 방향 배율 a, 나머지 u)
    def __init__(s,piv,tgt,R=np.eye(3),axis=None,a=1,u=1,sx=1): s.piv,s.tgt,s.R,s.axis,s.a,s.u,s.sx=piv,tgt,R,axis,a,u,sx
    def M(s):
        S=np.eye(3)*s.u
        if s.axis is not None: d=s.axis/np.linalg.norm(s.axis); S=S+(s.a-s.u)*np.outer(d,d)
        S=np.diag([s.sx,1,1])@S
        return S@s.R
    def p(s,P): return (P-s.piv)@s.M().T+s.tgt
    def n(s,N): Mi=np.linalg.inv(s.M()).T; N2=N@Mi.T; return N2/np.linalg.norm(N2,axis=1,keepdims=True)
DOWN=np.array([0,-1.,0])
torso=X(J['Hips'],G['hips'],sx=SX)
def armX(S):
    s='Left' if S=='L' else 'Right'
    A,F,H=J[s+'Arm'],J[s+'ForeArm'],J[s+'Hand']
    ua=X(A,G['upperArm'+S],rot(F-A,DOWN),DOWN,np.linalg.norm(G['forearm'+S]-G['upperArm'+S])/np.linalg.norm(F-A))
    fa=X(F,G['forearm'+S],rot(H-F,DOWN),DOWN,np.linalg.norm(G['hand'+S]-G['forearm'+S])/np.linalg.norm(H-F))
    return ua,fa
def legX(S):
    s='Left' if S=='L' else 'Right'
    U,L,F=J[s+'UpLeg'],J[s+'Leg'],J[s+'Foot']
    th=X(U,G['thigh'+S],rot(L-U,DOWN),DOWN,np.linalg.norm(G['shin'+S]-G['thigh'+S])/np.linalg.norm(L-U))
    sh=X(L,G['shin'+S],rot(F-L,DOWN),DOWN,(G['shin'+S][1]-G['ankle'+S][1])/np.linalg.norm(F-L))
    ft=X(F,G['ankle'+S])
    return th,sh,ft
FING=['Index','Middle','Ring','Pinky']
def handX(S,fa):
    s='Left' if S=='L' else 'Right'
    R=fa.R; kn=np.array([J[s+'Hand'+f+'1'] for f in FING]); gk=np.array([G[f'f{S}{i}0'] for i in range(4)])
    u=np.linalg.norm(gk[0]-gk[3])/np.linalg.norm(kn[0]-kn[3])
    palm=X(J[s+'Hand'],np.zeros(3),R,u=u); palm.tgt=gk.mean(0)-(kn.mean(0)-J[s+'Hand'])@palm.M().T   # 손가락 뿌리 줄을 게임 손가락 자리에 맞춤
    segs={}
    for i,f in enumerate(FING+['Thumb']):
        for k in range(3):
            a,b=J[f'{s}Hand{f}{k+1}'],J[f'{s}Hand{f}{k+2}']
            nm=f't{S}{k}' if f=='Thumb' else f'f{S}{i}{k}'
            nx=f't{S}{k+1}' if f=='Thumb' else f'f{S}{i}{k+1}'
            gl=np.linalg.norm(G[nx]-G[nm]) if nx in G else u*np.linalg.norm(b-a)
            segs[f+str(k+1)]=(nm,X(a,G[nm],rot(b-a,DOWN),DOWN,gl/np.linalg.norm(b-a),u))
    return palm,segs
AX={S:armX(S) for S in 'LR'}; LX={S:legX(S) for S in 'LR'}; HX={S:handX(S,AX[S][1]) for S in 'LR'}
MESH={0:('leg','L'),1:('leg','R'),2:('hand','R'),3:('arm','R'),4:('arm','R'),5:('arm','R'),6:('arm','L'),7:('torso',''),8:('torso',''),9:('leg','L'),10:('head',''),11:('leg','R'),12:('arm','L'),13:('arm','L'),14:('hand','L')}
out={}   # node → list of (P,N,U) triangles
def put(node,P,N,U,L): out.setdefault(node,[]).append((P,N,U,L))
WL=float(sys.argv[5]) if len(sys.argv)>5 else 0.38
for mi,m in enumerate(j['meshes']):
    pr=m['primitives'][0]; a=pr['attributes']
    P=acc(a['POSITION'])*2; N=acc(a['NORMAL']); U=acc(a['TEXCOORD_0']); I=acc(pr['indices']).reshape(-1,3)
    JW=acc(a['JOINTS_0']); W=acc(a['WEIGHTS_0'])
    ws=np.array([[1,0,0],[0,1,0],[0,0,1],[1/3,1/3,1/3],[.6,.2,.2],[.2,.6,.2],[.2,.2,.6]])
    Lm=np.median(np.stack([samp(np.einsum('k,tkc->tc',w,U[I])) for w in ws],1),1)
    C=P[I].mean(1)
    # 삼각형마다 가장 많이 걸린 뼈
    tw={}
    for k in range(3):
        for c in range(4):
            jj=JW[I[:,k],c]; ww=W[I[:,k],c]
            for t in range(len(I)): tw.setdefault(t,{}); tw[t][jj[t]]=tw[t].get(jj[t],0)+ww[t]
    dom=np.array([JN[max(tw[t],key=tw[t].get)] for t in range(len(I))])
    kind,S=MESH[mi]
    for t in range(len(I)):
        tri=I[t]; c=C[t]; node=None; x=None
        if kind=='torso':
            x=torso; y=x.p(c[None])[0][1]; node='hips' if y<1.30 else 'spine' if y<G['waist'][1] else 'waist' if (mi==7 and y<G['chest'][1]) else 'chest'
            if mi==8: node='chest'
        elif kind=='head':
            x=torso; node='head' if dom[t] in('Head','HeadTop_End') else 'neck' if dom[t]=='Neck' else 'chest'
            if node=='neck' and x.p(c[None])[0][1]>G['neckCut'][1]: node='neckCut'
        elif kind=='arm':
            ua,fa=AX[S]; s='Left' if S=='L' else 'Right'; A,F=J[s+'Arm'],J[s+'ForeArm']
            tU=(c-A)@(F-A)/((F-A)@(F-A))
            if mi in(5,6) or tU<0.97: x=ua; node='upperArm'+S
            else:
                x=fa; y=x.p(c[None])[0][1]; node='forearm'+S if y>G['elbow'+S][1] else 'elbow'+S
        elif kind=='hand':
            palm,segs=HX[S]; b=dom[t].replace('Left','').replace('Right','').replace('Hand','')
            if b in segs or (b[:-1] in FING+['Thumb'] and b[-1]=='4'):
                key=b if b in segs else b[:-1]+'3'; node,x=segs[key]
            else: x=palm; node='hand'+S
        elif kind=='leg':
            th,sh,ft=LX[S]; s='Left' if S=='L' else 'Right'; Uu,Ll=J[s+'UpLeg'],J[s+'Leg']
            tT=(c-Uu)@(Ll-Uu)/((Ll-Uu)@(Ll-Uu))
            if c[1]<J[s+'Foot'][1]+0.035:
                x=ft; z=x.p(c[None])[0][2]; node='toe'+S if z>G['toe'+S][2]-0.035 else 'foot'+S
            elif mi in(9,11) and tT<1.0: x=th; node='thigh'+S
            else:
                x=sh; y=x.p(c[None])[0][1]; node='shin'+S if y>G['knee'+S][1] else 'knee'+S
        Pp=x.p(P[tri]); Nn=x.n(N[tri])
        put(node,Pp-G[node],Nn,U[tri],Lm[t])
# --- 관절마다: 흰 삼각형은 이어진 덩어리끼리 장갑판, 나머지는 몸 ---
pieces=[]; buf=bytearray()
def offset(P,N,d):   # 꼭짓점 법선 방향으로 d만큼 (같은 자리의 꼭짓점은 같은 쪽을 보는 것끼리만 법선을 평균 — 얇은 곳 앞뒤가 서로 지우지 않게)
    N=N/(np.linalg.norm(N,axis=1,keepdims=True)+1e-12); v=weld(P,1e-4); out=N.copy()
    order=np.argsort(v,kind='stable'); vs=v[order]; cut=np.flatnonzero(np.diff(vs))+1
    for grp in np.split(order,cut):
        if len(grp)<2: continue
        G_=N[grp]; M=(G_@G_.T)>0.2; S=M.astype(float)@G_; out[grp]=S
    out/=np.linalg.norm(out,axis=1,keepdims=True)+1e-12
    return P+out*d, out
def weld(P,eps=1e-5):
    k=np.round(P/eps).astype(np.int64); _,inv=np.unique(k,axis=0,return_inverse=True); return inv.reshape(-1)
def comps(tri_v,nv):
    par=np.arange(nv)
    def f(a):
        while par[a]!=a: par[a]=par[par[a]]; a=par[a]
        return a
    for t in tri_v:
        r=[f(v) for v in t]
        for q in r[1:]: par[f(q)]=f(r[0])
    return np.array([f(t[0]) for t in tri_v])
def emit(node,kind,P,N,U,name):
    # 같은 꼭짓점 합쳐서 번호로
    key=np.concatenate([np.round(P*1e5),np.round(N*1e3),np.round(U*1e5)],1).astype(np.int64)
    uq,idx,inv=np.unique(key,axis=0,return_index=True,return_inverse=True)
    d=dict(node=node,kind=kind,name=name,nv=len(uq),nt=len(P)//3)
    for k,a,dt in (('P',P[idx],np.float32),('N',N[idx],np.float32),('U',U[idx],np.float32),('I',inv.reshape(-1),np.uint16 if len(uq)<65535 else np.uint32)):
        while len(buf)%4: buf.append(0)
        arr=a.astype(dt); d[k]=[len(buf),arr.size,'u16' if dt==np.uint16 else 'u32' if dt==np.uint32 else 'f32']; buf.extend(arr.tobytes())
    pieces.append(d)
_l=np.asarray(img(1).resize((256,256))).astype(float)@[0.299,0.587,0.114]
_b=np.array([[_l[y:y+8,x:x+8].mean() for x in range(0,248,4)] for y in range(0,248,4)]); _y,_x=np.unravel_index(_b.argmin(),_b.shape)
BLACK_UV=np.array([(_x*4+4)/256,(_y*4+4)/256]); print('black uv',BLACK_UV,_b.min())
_s=np.array([[_l[y:y+8,x:x+8].std() for x in range(0,248,4)] for y in range(0,248,4)])
_sc=abs(_b-0.80*255)+_s*3; _y,_x=np.unravel_index(_sc.argmin(),_sc.shape); WHITE_UV=np.array([(_x*4+4)/256,(_y*4+4)/256]); print('white uv',WHITE_UV,_b[_y,_x],_s[_y,_x])
MINA=float(sys.argv[6]) if len(sys.argv)>6 else 0.0006
BIG=0.03; SMALL=0.004   # 이보다 작은 흰 덩어리는 몸에 그림으로 남김 (m²)
for node,lst in out.items():
    P=np.concatenate([q[0] for q in lst]).reshape(-1,3,3); N=np.concatenate([q[1] for q in lst]).reshape(-1,3,3); U=np.concatenate([q[2] for q in lst]).reshape(-1,3,2); L=np.array([q[3] for q in lst])
    white=L>WL; UND=[]
    frame=~white
    if white.any():
        wi=np.where(white)[0]; v=weld(P[wi].reshape(-1,3)).reshape(-1,3); cid=comps(v,v.max()+1)
        allg=[]
        for c in np.unique(cid):
            ts=wi[cid==c]; area=0.5*np.linalg.norm(np.cross(P[ts,1]-P[ts,0],P[ts,2]-P[ts,0]),axis=1).sum()
            groups=[ts]
            if area>BIG:   # 큰 판은 향한 쪽(앞·뒤·왼·오른)마다 나눔
                fn=np.cross(P[ts,1]-P[ts,0],P[ts,2]-P[ts,0]); fn/=np.linalg.norm(fn,axis=1,keepdims=True)+1e-12
                ax=np.where(abs(fn[:,0])>abs(fn[:,2]),np.where(fn[:,0]>0,0,1),np.where(fn[:,2]>0,2,3))
                groups=[]
                for a_ in range(4):
                    sub=ts[ax==a_]
                    if not len(sub): continue
                    v2=weld(P[sub].reshape(-1,3)).reshape(-1,3); c2=comps(v2,v2.max()+1)
                    for cc in np.unique(c2): groups.append(sub[c2==cc])
            allg+=groups
        # 작은 조각은 가장 가까운 큰 판에 합침 (6cm 안), 아니면 혼자 두거나(충분히 크면) 몸에 그림으로
        ar=lambda g:0.5*np.linalg.norm(np.cross(P[g,1]-P[g,0],P[g,2]-P[g,0]),axis=1).sum()
        allg.sort(key=ar,reverse=True); big=[]; 
        for g in allg:
            a_=ar(g); c=P[g].reshape(-1,3).mean(0)
            if a_>=SMALL: big.append([g,c]); continue
            if big:
                dd=[min(np.linalg.norm(P[b_[0]].reshape(-1,3)-c,axis=1).min(),1) for b_ in big]; j_=int(np.argmin(dd))
                if dd[j_]<0.03: big[j_][0]=np.concatenate([big[j_][0],g]); continue
            if a_>=MINA: big.append([g,c])
            else: frame[g]=True
        for k,(g,_) in enumerate(big):
            emit(node,'plate',P[g].reshape(-1,3),N[g].reshape(-1,3),U[g].reshape(-1,2),f'{node}#{k}')
            T=P[g]; fn=np.cross(T[:,1]-T[:,0],T[:,2]-T[:,0]); fn/=np.linalg.norm(fn,axis=1,keepdims=True)+1e-12
            P2,N2=offset(T.reshape(-1,3),N[g].reshape(-1,3),-0.006)   # 장갑 밑 속살: 6mm 안쪽 어두운 껍질
            UND.append((P2,N2))
    FP=[P[frame].reshape(-1,3)]+[u[0] for u in UND]; FN=[N[frame].reshape(-1,3)]+[u[1] for u in UND]; FU=[U[frame].reshape(-1,2)]+[np.tile(BLACK_UV,(len(u[0]),1)) for u in UND]
    if sum(len(x) for x in FP): emit(node,'frame',np.concatenate(FP),np.concatenate(FN),np.concatenate(FU),node)

# --- 눈: 얼굴 가운데 세로 흰 줄 ---
lst=out['head']; P=np.concatenate([q[0] for q in lst]).reshape(-1,3,3); L=np.array([q[3] for q in lst]); C=P.mean(1)
nz=np.cross(P[:,1]-P[:,0],P[:,2]-P[:,0]); nz=nz/np.linalg.norm(nz,axis=1,keepdims=True)
m=(L>0.45)&(abs(C[:,0])<0.02)&(C[:,2]>0.06)&(C[:,1]>0)&(C[:,1]<0.13)
E=P[m].reshape(-1,3); eye=dict(min=E.min(0).round(4).tolist(),max=E.max(0).round(4).tolist(),n=int(m.sum())); print('eye',eye)
# --- 코어 자리: 가슴 앞·뒤 겉면 ---
cz=[]
for q in out['chest']:
    PP=q[0].reshape(-1,3); mm=(abs(PP[:,0])<0.03)&(abs(PP[:,1]-0.118)<0.025)
    if mm.any(): cz+=PP[mm,2].tolist()
cz=np.array(cz); core=dict(front=float(cz.max()),back=float(cz.min())); print('core',core)
# --- 장갑 밑 속살: 흰 판 안쪽으로 6mm 들어간 어두운 껍질 ---
def _unused(P,N,d):
    v=weld(P,1e-4); acc=np.zeros((v.max()+1,3)); np.add.at(acc,v,N); acc/=np.linalg.norm(acc,axis=1,keepdims=True)+1e-9
    return P+acc[v]*d, acc[v]
def A_(p,k): 
    o,n,t=p[k]; return np.frombuffer(bytes(buf[o:o+n*4]),np.float32 if t=='f32' else np.uint16 if t=='u16' else np.uint32,n) if t!='u16' else np.frombuffer(bytes(buf[o:o+n*2]),np.uint16,n)
# --- 강철 보강 판: 부위마다 검은 곳을 4mm 바깥으로 덮는 판 ---
PART={'head':['neck','head'],'body':['hips','spine','waist','chest'],'armL':['upperArmL','forearmL','elbowL'],'armR':['upperArmR','forearmR','elbowR'],'legL':['thighL','shinL','kneeL'],'legR':['thighR','shinR','kneeR']}
PIV={k:G[k] for k in ['neck','upperArmL','upperArmR','forearmL','forearmR','handL','handR','thighL','thighR','shinL','shinR','ankleL','ankleR']}
def wpos(node,P): return P+G[node]
for k,nodes in PART.items():
    for node in nodes:
        lst=out[node]; P=np.concatenate([q[0] for q in lst]).reshape(-1,3,3); NN=np.concatenate([q[1] for q in lst]).reshape(-1,3,3); L=np.array([q[3] for q in lst]); C=wpos(node,P.mean(1))
        dmin=np.min([np.linalg.norm(C-pv,axis=1) for pv in PIV.values()],0)
        ok=dmin>0.05
        if node=='head': ok&=~((C[:,2]-G['head'][2]>0.04)&(C[:,1]-G['head'][1]>-0.07)&(C[:,1]-G['head'][1]<0.135)&(abs(C[:,0])<0.075))   # 얼굴(바이저)은 덮지 않음
        if node=='hips': ok&=(C[:,1]>1.15)
        m=(L<0.3)&ok
        # 검은 자리를 이웃 삼각형 두 겹만큼 넓혀 흰 판 가장자리와 겹치게 (틈으로 검은 게 안 보이게)
        vv=weld(P.reshape(-1,3),1e-4).reshape(-1,3)
        for _ in range(3):
            hit=np.zeros(vv.max()+1,bool); hit[vv[m].reshape(-1)]=True; m=m|(hit[vv].any(1)&ok)
        if not m.any(): continue
        wi=np.where(m)[0]; v=weld(P[wi].reshape(-1,3),1e-4).reshape(-1,3); cid=comps(v,v.max()+1)
        # 큰 덩어리는 6cm 띠로 나눔
        band=np.floor(C[wi,1]/0.06).astype(int); key=cid*1000+band
        j=0
        for c in np.unique(key):
            ts=wi[key==c]; T=P[ts]; area=0.5*np.linalg.norm(np.cross(T[:,1]-T[:,0],T[:,2]-T[:,0]),axis=1).sum()
            if area<0.0012: continue
            fn=np.cross(T[:,1]-T[:,0],T[:,2]-T[:,0]); fn/=np.linalg.norm(fn,axis=1,keepdims=True)+1e-12
            P2,N2=offset(T.reshape(-1,3),NN[ts].reshape(-1,3),0.0045)
            emit(node,'reinforce:'+k,P2,N2,np.tile(WHITE_UV,(len(P2),1)),f'{k} 보강 {node}#{j}'); j+=1
meta_extra=dict(eye=eye,core=core)
import os; os.makedirs(OUT,exist_ok=True)
json.dump(dict(v=1,pieces=pieces,**meta_extra),open(OUT+'/tripo_robot.json','w'))
open(OUT+'/tripo_robot.bin','wb').write(buf)
im=img(1); im.resize((2048,2048),Image.LANCZOS).save(OUT+'/tripo_col.jpg',quality=86)
img(0).resize((1024,1024),Image.LANCZOS).save(OUT+'/tripo_nrm.jpg',quality=90)
np.asarray(im.resize((2048,2048),Image.LANCZOS).convert('RGBA')).tofile('/home/claude/tprep/col2048.rgba')
print('pieces',len(pieces),'plates',sum(p['kind']=='plate' for p in pieces),'bin',len(buf))
from collections import Counter; print(Counter(p['node'] for p in pieces))

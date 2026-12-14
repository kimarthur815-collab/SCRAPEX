# 열쇠 동작 설계 도우미: 게임과 같은 보간(trk)으로 칼 길을 계산해서 날 방향(z)을 '움직이는 쪽'으로 맞추고, 속도·날 각도를 점검
import numpy as np, json, sys
def trk(T,P,t):
    n=len(T)
    if t<=T[0]: return P[0]
    if t>=T[-1]: return P[-1]
    i=0
    while t>T[i+1]: i+=1
    def m(k):
        if k<=0 or k>=n-1: return 0.0
        a=P[k]-P[k-1]; b=P[k+1]-P[k]
        return 0.0 if a*b<=0 else (P[k+1]-P[k-1])/(T[k+1]-T[k-1])
    h=T[i+1]-T[i]; u=(t-T[i])/h; u2=u*u; u3=u2*u
    return (2*u3-3*u2+1)*P[i]+(u3-2*u2+u)*m(i)*h+(-2*u3+3*u2)*P[i+1]+(u3-u2)*m(i+1)*h
def trkV(T,K,t): return np.array([trk(T,[k[j] for k in K],t) for j in range(3)])
nrm=lambda v: v/np.linalg.norm(v)
IDLE_H=np.array([-0.32,-0.39,0.27]); IDLE_A=nrm(np.array([-0.45,-0.3,0.84]))
IDLE_Z=nrm(np.array([0,-1,0])+IDLE_A*IDLE_A[1])
SH=np.array([-0.205,0.11,0.0])
def pose(M,u,zk=None):
    T=M['t']; w=trk(T,M['wB'],u)
    h=trkV(T,M['h'],u); a=nrm(trkV(T,M['a'],u))
    z=trkV(T,zk,u) if zk is not None else None
    # atkVia(base=idle, P, w)
    b=np.sin(np.pi*w); fw=0.7*np.clip((0.4-IDLE_A.dot(a))/1.2,0,1)
    H=IDLE_H+(h-IDLE_H)*w+np.array([0,0.06,0.1])*b*min(1,fw*2)
    A=nrm(IDLE_A+(a-IDLE_A)*w+np.array([0,0,fw*b]))
    Z=None
    if z is not None: Z=IDLE_Z+(z-IDLE_Z)*w; Z=nrm(Z-A*Z.dot(A))
    return H,A,Z
def tip(H,A): return H+A*0.798
def design(M,name):
    T=M['t']; dt=0.002
    def ideal(u):
        H0,A0,_=pose(M,u-dt); H1,A1,_=pose(M,u+dt); H,A,_=pose(M,u)
        v=(tip(H1,A1)-tip(H0,A0))/(2*dt); vp=v-A*v.dot(A); return nrm(vp), np.linalg.norm(v)
    s0,s1=M['on']; zk=[None]*len(T)
    for i,t in enumerate(T):
        if t<=0 or t>=T[-1]: zk[i]=IDLE_Z.copy()
        elif t>=M['wEnd']: zk[i]=ideal(min(max(t,s0+0.006),s1-0.006))[0]
    iw=T.index(M['wEnd'])
    for i,t in enumerate(T):
        if zk[i] is None: zk[i]=nrm(IDLE_Z*0.5+zk[iw]*0.5)   # 준비 중간: 평소 날(아래) ↔ 준비 끝 날 사이
    out=[]
    for u in np.arange(s0,s1,0.01):
        H,A,Z=pose(M,u,zk); zi,spd=ideal(u); ang=np.degrees(np.arccos(np.clip(Z.dot(zi),-1,1)))
        out.append((round(u,3),round(spd,2),round(ang,1)))
    print(name,'날이 앞서는 정도 (시간, 칼끝 속도 m/s, 날과 움직임 사이 각°):')
    print('  ',' '.join(f'{u:.2f}:{s}/{a}' for u,s,a in out))
    rch=[]
    for u in np.arange(0,T[-1],0.01):
        H,A,_=pose(M,u); rch.append((round(u,2),round(float(np.linalg.norm(H-SH)),3), round(float(tip(H,A)[1]),2)))
    print('  손 거리(어깨에서)·칼끝 높이(가슴 기준):',' '.join(f'{u:.2f}:{d}/{y}' for u,d,y in rch[::3]))
    return [list(np.round(z,3)) for z in zk]
if __name__=='__main__':
    M=json.load(open(sys.argv[1])); zk=design(M,sys.argv[1])
    print('z =',json.dumps(zk))

# 칼 길(공간 열쇠) + 진행(시간) 방식 점검: 게임과 같은 곡선(캣멀롬, 구간 길이 = 칼끝 거리 + 0.2×손 거리)과 trk 진행으로
import numpy as np, json, sys
sys.path.insert(0,'fx'); from design_atk import trk, nrm, IDLE_H, IDLE_A, IDLE_Z, SH
def catm(p0,p1,p2,p3,t):
    t2=t*t; t3=t2*t
    return 0.5*((2*p1)+(-p0+p2)*t+(2*p0-5*p1+4*p2-p3)*t2+(-p0+3*p1-3*p2+p3)*t3)
def mk(path):
    k=[{kk:np.array(v,float) for kk,v in o.items()} for o in path]
    for o in k: o['a']=nrm(o['a'])
    cum=[0.0]
    for i in range(1,len(k)):
        tA=k[i]['h']+k[i]['a']*0.78; tB=k[i-1]['h']+k[i-1]['a']*0.78
        cum.append(cum[-1]+np.linalg.norm(tA-tB)+0.2*np.linalg.norm(k[i]['h']-k[i-1]['h']))
    return k,cum
def at(P,X):
    k,cum=P; n=len(k); X=min(max(X,0),cum[-1]); i=0
    while i<n-2 and X>cum[i+1]: i+=1
    f=np.clip((X-cum[i])/max(cum[i+1]-cum[i],1e-6),0,1); q=[k[max(0,i-1)],k[i],k[i+1],k[min(n-1,i+2)]]
    h=catm(q[0]['h'],q[1]['h'],q[2]['h'],q[3]['h'],f); a=nrm(catm(q[0]['a'],q[1]['a'],q[2]['a'],q[3]['a'],f))
    return h,a
def check(M):
    P=mk(M['path']); L=P[1][-1]; tipf=lambda h,a: h+a*0.798
    def pose(u):
        X=trk(M['pt'],M['px'],u)*L; h,a=at(P,X); w=trk(M['t'],M['wB'],u)
        b=np.sin(np.pi*w); fw=0.7*np.clip((0.4-IDLE_A.dot(a))/1.2,0,1)
        H=IDLE_H+(h-IDLE_H)*w+np.array([0,0.06,0.1])*b*min(1,fw*2); A=nrm(IDLE_A+(a-IDLE_A)*w+np.array([0,0,fw*b]))
        return H,A
    rows=[]
    for u in np.arange(0.0,M['t'][-1]+1e-9,0.01):
        H0,A0=pose(u-0.002); H1,A1=pose(u+0.002); H,A=pose(u)
        v=(tipf(H1,A1)-tipf(H0,A0))/0.004
        rows.append((u,np.linalg.norm(v),np.linalg.norm(H-SH),tipf(H,A)[1],H))
    print('경로 길이',round(L,2))
    print(' 시간: 칼끝 속도 m/s / 손-어깨 거리 / 칼끝 높이')
    print(' ','  '.join(f'{u:.2f}:{s:.1f}/{d:.2f}/{y:.2f}' for u,s,d,y,_ in rows))
if __name__=='__main__': check(json.load(open(sys.argv[1])))

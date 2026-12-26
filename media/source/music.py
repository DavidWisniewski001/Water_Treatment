import numpy as np,sys,wave
sr=48000;B=.6
def make(path,T):
    n=int(T*sr);L=np.zeros(n+sr*3);R=L.copy();rng=np.random.default_rng(4)
    f=lambda m:440*2**((m-69)/12)
    ch=[[50,57,62,66,69,76],[47,54,62,66,69,73],[43,55,59,62,69,74],[45,57,61,64,69,71]]
    def add(t,s,pan,g):
        i=int(t*sr);s=s[:len(L)-i];L[i:i+len(s)]+=s*g*np.cos(pan*np.pi/2);R[i:i+len(s)]+=s*g*np.sin(pan*np.pi/2)
    bars=int(np.ceil(T/2.4))
    for b in range(bars):
        c=ch[b%4];t0=b*2.4;d=3.2;t=np.arange(int(d*sr))/sr;env=np.clip(t/.5,0,1)*np.clip((d-t)/.9,0,1)
        for k,m in enumerate(c[1:]):
            w=sum(np.sin(2*np.pi*f(m)*h*(1+dt)*t+k+h)/h**2.2 for h in(1,2,3) for dt in(-.0012,.0012));add(t0,w*env,.25+.12*k,.028)
        if b>=1 and b<bars-1:
            for beat in(0,1.5,2.5):
                q=np.arange(int(.9*sr))/sr;add(t0+beat*B,np.sin(2*np.pi*f(c[0])*q)*np.exp(-q*4)*np.clip(q/.008,0,1),.5,.15)
            for s in range(8):
                add(t0+s*B/2,np.diff(rng.standard_normal(int(.05*sr)),prepend=0)*np.exp(-np.arange(int(.05*sr))/sr*90),.62,.008 if s%2 else .004)
        pat=[1,3,4,2,5,3,4,2] if b%2==0 else [2,4,3,5,1,4,3,2]
        for s in range(8):
            if b==bars-1 and s>3:break
            m=c[pat[s]]+12;q=np.arange(int(1.4*sr))/sr;w=(np.sin(2*np.pi*f(m)*q)+.35*np.sin(4*np.pi*f(m)*q)*np.exp(-q*6)+.12*np.sin(2*np.pi*f(m)*3.0*q)*np.exp(-q*12))*np.exp(-q*5)*np.clip(q/.003,0,1)
            for e,(g,p) in enumerate(((1,.35),(.3,.7),(.12,.25))):add(t0+s*B/2+e*.45,w,p,.075*g)
    x=np.stack([L,R],1)[:n];fo=int(1.8*sr);x[-fo:]*=np.cos(np.linspace(0,np.pi/2,fo))[:,None];x*=.6/np.abs(x).max()
    w=wave.open(path,"wb");w.setnchannels(2);w.setsampwidth(2);w.setframerate(sr);w.writeframes((x*32767).astype("<i2").tobytes());w.close()
for p,T in(("m_all.wav",48.0),("m_ion.wav",33.6),("m_cu.wav",36.0)):make(p,T)

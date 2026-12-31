import json,numpy as np,wave
SR=44100
v=np.fromfile('vo.raw','f4')
ins=[(7.05,1.1),(12.4,.5),(27.55,1.4),(28.62,.8),(29.62,.9),(36.4,.4)]
def T(t): return t+sum(d for c,d in ins if t>=c)
ph=[(0.0,4.74,"One word kept this man|outside his best friend's door|for an entire year."),
(5.42,6.78,"It was late|when he knocked."),
(7.24,7.86,"“Who is it?”"),(8.28,8.86,"“It's ME!”"),
(9.2,10.2,"“Then go away."),(10.6,12.14,"There is no room|for you here.”"),
(12.62,13.7,"So he left."),(14.28,15.58,"He walked|for a year,"),(15.86,16.8,"through desert heat,"),(17.0,17.9,"and through snow."),
(18.64,20.3,"Missing his friend|burned him,"),(20.64,22.6,"until all his pride|was ash."),
(23.3,24.5,"Then he came back."),(24.98,26.2,"And with a|shaking hand,"),(26.42,27.32,"he knocked again."),
(27.8,28.4,"“Who is it?”"),(28.84,29.4,"“It's YOU.”"),
(29.86,30.76,"“Then come in."),(31.34,33.48,"This house only|has room for one."),(34.08,34.64,"And now,"),(35.16,36.12,"we are one.”"),
(36.72,40.3,"Rumi told this story|more than 750|years ago."),
(40.96,41.38,"So,"),(41.72,44.06,"which door is|your pride|keeping closed?")]
sp={"750":10}
caps=[]
for a,b,t in ph:
  a,b=T(a),T(b);W=[c.split() for c in t.split('|')]
  tot=sum(sp.get(w,len(w)+1.5) for c in W for w in c);x=a
  for c in W:
    ws=[]
    for w in c:
      d=sp.get(w,len(w)+1.5)/tot*(b-a);ws.append([w,round(x,3)]);x+=d
    caps.append(dict(a=ws[0][1],b=round(x,3),w=ws))
for i,c in enumerate(caps):
  nx=caps[i+1]['a'] if i+1<len(caps) else c['b']+.4
  c['b']=min(c['b']+.35,nx)
DUR=T(44.35)+.45
json.dump(dict(dur=DUR,caps=caps,knock1=T(7.24)-1.15,knock2=T(27.8)-1.5),open('tl.json','w'),ensure_ascii=False)
open('tl.js','w').write('const TL='+open('tl.json').read())
if __name__=='__main__':
  n=int(DUR*SR);out=np.zeros(n);prev=0;pos=0
  for c,d in ins+[(len(v)/SR,0)]:
    s=v[int(prev*SR):int(c*SR)];out[pos:pos+len(s)]+=s;pos+=len(s)+int(d*SR);prev=c
  R=np.random.default_rng(3);t=np.arange(n)/SR
  def lp(x,f):
    X=np.fft.rfft(x);q=np.fft.rfftfreq(len(x),1/SR);return np.fft.irfft(X/(1+(q/f)**4),len(x))
  def add(b,s,at,g=1):
    i=int(at*SR);s=s[:max(0,len(b)-i)];b[i:i+len(s)]+=s*g
  m=np.zeros(n)
  # drone D
  for f,g in((73.42,.5),(110,.32),(146.83,.22),(220.3,.08)):
    m+=g*np.sin(2*np.pi*f*t+1.5*np.sin(2*np.pi*.11*t+f))*(1+.25*np.sin(2*np.pi*.07*t+f))
  m*=.05
  def pluck(f,L=3.2):
    N=int(SR/f);b=lp(R.uniform(-1,1,N),3500);o=np.zeros(int(L*SR));k=len(o)//N
    q=np.fft.rfftfreq(N);cur=b
    for i in range(k):
      o[i*N:(i+1)*N]=cur;cur=.994*.5*(cur+np.roll(cur,1))
    o[-2000:]*=np.linspace(1,0,2000);return o
  D=146.83;r=[1,16/15*1,1.25,4/3,1.5,1.6,1.8,2] # hijaz
  mel=[0,4,3,2,1,0,2,4,5,4,3,2,1,2,0,0];q=0;x=1.0
  while x<DUR-2:
    k=mel[q%16];add(m,pluck(D*r[k]),x,.085)
    if q%4==0:add(m,pluck(D/2),x,.08)
    x+=[.9,.45,.45,.9][q%4]*1.15;q+=1
  # echo
  for dl,g in((.31,.35),(.53,.22),(.79,.14)):
    k=int(dl*SR);z=np.zeros(n);z[k:]=m[:-k]*g;m=m+lp(z,2500)
  env=np.interp(t,[0,.4,DUR-1,DUR],[.4,1,1,.35])
  # music thins at the key pauses
  k2=T(27.8)-1.6;env*=np.interp(t,[k2-.6,k2,T(29.86)-.6,T(29.86)+.6],[1,.25,.3,1.15])
  m*=env
  fx=np.zeros(n)
  def knock(g):
    u=np.arange(int(.25*SR))/SR
    return g*(np.sin(2*np.pi*(105+60*np.exp(-u*60))*u)*np.exp(-u*26)+.5*np.sin(2*np.pi*310*u)*np.exp(-u*45)+lp(R.normal(0,1,len(u)),1500)*np.exp(-u*90)*.6)
  for i in range(3):add(fx,knock(.55),T(7.24)-1.0+i*.27)
  for i,o in enumerate((0,.42,.9)):add(fx,knock(.3-.04*i),T(27.8)-1.4+o)
  # wind
  no=R.normal(0,1,n);wd=lp(no,700)-lp(no,180)
  wenv=np.interp(t,[0,T(12.6),T(14),T(17),T(18.4),T(19),T(23),T(27),T(30),DUR],[.02,.02,.09,.16,.12,.015,.05,.05,.01,.01])
  fx+=wd*wenv*(1+.5*np.sin(2*np.pi*.35*t))
  # fire crackle
  for _ in range(60):
    u=np.arange(int(.02*SR))/SR;add(fx,R.normal(0,1,len(u))*np.exp(-u*300),R.uniform(T(18.6),T(23)),R.uniform(.03,.13))
  # door creak
  L=1.5;u=np.arange(int(L*SR))/SR;ph_=np.cumsum(95+55*np.sin(np.pi*u/L)+R.normal(0,1,len(u)).cumsum()*.02)/SR
  cr=lp(((ph_%1)<.12).astype(float)-.12,1800)*np.sin(np.pi*u/L)**1.5;add(fx,cr,T(29.86)-.75,.12)
  vv=out/np.abs(out).max()*.8
  duck=1-.35*np.clip(lp(np.abs(vv),3)*6,0,1)
  mix=vv+m*duck*1.25+fx
  mix=np.tanh(mix*1.05)*.93
  w=wave.open('mix.wav','wb');w.setnchannels(1);w.setsampwidth(2);w.setframerate(SR);w.writeframes((mix*32767).astype('<i2').tobytes())
  print(DUR,T(12.6),T(18.4),T(23.2),T(29.86),T(36.7),T(40.9))

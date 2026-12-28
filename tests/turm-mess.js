// Tower physics without a browser: node tests/turm-mess.js <planck.min.js>
// Checks one continuous motion (pendulum, free flight, impact) and how often an inaccurate player fails.
const fs=require('fs'),path=require('path'),src=fs.readFileSync(path.join(__dirname,'../index.html'),'utf8');
const planck=require(path.resolve(process.argv[2])),window={planck},now=()=>performance.now(),clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
eval(src.slice(src.indexOf('const PX=100'),src.indexOf('function curlStep(')).replace(/^const /gm,'var '));
const gauss=()=>Math.sqrt(-2*Math.log(1-Math.random()))*Math.cos(6.283*Math.random());
const base=()=>[{x:195,y:505,a:0,w:170,t:170,c:-1}];let err=0;const check=(n,c,x='')=>{if(!c)err++;console.log(c?'ok  ':'FAIL',n,x)};
const MID={v:.95,D:96,R:100};
const topX=bs=>bs.reduce((a,b)=>b.y<a.y?b:a).x;
// Phase whose landing point is closest to x
const phaseFor=(bs,v,x)=>{let best=0,d=1e9;for(let s=0;s<120;s++){const th=s*Math.PI/60,e=Math.abs(aim(bs,th,v).xl-x);if(e<d){d=e;best=th}}return best};
// 1. The formula against an independent simulation of a real rope pendulum below a driving trolley (nonlinear, small steps)
{let worst=0,dv=0;for(const cr of[{v:.8,D:80,R:120},{v:1,D:96,R:100},{v:1.18,D:112,R:80},{v:1.18,D:112,R:120}]){const{v,D:DRIVE,R:ROPE}=cr;let off=0,vo=swing(0,cr).vx-DRIVE*v,t=0;const dt=1e-4;
 for(;t<4*Math.PI/v;t+=dt){const phi=Math.asin(off/ROPE),acc=DRIVE*v*v*Math.sin(v*t),w=vo/ROPE/Math.cos(phi),ph2=(-FG*Math.sin(phi)+acc*Math.cos(phi))/ROPE;
  const phi1=phi+(w+ph2*dt)*dt;vo=ROPE*Math.cos(phi1)*(w+ph2*dt);off=ROPE*Math.sin(phi1);
  const q=swing(v*(t+dt),cr);worst=Math.max(worst,Math.abs(195+DRIVE*Math.sin(v*(t+dt))+off-q.x))}
 for(let th=0;th<6.28;th+=.1){const e=1e-4,q=swing(th,cr),b=swing(th-e,cr),c=swing(th+e,cr);dv=Math.max(dv,Math.hypot((c.x-b.x)*v/2/e-q.vx,(c.y-b.y)*v/2/e-q.vy))}}
 check('swing matches a simulated rope pendulum over two swings',worst<3,worst.toFixed(2)+' px');check('no jump in speed at the release',dv<.05,dv.toFixed(4)+' px/s');
 const o=swing(1,MID),i=swing(Math.PI-1,MID);check('released outwards it flies outwards, on the way back inwards',o.vx>0&&i.vx<0&&Math.abs(o.x-i.x)<1e-6);
 for(const [n,th]of[['outwards',.6],['centre',0],['on the way back',Math.PI-.6]]){const a=aim(base(),th,MID);console.log(`     released at x ${a.xr.toFixed(0)} ${n}: lands at x ${a.xl.toFixed(0)}, flight ${a.T.toFixed(2)} s`)}}
// 2. The simulation takes over with the speed of the flight; the replay starts where the flight ends
let jump=0,pos=0;for(let th=0;th<6.28;th+=.2){const a=aim(base(),th,MID),r=towerSim(base(),blockOf(0,0),a,true),q=r.rec.at(-1);pos=Math.max(pos,Math.hypot(q[0]/10-a.xl-a.vx/30,Math.max(0,q[1]/10-a.y0-(a.vy+FG*a.T)/30)));
 const w=towerSim([{x:195,y:5000,a:0,w:1,t:1}],blockOf(0,0),{...a,y0:100},true).rec.at(-1);jump=Math.max(jump,Math.abs((w[4]-w[1])/10*30-(a.vy+FG*a.T)-FG/20))}
check('no jump in speed before the impact',jump<12,jump.toFixed(1)+' px/s of about 750');check('replay joins the flight',pos<6,pos.toFixed(1)+' px');
// 3. Twelve centred drops stand
let bs=base();for(let i=0;i<12;i++){const th=phaseFor(bs,MID,topX(bs)),r=towerSim(bs,blockOf(0,0),aim(bs,th,MID));if(r.fell.includes(true))check('centred drop '+i,false);bs=r.b.filter((_,j)=>!r.fell[j])}
check('tower of 12 centred drops stands',bs.length===13,'max tilt '+Math.max(...bs.map(b=>Math.abs(b.a))).toFixed(3));
// 4. Players miss the middle by sigma px; one in three blocks is crooked
for(const sig of (process.argv[3]||'10,20,30,40').split(',').map(Number)){let miss=0,crash=0,lost=0,n=0,H=0;const G=24;
 for(let q=0;q<G;q++){bs=base();let last=null;for(let i=0;i<10;i++){const k=Math.random()<.33?1:0,v=last=newSwing(bs,k,last),r=towerSim(bs,blockOf(k,0),aim(bs,phaseFor(bs,v,topX(bs)+gauss()*sig),v),true),down=r.fell.slice(0,-1).filter(Boolean).length;n++;
  if(down){crash++;lost+=down}else if(r.fell.at(-1))miss++;bs=r.b.filter((_,j)=>!r.fell[j])}H+=bs.length-1}
 console.log(`     landing error ${sig} px: missed ${(100*miss/n).toFixed(1)} %, knocked over ${(100*crash/n).toFixed(1)} % (${(lost/Math.max(1,crash)).toFixed(1)} blocks each), height after 10 drops ${(H/G).toFixed(1)}`)}
// 5. No two drops alike: when the first good moment comes and how long it lasts (landing within 20 px)
{const t=[],w=[],lead=[];let last=null,same=0;for(let i=0;i<300;i++){const bs=base(),c=newSwing(bs,i%3?0:1,last),ok=x=>Math.abs(aim(bs,craneAt(c,x),c).xl-195)<20;let a=0;while(ok(a))a+=.01;while(!ok(a))a+=.01;let b=a;while(ok(b))b+=.01;
 t.push(a);w.push((b-a)*1000);lead.push(Math.abs(swing(craneAt(c,(a+b)/2),c).x-195));if(last&&Math.abs(c.v*c.D-last.v*last.D)<12)same++;last=c}
 const p=(a,q)=>[...a].sort((x,y)=>x-y)[a.length*q|0];console.log(`     first good moment after ${p(t,.05).toFixed(2)} to ${p(t,.95).toFixed(2)} s, ${p(w,.05).toFixed(0)} to ${p(w,.95).toFixed(0)} ms wide, ${p(lead,.05).toFixed(0)} to ${p(lead,.95).toFixed(0)} px before the middle`);
 check('no swing repeats the one before',!same);check('time to look first, always a fair window',p(t,.05)>.9&&p(w,.05)>150)}
process.exit(err?1:0);

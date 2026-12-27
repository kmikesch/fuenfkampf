// Tower physics without a browser: node tests/turm-mess.js <planck.min.js>
// Checks that good drops hold, bad ones fall, the table matches the real drop, and how often a human-like player fails.
const fs=require('fs'),path=require('path'),src=fs.readFileSync(path.join(__dirname,'../index.html'),'utf8');
const planck=require(path.resolve(process.argv[2])),window={planck},now=()=>performance.now(),clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
eval(src.slice(src.indexOf('const PX=100'),src.indexOf('function curlStep(')).replace(/^const /gm,'var '));
const gauss=()=>Math.sqrt(-2*Math.log(1-Math.random()))*Math.cos(6.283*Math.random());
const base=()=>[{x:195,y:505,a:0,w:170,t:170,c:-1}];let err=0;const check=(n,c,x='')=>{if(!c)err++;console.log(c?'ok  ':'FAIL',n,x)};
(async()=>{
 // Straight tower of 12 stands still
 let bs=base();for(let i=0;i<12;i++){const nb=blockOf(0,0),a=aim(bs,0,.8);a.xl=bs.at(-1).x;a.perfect=true;const r=towerSim(bs,nb,a);if(r.fell.includes(true))check('straight '+i,false);bs=r.b}
 check('straight tower of 12 stands',bs.length===13&&bs.every(b=>Math.abs(b.a)<.01&&Math.abs(b.x-195)<1),'top y '+bs.at(-1).y.toFixed(1));
 const t0=now();const tb=await towerTable(bs,blockOf(0,0),1);console.log('     table for 12 blocks',(now()-t0).toFixed(0),'ms, green',tb.filter(q=>q[3]).length,'of',SLOTS);
 // Table and recorded drop agree
 let same=true;for(let i=0;i<SLOTS;i+=3){const r=towerSim(bs,blockOf(0,0),aim(bs,i,1),true);if(r.fell.includes(true)===!!tb[i][3])same=false}check('shadow equals real result',same);
 // Players tap for the middle with a timing error (sigma in s); one in three blocks is crooked
 for(const sig of[.05,.1,.15,.2]){let miss=0,crash=0,n=0,H=0;const G=40;
  for(let q=0;q<G;q++){bs=base();for(let i=0;i<10;i++){const k=Math.random()<.33?1:0,v=.8+.02*bs.length+(k?.12:0),nb=blockOf(k,0),top=bs.reduce((a,b)=>b.y<a.y?b:a).x;
   let best=0,d=1e9;for(let s=0;s<SLOTS;s++){const e=Math.abs(aim(bs,s,v).xl-top);if(e<d){d=e;best=s}}
   const sl=((Math.round(best+gauss()*sig*v/6.283*SLOTS)%SLOTS)+SLOTS)%SLOTS,r=towerSim(bs,nb,aim(bs,sl,v),true);n++;
   if(r.fell.slice(0,-1).includes(true))crash++;else if(r.fell.at(-1))miss++;bs=r.b.filter((_,j)=>!r.fell[j])}H+=bs.length-1}
  console.log(`     timing error ${sig*1000} ms: missed ${(100*miss/n).toFixed(1)} %, knocked over ${(100*crash/n).toFixed(1)} %, height after 10 drops ${(H/G).toFixed(1)}`)}
 process.exit(err?1:0)})();

// Outline scoring check without a browser: node tests/umriss-wertung.js
// Simulates drawings of all 50 shapes (good, tilted, circle, blob, scribble, wrong country, with islands)
// and checks that good ones score far above random ones.
const fs=require('fs'),path=require('path'),s=fs.readFileSync(path.join(__dirname,'../index.html'),'utf8');
const part=(a,b)=>s.slice(s.indexOf(a),s.indexOf(b));
eval((s.match(/^const OUTLINE=.*$/m)[0]+'\n'+part('/* ---------- Outline drawing','/* ---------- Fishing')).replace(/^(const|let) /gm,'var '));

let seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
const area=p=>Math.abs(p.reduce((n,a,i)=>{const b=p[(i+1)%p.length];return n+a[0]*b[1]-b[0]*a[1]},0))/2;
const turn=(p,deg)=>{const a=deg*Math.PI/180,c=Math.cos(a),n=Math.sin(a);return p.map(([x,y])=>[x*c-y*n,x*n+y*c])};
const screen=p=>p.map(([x,y])=>[195+x*110,250+y*110]);
// a person: fewer points, slow wobble, slightly wrong proportions
function hand(ring,wob=.05,deg=0){const step=Math.max(1,Math.floor(ring.length/45)),sx=.92+rnd()*.16,f1=rnd()*6,f2=rnd()*6;
 return screen(turn(ring.filter((_,i)=>i%step===0).map(([x,y],i)=>[x*sx+wob*Math.sin(i*.45+f1)+(rnd()-.5)*wob*.6,y/sx+wob*Math.sin(i*.6+f2)+(rnd()-.5)*wob*.6]),deg))}
const loop=f=>screen([...Array(60)].map((_,i)=>f(i*Math.PI/30)));
const circle=()=>loop(a=>[.56*Math.cos(a),.56*Math.sin(a)]);
const blob=()=>{const f=rnd()*6,g=rnd()*6;return loop(a=>{const r=.56*(1+.25*Math.sin(3*a+f)+.15*Math.sin(5*a+g));return[r*Math.cos(a),r*Math.sin(a)]})};
const scribble=()=>screen([...Array(60)].map((_,i)=>{const a=i*.55,r=.25+i*.008;return[r*Math.cos(a)+(rnd()-.5)*.2,r*Math.sin(a)+(rnd()-.5)*.2]}));

const SH=shapes(),sc=(rings,i)=>{const r=judge(rings,SH[i]);return r?r.score:0};
const kinds={
 'gut gemalt':i=>sc([hand(SH[i].rings[0])],i),
 'gut, 15 Grad schief':i=>sc([hand(SH[i].rings[0],.05,15)],i),
 'gut, -18 Grad schief':i=>sc([hand(SH[i].rings[0],.05,-18)],i),
 'grob gemalt':i=>sc([hand(SH[i].rings[0],.11)],i),
 'Kreis':i=>sc([circle()],i),
 'Kartoffel':i=>sc([blob()],i),
 'Kringel':i=>sc([scribble()],i),
 'falsches Land':i=>sc([hand(SH[(i+17)%SH.length].rings[0])],i),
};
const res={};for(const[n,f]of Object.entries(kinds)){const v=SH.map((_,i)=>f(i)).sort((a,b)=>a-b);res[n]={mean:v.reduce((a,b)=>a+b)/v.length,p10:v[5],p90:v[44],max:v[49]};
 console.log(n.padEnd(22),'Mittel',res[n].mean.toFixed(0),' 10%',res[n].p10,' 90%',res[n].p90,' max',res[n].max)}

let err=0;const ok=(n,c,x='')=>{if(!c)err++;console.log(c?'ok  ':'FAIL',n,x)};
ok('a good drawing scores high',res['gut gemalt'].mean>=78);
ok('a tilt of 15 or 18 degrees costs little',res['gut gemalt'].mean-res['gut, 15 Grad schief'].mean<6&&res['gut gemalt'].mean-res['gut, -18 Grad schief'].mean<6);
for(const n of['Kreis','Kartoffel','Kringel'])ok(n+' is far below a good drawing and usually gets no point',res['gut gemalt'].mean-res[n].mean>=40&&res[n].mean<40);
// islands: drawing them adds points, leaving them out or a stray stroke costs nothing
const multi=SH.map((sh,i)=>i).filter(i=>islands(SH[i]).length);
let plus=0,less=0;for(const i of multi){seed=100+i;const main=hand(SH[i].rings[0]),is=islands(SH[i]).map(r=>screen(r)),a=sc([main],i),b=sc([main,...is],i),c=sc([...is,main],i);if(b>a||a===100)plus++;if(b<a||c!==b)less++}
ok('islands give a bonus in any order ('+multi.map(i=>SH[i].n).join(', ')+')',multi.length>0&&plus===multi.length&&less===0,plus+'/'+multi.length+' worse '+less);
process.exit(err?1:0);

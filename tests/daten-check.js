// Data check without a browser: node tests/daten-check.js
// Every question is complete, every scale contains its answer, the world map unpacks cleanly and distances are plausible.
const fs=require('fs'),path=require('path'),s=fs.readFileSync(path.join(__dirname,'../index.html'),'utf8');
const part=(a,b)=>s.slice(s.indexOf(a),s.indexOf(b));
eval((part('// One question per line','// Simplified coast')+part("const WORLD=",'/* ---------- Map projection')+'\nvar rnd=(a,b)=>a+Math.random()*(b-a),clamp=(v,a,b)=>Math.max(a,Math.min(b,v));\n'+part('const W=390','/* ---------- Network')).replace(/^(const|let) /gm,'var '));
let err=0;const ok=(n,c,x='')=>{if(!c)err++;console.log(c?'ok  ':'FAIL',n,x)};
const all=o=>Object.values(o).flat(),cats=Object.keys(MC);
ok('10 categories in every deck',[MC,NUM,TF,PAIRS].every(o=>cats.every(c=>o[c])&&Object.keys(o).length===10));
ok('enough for three games in one category',cats.every(c=>MC[c].length>=20&&NUM[c].length>=10&&TF[c].length>=15&&PAIRS[c].length>=6&&PAIRS[c].filter(p=>p[1].split(',').length>=5).length>=2));
ok('answers complete and different',all(MC).every(q=>q.length===5&&new Set(q).size===5));
ok('numbers inside their scale',all(NUM).every(q=>q[1]>q[3]&&q[1]<q[4]));
ok('100+ tasks per theme and per theme game',cats.every(c=>[MC,NUM,TF,PAIRS,FISH].reduce((n,o)=>n+o[c].length,0)>=100)&&[MC,NUM,TF,PAIRS,FISH].every(o=>all(o).length>=98),cats.map(c=>c+' '+[MC,NUM,TF,PAIRS,FISH].reduce((n,o)=>n+o[c].length,0)).join(', '));
ok('no question twice',[MC,NUM,TF].every(o=>new Set(all(o).map(q=>q[0])).size===all(o).length));
ok('pairs are unambiguous',all(PAIRS).every(p=>{const q=p[1].split(',').map(x=>x.split(':'));return q.every(x=>x.length===2&&x[0]&&x[1])&&new Set(q.map(x=>x[1])).size===q.length&&new Set(q.map(x=>x[0])).size===q.length}));
console.log('     '+[['MC',MC],['NUM',NUM],['TF',TF],['PAIRS',PAIRS]].map(([n,o])=>n+' '+all(o).length+' (min '+Math.min(...Object.values(o).map(v=>v.length))+')').join(', '));
ok('statements complete',all(TF).every(q=>(q[1]===0||q[1]===1)&&q[2]));
const L=lands(),find=n=>L.find(l=>l.n===n);
ok('map points inside the world',L.every(l=>l.rings.every(r=>r.every(([a,b])=>Math.abs(a)<=200&&b>-60&&b<84))));
ok('no border jumps across the map',L.every(l=>l.rings.every(r=>r.every((p,i)=>Math.abs(p[0]-r[(i+1)%r.length][0])<90))));
ok('countries to guess',L.filter(l=>l.lv).length===79);
for(const[n,la,lo]of[['Deutschland',52.5,13.4],['USA',39.7,-105],['Japan',36,138.5],['Brasilien',-15.8,-47.9],['Australien',-25,134],['Tschad',15,19],['Russland',66,-173],['Russland',56,93]])ok(n+' contains its point',toLand(find(n),ux(lo),uy(la))===0);
const d=toLand(find('Frankreich'),ux(13.4),uy(52.5));ok('Berlin to France about 540 km',d>450&&d<620,d);
// --- v0.6 decks
ok('fishing: at least 12 decks per category, 6 right and 5 wrong, no overlap, short names',cats.every(c=>FISH[c].length>=12&&FISH[c].every(([,y,n])=>y.length>=6&&n.length>=5&&new Set([...y,...n]).size===y.length+n.length&&[...y,...n].every(w=>w.length<=13))),all(FISH).flatMap(q=>[...q[1],...q[2]]).filter(w=>w.length>13).join());
ok('train: at least 100 events per deck, sorted, years valid',Object.values(EVENTS).every(d=>d.length>=100&&d.every((e,i)=>Number.isInteger(e[1])&&(!i||e[1]>=d[i-1][1]))));
ok('scale: 100+ pairs, heavy side at least 7 times as heavy',HEAVY.length>=100&&HEAVY.every(h=>h.length===6&&h[1]/h[4]>=7),Math.min(...HEAVY.map(h=>h[1]/h[4])).toFixed(1));
{const said=n=>{const m=n.match(/\((?:je )?([\d,]+) (kg|t)\)/);return m?+m[1].replace(',','.')*(m[2]==='t'?1000:1):null};
const bad=HEAVY.filter(h=>said(h[0])!==null&&said(h[3])!==null||[[h[0],h[1]],[h[3],h[4]]].some(([n,k])=>said(n)!==null&&Math.abs(said(n)-k)>1e-6||said(n)===null&&/Brot|Zement|Auto|Kürbis|Melone|melone|Sofa|Koffer|Kühlschrank|Traktor|Lkw|Bowling|Hunde$/.test(n)&&!/Schäferhunde/.test(n)));
ok('scale: things of varying size state their weight, only on one side',!bad.length,bad.map(h=>h[0]+' / '+h[3]).join(', '))}
ok('atlas: 100 cities in Europe, 60+ in the world, none twice, inside the map',CITY.length>=100&&METRO.length>=60&&[CITY,METRO].every(c=>new Set(c.map(q=>q[0])).size===c.length)&&CITY.every(c=>mx(c[2])>5&&mx(c[2])<W-5&&my(c[1])>15&&my(c[1])<HH-10),CITY.length+' + '+METRO.length+' + '+L.filter(l=>l.lv).length);
const sh=shapes();ok('outlines: '+sh.map(s=>s.n).join(', '),sh.length===50&&new Set(sh.map(s=>s.n)).size===50&&sh.every(s=>s.m.length>38));
ok('outline compared with itself = 1',sh.every(s=>iou(s.m,s.m)===1));
ok('place and size do not matter',sh.every(s=>iou(norm(s.m.map(([x,y])=>[x*70+300,y*70+90])).q,s.m)>.96));
const circle=norm([...Array(40)].map((_,i)=>[200+90*Math.cos(i/6.3662),200+90*Math.sin(i/6.3662)])).q;
console.log('     a plain circle scores: '+sh.map(s=>s.n+' '+Math.round(100*iou(circle,s.m))).join(', '));
console.log('     confusion, best wrong country: '+sh.map(s=>s.n+' '+Math.round(100*Math.max(...sh.filter(o=>o!==s).map(o=>iou(o.m,s.m))))).join(', '));
ok('Crimea counts as Ukraine',toLand(find('Ukraine'),ux(34.3),uy(45.3))===0&&toLand(find('Russland'),ux(34.3),uy(45.3))>0);
const span=eval('('+part('function span','// Splits players into two')+')'),pos=[];let out=0;for(const q of all(NUM))for(let i=0;i<40;i++){const [l,h]=span(q),f=(q[1]-l)/(h-l);pos.push(f);if(!(f>.03&&f<.97)||l<0&&q[3]>=0){out++;if(out<4)console.log(q,l,h)}}
ok('curling scale: answer inside',!out,out);const mid=pos.filter(f=>f>.35&&f<.6).length/pos.length;ok('curling: answer near the middle in less than half of the cases',mid<.5,Math.round(mid*100)+' %');
// Decks never run dry, not even the smallest one
const mem={},store={get:k=>mem[k]??null,set:(k,v)=>mem[k]=v},draw=eval('('+part('function draw(','/* Points: always').trim()+')');
ok('drawing cards never fails',[2,3,5,11].every(n=>{const a=[...Array(n)].map((_,i)=>[i]);let last=-1;for(let i=0;i<200;i++){const c=draw('t'+n,a);if(!c||c[0]===last)return false;last=c[0]}return true}));
// Points reward the own result, not the place
eval(part('// Five limits give','const rotate=').replace(/^const /gm,'var '));const eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
ok('second place far off gets nothing',eq(score({a:5,b:300},[12,27,50,84,133]),{a:6,b:0}));
ok('best of two bad results gets no extra',eq(score({a:200,b:300},[12,27,50,84,133]),{a:0,b:0}));
ok('cable: slower and mostly wrong gets clearly less',eq(cableScore({a:[4,4,10],b:[1,4,30]}),{a:10,b:2}));
ok('cable: quick but wrong does not beat slow and right',eq(cableScore({a:[1,4,5],b:[4,4,60]}),{a:2,b:10}));
ok('quick answers: 5 to 1 points',eq([1,4.5,7,9,14].map(quick),[5,4,3,2,1]));
// --- v0.10 time train: the gap under the card on release counts, wherever the train is
{const bad=[];for(const n of[2,3,4])for(const x0 of[-200,-50,30,150]){const T={x:x0,cars:Array.from({length:n},()=>({w:1}))};for(let i=0;i<=n;i++)for(const o of[-60,-26,0,26,60])if(slotAt(T,gapMid(T,i)+o)!==i)bad.push([n,i,o])}
ok('train: card on a gap counts for that gap',!bad.length,JSON.stringify(bad.slice(0,3)));
const T={x:0,cars:[{w:1},{w:1}]};ok('train: beside the train is a miss',slotAt(T,0)===-1&&slotAt(T,trainLen(T)+110)===-1)}
// Per round: number of close pairs, and how far a card is from its nearest car at the moment it is placed
for(const c in EVENTS){const D=EVENTS[c],sp=[[],[],[]],near=[[],[],[]],seen=new Set;let bad=0,off=0;for(let n=0;n<2000;n++){const used=new Set;MIXED.forEach((m,r)=>{const e=mixedEvents(()=>D[Math.floor(Math.random()*D.length)],D,m,used),y=e.map(q=>q[1]).sort((a,b)=>a-b),g=y.slice(1).map((v,i)=>v-y[i]);
  if(y.length!==7||Math.min(...g)<3)bad++;if(g.filter(v=>v<=8).length!==m[1]||g.some(v=>v>8&&v<m[0]))off++;
  for(let k=2;k<7;k++)near[r].push(Math.min(...e.slice(0,k).map(q=>Math.abs(q[1]-e[k][1]))));e.forEach(q=>seen.add(q[0]));sp[r].push(y[6]-y[0])});if(used.size!==21)bad++}
 ok('train '+c+': 7 different events, no repeats, close and clear gaps mixed',!bad&&off<6000*.03&&seen.size>=D.length*.8,D.length+' events, '+seen.size+' used, off '+off+', mean span '+sp.map(v=>Math.round(v.reduce((a,b)=>a+b)/v.length)).join('/')+', max '+sp.map(v=>Math.max(...v)).join('/')+', safe cards (10+ years) '+near.map(v=>Math.round(100*v.filter(x=>x>=10).length/v.length)+'%').join('/'))}
// Several games on the same phone: an event shown once stays away for the next games
for(const c in EVENTS){const D=EVENTS[c];delete mem['fk-gezeigt-x'];let again=0,all=0;const last=[];
 for(let g=0;g<200;g++){const used=new Set,now=[];MIXED.forEach((m,r)=>now.push(...zugRound(D,'x',m,used).map(e=>e[0])));all+=now.length;again+=now.filter(t=>last.flat().includes(t)).length;last.push(now);if(last.length>2)last.shift()}
 ok('train '+c+': hardly any event from the two games before',again/all<.05,(100*again/all).toFixed(1)+'%')}
// The whole page script has to parse, the slices above do not show that
{let bad="";try{for(const m of s.matchAll(/<script>([\s\S]*?)<\/script>/g))new Function(m[1])}catch(e){bad=e.message}ok("page script parses",!bad,bad)}
// --- v0.13 chicken yard: every phone works out the birds from the time, the host decides who eats
{let inside=true,own=0,far=0,same=true,quick=0;for(let n=0;n<300;n++){const b=yardBirds(3+n%2,n%3);if(b.length!==3+n%2+n%3)inside=false;
 for(let t=0;t<30;t+=.25)for(const q of b){const p=birdAt(q,t);if(!(p.x>=30&&p.x<=360&&p.y>=70&&p.y<=440))inside=false}
 const t=Math.random()*20,p=birdAt(b[0],t),e=yardEat(b,[],p.x,p.y,t);if(e[0]>=0&&e[1]-t<.06)quick++;if(JSON.stringify(e)!==JSON.stringify(yardEat(b,[],p.x,p.y,t)))same=false;
 if(yardEat(b,[],-500,-500,t)[0]===-1)far++;const busy=b.map(()=>0);busy[e[0]]=1e9;if(yardEat(b,busy,p.x,p.y,t)[0]===e[0])own++}
ok('yard: birds stay in the yard',inside);ok('yard: a grain at a bird is eaten at once',quick===300,quick);ok('yard: same grain, same result',same);
ok('yard: a grain far off stays',far===300);ok('yard: a busy bird eats nothing',own===0,own)}
{let bad=0;for(let i=0;i<3000;i++){const [q,...o]=yardSum(),m=q.match(/(\d+) (mal|plus) (\d+)/);if(o.length!==4||new Set(o).size!==4||+o[0]!==(m[2]==='mal'?m[1]*m[3]:+m[1]+ +m[3]))bad++}ok('yard: sums have one right and three different wrong results',!bad,bad)}
{const l=yardAim([195,300],[245,304]),r=yardAim([195,300],[145,304]),far=yardAim([195,300],[195,400]);ok('yard: a flat pull reaches both front corners, a long one the back',l[0]<=30&&l[1]>=480&&r[0]>=360&&r[1]>=480&&far[1]<=80&&!yardAim([195,300],[198,303]),JSON.stringify([l,r,far]))}
{let off=0;for(const [dx,dy] of [[30,40],[-30,40],[20,20],[40,10],[10,70],[90,60],[-5,130]]){const q=yardAim([0,0],[dx,dy]),want=Math.atan2(-dx,-dy),got=Math.atan2(q[0]-195,q[1]-505);off=Math.max(off,Math.abs(Math.atan2(Math.sin(want-got),Math.cos(want-got)))*180/Math.PI)}ok('yard: the grain lands straight across from the pull',off<1.5,off.toFixed(1)+' deg')}
{let min=1e9,close=0,all=0,walked=0;for(let n=0;n<200;n++){const b=yardBirds(3+n%2,n%3);for(let t=0;t<YDUR;t+=.1){let m=1e9;const P=b.map(q=>birdAt(q,t));P.forEach((a,i)=>{if(a.walk)walked++;for(let j=i+1;j<P.length;j++)m=Math.min(m,Math.hypot(a.x-P[j].x,a.y-P[j].y))});min=Math.min(min,m);all++;if(m<60)close++}}
ok('yard: birds keep their distance',min>=60&&walked>all*.8,'closest '+Math.round(min)+' px, crowded '+Math.round(100*close/all)+'% of the time, '+(walked/all).toFixed(1)+' birds walking')}
process.exit(err?1:0);

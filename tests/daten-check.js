// Data check without a browser: node tests/daten-check.js
// Every question is complete, every scale contains its answer, the world map unpacks cleanly and distances are plausible.
const fs=require('fs'),path=require('path'),s=fs.readFileSync(path.join(__dirname,'../index.html'),'utf8');
const part=(a,b)=>s.slice(s.indexOf(a),s.indexOf(b));
eval((part('// One question per line','// Simplified coast')+part("const WORLD=",'/* ---------- Map projection')+part('const W=390','/* ---------- Network')).replace(/^(const|let) /gm,'var '));
let err=0;const ok=(n,c,x='')=>{if(!c)err++;console.log(c?'ok  ':'FAIL',n,x)};
const all=o=>Object.values(o).flat(),cats=Object.keys(MC);
ok('8 categories in every deck',[MC,NUM,TF,PAIRS].every(o=>cats.every(c=>o[c])&&Object.keys(o).length===8));
ok('enough for three games in one category',cats.every(c=>MC[c].length>=20&&NUM[c].length>=10&&TF[c].length>=15&&PAIRS[c].length>=6&&PAIRS[c].filter(p=>p[1].split(',').length>=5).length>=2));
ok('answers complete and different',all(MC).every(q=>q.length===5&&new Set(q).size===5));
ok('numbers inside their scale',all(NUM).every(q=>q[1]>q[3]&&q[1]<q[4]));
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
process.exit(err?1:0);

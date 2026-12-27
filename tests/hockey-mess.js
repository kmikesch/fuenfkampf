// Smoothness of hockey on a guest's phone (player 1) with artificial network delay. Run inside vier.html:
//   await import('./hockey-mess.js'); await hockeyMess(80, 40)
window.hockeyMess = async (delay = 80, jitter = 40) => {
  await setup(['hockey']); await sleep(800);
  // Delay every message; the ordered channel keeps its order as on a real network
  for (const i of [0, 1]) g(i, `for(const l of Object.values(peer.connections))for(const c of l){const o=c.send.bind(c);let last=0;c.send=m=>{let at=performance.now()+${delay}+Math.random()*${jitter};if(c.label!=='fast')at=last=Math.max(at,last+.01);setTimeout(()=>c.open&&o(m),at-performance.now())}}`);
  g(0, "$('bStart').click()"); await sleep(700);
  fr.forEach((_, i) => fr[i].contentDocument.querySelector('#panel button').click());
  for (let k = 0; k < 80 && g(1, 'S.ph') !== 'read'; k++) await sleep(50);
  // Finger goes down during the countdown and circles; host's finger keeps hitting the puck
  const t0 = performance.now(), F = t => [195 + 110 * Math.sin(t * 3.1), 330 + 90 * Math.cos(t * 2.3)];
  ptr(1, 'pointerdown', ...F(0)); ptr(0, 'pointerdown', 70, 280);
  const rows = []; let n = 0;
  while (performance.now() - t0 < 14000 && ['read', 'hock'].includes(g(1, 'S.ph'))) {
    await new Promise(r => fr[1].contentWindow.requestAnimationFrame(r));
    const t = (performance.now() - t0) / 1000, f = F(t); ptr(1, 'pointermove', ...f);
    if (n++ % 2 === 0) ptr(0, 'pointermove', 195 + 130 * Math.sin(t * 2), 250 + 110 * Math.cos(t * 3.7));
    if (g(1, 'S.ph') !== 'hock') continue;
    const v = g(1, `(()=>{const i=S.g.m.findIndex(m=>m.id===ME);if(PAINT.v)return[PAINT.v.x,PAINT.v.y,PAINT.v.m[i].x,PAINT.v.m[i].y];
      const f=L.f;if(!f)return null;let x=f[2+2*i],y=f[3+2*i];if(L.my){const a=clamp(L.my[0],26,364),b=clamp(L.my[1],40,520);if(Math.hypot(a-x,b-y)<45){x=(x+a)/2;y=(y+b)/2}}return[f[0],f[1],x,y]})()`);
    if (v) rows.push([t, ...v, f[0], f[1] - 34]);
  }
  const d = (a, b, i) => Math.hypot(a[i] - b[i], a[i + 1] - b[i + 1]), p = (a, q) => a.sort((x, y) => x - y)[a.length * q | 0];
  const jerk = i => { const o = []; for (let k = 2; k < rows.length; k++) o.push(Math.hypot(rows[k][i] - 2 * rows[k - 1][i] + rows[k - 2][i], rows[k][i + 1] - 2 * rows[k - 1][i + 1] + rows[k - 2][i + 1])); return o };
  const lag = rows.map(r => Math.hypot(r[3] - r[5], r[4] - r[6]));
  const f1 = x => x === undefined ? null : +x.toFixed(1);
  return { bilder: rows.length, sekunden: f1(rows.at(-1)?.[0] - rows[0]?.[0]), schlaegerAbstandZumFinger: { median: f1(p([...lag], .5)), p95: f1(p([...lag], .95)) }, ruckSchlaeger_p95: f1(p(jerk(3), .95)), ruckPuck: { median: f1(p(jerk(1), .5)), p95: f1(p(jerk(1), .95)) }, errs };
};

// Two bots fight for the puck over a slow network. Run inside vier.html: await hockeyDuell(80, 40, 18)
// Each bot sees only its own phone, like a person. Measures whether the guest's hits count and how far the two pictures differ.
window.hockeyDuell = async (delay = 80, jitter = 40, sec = 20) => {
  await setup(['hockey']); await sleep(500);
  for (const i of [0, 1]) g(i, `for(const l of Object.values(peer.connections))for(const c of l){const o=c.send.bind(c);let last=0;c.send=m=>{let at=performance.now()+${delay}+Math.random()*${jitter};if(c.label!=='fast')at=last=Math.max(at,last+.01);setTimeout(()=>c.open&&o(m),at-performance.now())}}`);
  // No goals, so that play never stops
  for (const i of [0, 1]) g(i, 'var step0=hockeyStep;hockeyStep=(h,d)=>{step0(h,d);walls(h.p,true);return null}');
  g(0, "HS.cat='natur';HS.usedCats=[];HS.first=0;HS.d='hockey';DISC.hockey().catch(()=>{})");
  const id = g(1, 'ME'), hits = [], gap = [], jump = []; let own = -1e9, prev = null, end = performance.now() + sec * 1000, down = false;
  while (performance.now() < end) {
    await sleep(14); const now = performance.now();
    if (g(1, 'S.ph') !== 'hock' || g(0, 'S.ph') !== 'hock') { prev = null; if (down) { ptr(0, 'pointerup', 1, 1); ptr(1, 'pointerup', 1, 1); down = false } continue }
    const t = now / 1000, see = [0, 1].map(i => g(i, 'PAINT.v&&[PAINT.v.x,PAINT.v.y]')); if (!see[0] || !see[1]) continue;
    // Swing from behind the puck, guest towards the top goal, host towards the bottom one
    see.forEach((q, i) => { const gy = i ? 0 : 560, dx = q[0] - 195, dy = q[1] - gy, d = Math.hypot(dx, dy) || 1, r = Math.sin(t * 7 + i * 2) > 0 ? 75 : 12; if (!down) ptr(i, 'pointerdown', 195, 300); ptr(i, 'pointermove', q[0] + dx / d * r, q[1] + dy / d * r + 34) }); down = true;
    const o = g(1, 'GH?.own') ?? -1e9; if (o > own + 250) hits.push({ t: now, ok: false }); own = Math.max(own, o);
    if (g(0, 'HK.hit') === id) for (const h of hits) if (now - h.t < 450) h.ok = true;
    const a = g(0, '[HK.p.x,HK.p.y]'); gap.push(Math.hypot(a[0] - see[1][0], a[1] - see[1][1]));
    // Jump: the puck on the guest's screen moves further than its top speed allows
    if (prev) { const m = Math.hypot(see[1][0] - prev[0], see[1][1] - prev[1]); jump.push(Math.max(0, m - 660 * (now - prev[2]) / 1000 - 12)) } prev = [...see[1], now];
  }
  const p = (a, q) => +([...a].sort((x, y) => x - y)[a.length * q | 0] ?? NaN).toFixed(1);
  return { treffer: hits.filter(h => h.ok).length + ' von ' + hits.length, abstand: { median: p(gap, .5), p95: p(gap, .95) }, spruengeProSek: +(jump.filter(x => x > 0).length / (jump.length * .016)).toFixed(1), groessterSprung: p(jump, .999), bilder: gap.length, errs };
};

// Two bots fight for the puck over a slow network. Run inside vier.html: await hockeyDuell(80, 40, 18, .1); the last number is the share of lost fast messages
// Each bot sees only its own phone, like a person. Measures whether the guest's hits count and how far the two pictures differ.
window.hockeyDuell = async (delay = 80, jitter = 40, sec = 20, loss = 0, fight = false) => {
  await setup(['hockey']); await sleep(500);
  for (const i of [0, 1]) g(i, `for(const l of Object.values(peer.connections))for(const c of l){const o=c.send.bind(c);let last=0;c.send=m=>{if(c.label==='fast'&&Math.random()<${loss})return;let at=performance.now()+${delay}+Math.random()*${jitter};if(c.label!=='fast')at=last=Math.max(at,last+.01);setTimeout(()=>c.open&&o(m),at-performance.now())}}`);
  // No goals, so that play never stops
  for (const i of [0, 1]) g(i, 'var step0=hockeyStep;hockeyStep=(h,d)=>{step0(h,d);walls(h.p,true);return null}');
  g(0, "HS.cat='natur';HS.usedCats=[];HS.first=0;HS.d='hockey';room.DISC.hockey().catch(()=>{})");
  const id = g(1, 'ME'), hits = [], gap = [], jump = [], jumpH = [], fin = [[70, 314], [320, 314]], near = i => g(i, '(()=>{const v=PAINT.v,m=v.m.find(m=>m.id===ME);return Math.hypot(v.x-m.x,v.y-m.y)<60})()'); let prevH = null, own = -1e9, prev = null, end = performance.now() + sec * 1000, down = false;
  // Frames really drawn on both phones: a covered browser pane would spoil the result
  let drawn = [0, 0], on = true; const t00 = performance.now(); fr.forEach((f, i) => { const w = f.contentWindow, c = () => { drawn[i]++; on && w.requestAnimationFrame(c) }; w.requestAnimationFrame(c) });
  while (performance.now() < end) {
    await sleep(14); const now = performance.now();
    if (g(1, 'S.ph') !== 'hock' || g(0, 'S.ph') !== 'hock') { prev = null; if (down) { ptr(0, 'pointerup', 1, 1); ptr(1, 'pointerup', 1, 1); down = false } continue }
    const t = now / 1000, see = [0, 1].map(i => g(i, 'PAINT.v&&[PAINT.v.x,PAINT.v.y]')); if (!see[0] || !see[1]) continue;
    // Swing from behind the puck, guest towards the top goal, host towards the bottom one; finger at most 1200 px/s
    see.forEach((q, i) => { const gy = i ? 0 : 560, dx = q[0] - 195, dy = q[1] - gy, d = Math.hypot(dx, dy) || 1, r = Math.sin(t * 5 + (fight ? 0 : i * Math.PI)) > 0 ? 95 : 25, X = q[0] + dx / d * r, Y = q[1] + dy / d * r + 34, o = fin[i], e = Math.hypot(X - o[0], Y - o[1]) || 1, k = Math.min(1, 1200 * .016 / e); o[0] += (X - o[0]) * k; o[1] += (Y - o[1]) * k; if (!down) ptr(i, 'pointerdown', ...o); ptr(i, 'pointermove', ...o) }); down = true;
    const o = g(1, 'GH?.own') ?? -1e9; if (o > own + 250) hits.push({ t: now, ok: false }); own = Math.max(own, o);
    if (g(0, 'room.HK.hit') === id) for (const h of hits) if (now - h.t < 450) h.ok = true;
    const a = g(0, '[room.HK.p.x,room.HK.p.y]'); gap.push(Math.hypot(a[0] - see[1][0], a[1] - see[1][1]));
    // Jump: the puck on the guest's screen moves further than its top speed allows
    // Own contact may push the puck faster, so only the time without it counts
    if (prev && !near(1)) { const m = Math.hypot(see[1][0] - prev[0], see[1][1] - prev[1]); jump.push(Math.max(0, m - 850 * (now - prev[2]) / 1000 - 12)) } prev = [...see[1], now];
    if (prevH && !near(0)) { const m = Math.hypot(see[0][0] - prevH[0], see[0][1] - prevH[1]); jumpH.push(Math.max(0, m - 850 * (now - prevH[2]) / 1000 - 12)) } prevH = [...see[0], now];
  }
  const p = (a, q) => +([...a].sort((x, y) => x - y)[a.length * q | 0] ?? NaN).toFixed(1);
  on = false;
  return { bilderProSek: drawn.map(n => Math.round(n / (performance.now() - t00) * 1000)), treffer: hits.filter(h => h.ok).length + ' von ' + hits.length, abstand: { median: p(gap, .5), p95: p(gap, .95) }, spruengeProSek: +(jump.filter(x => x > 0).length / (jump.length * .016)).toFixed(1), groessterSprung: p(jump, .999), gastgeberSpruenge: jumpH.filter(x => x > 0).length, gastgeberGroesster: p(jumpH, .999), bilder: gap.length, errs };
};

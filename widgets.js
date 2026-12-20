/* Board widgets. WID[name](host, lesson) draws an interactive into host. */
const M = s => `<i class="m">${s}</i>`;
const neg = n => String(n).replace('-', '−');
const range = (id, label, min, max, step, v) => `<label>${label} <output></output><input type="range" data-v="${id}" aria-label="${id}" min="${min}" max="${max}" step="${step}" value="${v}"></label>`;
// shared wiring: draw(values) returns [svg markup, text markup]
function panel(host, box, sliders, draw) {
  host.innerHTML = `<div class="wid"><svg viewBox="${box}" role="img" aria-label="Interactive diagram"></svg><div><div class="say" aria-live="polite"></div>${sliders.map(s => range(...s)).join('')}</div></div>`;
  const ins = [...host.querySelectorAll('input')], svg = host.querySelector('svg'), say = host.querySelector('.say');
  const go = () => { const v = {}; ins.forEach(i => { v[i.dataset.v] = +i.value; i.previousElementSibling.textContent = '= ' + neg(i.value); }); [svg.innerHTML, say.innerHTML] = draw(v); };
  ins.forEach(i => i.addEventListener('input', go)); go();
}
const WID = {
  line(host) {
    const X = x => 200 + x * 30, Y = y => 200 - y * 30;
    let g = '';
    for (let i = -6; i <= 6; i++) g += `<path d="M${X(i)} ${Y(-6)}V${Y(6)}M${X(-6)} ${Y(i)}H${X(6)}" stroke="var(--rule)" stroke-width="${i ? 1 : 0}"/>` + (i && i % 2 === 0 ? `<text x="${X(i)}" y="${Y(0) + 17}" text-anchor="middle" style="font-size:12px">${neg(i)}</text><text x="${X(0) - 7}" y="${Y(i) + 4}" text-anchor="end" style="font-size:12px">${neg(i)}</text>` : '');
    g += `<path d="M${X(-6)} ${Y(0)}H${X(6)}M${X(0)} ${Y(-6)}V${Y(6)}" stroke="var(--ink)" stroke-width="2"/><text x="${X(6) + 5}" y="${Y(0) + 5}">x</text><text x="${X(0) - 4}" y="${Y(6) - 6}">y</text>`;
    panel(host, '0 0 400 400', [['m', M('m'), -4, 4, .5, 2], ['c', M('c'), -5, 5, 1, 1]], ({m, c}) => {
      const run = m % 1 ? 2 : 1, rise = m * run, up = Y(c + rise);
      const eq = M('y') + ' = ' + (m === 0 ? neg(c) : (m === 1 ? '' : m === -1 ? '−' : neg(m)) + M('x') + (c ? (c > 0 ? ' + ' : ' − ') + Math.abs(c) : ''));
      return [`<defs><clipPath id="cl"><rect x="20" y="20" width="360" height="360"/></clipPath></defs>${g}<g clip-path="url(#cl)"><path d="M${X(-6)} ${Y(-6 * m + c)}L${X(6)} ${Y(6 * m + c)}" stroke="var(--teach)" stroke-width="5"/>${m ? `<path d="M${X(0)} ${Y(c)}H${X(run)}V${up}" fill="none" stroke="var(--start)" stroke-width="3" stroke-dasharray="6 4"/>` : ''}</g><circle cx="${X(0)}" cy="${Y(c)}" r="7" fill="var(--start)"/>`,
       `<p class="eq">${eq}</p><p>${m ? `For every ${run} across, the line goes ${m > 0 ? 'up' : 'down'} ${Math.abs(rise)}.` : 'The gradient is zero, so the line is flat.'}</p><p>It crosses the ${M('y')}-axis at ${neg(c)}.</p>`];
    });
  },
  numline(host) {
    const X = x => 300 + x * 13.5;
    let t = `<path d="M22 110H578" stroke="var(--ink)" stroke-width="2"/>`;
    for (let i = -20; i <= 20; i++) t += `<path d="M${X(i)} ${i % 5 ? 105 : 99}V${i % 5 ? 115 : 121}" stroke="var(--ink)" stroke-width="${i ? 1.3 : 3}"/>` + (i % 5 ? '' : `<text x="${X(i)}" y="140" text-anchor="middle">${neg(i)}</text>`);
    let op = 1;
    const draw = ({a, b}) => { const r = a + op * b, d = r > a ? 1 : -1, w = n => n < 0 ? `(${neg(n)})` : n;
      return [t + `<circle cx="${X(a)}" cy="110" r="7" fill="var(--teach)"/>` + (r !== a ? `<path d="M${X(a)} 96Q${(X(a) + X(r)) / 2} ${96 - Math.min(80, 20 + Math.abs(r - a) * 5)} ${X(r)} 92" fill="none" stroke="var(--start)" stroke-width="4"/><path d="M${X(r)} 98l-8 -14h16z" fill="var(--start)"/>` : '') + `<circle cx="${X(r)}" cy="110" r="7" fill="var(--start)"/>`,
        `<p class="eq">${neg(a)} ${op > 0 ? '+' : '−'} ${w(b)} = ${neg(r)}</p><p>Start at ${neg(a)}. ${r === a ? 'Stay there.' : `Move ${Math.abs(b)} to the ${d > 0 ? 'right' : 'left'}.`}</p>`]; };
    panel(host, '0 0 600 160', [['First number', 'First number', -10, 10, 1, -3], ['Second number', 'Second number', -10, 10, 1, 5]], v => draw({a: v['First number'], b: v['Second number']}));
    const b = document.createElement('button'); b.textContent = 'Switch to subtracting';
    b.onclick = () => { op = -op; b.textContent = op > 0 ? 'Switch to subtracting' : 'Switch to adding'; host.querySelector('input').dispatchEvent(new Event('input')); };
    host.querySelector('.wid').lastElementChild.append(b);
  },
  pyth(host) {
    panel(host, '0 0 420 420', [['a', M('a'), 1, 12, 1, 3], ['b', M('b'), 1, 12, 1, 4]], ({a, b}) => {
      const s = 400 / Math.max(2 * b + a, 2 * a + b), ox = 10 + (400 - (2 * b + a) * s) / 2 + b * s, oy = 410 - (400 - (2 * a + b) * s) / 2 - a * s;
      const P = (x, y) => `${ox + x * s},${oy - y * s}`, poly = (pts, f) => `<polygon points="${pts.map(p => P(...p)).join(' ')}" fill="${f}" stroke="var(--bg)" stroke-width="2"/>`, c2 = a * a + b * b, r = Math.sqrt(c2);
      const T = (x, y, n) => `<text x="${ox + x * s}" y="${oy - y * s + 6}" text-anchor="middle" style="fill:#fff;font-size:${Math.max(12, Math.min(24, Math.min(a, b) * s / 2.4))}px">${n}</text>`;
      return [poly([[0, 0], [a, 0], [a, -a], [0, -a]], 'var(--teach)') + poly([[0, 0], [0, b], [-b, b], [-b, 0]], 'var(--talk)') + poly([[a, 0], [a + b, a], [b, a + b], [0, b]], 'var(--start)') + `<polygon points="${P(0, 0)} ${P(a, 0)} ${P(0, b)}" fill="var(--panel)" stroke="var(--ink)" stroke-width="3"/><path d="M${ox + 12} ${oy}V${oy - 12}H${ox}" fill="none" stroke="var(--ink)" stroke-width="2"/>` + T(a / 2, -a / 2, a * a) + T(-b / 2, b / 2, b * b) + T((a + b) / 2, (a + b) / 2, c2),
        `<p class="eq">${a}² + ${b}² = ${c2}</p><p>${a * a} + ${b * b} = ${c2}, so the hypotenuse is √${c2} ${Number.isInteger(r) ? '= ' + r : '≈ ' + r.toFixed(1)}.</p>`];
    });
  },
  balance(host) {
    let step = 0, ex = 0; const E = [[2, 3, 4], [3, 2, 4], [2, 5, 3], [4, 1, 2]];
    host.innerHTML = `<div class="wid"><svg viewBox="0 0 480 270" role="img" aria-label="Balance scale with bags and blocks"></svg><div><div class="say" aria-live="polite"></div><div class="acts"><button class="go"></button><button>New puzzle</button></div></div></div>`;
    const [nx, nw] = host.querySelectorAll('button');
    const draw = () => { const [a, b, x] = E[ex], bags = step > 1 ? 1 : a, l = step ? 0 : b, r = step > 1 ? x : step ? a * x : a * x + b;
      const bag = (i, n) => `<path d="M${30 + i * 42} 170q-6 -34 8 -40l-3 -9h20l-3 9q14 6 8 40z" fill="var(--teach)"/><text x="${45 + i * 42}" y="160" text-anchor="middle" style="fill:#fff;font-style:italic">x</text>`;
      const blk = (i, x0) => `<rect x="${x0 + (i % 5) * 24}" y="${148 - Math.floor(i / 5) * 24}" width="21" height="21" rx="3" fill="var(--start)"/>`;
      let s = ''; for (let i = 0; i < bags; i++) s += bag(i); for (let i = 0; i < l; i++) s += `<rect x="${32 + i * 24}" y="${94}" width="21" height="21" rx="3" fill="var(--start)"/>`; for (let i = 0; i < r; i++) s += blk(i, 300);
      host.querySelector('svg').innerHTML = s + `<path d="M15 172H215M280 172H465M115 172V190H372V172M240 190V250M190 252H290" fill="none" stroke="var(--ink)" stroke-width="5" stroke-linecap="round"/>`;
      const L = [`${a}${M('x')} + ${b} = ${a * x + b}`, `${a}${M('x')} = ${a * x}`, `${M('x')} = ${x}`];
      host.querySelector('.say').innerHTML = L.slice(0, step + 1).map(e => `<p class="eq">${e}</p>`).join('') + `<p>${['Each bag holds the same number of blocks.', `Took ${b} from both sides.`, `Shared both sides into ${a} equal groups. Check: ${a} × ${x} + ${b} = ${a * x + b}.`][step]}</p>`;
      nx.textContent = [`Subtract ${b}`, `Divide by ${a}`, 'Start again'][step]; };
    nx.onclick = () => { step = (step + 1) % 3; draw(); }; nw.onclick = () => { ex = (ex + 1) % E.length; step = 0; draw(); }; draw();
  },
  trig(host) {
    panel(host, '0 0 440 360', [['Angle', `Angle ${M('θ')} (degrees)`, 15, 70, 5, 35], ['Hypotenuse', 'Hypotenuse', 4, 10, 1, 10]], v => {
      const t = v.Angle * Math.PI / 180, h = v.Hypotenuse, o = h * Math.sin(t), a = h * Math.cos(t), s = 32, x = 40, y = 325, X = x + a * s, Y = y - o * s, f = n => n.toFixed(2), r = 34;
      return [`<polygon points="${x},${y} ${X},${y} ${X},${Y}" fill="var(--panel)"/><path d="M${x} ${y}L${X} ${Y}" stroke="var(--start)" stroke-width="6"/><path d="M${X} ${y}V${Y}" stroke="var(--teach)" stroke-width="6"/><path d="M${x} ${y}H${X}" stroke="var(--talk)" stroke-width="6"/><path d="M${X - 16} ${y}v-16h16" fill="none" stroke="var(--ink)" stroke-width="2"/><path d="M${x + r} ${y}A${r} ${r} 0 0 0 ${x + r * Math.cos(t)} ${y - r * Math.sin(t)}" fill="none" stroke="var(--ink)" stroke-width="2"/>
        <text x="${x + 46 * Math.cos(t / 2)}" y="${y - 46 * Math.sin(t / 2) + 5}" style="font-style:italic">θ</text><text x="${X + 10}" y="${(y + Y) / 2 + 5}">O ${f(o)}</text><text x="${(x + X) / 2}" y="${y + 24}" text-anchor="middle">A ${f(a)}</text><text x="${(x + X) / 2 - 12}" y="${(y + Y) / 2 - 10}" text-anchor="end">H ${h}</text>`,
        `<p>sin ${v.Angle}° = O ÷ H = <b>${f(Math.sin(t))}</b></p><p>cos ${v.Angle}° = A ÷ H = <b>${f(Math.cos(t))}</b></p><p>tan ${v.Angle}° = O ÷ A = <b>${f(Math.tan(t))}</b></p>`];
    });
  },
  area(host) {
    panel(host, '0 0 420 400', [['p', M('p'), 1, 8, 1, 2], ['q', M('q'), 1, 8, 1, 3]], ({p, q}) => {
      const x = 190, s = 20, l = 40, t = 40, R = (X, Y, w, h, f, tx) => `<rect x="${X}" y="${Y}" width="${w}" height="${h}" fill="${f}" stroke="var(--bg)" stroke-width="3"/><text x="${X + w / 2}" y="${Y + h / 2 + 6}" text-anchor="middle" style="fill:#fff;font-size:${Math.min(w, h) < 34 ? 12 : 18}px">${tx}</text>`;
      return [R(l, t, x, x, 'var(--teach)', 'x²') + R(l + x, t, p * s, x, 'var(--talk)', p + 'x') + R(l, t + x, x, q * s, 'var(--talk)', q + 'x') + R(l + x, t + x, p * s, q * s, 'var(--start)', p * q) + `<text x="${l + x / 2}" y="30" text-anchor="middle">x</text><text x="${l + x + p * s / 2}" y="30" text-anchor="middle">${p}</text><text x="22" y="${t + x / 2}" text-anchor="middle">x</text><text x="22" y="${t + x + q * s / 2 + 5}" text-anchor="middle">${q}</text>`,
        `<p class="eq">(${M('x')} + ${p})(${M('x')} + ${q})</p><p class="eq">= ${M('x')}² + ${p + q}${M('x')} + ${p * q}</p><p>${p} + ${q} = ${p + q} and ${p} × ${q} = ${p * q}</p>`];
    });
  },
  frac(host) {
    panel(host, '0 0 440 230', [['n', 'Numerator', 0, 12, 1, 3], ['d', 'Denominator', 1, 12, 1, 4], ['k', 'Multiply top and bottom by', 1, 4, 1, 1]], ({n, d, k}) => {
      const bar = (N, D, y, f) => { let s = ''; const wh = Math.max(1, Math.ceil(N / D)), W = 420 / Math.max(1, wh); for (let i = 0; i < wh * D; i++) s += `<rect x="${10 + i * W / D}" y="${y}" width="${W / D}" height="70" fill="${i < N ? f : 'var(--panel)'}" stroke="var(--ink)" stroke-width="1.5"/>`; for (let i = 0; i <= wh; i++) s += `<path d="M${10 + i * W} ${y - 6}v82" stroke="var(--ink)" stroke-width="3"/>`; return s; };
      const F = (a, b) => `<span class="fr"><span>${a}</span><span>${b}</span></span>`, mx = n > d && n % d;
      return [bar(n, d, 20, 'var(--teach)') + (k > 1 ? bar(n * k, d * k, 130, 'var(--start)') : ''), `<p class="eq">${F(n, d)}${k > 1 ? ' = ' + F(n * k, d * k) : ''}</p><p>${mx ? `${n} ÷ ${d} = ${Math.floor(n / d)} remainder ${mx}, so it is ${Math.floor(n / d)}${F(mx, d)}.` : `${n} out of every ${d} equal parts${n >= d ? `, which is ${n / d} whole${n === d ? '' : 's'}` : ''}.`}</p>`];
    });
  },
  circle(host) {
    panel(host, '0 0 400 340', [['r', 'Radius', 1, 10, 1, 5], ['t', 'Sector angle (degrees)', 30, 360, 15, 360]], ({r, t}) => {
      const R = 40 + r * 11, a = t * Math.PI / 180, x = 200 + R * Math.cos(a), y = 170 - R * Math.sin(a), q = t / 360, f = n => n.toFixed(1);
      return [`<circle cx="200" cy="170" r="${R}" fill="var(--panel)" stroke="var(--ink)" stroke-width="2"/>` + (t < 360 ? `<path d="M200 170H${200 + R}A${R} ${R} 0 ${t > 180 ? 1 : 0} 0 ${x} ${y}Z" fill="var(--teach)" fill-opacity=".35" stroke="var(--teach)" stroke-width="5"/>` : `<circle cx="200" cy="170" r="${R}" fill="var(--teach)" fill-opacity=".3" stroke="var(--teach)" stroke-width="5"/>`) + `<path d="M200 170H${200 + R}" stroke="var(--start)" stroke-width="4"/><circle cx="200" cy="170" r="4" fill="var(--ink)"/><text x="${200 + R / 2}" y="190" text-anchor="middle">r = ${r}</text>`,
        t === 360 ? `<p>Diameter = ${2 * r}</p><p>Circumference = 2π × ${r} ≈ <b>${f(2 * Math.PI * r)}</b></p><p>Area = π × ${r}² ≈ <b>${f(Math.PI * r * r)}</b></p>` : `<p>Fraction of the circle = ${t}/360</p><p>Arc length ≈ <b>${f(2 * Math.PI * r * q)}</b></p><p>Sector perimeter ≈ <b>${f(2 * Math.PI * r * q + 2 * r)}</b></p><p>Sector area ≈ <b>${f(Math.PI * r * r * q)}</b></p>`];
    });
  },
  parallel(host) {
    let m = 0; const N = ['Corresponding', 'Alternate', 'Co-interior'];
    panel(host, '0 0 440 320', [['a', 'Angle', 35, 145, 5, 60]], ({a}) => {
      const t = a * Math.PI / 180, y1 = 95, y2 = 225, cx = 220, dx = 65 / Math.tan(t), A = [cx + dx, y1], B = [cx - dx, y2], e = 85 / Math.tan(t);
      const arc = (P, s, en, c) => { const r = 34, p = g => `${P[0] + r * Math.cos(g)} ${P[1] - r * Math.sin(g)}`; return `<path d="M${P[0]} ${P[1]}L${p(s)}A${r} ${r} 0 0 0 ${p(en)}Z" fill="${c}" fill-opacity=".75"/>`; };
      const L = (P, g, n) => `<text x="${P[0] + 56 * Math.cos(g)}" y="${P[1] - 56 * Math.sin(g) + 5}" text-anchor="middle">${n}°</text>`;
      const pi = Math.PI, o = [[A, 0, t, a], [A, pi, pi + t, a], [A, pi + t, 2 * pi, 180 - a]][m];
      return [arc(B, 0, t, 'var(--teach)') + arc(o[0], o[1], o[2], 'var(--start)') + `<path d="M20 ${y1}H420M20 ${y2}H420" stroke="var(--ink)" stroke-width="3"/><path d="M60 ${y1 - 7}l10 7l-10 7M60 ${y2 - 7}l10 7l-10 7" fill="none" stroke="var(--ink)" stroke-width="2"/><path d="M${A[0] + e * .9} ${y1 - 76}L${B[0] - e * .9} ${y2 + 76}" stroke="var(--ink)" stroke-width="3"/>` + L(B, t / 2, a) + L(o[0], (o[1] + o[2]) / 2, o[3]),
        `<p class="eq">${N[m]} angles</p><p>${m < 2 ? 'They are equal.' : `They add to 180°: ${a} + ${180 - a} = 180.`}</p>`];
    });
    const b = document.createElement('button'); b.textContent = 'Show the next type'; b.onclick = () => { m = (m + 1) % 3; host.querySelector('input').dispatchEvent(new Event('input')); }; host.querySelector('.wid').lastElementChild.append(b);
  },
  boxplot(host) {
    const X = v => 20 + v * 4.2; let ax = `<path d="M${X(0)} 170H${X(100)}" stroke="var(--ink)" stroke-width="2"/>`; for (let i = 0; i <= 100; i += 10) ax += `<path d="M${X(i)} 165v10" stroke="var(--ink)" stroke-width="2"/>` + (i % 20 ? '' : `<text x="${X(i)}" y="195" text-anchor="middle">${i}</text>`);
    panel(host, '0 0 460 210', [['q1', 'Lower quartile', 15, 45, 5, 35], ['md', 'Median', 45, 60, 5, 50], ['q3', 'Upper quartile', 60, 85, 5, 70]], ({q1, md, q3}) => [ax + `<path d="M${X(5)} 60v40M${X(5)} 80H${X(q1)}M${X(q3)} 80H${X(95)}M${X(95)} 60v40" stroke="var(--ink)" stroke-width="3"/><rect x="${X(q1)}" y="45" width="${X(md) - X(q1)}" height="70" fill="var(--teach)"/><rect x="${X(md)}" y="45" width="${X(q3) - X(md)}" height="70" fill="var(--start)"/><path d="M${X(md)} 45v70" stroke="var(--bg)" stroke-width="5"/>`, `<p>Minimum 5, maximum 95, range 90</p><p>IQR = ${q3} − ${q1} = <b>${q3 - q1}</b></p><p>Each section holds 25% of the data.</p>`]);
  },
  network(host) {
    const V = {A: [60, 70], B: [60, 230], C: [220, 150], D: [380, 70], E: [380, 230]}, E = ['AB', 'AC', 'BC', 'CD', 'CE', 'DE', 'AD', 'BE'], on = new Set(['AB', 'AC', 'BC', 'CD', 'CE', 'DE']);
    host.innerHTML = `<div class="wid"><svg viewBox="0 0 440 300" role="img" aria-label="Network"></svg><div><div class="say" aria-live="polite"></div><div class="acts">${E.map(e => `<button data-e="${e}">${e}</button>`).join('')}</div><p class="small">Tap an edge to add or remove it.</p></div></div>`;
    const draw = () => { const dg = {}; Object.keys(V).forEach(v => dg[v] = [...on].filter(e => e.includes(v)).length); const odd = Object.values(dg).filter(n => n % 2).length, seen = new Set(), st = [...on][0] ? [[...on][0][0]] : []; while (st.length) { const v = st.pop(); if (seen.has(v)) continue; seen.add(v); on.forEach(e => { if (e.includes(v)) st.push(e.replace(v, '')); }); } const con = seen.size === 5;
      host.querySelector('svg').innerHTML = [...on].map(e => `<path d="M${V[e[0]]}L${V[e[1]]}" stroke="var(--teach)" stroke-width="5"/>`).join('') + Object.entries(V).map(([v, [x, y]]) => `<circle cx="${x}" cy="${y}" r="20" fill="${dg[v] % 2 ? 'var(--start)' : 'var(--talk)'}"/><text x="${x}" y="${y + 6}" text-anchor="middle" style="fill:#fff">${v}</text>`).join('');
      host.querySelector('.say').innerHTML = `<p>Degrees: ${Object.entries(dg).map(([v, n]) => `${v} ${n}`).join(', ')}</p><p>${on.size} edges, degree sum ${on.size * 2}</p><p><b>${!con ? 'Not connected' : odd === 0 ? 'Eulerian circuit: no odd vertices' : odd === 2 ? 'Eulerian trail: two odd vertices' : `No Eulerian trail: ${odd} odd vertices`}</b></p>`; host.querySelectorAll('[data-e]').forEach(b => b.setAttribute('aria-pressed', on.has(b.dataset.e))); };
    host.querySelector('.acts').onclick = e => { const x = e.target.dataset.e; if (!x) return; on.has(x) ? on.delete(x) : on.add(x); draw(); }; draw();
  },
  match(host, L) {
    const v = lines(L.v, 99).map(qa), order = shuffle(v.length, L.id); let pick = null;
    host.innerHTML = `<p class="small">Tap a word, then its definition.</p><div class="match"><div>${v.map((x, i) => `<button data-w="${i}" aria-pressed="false">${fmt(x[0])}</button>`).join('')}</div><div>${order.map(i => `<button data-d="${i}">${fmt(v[i][1])}</button>`).join('')}</div></div>`;
    host.querySelector('.match').onclick = e => { const b = e.target.closest('button'); if (!b || 'ok' in b.dataset) return;
      if (b.dataset.w) { host.querySelectorAll('[data-w]').forEach(x => x.setAttribute('aria-pressed', x === b)); pick = b; return; }
      if (!pick) return;
      if (pick.dataset.w === b.dataset.d) { [pick, b].forEach(x => x.dataset.ok = ''); pick.setAttribute('aria-pressed', false); pick = null; } else toast('Not that one. Try another definition.'); };
  }
};
// curve plotter: one function per family, with sliders
const sgn = (n, s = '') => n ? ` ${n > 0 ? '+' : '−'} ${Math.abs(n)}${s}` : '', co = a => a === 1 ? '' : a === -1 ? '−' : neg(a), br = h => h ? `(${M('x')} ${h > 0 ? '−' : '+'} ${Math.abs(h)})` : M('x'), FR = (a, b) => `<span class="fr"><span>${a}</span><span>${b}</span></span>`;
const CURVE = {
  parab: [[['a', M('a'), -3, 3, .5, 1], ['h', M('h'), -4, 4, 1, 0], ['k', M('k'), -5, 5, 1, 0]], v => x => v.a * (x - v.h) ** 2 + v.k, v => [`${M('y')} = ${v.a ? co(v.a) + br(v.h) + '²' : ''}${v.a ? sgn(v.k) : neg(v.k)}`, v.a ? `Vertex (${neg(v.h)}, ${neg(v.k)}). It opens ${v.a > 0 ? 'up' : 'down'}.` : 'When a = 0 it is a flat line.']],
  cubic: [[['a', M('a'), -2, 2, .5, 1], ['h', M('h'), -4, 4, 1, 0], ['k', M('k'), -5, 5, 1, 0]], v => x => v.a * (x - v.h) ** 3 + v.k, v => [`${M('y')} = ${v.a ? co(v.a) + br(v.h) + '³' + sgn(v.k) : neg(v.k)}`, v.a ? `Point of inflection (${neg(v.h)}, ${neg(v.k)})` : 'When a = 0 it is a flat line.']],
  expo: [[['b', 'Base', 2, 5, 1, 2], ['s', 'Sign of the index', -1, 1, 2, 1], ['k', M('k'), -4, 4, 1, 0]], v => x => v.b ** (v.s * x) + v.k, v => [`${M('y')} = ${v.b}<sup>${v.s < 0 ? '−' : ''}${M('x')}</sup>${sgn(v.k)}`, `Asymptote y = ${neg(v.k)}, y-intercept ${neg(1 + v.k)}`], v => `<path d="M20 ${200 - v.k * 30}H380" stroke="var(--start)" stroke-width="2.5" stroke-dasharray="7 5"/>`],
  hyper: [[['k', M('k'), -8, 8, 1, 4]], v => x => x ? v.k / x : NaN, v => [v.k ? `${M('y')} = ${v.k < 0 ? '−' : ''}${FR(Math.abs(v.k), M('x'))}` : `${M('y')} = 0`, v.k ? `Quadrants ${v.k > 0 ? '1 and 3' : '2 and 4'}. The axes are asymptotes.` : 'Choose a value that is not 0.']]
};
const gridSVG = () => { let g = ''; for (let i = -6; i <= 6; i++) g += `<path d="M${200 + i * 30} 20V380M20 ${200 - i * 30}H380" stroke="var(--rule)"/>` + (i && i % 2 === 0 ? `<text x="${200 + i * 30}" y="217" text-anchor="middle" style="font-size:12px">${neg(i)}</text><text x="193" y="${204 - i * 30}" text-anchor="end" style="font-size:12px">${neg(i)}</text>` : ''); return g + '<path d="M20 200H380M200 20V380" stroke="var(--ink)" stroke-width="2"/><defs><clipPath id="cv"><rect x="20" y="20" width="360" height="360"/></clipPath></defs>'; };
Object.entries(CURVE).forEach(([n, [sl, f, say, extra]]) => WID[n] = host => panel(host, '0 0 400 400', sl, v => { const F = f(v); let d = '', up = true; for (let i = 0; i <= 360; i++) { const x = -6 + i / 30, y = F(x); if (!isFinite(y) || Math.abs(y) > 40) { up = true; continue; } d += `${up ? 'M' : 'L'}${20 + i} ${(200 - y * 30).toFixed(1)}`; up = false; } const [eq, t] = say(v); return [gridSVG() + (extra ? extra(v) : '') + `<path d="${d}" clip-path="url(#cv)" fill="none" stroke="var(--teach)" stroke-width="5"/>`, `<p class="eq">${eq}</p><p>${t}</p>`]; }));
WID.circeq = host => panel(host, '0 0 400 400', [['r', M('r'), 1, 5, 1, 3], ['h', M('h'), -3, 3, 1, 0], ['k', M('k'), -3, 3, 1, 0]], ({r, h, k}) => [gridSVG() + `<circle cx="${200 + h * 30}" cy="${200 - k * 30}" r="${r * 30}" clip-path="url(#cv)" fill="var(--teach)" fill-opacity=".12" stroke="var(--teach)" stroke-width="5"/><circle cx="${200 + h * 30}" cy="${200 - k * 30}" r="6" fill="var(--start)"/>`, `<p class="eq">${h ? br(h) : M('x')}² + ${k ? br(k).replace('>x<', '>y<') : M('y')}² = ${r * r}</p><p>Centre (${neg(h)}, ${neg(k)}), radius ${r}</p>`]);
WID.wave = host => panel(host, '0 0 440 300', [['t', `Angle ${M('θ')} (degrees)`, 0, 360, 15, 30]], ({t}) => { const X = d => 30 + d, P = f => { let d = ''; for (let i = 0; i <= 360; i += 5) d += `${i ? 'L' : 'M'}${X(i)} ${150 - 105 * f(i * Math.PI / 180)}`; return d; }, a = t * Math.PI / 180; let g = ''; for (let i = 0; i <= 360; i += 90) g += `<path d="M${X(i)} 40V260" stroke="var(--rule)"/><text x="${X(i)}" y="285" text-anchor="middle">${i}°</text>`; return [g + `<path d="M30 45H390M30 255H390" stroke="var(--rule)"/><path d="M30 150H395" stroke="var(--ink)" stroke-width="2"/><text x="22" y="50" text-anchor="end">1</text><text x="24" y="260" text-anchor="end">−1</text><path d="${P(Math.sin)}" fill="none" stroke="var(--teach)" stroke-width="4"/><path d="${P(Math.cos)}" fill="none" stroke="var(--start)" stroke-width="4"/><path d="M${X(t)} 40V260" stroke="var(--ink)" stroke-dasharray="5 4"/><circle cx="${X(t)}" cy="${150 - 105 * Math.sin(a)}" r="7" fill="var(--teach)"/><circle cx="${X(t)}" cy="${150 - 105 * Math.cos(a)}" r="7" fill="var(--start)"/>`, `<p>sin ${t}° = <b>${neg(+Math.sin(a).toFixed(2))}</b> (blue)</p><p>cos ${t}° = <b>${neg(+Math.cos(a).toFixed(2))}</b> (red)</p>`]; });
// same shuffled order every time, so the board and the worksheet agree
function shuffle(n, seed) { let s = [...seed].reduce((a, c) => a * 31 + c.charCodeAt(0) | 0, 7); const a = [...Array(n).keys()]; for (let i = n - 1; i > 0; i--) { s = Math.imul(s, 1103515245) + 12345 | 0; const j = (s >>> 8) % (i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; }

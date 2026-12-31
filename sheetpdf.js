/* The scaffolded worksheet as a PDF, in the classic design. Same content and order as the Word worksheet in sheet.js.
   Each section is laid out on A4 pages here, painted with html2canvas, and written by writePDF in pdf.js with a hidden text layer so the words can be searched and read aloud. */
/* maths is typeset with LaTeX through KaTeX */
let kxLib; const loadKX = () => kxLib ||= new Promise((ok, no) => { if (window.katex) return ok(); const b = 'https://cdn.jsdelivr.net/npm/katex@0.16.11/dist/', l = document.createElement('link'); l.rel = 'stylesheet'; l.href = b + 'katex.min.css'; document.head.append(l); const s = document.createElement('script'); s.src = b + 'katex.min.js'; s.onload = () => Promise.all(['KaTeX_Main', 'KaTeX_Math', 'KaTeX_Size1'].map(f => document.fonts.load(`16px ${f}`))).then(ok, ok); s.onerror = () => { kxLib = null; no(new Error('load')); }; document.head.append(s); });
let h2cLib; const loadH2C = () => h2cLib ||= new Promise((ok, no) => { if (window.html2canvas) return ok(); const s = document.createElement('script'); s.src = 'https://cdn.jsdelivr.net/npm/html2canvas@1.4.1/dist/html2canvas.min.js'; s.onload = ok; s.onerror = () => { h2cLib = null; no(new Error('load')); }; document.head.append(s); });

const sheetPDF = (() => {
const PW = 794, PH = 1123, SCALE = 2.4; // A4 at 96 px per inch, painted at about 230 dpi
const hw = t => String(t).split(/\s+/).filter(Boolean).map(w => `<span class="w">${esc(w)}</span>`).join('');
const P = (s, c, ans) => `<p${c ? ` class="${c}"` : ''}>${window.sheetTeX ? sheetTeX(s, ans) : fmt(s)}</p>`;
const ruled = n => `<div class="rl">${'<i></i>'.repeat(n)}</div>`;
const chunk = (a, n, wideLast) => Array.from({length: Math.ceil(a.length / n)}, (_, i) => { const r = a.slice(i * n, i * n + n); if (wideLast && r.length === 1) return r; while (r.length < n) r.push(''); return r; });
const b64 = u => { let s = ''; for (let i = 0; i < u.length; i += 0x8000) s += String.fromCharCode.apply(null, u.subarray(i, i + 0x8000)); return btoa(s); };
// diagrams print a quarter larger than in Word, so their labels are about 11 point
const fig = (f, w, o) => { const W = o.big ? 300 : Math.round(w * 1.25); return `<img class="fg" alt="" width="${W}" height="${Math.round(W * 104 / 168)}" src="data:image/png;base64,${b64(sheetFig(f, '#fff', true))}">`; };

// "Complete the table" questions become a table of values with boxes to fill in
const TROW = /^x = (-?[\d.]+): y = (.*)$/;
function valueTable(lines, m, ct, tx) {
  const rows = lines.map(x => x.match(TROW)); if (rows.filter(Boolean).length < 3) return null;
  const xs = [], ys = []; rows.forEach(r => { if (!r) return; xs.push(r[1]); const k = r[2].lastIndexOf(' = '); ys.push(k >= 0 ? r[2].slice(k + 3) : r[2]); });
  const plain = y => y.replace(/[\uE001\uE002]/g, ''), cell = y => m === 'ans' ? y : m === 'full' ? plain(y) : m === 'partly' && ct.n++ % 2 === 0 ? plain(y) : '';
  return {xs, ys, rest: lines.filter((_, i) => !rows[i]), html: `<table class="vt"><tr><th><i class="m">x</i></th>${xs.map(x => `<td>${tx(x)}</td>`).join('')}</tr><tr><th><i class="m">y</i></th>${ys.map(y => `<td>${tx(cell(y))}</td>`).join('')}</tr></table>`};
}
const num = y => { const f = String(y).replace(/[\uE001\uE002\s]/g, '').replace('−', '-').match(/^(-?)\{?(-?[\d.]+)(?:\/([\d.]+)\})?$/); return f ? (f[1] ? -1 : 1) * f[2] / (f[3] || 1) : NaN; };
// blank axes for plotting a table; the teacher copy shows the points and the line in red
function axesPic(xs, ys, ans, curve) {
  const X = xs.map(Number), Y = ys.map(num), ok = Y.every(isFinite), lo = Math.min(0, ...Y.filter(isFinite)), hi = Math.max(1, ...Y.filter(isFinite));
  const st = [1, 2, 5, 10, 20, 25, 50, 100].find(k => (hi - lo) / k <= 10) || 100, y0 = Math.floor(lo / st) * st, y1 = Math.ceil(hi / st) * st + st, x0 = Math.min(...X) - 1, x1 = Math.max(...X) + 1;
  const W = 520, H = 360, z = 2, c = document.createElement('canvas'), g = c.getContext('2d'); c.width = W * z; c.height = H * z; g.scale(z, z); g.fillStyle = '#fff'; g.fillRect(0, 0, W, H);
  const L = 44, R = 16, T = 14, B = 32, px = x => L + (x - x0) / (x1 - x0) * (W - L - R), py = y => T + (y1 - y) / (y1 - y0) * (H - T - B);
  g.strokeStyle = '#cfd5de'; g.lineWidth = 1; for (let x = x0; x <= x1; x++) { g.beginPath(); g.moveTo(px(x), T); g.lineTo(px(x), H - B); g.stroke(); } for (let y = y0; y <= y1; y += st) { g.beginPath(); g.moveTo(L, py(y)); g.lineTo(W - R, py(y)); g.stroke(); }
  g.strokeStyle = '#111'; g.lineWidth = 1.6; const ax = px(0), ay = py(0); g.beginPath(); g.moveTo(L, ay); g.lineTo(W - R, ay); g.moveTo(ax, H - B); g.lineTo(ax, T); g.stroke();
  g.fillStyle = '#111'; g.font = '13px Arial'; g.textAlign = 'center'; g.textBaseline = 'top'; for (let x = x0; x <= x1; x++) if (x) g.fillText(String(x).replace('-', '−'), px(x), ay + 5);
  g.textAlign = 'right'; g.textBaseline = 'middle'; for (let y = y0; y <= y1; y += st) if (y) g.fillText(String(y).replace('-', '−'), ax - 6, py(y));
  g.font = 'italic 15px Georgia'; g.textAlign = 'left'; g.fillText('x', W - R - 10, ay - 12); g.fillText('y', ax + 8, T + 6);
  if (ans && ok) { g.strokeStyle = g.fillStyle = '#c8321f'; g.lineWidth = 2; g.beginPath(); if (curve) { const a = Y[X.indexOf(1)]; for (let x = x0 + .3; x <= x1 - .3; x += .05) { const y = Math.pow(a, x); if (y > y1) break; x === x0 + .3 ? g.moveTo(px(x), py(y)) : g.lineTo(px(x), py(y)); } } else X.forEach((x, i) => i ? g.lineTo(px(x), py(Y[i])) : g.moveTo(px(x), py(Y[i]))); g.stroke(); X.forEach((x, i) => { g.beginPath(); g.arc(px(x), py(Y[i]), 3.5, 0, 7); g.fill(); }); }
  return `<img class="ax" alt="Axes for plotting" width="${W}" height="${H}" src="${c.toDataURL('image/png')}">`;
}
const ticks = items => `<ul class="tk">${items.map(t => `<li><span class="tb"></span><span>${t}</span></li>`).join('')}</ul>`;

// the sections. Worked example, guided example, check your understanding and on your own are always there; the activities around them change from lesson to lesson
function sections(L, ans, o, K) {
  const X = sheetParts, e = ENTRY[L.id], T = pf.T, part = id => L.p.find(p => p.id === id) || {}, S = [], sec = (t, cols, rows, note) => rows.length && S.push({t, cols, rows, note});
  const tx = s => sheetTeX(s, ans), P = (s, c) => `<p${c ? ` class="${c}"` : ''}>${tx(s)}</p>`, red = a => ans && a ? `<p class="an">${tx(a)}</p>` : '';
  const roll = hsh(L.id + ' worksheet'), box = a => `<span class="lt">${ans ? `<b>${a}</b>` : ''}</span>`, AB = i => String.fromCharCode(65 + i);
  // key ideas, with the key words picked out
  const key = lines(part('b').o, 99);
  if (e && X.EXTRA[e.c] && key.length) { const i = key.findIndex(x => x.startsWith('= ')); key.splice(i < 0 ? key.length : i, 0, ...X.EXTRA[e.c].split('. ')); }
  const cz = key.length ? X.cloze(key, L.id) : {n: 0, out: [], bank: []}, form = key.filter(x => x.startsWith('= ')).map(x => x.slice(2));
  const formHTML = form.length ? `<div class="form"><p class="lab">${form.length > 1 ? 'Formulas to use' : 'Formula to use'}</p>${form.map(x => P(x)).join('')}</div>` : '';
  // the words that were left out, each with the first sentence that uses it
  const kw = []; cz.out.forEach(s => [...s.matchAll(/(\w)\uE001([^\uE002]*)\uE002/g)].forEach(m => { const w = m[1] + m[2]; if (kw.length < 6 && !kw.some(k => k.w === w)) kw.push({w, s: s.replace(m[0], '\uE003'.repeat(w.length + 3)).replace(/[\uE001\uE002]/g, '')}); }));
  // 1 a key word activity: fill in the blank, or match the key words to their sentences
  if (cz.n > 1 && kw.length >= 3 && roll % 2) {
    const ord = mixUp(kw.map((_, i) => i), L.id + 'kw');
    sec('Match the key words', [.3, .7], [{c: [ord.map((k, n) => `<p class="mw">${box(AB(k))}<b>${esc(kw[k].w)}</b></p>`).join(''), kw.map((k, i) => P(`**${AB(i)}** ${k.s}`, 'cz')).join('') + formHTML]}], 'Write the letter of the sentence that each word completes.');
  } else if (cz.n > 1 || form.length) {
    let h = cz.out.map(s => P(ans ? s : s.replace(/\uE001([^\uE002]*)\uE002/g, (_, a) => '\uE003'.repeat(a.length + 3)), 'cz')).join('') + formHTML;
    if (cz.n > 1) h += `<div class="bank"><p class="bh"><span class="lab">Word bank</span><span>Not every word is used</span></p><div class="words">${[...new Set(cz.bank)].map(w => `<span>${esc(w)}</span>`).join('')}</div></div>`;
    sec(cz.n > 1 ? 'Fill in the blank' : 'Key idea', [1], [{c: [h]}]);
  }
  sec('Key words', [.3, .7], lines(L.v, 99).map(qa).map(([a, b]) => ({c: [P(`**${a}**`), P(b)]})));
  // 2 the example taught in the lesson
  const ex = lines(part('c').s, 99);
  if (ex.length) { const why = ex.slice(1).map(x => qa(x)[1]).filter(Boolean);
    sec('Worked example', [.56, .44], [{span: 1, c: [P(ex[0], 'q')]}, {c: ['<p class="lab">Working</p>' + ex.slice(1).map(x => P(qa(x)[0])).join(''), '<p class="lab">Why</p>' + (why.length ? why.map(x => P(x)).join('') : P('In your own words, say what each step does:') + (ans ? '' : ruled(2)))]}]); }
  // 3 guided example, then practice with less help in each row
  const fr = e && FRAMES[e.c]; let Sx = null, firstTable = null;
  if (fr) {
    Sx = fr[0].map(x => fr[1](...x)); const full = Sx[0], used = x => { const y = x.filter(z => /\uE001/.test(z)); return y.length ? y : x; };
    const longest = Math.max(...Sx.flatMap(x => used(x[1]).map(y => y.replace(/[\uE001\uE002{}*^]/g, '').length + 2))), n = o.big ? 1 : longest > 39 || o.wide ? 2 : 3;
    const steps = (ls, m, ct) => { const t = valueTable(ls, m, ct, tx); return t ? t.html + t.rest.map((x, j, l) => P(X.autoF(X.showStep(x, m, ct, j === l.length - 1)), m === 'start' ? 'st' : '')).join('') : ls.map((x, j, l) => P(X.autoF(X.showStep(x, m, ct, j === l.length - 1)), m === 'start' ? 'st' : '')).join(''); };
    // guided examples with the help taken away one step at a time: I do, we do, pair do, you do
    const GR = [['I do', 'Watch and copy', 'full'], ['We do', 'Finish it together', 'partly'], ['Pair do', 'Work it out with a partner', 'blank'], ['You do', 'Try it on your own', 'start']];
    const grCells = Sx.slice(0, 4).map((q, i) => { const m = i === 0 ? 'full' : ans ? 'ans' : GR[i][2];
      return `<p class="gr"><b>${hw(GR[i][0])}</b><span>${GR[i][1]}</span></p>` + P(X.autoF(X.tidyF(q[0])), 'q') + (q[2] ? fig(q[2], 168, o) : '') + steps(i ? used(q[1]) : q[1], m, {n: i % 2}); });
    sec('Guided examples', o.big ? [1] : [.5, .5], chunk(grCells, o.big ? 1 : 2).map(c => ({c})));
    const qs = Sx.slice(4, 4 + Math.min(K.check, n === 2 ? 8 : 9)), modes = n === 2 ? ['partly', 'partly', 'blank', 'blank', 'blank', 'blank', 'start', 'start'] : ['partly', 'partly', 'partly', 'blank', 'blank', 'blank', 'start', 'start', 'start'];
    const cells = qs.map((q, i) => { const ct = {n: i % 2}, m = ans ? 'ans' : qs.length < 8 ? (i < qs.length / 3 ? 'partly' : i < qs.length * 2 / 3 ? 'blank' : 'start') : modes[i];
      if (!firstTable && valueTable(q[1], 'ans', {n: 0}, tx)) firstTable = {q: X.tidyF(q[0]), ls: q[1], i};
      return P(`**${i + 1}.** ${X.autoF(X.tidyF(q[0]))}`, 'qn') + (q[2] ? fig(q[2], n === 3 ? 150 : 168, o) : '') + steps(used(q[1]), m, ct); });
    sec('Check your understanding', Array(n).fill(1 / n), chunk(cells, n).map(c => ({c})));
  }
  // 4 a quick check: true or false, or match each question to its answer
  const tf = (actData(L, 'truths') || []).flat().slice(0, K.tf), mt = actData(L, 'match'), mts = (mt?.s || []).slice(0, K.tf + 2);
  if (tf.length >= Math.min(4, K.tf) && (roll >>> 1) % 2 || mts.length < 4) {
    if (tf.length >= Math.min(4, K.tf)) sec('True or false', o.big ? [1] : [.5, .5], [...chunk(tf.map((x, i) => P(`**${i + 1}.** ${x.q}`, 'qn') + P(`Answer: ${x.a}`) + `<p class="tfc"><span${ans && !x.lie ? ' class="on"' : ''}>True</span><span${ans && x.lie ? ' class="on"' : ''}>False</span></p>` + (ans && x.lie ? red(`It should be ${x.right}`) : '')), o.big ? 1 : 2).map(c => ({c}))], 'Work out each answer. Circle true or false. If it is false, write the right answer.');
  } else {
    const ord = mixUp(mts.map((_, i) => i), L.id + 'qa');
    sec('Match the question to the answer', [.62, .38], [{c: [mts.map((x, i) => `<div class="mq">${box(AB(ord.indexOf(i)))}${P(`**${i + 1}.** ${x.q}`)}</div>`).join(''), ord.map((k, j) => P(`**${AB(j)}** ${mts[k].a}`)).join('')]}], 'Work out each one, then write the letter of its answer in the box.');
  }
  // 5 on your own, with squared paper for working
  const own = [...tiers(part('d')).flatMap(([k]) => lines(part('d')[k], T)), ...lines(part('e').q1, T), ...lines(part('e').q2, T)].map(qa).slice(0, K.own), m = o.big ? 1 : o.wide ? 2 : 3;
  sec('On your own', Array(m).fill(1 / m), chunk(own.map(([q, a], i) => P(`**${i + 1}.** ${q}`, 'qn') + red(a)), m, 1).map(c => ({c, span: c.length === 1 && m > 1, work: (o.big ? 150 : c.length === 1 ? 60 : fr ? 80 : 110) * K.work})));
  // 6 a drawing or literacy task
  const words = [...new Set(kw.map(k => k.w))].slice(0, 4), li = L.li.replace(/^(\*?)([A-Z])/, (_, s, c) => s + c.toLowerCase()).replace(/^\*+|\*+$/g, '');
  const figQ = Sx && Sx.slice(1).reverse().find(q => q[2]), kinds = [...(firstTable ? ['graph'] : figQ ? ['draw'] : []), 'frayer', 'explain'], pick = firstTable ? 'graph' : kinds[(roll >>> 2) % kinds.length], act = K.act;
  if (!act) {}
  else if (pick === 'graph') { const t = valueTable(firstTable.ls, 'ans', {n: 0}, tx), show = valueTable(firstTable.ls, ans ? 'ans' : 'blank', {n: 0}, tx), curve = /\^x/.test(firstTable.q);
    sec('Draw the graph', [.36, .64], [{c: [P(`Copy your table from question ${firstTable.i + 1}, then draw the graph of ${firstTable.q.replace(/^Complete the table for /, '')}`) + show.html + ticks(['Plot each point from the table', curve ? 'Join the points with a smooth curve' : 'Join the points with a ruler', 'Label the graph with its equation', ...(curve ? ['Draw the asymptote <i class="m">y</i> = 0 as a dashed line'] : [])]), axesPic(t.xs, t.ys, ans, curve)]}]); }
  else if (pick === 'draw') sec('Draw it', [.42, .58], [{c: [P('**Draw a diagram for this question, then answer it.**') + P(X.autoF(X.tidyF(figQ[0]))) + ticks(['Draw the shape with a ruler', 'Label each length or angle you are given', 'Mark what you need to find with ?', 'Show your working and the answer']), ans ? fig(figQ[2], 168, o) + red(X.showStep(figQ[1].at(-1), 'ans', {n: 0})) : `<div class="work" style="--h:${Math.round(250 * K.work)}px"></div>`]}]);
  else if (pick === 'frayer') { const f = actData(L, 'frayer'); if (f) sec('Frayer model', [.5, .5], [...chunk(f.b.map(([t, ask, a]) => `<p class="lab">${esc(t)}</p><p class="sm">${esc(ask)}</p>` + (ans ? a.filter(Boolean).map(x => red(x)).join('') : '')), 2).map(c => ({c, work: 70 * K.work}))], `Fill in each box for: **${f.term}**`); }
  else sec('Explain it', [1], [{c: [P(`Explain to a friend how to ${li}.`) + (words.length ? P(`Use these words: **${words.join(', ')}**`) : '') + ['First,', 'Next,', 'Then,', 'This works because'].map((st, i) => `<p class="frame"><b>${st}</b>${ans && ex[i + 1] ? ` <span class="an">${tx(qa(ex[i + 1])[0])}</span>` : ''}</p>` + (ans ? '' : ruled(i === 3 ? 2 : 1))).join('')]}]);
  if (K.book) sec('Textbook questions', [.5, .5], chunk(lines(part('h').q2, 99).map(qa).map(([q, a]) => P(q) + red(a)), 2).map(c => ({c, work: 90 * K.work})));
  // extra practice from the lesson's own questions, when there is room to fill
  if (K.more) { const key = q => auto(String(q)).replace(/[\s*]/g, '').toLowerCase(), seen = new Set([...(Sx || []).map(q => X.tidyF(q[0])), ...own.map(x => x[0]), ...lines(part('e').q3, 99).map(x => qa(x)[0])].map(key)), extra = pool(L).filter(x => !seen.has(key(x.q))).slice(0, K.more); sec('More practice', [1 / m, 1 / m, 1 / m].slice(0, m), chunk(extra.map((x, i) => P(`**${i + 1}.** ${x.q}`, 'qn') + red(x.a)), m, 1).map(c => ({c, span: c.length === 1 && m > 1, work: 80 * K.work}))); }
  // parts the teacher added
  L.p.filter(p => !'abcdefgh'.includes(p.id) && p.k !== 'start' && !p.act).forEach(p => { const q = tiers(p).flatMap(([k]) => lines(p[k], T)).map(qa);
    sec(p.n, [1], [...(p.o ? [{c: [lines(p.o, T).map(x => P(x.replace(/^= /, ''))).join('')]}] : []), ...q.map(([s, a]) => ({c: [P(s) + red(a)], work: 80 * K.work}))]); });
  // extension
  const hard = K.ext < 0 ? [] : lines(part('e').q3, 99).map(qa).slice(0, K.ext), f = part('f'), bad = K.ext < 0 ? '' : lines(f.o, 99)[0], fix = qa(lines(f.q2, 99)[0] || '')[1];
  sec('Extension questions (optional)', [1], [...hard.map(([q, a]) => ({c: [P(q, 'q') + (ans ? red(a) : ruled(3))]})), ...(bad ? [{c: ['<p class="lab">Find the mistake</p>' + P(bad) + (ans ? red(fix) : P('What went wrong?') + ruled(1) + P('The correct working is:') + ruled(2))]}] : [])]);
  const more = e && part('h').book ? P(`**More practice:** ${refList(e).map(x => `CambridgeMATHS ${BOOKNAME[x.b]}, ${x.s}, page ${x.r[0]}`).join('; ')}`, 'more') : '';
  return {S, more};
}

// blanks become lines to write on, and answers turn red; done on text nodes so fractions keep their shape
function mark(root, ans) {
  const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT), list = []; while (w.nextNode()) list.push(w.currentNode);
  let isRed = false;
  list.forEach(t => {
    if (!/[\uE001-\uE003]/.test(t.data) && !isRed) return;
    const frag = document.createDocumentFragment(), inFr = !!t.parentElement.closest('.fr');
    t.data.split(/([\uE001\uE002]|\uE003+)/).forEach(bit => {
      if (!bit) return;
      if (bit === '\uE001') isRed = true; else if (bit === '\uE002') isRed = false;
      else if (bit[0] === '\uE003') { const b = document.createElement('span'); b.className = 'bl'; b.style.width = (inFr ? 1.6 : Math.max(2.2, bit.length * .55)) + 'em'; frag.append(b); }
      else if (isRed && ans) { const r = document.createElement('span'); r.className = 'an'; r.textContent = bit; frag.append(r); }
      else frag.append(bit);
    });
    t.replaceWith(frag);
  });
}

function page(host, L, ans, o, first) {
  const p = document.createElement('section'), title = hw(L.t.replace(/[*{}^]/g, ''));
  p.className = 'wp' + (o.big ? ' big' : '') + (o.wide ? ' wide' : '');
  p.innerHTML = (first ? `<header class="h1"><h1>${title}</h1>${ans ? `<p class="tag">${hw('Teacher copy')}<br><span class="sub">Answers are in red</span></p>` : '<div class="who"><p>Name<i></i></p><p>Date<i></i></p></div>'}</header>`
    : `<header class="h2"><span>${title}</span>${ans ? `<span class="tag">${hw('Teacher copy')}</span>` : ''}</header>`) + '<div class="wb"></div><footer><span>Lam’s Education</span><span class="pg"></span></footer>';
  host.append(p); return p.querySelector('.wb');
}

function layout(L, ans, o, K) {
  const host = document.createElement('div'); host.className = 'wsh'; document.body.append(host);
  const {S, more} = sections(L, ans, o, K);
  let body = page(host, L, ans, o, true);
  const fits = () => body.scrollHeight <= body.clientHeight + 1, el = h => { const t = document.createElement('div'); t.innerHTML = h; const x = t.firstElementChild; mark(x, ans); return x; };
  const intro = el(`<div class="li">${P(`**We are learning to** ${L.li.replace(/^(\*?)([A-Z])/, (_, s, c) => s + c.toLowerCase())}`)}${icanOf(L) ? P(`**I can** ${icanOf(L)}`) : ''}</div>`); body.append(intro);
  S.forEach((s, k) => {
    const head = cont => el(`<div class="shw"><h2 class="sh"><b>${k + 1}</b><span class="t">${hw(s.t)}</span>${cont ? '<span>continued</span>' : ''}</h2>${s.note && !cont ? `<p class="note">${sheetTeX(s.note, ans)}</p>` : ''}</div>`);
    const row = r => el(`<div class="sr${r.span ? ' sp' : ''}" style="grid-template-columns:${r.span ? '1fr' : s.cols.map(c => c + 'fr').join(' ')}">${(r.span ? r.c.slice(0, 1) : r.c).map(c => `<div class="sc">${c}${wk(r) && c ? `<div class="work" style="--h:${wk(r)}px"></div>` : ''}</div>`).join('')}</div>`);
    const wk = r => !r.work ? 0 : !ans ? Math.round(r.work) : K.tgrid ? Math.max(0, Math.round(r.work) - (K.tgrid > 1 ? 0 : 26)) : 0; // the teacher copy keeps the same writing space, less a line for the answer
    let h = head(false); body.append(h);
    s.rows.forEach((r, i) => {
      const x = row(r); body.append(x); if (fits()) return;
      x.remove(); const alone = i === 0; if (alone) h.remove();
      body = page(host, L, ans, o, false); h = head(!alone); body.append(h, x); // a row taller than a page is cut at the bottom edge
    });
  });
  if (more) { const m = el(`<div>${more}</div>`); body.append(m); if (!fits()) { m.remove(); body = page(host, L, ans, o, false); body.append(m); } }
  const all = [...host.querySelectorAll('.wp')]; all.forEach((p, i) => { p.querySelector('.pg').textContent = `Page ${i + 1} of ${all.length}`; });
  return {host, all};
}
// the space left at the bottom of a page goes to the places students write: working grids first, then question boxes
function fillPages(all) {
  all.forEach(p => { const b = p.querySelector('.wb'); for (let pass = 0; pass < 3; pass++) {
    const last = b.lastElementChild; if (!last) return; const free = b.getBoundingClientRect().bottom - last.getBoundingClientRect().bottom - 2; if (free < 8) return;
    const rows = [...b.querySelectorAll('.sr')], pickRows = [rows.filter(r => r.querySelector('.work')), rows.filter(r => r.querySelector('.qn,.rl,.frame')), rows].find(x => x.length); if (!pickRows) return;
    const share = free / pickRows.length; pickRows.forEach(r => { r.style.minHeight = (r.getBoundingClientRect().height + share) + 'px'; });
    while (b.scrollHeight > b.clientHeight + 1 && pickRows.some(r => parseFloat(r.style.minHeight) > 0)) pickRows.forEach(r => { r.style.minHeight = (parseFloat(r.style.minHeight) - 2) + 'px'; });
  } });
}
// every worksheet is four pages: take away working space and extras until it fits, or add practice until it fills four
const BASE = {work: 1, check: 9, tf: 4, own: 99, book: 1, act: 1, ext: 99, more: 0};
const LESS = [{work: .85}, {work: .7}, {tf: 2}, {ext: 1}, {check: 6}, {work: .55}, {book: 0}, {own: 6}, {ext: -1}, {act: 0}, {check: 3}, {own: 3}, {work: .4}];
const MORE = [{more: 3}, {more: 6}, {more: 9}, {more: 12}, {more: 12, work: 1.3}, {more: 12, work: 1.7}];
function knobs(L, o) {
  if (o.big) return {...BASE};
  const count = K => { const {host, all} = layout(L, false, o, K), n = all.length; host.remove(); return n; };
  let K = {...BASE}, n = count(K);
  if (n > 4) { for (const step of LESS) { K = {...K, ...step}; if ((n = count(K)) <= 4) break; } return K; }
  for (const step of MORE) { const T = {...K, ...step}; if (count(T) > 4) break; K = T; }
  return K;
}

// the words on a page, with where they sit, for the hidden text layer
function words(p) {
  const top = p.getBoundingClientRect(), w = document.createTreeWalker(p, NodeFilter.SHOW_TEXT), out = [], r = document.createRange();
  while (w.nextNode()) { const t = w.currentNode, fs = parseFloat(getComputedStyle(t.parentElement).fontSize);
    for (const m of t.data.matchAll(/\S+/g)) { r.setStart(t, m.index); r.setEnd(t, m.index + m[0].length); const b = r.getClientRects()[0]; if (!b) continue;
      out.push({t: m[0], s: fs * SCALE, x: (b.left - top.left) * SCALE, y: (b.bottom - top.top - fs * .22) * SCALE}); } }
  return out;
}

// html2canvas lays the page out again in a copy of the document, so the hand-lettered font has to be added there too
let tf; const titleIn = async doc => { tf ||= Uint8Array.from(atob(TITLE_FONT), c => c.charCodeAt(0)).buffer; const F = doc.defaultView.FontFace || FontFace, f = new F('Lam Title', tf.slice(0)); await f.load(); doc.fonts.add(f); await doc.fonts.ready; };
return async function sheetPDF(L, ans, o) {
  await Promise.all([loadH2C(), loadKX(), sheetFont(), document.fonts?.ready]);
  const K = knobs(L, o); let {host, all} = layout(L, ans, o, ans ? {...K, tgrid: 1} : K);
  if (ans && all.length < 4 && !o.big) { const x = layout(L, ans, o, {...K, tgrid: 2}); if (x.all.length === 4) { host.remove(); ({host, all} = x); } else x.host.remove(); }
  if (ans && all.length > 4 && !o.big) { host.remove(); ({host, all} = layout(L, ans, o, K)); }
  fillPages(all);
  try {
    const pages = [];
    for (const p of all) {
      const c = await html2canvas(p, {scale: SCALE, backgroundColor: '#ffffff', logging: false, width: PW, height: PH, windowWidth: 1200, onclone: titleIn});
      const jpg = Uint8Array.from(atob(c.toDataURL('image/jpeg', .9).split(',')[1]), x => x.charCodeAt(0));
      pages.push({PX: c.width, PY: c.height, jpg, text: words(p)});
    }
    return writePDF(pages, `${L.t.replace(/[*{}^]/g, '')} - ${ans ? 'Teacher copy' : 'Student worksheet'}`);
  } finally { host.remove(); }
};
})();

async function makeSheetPDF(L, kind, b) {
  const was = b.textContent; b.textContent = 'Preparing…'; b.disabled = true;
  try {
    const blob = await sheetPDF(L, kind === 'teacher', {big: pf.needs.includes('Low vision') && kind === 'student', wide: pf.needs.includes('Reading and dyslexia') && kind === 'student'});
    const name = `${L.t.replace(/[*{}^]/g, '').replace(/[^\p{L}\d ._-]/gu, '').trim()} - ${kind === 'teacher' ? 'Teacher copy' : 'Student worksheet'} ${pf.T} min.pdf`;
    const dl = await window.claude?.use?.('downloads');
    if (dl) await dl.save({filename: name, data: blob});
    else { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 8000); }
  } catch (e) { if (e?.code !== 'declined') toast(e?.message === 'load' ? 'The PDF maker did not load. Check your connection and try again.' : 'The PDF could not be saved here. Try again, or use a computer browser.'); console.error(e); }
  b.textContent = was; b.disabled = false;
}

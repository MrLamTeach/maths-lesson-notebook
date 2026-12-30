/* The scaffolded worksheet as a PDF, in the classic design. Same content and order as the Word worksheet in sheet.js.
   Each section is laid out on A4 pages here, painted with html2canvas, and written by writePDF in pdf.js with a hidden text layer so the words can be searched and read aloud. */
let h2cLib; const loadH2C = () => h2cLib ||= new Promise((ok, no) => { if (window.html2canvas) return ok(); const s = document.createElement('script'); s.src = 'https://cdn.jsdelivr.net/npm/html2canvas@1.4.1/dist/html2canvas.min.js'; s.onload = ok; s.onerror = () => { h2cLib = null; no(new Error('load')); }; document.head.append(s); });

const sheetPDF = (() => {
const PW = 794, PH = 1123, SCALE = 2.4; // A4 at 96 px per inch, painted at about 230 dpi
const hw = t => String(t).split(/\s+/).filter(Boolean).map(w => `<span class="w">${esc(w)}</span>`).join('');
const P = (s, c) => `<p${c ? ` class="${c}"` : ''}>${fmt(s)}</p>`;
const red = (a, ans) => ans && a ? `<p class="an">${fmt(a)}</p>` : '';
const ruled = n => `<div class="rl">${'<i></i>'.repeat(n)}</div>`;
const chunk = (a, n, wideLast) => Array.from({length: Math.ceil(a.length / n)}, (_, i) => { const r = a.slice(i * n, i * n + n); if (wideLast && r.length === 1) return r; while (r.length < n) r.push(''); return r; });
const b64 = u => { let s = ''; for (let i = 0; i < u.length; i += 0x8000) s += String.fromCharCode.apply(null, u.subarray(i, i + 0x8000)); return btoa(s); };
// diagrams print a quarter larger than in Word, so their labels are about 11 point
const fig = (f, w, o) => { const W = o.big ? 300 : Math.round(w * 1.25); return `<img class="fg" alt="" width="${W}" height="${Math.round(W * 104 / 168)}" src="data:image/png;base64,${b64(sheetFig(f, '#fff', true))}">`; };

// the sections, in the same order as the Word worksheet
function sections(L, ans, o) {
  const X = sheetParts, e = ENTRY[L.id], T = pf.T, part = id => L.p.find(p => p.id === id) || {}, S = [], sec = (t, cols, rows) => rows.length && S.push({t, cols, rows});
  // 1 fill in the blank, with the word bank
  const key = lines(part('b').o, 99);
  if (e && X.EXTRA[e.c] && key.length) { const i = key.findIndex(x => x.startsWith('= ')); key.splice(i < 0 ? key.length : i, 0, ...X.EXTRA[e.c].split('. ')); }
  if (key.length) {
    const c = X.cloze(key, L.id), form = key.filter(x => x.startsWith('= ')).map(x => x.slice(2));
    if (c.n > 1 || form.length) {
      let h = c.out.map(s => P(ans ? s : s.replace(/\uE001([^\uE002]*)\uE002/g, (_, a) => '\uE003'.repeat(a.length + 3)), 'cz')).join('');
      if (form.length) h += `<div class="form"><p class="lab">${form.length > 1 ? 'Formulas to use' : 'Formula to use'}</p>${form.map(x => P(x)).join('')}</div>`;
      if (c.n > 1) h += `<div class="bank"><p class="bh"><span class="lab">Word bank</span><span>Not every word is used</span></p><div class="words">${c.bank.map(w => `<span>${esc(w)}</span>`).join('')}</div></div>`;
      sec(c.n > 1 ? 'Fill in the blank' : 'Key idea', [1], [{c: [h]}]);
    }
  }
  // words and meanings, when the lesson has them
  sec('Key words', [.3, .7], lines(L.v, 99).map(qa).map(([a, b]) => ({c: [P(`**${a}**`), P(b)]})));
  // 2 the example taught in the lesson
  const ex = lines(part('c').s, 99);
  if (ex.length) { const why = ex.slice(1).map(x => qa(x)[1]).filter(Boolean);
    sec('Worked example', [.56, .44], [{span: 1, c: [P(ex[0], 'q')]}, {c: ['<p class="lab">Working</p>' + ex.slice(1).map(x => P(qa(x)[0])).join(''), '<p class="lab">Why</p>' + (why.length ? why.map(x => P(x)).join('') : P('In your own words, say what each step does:') + (ans ? '' : ruled(2)))]}]); }
  // 3 guided example, then practice with less help in each row
  const fr = e && FRAMES[e.c];
  if (fr) {
    const Sx = fr[0].map(x => fr[1](...x)), full = Sx[0], used = x => { const y = x.filter(z => /\uE001/.test(z)); return y.length ? y : x; };
    const longest = Math.max(...Sx.flatMap(x => used(x[1]).map(y => y.replace(/[\uE001\uE002{}*^]/g, '').length + 2))), n = o.big ? 1 : longest > 39 || o.wide ? 2 : 3;
    const lead = P(X.autoF(X.tidyF(full[0])), 'q') + full[1].map(x => P(X.autoF(X.showStep(x, 'full')))).join('');
    sec('Guided example', full[2] ? (o.big ? [.46, .54] : [.36, .64]) : [1], [{c: full[2] ? [fig(full[2], 185, o), lead] : [lead]}]);
    const qs = Sx.slice(1, 1 + (n === 2 ? 8 : 9)), modes = n === 2 ? ['partly', 'partly', 'blank', 'blank', 'blank', 'blank', 'start', 'start'] : ['partly', 'partly', 'partly', 'blank', 'blank', 'blank', 'start', 'start', 'start'];
    const cells = qs.map((q, i) => { const ct = {n: i % 2}, m = ans ? 'ans' : qs.length < 8 ? (i < qs.length / 3 ? 'partly' : i < qs.length * 2 / 3 ? 'blank' : 'start') : modes[i];
      return P(`**${i + 1}.** ${X.autoF(X.tidyF(q[0]))}`, 'qn') + (q[2] ? fig(q[2], n === 3 ? 150 : 168, o) : '') + used(q[1]).map((x, j, l) => P(X.autoF(X.showStep(x, m, ct, j === l.length - 1)), m === 'start' ? 'st' : '')).join(''); });
    sec('Check your understanding', Array(n).fill(1 / n), chunk(cells, n).map(c => ({c})));
  }
  // 4 on your own, with squared paper for working
  const own = [...tiers(part('d')).flatMap(([k]) => lines(part('d')[k], T)), ...lines(part('e').q1, T), ...lines(part('e').q2, T)].map(qa), m = o.big ? 1 : o.wide ? 2 : 3;
  sec('On your own', Array(m).fill(1 / m), chunk(own.map(([q, a], i) => P(`**${i + 1}.** ${q}`, 'qn') + red(a, ans)), m, 1).map(c => ({c, span: c.length === 1 && m > 1, work: ans ? 0 : o.big ? 150 : c.length === 1 ? 60 : fr ? 80 : 110})));
  sec('Textbook questions', [.5, .5], chunk(lines(part('h').q2, 99).map(qa).map(([q, a]) => P(q) + red(a, ans)), 2).map(c => ({c, work: ans ? 0 : 90})));
  // parts the teacher added
  L.p.filter(p => !'abcdefgh'.includes(p.id) && p.k !== 'start' && !p.act).forEach(p => { const q = tiers(p).flatMap(([k]) => lines(p[k], T)).map(qa);
    sec(p.n, [1], [...(p.o ? [{c: [lines(p.o, T).map(x => P(x.replace(/^= /, ''))).join('')]}] : []), ...q.map(([s, a]) => ({c: [P(s) + red(a, ans)], work: ans ? 0 : 80}))]); });
  // 5 extension
  const hard = lines(part('e').q3, 99).map(qa), f = part('f'), bad = lines(f.o, 99)[0], fix = qa(lines(f.q2, 99)[0] || '')[1];
  sec('Extension questions (optional)', [1], [...hard.map(([q, a]) => ({c: [P(q, 'q') + (ans ? red(a, ans) : ruled(3))]})), ...(bad ? [{c: ['<p class="lab">Find the mistake</p>' + P(bad) + (ans ? red(fix, ans) : P('What went wrong?') + ruled(1) + P('The correct working is:') + ruled(2))]}] : [])]);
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

function layout(L, ans, o) {
  const host = document.createElement('div'); host.className = 'wsh'; document.body.append(host);
  const {S, more} = sections(L, ans, o);
  let body = page(host, L, ans, o, true);
  const fits = () => body.scrollHeight <= body.clientHeight + 1, el = h => { const t = document.createElement('div'); t.innerHTML = h; const x = t.firstElementChild; mark(x, ans); return x; };
  const intro = el(`<div class="li">${P(`**We are learning to** ${L.li.replace(/^(\*?)([A-Z])/, (_, s, c) => s + c.toLowerCase())}`)}${icanOf(L) ? P(`**I can** ${icanOf(L)}`) : ''}</div>`); body.append(intro);
  S.forEach((s, k) => {
    const head = cont => el(`<h2 class="sh"><b>${k + 1}</b><span class="t">${hw(s.t)}</span>${cont ? '<span>continued</span>' : ''}</h2>`);
    const row = r => el(`<div class="sr${r.span ? ' sp' : ''}" style="grid-template-columns:${r.span ? '1fr' : s.cols.map(c => c + 'fr').join(' ')}">${(r.span ? r.c.slice(0, 1) : r.c).map(c => `<div class="sc">${c}${r.work && c ? `<div class="work" style="--h:${r.work}px"></div>` : ''}</div>`).join('')}</div>`);
    let h = head(false); body.append(h);
    s.rows.forEach((r, i) => {
      const x = row(r); body.append(x); if (fits()) return;
      // the last section may squeeze its working space a little to save a page for one question
      if (k === S.length - 1 && !more) { body.parentElement.classList.add('tight'); if (fits()) return; body.parentElement.classList.remove('tight'); }
      x.remove(); const alone = i === 0; if (alone) h.remove();
      body = page(host, L, ans, o, false); h = head(!alone); body.append(h, x); // a row taller than a page is cut at the bottom edge
    });
  });
  if (more) { const m = el(`<div>${more}</div>`); body.append(m); if (!fits()) { m.remove(); body = page(host, L, ans, o, false); body.append(m); } }
  const all = [...host.querySelectorAll('.wp')]; all.forEach((p, i) => { p.querySelector('.pg').textContent = `Page ${i + 1} of ${all.length}`; });
  return {host, all};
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
  await Promise.all([loadH2C(), sheetFont(), document.fonts?.ready]);
  const {host, all} = layout(L, ans, o);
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

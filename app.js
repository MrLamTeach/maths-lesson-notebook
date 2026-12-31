/* Maths lesson notebook: storage, plan page, teaching board, Word downloads */
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const COL = {s4:'#19a79f', s5:'#8fa2ff', p5:'#e58ac0'};

/* ---------- text helpers ---------- */
// markup -> segments {t,i,b,sup,sub} or {n,d} for a fraction
function seg(s, st = {}) {
  const out = []; st = {...st}; let buf = ''; const flush = () => { if (buf) { out.push({t: buf, ...st}); buf = ''; } };
  const close = i => { let d = 0; for (let j = i; j < s.length; j++) { if (s[j] === '{') d++; else if (s[j] === '}' && !--d) return j; } return -1; };
  for (let i = 0; i < s.length; i++) { const c = s[i];
    if (c === '*') { let n = 1; while (n < 3 && s[i + n] === '*') n++; flush(); if (n !== 2) st.i = !st.i; if (n > 1) st.b = !st.b; i += n - 1; }
    else if (c === '{') { const j = close(i); if (j < 0) { buf += c; continue; } const inn = s.slice(i + 1, j); let d = 0, k = -1; for (let m = 0; m < inn.length; m++) { if (inn[m] === '{') d++; else if (inn[m] === '}') d--; else if (inn[m] === '/' && !d) { k = m; break; } }
      if (k < 0) { buf += c; continue; } flush(); const f = x => x.includes('*') || typeof auto !== 'function' ? x : auto(x); out.push({n: seg(f(inn.slice(0, k).trim()), st), d: seg(f(inn.slice(k + 1).trim()), st)}); i = j; }
    else if (c === '^' && i < s.length - 1) { flush(); let x, j; if (s[i + 1] === '{' && (j = close(i + 1)) > 0) { x = s.slice(i + 2, j); i = j; } else { x = s[++i]; } out.push(...seg(x, {...st, sup: 1})); }
    else if (c === '_' && /[A-Za-z]/.test(s[i - 1] || '') && /\w/.test(s[i + 1] || '') && s[i + 1] !== '_') { flush(); out.push({t: s[++i], ...st, sub: 1}); }
    else buf += c; }
  flush(); return out;
}
const segHTML = L => L.map(x => { if (x.n) return `<span class="fr"><span>${segHTML(x.n)}</span><span>${segHTML(x.d)}</span></span>`; let h = esc(x.t); if (x.i) h = `<i class="m">${h}</i>`; if (x.b) h = `<b>${h}</b>`; return x.sup ? `<sup>${h}</sup>` : x.sub ? `<sub>${h}</sub>` : h; }).join('');
const fmt = s => segHTML(seg(String(s ?? '')));
const parse = s => String(s || '').split('\n').filter(x => x.trim()).map(x => { const m = x.match(/^\s*(\d\d)\+\|\s*(.*)$/); return m ? [+m[1], m[2]] : [0, x.trim()]; });
const lines = (s, T) => parse(s).filter(x => x[0] <= T).map(x => x[1]);
const qa = s => { const i = s.indexOf('::'); return i < 0 ? [s, ''] : [s.slice(0, i).trim(), s.slice(i + 2).trim()]; };
const list = (s, T) => `<ul>${lines(s, T).map(x => `<li>${fmt(x)}</li>`).join('')}</ul>`;
let tt; function toast(m) { const t = $('#toast'); t.textContent = m; t.hidden = false; clearTimeout(tt); tt = setTimeout(() => t.hidden = true, 3500); }

/* ---------- storage: this browser first, then the notebook's own database ---------- */
const KEY = 'lam-notebook-v1'; let store = {}, db = null, dbReady = false, status = 'Saved in this browser';
try { store = JSON.parse(localStorage.getItem(KEY)) || {}; } catch {}
const cache = {}, timers = {}, chain = {};
const getDoc = id => { if (!(id in cache)) { try { cache[id] = store[id] ? JSON.parse(store[id].j) : undefined; } catch { cache[id] = undefined; } } return cache[id]; };
function put(id, obj) {
  cache[id] = obj; store[id] = {j: JSON.stringify(obj), t: Date.now()};
  try { localStorage.setItem(KEY, JSON.stringify(store)); } catch {}
  if (dbReady) { clearTimeout(timers[id]); timers[id] = setTimeout(() => push(id), 1200); }
}
function push(id) {
  const d = store[id]; setStatus('Saving…');
  chain[id] = (chain[id] || Promise.resolve()).then(() => db.doc('pages/' + id).set({j: d.j, t: d.t})).then(() => setStatus('All changes saved'), () => setStatus('Saved in this browser only'));
}
function setStatus(s) { status = s; const e = $('#side .status'); if (e) e.textContent = s; }
async function connect() {
  try { db = await window.claude?.use?.('db'); } catch { db = null; }
  if (!db) return;
  db.collection('pages').onSnapshot(snap => {
    if (snap.metadata?.fromCache) return;
    const seen = {}; let changed = false;
    snap.docs.forEach(d => { const v = d.data(); if (!v || typeof v.j !== 'string') return; seen[d.id] = v.t;
      if (!store[d.id] || v.t > store[d.id].t) { if (ui.edit && d.id === ui.id) return; store[d.id] = {j: v.j, t: v.t}; delete cache[d.id]; changed = true; } });
    const first = !dbReady; dbReady = true;
    if (first) { Object.keys(store).forEach(id => { if (!(id in seen) || store[id].t > seen[id]) push(id); }); setStatus('All changes saved'); }
    if (changed) { try { localStorage.setItem(KEY, JSON.stringify(store)); } catch {} loadPrefs(); if (!ui.edit && $('#teach').hidden && !document.activeElement?.matches('input,textarea')) render(); else side(); }
  }, () => setStatus('Saved in this browser only'));
}

/* ---------- backup: moves lessons, notes and settings between copies of this notebook ---------- */
async function saveBackup() {
  const name = `Maths lesson notebook backup ${new Date().toLocaleDateString('en-CA')}.json`, data = new Blob([JSON.stringify({notebook: 1, store})], {type: 'application/json'});
  try { const dl = await window.claude?.use?.('downloads'); if (dl) await dl.save({filename: name, data}); else { const a = document.createElement('a'); a.href = URL.createObjectURL(data); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); } } catch (e) { if (e?.code !== 'declined') toast('The backup could not be saved here. Try again on a computer.'); }
}
async function loadBackup(file) {
  let d; try { d = JSON.parse(await file.text()); } catch {} if (d?.notebook !== 1 || !d.store || typeof d.store !== 'object') return toast('That file is not a notebook backup.');
  let n = 0; for (const [id, v] of Object.entries(d.store)) { if (!/^[\w.-]{1,80}$/.test(id) || typeof v?.j !== 'string' || typeof v.t !== 'number' || (store[id] && store[id].t >= v.t)) continue; try { JSON.parse(v.j); } catch { continue; } store[id] = {j: v.j, t: v.t}; delete cache[id]; n++; if (dbReady) push(id); }
  try { localStorage.setItem(KEY, JSON.stringify(store)); } catch {} loadPrefs(); render(); toast(n ? 'Backup loaded. Where both copies had changes, the newer one was kept.' : 'Nothing newer was found in that backup.');
}

/* ---------- state ---------- */
const ui = {id: 'y7-add-whole', view: 'year', edit: false, find: '', q: ''};
let pf = {T: 60, needs: ['EAL/D', 'Attention and ADHD', 'High potential'], start: '09:00', z: 1, wide: false, year: 7, book: 'both', top: 0};
function loadPrefs() { const p = getDoc('settings'); if (p) pf = {...pf, ...p}; }
const savePrefs = () => put('settings', pf);
const customs = () => Object.keys(store).filter(k => k.startsWith('my-')).sort().map(getDoc).filter(l => l && l.p);
const base = id => ENTRY[id] ? build(id) : SEEDS.find(s => s.id === id);
const lesson = () => upgrade(getDoc(ui.id)) || base(ui.id) || build('y7-add-whole');
const nameOf = id => getDoc(id)?.t || (ENTRY[id] ? ENTRY[id].t : base(id)?.t) || '';
const yearOf = id => ENTRY[id]?.y || ACTIVITY[id]?.[0] || 0;
const has = (e) => e.y < 9 || pf.book === 'both' || e.refs[pf.book === 'adv' ? 1 : 0].length > 0;
const inYear = y => ORDER[y].filter(id => has(ENTRY[id]));
const taught = () => getDoc('taught') || {};
const own = l => { if (getDoc(l.id) !== l) l = JSON.parse(JSON.stringify(l)); return l; };
const syl = l => SYL[l.st]?.items[l.i] || ['', '', '', ''];

/* Share the lesson length between its parts. Each part has a length for 40 and for 80 minutes. */
function minutes(L, T) {
  const ps = L.p.filter(p => isOn(L, p, T)), out = {}; if (!ps.length) return out;
  let fixed = ps.filter(p => p.lock), rest = ps.filter(p => !p.lock), left = T - fixed.reduce((s, p) => s + p.lock, 0);
  if (left < rest.length * 2 || !rest.length) { rest = ps; fixed = []; left = T; }
  fixed.forEach(p => out[p.id] = p.lock);
  const raw = rest.map(p => Math.max(1, p.a + (p.b - p.a) * (T - 40) / 40)), k = left / raw.reduce((a, b) => a + b, 0), ex = raw.map(r => Math.max(2, r * k)), fl = ex.map(Math.floor);
  let d = left - fl.reduce((a, b) => a + b, 0);
  const ord = ex.map((e, i) => [e - fl[i], i]).sort((a, b) => b[0] - a[0]);
  for (let i = 0; d > 0; i++, d--) fl[ord[i % ord.length][1]]++;
  while (d < 0) { fl[fl.indexOf(Math.max(...fl))]--; d++; }
  rest.forEach((p, i) => out[p.id] = fl[i]); return out;
}
const clock = add => { const [h, m] = (pf.start || '09:00').split(':').map(Number), t = h * 60 + m + add; return `${(Math.floor(t / 60) + 11) % 12 + 1}:${String(t % 60).padStart(2, '0')}`; };

/* ---------- shared pieces ---------- */
const TIERS = [['q1', 'Start here'], ['q2', 'Keep going'], ['q3', 'Go further']];
const tiers = p => TIERS.filter(([k]) => lines(p[k], 99).length);
const WK = '<span class="wk" aria-hidden="true"></span>';
const qHTML = (p, T, w) => { const ts = tiers(p); return ts.length ? `<div class="tiers">${ts.map(([k, n]) => `<div>${ts.length > 1 ? `<h3>${n}</h3>` : ''}${lines(p[k], T).map(x => { const [q, a] = qa(x); return a ? `<button class="q" aria-expanded="false"><span>${fmt(q)}</span>${w ? WK : ''}<span class="a">${fmt(a)}</span></button>` : `<p>${fmt(q)}</p>${w ? WK : ''}`; }).join('')}</div>`).join('')}</div>` : ''; };
const oHTML = (p, T) => lines(p.o, T).map(x => x.startsWith('= ') ? `<p><span class="fx">${fmt(x.slice(2))}</span></p>` : `<p>${fmt(x)}</p>`).join('');
const sHTML = p => { const L = lines(p.s, 99); return L.length ? `<div class="ex"><p><b>${fmt(L[0])}</b></p><ol>${L.slice(1).map(x => { const [a, b] = qa(x); return `<li><span>${fmt(a)}</span><span class="why">${fmt(b)}</span></li>`; }).join('')}</ol></div>` : ''; };
const bookHTML = L => { const e = ENTRY[L.id]; if (!e) return ''; return `<div class="book"><h3>From the textbook</h3>${refList(e).filter(x => e.y < 9 || pf.book === 'both' || x.b.endsWith(pf.book === 'adv' ? 'a' : 's')).map(({b, s, r}) => { const w = r[2], n = (w.find(Boolean) || []).length; return `<p><b>CambridgeMATHS ${BOOKNAME[b]}, ${s}</b>, starts page ${r[0]}</p>${n ? `<table><tr><th></th>${(n === 2 ? ['Standard path', 'Further path'] : ['Start here', 'Keep going', 'Go further']).map(h => `<th>${h}</th>`).join('')}</tr>${w.map((q, i) => q ? `<tr><th>${n === 2 && i ? 'Problem-solving and reasoning' : ['Fluency', 'Problem-solving', 'Reasoning'][i]}</th>${q.map(v => `<td>${esc(v)}</td>`).join('')}</tr>` : '').join('')}</table>` : ''}`; }).join('')}</div>`; };
/* after the worked example: four questions with the help taken away one step at a time. Tap a step to show it in full */
const GRS = [['I do', 'Watch and copy', 'full'], ['We do', 'Finish it together', 'partly'], ['Pair do', 'Work it out with a partner', 'blank'], ['You do', 'Try it on your own', 'start']], figURLs = {};
const figURL = f => { const k = JSON.stringify(f); if (!figURLs[k]) { const u = sheetFig(f, '#fff', true); let b = ''; for (let i = 0; i < u.length; i += 0x8000) b += String.fromCharCode.apply(null, u.subarray(i, i + 0x8000)); figURLs[k] = 'data:image/png;base64,' + btoa(b); } return figURLs[k]; };
function grHTML(L) {
  const e = ENTRY[L.id], fr = e && FRAMES[e.c]; if (!fr || typeof sheetParts === 'undefined' || !sheetParts) return '';
  const X = sheetParts, Q = fr[0].slice(0, 4).map(x => fr[1](...x)), bl = h => h.replace(/\uE003+/g, '<span class="gb"></span>').replace(/[\uE001\uE002]/g, '');
  return `<div class="grd">${Q.map((q, i) => { const use = q[1].filter(z => /\uE001/.test(z)), ls = i && use.length ? use : q[1], ct = {n: i % 2};
    return `<div class="grc"><p class="grb"><b>${GRS[i][0]}</b><span>${GRS[i][1]}</span></p><p class="grq">${fmt(X.autoF(X.tidyF(q[0])))}</p>${q[2] ? `<img class="grf" alt="" src="${figURL(q[2])}">` : ''}${ls.map((x, j, l) => { const full = fmt(X.autoF(X.showStep(x, 'full'))); return i ? `<button class="gs" aria-expanded="false"><span class="p">${bl(fmt(X.autoF(X.showStep(x, GRS[i][2], ct, j === l.length - 1))))}</span><span class="a">${full}</span></button>` : `<p>${full}</p>`; }).join('')}</div>`; }).join('')}</div>`;
}
document.addEventListener('click', e => { const g = e.target.closest('button.gs'); if (g) g.setAttribute('aria-expanded', g.getAttribute('aria-expanded') !== 'true'); });
const copies = p => p.cp ?? p.k === 'teach';
const copyBox = (p, h) => h && copies(p) ? `<div class="copy"><div class="ct">Copy this</div>${h}</div>` : h;
const boardHTML = (p, T, L, w) => p.see ? `${oHTML(p, T)}${seeHTML(L, p)}${qHTML(p, T, w)}` : p.act ? `${oHTML(p, T)}${actHTML(L, p)}${qHTML(p, T, w)}` : `<div class="bd${p.w && lines(p.o, T).length ? ' two' : ''}"><div class="lines">${copyBox(p, oHTML(p, T))}</div>${p.w ? `<div data-w="${esc(p.w)}" class="w"></div>` : ''}</div>${copyBox(p, sHTML(p))}${p.s && p.id === 'c' ? grHTML(L) : ''}${p.book ? `${exHTML(L)}${w === undefined ? qHTML(p, T) : tqHTML(p)}${exAns(L)}${bookHTML(L)}` : qHTML(p, T, w)}`;
const tqHTML = p => `<div class="tq"><h3>Add your own questions</h3>${lines(p.q2, 99).map(tqRow).join('')}${tqRow('')}<p class="small tqh">Type a question on each line and press Enter for the next. To add an answer, type it after :: like this: 2 + 3 :: 5</p></div>`;
const autoQ = x => { const m = x.match(/^\s*(?:Q\s?)?\d*\s?\(?[a-z]\)|^\s*(?:Q\s?)?\d+[a-z]?[.)]?(?=\s)/i); return m ? m[0] + auto(x.slice(m[0].length)) : auto(x); }; // keeps labels such as 5a upright
const tqRow = x => { const [q, a] = qa(x); return `<div class="tqr" data-raw="${esc(x.replace(/\*/g, ''))}"><div class="tqt" contenteditable="plaintext-only" role="textbox" aria-label="Textbook question">${fmt(q)}</div>${a ? `<button class="q tqa" aria-expanded="false"><span class="a">${fmt(a)}</span></button>` : ''}</div>`; };
const mount = (root, L) => { $$('.w[data-w]', root).forEach(h => WID[h.dataset.w]?.(h, L)); mountDemo(root, L); };
document.addEventListener('click', e => { const q = e.target.closest('button.q'); if (q && !e.target.closest('.wk')) q.setAttribute('aria-expanded', q.getAttribute('aria-expanded') !== 'true'); });

/* ---------- sidebar ---------- */
const row = id => { const on = ui.view === 'plan' && ui.id === id, e = ENTRY[id], r = e ? refList(e).filter(x => e.y < 9 || pf.book === 'both' || x.b.endsWith(pf.book === 'adv' ? 'a' : 's'))[0]?.s : ''; return `<button data-id="${esc(id)}" ${on ? 'aria-current="page"' : ''}><span class="rf">${r || ''}</span><span>${fmt(nameOf(id))}${taught()[id] ? ' <span aria-label="taught">✓</span>' : ''}</span></button>`; };
const acts = (y, t) => Object.keys(ACTIVITY).filter(k => ACTIVITY[k][0] === y && ACTIVITY[k][1] === t);
const find = q => { q = q.toLowerCase(); return Object.values(ENTRY).filter(e => (nameOf(e.id) + ' ' + BANKS[e.c].code + ' ' + e.refs.flat().join(' ')).toLowerCase().includes(q)).map(e => e.id); };
function side() {
  const y = pf.year, ids = inYear(y), mine = customs(), keep = $('#side').scrollTop;
  $('#side').innerHTML = `<b class="brand">Lam’s Education</b><div class="yrs">${[7, 8, 9, 10].map(n => `<button data-y="${n}" aria-pressed="${n === y}">Year ${n}</button>`).join('')}</div>
  <input id="sq" type="search" placeholder="Search all lessons" aria-label="Search all lessons" value="${esc(ui.q)}"><div id="slist">${sideList(y, ids, mine)}</div><button data-go="syllabus" ${ui.view === 'syllabus' ? 'aria-current="page"' : ''}>NESA syllabus and new lesson</button><button data-go="design" ${ui.view === 'design' ? 'aria-current="page"' : ''}>Lesson design</button><p class="status">${esc(status)}</p><p class="bk"><button class="lk" id="bkSave">Save a backup</button> <label class="lk">Load a backup<input type="file" id="bkLoad" accept=".json,application/json"></label></p>`;
  $('#side').scrollTop = keep;
}
function sideList(y, ids, mine) {
  if (ui.q.trim()) { const f = find(ui.q.trim()); return f.slice(0, 40).map(id => row(id).replace('<span class="rf">', `<span class="rf">Y${ENTRY[id].y} `)).join('') || '<p class="status">No lessons match.</p>'; }
  return YEARS[y].map(([tp], n) => { const L = ids.filter(id => ENTRY[id].tp === n).concat(acts(y, n)); if (!L.length) return ''; const open = n === pf.top, done = L.filter(id => taught()[id]).length; return `<button class="tp" data-top="${n}" aria-expanded="${open}"><span>${esc(tp)}</span><small>${done ? done + ' of ' : ''}${L.length}</small></button>${open ? L.map(row).join('') : ''}`; }).join('') + (mine.length ? `<h2 style="--t:#fff">My lessons</h2>${mine.map(l => row(l.id)).join('')}` : '');
}
$('#side').addEventListener('input', e => { if (e.target.id === 'sq') { ui.q = e.target.value; $('#slist').innerHTML = sideList(pf.year, inYear(pf.year), customs()); } });
function openLesson(id) { ui.id = id; ui.view = 'plan'; ui.edit = false; const y = yearOf(id); if (y) { pf.year = y; pf.top = ENTRY[id]?.tp ?? ACTIVITY[id][1]; savePrefs(); } closeMenu(); render(); scrollTo(0, 0); $('#side [aria-current]')?.scrollIntoView({block: 'nearest'}); }
$('#side').addEventListener('change', e => { if (e.target.id === 'bkLoad' && e.target.files[0]) loadBackup(e.target.files[0]); });
$('#side').onclick = e => { const b = e.target.closest('button'); if (!b) return; if (b.id === 'bkSave') return saveBackup(); const d = b.dataset; if (d.id) return openLesson(d.id);
  if (d.top) { pf.top = pf.top === +d.top ? -1 : +d.top; savePrefs(); return side(); }
  ui.edit = false; if (d.y) { pf.year = +d.y; pf.top = 0; ui.q = ''; ui.view = 'year'; savePrefs(); } else ui.view = d.go || 'syllabus'; closeMenu(); render(); scrollTo(0, 0); };

/* ---------- lesson designs ---------- */
const DESIGNS = {pgrid: ['Minimal pastel', 'Clean grid page with thin lines, square corners and a quiet tint for each part.'], water: ['Watercolour', 'Soft colour washes behind white paper, with brushed headings.'], planner: ['Planner', 'Ring-binder pages with a coloured spine and dotted paper.'], picnic: ['Picnic', 'Gingham headings in a new pastel for each part.'], cloud: ['Clouds', 'Scalloped white cards on a pink and blue sky.'], boho: ['Arches', 'Muted, dusty pastels with arched headings.'], open: ['Open page', 'Dotted paper with part names in the margin and lots of white space.'], cards: ['Colour cards', 'A bright card for each part, with every question in its own tile.'], chalk: ['Chalkboard', 'Dark green board with chalk lettering. Softer on the eyes in a dim room.'], pastel: ['Pastel', 'Soft, rounded panels with a new pastel colour for each part.'], retro: ['Retro', '1970s stripes in mustard, orange and teal, with chunky borders.'], memphis: ['Memphis', '1980s confetti shapes, bold outlines and bright labels.'], blue: ['Blueprint', 'White lines on blue, like a technical drawing.'], scrap: ['Scrapbook', 'Taped paper on brown card, with sticky-note “Copy this” boxes.'], book: ['Exercise book', 'The original design: grid paper and a red margin.']};
const design = () => DESIGNS[pf.design] ? pf.design : 'pgrid', setDesign = d => { pf.design = d; savePrefs(); };
const PASTELS = ['pgrid', 'pastel', 'water', 'planner', 'picnic', 'cloud', 'boho'], OTHERS = Object.keys(DESIGNS).filter(k => !PASTELS.includes(k));
function designPage() {
  const L = lesson(), T = pf.T, mm = minutes(L, T), ps = L.p.filter(p => mm[p.id]), from = Math.max(0, ps.findIndex(p => p.k === 'teach')), show = ps.slice(from, from + 4);
  $('#main').innerHTML = `${menuBtn}<h1>Choose a lesson design</h1><p class="out">Each picture shows ${fmt(L.t)}. The design you pick is used on the teaching board for every lesson, and you can change it at any time.</p>${((card) => `<div class="picks">${PASTELS.map(card).join('')}</div><details class="more" ${OTHERS.includes(design()) ? 'open' : ''}><summary>Other designs</summary><div class="picks">${OTHERS.map(card).join('')}</div></details>`)(k => { const [n, t] = DESIGNS[k]; return `<div ${k === design() ? 'data-on' : ''}><div class="pv" data-d="${k}" inert><div class="world"><div class="pm"></div><header><h1>${fmt(L.t)}</h1><time>${today()}</time></header>${show.map(p => `<section class="sec" style="--k:var(--${p.k})"><h2>${fmt(p.n)}</h2>${boardHTML(p, T, L, !p.book && tiers(p).length < 2)}</section>`).join('')}</div></div><h2>${n}</h2><p>${t}</p><div class="acts"><button class="${k === design() ? '' : 'go'}" data-use="${k}" ${k === design() ? 'disabled' : ''}>${k === design() ? 'In use' : 'Use this design'}</button><button data-try="${k}">Try it on the board</button></div></div>`; })}`;
  $('.more').ontoggle = pvSize;
  mount($('#main'), L); pvSize();
}
const pvSize = () => $$('.pv').forEach(v => { $('.world', v).style.transform = `scale(${v.clientWidth / 1410})`; v.style.setProperty('--z', v.clientWidth / 1410); });
addEventListener('resize', pvSize);

/* ---------- year page ---------- */
function yearPage() {
  const y = pf.year, ids = inYear(y), tk = taught(), next = ids.find(id => !tk[id]), done = ids.filter(id => tk[id]).length;
  $('#main').innerHTML = `${menuBtn}<div class="yh"><div><h1>Year ${y} mathematics</h1><p>${ids.length} lessons in ${YEARS[y].length} topics. ${done ? done + ' taught.' : 'Tick a lesson once you have taught it.'}</p></div>${next ? `<button data-open="${next}">Next: ${fmt(nameOf(next))}</button>` : ''}</div>
  ${y > 8 ? `<div class="chips" role="group" aria-label="Textbook">${[['both', 'Both textbooks'], ['std', 'Standard textbook'], ['adv', 'Advanced textbook']].map(([k, n]) => `<button data-book="${k}" aria-pressed="${pf.book === k}">${n}</button>`).join('')}</div>` : ''}
  <nav class="jump scroll" aria-label="Topics">${YEARS[y].map(([tp], n) => ids.some(id => ENTRY[id].tp === n) ? `<a href="#topic-${n}" data-to="topic-${n}">${esc(tp)}</a>` : '').join('')}</nav>
  ${YEARS[y].map(([tp], n) => { const L = ids.filter(id => ENTRY[id].tp === n), A = acts(y, n); return L.length ? `<section class="topic" id="topic-${n}"><h2>${esc(tp)}</h2><div class="rows">${L.map(id => { const e = ENTRY[id], rs = refList(e).filter(x => y < 9 || pf.book === 'both' || x.b.endsWith(pf.book === 'adv' ? 'a' : 's')), k = KIND[rs[0].r[1]]; return `<div><input type="checkbox" id="tick-${id}" data-tick="${id}" aria-label="Taught: ${esc(nameOf(id))}" ${tk[id] ? 'checked' : ''}><button data-open="${id}">${fmt(nameOf(id))}<small>${rs.map(x => `${y > 8 && pf.book === 'both' ? (x.b.endsWith('s') ? 'Standard ' : 'Advanced ') : ''}${x.s}`).join(', ')}${k ? ' · ' + k : ''}</small></button></div>`; }).join('')}${A.map(id => `<div><input type="checkbox" id="tick-${id}" data-tick="${id}" aria-label="Taught: ${esc(nameOf(id))}" ${tk[id] ? 'checked' : ''}><button data-open="${id}">${fmt(nameOf(id))}<small>Activity lesson</small></button></div>`).join('')}</div></section>` : ''; }).join('')}
  <p class="small">Lesson order and section numbers follow your CambridgeMATHS NSW textbooks. Years 9 and 10 join matching sections from both books into one lesson.</p>`;
}
const closeMenu = () => $('#side').classList.remove('open');
document.addEventListener('pointerdown', e => { if (!e.target.closest('#side,#menu')) closeMenu(); });
const menuBtn = '<button id="menu">All years and lessons</button>';

/* ---------- plan page ---------- */
function barHTML(L, mm) { return L.p.filter(p => mm[p.id]).map(p => `<a href="#part-${esc(p.id)}" data-jump="${esc(p.id)}"${ENTRY[L.id] && partState(L, p) === 'sug' ? ' class="sg"' : ''} style="flex:${mm[p.id]} 1 0;background:var(--${p.k})" title="${esc(p.n)}: ${mm[p.id]} minutes"><b>${mm[p.id]}</b><span>${fmt(p.n)}</span></a>`).join(''); }
const earlier = (L, p) => ENTRY[L.id] && L.p.slice(0, L.p.indexOf(p)).find(q => q.k === p.k && isOn(L, q, pf.T));
function adjHTML(L, p) {
  const mine = {}; lines(p.x, 99).map(qa).forEach(([n, t]) => mine[n] = t);
  const on = Object.keys(NEEDS).filter(n => pf.needs.includes(n));
  const other = Object.keys(mine).filter(n => !NEEDS[n]), same = earlier(L, p);
  if (same && on.length) return `<div class="adj"><h3>Adjustments</h3><p>Keep the same supports as in ${fmt(same.n)}.</p>${Object.keys(mine).length ? `<dl>${Object.keys(mine).filter(n => other.includes(n) || on.includes(n)).map(n => `<dt>${esc(n)}</dt><dd>${fmt(mine[n])}</dd>`).join('')}</dl>` : ''}</div>`;
  if (!on.length && !other.length) return `<div class="adj"><h3>Adjustments</h3><p>Choose learning needs above to see what to change in this part.</p></div>`;
  return `<div class="adj"><h3>Adjustments</h3><dl>${on.map(n => `<dt>${esc(n)}</dt><dd>${mine[n] ? `${fmt(mine[n])} ` : ''}${esc(NEEDS[n][p.k] || '')}</dd>`).join('')}${other.map(n => `<dt>${esc(n)}</dt><dd>${fmt(mine[n])}</dd>`).join('')}</dl></div>`;
}
function partsHTML(L, T) {
  const mm = minutes(L, T); let at = 0;
  return L.p.filter(p => mm[p.id]).map(p => { const m = mm[p.id], s = at; at += m;
    const later = ['q1', 'q2', 'q3'].reduce((n, k) => n + parse(p[k]).filter(x => x[0] > T).length, 0);
    const p0 = p; if (p.act || p.see) p = {...p, m};
    return `<section class="ph" id="part-${esc(p.id)}" style="--k:var(--${p.k})"><div class="mins"><b>${m}</b><span>minutes</span><span>${clock(s)} to ${clock(at)}</span><div class="step"><button data-less="${esc(p.id)}" aria-label="One minute less for ${esc(p.n)}">−</button><button data-more="${esc(p.id)}" aria-label="One minute more for ${esc(p.n)}">+</button></div></div>
    <div><span class="tag">${KINDS[p.k]}</span><h2>${fmt(p.n)}</h2>${list(p.d, T)}${later ? `<p class="later">${later} more question${later > 1 ? 's' : ''} appear${later > 1 ? '' : 's'} in a longer lesson. Use ${later > 1 ? 'them' : 'it'} for homework or early finishers.</p>` : ''}${optBar(L, p0)}</div>${adjHTML(L, p0)}
    ${p.act && ENTRY[L.id] ? actBar(L, p) : ''}${p.see ? seeBar(L, p) : ''}${p.act || p.see || p.o || p.w || p.s || (p.book && ENTRY[L.id]) || tiers(p).length ? `<div class="paper">${boardHTML(p, T, L)}</div>` : ''}</section>`; }).join('');
}
function skipped(L, T) { const s = L.p.filter(p => p.from > T && !(ENTRY[L.id] && optOf(p))), need = L.p.filter(p => isOn(L, p, T)).reduce((n, p) => n + (p.lock || p.a), 0); if (ENTRY[L.id] && need > T) return `<b>This is a lot for ${T} minutes.</b> These parts need about ${need} minutes. Remove one, or make the lesson longer.`; return s.length ? `At ${T} minutes this lesson leaves out: ${s.map(p => `${esc(p.n)} (returns at ${p.from} minutes)`).join(', ')}.` : ''; }
function timeUpdate() {
  const L = lesson(), T = pf.T; $('#len').textContent = T; $('#bar').innerHTML = barHTML(L, minutes(L, T)); $('#skip').innerHTML = skipped(L, T);
  $('#unlock').hidden = !L.p.some(p => p.lock); const inc = $('#inc'); if (inc) inc.innerHTML = incHTML(L); const host = $('#parts'); if (host) { host.innerHTML = partsHTML(L, T); mount(host, L); }
}
function trail(L) { const y = yearOf(L.id); if (!y) return '<p class="trail">My lessons</p>'; const e = ENTRY[L.id], n = e ? e.tp : ACTIVITY[L.id][1]; return `<p class="trail"><button data-year="${y}">Year ${y}</button> <span>${esc(YEARS[y][n][0])}</span>${e ? ` <span>${refList(e).map(x => `${y > 8 ? (x.b.endsWith('s') ? 'Standard' : 'Advanced') : 'Textbook'} ${x.s}, p. ${x.r[0]}`).join(' · ')}</span>` : ''}</p>`; }
function around(L) { const e = ENTRY[L.id]; if (!e) return ''; const o = inYear(e.y), i = o.indexOf(L.id), p = o[i - 1], n = o[i + 1], same = [7, 8, 9, 10].filter(y => y !== e.y).map(y => `y${y}-${e.c.replace(/\./g, '-')}`).filter(id => ENTRY[id]); return `<nav class="near">${p ? `<button data-open="${p}"><small>Previous</small>${fmt(nameOf(p))}</button>` : '<span></span>'}${n ? `<button data-open="${n}"><small>Next</small>${fmt(nameOf(n))}</button>` : ''}</nav>${same.length ? `<p class="small">Same idea in: ${same.map(id => `<button class="lk" data-open="${id}">Year ${ENTRY[id].y}</button>`).join(' ')}</p>` : ''}`; }
function plan() {
  const L = lesson(), [fa, code, sum] = syl(L);
  $('#main').innerHTML = `${menuBtn}<div class="head"><div>${trail(L)}<h1>${fmt(L.t)}</h1><p class="out"><b>${esc(code)}</b> ${esc(sum)}. <span class="small">${esc(SYL[L.st].name)}, ${esc(fa)}, ${esc(L.yr)}</span></p></div><div class="acts"><button id="tick" aria-pressed="${!!taught()[L.id]}">${taught()[L.id] ? 'Taught' : 'Mark as taught'}</button><button class="go" id="goTeach">Teach this lesson</button><button id="look">Design</button><button id="edit" aria-pressed="${ui.edit}">${ui.edit ? 'Finish editing' : 'Edit'}</button></div></div>
  <section class="time" aria-label="Lesson length"><div class="top"><output><span id="len">${pf.T}</span> <small>min</small></output><div class="sl"><input type="range" id="T" min="40" max="80" step="5" value="${pf.T}" aria-label="Lesson length in minutes"><div class="ends"><span>40</span><span>50</span><span>60</span><span>70</span><span>80</span></div></div><label>Starts at<input type="time" id="start" value="${esc(pf.start)}"></label></div><div class="bar" id="bar"></div><p class="later" id="skip" aria-live="polite"></p>${ENTRY[L.id] ? '<div class="inc" id="inc"></div>' : ''}<button id="unlock" hidden style="margin-top:8px">Reset part times</button></section>
  ${ui.edit ? editor(L) : `<section class="needs"><h2>Who is in this class?</h2><div class="chips">${Object.keys(NEEDS).map(n => `<button data-need="${esc(n)}" aria-pressed="${pf.needs.includes(n)}">${esc(n)}</button>`).join('')}</div></section>
  <section class="info"><div><h3>We are learning to</h3>${list(L.li, 99)}</div><div><h3>Success looks like</h3>${list(`${icanOf(L) ? 'I can ' + icanOf(L) + '\n' : ''}${L.sc || ''}`, 99)}</div><div><h3>Working mathematically (MAO-WM-01)</h3>${list(L.wm, 99)}</div><div><h3>Resources</h3>${list(L.res, 99)}</div></section>
  <div id="parts"></div>${ENTRY[L.id] ? '<div class="acts more-act"><button id="moreAct">Add another activity</button></div>' : ''}${around(L)}
  <section class="info" style="border-bottom:0"><div ${lines(L.v, 99).length ? '' : 'hidden'}><h3>Key words</h3><ul>${lines(L.v, 99).map(qa).map(([w, d]) => `<li><b>${fmt(w)}</b>: ${fmt(d)}</li>`).join('') || '<li>Add key words with Edit</li>'}</ul></div>
  <div><h3>Download</h3><label class="shl" for="shd">Word worksheet design</label><select id="shd">${[['classic', 'Classic: black headings'], ['pastel', 'Minimal pastel'], ['lines', 'Numbered navy'], ['blocks', 'Colour blocks']].map(([k, n]) => `<option value="${k}" ${(pf.sheet || 'classic') === k ? 'selected' : ''}>${n}</option>`).join('')}</select><div class="acts"><button id="pdfNotes">Lesson notes (PDF)</button>${ENTRY[L.id] ? '<button data-sheetpdf="student">Student worksheet (PDF)</button><button data-sheetpdf="teacher">Teacher copy (PDF)</button>' : ''}<button data-doc="student">Student worksheet (Word)</button><button data-doc="teacher">Teacher copy (Word)</button>${ENTRY[L.id] ? '<button data-doc="act:exercise">Exercise questions</button>' : ''}<button data-doc="plan">Lesson plan</button></div><p class="small" style="margin-top:8px">The PDF is for students who missed the lesson, and includes anything you wrote on the board. Worksheet PDFs are four full pages in the classic design, with maths set in LaTeX and a different mix of activities for each lesson. Low vision prints longer, at 18 point. Word files use the design chosen above, so you can edit them. Files match the length and needs chosen above. Low vision gives 18-point print. Reading and dyslexia gives wider spacing.</p></div>
  <div><h3>After the lesson</h3><textarea id="refl" aria-label="Reflection" placeholder="What worked, and what to change next time. Leave student names out.">${esc(L.refl)}</textarea></div></section>
  <p class="small">Outcomes follow the <a href="${NESA}" target="_blank" rel="noopener">NESA Mathematics K–10 Syllabus (2022)</a>. Wording is shortened here, so copy official wording from NESA for registered programs. Learning adjustments are general teaching suggestions. Follow each student’s own plan first.</p>`}`;
  timeUpdate();
}
const AREA = (k, label, v, pid) => `<label>${label}<textarea data-f="${k}" ${pid ? `data-p="${esc(pid)}"` : ''}>${esc(v)}</textarea></label>`;
function editor(L) {
  const seed = !L.id.startsWith('my-');
  return `<div class="help"><b>One idea per line.</b> Questions are written “question :: answer”. Start a line with 60+| to use it only in lessons of 60 minutes or longer. For maths, type *x* for italic, {1/2} for a fraction and x^2 for a power. Changes save as you type.</div>
  <div class="ed"><label>Lesson title<input data-f="t" value="${esc(L.t)}"></label><label>Year group<input data-f="yr" value="${esc(L.yr)}"></label>${AREA('li', 'We are learning to', L.li)}<label>I can (finish the sentence)<input data-f="ic" value="${esc(icanOf(L))}"></label>${AREA('sc', 'More success criteria', L.sc)}${AREA('wm', 'Working mathematically', L.wm)}${AREA('res', 'Resources', L.res)}${AREA('v', 'Key words (word :: definition)', L.v)}</div>
  ${L.p.map((p, i) => `<section class="ph" style="--k:var(--${p.k})"><div class="mins"><b style="font-size:24px">Part ${i + 1}</b><div class="step"><button data-up="${i}" aria-label="Move up" ${i ? '' : 'disabled'}>↑</button><button data-down="${i}" aria-label="Move down" ${i < L.p.length - 1 ? '' : 'disabled'}>↓</button></div></div><div class="ed"><label>Name<input data-f="n" data-p="${esc(p.id)}" value="${esc(p.n)}"></label>
  <label>Type<select data-f="k" data-p="${esc(p.id)}" style="display:block;height:44px;border:1.5px solid var(--rule);border-radius:8px;background:var(--bg);padding:0 10px">${Object.entries(KINDS).map(([k, n]) => `<option value="${k}" ${k === p.k ? 'selected' : ''}>${n}</option>`).join('')}</select></label>
  <label class="ck"><input type="checkbox" data-cp="${esc(p.id)}" ${copies(p) ? 'checked' : ''}> Put the board notes in a “Copy this” box</label>${AREA('d', 'What happens', p.d, p.id)}${AREA('o', 'On the board (start a line with = for a formula box)', p.o, p.id)}${'s' in p ? AREA('s', 'Worked example: question first, then one step per line (step :: why)', p.s, p.id) : ''}${AREA('q1', 'Questions: Start here', p.q1, p.id)}${AREA('q2', 'Questions: Keep going (for Exercise questions, type them here)', p.q2, p.id)}${AREA('q3', 'Questions: Go further', p.q3, p.id)}${AREA('x', 'Adjustments for this part (need :: what to do)', p.x, p.id)}
  <button data-cut="${esc(p.id)}" style="margin-top:12px">Remove this part</button></div></section>`).join('')}
  <div class="acts" style="margin-top:22px"><button id="addPart">Add a part</button><button id="dup">Make a copy of this lesson</button><button id="wipe">${seed ? 'Undo all my changes' : 'Delete this lesson'}</button><button class="go" id="edit2">Finish editing</button></div>`;
}
const twice = (b, f) => { if (b.dataset.sure) f(); else { b.dataset.sure = 1; b.dataset.was = b.textContent; b.textContent = 'Tap again to confirm'; setTimeout(() => { delete b.dataset.sure; b.textContent = b.dataset.was; }, 4000); } };

/* ---------- syllabus page ---------- */
function sylPage() {
  $('#main').innerHTML = `${menuBtn}<h1>Start from the syllabus</h1><p class="out">Pick a focus area to open a ready lesson or plan a new one. Codes follow the <a href="${NESA}" target="_blank" rel="noopener">NESA Mathematics K–10 Syllabus (2022)</a>. Descriptions are shortened.</p><input class="find" id="find" type="search" placeholder="Search topic or outcome code" aria-label="Search topic or outcome code" value="${esc(ui.find)}"><div id="sylist"></div>`; sylList();
}
function sylList() {
  const f = ui.find.toLowerCase(), all = Object.values(ENTRY);
  $('#sylist').innerHTML = Object.entries(SYL).map(([k, s]) => { const it = s.items.map((x, i) => [x, i]).filter(([x]) => x.join(' ').toLowerCase().includes(f)); return it.length ? `<h2 class="syh" style="--t:${COL[k]}">${s.name} <span class="small">${s.sub}</span></h2><div class="syl">${it.map(([x, i]) => { const have = all.filter(l => BANKS[l.c].code === x[1]); return `<div><h3>${esc(x[0])}</h3><p><b>${x[1]}</b> ${esc(x[2])}</p><p class="small">${esc(x[3])}</p>${have.length ? `<details><summary>${have.length} ready lesson${have.length > 1 ? 's' : ''}</summary>${have.map(l => `<button class="lk" data-open="${l.id}">Year ${l.y}: ${fmt(nameOf(l.id))}</button>`).join('')}</details>` : ''}<button data-new="${k}:${i}">Plan a new lesson</button></div>`; }).join('')}</div>` : ''; }).join('') || '<p style="margin-top:20px">Nothing matches that search.</p>';
}
function render() { side(); ui.view === 'plan' ? plan() : ui.view === 'year' ? yearPage() : ui.view === 'design' ? designPage() : sylPage(); }
const setTaught = (id, on) => { const t = {...taught()}; if (on) { const d = new Date(); t[id] = `${d.getDate()}/${d.getMonth() + 1}/${d.getFullYear() % 100}`; } else delete t[id]; put('taught', t); };
const newId = () => 'my-' + Date.now().toString(36);

const main = $('#main');
main.addEventListener('input', e => { const t = e.target, L = lesson();
  if (t.id === 'T') { pf.T = +t.value; savePrefs(); timeUpdate(); }
  else if (t.id === 'find') { ui.find = t.value; sylList(); }
  else if (t.id === 'refl') { const l = own(L); l.refl = t.value; put(l.id, l); }
  else if (t.dataset.f) { const l = own(L), o = t.dataset.p ? l.p.find(p => p.id === t.dataset.p) : l; o[t.dataset.f] = t.value; put(l.id, l); if ('nk'.includes(t.dataset.f)) timeUpdate(); if (t.dataset.f === 't') { $('h1', main).innerHTML = fmt(t.value); side(); } }
});
main.addEventListener('change', e => { const ds = e.target.dataset; if (e.target.id === 'sugOn') { pf.sug = e.target.checked; savePrefs(); timeUpdate(); $('#sugOn')?.focus({preventScroll: true}); return; } if (ds.swap) { const v = e.target.value; if (!v) return; let L = lesson(), to = v; const p = L.p.find(q => q.id === ds.swap); if (v.startsWith('act:')) { const k = v.slice(4); to = p.act ? p.id : 'k'; L = own(L); Object.assign(L.p.find(q => q.id === to), {act: k, n: ACTS[k][0], d: ACTS[k][3]}); put(L.id, L); } setUse(L.id, to === p.id ? {[to]: 1} : {[p.id]: 0, [to]: 1}); timeUpdate(); $('#part-' + to)?.scrollIntoView({block: 'center'}); toast(`${p.n} swapped for ${lesson().p.find(q => q.id === to).n}.`); return; } if (ds.see) { const l = own(lesson()), p = l.p.find(p => p.id === ds.see); p.alt = +e.target.value; p.n = seeName(techOf(l)[p.alt]); put(l.id, l); timeUpdate(); return; } if (e.target.dataset.act) { const l = own(lesson()), p = l.p.find(p => p.id === e.target.dataset.act), k = e.target.value; Object.assign(p, {act: k, n: ACTS[k][0], d: ACTS[k][3]}); put(l.id, l); timeUpdate(); return; } if (e.target.dataset.cp) { const l = own(lesson()); l.p.find(p => p.id === e.target.dataset.cp).cp = e.target.checked; put(l.id, l); return; } if (e.target.dataset.tick) { setTaught(e.target.dataset.tick, e.target.checked); side(); return; } if (e.target.id === 'start' && e.target.value) { pf.start = e.target.value; savePrefs(); timeUpdate(); } });
main.addEventListener('click', e => {
  const to = e.target.closest('[data-to]'); if (to) { e.preventDefault(); document.getElementById(to.dataset.to)?.scrollIntoView({behavior: 'smooth'}); return; }
  const j = e.target.closest('[data-jump]'); if (j) { e.preventDefault(); document.getElementById('part-' + j.dataset.jump)?.scrollIntoView({behavior: 'smooth'}); return; }
  const b = e.target.closest('button'); if (!b) return; const d = b.dataset, L = lesson();
  if (b.id === 'menu') $('#side').classList.toggle('open');
  else if (b.id === 'goTeach') teach();
  else if (b.id === 'edit' || b.id === 'edit2') { ui.edit = !ui.edit; plan(); if (b.id === 'edit2') scrollTo(0, 0); }
  else if (d.need) { pf.needs = pf.needs.includes(d.need) ? pf.needs.filter(n => n !== d.need) : [...pf.needs, d.need]; savePrefs(); b.setAttribute('aria-pressed', pf.needs.includes(d.need)); timeUpdate(); }
  else if (d.less || d.more) { const id = d.less || d.more, l = own(L), mm = minutes(l, pf.T), p = l.p.find(p => p.id === id), want = mm[id] + (d.more ? 1 : -1), others = l.p.filter(q => mm[q.id] && q !== p);
    if (want < 2 || pf.T - want - others.reduce((s, q) => s + (q.lock || 2), 0) < 0 || !others.some(q => !q.lock)) return toast(want < 2 ? 'Two minutes is the shortest a part can be.' : 'No time left to borrow. Reset part times to start again.');
    p.lock = want; put(l.id, l); timeUpdate(); $(`[data-${d.more ? 'more' : 'less'}="${CSS.escape(id)}"]`)?.focus({preventScroll: true}); }
  else if (b.id === 'unlock') { const l = own(L); l.p.forEach(p => delete p.lock); put(l.id, l); timeUpdate(); }
  else if (d.sheetpdf) makeSheetPDF(L, d.sheetpdf, b);
  else if (d.doc) makeDoc(L, d.doc, b);
  else if (d.open) openLesson(d.open);
  else if (d.year) { pf.year = +d.year; ui.view = 'year'; ui.edit = false; render(); scrollTo(0, 0); }
  else if (d.use) { setDesign(d.use); designPage(); toast(`${DESIGNS[d.use][0]} is now used for every lesson.`); }
  else if (d.try) { teach(); setLook(d.try); apply(); }
  else if (b.id === 'pdfNotes') askPDF(false);
  else if (d.actdoc) makeDoc(lesson(), 'act:' + d.actdoc, b);
  else if (d.opt) { const p = L.p.find(p => p.id === d.opt); setUse(L.id, {[d.opt]: inUse(L, p) ? 0 : 1}); timeUpdate(); $(`[data-opt="${d.opt}"]`)?.focus({preventScroll: true}); }
  else if (d.keep) { const p = L.p.find(p => p.id === d.keep); setUse(L.id, {[p.id]: 1}); timeUpdate(); toast(`${p.n} kept in this lesson.`); $(`[data-swap="${CSS.escape(p.id)}"]`)?.focus({preventScroll: true}); }
  else if (d.drop) { const p = L.p.find(p => p.id === d.drop); if (extraAct(p)) { const l = own(L); l.p = l.p.filter(q => q.id !== p.id); put(l.id, l); } else setUse(L.id, {[p.id]: 0}); timeUpdate(); toast(`${p.n} removed. The other parts are now longer.`); }
  else if (b.id === 'optAll') { pf.opt = L.p.filter(p => OPT[p.id] && inUse(L, p)).map(p => p.id); pf.sug = false; savePrefs(); timeUpdate(); toast(pf.opt.length ? `Every lesson now starts with: ${pf.opt.map(k => OPT[k]).join(', ')}.` : 'Every lesson now starts with the five main parts only.'); }
  else if (b.id === 'moreAct' && L.p.some(p => p.id === 'k' && !inUse(L, p))) { setUse(L.id, {k: 1}); timeUpdate(); $('#part-k')?.scrollIntoView({block: 'start'}); toast('Class activity added. Other parts are now shorter.'); }
  else if (b.id === 'moreAct') { const l = own(lesson()), used = l.p.map(p => p.act), k = ACTROT.find(a => !used.includes(a) && (a !== 'explore' || hasTech(l))) || 'quiz', i = l.p.map(p => !!p.act).lastIndexOf(true); let n = 2; while (l.p.some(p => p.id === 'k' + n)) n++; l.p.splice(i < 0 ? 4 : i + 1, 0, actPart(k, 'k' + n)); put(l.id, l); render(); $(`#part-k${n}`)?.scrollIntoView({block: 'start'}); toast(`${ACTS[k][0]} added. Other parts are now shorter.`); }
  else if (b.id === 'look') { ui.view = 'design'; ui.edit = false; render(); scrollTo(0, 0); }
  else if (d.book) { pf.book = d.book; savePrefs(); render(); }
  else if (b.id === 'tick') { setTaught(L.id, !taught()[L.id]); b.setAttribute('aria-pressed', !!taught()[L.id]); b.textContent = taught()[L.id] ? 'Taught' : 'Mark as taught'; side(); }
  else if (d.new) { const [st, i] = d.new.split(':'), l = blank(newId(), st, +i); put(l.id, l); ui.id = l.id; ui.view = 'plan'; ui.edit = true; render(); scrollTo(0, 0); }
  else if (d.up || d.down) { const l = own(L), i = +(d.up || d.down), k = i + (d.up ? -1 : 1); [l.p[i], l.p[k]] = [l.p[k], l.p[i]]; put(l.id, l); keep(plan); }
  else if (d.cut) twice(b, () => { const l = own(L); if (l.p.length < 2) return toast('A lesson needs at least one part.'); l.p = l.p.filter(p => p.id !== d.cut); put(l.id, l); keep(plan); });
  else if (b.id === 'addPart') { const l = own(L); l.p.push({id: 'n' + Date.now().toString(36), n: 'New part', k: 'talk', a: 6, b: 12, d: '', o: '', q2: '', x: ''}); put(l.id, l); keep(plan); }
  else if (b.id === 'dup') { const l = JSON.parse(JSON.stringify(L)); l.p = l.p.filter(p => inUse(L, p)); l.id = newId(); l.t += ' (copy)'; put(l.id, l); ui.id = l.id; render(); scrollTo(0, 0); toast('You are now editing the copy.'); }
  else if (b.id === 'wipe') twice(b, () => { const seed = !L.id.startsWith('my-'); put(L.id, null); ui.edit = false; if (!seed) ui.view = 'year'; render(); scrollTo(0, 0); });
});
const keep = f => { const y = scrollY; f(); scrollTo(0, y); };


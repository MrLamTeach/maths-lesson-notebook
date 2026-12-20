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
const copies = p => p.cp ?? p.k === 'teach';
const copyBox = (p, h) => h && copies(p) ? `<div class="copy"><div class="ct">Copy this</div>${h}</div>` : h;
const boardHTML = (p, T, L, w) => p.see ? `${oHTML(p, T)}${seeHTML(L, p)}${qHTML(p, T, w)}` : p.act ? `${oHTML(p, T)}${actHTML(L, p)}${qHTML(p, T, w)}` : `<div class="bd${p.w && lines(p.o, T).length ? ' two' : ''}"><div class="lines">${copyBox(p, oHTML(p, T))}</div>${p.w ? `<div data-w="${esc(p.w)}" class="w"></div>` : ''}</div>${copyBox(p, sHTML(p))}${p.book ? `${exHTML(L)}${w === undefined ? qHTML(p, T) : tqHTML(p)}${exAns(L)}${bookHTML(L)}` : qHTML(p, T, w)}`;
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
function barHTML(L, mm) { return L.p.filter(p => mm[p.id]).map(p => `<a href="#part-${esc(p.id)}" data-jump="${esc(p.id)}" style="flex:${mm[p.id]} 1 0;background:var(--${p.k})" title="${esc(p.n)}: ${mm[p.id]} minutes"><b>${mm[p.id]}</b><span>${fmt(p.n)}</span></a>`).join(''); }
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
  ${ENTRY[L.id] ? `<section class="info watch"><div><h3>Videos, simulations and Desmos</h3>${linksHTML(L)}<p class="small">These open in a new tab. Preview each one before class and check that your school network allows it.</p></div></section>` : ''}<div id="parts"></div>${ENTRY[L.id] ? '<div class="acts more-act"><button id="moreAct">Add another activity</button></div>' : ''}${around(L)}
  <section class="info" style="border-bottom:0"><div ${lines(L.v, 99).length ? '' : 'hidden'}><h3>Key words</h3><ul>${lines(L.v, 99).map(qa).map(([w, d]) => `<li><b>${fmt(w)}</b>: ${fmt(d)}</li>`).join('') || '<li>Add key words with Edit</li>'}</ul></div>
  <div><h3>Download</h3><label class="shl" for="shd">Worksheet design</label><select id="shd">${[['classic', 'Classic: black headings'], ['pastel', 'Minimal pastel'], ['lines', 'Numbered navy'], ['blocks', 'Colour blocks']].map(([k, n]) => `<option value="${k}" ${(pf.sheet || 'classic') === k ? 'selected' : ''}>${n}</option>`).join('')}</select><div class="acts"><button id="pdfNotes">Lesson notes (PDF)</button><button data-doc="student">Student worksheet</button><button data-doc="teacher">Teacher copy with answers</button>${ENTRY[L.id] ? '<button data-doc="act:exercise">Exercise questions</button>' : ''}<button data-doc="plan">Lesson plan</button></div><p class="small" style="margin-top:8px">The PDF is for students who missed the lesson, and includes anything you wrote on the board. The rest are Word files. Files match the length and needs chosen above. Low vision gives 18-point print. Reading and dyslexia gives wider spacing.</p></div>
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

/* ---------- teaching board: one endless whiteboard, every lesson part on the same sheet ---------- */
const te = {i: 0, vi: 0, left: 0, run: false, touched: false, tool: '', color: '#d9462f', end: 0, notes: false, x: 0, y: 0, s: 1, hist: []}; let tick, anim, inkOf = {}, boxes = [];
const INK = ['#d9462f', '#2c47c4', '#0b7a75', '#8a5a00'], PW = 1240, WW = 1410, U = PW / 2000; // ink is stored in 2000ths of a part's width
const parts = () => { const L = lesson(), mm = minutes(L, pf.T); return L.p.filter(p => mm[p.id]).map(p => ({...p, m: mm[p.id]})); };
const today = () => { const d = new Date(); return `${d.getDate()}/${d.getMonth() + 1}/${d.getFullYear() % 100}`; };
const leftNow = () => te.run ? Math.round((te.end - Date.now()) / 1000) : te.left;
const secs = () => $$('#world .sec'), board = () => $('#board');
function teach() { Object.assign(te, {i: 0, vi: -1, tool: '', run: false, touched: false, notes: false, hist: []}); te.left = parts()[0].m * 60; $('#teach').hidden = false; document.body.style.overflow = 'hidden'; drawTeach(); clearInterval(tick); tick = setInterval(showClock, 250); board().focus(); }
function leave() { clearInterval(tick); cancelAnimationFrame(anim); te.run = false; $('#teach').hidden = true; document.body.style.overflow = ''; if (document.fullscreenElement) document.exitFullscreen().catch(() => {}); render(); }
function showClock() { const c = $('#tClock'); if (!c) return; const s = leftNow(), a = Math.abs(s); c.textContent = (s < 0 ? '+' : '') + Math.floor(a / 60) + ':' + String(a % 60).padStart(2, '0'); c.classList.toggle('over', s < 0); }
function setTimer(i, go) { te.i = i; te.left = parts()[i].m * 60; te.touched = te.run = !!go; te.end = Date.now() + te.left * 1000; sync(); }
function drawTeach() {
  const L = lesson(), ps = parts(), T = pf.T;
  $('#teach').innerHTML = `<div class="tbar"><button id="tExit">Back to plan</button><nav id="chips" aria-label="Lesson parts">${ps.map((p, i) => `<button data-go="${i}">${fmt(p.n)}</button>`).join('')}</nav><span id="tName"></span><span class="clock" id="tClock" role="timer"></span><button id="tRun"></button><button id="tSwitch" hidden></button><button id="tPlus">+1 min</button><button id="tPdf">PDF</button></div>
  <div id="board" data-d="${design()}" tabindex="0" aria-label="Whiteboard. Drag to move, pinch or use the zoom buttons to zoom."><div id="margin"></div><header id="head" data-d="${design()}"><h1 data-h="t" aria-label="Lesson title"></h1><div data-h="date" aria-label="Date"></div><p><b>We are learning to</b> <span data-h="li" aria-label="Learning intention"></span></p><p><b>I can</b> <span data-h="ic" aria-label="I can statement"></span></p></header><div id="world" class="${pf.wide ? 'wide' : ''}${pf.wk === false ? ' nowk' : ''}"><header><h1 data-h="t" aria-label="Lesson title"></h1><time data-h="date" aria-label="Date"></time></header><div class="li"><p><b>We are learning to</b> <span data-h="li" aria-label="Learning intention"></span></p><p><b>I can</b> <span data-h="ic" aria-label="I can statement"></span></p></div>${ps.map((p, i) => `<section class="sec" data-i="${i}" style="--k:var(--${p.k})"><h2>${fmt(p.n)}</h2>${boardHTML(p, T, L, !p.book && tiers(p).length < 2)}<svg class="ink" aria-hidden="true"></svg></section>`).join('')}</div><aside id="notes" hidden></aside><div id="dmenu" hidden>${[...PASTELS, ...OTHERS].map(k => `<button data-look="${k}" aria-pressed="${k === design()}">${DESIGNS[k][0]}</button>`).join('')}</div><div id="zoom"><button id="tOut" aria-label="Zoom out">−</button><button id="tFit" aria-label="Zoom to page width"></button><button id="tIn" aria-label="Zoom in">+</button></div></div>
  <div class="tbar tools">${[['pen', 'Pen'], ['hi', 'Highlighter'], ['line', 'Line'], ['rub', 'Eraser']].map(([k, n]) => `<button data-tool="${k}">${n}</button>`).join('')}${INK.map((c, i) => `<button class="dot" data-ink="${c}" style="--c:${c}" aria-label="${['Red', 'Blue', 'Teal', 'Brown'][i]} ink"></button>`).join('')}<button id="tUndo">Undo</button><button id="tClear">Clear</button><button id="tBox">Copy box</button><button id="tAll"></button><span class="sp"></span><button id="tDesign">Design</button><button id="tWk">Grids</button><button id="tWide">Wider text</button><button id="tNotes">Notes</button><button id="tFull">Full screen</button></div>`;
  headFields(); textbookRows(); secs().forEach((s, i) => mount(s, L)); stepper();
  inkOf = {}; ps.forEach((p, i) => { inkOf[i] = (getDoc(inkId(i)) || []).slice(); drawInk(i); });
  boxes = (getDoc('box-' + L.id) || []).map(b => ({...b})); boxes.forEach(showBox);
  pointers(); fit(); sync();
}
const inkId = i => `ink-${lesson().id}-${parts()[i].id}`, saveInk = i => put(inkId(i), inkOf[i]);
/* pinned header: click any field to change it */
const icanOf = L => L.ic ?? base(L.id)?.ic ?? '', dateOf = L => L.date || today();
const lower = x => x.replace(/^(\*?)([A-Z])(?![A-Z])/, (_, s, c) => s + c.toLowerCase()), upper = x => x.replace(/^(\*?)([a-z])/, (_, s, c) => s + c.toUpperCase());
const HEAD = {t: [L => L.t, (l, v) => { l.t = v; }], date: [dateOf, (l, v) => { if (v && v !== today()) l.date = v; else delete l.date; }], li: [L => lines(L.li, 99).map(lower).join('; '), (l, v) => { l.li = v.split(/;\s*/).filter(Boolean).map(upper).join('\n'); }], ic: [icanOf, (l, v) => { l.ic = v.replace(/^I can\s+/i, ''); }]};
function headFields() {
  const all = $$('#teach [data-h]'); all.forEach(e => { const [get, set] = HEAD[e.dataset.h], show = () => { e.innerHTML = fmt(get(lesson())); }, plain = () => get(lesson()).replace(/\*/g, ''); let before = '';
    e.contentEditable = 'plaintext-only'; if (e.contentEditable !== 'plaintext-only') e.contentEditable = 'true'; e.setAttribute('role', 'textbox'); e.title = 'Click to edit'; e.spellcheck = false; show();
    e.onfocus = () => { before = plain(); e.textContent = before; }; e.onkeydown = k => { if (k.key === 'Enter') { k.preventDefault(); e.blur(); } if (k.key === 'Escape') { k.stopPropagation(); e.textContent = before; e.blur(); } };
    e.onblur = () => { const v = e.textContent.replace(/\s+/g, ' ').trim(); if (v !== before && (v || e.dataset.h !== 't')) { const l = own(lesson()); set(l, auto(v)); put(l.id, l); } all.forEach(x => { x.innerHTML = fmt(HEAD[x.dataset.h][0](lesson())); }); apply(); }; });
}
/* textbook questions typed straight onto the board */
function textbookRows() {
  const box = $('#world .tq'); if (!box) return; const pid = parts()[+box.closest('.sec').dataset.i].id, rows = () => $$('.tqr', box);
  const save = () => { const l = own(lesson()), v = rows().map(r => r.dataset.raw.trim()).filter(Boolean).map(autoQ).join('\n'), p = l.p.find(p => p.id === pid); if (p.q2 !== v) { p.q2 = v; put(l.id, l); } };
  const make = (x, at) => { const t = document.createElement('div'); t.innerHTML = tqRow(x); const r = t.firstChild; at.after(r); return r; }, draw = r => { const t = document.createElement('div'); t.innerHTML = tqRow(autoQ(r.dataset.raw)); t.firstChild.dataset.raw = r.dataset.raw; r.replaceWith(t.firstChild); };
  const tidy = () => { const R = rows(); R.forEach((r, i) => { if (!r.dataset.raw.trim() && i < R.length - 1) r.remove(); }); const z = rows().at(-1); if (!z || z.dataset.raw.trim()) make('', z || $('h3', box)); };
  box.addEventListener('focusin', e => { const t = e.target.closest('.tqt'); if (t && !t.dataset.on) { t.dataset.on = 1; t.textContent = t.parentElement.dataset.raw; const s = getSelection(); s.selectAllChildren(t); s.collapseToEnd(); } });
  box.addEventListener('input', e => { const t = e.target.closest('.tqt'); if (t) t.parentElement.dataset.raw = t.textContent.replace(/\s+/g, ' '); });
  box.addEventListener('focusout', e => { const t = e.target.closest('.tqt'); if (!t || !t.dataset.on) return; const r = t.parentElement; setTimeout(() => { if (!r.isConnected || r.contains(document.activeElement)) return; draw(r); if (!box.contains(document.activeElement) || !document.activeElement.matches('.tqt')) tidy(); save(); sync(); }); });
  box.addEventListener('keydown', e => { const t = e.target.closest('.tqt'); if (!t) return; if (e.key === 'Enter') { e.preventDefault(); const r = t.parentElement; let n = r.nextElementSibling; if (!t.textContent.trim()) return t.blur(); if (!n?.matches('.tqr') || n.dataset.raw.trim()) n = make('', r); $('.tqt', n).focus({preventScroll: true}); } else if (e.key === 'Escape') { e.stopPropagation(); t.blur(); } });
  box.addEventListener('paste', e => { const t = e.target.closest('.tqt'), x = (e.clipboardData?.getData('text/plain') || '').split(/\r?\n/).map(s => s.trim()).filter(Boolean); if (!t || x.length < 2) return; e.preventDefault(); let r = t.parentElement; r.dataset.raw = ((t.textContent.trim() ? t.textContent.trim() + ' ' : '') + x[0]); t.textContent = r.dataset.raw; x.slice(1).forEach(s => { const n = make('', r); n.dataset.raw = s; r = n; }); t.blur(); rows().forEach(draw); tidy(); save(); });
}
const setLook = d => { board().dataset.d = d; $('#head').dataset.d = d; };
function stepper() { $$('#world .ex').forEach(ex => { ex.querySelectorAll('li').forEach(x => x.classList.add('hid')); const b = document.createElement('button'); b.className = 'tStep'; b.textContent = 'Show next step'; ex.append(b); }); }

/* view: position and zoom */
function fitScale() { return Math.max(.28, Math.min(1.5, board().clientWidth / WW)); }
function fit() { te.s = fitScale(); te.x = (board().clientWidth - WW * te.s) / 2; te.y = 0; apply(); }
function apply() {
  const b = board(); if (!b) return; const {x, y, s} = te, g = 60 * s;
  $('#world').style.transform = `translate(${x}px,${y}px) scale(${s})`; b.style.backgroundSize = `${g}px ${g}px`; b.style.backgroundPosition = `${x}px ${y}px`; b.style.setProperty('--z', s); $('#margin').style.transform = `translateX(${x + 88 * s}px)`;
  const top = $('#world .li'), hd = $('#head'), gone = (top.offsetTop + top.offsetHeight) * s + y < 12; if (!gone && hd.contains(document.activeElement)) document.activeElement.blur(); hd.classList.toggle('on', gone);
  const mid = (b.clientHeight * .4 - y) / s; let v = 0; secs().forEach((e, i) => { if (e.offsetTop <= mid) v = i; });
  $('#tFit').textContent = Math.round(s * 100) + '%'; if (v !== te.vi) { te.vi = v; if (!te.run && !te.touched) return setTimer(v); sync(); }
}
function zoom(k, cx, cy) { const b = board(), s = Math.max(.15, Math.min(4, te.s * k)), q = s / te.s; cx ??= b.clientWidth / 2; cy ??= b.clientHeight / 2; te.x = cx - (cx - te.x) * q; te.y = cy - (cy - te.y) * q; te.s = s; apply(); }
function goPart(i) {
  const e = secs()[i]; if (!e) return; cancelAnimationFrame(anim); const b = board(), w = (b.clientWidth - WW * te.s) / 2, to = {x: w > 0 ? w : Math.min(0, te.x > -600 * te.s ? 0 : te.x), y: i ? $('#head').offsetHeight + (design() === 'book' ? 20 : 20 + 50 * te.s) - e.offsetTop * te.s : 0}, from = {x: te.x, y: te.y}, t0 = performance.now(), D = matchMedia('(prefers-reduced-motion:reduce)').matches ? 1 : 380;
  const f = t => { const k = Math.min(1, Math.max(0, (t - t0) / D)), q = 1 - (1 - k) ** 3; te.x = from.x + (to.x - from.x) * q; te.y = from.y + (to.y - from.y) * q; apply(); if (k < 1) anim = requestAnimationFrame(f); }; anim = requestAnimationFrame(f);
}
function sync() {
  const ps = parts(), v = ps[te.vi] || ps[0], t = ps[te.i];
  $$('#chips button').forEach((b, i) => { const on = i === te.vi; if (on && b.getAttribute('aria-current') !== 'true') { const n = b.parentElement; n.scrollLeft = b.offsetLeft - n.offsetLeft - 60; } b.setAttribute('aria-current', on); });
  $('#tName').textContent = te.vi === te.i ? '' : t.n; $('#tRun').textContent = te.run ? 'Pause' : te.touched ? 'Resume' : 'Start timer';
  const sw = $('#tSwitch'); sw.hidden = te.vi === te.i; sw.textContent = `Time “${v.n}”`;
  $$('[data-tool]').forEach(b => b.setAttribute('aria-pressed', b.dataset.tool === te.tool)); $$('[data-ink]').forEach(b => b.setAttribute('aria-pressed', b.dataset.ink === te.color));
  board().classList.toggle('draw', !!te.tool); $('#tWide').setAttribute('aria-pressed', !!pf.wide); $('#tWk').setAttribute('aria-pressed', pf.wk !== false); $('#tNotes').setAttribute('aria-pressed', te.notes);
  const qs = $$('.q', secs()[te.vi]), st = $$('.ex li.hid', secs()[te.vi]), shut = st.length || qs.some(q => q.getAttribute('aria-expanded') !== 'true'); $('#tAll').textContent = shut || !qs.length ? 'Show answers' : 'Hide answers'; $('#tAll').disabled = !qs.length && !st.length;
  const n = $('#notes'); n.hidden = !te.notes; if (te.notes) n.innerHTML = `<h3>${fmt(v.n)}</h3>${list(v.d, pf.T)}<p class="small" style="margin-top:8px">These show on the projector while open. Student adjustments stay on the plan page.</p>`;
  showClock();
}

/* ink: each stroke belongs to the part it was drawn beside, and can run off in any direction */
function drawInk(i) { const s = $('.ink', secs()[i]); if (s) s.innerHTML = inkOf[i].map(k => { let d = ''; for (let j = 0; j < k.p.length; j += 2) d += `${(k.p[j] * U).toFixed(1)},${(k.p[j + 1] * U).toFixed(1)} `; return `<polyline points="${d}" fill="none" stroke="var(--i${Math.max(0, INK.indexOf(k.c))})" stroke-width="${k.h ? 26 : 4.5}" stroke-opacity="${k.h ? .32 : 1}" stroke-linecap="round" stroke-linejoin="round"/>`; }).join(''); }
const worldAt = e => { const r = board().getBoundingClientRect(); return [(e.clientX - r.left - te.x) / te.s, (e.clientY - r.top - te.y) / te.s]; };
const secAt = wy => { let v = 0; secs().forEach((e, i) => { if (e.offsetTop <= wy) v = i; }); return v; };
const inSec = (i, wx, wy) => { const e = secs()[i]; return [Math.round((wx - e.offsetLeft) / U), Math.round((wy - e.offsetTop) / U)]; };
function rub(wx, wy) { const hit = []; secs().forEach((_, i) => { const [x, y] = inSec(i, wx, wy), n = inkOf[i].length; if (!n) return; inkOf[i] = inkOf[i].filter(k => { for (let a = 0; a < k.p.length; a += 2) { const b = Math.min(a + 2, k.p.length - 2), dx = k.p[b] - k.p[a], dy = k.p[b + 1] - k.p[a + 1], t = Math.max(0, Math.min(1, ((x - k.p[a]) * dx + (y - k.p[a + 1]) * dy) / (dx * dx + dy * dy || 1))); if (Math.hypot(k.p[a] + t * dx - x, k.p[a + 1] + t * dy - y) < 16 / te.s) return false; } return true; }); if (inkOf[i].length !== n) { drawInk(i); hit.push(i); } }); return hit; }
function pointers() {
  const b = board(), P = new Map(); let mode = '', cur, si, last, pinch, dirty = new Set(), moved = false;
  const two = () => { const [p, q] = [...P.values()], r = b.getBoundingClientRect(); return {d: Math.hypot(p[0] - q[0], p[1] - q[1]) || 1, x: (p[0] + q[0]) / 2 - r.left, y: (p[1] + q[1]) / 2 - r.top}; };
  b.addEventListener('pointerdown', e => {
    moved = false; if (e.target.closest('#notes,#zoom,#dmenu,#head,input,textarea,[contenteditable],.mybox')) return; cancelAnimationFrame(anim);
    P.set(e.pointerId, [e.clientX, e.clientY]);
    if (P.size === 2) { if (mode === 'ink' && cur) { inkOf[si].pop(); te.hist.pop(); drawInk(si); } cur = null; mode = 'pinch'; pinch = two(); moved = true; P.forEach((_, id) => { try { b.setPointerCapture(id); } catch {} }); return; }
    if (P.size > 2) return; last = [e.clientX, e.clientY];
    if (te.tool && e.button !== 1) { e.preventDefault(); try { b.setPointerCapture(e.pointerId); } catch {} const [wx, wy] = worldAt(e);
      if (te.tool === 'rub') { mode = 'rub'; rub(wx, wy).forEach(i => dirty.add(i)); return; }
      mode = 'ink'; si = secAt(wy); const a = inSec(si, wx, wy); cur = {c: te.color, p: [...a, ...a]}; if (te.tool === 'hi') cur.h = 1; inkOf[si].push(cur); te.hist.push(si); drawInk(si); }
    else mode = 'press';
  });
  b.addEventListener('pointermove', e => {
    if (!P.has(e.pointerId)) return; P.set(e.pointerId, [e.clientX, e.clientY]);
    if (mode === 'pinch' && P.size === 2) { const n = two(); te.x += n.x - pinch.x; te.y += n.y - pinch.y; zoom(n.d / pinch.d, n.x, n.y); pinch = n; return; }
    const dx = e.clientX - last[0], dy = e.clientY - last[1];
    if (mode === 'press' && Math.hypot(dx, dy) > 6) { mode = 'pan'; moved = true; try { b.setPointerCapture(e.pointerId); } catch {} b.classList.add('grab'); }
    if (mode === 'pan') { te.x += dx; te.y += dy; last = [e.clientX, e.clientY]; apply(); return; }
    const [wx, wy] = worldAt(e); if (mode === 'rub') return rub(wx, wy).forEach(i => dirty.add(i));
    if (mode !== 'ink' || !cur) return; const [x, y] = inSec(si, wx, wy);
    if (te.tool === 'line') { let X = x, Y = y; const ax = x - cur.p[0], ay = y - cur.p[1]; if (Math.abs(ay) < Math.abs(ax) * .06) Y = cur.p[1]; else if (Math.abs(ax) < Math.abs(ay) * .06) X = cur.p[0]; cur.p.splice(2, 2, X, Y); }
    else if (Math.hypot(x - cur.p.at(-2), y - cur.p.at(-1)) > 3) cur.p.push(x, y); drawInk(si);
  });
  const up = e => { if (!P.delete(e.pointerId)) return; b.classList.remove('grab'); if (mode === 'ink' && cur) saveInk(si); if (dirty.size) { dirty.forEach(saveInk); dirty.clear(); } cur = null; mode = P.size ? 'wait' : ''; };
  b.addEventListener('pointerup', up); b.addEventListener('pointercancel', up);
  b.addEventListener('click', e => { if (moved) { e.stopPropagation(); e.preventDefault(); moved = false; } }, true);
  b.addEventListener('wheel', e => { if (e.target.closest('#notes')) return; e.preventDefault(); cancelAnimationFrame(anim); const r = b.getBoundingClientRect(), u = e.deltaMode ? 30 : 1; if (e.ctrlKey || e.metaKey) zoom(Math.exp(-Math.max(-60, Math.min(60, e.deltaY * u)) * .01), e.clientX - r.left, e.clientY - r.top); else { te.x -= (e.shiftKey && !e.deltaX ? e.deltaY : e.deltaX) * u; te.y -= (e.shiftKey && !e.deltaX ? 0 : e.deltaY) * u; apply(); } }, {passive: false});
  // keyboard focus can scroll the box itself; keep the view in our hands
  b.addEventListener('scroll', () => { te.x -= b.scrollLeft; te.y -= b.scrollTop; b.scrollLeft = b.scrollTop = 0; apply(); });
}

/* extra “Copy this” boxes the teacher adds while teaching */
const saveBoxes = () => put('box-' + lesson().id, boxes);
function showBox(o) {
  const ps = parts(), i = ps.findIndex(p => p.id === o.p); if (i < 0) return; const d = document.createElement('div'); d.className = 'copy mybox'; d.style.left = o.x + 'px'; d.style.top = o.y + 'px';
  d.innerHTML = '<div class="ct" title="Drag to move">Copy this</div><button class="bx" aria-label="Delete this box">×</button><div class="bt" contenteditable="plaintext-only" role="textbox" aria-multiline="true" aria-label="Copy box text"></div>';
  const t = $('.bt', d), h = $('.ct', d); const pretty = () => { t.innerHTML = o.t.trim() ? o.t.trim().split('\n').map(x => fmt(auto(x)) || '<br>').join('<br>') : ''; }; pretty(); t.onfocus = () => { t.textContent = o.t; }; t.onblur = pretty; t.oninput = () => { o.t = t.innerText; saveBoxes(); };
  $('.bx', d).onclick = () => { boxes = boxes.filter(x => x !== o); d.remove(); saveBoxes(); };
  let at = null; h.onpointerdown = e => { at = [e.clientX, e.clientY, o.x, o.y]; h.setPointerCapture(e.pointerId); }; h.onpointermove = e => { if (!at) return; o.x = Math.round(at[2] + (e.clientX - at[0]) / te.s); o.y = Math.round(at[3] + (e.clientY - at[1]) / te.s); d.style.left = o.x + 'px'; d.style.top = o.y + 'px'; }; h.onpointerup = h.onpointercancel = () => { if (at) { at = null; saveBoxes(); } };
  secs()[i].append(d); return t;
}
function addBox() { te.tool = ''; const b = board(), wx = (b.clientWidth * .5 - te.x) / te.s, wy = (b.clientHeight * .45 - te.y) / te.s, i = secAt(wy), e = secs()[i], o = {id: Date.now().toString(36), p: parts()[i].id, x: Math.round(wx - e.offsetLeft - 220), y: Math.round(wy - e.offsetTop), t: ''}; boxes.push(o); saveBoxes(); sync(); showBox(o).focus({preventScroll: true}); }

$('#teach').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
  if (b.id !== 'tDesign') $('#dmenu').hidden = true;
  if (d.look) { setDesign(d.look); const i = te.vi; setLook(d.look); $$('#dmenu button').forEach(x => x.setAttribute('aria-pressed', x === b)); apply(); goPart(i); return; }
  if (d.go) return goPart(+d.go);
  if (d.tool) { te.tool = te.tool === d.tool ? '' : d.tool; return sync(); }
  if (d.ink) { te.color = d.ink; if (!te.tool || te.tool === 'rub') te.tool = 'pen'; return sync(); }
  if (b.matches('.q')) return sync();
  if (b.matches('.tStep')) { const h = $$('li.hid', b.parentElement); h[0]?.classList.remove('hid'); if (h.length < 2) b.style.visibility = 'hidden'; return sync(); }
  ({tExit: leave, tPdf: () => askPDF(true), tBox: addBox, tIn: () => zoom(1.2), tOut: () => zoom(1 / 1.2), tFit: () => { const i = te.vi; te.s = fitScale(); te.x = (board().clientWidth - WW * te.s) / 2; apply(); goPart(i); },
    tRun: () => { if (te.run) { te.left = leftNow(); te.run = false; } else { te.end = Date.now() + te.left * 1000; te.run = te.touched = true; } sync(); },
    tSwitch: () => setTimer(te.vi, true), tPlus: () => { te.left += 60; te.end += 60000; te.touched = true; sync(); },
    tFull: () => { const p = document.fullscreenElement ? document.exitFullscreen() : $('#teach').requestFullscreen?.(); if (p) p.catch(() => toast('Full screen is blocked here. Open the notebook in its own tab.')); else toast('Full screen is not available on this device.'); },
    tUndo: () => { const i = te.hist.length ? te.hist.pop() : te.vi; if (inkOf[i].pop()) { drawInk(i); saveInk(i); } },
    tClear: () => twice(b, () => { Object.keys(inkOf).forEach(i => { if (inkOf[i].length) { inkOf[i] = []; drawInk(i); saveInk(i); } }); te.hist = []; }),
    tAll: () => { const s = secs()[te.vi], qs = $$('.q', s), st = $$('li.hid', s), open = st.length || qs.some(q => q.getAttribute('aria-expanded') !== 'true'); st.forEach(x => x.classList.remove('hid')); $$('.tStep', s).forEach(x => x.style.visibility = 'hidden'); qs.forEach(q => q.setAttribute('aria-expanded', !!open)); sync(); },
    tWk: () => { pf.wk = pf.wk === false; $('#world').classList.toggle('nowk', !pf.wk); savePrefs(); const i = te.vi; apply(); goPart(i); sync(); },
    tWide: () => { pf.wide = !pf.wide; $('#world').classList.toggle('wide', pf.wide); savePrefs(); apply(); sync(); },
    tDesign: () => { const m = $('#dmenu'); m.hidden = !m.hidden; },
    tNotes: () => { te.notes = !te.notes; sync(); }})[b.id]?.();
});
document.addEventListener('keydown', e => { if ($('#teach').hidden || $('#pdfd')?.open || e.target.matches('input,[contenteditable]')) return; const pan = (x, y) => { te.x += x; te.y += y; apply(); }, k = {ArrowDown: () => pan(0, -90), ArrowUp: () => pan(0, 90), ArrowLeft: () => pan(90, 0), ArrowRight: () => pan(-90, 0), PageDown: () => goPart(te.vi + 1), PageUp: () => goPart(Math.max(0, te.vi - 1)), Home: () => goPart(0), '+': () => zoom(1.2), '=': () => zoom(1.2), '-': () => zoom(1 / 1.2)}[e.key]; if (k && !e.ctrlKey && !e.metaKey) { e.preventDefault(); k(); } else if (e.key === 'Escape' && !document.fullscreenElement) leave(); });
addEventListener('resize', () => { if (!$('#teach').hidden) apply(); });

$('#main').addEventListener('change', e => { if (e.target.id === 'shd') { pf.sheet = e.target.value; savePrefs(); toast('Worksheet design changed for every lesson.'); } });
/* ---------- Word downloads ---------- */
let lib; const loadDocx = () => lib ||= new Promise((ok, no) => { if (window.docx) return ok(); const s = document.createElement('script'); s.src = 'https://cdn.jsdelivr.net/npm/docx@8.5.0/build/index.umd.js'; s.onload = ok; s.onerror = () => { lib = null; no(new Error('load')); }; document.head.append(s); });
function gridPNG() { const c = document.createElement('canvas'); c.width = c.height = 520; const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, 520, 520); g.font = '18px Arial'; g.textAlign = 'center'; for (let i = -6; i <= 6; i++) { const p = 260 + i * 38; g.strokeStyle = i ? '#b9bfd8' : '#111'; g.lineWidth = i ? 1.5 : 3; g.beginPath(); g.moveTo(p, 20); g.lineTo(p, 500); g.moveTo(20, p); g.lineTo(500, p); g.stroke(); if (i && i % 2 === 0) { g.fillStyle = '#111'; g.fillText(neg(i), p, 282); g.fillText(neg(-i), 244, p + 6); } } g.font = 'italic 22px Georgia'; g.fillText('x', 508, 254); g.fillText('y', 272, 18); return Uint8Array.from(atob(c.toDataURL('image/png').split(',')[1]), x => x.charCodeAt(0)); }
// 5 mm squares for working (8 mm in large print)
function workPNG(cols, rows, c) { const k = document.createElement('canvas'), z = 2; k.width = (cols * c + 2) * z; k.height = (rows * c + 2) * z; const g = k.getContext('2d'); g.scale(z, z); g.fillStyle = '#fff'; g.fillRect(0, 0, k.width, k.height); g.strokeStyle = '#c3cad6'; g.lineWidth = .8; g.beginPath(); for (let i = 1; i < cols; i++) { g.moveTo(1 + i * c, 1); g.lineTo(1 + i * c, 1 + rows * c); } for (let i = 1; i < rows; i++) { g.moveTo(1, 1 + i * c); g.lineTo(1 + cols * c, 1 + i * c); } g.stroke(); g.strokeStyle = '#7d8799'; g.lineWidth = 1.4; g.strokeRect(1, 1, cols * c, rows * c); return {data: Uint8Array.from(atob(k.toDataURL('image/png').split(',')[1]), x => x.charCodeAt(0)), transformation: {width: cols * c + 2, height: rows * c + 2}}; }
async function buildDoc(L, kind) {
  if (kind.startsWith('act:')) { await sheetFont(); return docx.Packer.toBlob(actDoc(L, kind === 'act:exercise' ? {act: 'exercise'} : L.p.find(p => p.id === kind.slice(4)))); }
  if (kind !== 'plan' && ENTRY[L.id]) { await sheetFont(); return docx.Packer.toBlob(sheetDoc(L, kind === 'teacher', {big: pf.needs.includes('Low vision') && kind === 'student', wide: pf.needs.includes('Reading and dyslexia') && kind === 'student', style: pf.sheet})); }
  const D = window.docx, T = pf.T, big = pf.needs.includes('Low vision') && kind === 'student', wide = pf.needs.includes('Reading and dyslexia') && kind === 'student', size = big ? 36 : 24, ans = kind === 'teacher', K = [], [fa, code, sum] = syl(L), mm = minutes(L, T);
  const flat = (L, up) => L.flatMap((x, i) => { if (!x.n) return [x]; const wrap = y => { const f = flat(y, 1); return f.map(z => z.t).join('').length > 1 && /[\s+−×]/.test(f.map(z => z.t).join('').trim()) ? [{t: '('}, ...f, {t: ')'}] : f; }, r = [...wrap(x.n), {t: '/'}, ...wrap(x.d)], nx = L[i + 1], pv = L[i - 1]; return (nx && (nx.n || /^[\wπ√]/.test(nx.t || ''))) ? [{t: '('}, ...r, {t: ')'}] : pv && /\d$/.test(pv.t || '') ? [{t: ' '}, ...r] : r; });
  const runs = (s, o = {}) => flat(seg(String(s))).map(x => new D.TextRun({text: x.t, italics: !!x.i, bold: !!x.b, superScript: !!x.sup, subScript: !!x.sub, size, ...o}));
  const P = (s, o = {}, r = {}) => K.push(new D.Paragraph({children: runs(s, {...(wide ? {characterSpacing: 16} : {}), ...r}), spacing: {after: 100, line: wide ? 400 : 290}, ...o}));
  const H = (s, n = 2) => K.push(new D.Paragraph({children: runs(s, {bold: true, color: '22349C', size: n === 1 ? 40 : big ? 40 : 28}), heading: n === 1 ? D.HeadingLevel.HEADING_1 : D.HeadingLevel.HEADING_2, keepNext: true, spacing: {before: n === 1 ? 0 : 260, after: 110}}));
  const bul = s => P(s, {bullet: {level: 0}}), cell = (kids, w, fill) => new D.TableCell({children: kids, width: {size: w, type: D.WidthType.DXA}, margins: {top: 80, bottom: 80, left: 110, right: 110}, ...(fill ? {shading: {fill, type: D.ShadingType.CLEAR, color: 'auto'}} : {})}), para = (s, r) => new D.Paragraph({children: runs(s, r)});
  const table = (w, rows) => K.push(new D.Table({width: {size: w.reduce((a, b) => a + b), type: D.WidthType.DXA}, columnWidths: w, rows: rows.map((r, i) => new D.TableRow({cantSplit: true, tableHeader: i === 0, children: r.map((c, j) => cell([].concat(c).map(x => para(x, i ? {} : {bold: true})), w[j], i ? '' : 'E6EAFB'))}))}));
  const work = kind === 'student' ? workPNG(big ? 20 : 32, big ? 7 : 9, big ? 30 : 19) : null;
  const redRun = {color: 'C8321F', bold: true};
  if (kind === 'plan') {
    H(L.t, 1); P(`**${code}** ${sum}. ${SYL[L.st].name}: ${fa}. ${L.yr}. ${T} minutes.`);
    [['We are learning to', L.li], ['Success criteria', `${icanOf(L) ? 'I can ' + icanOf(L) + '\n' : ''}${L.sc || ''}`], ['Working mathematically (MAO-WM-01)', L.wm], ['Resources', L.res]].forEach(([h, s]) => { H(h); lines(s, 99).forEach(bul); });
    H('Lesson sequence'); let at = 0;
    table([1500, 4470, 3668], [['Time', 'Teaching and learning', 'Adjustments'], ...L.p.filter(p => mm[p.id]).map(p => { const m = mm[p.id], s = at; at += m; const mine = {}; lines(p.x, 99).map(qa).forEach(([n, t]) => mine[n] = t); const extra = Object.keys(mine).filter(n => !NEEDS[n]).map(n => `**${n}:** ${mine[n]}`);
      return [[`${m} min`, `${clock(s)} to ${clock(at)}`], [`**${p.n}**`, ...(p.see && ENTRY[L.id] ? [p.see === 'v' ? LINKS(L).find(l => /^Video/.test(l.k)) : techOf(L)[p.alt ? 1 : 0] || techOf(L)[0]].filter(Boolean).map(l => `${l.k}: ${l.t}`) : []), ...lines(p.d, T), ...(p.book && ENTRY[L.id] ? refList(ENTRY[L.id]).map(x => `Textbook ${BOOKNAME[x.b]}, ${x.s}, page ${x.r[0]}`) : [])], [...Object.keys(NEEDS).filter(n => pf.needs.includes(n)).map(n => `**${n}:** ${mine[n] ? mine[n] + ' ' : ''}${earlier(L, p) ? `As in ${earlier(L, p).n}.` : NEEDS[n][p.k]}`), ...extra, ...(pf.needs.length || extra.length ? [] : ['None selected'])]]; })]);
    if (L.refl) { H('Reflection'); lines(L.refl, 99).forEach(x => P(x)); }
    P('Outcome wording is shortened. Use NESA’s official wording in registered programs.', {spacing: {before: 200}}, {size: 20, color: '545A7D'});
  } else {
    H(L.t + (ans ? ': teacher copy' : ''), 1); if (!ans) P('Name: ________________________   Class: __________   Date: __________', {spacing: {after: 200}});
    H('We are learning to'); lines(L.li, 99).forEach(bul); if (icanOf(L)) P(`**I can** ${icanOf(L)}`);
    const v = lines(L.v, 99).map(qa);
    if (v.length && !L.p.some(p => p.w === 'match' && mm[p.id])) { H('Key words'); table([3000, 6638], [['Word', 'Meaning'], ...v]); }
    L.p.filter(p => mm[p.id]).forEach(p => { const ts = tiers(p), m = p.w === 'match' && v.length; const ex = lines(p.s, 99); if (p.act || p.see || (!ts.length && !m && !ex.length && !lines(p.o, T).length && !p.book)) return; H(p.n); if (ex.length) { P(ex[0], {keepNext: true}, {bold: true}); ex.slice(1).map(qa).forEach(([s, w]) => P(w ? `${s}    (${w})` : s, {indent: {left: 420}})); return; } if (p.book && ENTRY[L.id]) refList(ENTRY[L.id]).forEach(x => P(`Textbook: CambridgeMATHS ${BOOKNAME[x.b]}, ${x.s}, page ${x.r[0]}`, {keepNext: true}, {size: size - 4, color: '545A7D'})); if (p.k === 'teach') { lines(p.o, T).forEach(x => x.startsWith('= ') ? P(x.slice(2), {indent: {left: 420}, shading: {fill: 'F3E5E5', type: D.ShadingType.CLEAR, color: 'auto'}}, {bold: true}) : bul(x)); if (!ts.length && !ans) { P('My notes and example:', {spacing: {before: 120}}); for (let i = 0; i < 5; i++) P('____________________________________________________________', {}, {color: '9AA1C4'}); } } else lines(p.o, T).forEach(x => P(x, {keepNext: ts.length > 0}));
      if (m) { const o = shuffle(v.length, L.id); P(ans ? 'Answers:' : 'Write the letter of the matching definition next to each word.'); table([2700, 1100, 5838], [['Word', 'Letter', 'Definition'], ...v.map((x, i) => [x[0], ans ? `**${String.fromCharCode(65 + o.indexOf(i))}**` : '', `**${String.fromCharCode(65 + i)}** ${v[o[i]][1]}`])]); }
      if (p.grid) K.push(new D.Paragraph({children: [new D.ImageRun({data: gridPNG(), transformation: {width: 250, height: 250}, altText: {title: 'Number plane', description: 'Blank number plane from −6 to 6', name: 'grid'}})]}));
      ts.forEach(([k, n]) => { if (ts.length > 1) P(n, {keepNext: true, spacing: {before: 160, after: 80}}, {bold: true}); lines(p[k], T).map(qa).forEach(([q, a], i) => { P(`${i + 1}.  ${q}`, ans ? {} : {spacing: {after: 120, line: wide ? 400 : 290}, keepNext: true}); if (ans) { if (a) P(a, {indent: {left: 420}}, redRun); } else K.push(new D.Paragraph({spacing: {before: 60, after: 220}, children: [new D.ImageRun({...work, altText: {title: 'Working space', description: 'Blank grid for working out', name: 'working'}})]})); }); }); });
  }
  const doc = new D.Document({creator: 'Lam’s Education', title: L.t, styles: {default: {document: {run: {font: wide ? 'Verdana' : 'Arial', size}}}}, sections: [{properties: {page: {size: {width: 11906, height: 16838}, margin: {top: 1000, bottom: 1000, left: 1134, right: 1134}}}, footers: {default: new D.Footer({children: [new D.Paragraph({children: [new D.TextRun({text: 'Lam’s Education    Page ', size: 18}), new D.TextRun({children: [D.PageNumber.CURRENT], size: 18})]})]})}, children: K}]});
  return D.Packer.toBlob(doc);
}
async function makeDoc(L, kind, b) {
  const was = b.textContent; b.textContent = 'Preparing…'; b.disabled = true;
  try { await loadDocx(); const blob = await buildDoc(L, kind), name = `${L.t.replace(/[*{}^]/g, '').replace(/[^\p{L}\d ._-]/gu, '')} - ${{student: 'Student worksheet', teacher: 'Teacher copy', plan: 'Lesson plan'}[kind] || (kind === 'act:exercise' ? 'Exercise questions' : L.p.find(p => p.id === kind.slice(4)).n)}${kind.startsWith('act:') ? '' : ` ${pf.T} min`}.docx`;
    const dl = await window.claude?.use?.('downloads');
    if (dl) await dl.save({filename: name, data: blob});
    else { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); }
  } catch (e) { if (e?.code !== 'declined') toast(e?.message === 'load' ? 'The Word maker did not load. Check your connection and try again.' : 'That file could not be saved here. Try again, or use a computer browser.'); }
  b.textContent = was; b.disabled = false;
}

/* ---------- start ---------- */
loadPrefs();
window.claude?.hot?.snapshot?.(() => ({...ui}));
const boot = d => { if (d && d.id) Object.assign(ui, d); render(); connect(); };
window.claude?.hot?.ready ? window.claude.hot.ready(boot) : boot(window.claude?.hot?.data);

/* ---------- teaching board: one endless whiteboard, every lesson part on the same sheet ---------- */
const te = {i: 0, vi: 0, left: 0, run: false, touched: false, tool: '', color: '#d9462f', end: 0, notes: false, x: 0, y: 0, s: 1, hist: []}; let tick, anim, inkOf = {}, boxes = [];
const INK = ['#d9462f', '#2c47c4', '#0b7a75', '#8a5a00'], PW = 1240, WW = 1410, U = PW / 2000; // ink is stored in 2000ths of a part's width
const parts = () => { const L = lesson(), mm = minutes(L, pf.T); return L.p.filter(p => mm[p.id]).map(p => ({...p, m: mm[p.id]})); };
const today = () => { const d = new Date(); return `${d.getDate()}/${d.getMonth() + 1}/${d.getFullYear() % 100}`; };
const leftNow = () => te.run ? Math.round((te.end - Date.now()) / 1000) : te.left;
const secs = () => $$('#world .sec'), board = () => $('#board');
const toolOf = () => pf.tool === undefined ? 'pen' : pf.tool;
const TICON = {"pen": "<path d=\"M4 20l4-1 11-11-3-3L5 16z\"/><path d=\"M14 6l3 3\"/>", "hi": "<path d=\"M9 15l-4 4h5l2-2\"/><path d=\"M8 14l7-9 4 4-9 7z\"/>", "line": "<path d=\"M5 19L19 5\"/>", "rub": "<path d=\"M8 20h12\"/><path d=\"M4 15l9-9 6 6-7 7H8z\"/>", "": "<path d=\"M8 13V5a1.5 1.5 0 013 0v6\"/><path d=\"M11 11V4a1.5 1.5 0 013 0v7\"/><path d=\"M14 11V6a1.5 1.5 0 013 0v7c0 4-2 7-6 7s-5-2-7-5l-1.5-3a1.5 1.5 0 012.5-1.5L8 13\"/>"};
function teach() { Object.assign(te, {i: 0, vi: -1, tool: toolOf(), w: pf.inkW || 2, full: false, run: false, touched: false, notes: false, hist: []}); te.left = parts()[0].m * 60; $('#teach').hidden = false; document.body.style.overflow = 'hidden'; drawTeach(); clearInterval(tick); tick = setInterval(showClock, 250); board().focus(); }
function leave() { clearInterval(tick); cancelAnimationFrame(anim); te.run = false; $('#teach').hidden = true; document.body.style.overflow = ''; if (document.fullscreenElement) document.exitFullscreen().catch(() => {}); $('#teach').classList.remove('full'); render(); }
function showClock() { const c = $('#tClock'); if (!c) return; const s = leftNow(), a = Math.abs(s); c.textContent = (s < 0 ? '+' : '') + Math.floor(a / 60) + ':' + String(a % 60).padStart(2, '0'); const c2 = $('#tClock2'); if (c2) c2.textContent = c.textContent; c.classList.toggle('over', s < 0); }
function setTimer(i, go) { te.i = i; te.left = parts()[i].m * 60; te.touched = te.run = !!go; te.end = Date.now() + te.left * 1000; sync(); }
function drawTeach() {
  const L = lesson(), ps = parts(), T = pf.T;
  $('#teach').innerHTML = `<div class="tbar"><button id="tExit">Back to plan</button><nav id="chips" aria-label="Lesson parts">${ps.map((p, i) => `<button data-go="${i}">${fmt(p.n)}</button>`).join('')}</nav><span id="tName"></span><span class="clock" id="tClock" role="timer"></span><button id="tRun"></button><button id="tSwitch" hidden></button><button id="tPlus">+1 min</button><button id="tPdf">PDF</button></div>
  <div class="tbar tools"><span class="sp"></span><button class="fo" data-step="-1" aria-label="Previous part">‹</button><span class="clock fo" id="tClock2"></span><button class="fo" data-step="1" aria-label="Next part">›</button><span class="tg" role="group" aria-label="Tools">${[['pen', 'Pen'], ['hi', 'Highlighter'], ['line', 'Line'], ['rub', 'Eraser'], ['', 'Move']].map(([k, n]) => `<button data-tool="${k}" title="${n}"><svg viewBox="0 0 24 24" aria-hidden="true">${TICON[k]}</svg><span class="vh">${n}</span></button>`).join('')}</span><span class="tg" role="group" aria-label="Pen size">${[1, 2, 3].map(w => `<button class="wd" data-w="${w}" title="${['Fine', 'Medium', 'Thick'][w - 1]}" aria-label="${['Fine', 'Medium', 'Thick'][w - 1]} pen"><i style="--w:${w * 3}px"></i></button>`).join('')}</span><span class="tg cl" role="group" aria-label="Ink colour">${INK.map((c, i) => `<button class="dot" data-ink="${c}" style="--c:${c}" title="${['Red', 'Blue', 'Teal', 'Brown'][i]}" aria-label="${['Red', 'Blue', 'Teal', 'Brown'][i]} ink"></button>`).join('')}</span><button id="tUndo" title="Undo" aria-label="Undo"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 14L4 9l5-5"/><path d="M4 9h10a6 6 0 010 12h-3"/></svg></button><span class="sp"></span><span class="rt"><button id="tClear">Clear</button><button id="tAll"></button><button id="tWide">Wider text</button><button id="tFull">Full screen</button></span></div>
  <div id="board" data-d="${design()}" tabindex="0" aria-label="Whiteboard. Drag to move, pinch or use the zoom buttons to zoom."><div id="margin"></div><header id="head" data-d="${design()}"><h1 data-h="t" aria-label="Lesson title"></h1><div data-h="date" aria-label="Date"></div><p><b>We are learning to</b> <span data-h="li" aria-label="Learning intention"></span></p><p><b>I can</b> <span data-h="ic" aria-label="I can statement"></span></p></header><div id="world" class="${pf.wide ? 'wide' : ''}${pf.wk === false ? ' nowk' : ''}"><header><h1 data-h="t" aria-label="Lesson title"></h1><time data-h="date" aria-label="Date"></time></header><div class="li"><p><b>We are learning to</b> <span data-h="li" aria-label="Learning intention"></span></p><p><b>I can</b> <span data-h="ic" aria-label="I can statement"></span></p></div>${ps.map((p, i) => `<section class="sec" data-i="${i}" style="--k:var(--${p.k})"><h2>${fmt(p.n)}</h2>${boardHTML(p, T, L, !p.book && tiers(p).length < 2)}<svg class="ink" aria-hidden="true"></svg></section>`).join('')}</div><aside id="notes" hidden></aside><div id="dmenu" hidden>${[...PASTELS, ...OTHERS].map(k => `<button data-look="${k}" aria-pressed="${k === design()}">${DESIGNS[k][0]}</button>`).join('')}</div><div id="zoom"><button id="tOut" aria-label="Zoom out">−</button><button id="tFit" aria-label="Zoom to page width"></button><button id="tIn" aria-label="Zoom in">+</button></div></div>`; $('#teach').classList.toggle('full', te.full);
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
// while a pen tool is on, typing boxes on the board stop being editable, so iPad Scribble cannot take over the Apple Pencil
function inkMode() { const on = !!te.tool && !!te.penSeen; board().classList.toggle('inking', on); $$('#world [contenteditable], #head [contenteditable]').forEach(el => { if (on) { if (el.dataset.ce === undefined) { el.dataset.ce = el.getAttribute('contenteditable'); el.setAttribute('contenteditable', 'false'); } } else if (el.dataset.ce !== undefined) { el.setAttribute('contenteditable', el.dataset.ce); delete el.dataset.ce; } }); if (on && document.activeElement?.closest?.('#world,#head')) document.activeElement.blur(); }
function sync() { inkMode();
  const ps = parts(), v = ps[te.vi] || ps[0], t = ps[te.i];
  $$('#chips button').forEach((b, i) => { const on = i === te.vi; if (on && b.getAttribute('aria-current') !== 'true') { const n = b.parentElement; n.scrollLeft = b.offsetLeft - n.offsetLeft - 60; } b.setAttribute('aria-current', on); });
  $('#tName').textContent = te.vi === te.i ? '' : t.n; $('#tRun').textContent = te.run ? 'Pause' : te.touched ? 'Resume' : 'Start timer';
  const sw = $('#tSwitch'); sw.hidden = te.vi === te.i; sw.textContent = `Time “${v.n}”`;
  $$('[data-tool]').forEach(b => b.setAttribute('aria-pressed', b.dataset.tool === te.tool)); $$('[data-ink]').forEach(b => b.setAttribute('aria-pressed', b.dataset.ink === te.color)); $$('[data-w]').forEach(b => b.setAttribute('aria-pressed', +b.dataset.w === te.w)); $('#tFull').textContent = te.full ? 'Exit' : 'Full screen'; $('#tFull').title = te.full ? 'Exit full screen' : '';
  board().classList.toggle('draw', !!te.tool); $('#tWide').setAttribute('aria-pressed', !!pf.wide); $('#tWk')?.setAttribute('aria-pressed', pf.wk !== false); $('#tNotes')?.setAttribute('aria-pressed', te.notes);
  const qs = $$('.q', secs()[te.vi]), st = $$('.ex li.hid', secs()[te.vi]), shut = st.length || qs.some(q => q.getAttribute('aria-expanded') !== 'true'); $('#tAll').textContent = shut || !qs.length ? 'Show answers' : 'Hide answers'; $('#tAll').disabled = !qs.length && !st.length;
  const n = $('#notes'); n.hidden = !te.notes; if (te.notes) n.innerHTML = `<h3>${fmt(v.n)}</h3>${list(v.d, pf.T)}<p class="small" style="margin-top:8px">These show on the projector while open. Student adjustments stay on the plan page.</p>`;
  showClock();
}

/* ink: each stroke belongs to the part it was drawn beside, and can run off in any direction */
function drawInk(i) { const s = $('.ink', secs()[i]); if (s) s.innerHTML = inkOf[i].map(k => { let d = ''; for (let j = 0; j < k.p.length; j += 2) d += `${(k.p[j] * U).toFixed(1)},${(k.p[j + 1] * U).toFixed(1)} `; const q = k.p.map(v => +(v * U).toFixed(1)); if (q.length > 6) { d = `M${q[0]} ${q[1]}`; for (let j = 2; j < q.length - 2; j += 2) d += `Q${q[j]} ${q[j + 1]} ${((q[j] + q[j + 2]) / 2).toFixed(1)} ${((q[j + 1] + q[j + 3]) / 2).toFixed(1)}`; d += `L${q.at(-2)} ${q.at(-1)}`; } else d = 'M' + d.trim().split(' ').map(x => x.replace(',', ' ')).join('L'); return `<path d="${d}" fill="none" stroke="var(--i${Math.max(0, INK.indexOf(k.c))})" stroke-width="${k.h ? 26 : [3, 4.5, 7][(k.w || 2) - 1]}" stroke-opacity="${k.h ? .32 : 1}" stroke-linecap="round" stroke-linejoin="round"/>`; }).join(''); }
const worldAt = e => { const r = board().getBoundingClientRect(); return [(e.clientX - r.left - te.x) / te.s, (e.clientY - r.top - te.y) / te.s]; };
const secAt = wy => { let v = 0; secs().forEach((e, i) => { if (e.offsetTop <= wy) v = i; }); return v; };
const inSec = (i, wx, wy) => { const e = secs()[i]; return [Math.round((wx - e.offsetLeft) / U), Math.round((wy - e.offsetTop) / U)]; };
function rub(wx, wy) { const hit = []; secs().forEach((_, i) => { const [x, y] = inSec(i, wx, wy), n = inkOf[i].length; if (!n) return; inkOf[i] = inkOf[i].filter(k => { for (let a = 0; a < k.p.length; a += 2) { const b = Math.min(a + 2, k.p.length - 2), dx = k.p[b] - k.p[a], dy = k.p[b + 1] - k.p[a + 1], t = Math.max(0, Math.min(1, ((x - k.p[a]) * dx + (y - k.p[a + 1]) * dy) / (dx * dx + dy * dy || 1))); if (Math.hypot(k.p[a] + t * dx - x, k.p[a + 1] + t * dy - y) < 16 / te.s) return false; } return true; }); if (inkOf[i].length !== n) { drawInk(i); hit.push(i); } }); return hit; }
function pointers() {
  const b = board(), P = new Map(), kind = new Map(); let mode = '', cur, si, tap = null, last, pinch, dirty = new Set(), moved = false;
  const reset = () => { if (mode === 'ink' && cur) saveInk(si); if (dirty.size) { dirty.forEach(saveInk); dirty.clear(); } P.clear(); kind.clear(); cur = null; mode = ''; b.classList.remove('grab'); };
  const two = () => { const [p, q] = [...P.values()], r = b.getBoundingClientRect(); return {d: Math.hypot(p[0] - q[0], p[1] - q[1]) || 1, x: (p[0] + q[0]) / 2 - r.left, y: (p[1] + q[1]) / 2 - r.top}; };
  b.addEventListener('pointerdown', e => {
    const pen = e.pointerType === 'pen'; if (pen && !te.penSeen) { te.penSeen = true; inkMode(); }
    if (e.target.closest(te.tool ? (pen ? '#notes,#zoom,#dmenu,.mybox .ct,.bx' : '#notes,#zoom,#dmenu,.mybox .ct,.bx,input,select,textarea,[contenteditable]:not([contenteditable=false])') : '#notes,#zoom,#dmenu,#head,input,textarea,[contenteditable]:not([contenteditable=false]),.mybox')) return; moved = false; cancelAnimationFrame(anim);
    // a new first contact means any pointer we still hold was lost by the browser (iPad sometimes skips pointerup)
    if (e.isPrimary && [...kind.values()].includes(e.pointerType)) reset();
    // palm rejection: the Apple Pencil wins over any hand resting on the screen
    if (pen) { if ([...kind.values()].some(k => k !== 'pen')) reset(); }
    else if (e.pointerType === 'touch' && [...kind.values()].includes('pen')) return;
    P.set(e.pointerId, [e.clientX, e.clientY]); kind.set(e.pointerId, e.pointerType);
    if (P.size === 2) { if (mode === 'ink' && cur) { inkOf[si].pop(); te.hist.pop(); drawInk(si); } cur = null; mode = 'pinch'; pinch = two(); moved = true; P.forEach((_, id) => { try { b.setPointerCapture(id); } catch {} }); return; }
    if (P.size > 2) return; last = [e.clientX, e.clientY];
    if (te.tool && e.button !== 1 && !(e.pointerType === 'touch' && te.penSeen)) { tap = e.target.closest('button,a,summary,label,[role=button],input,select'); if (!tap) { e.preventDefault(); try { b.setPointerCapture(e.pointerId); } catch {} } else if (pen) e.preventDefault(); const [wx, wy] = worldAt(e);
      if (te.tool === 'rub') { mode = 'rub'; rub(wx, wy).forEach(i => dirty.add(i)); return; }
      mode = 'ink'; si = secAt(wy); const a = inSec(si, wx, wy); cur = {c: te.color, w: te.w, p: [...a, ...a]}; if (te.tool === 'hi') cur.h = 1; inkOf[si].push(cur); te.hist.push(si); drawInk(si); }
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
    else for (const c of (e.getCoalescedEvents?.() || []).concat(e)) { const [cx, cy] = inSec(si, ...worldAt(c)); if (Math.hypot(cx - cur.p.at(-2), cy - cur.p.at(-1)) > 2) cur.p.push(cx, cy); }
    if (cur.p.length > 6) { moved = true; if (tap) { try { b.setPointerCapture(e.pointerId); } catch {} tap = null; } } drawInk(si);
  });
  const up = e => { kind.delete(e.pointerId); if (!P.delete(e.pointerId)) return; b.classList.remove('grab'); if (mode === 'ink' && cur && tap && cur.p.length <= 6) { inkOf[si].pop(); te.hist.pop(); drawInk(si); cur = null; if (e.pointerType === 'pen' && e.type === 'pointerup') tap.click(); } tap = null; if (mode === 'ink' && cur) saveInk(si); if (dirty.size) { dirty.forEach(saveInk); dirty.clear(); } cur = null; mode = P.size ? 'wait' : ''; };
  b.addEventListener('pointerup', up); b.addEventListener('pointercancel', up); b.addEventListener('lostpointercapture', e => { if (P.has(e.pointerId) && mode !== 'press') up(e); });
  // stop the browser selecting text, showing a callout or starting Scribble when the Pencil touches the page
  const editing = t => t.closest?.('input,textarea,select,[contenteditable]:not([contenteditable=false])') && true;
  b.addEventListener('selectstart', e => { if (!editing(e.target)) e.preventDefault(); });
  b.addEventListener('contextmenu', e => { if (te.tool && !editing(e.target)) e.preventDefault(); });
  b.addEventListener('touchstart', e => { if (te.tool && [...e.changedTouches].some(t => t.touchType === 'stylus') && !e.target.closest('#notes,#zoom,#dmenu,.mybox .ct,.bx')) e.preventDefault(); }, {passive: false});
  b.addEventListener('touchmove', e => { if (te.tool && [...e.touches].some(t => t.touchType === 'stylus')) e.preventDefault(); }, {passive: false});
  addEventListener('blur', reset); document.addEventListener('visibilitychange', () => { if (document.hidden) reset(); });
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
  if (d.tool !== undefined) { te.tool = d.tool; pf.tool = d.tool; savePrefs(); getSelection()?.removeAllRanges(); return sync(); }
  if (d.w) { te.w = +d.w; pf.inkW = te.w; savePrefs(); if (!te.tool || te.tool === 'rub') te.tool = 'pen'; return sync(); }
  if (d.step) return goPart(Math.max(0, Math.min(parts().length - 1, te.vi + +d.step)));
  if (d.ink) { te.color = d.ink; if (!te.tool || te.tool === 'rub') te.tool = 'pen'; return sync(); }
  if (b.matches('.q')) return sync();
  if (b.matches('.tStep')) { const h = $$('li.hid', b.parentElement); h[0]?.classList.remove('hid'); if (h.length < 2) b.style.visibility = 'hidden'; return sync(); }
  ({tExit: leave, tPdf: () => askPDF(true), tBox: addBox, tIn: () => zoom(1.2), tOut: () => zoom(1 / 1.2), tFit: () => { const i = te.vi; te.s = fitScale(); te.x = (board().clientWidth - WW * te.s) / 2; apply(); goPart(i); },
    tRun: () => { if (te.run) { te.left = leftNow(); te.run = false; } else { te.end = Date.now() + te.left * 1000; te.run = te.touched = true; } sync(); },
    tSwitch: () => setTimer(te.vi, true), tPlus: () => { te.left += 60; te.end += 60000; te.touched = true; sync(); },
    tFull: () => setFull(!te.full),
    tUndo: () => { const i = te.hist.length ? te.hist.pop() : te.vi; if (inkOf[i].pop()) { drawInk(i); saveInk(i); } },
    tClear: () => twice(b, () => { Object.keys(inkOf).forEach(i => { if (inkOf[i].length) { inkOf[i] = []; drawInk(i); saveInk(i); } }); te.hist = []; }),
    tAll: () => { const s = secs()[te.vi], qs = $$('.q', s), st = $$('li.hid', s), open = st.length || qs.some(q => q.getAttribute('aria-expanded') !== 'true'); st.forEach(x => x.classList.remove('hid')); $$('.tStep', s).forEach(x => x.style.visibility = 'hidden'); qs.forEach(q => q.setAttribute('aria-expanded', !!open)); sync(); },
    tWk: () => { pf.wk = pf.wk === false; $('#world').classList.toggle('nowk', !pf.wk); savePrefs(); const i = te.vi; apply(); goPart(i); sync(); },
    tWide: () => { pf.wide = !pf.wide; $('#world').classList.toggle('wide', pf.wide); savePrefs(); apply(); sync(); },
    tDesign: () => { const m = $('#dmenu'); m.hidden = !m.hidden; },
    tNotes: () => { te.notes = !te.notes; sync(); }})[b.id]?.();
});
document.addEventListener('keydown', e => { if ($('#teach').hidden || $('#pdfd')?.open || e.target.matches('input,[contenteditable]')) return; const pan = (x, y) => { te.x += x; te.y += y; apply(); }, k = {ArrowDown: () => pan(0, -90), ArrowUp: () => pan(0, 90), ArrowLeft: () => pan(90, 0), ArrowRight: () => pan(-90, 0), PageDown: () => goPart(te.vi + 1), PageUp: () => goPart(Math.max(0, te.vi - 1)), Home: () => goPart(0), '+': () => zoom(1.2), '=': () => zoom(1.2), '-': () => zoom(1 / 1.2)}[e.key]; if (k && !e.ctrlKey && !e.metaKey) { e.preventDefault(); k(); } else if (e.key === 'Escape' && te.full && !document.fullscreenElement) setFull(false); else if (e.key === 'Escape' && !document.fullscreenElement) leave(); });
addEventListener('resize', () => { if (!$('#teach').hidden) apply(); });
// full screen: the browser's own when it allows it, otherwise the board fills the window with a small floating toolbar
function setFull(on) { const i = te.vi; te.full = on; $('#teach').classList.toggle('full', on);
  if (on && !document.fullscreenElement) $('#teach').requestFullscreen?.()?.catch(() => {}); else if (!on && document.fullscreenElement) document.exitFullscreen().catch(() => {});
  sync(); setTimeout(() => { te.s = fitScale(); te.x = Math.max(0, (board().clientWidth - WW * te.s) / 2); apply(); goPart(Math.max(0, i)); }, 120); }
document.addEventListener('fullscreenchange', () => { if (!document.fullscreenElement && te.full && !$('#teach').hidden) setFull(false); });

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

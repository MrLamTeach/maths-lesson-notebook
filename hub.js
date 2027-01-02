/* Lam's Education teacher hub: My day, timetable, curriculum map, assessments, coverage, classes, marks and reports.
   The Maths lessons, worksheets and teaching board stay as they are, one step away under "Lessons and resources". */
(() => {
const HV = ['day', 'tt', 'map', 'exams', 'cover', 'classes', 'marks', 'mine'];
const NAV = [['Today', [['day', 'My day']]], ['Plan', [['tt', 'Timetable'], ['map', 'Curriculum map'], ['exams', 'Assessments'], ['cover', 'Coverage']]], ['Teach', [['classes', 'Classes'], ['marks', 'Marks and reports']]]];
const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];
const PAL = [['#f8d7de', '#8f2743'], ['#d6e4fa', '#24508f'], ['#d5eedc', '#276640'], ['#f8e6c2', '#7d520c'], ['#e4dbf6', '#553891'], ['#f7dccb', '#8b421d']];
// [term, Monday of week 1, first day for students, last day for students], NSW public schools, Eastern division, 2027
const TERMS0 = [[1, '2027-01-25', '2027-02-03', '2027-04-09'], [2, '2027-04-26', '2027-04-29', '2027-07-02'], [3, '2027-07-19', '2027-07-20', '2027-09-24'], [4, '2027-10-11', '2027-10-11', '2027-12-17']];
// NSW public holidays that fall on school days in 2027 term time: Good Friday, Easter Monday, King's Birthday
const PH = ['2027-03-26', '2027-03-29', '2027-06-14'];
const WHY = ['Event', 'Excursion', 'Assembly', 'Exam', 'Sport carnival', 'I’m away', 'Other'];
const STEPS = ['Planned', 'Paper written', 'Printed', 'Sat', 'Marked', 'Returned'];
const WEEK = 6048e5;
const D = s => { const [y, m, d] = String(s).split('-').map(Number); return new Date(y, (m || 1) - 1, d || 1); };
const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const day0 = d => new Date(d.getFullYear(), d.getMonth(), d.getDate());
const daysTo = s => Math.round((D(s) - day0(new Date())) / 864e5);
const nice = (s, o = {weekday: 'short', day: 'numeric', month: 'short'}) => D(s).toLocaleDateString('en-AU', o);
const uid = () => Math.random().toString(36).slice(2, 9);
const plain = s => String(s || '').replace(/[*{}^]/g, '').replace(/\s+/g, ' ').trim();
const inSoon = n => n === 0 ? 'today' : n === 1 ? 'tomorrow' : n > 1 ? `in ${n} days` : n === -1 ? 'yesterday' : `${-n} days ago`;

/* ---------- data ---------- */
const DEF = () => ({classes: [], periods: [['Period 1', '08:50', '09:50'], ['Period 2', '09:50', '10:50'], ['Recess', '10:50', '11:10', 1], ['Period 3', '11:10', '12:10'], ['Period 4', '12:10', '13:10'], ['Lunch', '13:10', '13:50', 1], ['Period 5', '13:50', '14:50']], tt: {A: {}, B: {}}, terms: TERMS0, swap: false, map: {}, tasks: [], exams: [], marks: {}, skips: {}});
function hub() { let h = getDoc('hub'); if (!h || typeof h !== 'object') { h = DEF(); put('hub', h); } const d = DEF(); for (const k in d) if (h[k] == null) h[k] = d[k]; return h; }
const save = () => put('hub', hub());
const cls = id => hub().classes.find(c => c.id === id);
const copiesOf = c => (+c.n || 0) + (+c.sp || 0);
const chip = c => c ? `<span class="cc" style="--cb:${PAL[c.p % 6][0]};--cf:${PAL[c.p % 6][1]}">${esc(c.name)}</span>` : '';
const LL = id => upgrade(getDoc(id)) || base(id);
const codeOf = id => { if (ENTRY[id]) return BANKS[ENTRY[id].c]?.code || ''; const l = getDoc(id); return l && SYL[l.st]?.items[l.i]?.[1] || ''; };
/* Year 11 and 12 courses: [key, name, syllabus groups] */
const COURSES = {11: [['std', 'Standard', ['st11']], ['adv', 'Advanced', ['av11']], ['ext1', 'Extension 1', ['e111']]], 12: [['std1', 'Standard 1', ['st1']], ['std2', 'Standard 2', ['st2']], ['adv', 'Advanced', ['av12']], ['ext1', 'Extension 1', ['e112']], ['ext2', 'Extension 2', ['e212']]]};
const YC = [[7], [8], [9], [10], ...[11, 12].flatMap(y => COURSES[y].map(co => [y, co[0], co[1]]))];
const senior = c => c.y > 10;
const courseOf = c => senior(c) ? COURSES[c.y].find(x => x[0] === c.co) || COURSES[c.y][0] : null;
const keysOf = c => senior(c) ? courseOf(c)[2] : c.y < 9 ? ['s4'] : ['s5', 'p5'];
const yLabel = c => senior(c) ? `Year ${c.y} ${courseOf(c)[1]}` : `Year ${c.y}`;
const lessonsFor = c => senior(c) ? customs().filter(l => keysOf(c).includes(l.st)).map(l => l.id) : inYear(c.y);
const ycVal = c => senior(c) ? `${c.y}:${courseOf(c)[0]}` : String(c.y);
const ycOpts = sel => YC.map(([y, k, n]) => { const v = k ? `${y}:${k}` : String(y); return `<option value="${v}" ${v === sel ? 'selected' : ''}>Year ${y}${n ? ' ' + n : ''}</option>`; }).join('');
const setYC = (c, v) => { const [y, k] = String(v).split(':'); c.y = +y; if (k) c.co = k; else delete c.co; };
const newFrom = (st, i) => { const l = blank(newId(), st, i); if (SYL[st].yr) l.yr = `${SYL[st].yr}, ${SYL[st].name}`; return l; };
const rowName = r => r.l ? nameOf(r.l) : r.title || 'Untitled lesson';
const slotsOf = cid => ['A', 'B'].reduce((n, w) => n + Object.values(hub().tt[w]).filter(v => v === cid).length, 0);
const perWeek = cid => Math.max(1, Math.round(slotsOf(cid) / 2) || 4);
const termWeeks = t => Math.floor((D(t[3]) - D(t[1])) / WEEK) + 1;
const firstWeek = t => Math.floor((D(t[2]) - D(t[1])) / WEEK) + 1;
const abOf = w => ((w % 2 === 1) !== !!hub().swap) ? 'A' : 'B';
const wkKey = (t, w) => t * 100 + w;

/* where we are in the school year */
function when(date = new Date()) {
  const t = day0(date);
  for (const x of hub().terms) if (t >= D(x[1]) && t <= D(x[3])) { const w = Math.floor((t - D(x[1])) / WEEK) + 1; return {term: x[0], week: w, ab: abOf(w), on: t >= D(x[2])}; }
  const nx = hub().terms.find(x => D(x[2]) > t); return {term: 0, next: nx};
}
/* the teaching week plans are made for: this week in term time, or the first week back in the holidays */
function planWeek(add = 0) {
  const w = when(), h = hub(); let t, wk;
  if (w.term) { t = w.term; wk = w.week; } else if (w.next) { t = w.next[0]; wk = firstWeek(w.next); } else return null;
  wk += add; const tr = h.terms.find(x => x[0] === t); if (tr && wk > termWeeks(tr)) { const n = h.terms.find(x => x[0] === t + 1); if (!n) return null; t = n[0]; wk = firstWeek(n); }
  const tr2 = h.terms.find(x => x[0] === t), mon = new Date(D(tr2[1]).getTime() + (wk - 1) * WEEK);
  return {term: t, week: wk, ab: abOf(wk), mon};
}
const termLabel = () => { const w = when(); if (w.term) return `Term ${w.term} · Week ${w.week} · Week ${w.ab}`; return w.next ? `School holidays · Term ${w.next[0]} starts ${nice(w.next[2], {weekday: 'long', day: 'numeric', month: 'long'})}` : 'School holidays'; };

/* curriculum map helpers */
const rowsOf = cid => hub().map[cid] || (hub().map[cid] = []);
const sortRows = rs => rs.sort((a, b) => wkKey(a.t, a.w) - wkKey(b.t, b.w));
function fillMap(c) {
  if (senior(c)) return fillSenior(c);
  const h = hub(), ids = inYear(c.y), per = perWeek(c.id), rows = []; let k = 0;
  for (const tr of h.terms) for (let w = firstWeek(tr); w <= termWeeks(tr) && k < ids.length; w++) for (let i = 0; i < per && k < ids.length; i++) { const id = ids[k++]; rows.push({id: uid(), t: tr[0], w, l: id, code: codeOf(id), done: !!taught()[id]}); }
  h.map[c.id] = rows; save();
}
/* Year 11 and 12: each focus area gets an even share of the teaching weeks, one row per lesson. Year 12 stops after Term 3 for the HSC. */
function fillSenior(c) {
  const h = hub(), per = perWeek(c.id), items = keysOf(c).flatMap(k => SYL[k].items.map((x, i) => [k, i, x])), slots = [];
  for (const tr of h.terms) { if (c.y === 12 && tr[0] > 3) continue; for (let w = firstWeek(tr); w <= termWeeks(tr); w++) for (let i = 0; i < per; i++) slots.push([tr[0], w]); }
  const each = Math.max(1, Math.floor(slots.length / items.length)), rows = []; let s = 0;
  items.forEach(([k, i, x], n) => { const cnt = n === items.length - 1 ? Math.max(1, slots.length - s) : each; for (let j = 0; j < cnt && s < slots.length; j++, s++) rows.push({id: uid(), t: slots[s][0], w: slots[s][1], l: '', title: `${x[0]} · lesson ${j + 1} of ${cnt}`, code: x[1], sk: k, si: i}); });
  h.map[c.id] = rows; save();
}
/* the lessons a class has still to be taught, earliest first, so a class that falls behind picks up where it stopped */
function upcoming(cid) { const td = iso(new Date()); return sortRows([...rowsOf(cid)]).filter(r => !r.done || r.dd === td); }

/* ---------- Plan a new lesson: pick a year, then a NESA outcome ---------- */
function pickBody() {
  const f = (ui.sylq || '').toLowerCase().trim(), all = Object.values(ENTRY);
  const out = [7, 8, 9, 10, 11, 12].map(y => {
    const groups = (y > 10 ? COURSES[y].flatMap(co => co[2]) : y < 9 ? ['s4'] : ['s5', 'p5']).map(k => [k, SYL[k].items.map((x, i) => [x, i]).filter(([x]) => !f || x.join(' ').toLowerCase().includes(f))]).filter(g => g[1].length);
    if (!groups.length) return '';
    const open = f ? true : ui.syy === y;
    return `<button class="syy" data-syy="${y}" aria-expanded="${open}"><span>Year ${y}<small>${y > 10 ? COURSES[y].map(co => co[1]).join(', ') : y < 9 ? 'Stage 4' : 'Stage 5 core and paths'}</small></span><i aria-hidden="true">${open ? '−' : '+'}</i></button>${open ? `<div class="syyd">${groups.map(([k, it]) => `${k === 'p5' || y > 10 ? `<p class="syst">${esc(SYL[k].name)} <small>${esc(SYL[k].sub)}</small></p>` : ''}${it.map(([x, i]) => { const n = y > 10 ? customs().filter(l => l.st === k && l.i === i).length : all.filter(l => l.y === y && BANKS[l.c]?.code === x[1]).length; return `<button class="sfa" data-snew="${k}:${i}" title="${esc(x[2])}"><span>${esc(x[0])}<small>${esc(x[1])}${n ? ` · ${n} ${y > 10 ? 'planned' : 'ready lesson' + (n > 1 ? 's' : '')}` : ''}</small></span><i aria-hidden="true">+</i></button>`; }).join('')}`).join('')}</div>` : ''}`;
  }).join('');
  return out || '<p class="status">Nothing matches that search.</p>';
}
const pickHTML = () => `<button class="snew pick" data-pick aria-expanded="${!!ui.pick}">+ Plan a new lesson</button>${ui.pick ? `<div class="syd"><p class="syn">Pick the year, then the outcome the lesson teaches.</p><input id="sylq" type="search" placeholder="Search outcome or code" aria-label="Search outcomes" value="${esc(ui.sylq || '')}"><div id="sylb">${pickBody()}</div></div>` : ''}`;

/* ---------- sidebar ---------- */
const oldRender = render;
side = function () {
  const keepY = $('#side').scrollTop, L = customs();
  if (ui.view === 'plan' && ui.lyAuto !== ui.id) { ui.lyAuto = ui.id; const y = yearOf(ui.id); if (y) ui.ly = y; }
  $('#side').innerHTML = `<b class="brand">Lam’s Education</b><p class="hsub">Teacher hub</p>${NAV.map(([g, it]) => `<p class="hg">${g}</p>${it.map(([k, n]) => `<button data-hub="${k}" ${ui.view === k ? 'aria-current="page"' : ''}>${n}</button>`).join('')}`).join('')}
  <p class="hg">Lessons and resources</p><input id="hsq" type="search" placeholder="Search all lessons" aria-label="Search all lessons" value="${esc(ui.q)}"><div id="hsl">${lessonTree()}</div>
  <button class="tp" data-mine aria-expanded="${!!ui.mineOpen}"><span>My lessons</span><small>${L.length}</small></button>${ui.mineOpen ? `<div class="lyd">${pickHTML()}${L.map(l => row(l.id)).join('')}${L.length ? '<button class="lk lkm" data-hub="mine">Manage or delete my lessons</button>' : ''}</div>` : ''}
  <button data-go="design" ${ui.view === 'design' ? 'aria-current="page"' : ''}>Lesson design</button>
  <p class="status">${esc(status)}</p><p class="bk"><button class="lk" id="bkSave">Save a backup</button> <label class="lk">Load a backup<input type="file" id="bkLoad" accept=".json,application/json"></label></p>`;
  $('#side').scrollTop = keepY;
};
/* Years open in place: topics, then lessons. Tapping a lesson opens it with this sidebar still here. */
function lessonTree() {
  if (ui.q.trim()) return sideList(pf.year, inYear(pf.year), []);
  return [7, 8, 9, 10].map(y => { const ids = inYear(y), open = ui.ly === y, done = ids.filter(id => taught()[id]).length;
    if (open && pf.year !== y) { pf.year = y; pf.top = -1; }
    return `<button class="tp ly" data-ly="${y}" aria-expanded="${open}"><span>Year ${y}</span><small>${done ? done + ' of ' : ''}${ids.length}</small></button>${open ? `<div class="lyd">${sideList(y, ids, [])}<button class="lk lkm" data-y="${y}">Year ${y} overview and ticks</button></div>` : ''}`; }).join('') + [11, 12].map(y => {
    const open = ui.ly === y, mine = customs().filter(l => COURSES[y].some(co => co[2].includes(l.st)));
    return `<button class="tp ly" data-ly="${y}" aria-expanded="${open}"><span>Year ${y}</span><small>${mine.length ? mine.length + ' planned' : ''}</small></button>${open ? `<div class="lyd">${COURSES[y].map(co => { const key = `${y}:${co[0]}`, op = ui.lc === key, L = customs().filter(l => co[2].includes(l.st));
      return `<button class="tp" data-lc="${key}" aria-expanded="${op}"><span>${esc(co[1])}</span><small>${L.length || ''}</small></button>${op ? co[2].map(k => SYL[k].items.map((x, i) => `<div class="sfi"><p>${esc(x[0])}<small>${esc(x[1])}</small></p>${L.filter(l => l.st === k && l.i === i).map(l => row(l.id)).join('')}<button class="lk lkm" data-snew="${k}:${i}">+ Plan a lesson</button></div>`).join('')).join('') : ''}`; }).join('')}</div>` : ''}`;
  }).join('');
}
$('#side').addEventListener('click', e => {
  const b = e.target.closest('[data-hub],[data-pick],[data-syy],[data-snew],[data-ly],[data-lc],[data-mine]'); if (!b) return; e.stopPropagation(); const d = b.dataset;
  if (d.hub) return go(d.hub);
  if (d.lc) { ui.lc = ui.lc === d.lc ? '' : d.lc; side(); return $(`#side [data-lc="${d.lc}"]`)?.scrollIntoView({block: 'nearest'}); }
  if (d.ly) { const y = +d.ly; ui.ly = ui.ly === y ? 0 : y; if (ui.ly && y < 11) { pf.year = y; pf.top = -1; savePrefs(); } side(); return $(`#side [data-ly="${y}"]`)?.scrollIntoView({block: 'nearest'}); }
  if ('mine' in d) { ui.mineOpen = !ui.mineOpen; return side(); }
  if ('pick' in d) { ui.pick = !ui.pick; return side(); }
  if (d.syy) { const y = +d.syy; ui.syy = ui.syy === y ? 0 : y; side(); return $(`#side [data-syy="${y}"]`)?.scrollIntoView({block: 'nearest'}); }
  if (d.snew) { const [st, i] = d.snew.split(':'), l = newFrom(st, +i); put(l.id, l); ui.id = l.id; ui.view = 'plan'; ui.edit = true; closeMenu(); render(); scrollTo(0, 0); ui.pick = false; ui.mineOpen = true; toast('New lesson started. Fill in each part, then close the editor.'); }
}, true);
$('#side').addEventListener('input', e => { if (e.target.id === 'hsq') { ui.q = e.target.value; $('#hsl').innerHTML = lessonTree(); return; } if (e.target.id !== 'sylq') return; ui.sylq = e.target.value; $('#sylb').innerHTML = pickBody(); });
function go(v) { ui.view = v; ui.edit = false; closeMenu(); render(); scrollTo(0, 0); }

render = function () { if (!HV.includes(ui.view)) return oldRender(); side(); PAGES[ui.view](); };

/* ---------- pages ---------- */
const page = (title, sub, body) => { $('#main').innerHTML = `<button id="menu">Menu</button><div class="hub"><header class="hh"><h1>${title}</h1>${sub ? `<p>${sub}</p>` : ''}</header>${body}</div>`; };
const noClasses = () => `<div class="card empty"><h2>Add your classes first</h2><p>The hub builds your day, timetable, curriculum map and print list from your classes.</p><div class="acts"><button class="go" data-hx="goto" data-a="classes">Add my classes</button><button data-hx="sample">Try it with sample classes</button></div></div>`;
const classTabs = (cid) => `<div class="chips" role="group" aria-label="Class">${hub().classes.map(c => `<button data-hx="pick" data-a="${c.id}" aria-pressed="${c.id === cid}">${esc(c.name)} <small>${yLabel(c)}</small></button>`).join('')}</div>`;
const pickCls = () => { const h = hub(); if (!cls(ui.hc)) ui.hc = h.classes[0]?.id; return cls(ui.hc); };
const wsBtns = (id, n) => id ? `<button class="hsm" data-hx="ws" data-a="${id}" data-k="student">Student PDF</button><button class="hsm" data-hx="ws" data-a="${id}" data-k="teacher">Teacher PDF</button>` : '';

/* today's timetable for a class list; each class period gets the next planned lesson in turn */
function dayPlan(dow, ab, date) {
  const h = hub(), used = {};
  return h.periods.map((p, i) => { const cid = h.tt[ab]?.[`${dow}-${i}`], c = cls(cid); if (!c || p[3]) return {p, c: null, brk: !!p[3]}; const key = `${date}|${i}`; if (h.skips[key]) return {p, c, key, skip: h.skips[key]}; const n = used[cid] = (used[cid] || 0) + 1; return {p, c, key, r: upcoming(cid)[n - 1]}; });
}
function printList(pw, only) {
  if (!pw) return [];
  const h = hub(), out = [], end = new Date(pw.mon.getTime() + 5 * 864e5);
  for (const c of h.classes.filter(c => !only || c.id === only)) for (const r of rowsOf(c.id)) if (r.t === pw.term && r.w === pw.week && r.l) out.push({c, r, n: copiesOf(c)});
  for (const x of h.exams) if (x.kind !== 'date' && (!only || x.c === only || x.c === 'all') && D(x.d) >= pw.mon && D(x.d) < end) { const cs = (x.c === 'all' ? h.classes : [cls(x.c)].filter(Boolean)).filter(c => !only || c.id === only); out.push({exam: x, n: cs.reduce((s, c) => s + copiesOf(c), 0), cs}); }
  return out;
}
const printHTML = (pw, short, only) => { const L = printList(pw, only); if (!pw) return '<p class="muted">No teaching weeks left this year.</p>'; const tot = L.reduce((s, x) => s + x.n, 0);
  return `<p class="hbig">${tot} <span>copies${only ? ' for ' + esc(cls(only).name) : ''} in Term ${pw.term}, Week ${pw.week} (week of ${pw.mon.toLocaleDateString('en-AU', {day: 'numeric', month: 'short'})})</span></p>${L.length ? `<ul class="pl">${(short ? L.slice(0, 6) : L).map(x => x.exam ? `<li><span class="n">${x.n}</span><span><b>${esc(x.exam.name)}</b><small>${x.cs.map(c => esc(c.name)).join(', ')} · ${nice(x.exam.d)}</small></span></li>` : `<li><span class="n">${x.n}</span><span><button class="lk" data-open="${esc(x.r.l)}">${fmt(rowName(x.r))}</button><small>${esc(x.c.name)} · ${x.c.n} students + ${x.c.sp || 0} spare</small></span><span class="pa">${short ? '' : wsBtns(x.r.l)}<label class="pr"><input type="checkbox" data-hk="printed" data-c="${x.c.id}" data-r="${x.r.id}" ${x.r.pr ? 'checked' : ''}> Printed</label></span></li>`).join('')}</ul>${short && L.length > 6 ? `<button class="lk" data-hx="goto" data-a="map">See all ${L.length} in the curriculum map</button>` : ''}` : '<p class="muted">Nothing planned for this week yet. Plan lessons in the curriculum map.</p>'}`; };

const PAGES = {};
PAGES.day = () => {
  const h = hub(), now = new Date(), w = when(), dow = (now.getDay() + 6) % 7, pw = planWeek(), todayOn = w.term && w.on && dow < 5;
  if (!h.classes.length) return page('My day', '', bandHTML(w, countdowns(w)) + noClasses() + resHTML());
  let back = null;
  if (!todayOn) { let d = w.term ? new Date(day0(now).getTime() + 864e5) : w.next ? D(w.next[2]) : null; if (d && w.term) { for (let i = 0; i < 14; i++) { const x = when(d); if (x.term && x.on && (d.getDay() + 6) % 7 < 5) break; d = new Date(d.getTime() + 864e5); } } if (d) { const x = when(d); back = {d, dow: (d.getDay() + 6) % 7, ab: x.ab || (w.next ? abOf(firstWeek(w.next)) : 'A'), first: !w.term}; } }
  const showDate = todayOn ? iso(now) : back ? iso(back.d) : '', show = todayOn ? dayPlan(dow, w.ab, showDate) : back ? dayPlan(back.dow, back.ab, showDate) : [];
  const soon = h.exams.filter(x => daysTo(x.d) >= 0).sort((a, b) => D(a.d) - D(b.d)).slice(0, 4);
  const L = printList(pw), tot = L.reduce((s, x) => s + x.n, 0), nClass = show.filter(x => x.c && !x.skip).length, nAll = show.filter(x => x.c).length, allSkip = nAll > 0 && nClass === 0;
  const cd = countdowns(w), teachL = show.filter(x => x.c);
  page('My day', '', `${bandHTML(w, [...cd, [tot, 'copies to print this week'], [soon[0] ? Math.max(0, daysTo(soon[0].d)) : '–', soon[0] ? 'days till ' + plain(soon[0].name) : 'no assessments set']], teachL.length ? `<div class="bl"><p>${todayOn ? 'Teaching today' : back?.first ? 'Teaching on your first day back' : 'Teaching next school day'} · ${nClass} lesson${nClass === 1 ? '' : 's'}${nAll > nClass ? ` · ${nAll - nClass} skipped` : ''}</p><ul>${teachL.map(x => `<li><time>${x.p[1]}</time>${chip(x.c)} ${x.skip ? `<span class="muted">Skipped · ${esc(x.skip)}</span>` : x.r ? `<button class="lk in" data-open="${esc(x.r.l || '')}">${fmt(rowName(x.r))}</button>${x.r.done ? ' <span class="tk2">✓</span>' : ''}` : '<span class="muted">Nothing planned</span>'}</li>`).join('')}</ul></div>` : '')}
  <div class="g2"><section class="card"><div class="ch"><h2>${todayOn ? 'Today’s lessons' : back ? `${back.first ? 'First day back' : 'Next school day'} · ${back.d.toLocaleDateString('en-AU', {weekday: 'long', day: 'numeric', month: 'long'})}` : 'Today'}</h2><span class="pa">${nAll ? `<button class="hsm" data-hx="${allSkip ? 'unskipday' : 'skipday'}" data-a="${showDate}">${allSkip ? 'Undo skipped day' : 'Skip the whole day'}</button>` : ''}<button class="lk" data-hx="goto" data-a="tt">Timetable</button></span></div>
  ${show.length && nAll ? `<ol class="les">${show.map(x => x.brk ? `<li class="brk"><time>${x.p[1]}</time><span>${esc(x.p[0])}</span></li>` : x.skip ? `<li class="skp"><time>${x.p[1]}<small>${x.p[2]}</small></time><div><p>${chip(x.c)} <small>${esc(x.p[0])}</small></p><p class="la"><span class="skt">Skipped</span><select class="hsel" data-hk="skipwhy" data-a="${x.key}" aria-label="Why this lesson is skipped">${WHY.map(y => `<option ${y === x.skip ? 'selected' : ''}>${esc(y)}</option>`).join('')}</select><button class="hsm" data-hx="unskip" data-a="${x.key}">Undo</button></p><p class="muted sm2">This class’s lesson moves to its next period.</p></div></li>` : x.c ? `<li><time>${x.p[1]}<small>${x.p[2]}</small></time><div><p>${chip(x.c)} <small>${esc(x.p[0])}</small></p>${x.r ? `<p class="hlt"><button class="lk" data-open="${esc(x.r.l || '')}" ${x.r.l ? '' : 'disabled'}>${fmt(rowName(x.r))}</button></p><p class="la">${x.r.l ? `<button class="hsm go" data-hx="teach" data-a="${x.r.l}">Teach</button>` : ''}${wsBtns(x.r.l)}<span class="cp">${copiesOf(x.c)} copies</span>${x.r.done ? '<span class="tk2">✓ Taught</span>' : `<button class="hsm" data-hx="done" data-c="${x.c.id}" data-r="${x.r.id}">Mark taught</button><button class="hsm" data-hx="skip" data-a="${x.key}" title="No lesson this period, for example an event">Skip</button>`}</p>` : `<p class="muted">Nothing planned. <button class="lk in" data-hx="plan" data-a="${x.c.id}">Plan this class</button> · <button class="lk in" data-hx="skip" data-a="${x.key}">Skip</button></p>`}</div></li>` : `<li class="free"><time>${x.p[1]}</time><span>${esc(x.p[0])} · Free</span></li>`).join('')}</ol>` : `<p class="muted">${todayOn ? 'No classes on your timetable today.' : 'No classes today.'} ${nAll ? '' : '<button class="lk in" data-hx="goto" data-a="tt">Set up your timetable</button>'}</p>`}</section>
  <div class="col"><section class="card"><h2>To do</h2><ul class="todo">${h.tasks.map(t => `<li${t.done ? ' class="dn"' : ''}><input type="checkbox" data-hk="task" data-a="${t.id}" aria-label="Done: ${esc(t.t)}" ${t.done ? 'checked' : ''}><span>${esc(t.t)}</span><button class="hdel" data-hx="deltask" data-a="${t.id}" aria-label="Remove task">×</button></li>`).join('')}</ul><form class="add" data-hf="task"><input name="t" placeholder="Add a task" aria-label="Add a task" autocomplete="off"><button class="go" aria-label="Add task">+</button></form>${h.tasks.some(t => t.done) ? '<button class="lk" data-hx="cleartasks">Clear finished tasks</button>' : ''}</section>
  <section class="card"><div class="ch"><h2>Coming up</h2><button class="lk" data-hx="goto" data-a="exams">All dates</button></div>${soon.length ? `<ul class="cu">${soon.map(x => `<li><span class="dt"><b>${D(x.d).getDate()}</b>${D(x.d).toLocaleDateString('en-AU', {month: 'short'})}</span><span><b>${esc(x.name)}</b><small>${x.c === 'all' ? 'All classes' : esc(cls(x.c)?.name || '')} · ${inSoon(daysTo(x.d))}${x.kind === 'date' ? '' : ' · ' + STEPS[x.s || 0]}</small></span></li>`).join('')}</ul>` : '<p class="muted">No dates yet.</p>'}</section></div></div>
  <section class="card"><div class="ch"><h2>This week</h2>${pw ? `<span class="muted">Term ${pw.term}, Week ${pw.week} · Week ${pw.ab}</span>` : ''}</div>${pw ? weekHTML(pw) : ''}</section>
  <div class="g2"><section class="card"><div class="ch"><h2>Print list</h2><button class="lk" data-hx="goto" data-a="map">Curriculum map</button></div>${printHTML(pw, true)}</section>
  <section class="card"><div class="ch"><h2>Coverage</h2><button class="lk" data-hx="goto" data-a="cover">Details</button></div>${h.classes.map(c => { const v = cover(c); return `<div class="cvb"><p>${chip(c)} <span>${v.done} of ${v.all.length} outcomes</span></p><div class="tr"><i style="width:${v.all.length ? Math.round(100 * v.done / v.all.length) : 0}%"></i></div></div>`; }).join('')}</section></div>
  ${resHTML()}`);
};
/* days till school and days till the holidays; in term time, school days left this term */
function countdowns(w) {
  const h = hub(), t = day0(new Date());
  if (w.term) { const tr = h.terms.find(x => x[0] === w.term); let n = 0; for (const d = new Date(t), end = D(tr[3]); d <= end; d.setDate(d.getDate() + 1)) if (d.getDay() % 6 && !PH.includes(iso(d))) n++; const nx = h.terms.find(x => x[0] === w.term + 1); return [[Math.max(0, daysTo(tr[3]) + 1), 'days till the holidays'], [n, `school days left in Term ${w.term}`], ...(w.on ? [] : [[daysTo(tr[2]), 'days till students start']])]; }
  if (w.next) return [[daysTo(w.next[2]), `days till school (Term ${w.next[0]})`], [daysTo(w.next[3]) + 1, `days till the Term ${w.next[0]} holidays`]];
  return [];
}
const bandHTML = (w, stats, extra = '') => { const n = new Date(); return `<section class="band"><div><p class="hclk" id="hClock">${n.toLocaleTimeString('en-AU', {hour: 'numeric', minute: '2-digit'})}</p><p class="date">${n.toLocaleDateString('en-AU', {weekday: 'long', day: 'numeric', month: 'long', year: 'numeric'})}</p><p class="term">${esc(termLabel())}</p></div>${stats ? `<dl>${stats.map(([v, k]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>` : ''}${extra}</section>`; };
const resHTML = () => `<section class="card res"><div class="ch"><h2>Maths lessons and resources</h2></div><p class="muted">Ready-to-teach lessons for Years 7 to 10, and the NESA focus areas for Years 11 and 12 (Standard, Advanced, Extension 1 and Extension 2) to plan your own. Pick a year to open it in the sidebar.</p><div class="acts">${[7, 8, 9, 10, 11, 12].map(n => `<button data-hx="ly" data-a="${n}">Year ${n}</button>`).join('')}<button data-hx="newpick">+ Plan a new lesson</button></div></section>`;
function weekHTML(pw) {
  const h = hub(), used = {}, per = h.periods.map((p, i) => [p, i]).filter(([p]) => !p[3]);
  return `<div class="wkg scroll"><table><thead><tr><th></th>${DAYS.map((d, i) => `<th>${d.slice(0, 3)} <small>${new Date(pw.mon.getTime() + i * 864e5).getDate()}</small></th>`).join('')}</tr></thead><tbody>${per.map(([p, i]) => `<tr><th>${esc(p[0])}<small>${p[1]}</small></th>${DAYS.map((_, d) => { const c = cls(h.tt[pw.ab]?.[`${d}-${i}`]); if (!c) return '<td></td>'; return `<td>${chip(c)}</td>`; }).join('')}</tr>`).join('')}</tbody></table></div>${(() => { const out = h.classes.map(c => { const rs = rowsOf(c.id).filter(r => r.t === pw.term && r.w === pw.week); return rs.length ? `<li>${chip(c)} ${rs.map(r => `<button class="lk in${r.done ? ' dn' : ''}" data-open="${esc(r.l || '')}">${fmt(rowName(r))}</button>`).join(' · ')}</li>` : ''; }).join(''); return out ? `<ul class="wl">${out}</ul>` : ''; })()}`;
}

PAGES.tt = () => {
  const h = hub(); if (!h.classes.length) return page('Timetable', 'Your week A and week B periods.', noClasses());
  const ab = ui.hab || when().ab || 'A';
  page('Timetable', `Pick a class for each period. ${termLabel()}.`, `<div class="chips" role="group" aria-label="Week">${['A', 'B'].map(x => `<button data-hx="ab" data-a="${x}" aria-pressed="${x === ab}">Week ${x}</button>`).join('')}<button data-hx="copyab" data-a="${ab}">Copy week ${ab} to week ${ab === 'A' ? 'B' : 'A'}</button></div>
  <div class="card scroll"><table class="tt"><thead><tr><th></th>${DAYS.map(d => `<th>${d}</th>`).join('')}</tr></thead><tbody>${h.periods.map((p, i) => p[3] ? `<tr class="brk"><th>${esc(p[0])}<small>${p[1]}–${p[2]}</small></th><td colspan="5"></td></tr>` : `<tr><th>${esc(p[0])}<small>${p[1]}–${p[2]}</small></th>${DAYS.map((_, d) => { const v = h.tt[ab][`${d}-${i}`] || '', c = cls(v); return `<td${c ? ` style="--cb:${PAL[c.p % 6][0]};--cf:${PAL[c.p % 6][1]}" class="on"` : ''}><select data-hk="slot" data-a="${ab}|${d}-${i}" aria-label="${DAYS[d]} ${esc(p[0])}, week ${ab}"><option value="">Free</option>${h.classes.map(c => `<option value="${c.id}" ${c.id === v ? 'selected' : ''}>${esc(c.name)}</option>`).join('')}</select></td>`; }).join('')}</tr>`).join('')}</tbody></table></div>
  <p class="muted">${h.classes.map(c => `${esc(c.name)}: ${slotsOf(c.id)} lessons a fortnight`).join(' · ')}. Change bell times on the <button class="lk in" data-hx="goto" data-a="classes">Classes</button> page.</p>`);
};

PAGES.map = () => {
  const h = hub(); if (!h.classes.length) return page('Curriculum map', 'Your lessons week by week.', noClasses());
  const c = pickCls(), rs = sortRows(rowsOf(c.id)), ids = lessonsFor(c), pw = planWeek(ui.pw || 0), opts = h.terms.flatMap(tr => Array.from({length: termWeeks(tr)}, (_, i) => [tr[0], i + 1]));
  const done = rs.filter(r => r.done).length;
  page('Curriculum map', 'Every lesson for the year, with its outcome, worksheet and how many copies to print.', `${classTabs(c.id)}
  <div class="g2"><section class="card"><h2>${chip(c)} ${yLabel(c)}</h2><p>${rs.length} lessons planned · ${done} taught · ${perWeek(c.id)} a week</p><p class="hbig">${copiesOf(c)} <span>copies of each worksheet (${c.n} students + ${c.sp || 0} spare)</span></p><div class="acts"><button data-hx="fill" data-a="${c.id}" ${rs.length ? '' : 'class="go"'}>${senior(c) ? (rs.length ? 'Start again from the NESA focus areas' : 'Fill from the NESA focus areas') : rs.length ? 'Start again from the Year ' + c.y + ' lessons' : 'Fill from the Year ' + c.y + ' lessons'}</button><button data-hx="addrow" data-a="${c.id}">Add a lesson</button></div></section>
  <section class="card"><div class="ch"><h2>Print list</h2><div class="chips hsm" role="group" aria-label="Which week">${['This week', 'Next week'].map((n, i) => `<button data-hx="pw" data-a="${i}" aria-pressed="${(ui.pw || 0) === i}">${n}</button>`).join('')}</div></div>${printHTML(pw, false, c.id)}${(() => { const all = printList(pw).reduce((n, x) => n + x.n, 0); return h.classes.length > 1 ? `<p class="muted">All classes that week: ${all} copies.</p>` : ''; })()}</section></div>
  ${rs.length ? `<div class="card scroll"><table class="cm"><thead><tr><th>Week</th><th>Lesson</th><th>Outcome</th><th>Worksheet</th><th>Copies</th><th>Taught</th><th></th></tr></thead><tbody>${rs.map((r, i) => { const nw = i === 0 || wkKey(r.t, r.w) !== wkKey(rs[i - 1].t, rs[i - 1].w), cur = pw && r.t === pw.term && r.w === pw.week; return `${nw && (i === 0 || r.t !== rs[i - 1].t) ? `<tr class="th"><th colspan="7">Term ${r.t}</th></tr>` : ''}<tr class="${nw ? 'nw' : ''}${cur ? ' cur' : ''}${r.done ? ' dn' : ''}"><td><select data-hk="rweek" data-c="${c.id}" data-r="${r.id}" aria-label="Week">${opts.map(([t, w]) => `<option value="${t}-${w}" ${t === r.t && w === r.w ? 'selected' : ''}>T${t} W${w} · ${abOf(w)}</option>`).join('')}</select></td>
  <td class="ln"><select data-hk="rles" data-c="${c.id}" data-r="${r.id}" aria-label="Lesson"><option value="">${senior(c) ? 'Not planned yet' : 'Own lesson'}</option>${ids.map(id => `<option value="${id}" ${id === r.l ? 'selected' : ''}>${esc(plain(nameOf(id)))}</option>`).join('')}</select>${r.l ? `<button class="lk" data-open="${esc(r.l)}">Open lesson</button>` : `<input data-hk="rtitle" data-c="${c.id}" data-r="${r.id}" value="${esc(r.title || '')}" placeholder="Lesson title" aria-label="Lesson title">${planItem(c, r) ? `<button class="lk" data-hx="planrow" data-c="${c.id}" data-r="${r.id}">Plan this lesson</button>` : ''}`}</td>
  <td>${r.l ? `<code>${esc(r.code || codeOf(r.l))}</code>` : `<input class="code" data-hk="rcode" data-c="${c.id}" data-r="${r.id}" value="${esc(r.code || '')}" placeholder="${senior(c) ? 'MAV-11-…' : 'MA4-…'}" aria-label="Outcome code">`}</td>
  <td class="wsb">${wsBtns(r.l) || '<span class="muted">–</span>'}</td><td class="num">${r.l ? copiesOf(c) : '–'}</td><td><input type="checkbox" data-hk="rdone" data-c="${c.id}" data-r="${r.id}" aria-label="Taught" ${r.done ? 'checked' : ''}></td><td><button class="hdel" data-hx="delrow" data-c="${c.id}" data-r="${r.id}" aria-label="Remove lesson">×</button></td></tr>`; }).join('')}</tbody></table></div>` : `<p class="muted">No lessons mapped for ${esc(c.name)} yet. ${senior(c) ? `Fill the map from the ${esc(courseOf(c)[1])} focus areas, spread across the year${c.y === 12 ? ' up to the end of Term 3' : ''}, then plan each lesson.` : `Fill the map from the Year ${c.y} lessons in textbook order, then move lessons between weeks.`}</p>`}`);
};

PAGES.exams = () => {
  const h = hub(), xs = [...h.exams].sort((a, b) => D(a.d) - D(b.d)), nx = xs.find(x => x.kind !== 'date' && daysTo(x.d) >= 0);
  page('Assessments and key dates', 'Tap a status to move a task on: planned, paper written, printed, sat, marked, returned.', `${nx ? `<section class="band hsm"><div><p class="term">Next up</p><p class="hclk">${esc(nx.name)}</p><p class="date">${nice(nx.d, {weekday: 'long', day: 'numeric', month: 'long'})}${nx.e ? ' to ' + nice(nx.e) : ''} · ${inSoon(daysTo(nx.d))}</p></div><dl><div><dt>days to go</dt><dd>${daysTo(nx.d)}</dd></div><div><dt>copies</dt><dd>${(nx.c === 'all' ? h.classes : [cls(nx.c)].filter(Boolean)).reduce((s, c) => s + copiesOf(c), 0)}</dd></div></dl></section>` : ''}
  <section class="card"><h2>Add a date</h2><form class="hform" data-hf="exam"><label>What<input name="name" required placeholder="Topic test: Algebra" autocomplete="off"></label><label>Class<select name="c"><option value="all">All my classes</option>${h.classes.map(c => `<option value="${c.id}">${esc(c.name)}</option>`).join('')}</select></label><label>Kind<select name="kind"><option value="task">Assessment</option><option value="date">Key date</option></select></label><label>Date<input type="date" name="d" required></label><label>Ends (optional)<input type="date" name="e"></label><button class="go">Add</button></form></section>
  ${xs.length ? `<section class="card"><h2>This year</h2><ul class="cu ex">${xs.map(x => { const n = daysTo(x.d), past = n < 0 && !(x.e && daysTo(x.e) >= 0); return `<li class="${past ? 'past' : ''}"><span class="dt"><b>${D(x.d).getDate()}</b>${D(x.d).toLocaleDateString('en-AU', {month: 'short'})}</span><span><b>${esc(x.name)}</b><small>${x.c === 'all' ? 'All classes' : esc(cls(x.c)?.name || 'Class removed')} · ${nice(x.d)}${x.e ? ' – ' + nice(x.e) : ''} · ${inSoon(n)}</small></span>${x.kind === 'date' ? '<span class="hst k">Key date</span>' : `<button class="hst s${x.s || 0}" data-hx="step" data-a="${x.id}" title="Move to the next step">${STEPS[x.s || 0]}</button>`}<button class="hdel" data-hx="delexam" data-a="${x.id}" aria-label="Remove ${esc(x.name)}">×</button></li>`; }).join('')}</ul></section>` : ''}`);
};

/* outcomes for a class: the outcomes its year's lessons teach, covered when a mapped lesson is ticked or the lesson is marked as taught */
/* the syllabus item a map row belongs to, for Plan this lesson */
const planItem = (c, r) => { if (r.sk && SYL[r.sk]?.items[r.si]) return [r.sk, r.si]; if (!r.code) return null; for (const k of keysOf(c)) { const i = SYL[k].items.findIndex(x => x[1] === r.code); if (i >= 0) return [k, i]; } return null; };
function coverSenior(c) {
  const rows = rowsOf(c.id), tk = taught(), my = customs();
  const all = keysOf(c).flatMap(k => SYL[k].items.map((x, i) => { const rs = rows.filter(r => (r.code || codeOf(r.l)) === x[1]), n = rs.length || 1; let doneN = rs.filter(r => r.done).length; if (!rs.length && my.some(l => l.st === k && l.i === i && tk[l.id])) doneN = 1; return {x, k, n, doneN: Math.min(doneN, n), planned: rs.find(r => !r.done)}; }));
  return {all, done: all.filter(a => a.doneN >= a.n).length, part: all.filter(a => a.doneN && a.doneN < a.n).length};
}
function cover(c) {
  if (senior(c)) return coverSenior(c);
  const ids = inYear(c.y), codes = [...new Set(ids.map(codeOf).filter(Boolean))], rows = rowsOf(c.id), tk = taught(), all = [];
  for (const k of c.y < 9 ? ['s4'] : ['s5', 'p5']) SYL[k].items.forEach(x => { if (!codes.includes(x[1])) return; const mine = rows.filter(r => (r.code || codeOf(r.l)) === x[1]), L = ids.filter(id => codeOf(id) === x[1]); const doneN = L.filter(id => tk[id] || mine.some(r => r.l === id && r.done)).length; all.push({x, k, n: L.length, doneN, planned: mine.filter(r => !r.done)[0]}); });
  rows.filter(r => !r.l && r.code && r.done).forEach(r => { const it = all.find(a => a.x[1] === r.code); if (it && !it.doneN) it.doneN = 1; });
  return {all, done: all.filter(a => a.doneN >= a.n && a.n || a.doneN && a.n === 0).length, part: all.filter(a => a.doneN && a.doneN < a.n).length};
}
PAGES.cover = () => {
  const h = hub(); if (!h.classes.length) return page('Coverage', 'Which outcomes each class has covered.', noClasses());
  const c = pickCls(), v = cover(c), pc = v.all.length ? Math.round(100 * v.done / v.all.length) : 0;
  page('Coverage', senior(c) ? `NESA ${esc(courseOf(c)[1])} 11–12 (2024) outcomes for ${yLabel(c)}. An outcome is covered when all its lessons in the curriculum map are ticked as taught.` : `NESA Mathematics K–10 outcomes taught by the Year ${c.y} lessons. An outcome is covered when all its lessons are ticked as taught.`, `${classTabs(c.id)}
  <section class="band hsm"><div><p class="term">${esc(c.name)} · ${yLabel(c)}</p><p class="hclk">${v.done} of ${v.all.length} outcomes covered</p><p class="date">${v.part} started · ${v.all.length - v.done - v.part} not started</p></div><div class="ring" style="--p:${pc}"><b>${pc}%</b></div></section>
  <section class="card"><ul class="ov">${v.all.map(a => { const st = a.doneN >= a.n ? 'Covered' : a.doneN ? `${a.doneN} of ${a.n} lessons` : a.planned ? `Planned · T${a.planned.t} W${a.planned.w}` : 'Not planned yet'; return `<li class="${a.doneN >= a.n ? 'ok' : a.doneN ? 'pt' : ''}"><div><b>${esc(a.x[0])}</b><small><code>${a.x[1]}</code> ${esc(a.x[2])}</small></div><div class="tr"><i style="width:${a.n ? Math.round(100 * a.doneN / a.n) : 0}%"></i></div><span class="hst">${st}</span></li>`; }).join('')}</ul></section>`);
};

PAGES.classes = () => {
  const h = hub();
  page('Classes', 'Your Maths classes, bell times and term dates. Class sizes set how many copies to print.', `<section class="card"><div class="ch"><h2>My classes</h2>${h.classes.length ? '' : '<button class="lk" data-hx="sample">Try it with sample classes</button>'}</div>${h.classes.length ? `<div class="scroll"><table class="cls"><thead><tr><th>Class</th><th>Year and course</th><th>Students</th><th>Spare copies</th><th>Copies to print</th><th>Colour</th><th></th></tr></thead><tbody>${h.classes.map(c => `<tr><td><input data-hk="cname" data-a="${c.id}" value="${esc(c.name)}" aria-label="Class name"></td><td><select data-hk="cyear" data-a="${c.id}" aria-label="Year and course">${ycOpts(ycVal(c))}</select></td><td><input type="number" min="1" max="40" data-hk="cn" data-a="${c.id}" value="${c.n}" aria-label="Students"></td><td><input type="number" min="0" max="20" data-hk="csp" data-a="${c.id}" value="${c.sp || 0}" aria-label="Spare copies"></td><td class="num" id="cp-${c.id}">${copiesOf(c)}</td><td><div class="sw">${PAL.map((p, i) => `<button data-hx="col" data-a="${c.id}" data-k="${i}" style="background:${p[0]};border-color:${i === c.p % 6 ? p[1] : 'transparent'}" aria-label="Colour ${i + 1}" aria-pressed="${i === c.p % 6}"></button>`).join('')}</div></td><td><button class="hdel" data-hx="delclass" data-a="${c.id}" aria-label="Remove ${esc(c.name)}">×</button></td></tr>`).join('')}</tbody></table></div>` : ''}
  <form class="hform" data-hf="class"><label>Class name<input name="name" required placeholder="8M2" autocomplete="off"></label><label>Year and course<select name="y">${ycOpts('7')}</select></label><label>Students<input type="number" name="n" min="1" max="40" value="28" required></label><label>Spare copies<input type="number" name="sp" min="0" max="20" value="2"></label><button class="go">Add class</button></form><p class="muted">Students are counted, never named. Keep names, medical details and contact details in your school’s own system.</p></section>
  <div class="g2"><section class="card"><h2>Bell times</h2><table class="bell">${h.periods.map((p, i) => `<tr><td><input data-hk="pname" data-a="${i}" value="${esc(p[0])}" aria-label="Period name"></td><td><input type="time" data-hk="ps" data-a="${i}" value="${p[1]}" aria-label="Starts"></td><td><input type="time" data-hk="pe" data-a="${i}" value="${p[2]}" aria-label="Ends"></td><td><label class="pr"><input type="checkbox" data-hk="pb" data-a="${i}" ${p[3] ? 'checked' : ''}> Break</label></td><td><button class="hdel" data-hx="delper" data-a="${i}" aria-label="Remove ${esc(p[0])}">×</button></td></tr>`).join('')}</table><button class="lk" data-hx="addper">Add a period</button></section>
  <section class="card"><h2>Term dates</h2><p class="muted">NSW public schools, Eastern division, 2027. Week 1 is the week of the first staff day.</p><table class="bell"><tr><th></th><th>Week 1 starts</th><th>Students start</th><th>Last day</th></tr>${h.terms.map((t, i) => `<tr><th>Term ${t[0]}</th>${[1, 2, 3].map(j => `<td><input type="date" data-hk="term" data-a="${i}" data-k="${j}" value="${t[j]}" aria-label="Term ${t[0]}"></td>`).join('')}</tr>`).join('')}</table><label class="pr"><input type="checkbox" data-hk="swap" ${h.swap ? 'checked' : ''}> Week 1 of each term is Week B</label></section></div>`);
};

/* marks and reports: students by number only */
const GR = [[85, 'A'], [70, 'B'], [50, 'C'], [35, 'D'], [0, 'E']];
const grade = p => p == null ? '' : GR.find(([m]) => p >= m)[1];
function markData(c) {
  const h = hub(), m = h.marks[c.id] || (h.marks[c.id] = {s: {}, out: {}, com: {}}), tasks = h.exams.filter(x => x.kind !== 'date' && (x.c === c.id || x.c === 'all')).sort((a, b) => D(a.d) - D(b.d));
  const st = Array.from({length: +c.n || 0}, (_, i) => { const row = m.s[i + 1] || {}, ps = tasks.map(t => { const v = row[t.id], o = +m.out[t.id] || 100; return v === '' || v == null || isNaN(+v) ? null : Math.max(0, Math.min(100, 100 * +v / o)); }), got = ps.filter(p => p != null), avg = got.length ? got.reduce((a, b) => a + b, 0) / got.length : null; return {no: i + 1, row, ps, avg}; });
  return {m, tasks, st};
}
const NEXT = {A: 'keep choosing the challenge questions and explain each step in full sentences', B: 'check each step of a solution before moving on and try more multi-step problems', C: 'practise the core skills regularly and ask for help as soon as something is unclear', D: 'complete the practice questions each lesson and use worked examples as a guide', E: 'attend support sessions and revise the basic skills each week with guided practice'};
const OPEN = {A: 'has shown an excellent understanding of', B: 'has shown a sound and growing understanding of', C: 'has shown a satisfactory understanding of', D: 'has shown a basic understanding of', E: 'is beginning to develop an understanding of'};
function draft(c, s, tasks) {
  const g = grade(s.avg); if (!g) return '';
  const topics = cover(c).all.filter(a => a.doneN).slice(0, 3).map(a => a.x[0].toLowerCase()), tp = topics.length ? topics.length > 1 ? topics.slice(0, -1).join(', ') + ' and ' + topics.at(-1) : topics[0] : 'this semester’s topics';
  const sc = tasks.map((t, i) => [t, s.ps[i]]).filter(x => x[1] != null).sort((a, b) => b[1] - a[1]), best = sc[0], low = sc.length > 1 ? sc.at(-1) : null;
  return `[Name] ${OPEN[g]} ${tp} in Mathematics.${best ? ` Their strongest result was in the ${plain(best[0].name)}.` : ''}${low && low[1] < best[1] - 10 ? ` They should revise the content from the ${plain(low[0].name)}.` : ''} To improve further, [Name] should ${NEXT[g]}.`;
}
PAGES.marks = () => {
  const h = hub(); if (!h.classes.length) return page('Marks and reports', 'Marks by student number, grades and report comments.', noClasses());
  const c = pickCls(), {m, tasks, st} = markData(c), cnt = GR.map(([, g]) => [g, st.filter(s => grade(s.avg) === g).length]);
  page('Marks and reports', 'Students are shown by number only. Marks turn into a rough A to E grade, and a draft comment uses [Name] so you can paste it into your school’s report system.', `${classTabs(c.id)}
  ${tasks.length ? `<section class="card"><div class="ch"><h2>${chip(c)} Marks</h2><div class="acts"><button class="hsm" data-hx="csv" data-a="${c.id}">Download marks (CSV)</button></div></div><div class="scroll"><table class="mk"><thead><tr><th>Student</th>${tasks.map(t => `<th>${esc(t.name)}<label class="hout">out of <input type="number" min="1" data-hk="out" data-c="${c.id}" data-a="${t.id}" value="${m.out[t.id] || 100}" aria-label="${esc(t.name)} out of"></label></th>`).join('')}<th>Average</th><th>Grade</th></tr></thead><tbody>${st.map(s => `<tr><th>No. ${s.no}</th>${tasks.map(t => `<td><input type="number" min="0" step="any" data-hk="mark" data-c="${c.id}" data-a="${s.no}" data-k="${t.id}" value="${esc(s.row[t.id] ?? '')}" aria-label="Student ${s.no}, ${esc(t.name)}"></td>`).join('')}<td class="num" id="av-${s.no}">${s.avg == null ? '–' : Math.round(s.avg) + '%'}</td><td class="num"><span class="gd g${grade(s.avg)}" id="gd-${s.no}">${grade(s.avg) || '–'}</span></td></tr>`).join('')}</tbody></table></div><p class="muted">Grades are a rough guide: A from 85%, B from 70%, C from 50%, D from 35%. Check them against your faculty’s marking guide. ${cnt.map(([g, n]) => `${g}: ${n}`).join(' · ')}</p></section>
  <section class="card"><div class="ch"><h2>Report comments</h2><div class="acts"><button class="hsm" data-hx="draftall" data-a="${c.id}">Draft empty comments</button><button class="hsm" data-hx="copyall" data-a="${c.id}">Copy all comments</button></div></div><div class="rc">${st.map(s => `<div><p><b>No. ${s.no}</b> <span class="gd g${grade(s.avg)}">${grade(s.avg) || '–'}</span> <button class="lk in" data-hx="draft" data-c="${c.id}" data-a="${s.no}">Draft</button></p><textarea data-hk="com" data-c="${c.id}" data-a="${s.no}" aria-label="Comment for student ${s.no}" placeholder="Type a comment or tap Draft">${esc(m.com[s.no] || '')}</textarea></div>`).join('')}</div></section>` : `<div class="card empty"><h2>Add an assessment first</h2><p>Marks are entered against the assessments for ${esc(c.name)}.</p><button class="go" data-hx="goto" data-a="exams">Add an assessment</button></div>`}`);
};

/* ---------- my own lessons: list and delete ---------- */
function delLesson(id) {
  const name = plain(nameOf(id)) || 'Untitled lesson', h = hub();
  put(id, null);
  for (const cid in h.map) h.map[cid].forEach(r => { if (r.l === id) { r.l = ''; r.title = name; } });
  const t = {...taught()}; if (t[id]) { delete t[id]; put('taught', t); }
  save(); toast(`${name} deleted.`);
}
PAGES.mine = () => {
  const L = customs().sort((a, b) => (store[b.id]?.t || 0) - (store[a.id]?.t || 0));
  page('My lessons', 'Lessons you planned yourself or copied. Tap Delete twice to remove one. If it was in your curriculum map, that row keeps its title.', L.length ? `<div class="acts"><button class="go" data-hx="newpick">+ Plan a new lesson</button></div><section class="card"><ul class="mine">${L.map(l => { const it = SYL[l.st]?.items[l.i], when = store[l.id]?.t; return `<li><div><button class="lk" data-open="${esc(l.id)}">${fmt(l.t || 'Untitled lesson')}</button><small>${it ? `${esc(it[0])} · <code>${esc(it[1])}</code>` : ''}${when ? ` · changed ${new Date(when).toLocaleDateString('en-AU', {day: 'numeric', month: 'short', year: 'numeric'})}` : ''}</small></div><span class="pa"><button class="hsm" data-open="${esc(l.id)}">Open</button><button class="hsm del" data-hx="dellesson" data-a="${esc(l.id)}">Delete</button></span></li>`; }).join('')}</ul></section>` : `<div class="card empty"><h2>No lessons of your own yet</h2><p>Plan one from a NESA outcome, or open any lesson and choose Duplicate to make your own copy.</p><button class="go" data-hx="newpick">+ Plan a new lesson</button></div>`);
};
const oldPlan = plan;
plan = function () { oldPlan(); if (!String(ui.id).startsWith('my-') || !getDoc(ui.id)) return; const a = $('#main .head .acts'); if (a && !$('#delMine', a)) a.insertAdjacentHTML('beforeend', '<button id="delMine" class="del" data-hx="dellesson" data-a="' + esc(ui.id) + '">Delete lesson</button>'); };

/* ---------- sample classes ---------- */
function sample() {
  const h = hub(), add = [['7M2', 7, 27], ['8M1', 8, 29], ['9M3', 9, 25], ['10M1', 10, 24], ['11MAV', 11, 22, 'adv']].map(([name, y, n, co], i) => ({id: uid(), name, y, n, sp: 2, p: i, ...(co ? {co} : {})}));
  h.classes.push(...add);
  const teach = h.periods.map((p, i) => i).filter(i => !h.periods[i][3]);
  ['A', 'B'].forEach((w, wi) => DAYS.forEach((_, d) => teach.forEach((i, k) => { const c = add[(d + k + wi) % 6]; if (c && !h.tt[w][`${d}-${i}`]) h.tt[w][`${d}-${i}`] = c.id; })));
  add.forEach(fillMap);
  const pw = planWeek(); if (pw) add.forEach(c => rowsOf(c.id).forEach(r => { if (wkKey(r.t, r.w) < wkKey(pw.term, pw.week)) r.done = true; }));
  const t1 = h.terms[0];
  h.exams.push({id: uid(), name: 'Topic test: Computation', c: add[0].id, d: iso(new Date(D(t1[1]).getTime() + 5 * WEEK + 2 * 864e5)), s: 0}, {id: uid(), name: 'Term 1 common test', c: 'all', d: iso(new Date(D(t1[1]).getTime() + 9 * WEEK + 864e5)), s: 0}, {id: uid(), name: 'Parent teacher evening', c: 'all', kind: 'date', d: iso(new Date(D(t1[1]).getTime() + 7 * WEEK + 2 * 864e5))});
  h.tasks.push({id: uid(), t: 'Photocopy the Week 2 worksheets'}, {id: uid(), t: 'Set up seating plans'});
  save(); toast('Five sample classes added. Change or remove them on the Classes page.');
}

/* ---------- events ---------- */
const mrow = (cid, rid) => rowsOf(cid).find(r => r.id === rid);
const stay = f => { const y = scrollY; f(); scrollTo(0, y); };
const redraw = () => stay(() => PAGES[ui.view]());
async function download(name, text) { const data = new Blob([text], {type: 'text/csv'}); try { const dl = await window.claude?.use?.('downloads'); if (dl) return await dl.save({filename: name, data}); } catch (e) { if (e?.code === 'declined') return; } const a = document.createElement('a'); a.href = URL.createObjectURL(data); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); }
const main = $('#main');
main.addEventListener('click', e => {
  if (!HV.includes(ui.view) && !e.target.closest('[data-hx]')) return;
  const b = e.target.closest('[data-hx]'); if (!b) return; e.stopPropagation();
  const d = b.dataset, h = hub(), a = d.a;
  switch (d.hx) {
    case 'goto': return go(a);
    case 'view': ui.view = a; ui.edit = false; render(); return scrollTo(0, 0);
    case 'plan': ui.hc = a; return go('map');
    case 'dellesson': return twice(b, () => { const here = ui.view === 'plan' && ui.id === a; delLesson(a); if (here) { ui.view = 'mine'; ui.edit = false; ui.id = 'y7-add-whole'; } render(); if (here) scrollTo(0, 0); });
    case 'ly': { ui.ly = +a; if (+a < 11) { pf.year = +a; pf.top = -1; savePrefs(); } side(); $('#side').classList.add('open'); $(`#side [data-ly="${a}"]`)?.scrollIntoView({block: 'start', behavior: 'smooth'}); return; }
    case 'newpick': { ui.mineOpen = true; ui.pick = true; side(); $('#side').classList.add('open'); $('#side .pick')?.scrollIntoView({block: 'start', behavior: 'smooth'}); $('#sylq')?.focus({preventScroll: true}); return; }
    case 'sample': sample(); return render();
    case 'pick': ui.hc = a; return redraw();
    case 'ab': ui.hab = a; return redraw();
    case 'copyab': { const to = a === 'A' ? 'B' : 'A'; h.tt[to] = {...h.tt[a]}; save(); toast(`Week ${a} copied to week ${to}.`); return redraw(); }
    case 'pw': ui.pw = +a; return redraw();
    case 'teach': ui.id = a; ui.view = 'plan'; render(); return teach();
    case 'ws': return makeSheetPDF(LL(a), d.k, b);
    case 'done': { const r = mrow(d.c, d.r); if (r) { r.done = true; r.dd = iso(new Date()); if (r.l) setTaught(r.l, true); save(); toast('Marked as taught.'); } return redraw(); }
    case 'skip': h.skips[a] = 'Event'; save(); toast('Lesson skipped. It moves to this class’s next period.'); return redraw();
    case 'unskip': delete h.skips[a]; save(); return redraw();
    case 'skipday': { const dd = D(a), w2 = when(dd), dow2 = (dd.getDay() + 6) % 7; dayPlan(dow2, w2.ab || abOf(1), a).filter(x => x.c).forEach(x => { h.skips[x.key] = h.skips[x.key] || 'Event'; }); save(); toast('Whole day skipped. Lessons move to each class’s next period.'); return redraw(); }
    case 'unskipday': Object.keys(h.skips).forEach(k => { if (k.startsWith(a + '|')) delete h.skips[k]; }); save(); return redraw();
    case 'planrow': { const c = cls(d.c), r = mrow(d.c, d.r), it = planItem(c, r); if (!it) return; const l = newFrom(it[0], it[1]); if (r.title) l.t = r.title.replace(/ · lesson (\d+) of \d+$/, ': lesson $1'); put(l.id, l); r.l = l.id; r.code = SYL[it[0]].items[it[1]][1]; save(); ui.id = l.id; ui.view = 'plan'; ui.edit = true; render(); scrollTo(0, 0); return toast('Lesson started and linked to this row of the map.'); }
    case 'fill': { const c = cls(a); if (rowsOf(a).length) return twice(b, () => { fillMap(c); redraw(); toast(senior(c) ? 'Map rebuilt from the NESA focus areas.' : `Map rebuilt from the Year ${c.y} lessons.`); }); fillMap(c); return redraw(); }
    case 'addrow': { const pw = planWeek() || {term: 1, week: 2}; rowsOf(a).push({id: uid(), t: pw.term, w: pw.week, l: '', title: '', code: ''}); save(); return redraw(); }
    case 'delrow': h.map[d.c] = rowsOf(d.c).filter(r => r.id !== d.r); save(); return redraw();
    case 'deltask': h.tasks = h.tasks.filter(t => t.id !== a); save(); return redraw();
    case 'cleartasks': h.tasks = h.tasks.filter(t => !t.done); save(); return redraw();
    case 'step': { const x = h.exams.find(x => x.id === a); x.s = ((x.s || 0) + 1) % STEPS.length; save(); return redraw(); }
    case 'delexam': return twice(b, () => { h.exams = h.exams.filter(x => x.id !== a); save(); redraw(); });
    case 'delclass': return twice(b, () => { h.classes = h.classes.filter(c => c.id !== a); delete h.map[a]; delete h.marks[a]; ['A', 'B'].forEach(w => Object.keys(h.tt[w]).forEach(k => { if (h.tt[w][k] === a) delete h.tt[w][k]; })); save(); redraw(); });
    case 'col': cls(a).p = +d.k; save(); return redraw();
    case 'addper': { const l = h.periods.at(-1); h.periods.push([`Period ${h.periods.filter(p => !p[3]).length + 1}`, l ? l[2] : '09:00', l ? l[2] : '10:00']); save(); return redraw(); }
    case 'delper': return twice(b, () => { const i = +a; ['A', 'B'].forEach(w => { const n = {}; for (const [k, v] of Object.entries(h.tt[w])) { const [dd, p] = k.split('-').map(Number); if (p !== i) n[`${dd}-${p > i ? p - 1 : p}`] = v; } h.tt[w] = n; }); h.periods.splice(i, 1); save(); redraw(); });
    case 'draft': { const c = cls(d.c), {m, tasks, st} = markData(c), s = st[+a - 1]; const t = draft(c, s, tasks); if (!t) return toast('Enter at least one mark first.'); m.com[a] = t; save(); return redraw(); }
    case 'draftall': { const c = cls(a), {m, tasks, st} = markData(c); let n = 0; st.forEach(s => { if (!m.com[s.no]) { const t = draft(c, s, tasks); if (t) { m.com[s.no] = t; n++; } } }); save(); toast(n ? `${n} comments drafted. Read each one before you use it.` : 'No empty comments with marks to draft.'); return redraw(); }
    case 'copyall': { const c = cls(a), {m, st} = markData(c), t = st.filter(s => m.com[s.no]).map(s => `No. ${s.no}\t${m.com[s.no]}`).join('\n'); if (!t) return toast('No comments to copy yet.'); navigator.clipboard?.writeText(t).then(() => toast('Comments copied.'), () => toast('Copying is blocked here. Select the comments and copy them instead.')); return; }
    case 'csv': { const c = cls(a), {m, tasks, st} = markData(c), q = v => `"${String(v).replace(/"/g, '""')}"`; const lines = [['Student', ...tasks.map(t => `${t.name} (out of ${m.out[t.id] || 100})`), 'Average %', 'Grade', 'Comment'].map(q).join(','), ...st.map(s => [`No. ${s.no}`, ...tasks.map(t => s.row[t.id] ?? ''), s.avg == null ? '' : Math.round(s.avg), grade(s.avg), m.com[s.no] || ''].map(q).join(','))]; return download(`${c.name} marks.csv`, lines.join('\n')); }
  }
}, true);
main.addEventListener('submit', e => {
  const f = e.target.closest('[data-hf]'); if (!f) return; e.preventDefault(); const h = hub(), v = Object.fromEntries(new FormData(f));
  if (f.dataset.hf === 'task') { if (!v.t.trim()) return; h.tasks.push({id: uid(), t: v.t.trim()}); save(); redraw(); $('[data-hf=task] input')?.focus(); }
  else if (f.dataset.hf === 'exam') { h.exams.push({id: uid(), name: v.name.trim(), c: v.c, kind: v.kind === 'date' ? 'date' : undefined, d: v.d, e: v.e || '', s: 0}); save(); redraw(); toast('Date added.'); }
  else if (f.dataset.hf === 'class') { const used = h.classes.map(c => c.p); h.classes.push({id: uid(), name: v.name.trim(), ...(([y, k]) => k ? {y: +y, co: k} : {y: +y})(String(v.y).split(':')), n: Math.max(1, +v.n || 1), sp: Math.max(0, +v.sp || 0), p: [0, 1, 2, 3, 4, 5].find(i => !used.includes(i)) ?? h.classes.length % 6}); save(); redraw(); toast(`${v.name.trim()} added. Set its periods on the Timetable page.`); }
});
const field = (e, live) => {
  const t = e.target, k = t.dataset.hk; if (!k || !HV.includes(ui.view)) return; e.stopPropagation(); const h = hub(), a = t.dataset.a, r = t.dataset.r ? mrow(t.dataset.c, t.dataset.r) : null, val = t.type === 'checkbox' ? t.checked : t.value;
  const typed = {cname: 1, cn: 1, csp: 1, pname: 1, rtitle: 1, rcode: 1, mark: 1, out: 1, com: 1};
  if (live ? !typed[k] : typed[k]) return;
  switch (k) {
    case 'skipwhy': h.skips[a] = val; save(); return redraw();
    case 'task': { const x = h.tasks.find(x => x.id === a); x.done = val; save(); return redraw(); }
    case 'printed': r.pr = val; return save();
    case 'slot': { const [w, s] = a.split('|'); if (val) h.tt[w][s] = val; else delete h.tt[w][s]; save(); return redraw(); }
    case 'rweek': { const [tt, w] = val.split('-').map(Number); r.t = tt; r.w = w; save(); return redraw(); }
    case 'rles': r.l = val; r.code = val ? codeOf(val) : r.code; save(); return redraw();
    case 'rtitle': r.title = val; return save();
    case 'rcode': r.code = val.trim(); return save();
    case 'rdone': r.done = val; r.dd = val ? iso(new Date()) : ''; if (r.l) setTaught(r.l, val); save(); return redraw();
    case 'cname': cls(a).name = val; return save();
    case 'cyear': setYC(cls(a), val); save(); return redraw();
    case 'cn': case 'csp': { const c = cls(a); c[k === 'cn' ? 'n' : 'sp'] = Math.max(k === 'cn' ? 1 : 0, Math.min(40, +val || 0)); save(); const o = $('#cp-' + a); if (o) o.textContent = copiesOf(c); return; }
    case 'pname': h.periods[+a][0] = val; return save();
    case 'ps': h.periods[+a][1] = val; return save();
    case 'pe': h.periods[+a][2] = val; return save();
    case 'pb': h.periods[+a][3] = val ? 1 : 0; save(); return redraw();
    case 'term': h.terms[+a][+t.dataset.k] = val; save(); return;
    case 'swap': h.swap = val; save(); return redraw();
    case 'out': { const {m} = markData(cls(t.dataset.c)); m.out[a] = Math.max(1, +val || 100); save(); return refreshMarks(t.dataset.c); }
    case 'mark': { const {m} = markData(cls(t.dataset.c)); (m.s[a] = m.s[a] || {})[t.dataset.k] = val; save(); return refreshMarks(t.dataset.c); }
    case 'com': { const {m} = markData(cls(t.dataset.c)); m.com[a] = val; return save(); }
  }
};
function refreshMarks(cid) { const {st} = markData(cls(cid)); st.forEach(s => { const av = $('#av-' + s.no), g = $('#gd-' + s.no); if (av) av.textContent = s.avg == null ? '–' : Math.round(s.avg) + '%'; if (g) { g.textContent = grade(s.avg) || '–'; g.className = 'gd g' + grade(s.avg); } }); }
main.addEventListener('input', e => field(e, true), true);
main.addEventListener('change', e => field(e, false), true);

setInterval(() => { const c = $('#hClock'); if (c && ui.view === 'day') c.textContent = new Date().toLocaleTimeString('en-AU', {hour: 'numeric', minute: '2-digit'}); }, 10000);
ui.view = 'day';
window.hubGo = go;
})();

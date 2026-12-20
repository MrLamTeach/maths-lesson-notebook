/* Turns the content bank + year map into lessons */
const PAIRS = /^(mx|bx|ax|xy|ab|ac|ad|bc|bd|bh|kx|lw|lh|wh|cd|mn|pq|rl|lwh|abc|rn|prn)$/, MATHCH = /[=+−×÷<>≤≥^²³₁₂0-9(){}|√±∗]/;
const minus = s => s.replace(/\^\{[^{}]*\}/g, m => m.replace(/-/g, '−')).replace(/(^|[\s(=×÷,{/<>≤≥:±+∣])-(?=[\d√({A-Za-z$□θπσ.△]|\s)/g, '$1−');
// italicise pronumerals, but not units, articles or words
function auto(s) {
  s = minus(s.replace(/\*/g, '∗')); let out = '', depth = 0;
  for (let i = 0; i < s.length;) {
    const c = s[i]; if (c === '{') depth++; if (c === '}') depth--;
    const m = /^[A-Za-z]+/.exec(s.slice(i)); if (!m) { out += c; i++; continue; }
    const p = s[i - 1] || '', w = p === '^' ? m[0][0] : m[0], q = s[i + w.length] || '', before = s.slice(0, i), pn = before.trimEnd().slice(-1), nn = s.slice(i + w.length).trimStart()[0] || '';
    let it = PAIRS.test(w) || (/^(at|ma|st)$/.test(w) && /[=+]/.test(pn));
    if (/^[a-z]$/.test(w)) {
      it = true;
      if (/[’'°]/.test(p) || /[’']/.test(q) || (p === '/' && !depth && /[a-zA-Z]/.test(s[i - 2] || ''))) it = false;
      else if (/[mgstlhc]/.test(w) && (/\d\s$/.test(before) || (q === '/' && !depth && /\d\s$/.test(before)))) it = false;
      else if (w === 'a') it = /[\d({\-−^]/.test(p) || /[\^²₁/})(]/.test(q) || /[=+−×÷<>≤≥]/.test(pn) || /^( when\b| if\b|\.| and b\b|, b\b)/.test(s.slice(i + 1)) || /\b(side|how|and a negative|negative) $/.test(before) || /[=+−×÷<>≤≥]/.test(nn);
    }
    if (p === '_') { out += w; i += w.length; continue; }
    out += it ? (p === '^' ? `{*${w}*}` : `*${w}*`) : w; i += w.length;
  }
  return out.replace(/\*p\*\.\*a\*/g, 'p.a').replace(/(\bmm to |\bkm and )\*([mh])\*/g, '$1$2');
}
const BANKS = {}, ENTRY = {}, ORDER = {};
BANK.join('\n').split(/^@/m).slice(1).forEach(b => { const L = b.trim().split('\n'), [id, t, code, w] = L[0].split('|'), o = {id, t, code, w, k: [], s: []};
  L.slice(1).forEach(l => { const k = l[0], v = l.slice(2); if (k === 'k') o.k.push(v); else if (k === '=') o.k.push('= ' + v); else if (k === 'x') o.s.unshift(v); else if (k === '-') o.s.push(v); else o['_' + k] = v; }); BANKS[id] = o; });
Object.entries(YEARS).forEach(([y, tops]) => { ORDER[y] = []; tops.forEach(([tp, e], n) => e.split('\n').forEach(l => { const [a, name] = l.split('|'), [c, r] = a.split(' '), id = `y${y}-${c.replace(/\./g, '-')}`;
  const refs = r.split('/').map(q => q === '-' ? [] : q.split('+')); ENTRY[id] = {id, y: +y, tp: n, c, t: name || BANKS[c].t, refs}; ORDER[y].push(id); })); });
const CODEAT = {}; Object.entries(SYL).forEach(([st, s]) => s.items.forEach((x, i) => CODEAT[x[1]] ||= [st, i]));
const qs = s => (s || '').split(' | ').map(auto);
const textbookPart = () => ({id: 'h', n: 'Exercise questions', k: 'practise', a: 6, b: 13, book: 1, d: 'Students choose a path and work through fluency, then problem-solving and reasoning.\nCheck in after three questions.\n60+|Early finishers move to the next path.', o: '', q2: '', x: ''});
// timed parts for the video and for the PhET or Desmos task
const techOf = L => LINKS(L).filter(l => /PhET|Desmos/.test(l.k)), seeName = l => /PhET/.test(l.k) ? 'PhET simulation' : 'Desmos task';
const watchPart = () => ({id: 'v', see: 'v', n: 'Watch', k: 'teach', a: 4, b: 6, d: 'Read the question aloud before you press play.\nPlay a clip that fits the time shown. Choose your start and stop points before class.\nPairs compare answers, then one pair shares.', o: '', q2: '', x: ''});
const tryPart = L => ({id: 'x', see: 'x', n: seeName(techOf(L)[0]), k: 'talk', a: 5, b: 10, d: 'Open the link on student devices, or run it on the board and let students choose each move.\nStudents write a prediction before they touch anything.\nStop in time for pairs to share what they found.', o: '', q2: '', x: ''});
const addSee = L => { const at = id => L.p.findIndex(p => p.id === id), put1 = (id, p, d) => { const i = at(id); L.p.splice(i < 0 ? Math.min(d, L.p.length) : i + 1, 0, p); }; if (!L.p.some(p => p.see === 'v')) put1('b', watchPart(), 2); if (techOf(L).length && !L.p.some(p => p.see === 'x')) put1('d', tryPart(L), 5); };
// five parts are in every textbook lesson (warm up, key ideas, worked example, exercise, exercise questions); the rest are added when needed
const OPT = {v: 'Video', d: 'Now you try', x: 'PhET or Desmos', k: 'Class activity', f: 'Find the mistake', g: 'Exit ticket'};
const optOf = p => OPT[p.id] ? p.id : p.act ? p.id : '', extraAct = p => p.act && p.id !== 'k';
// parts recommended for a lesson: what suits the topic first, and only as many as the time allows
const sugList = (L, T) => { if (pf.sug === false || !ENTRY[L.id]) return []; const c = ENTRY[L.id].c, has = id => L.p.some(p => p.id === id), t = techOf(L)[0];
  return [['v', VID[c] || DEMOFOR[c]], ['x', t && /PhET/.test(t.k) && !L.p.some(p => p.act === 'explore')], ['k', 1], ['g', 1]].filter(([id, ok]) => ok && has(id)).map(x => x[0]).slice(0, T < 50 ? 1 : T < 65 ? 2 : 3); };
const WHY = {v: 'There is a video or demonstration for this topic.', x: 'A simulation matches this topic.', k: 'Students practise the skill together.', g: 'It shows who needs more help.'};
// 'on' = chosen, 'sug' = recommended and not decided yet, '' = out
const partState = (L, p, T = pf.T) => { const k = optOf(p); if (!k) return 'on'; const u = (getDoc('use') || {})[L.id]?.[k]; if (u !== undefined) return u ? 'on' : ''; if (extraAct(p) || p.lock || (pf.opt || []).includes(k) || (getDoc(`ink-${L.id}-${p.id}`) || []).length || (getDoc('box-' + L.id) || []).some(b => b.p === p.id)) return 'on'; return sugList(L, T).includes(k) ? 'sug' : ''; };
const inUse = (L, p, T) => !!partState(L, p, T);
const isOn = (L, p, T) => ENTRY[L.id] ? inUse(L, p, T) && (!!optOf(p) || !(p.from > T)) : !(p.from > T);
// lessons edited before these sections existed get each one added once
const upgrade = L => {
  if (!L || !ENTRY[L.id] || L.ver >= 4) return L; const was = L.ver; L.ver = 4;
  if (was !== 3) {
    if (!L.p.some(p => p.act)) { const i = L.p.findIndex(p => p.id === 'd'); L.p.splice(i < 0 ? Math.min(4, L.p.length) : i + 1, 0, actPart(actFor(L))); }
    const i = L.p.findIndex(p => p.book); if (was !== 2 && i >= 0 && !L.p.some(p => p.id === 'h')) { const e = L.p[i]; delete e.book; if (e.a === 12 && e.b === 24) { e.a = 6; e.b = 11; delete e.lock; } L.p.splice(i + 1, 0, textbookPart()); }
  }
  L.p.forEach(p => { if (p.id === 'a' && p.a === 5 && p.b === 9) { p.a = 4; p.b = 8; } if (p.id === 'b' && p.a === 7 && p.b === 12) { p.a = 5; p.b = 10; } }); addSee(L); return L; };
const cache2 = {};
function build(id) {
  if (cache2[id]) return cache2[id]; const e = ENTRY[id], c = BANKS[e.c], at = CODEAT[c.code] || ['s5', 0], ord = ORDER[e.y], n = ord.indexOf(id), prev = [1, 2, 3, 5, 8].map(d => ord[n - d]).filter(Boolean).map(i => BANKS[ENTRY[i].c]);
  const src = prev.length ? prev : [c], seen = new Set(), warm = []; src.forEach((b, i) => { const q = qs(b._1)[i % 2]; if (q && !seen.has(b.id)) { seen.add(b.id); warm.push(`**${b.t}:** ${q}`); } });
  const goal = auto(c._l), cap = goal.replace(/^\*?\w/, m => m.toUpperCase()), [bad, fix] = qa(auto(c._m)), tag = ['', '', '', '55+|', '70+|'];
  const out = cache2[id] = {id, ver: 4, y: e.y, st: at[0], i: at[1], code: c.code, t: e.t, yr: 'Year ' + e.y, li: cap, ic: auto(ICAN[e.c] || ''), sc: `I can explain the key idea in my own words\nI can check my answers and fix my mistakes`,
   wm: 'Communicating: explain each step using the key words\nReasoning: find the mistake and say why it is wrong\nUnderstanding and fluency: choose an efficient method', res: 'Student worksheet (download below)\nTextbook section shown above\nMini whiteboards', v: '',
   p: [{id: 'a', n: 'Warm up', k: 'start', a: 4, b: 8, d: prev.length ? 'Questions come from earlier lessons in this year, so students keep older skills fresh.\nStudents answer on whiteboards. Show answers together.\n60+|Ask one student to explain a method, not just an answer.' : 'Students answer on whiteboards. This shows what they already know.', o: '', q2: warm.map((q, i) => tag[i] + q).join('\n'), x: ''},
    {id: 'b', n: 'Key ideas', k: 'teach', a: 5, b: 10, w: c.w, d: `Read each key idea aloud. Students copy them into their books.\nAsk a student to say each idea in their own words.${c.w ? '\nUse the interactive to show the idea before students write it.' : ''}\n60+|Students write their own example next to each key idea.`, o: c.k.map(x => x.startsWith('= ') ? '= ' + auto(x.slice(2)) : auto(x)).join('\n'), q2: '', x: ''},
    {id: 'c', n: 'Worked example', k: 'teach', a: 8, b: 14, d: 'Show one step at a time. Pause and ask “what would you do next?”\nSay why each step works, not only what to do.\n60+|Work a second example from the textbook with the class.', o: '', s: c.s.map(auto).join('\n'), q2: '', x: ''},
    {id: 'd', n: 'Now you try', k: 'practise', a: 4, b: 8, d: 'Students try this alone, then compare with a partner.\nCheck whiteboards. If many are unsure, go back to the example before the exercise.', o: '', q2: auto(c._t), x: ''},
    actPart(actFor({id})),
    {id: 'e', n: 'Exercise', k: 'practise', a: 6, b: 11, d: 'Students choose a starting column and move right when they are ready.\nWalk around and check the first three answers of each student.\n60+|Students mark a partner’s work before moving up a level.', o: `**${cap}**`, q1: qs(c._1).join('\n'), q2: qs(c._2).join('\n'), q3: qs(c._3).join('\n'), x: ''},
    textbookPart(),
    {id: 'f', n: 'Find the mistake', k: 'talk', a: 5, b: 8, from: 55, d: 'Pairs discuss what went wrong and how to fix it.\nAsk: what would you say to help this student?', o: bad, q2: `What went wrong? :: ${fix}`, x: ''},
    {id: 'g', n: 'Exit ticket', k: 'exit', a: 4, b: 5, d: 'Students answer on paper and hand it to you as they leave.\nSort into got it, nearly, and needs help to plan the next lesson.', o: '', q2: auto(c._e), x: ''}]};
  addSee(out); return out;
}
SEEDS.forEach(s => { s.ic = auto(ICAN[s.id]); });
// older activity lessons sit beside the matching topic
const ACTIVITY = {'integers': [7, 5], 'two-step': [8, 7], 'pythagoras': [8, 4], 'linear-roles': [9, 4], 'trig-sides': [9, 3], 'factorise': [9, 8]};
const refList = e => e.refs.flatMap((r, i) => r.map(s => ({b: BOOKS[e.y][i], s, r: REFS[BOOKS[e.y][i]][s]})));
const KIND = {C: 'Review', E: 'Extending', N: 'Enriching', P: 'Path', '': 'Core'};

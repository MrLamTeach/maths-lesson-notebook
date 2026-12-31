/* Maths in worksheet text, typeset with LaTeX through KaTeX.
   The notebook writes maths as plain text: {a/b} for a fraction, x^2 or x^{n} for a power, *x* for a variable, √ for a root.
   sheetTeX finds the runs of maths in a line, turns each into LaTeX and renders it; the words around them stay as they are. */
const sheetTeX = (() => {
const GREEK = {'π': '\\pi', 'θ': '\\theta', 'Δ': '\\Delta', 'α': '\\alpha', 'β': '\\beta', 'μ': '\\mu', 'σ': '\\sigma', 'λ': '\\lambda'};
const OPS = {'×': '\\times', '÷': '\\div', '±': '\\pm', '≈': '\\approx', '≤': '\\le', '≥': '\\ge', '≠': '\\ne', '=': '=', '+': '+', '-': '-', '−': '-', '<': '<', '>': '>', '•': '\\cdot', '→': '\\to', '/': '/'};
const PIECE = {'½': '\\tfrac{1}{2}', '⅓': '\\tfrac{1}{3}', '¼': '\\tfrac{1}{4}', '¾': '\\tfrac{3}{4}', '⅔': '\\tfrac{2}{3}', '°': '^{\\circ}', '%': '\\%', '²': '^{2}', '³': '^{3}', '⁻¹': '^{-1}', '∞': '\\infty', '∠': '\\angle '};
const FN = new Set(['sin', 'cos', 'tan', 'log', 'ln']), SUBS = '₀₁₂₃₄₅₆₇₈₉', UNIT = new Set(['L', 'm', 'g', 's', 'h']), UNITW = new Set(['cm', 'mm', 'km', 'kg', 'mg', 'ml', 'kl', 'ha', 'am', 'pm', 'min']);
const RED = '#c8321f', TXT = s => s.replace(/[\\{}$#%&_^~]/g, c => '\\' + c);
const close = (s, i, a, b) => { let d = 0; for (let j = i; j < s.length; j++) { if (s[j] === a) d++; else if (s[j] === b && !--d) return j; } return -1; };

function tokens(s) {
  const out = []; let i = 0;
  const push = (k, v, n) => { out.push({k, v, r: s.slice(i, i + n)}); i += n; };
  while (i < s.length) {
    const c = s[i], r = s.slice(i);
    if (c === '\uE001') push('mo', c, 1); else if (c === '\uE002') push('mc', c, 1);
    else if (c === '\uE003') { const m = r.match(/^\uE003+/)[0]; push('bl', m.length, m.length); }
    else if (r.startsWith('**')) push('bold', '**', 2);
    else if (/^\*[A-Za-z]\*-[A-Za-z]/.test(r)) { const m = r.match(/^\*[A-Za-z]\*-[A-Za-z]+/)[0]; push('word', m, m.length); } // the *x*-axis is a word, not a subtraction
    else if (/^\*[A-Za-zθ]\*/.test(r)) push('var', r[1], 3);
    else if (c === '{') { const j = close(s, i, '{', '}'), inn = j > 0 ? s.slice(i + 1, j) : ''; let d = 0, k = -1; for (let m = 0; m < inn.length; m++) { if (inn[m] === '{') d++; else if (inn[m] === '}') d--; else if (inn[m] === '/' && !d) { k = m; break; } }
      if (j > 0 && k >= 0) push('frac', [inn.slice(0, k).trim(), inn.slice(k + 1).trim()], j - i + 1); else if (j > 0) push('grp', inn, j - i + 1); else push('other', c, 1); }
    else if (c === '^' && i + 1 < s.length) { const n = s[i + 1]; if (n === '{' || n === '(') { const j = close(s, i + 1, n, n === '{' ? '}' : ')'); if (j > 0) { push('pow', n === '{' ? s.slice(i + 2, j) : s.slice(i + 1, j + 1), j - i + 1); continue; } } push('pow', n, 2); }
    else if (c === '_' && /[A-Za-z]/.test(s[i - 1] || '') && /\w/.test(s[i + 1] || '')) push('sub', s[i + 1], 2);
    else if (SUBS.includes(c)) { const m = r.match(new RegExp(`^[${SUBS}]+`))[0]; push('sub', [...m].map(d => SUBS.indexOf(d)).join(''), m.length); }
    else if (c === '√' || c === '∛' || c === '∜') push('sqrt', c, 1);
    else if (/^\d|^\.\d/.test(r)) { const m = r.match(/^\d*\.?\d+/)[0]; push('num', m, m.length); }
    else if (/[A-Za-z]/.test(c)) { const m = r.match(/^[A-Za-z]+(?:[-'’][A-Za-z]+)*/)[0], prev = out.at(-1), back = out.filter(t => t.k !== 'mo' && t.k !== 'mc'), prev2 = back.at(-2)?.k === 'space' ? back.at(-3) : back.at(-2);
      if (FN.has(m)) push('fn', m, m.length);
      else if (m.length <= 3 && /^[a-z]+$/.test(m) && /[\d)]/.test(s[i - 1] || '') && !UNITW.has(m)) push('var', c, 1); // 4ac is 4 × a × c
      else if (m.length === 1 && UNIT.has(m) && back.at(-1)?.k === 'space' && prev2?.k === 'num' && !/^[A-Za-z]/.test(s[i + 1] || '')) push('unit', m, 1);
      else if (m.length === 1) push('var', m, 1);
      else { const t = r.slice(m.length).match(/^[²³]*/)[0]; push('word', m + t, m.length + t.length); } }
    else if (GREEK[c]) push('var', c, 1);
    else if (r.startsWith('⁻¹')) push('sym', '⁻¹', 2);
    else if (PIECE[c]) push('sym', c, 1);
    else if (OPS[c]) push('op', c, 1);
    else if ('()[]|'.includes(c)) push('paren', c, 1);
    else if (c === ',') push('comma', c, 1);
    else if (c === ' ') push('space', c, 1);
    else if (c === '$' && /[\d(]/.test(s[i + 1] || '')) push('sym', '$', 1);
    else push('other', c, 1);
  }
  return out;
}

// LaTeX for a list of maths tokens; red marks the teacher's answers
function latex(T, ans, st = {red: false}, small = false) {
  let o = '';
  for (let i = 0; i < T.length; i++) {
    const t = T[i], nx = T[i + 1];
    switch (t.k) {
      case 'mo': if (ans && !st.red) { o += `\\textcolor{${RED}}{\\boldsymbol{`; st.red = true; } break;
      case 'mc': if (st.red) { o += '}}'; st.red = false; } break;
      case 'bl': o += `\\rule[-0.15em]{${small ? 1.4 : Math.min(6, Math.max(1.6, t.v * .5))}em}{0.04em}`; break;
      case 'num': o += t.v; if (nx?.k === 'space' && T[i + 2]?.k === 'num' && /^\d{3}(\.\d+)?$/.test(T[i + 2].v)) { o += '\\,'; i++; } break;
      case 'var': o += GREEK[t.v] ? GREEK[t.v] + ' ' : t.v; break;
      case 'unit': o += `\\,\\mathrm{${t.v}}`; break;
      case 'fn': o += `\\${t.v}`; if (nx?.k === 'sub') { o += `_{${nx.v}}`; i++; } o += ' '; break;
      case 'op': o += OPS[t.v] + (OPS[t.v][0] === '\\' ? ' ' : ''); break;
      case 'sym': o += (t.v === '$' ? '\\$' : PIECE[t.v]) + ' '; break;
      case 'pow': o += `^{${conv(t.v, ans, st, true)}}`; break;
      case 'sub': o += `_{${t.v}}`; break;
      case 'frac': o += `\\frac{${conv(t.v[0], ans, st, true)}}{${conv(t.v[1], ans, st, true)}}`; break;
      case 'grp': o += `{${conv(t.v, ans, st, small)}}`; break;
      case 'sqrt': { const R = t.v === '∛' ? '\\sqrt[3]' : t.v === '∜' ? '\\sqrt[4]' : '\\sqrt'; let j = i + 1; while (T[j]?.k === 'space') j++; let k = j;
        if (T[j]?.k === 'paren' && T[j].v === '(') { let d = 0; for (; k < T.length; k++) { if (T[k].v === '(') d++; if (T[k].v === ')' && !--d) break; } o += `${R}{${latex(T.slice(j + 1, k), ans, st, small)}}`; }
        else if (T[j]?.k === 'mo') { while (k < T.length && T[k].k !== 'mc') k++; o += `${R}{${latex(T.slice(j, k + 1), ans, st, small)}}`; }
        else if (T[j]) { while (T[k + 1] && (T[k + 1].k === 'num' && T[k].k === 'num')) k++; o += `${R}{${latex(T.slice(j, k + 1), ans, st, small)}}`; }
        else o += R + '{\\phantom{0}}';
        i = k; break; }
      case 'paren': o += t.v === '|' ? '|' : t.v; break;
      case 'comma': o += ',\\,'; break;
      case 'space': o += ' '; break;
      case 'word': o += `\\text{${TXT(t.v.replace(/²/g, '').replace(/³/g, ''))}}${/²/.test(t.v) ? '^{2}' : /³/.test(t.v) ? '^{3}' : ''}`; break;
      case 'bold': break;
      default: o += `\\text{${TXT(t.v)}}`;
    }
  }
  return o;
}
const conv = (s, ans, st, small) => latex(tokens(s), ans, st, small);

const MATH = new Set(['num', 'var', 'unit', 'fn', 'op', 'sym', 'pow', 'sub', 'frac', 'grp', 'sqrt', 'paren', 'comma', 'mo', 'mc', 'bl', 'space']);
const real = t => ['op', 'pow', 'sub', 'frac', 'sqrt'].includes(t.k) || (t.k === 'var' && GREEK[t.v]) || (t.k === 'sym' && !['%', '$', '°'].includes(t.v)) || (t.k === 'fn');
const kx = tex => { try { return `<span class="mx">${katex.renderToString(tex, {throwOnError: false, strict: false, output: 'html'})}</span>`; } catch { return null; } };

return function sheetTeX(s, ans) {
  s = String(s ?? ''); if (!window.katex) return fmt(s);
  const T = tokens(s), parts = []; let i = 0, red = false, bold = false;
  // split into runs of maths and runs of words
  while (i < T.length) {
    if (!MATH.has(T[i].k)) { let j = i; while (j < T.length && !MATH.has(T[j].k)) j++; parts.push({m: false, t: T.slice(i, j)}); i = j; continue; }
    let j = i; while (j < T.length && MATH.has(T[j].k)) j++;
    let a = i, b = j; while (a < b && ['space', 'comma'].includes(T[a].k)) a++; while (b > a && ['space', 'comma'].includes(T[b - 1].k)) b--;
    const run = T.slice(a, b), opens = run.filter(t => t.v === '(').length - run.filter(t => t.v === ')').length;
    if (T.slice(i, a).length) parts.push({m: false, t: T.slice(i, a)});
    parts.push({m: run.some(real) && opens === 0, t: run});
    if (T.slice(b, j).length) parts.push({m: false, t: T.slice(b, j)});
    i = j;
  }
  for (let k = parts.length - 1; k > 0; k--) if (!parts[k].m && !parts[k - 1].m) { parts[k - 1].t = parts[k - 1].t.concat(parts[k].t); parts.splice(k, 1); }
  // words go through the notebook's own formatter; markers stay in them for mark() to colour
  const raw = t => t.map(x => x.r).join('');
  let out = '';
  parts.forEach(p => {
    if (!p.m) { let t = raw(p.t); p.t.forEach(x => { if (x.v === '\uE001') red = true; if (x.v === '\uE002') red = false; }); out += fmt(t); return; }
    const st = {red: false}; let tex = '';
    if (red && ans) { out += fmt('\uE002'); tex += `\\textcolor{${RED}}{\\boldsymbol{`; st.red = true; }
    tex += latex(p.t, ans, st);
    const stillRed = st.red; if (st.red) tex += '}}';
    red = p.t.reduce((r, x) => x.k === 'mo' ? true : x.k === 'mc' ? false : r, red);
    out += kx(tex) ?? fmt(raw(p.t));
    if (stillRed && ans) out += fmt('\uE001');
  });
  return out;
};
})();

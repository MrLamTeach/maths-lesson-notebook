/* Notes as a PDF: reads the teaching board as laid out on screen, paints it onto A4 pages and writes the file. No library needed. */
function askPDF(fromBoard) {
  let d = $('#pdfd'); if (!d) { d = document.createElement('dialog'); d.id = 'pdfd'; } ($('#teach').hidden ? document.body : $('#teach')).append(d);
  d.innerHTML = `<form method="dialog"><h2>Save notes as a PDF</h2><p class="small">Good for students who missed the lesson. Includes your writing, the “Copy this” boxes and every worked step.</p><fieldset><legend>Parts to include</legend>${parts().map((p, i) => `<label class="ck"><input type="checkbox" id="pdf-p${i}" data-part="${i}" checked> <span>${fmt(p.n)}</span></label>`).join('')}</fieldset><label for="pdf-a">Answers</label><select id="pdf-a">${fromBoard ? '<option value="board">Only the ones I showed on the board</option>' : ''}<option value="all">Show all answers</option><option value="none">No answers</option></select><label class="ck"><input type="checkbox" id="pdf-ink" checked> <span>Include my writing</span></label><div class="acts"><button class="go" value="ok" id="pdf-go">Save PDF</button><button value="no">Cancel</button></div></form>`;
  $('#pdf-go', d).onclick = e => { e.preventDefault(); const keep = $$('[data-part]', d).filter(x => x.checked).map(x => +x.dataset.part); if (!keep.length) return toast('Choose at least one part.'); savePDF({keep, ans: $('#pdf-a', d).value, ink: $('#pdf-ink', d).checked, fromBoard}, e.target, d); };
  d.showModal();
}
async function savePDF(o, btn, d) {
  btn.disabled = true; btn.textContent = 'Preparing…'; const T = $('#teach');
  try {
    if (!o.fromBoard) { T.style.opacity = 0; teach(); } else document.activeElement?.blur();
    await document.fonts?.ready; await new Promise(r => setTimeout(r, 60));
    const blob = await boardPDF(o), L = lesson(), name = `${L.t.replace(/[*{}^]/g, '').replace(/[^\p{L}\d ._-]/gu, '').trim()} - Lesson notes ${dateOf(L).replace(/[^\d]+/g, '-')}.pdf`;
    if (!o.fromBoard) { leave(); T.style.opacity = ''; }
    const dl = await window.claude?.use?.('downloads'); if (dl) await dl.save({filename: name, data: blob}); else { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 8000); }
    d.close();
  } catch (e) { if (!o.fromBoard && !T.hidden) leave(); if (e?.code !== 'declined') toast('The PDF could not be saved here. Try again, or use a computer browser.'); console.error(e); }
  T.style.opacity = ''; btn.disabled = false; btn.textContent = 'Save PDF';
}

async function boardPDF(o) {
  document.activeElement?.blur?.(); await new Promise(r => setTimeout(r, 30)); const L = lesson(), W = $('#world'), S = secs(), undo = [], ops = [], words = [], atoms = [], svgs = [];
  const set = (el, f, g) => { f(); undo.push(g); };
  /* 1. lay the board out for paper: all steps, chosen answers, small gaps */
  const was = W.style.transform; set(W, () => { W.style.transform = 'none'; W.classList.add('pdf'); }, () => { W.style.transform = was; W.classList.remove('pdf'); });
  $$('[data-demo]', W).forEach(h => { if (h.showAt) undo.push(h.showAt(1)); });
  $$('li.hid', W).forEach(x => set(x, () => x.classList.remove('hid'), () => x.classList.add('hid')));
  if (o.ans !== 'board') $$('.q', W).forEach(q => { const v = q.getAttribute('aria-expanded'); set(q, () => q.setAttribute('aria-expanded', o.ans === 'all'), () => q.setAttribute('aria-expanded', v)); });
  S.forEach((s, i) => { const on = o.keep.includes(i), k = o.ink && on ? inkOf[i] : [], low = Math.max(0, ...k.flatMap(z => z.p.filter((_, j) => j % 2).map(y => y * U))), mine = Math.max(0, ...$$('.mybox', s).map(b => b.offsetTop + b.offsetHeight)); set(s, () => { s.style.display = on ? '' : 'none'; if (on) s.style.marginBottom = Math.max(34, Math.max(low, mine) - s.offsetHeight + 34) + 'px'; }, () => { s.style.display = s.style.marginBottom = ''; }); });
  const O = W.getBoundingClientRect(), R = r => ({x: r.left - O.left, y: r.top - O.top, w: r.width, h: r.height}), px = v => parseFloat(v) || 0, clear = c => c === 'transparent' || /,\s*0\)$|\/\s*0\)$/.test(c);
  const ctx0 = document.createElement('canvas').getContext('2d'), asc = {};
  const ascent = (font, h) => { if (!(font in asc)) { ctx0.font = font; const m = ctx0.measureText('Hg'); asc[font] = (m.fontBoundingBoxAscent ?? .9) / ((m.fontBoundingBoxAscent + m.fontBoundingBoxDescent) || 1.2); } return asc[font] * h; };
  const bg = getComputedStyle(board()).backgroundColor, page = clear(bg) ? '#ffffff' : bg;
  try {
    const walk = el => {
      if (el.matches('.ink,.tStep,.bx,.small,input,.rot,.aonly[aria-expanded=false],.wid button,.dvals,.tqr[data-raw=""]')) return; const c = getComputedStyle(el); if (c.display === 'none' || c.visibility === 'hidden') return;
      const r = R(el.getBoundingClientRect());
      if (el.localName === 'svg') { const pr = document.createElement('i'); el.parentNode.append(pr); const X = new XMLSerializer().serializeToString(el).replace(/var\((--[\w-]+)\)/g, (_, v) => { pr.style.color = `var(${v})`; return getComputedStyle(pr).color; }), ink = c.getPropertyValue('--ink') && (pr.style.color = 'var(--ink)', getComputedStyle(pr).color); pr.remove(); svgs.push({r, x: X.replace(/<svg([^>]*)>/, (m, a) => `<svg${a.replace(/\s(width|height)="[^"]*"/g, '')} width="${r.w * 2}" height="${r.h * 2}"><style>text{fill:${ink};font:500 15px Inter,Arial,sans-serif}</style>`)}); atoms.push([r.y, r.y + r.h]); return; }
      const rad = Math.min(px(c.borderTopLeftRadius), r.h / 2, r.w / 2), rr = ['borderTopLeftRadius', 'borderTopRightRadius', 'borderBottomRightRadius', 'borderBottomLeftRadius'].map(k => Math.min(px(c[k]), r.h / 2, r.w / 2));
      const bw = ['Top', 'Right', 'Bottom', 'Left'].map(k => c['border' + k + 'Style'] === 'none' ? 0 : px(c['border' + k + 'Width'])), bc = ['Top', 'Right', 'Bottom', 'Left'].map(k => c['border' + k + 'Color']);
      if (!clear(c.backgroundColor) && r.w && r.h) ops.push({k: 'fill', r, rr, c: c.backgroundColor});
      if (el.matches('.wk')) ops.push({k: 'grid', r});
      if (bw.every(b => b && b === bw[0])) ops.push({k: 'box', r, rr, w: bw[0], c: bc[0], dash: c.borderTopStyle === 'dashed' || c.borderTopStyle === 'dotted'}); else bw.forEach((b, i) => b && ops.push({k: 'side', i, r, w: b, c: bc[i]}));
      if (el.matches('.q,.tqr,.cd,.qz,.fry,.links a,.mt li,.ex li,.lines p,.li p,.book p,tr,header,.mybox,.ex>p,.tiers h3')) atoms.push([r.y, r.y + r.h]); if (el.matches('.sec>h2')) atoms.push([Math.min(r.y, R(el.parentNode.getBoundingClientRect()).y), r.y + r.h + 150]); if (el.matches('.ct')) atoms.push([r.y, r.y + r.h + 70]); if (el.matches('.copy') && r.h < 900) atoms.push([r.y - 30, r.y + r.h]);
      if (el.matches('.book p') && el.nextElementSibling?.matches('table')) { const z = R(el.nextElementSibling.getBoundingClientRect()); atoms.push([r.y, z.y + z.h]); } if (el.matches('.tiers h3')) atoms.push([r.y, r.y + r.h + 110]); if (el.matches('.book h3,.tq h3')) atoms.push([r.y, r.y + r.h + 60]);
      for (const n of el.childNodes) { if (n.nodeType === 1) walk(n); else if (n.nodeType === 3 && n.data.trim()) {
        const font = `${c.fontStyle} ${c.fontWeight} ${c.fontSize} ${c.fontFamily}`, up = c.textTransform === 'uppercase', re = /\S+/g; let m;
        while (m = re.exec(n.data)) { const g = document.createRange(); g.setStart(n, m.index); g.setEnd(n, m.index + m[0].length); const q = R(g.getClientRects()[0] || g.getBoundingClientRect()); if (q.w) words.push({t: up ? m[0].toUpperCase() : m[0], x: q.x, y: q.y + ascent(font, q.h), w: q.w, top: q.y, font, size: px(c.fontSize), c: c.color, ls: c.letterSpacing}); } } }
    };
    [...W.children].forEach(walk);
    var H = Math.max(...S.filter((_, i) => o.keep.includes(i)).map(s => s.offsetTop + s.offsetHeight + px(s.style.marginBottom)));
    var strokes = !o.ink ? [] : o.keep.flatMap(i => inkOf[i].map(k => { const p = []; for (let j = 0; j < k.p.length; j += 2) p.push([k.p[j] * U + S[i].offsetLeft, k.p[j + 1] * U + S[i].offsetTop]); return {p, h: k.h, w: k.w, c: ctxColor(k.c)}; }));
  } finally { undo.reverse().forEach(f => f()); apply(); sync(); }
  strokes.forEach(k => { const y = k.p.map(p => p[1]), a = Math.min(...y), b = Math.max(...y); if (b - a < 500) atoms.push([a - 4, b + 4]); H = Math.max(H, Math.min(b + 30, H + 600)); });
  await Promise.all(svgs.map(s => new Promise(ok => { const im = new Image(); im.onload = () => { s.im = im; ok(); }; im.onerror = ok; im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(s.x); })));

  /* 2. pages: break only between questions, boxes and lines */
  const xs = strokes.flatMap(k => k.p.map(p => p[0])), x0 = Math.max(-700, Math.min(30, ...xs.map(x => x - 20))), x1 = Math.min(2600, Math.max(WW - 20, ...xs.map(x => x + 20))), PX = 1654, PY = 2339, k = PX / (x1 - x0), M = 60, F = 70, room = (PY - M - F) / k, cuts = [0];
  while (cuts.at(-1) + room < H) { const a = cuts.at(-1); let y = a + room; for (let n = 0; n < 60; n++) { const hit = atoms.filter(t => t[0] < y - 2 && t[1] > y + 2 && t[1] - t[0] < room); if (!hit.length) break; y = Math.min(...hit.map(t => t[0])); } if (y < a + room * .35) y = a + room; cuts.push(y); }
  cuts.push(H); const pages = []; const gl = design() === 'pgrid' ? '#edf0f5' : design() === 'book' ? '#d9e0fb' : '', ink = getComputedStyle(W).color;
  for (let n = 0; n < cuts.length - 1; n++) {
    const a = cuts[n], b = cuts[n + 1], cv = document.createElement('canvas'); cv.width = PX; cv.height = PY; const g = cv.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, PX, PY); g.fillStyle = page; g.fillRect(0, 0, PX, PY);
    g.save(); g.setTransform(k, 0, 0, k, -x0 * k, (n ? M : 20) - a * k);
    if (gl) { g.strokeStyle = gl; g.lineWidth = 1.5; g.beginPath(); for (let x = Math.ceil(x0 / 60) * 60; x < x1; x += 60) { g.moveTo(x, a - 100); g.lineTo(x, a + PY / k); } for (let y = Math.floor((a - 100) / 60) * 60; y < a + PY / k; y += 60) { g.moveTo(x0, y); g.lineTo(x1, y); } g.stroke(); g.strokeStyle = design() === 'pgrid' ? '#dba9a9' : '#f0232b'; g.lineWidth = 2; g.beginPath(); g.moveTo(89, a - 100); g.lineTo(89, a + PY / k); g.stroke(); }
    g.beginPath(); g.rect(x0, n ? a : a - 50, x1 - x0, b - a + (n ? 0 : 50)); g.clip(); const on = (y, h) => y < b && y + h > a;
    const path = (r, rr, i) => { g.beginPath(); const q = rr.map(v => Math.max(0, v - i)); if (g.roundRect) g.roundRect(r.x + i, r.y + i, r.w - 2 * i, r.h - 2 * i, q); else g.rect(r.x + i, r.y + i, r.w - 2 * i, r.h - 2 * i); };
    for (const p of ops) { if (!on(p.r.y, p.r.h)) continue; const r = p.r;
      if (p.k === 'fill') { g.fillStyle = p.c; path(r, p.rr, 0); g.fill(); }
      else if (p.k === 'grid') { g.strokeStyle = ink; g.globalAlpha = .16; g.lineWidth = 1.2; g.beginPath(); for (let x = 30; x < r.w; x += 30) { g.moveTo(r.x + x, r.y); g.lineTo(r.x + x, r.y + r.h); } for (let y = 30; y < r.h; y += 30) { g.moveTo(r.x, r.y + y); g.lineTo(r.x + r.w, r.y + y); } g.stroke(); g.globalAlpha = 1; }
      else if (p.k === 'box') { g.strokeStyle = p.c; g.lineWidth = p.w; g.setLineDash(p.dash ? [12, 8] : []); path(r, p.rr, p.w / 2); g.stroke(); g.setLineDash([]); }
      else { g.fillStyle = p.c; const [x, y, w, h] = [[r.x, r.y, r.w, p.w], [r.x + r.w - p.w, r.y, p.w, r.h], [r.x, r.y + r.h - p.w, r.w, p.w], [r.x, r.y, p.w, r.h]][p.i]; g.fillRect(x, y, w, h); } }
    svgs.forEach(s => s.im && on(s.r.y, s.r.h) && g.drawImage(s.im, s.r.x, s.r.y, s.r.w, s.r.h));
    g.textBaseline = 'alphabetic'; const mine = words.filter(w => on(w.top, w.size)); for (const w of mine) { g.font = w.font; g.fillStyle = w.c; if ('letterSpacing' in g) g.letterSpacing = w.ls === 'normal' ? '0px' : w.ls; g.fillText(w.t, w.x, w.y); }
    g.lineCap = g.lineJoin = 'round'; for (const s of strokes) { g.strokeStyle = s.c; g.globalAlpha = s.h ? .32 : 1; g.lineWidth = s.h ? 26 : [3, 4.5, 7][(s.w || 2) - 1]; g.beginPath(); s.p.forEach((p, i) => i ? g.lineTo(...p) : g.moveTo(...p)); g.stroke(); } g.globalAlpha = 1; g.restore();
    g.fillStyle = ink; g.globalAlpha = .7; g.font = '22px Inter,Arial,sans-serif'; g.fillText('Lam’s Education', 60, PY - 30); const t = `Page ${n + 1} of ${cuts.length - 1}`; g.fillText(t, PX - 60 - g.measureText(t).width, PY - 30); g.globalAlpha = 1;
    const jpg = await new Promise(r => cv.toBlob(r, 'image/jpeg', .9)); pages.push({jpg: new Uint8Array(await jpg.arrayBuffer()), PX, PY, text: mine.map(w => ({t: w.t, x: (w.x - x0) * k, y: (w.y - a) * k + (n ? M : 20), s: w.size * k, w: w.w * k}))}); cv.width = 0;
  }
  return writePDF(pages, L.t.replace(/[*{}^]/g, ''));
}
const ctxColor = c => { const d = document.createElement('i'); d.style.color = `var(--i${Math.max(0, INK.indexOf(c))})`; board().append(d); const v = getComputedStyle(d).color; d.remove(); return v; };

/* a small PDF writer: one JPEG per A4 page, with invisible text on top so the notes can be searched and read aloud */
function writePDF(pages, title) {
  const enc = new TextEncoder(), out = [], at = []; let len = 0; const add = d => { const u = typeof d === 'string' ? enc.encode(d) : d; out.push(u); len += u.length; }, obj = (n, f) => { at[n] = len; add(`${n} 0 obj\n`); f(); add('\nendobj\n'); };
  const plain = s => [...s].map(c => ({'−': '-', '–': '-', '’': "'", '‘': "'", '“': '"', '”': '"', '…': '...', '×': '\\327', '÷': '\\367', '²': '\\262', '³': '\\263', '°': '\\260', '½': '\\275', '¼': '\\274'}[c] ?? (c < ' ' || c > '~' ? '' : /[()\\]/.test(c) ? '\\' + c : c))).join('');
  const hex = s => '<FEFF' + [...s].flatMap(c => [...Array(c.length).keys()].map(i => c.charCodeAt(i).toString(16).padStart(4, '0'))).join('').toUpperCase() + '>', P = pages.length, A = 595.28, B = 841.89;
  add('%PDF-1.5\n'); add(new Uint8Array([37, 226, 227, 207, 211, 10]));
  obj(1, () => add('<</Type/Catalog/Pages 2 0 R/Lang(en-AU)/ViewerPreferences<</DisplayDocTitle true>>>>')); obj(2, () => add(`<</Type/Pages/Count ${P}/Kids[${pages.map((_, i) => `${5 + i * 3} 0 R`).join(' ')}]>>`)); obj(3, () => add('<</Type/Font/Subtype/Type1/BaseFont/Helvetica/Encoding/WinAnsiEncoding>>')); obj(4, () => add(`<</Title${hex(title)}/Author(Lam's Education)>>`));
  pages.forEach((p, i) => { const n = 5 + i * 3, k = A / p.PX; obj(n, () => add(`<</Type/Page/Parent 2 0 R/MediaBox[0 0 ${A} ${B}]/Resources<</Font<</F 3 0 R>>/XObject<</I ${n + 1} 0 R>>>>/Contents ${n + 2} 0 R>>`));
    obj(n + 1, () => { add(`<</Type/XObject/Subtype/Image/Width ${p.PX}/Height ${p.PY}/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length ${p.jpg.length}>>\nstream\n`); add(p.jpg); add('\nendstream'); });
    const s = `q ${A} 0 0 ${B} 0 0 cm /I Do Q\nBT 3 Tr\n${p.text.map(w => { const t = plain(w.t); return t ? `/F ${(w.s * k).toFixed(2)} Tf 1 0 0 1 ${(w.x * k).toFixed(2)} ${(B - w.y * k).toFixed(2)} Tm (${t} ) Tj` : ''; }).filter(Boolean).join('\n')}\nET`; obj(n + 2, () => add(`<</Length ${enc.encode(s).length}>>\nstream\n${s}\nendstream`)); });
  const x = len, N = 5 + P * 3; add(`xref\n0 ${N}\n0000000000 65535 f \n`); for (let i = 1; i < N; i++) add(String(at[i]).padStart(10, '0') + ' 00000 n \n'); add(`trailer\n<</Size ${N}/Root 1 0 R/Info 4 0 R>>\nstartxref\n${x}\n%%EOF`);
  return new Blob(out, {type: 'application/pdf'});
}

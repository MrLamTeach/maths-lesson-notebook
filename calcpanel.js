/* Floating calculator: only the calculator shows. Drag it by its case, resize it from the corner grip, close with ×. It keeps its working while closed. */
{
  let box = null, fr = null;
  const KEY = 'lam-calc-panel', load = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } }, save = o => { try { localStorage.setItem(KEY, JSON.stringify({ ...load(), ...o })); } catch {} };
  function make() {
    box = document.createElement('section'); box.id = 'calcPanel'; box.hidden = true; box.setAttribute('aria-label', 'Calculator');
    box.innerHTML = '<iframe title="Calculator" src="calc/index.html?embed"></iframe><div class="cpb"><button class="cpm" aria-label="Change calculator model" title="Change model">⇄</button><button class="cpx" aria-label="Close calculator" title="Close">×</button></div><button class="cpg" aria-label="Resize calculator" title="Drag to resize"></button>';
    document.body.append(box); fr = box.querySelector('iframe');
    const p = load(); box.style.width = Math.max(240, Math.min(560, p.w || 330)) + 'px';
    place(p.x ?? innerWidth - 360, p.y ?? 120);
    box.querySelector('.cpx').onclick = () => setCalc(false);
    box.querySelector('.cpm').onclick = () => fr.contentWindow.postMessage({ lamCalc: 'model' }, '*');
    addEventListener('message', e => {
      const m = e.data; if (!fr || e.source !== fr.contentWindow || !m || m.lamCalc !== 1) return;
      if (m.t === 'size') { fr.style.height = m.h + 'px'; place(box.offsetLeft, box.offsetTop); }
      if (m.t === 'move') place(box.offsetLeft + m.dx, box.offsetTop + m.dy);
      if (m.t === 'end') save({ x: box.offsetLeft, y: box.offsetTop });
      if (m.t === 'model') box.querySelector('.cpm').title = 'Change model (now ' + m.name + ')';
    });
    const g = box.querySelector('.cpg'); let r = null;
    g.addEventListener('pointerdown', e => { r = [e.clientX, box.offsetWidth]; g.setPointerCapture(e.pointerId); box.classList.add('drag'); e.preventDefault(); });
    g.addEventListener('pointermove', e => { if (r) box.style.width = Math.max(240, Math.min(560, innerWidth - box.offsetLeft - 4, r[1] + e.clientX - r[0])) + 'px'; });
    const end = () => { if (!r) return; r = null; box.classList.remove('drag'); save({ w: box.offsetWidth }); };
    g.addEventListener('pointerup', end); g.addEventListener('pointercancel', end);
    addEventListener('resize', () => place(box.offsetLeft, box.offsetTop));
  }
  function place(x, y) { const w = box.offsetWidth || 330; box.style.left = Math.max(4 - w * 0.6, Math.min(innerWidth - w * 0.4, x)) + 'px'; box.style.top = Math.max(0, Math.min(innerHeight - 80, y)) + 'px'; }
  window.calcOpen = () => !!box && !box.hidden;
  window.setCalc = on => { if (!box) make(); box.hidden = !on; if (on) place(box.offsetLeft, box.offsetTop); document.querySelectorAll('#tCalc').forEach(b => b.setAttribute('aria-pressed', on)); };
  window.toggleCalc = () => setCalc(!calcOpen());
}

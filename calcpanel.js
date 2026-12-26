/* Floating calculator: opens from the board's tool bar, can be dragged, and keeps its working while closed */
{
  let box = null;
  const KEY = 'lam-calc-panel', load = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } }, save = o => { try { localStorage.setItem(KEY, JSON.stringify({...load(), ...o})); } catch {} };
  function make() {
    box = document.createElement('section'); box.id = 'calcPanel'; box.hidden = true; box.setAttribute('aria-label', 'Calculator');
    box.innerHTML = '<div class="cph"><span>Calculator</span><button class="cpx" aria-label="Close calculator" title="Close">×</button></div><iframe title="Calculator" src="calc/index.html?embed"></iframe>';
    document.body.append(box);
    const p = load(); if (p.w) { box.style.width = p.w + 'px'; box.style.height = p.h + 'px'; }
    place(p.x ?? innerWidth - 376, p.y ?? 128);
    box.querySelector('.cpx').onclick = () => setCalc(false);
    const h = box.querySelector('.cph'); let d = null;
    h.addEventListener('pointerdown', e => { if (e.target.closest('button')) return; d = [e.clientX - box.offsetLeft, e.clientY - box.offsetTop]; h.setPointerCapture(e.pointerId); box.classList.add('drag'); });
    h.addEventListener('pointermove', e => { if (d) place(e.clientX - d[0], e.clientY - d[1]); });
    const end = () => { if (!d) return; d = null; box.classList.remove('drag'); save({x: box.offsetLeft, y: box.offsetTop}); };
    h.addEventListener('pointerup', end); h.addEventListener('pointercancel', end);
    new ResizeObserver(() => { if (!box.hidden && box.offsetWidth) save({w: box.offsetWidth, h: box.offsetHeight}); }).observe(box);
    addEventListener('resize', () => place(box.offsetLeft, box.offsetTop));
  }
  function place(x, y) { box.style.left = Math.max(4, Math.min(innerWidth - Math.min(box.offsetWidth || 340, innerWidth) - 4, x)) + 'px'; box.style.top = Math.max(4, Math.min(innerHeight - 52, y)) + 'px'; }
  window.calcOpen = () => !!box && !box.hidden;
  window.setCalc = on => { if (!box) make(); box.hidden = !on; if (on) place(box.offsetLeft, box.offsetTop); document.querySelectorAll('#tCalc').forEach(b => b.setAttribute('aria-pressed', on)); };
  window.toggleCalc = () => setCalc(!calcOpen());
}

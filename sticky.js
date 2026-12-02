/* ════════════════════════════════════════════════════════════
   STICKY TABLE HEADERS — automatic, no buttons.
   While you scroll through a long table (Paper Breakdown tables, Chapter
   Analytics), its column heading row stays pinned under the top bar.
   It lets go by itself when that table ends.
════════════════════════════════════════════════════════════ */
(function () {
  let ghost = null, inner = null, gt = null, cur = null, raf = 0, sig = '';
  const top = () => parseInt(getComputedStyle(document.documentElement).getPropertyValue('--header-h')) || 54;
  function make() {
    ghost = document.createElement('div'); ghost.className = 'sticky-ghost'; ghost.style.display = 'none';
    inner = document.createElement('div'); inner.className = 'sg-in'; gt = document.createElement('table'); inner.appendChild(gt); ghost.appendChild(inner); document.body.appendChild(ghost);
  }
  function hide() { if (ghost) ghost.style.display = 'none'; cur = null; sig = ''; }
  function update() {
    raf = 0; if (!ghost) make();
    const T = top(), tables = document.querySelectorAll('.page.active table.bd-t, .page.active table.ca-t, .page.active table.qv-t');
    for (const t of tables) {
      if (t.rows.length < 7 || !t.rows[0].querySelector('th')) continue;
      const r = t.getBoundingClientRect(), hh = t.rows[0].getBoundingClientRect().height;
      if (r.top < T && r.bottom > T + hh + 6) {
        const wrap = t.parentElement, wr = wrap.getBoundingClientRect(), key = t.className + '|' + t.offsetWidth + '|' + t.rows[0].cells.length + '|' + t.rows[0].textContent;
        if (cur !== t || sig !== key) {   // rebuild the pinned copy only when the table changes
          const cells = [...t.rows[0].cells];
          gt.className = t.className; gt.style.width = t.offsetWidth + 'px';
          gt.innerHTML = '<colgroup>' + cells.map(c => `<col style="width:${c.getBoundingClientRect().width}px">`).join('') + '</colgroup>';
          gt.appendChild(t.rows[0].cloneNode(true)); cur = t; sig = key;
          const card = t.closest('.bd-card, .exam-section'), bg = card ? getComputedStyle(card).backgroundColor : '';
          ghost.style.background = bg && bg !== 'rgba(0, 0, 0, 0)' ? bg : '#0a1222';
        }
        ghost.style.display = 'block'; ghost.style.top = T + 'px'; ghost.style.left = wr.left + 'px'; ghost.style.width = wr.width + 'px';
        inner.style.transform = 'translateX(' + (-wrap.scrollLeft) + 'px)';
        return;
      }
    }
    hide();
  }
  const ask = () => { if (!raf) raf = requestAnimationFrame(update); };
  window.addEventListener('scroll', ask, { passive: true, capture: true });
  window.addEventListener('resize', ask);
  document.addEventListener('click', () => setTimeout(ask, 60));
  setInterval(ask, 700);   // catches tables that change without scrolling
})();

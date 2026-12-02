/* ════════════════════════════════════════════════════════════
   QUESTION VIEW (inside Paper In-Depth Breakdown)
   Shows every question, subject by subject: its picture, time taken,
   your answer and the correct answer.
   pdf2cbt's export has no pictures, but it records WHERE each question sits
   in your question-paper PDF. You pick that PDF once; the questions are cut
   out of it here on your device (nothing is uploaded). Without the PDF each
   question still shows its number, chapter and topic.
════════════════════════════════════════════════════════════ */
let bdView = 'analysis', qvSubj = null, qvPdf = null, qvPdfName = '', qvHashOk = null, qvFlip = false, qvTried = false, qvBusy = false, qvObs = null, qvQueue = Promise.resolve();
const qvCache = new Map(), qvS = () => __bd.S();
const PDFJS = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/';

function bdViewBar() {
  return `<div class="qv-seg">${[['analysis', 'Analysis'], ['questions', 'Question view']].map(([v, l]) => `<button class="${bdView === v ? 'on' : ''}" onclick="bdSetView('${v}')">${l}</button>`).join('')}</div>`;
}
function bdSetView(v) { bdView = v; bdRender(); window.scrollTo({ top: 0 }); }

/* ── answers ── */
function qvFmt(v, q) {
  if (v == null || v === '') return null;
  const one = x => { const n = Number(x); return /^[1-4]$/.test(String(x)) && q.ty !== 'nat' && (q.ty === 'mcq' || q.ty === 'msq' || (Array.isArray(q.ca) || /^[1-4]$/.test(String(q.ca)))) ? `Option ${n}` : String(x); };
  return Array.isArray(v) ? v.map(one).join(', ') : one(v);
}
const qvTime = t => isNaN(t) ? '–' : bdFT(t);
const qvEsc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

/* ── PDF loading (stays on this device; remembered for next time in this browser) ── */
function qvScript(src) { return new Promise((ok, no) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = () => no(new Error('Could not load the PDF reader (check your internet).')); document.head.appendChild(s); }); }
async function qvEnsureLib() { if (window.pdfjsLib) return; await qvScript(PDFJS + 'pdf.min.js'); window.pdfjsLib.GlobalWorkerOptions.workerSrc = PDFJS + 'pdf.worker.min.js'; }
const qvSha = async buf => [...new Uint8Array(await crypto.subtle.digest('SHA-256', buf))].map(b => b.toString(16).padStart(2, '0')).join('');
const qvDb = () => new Promise((ok, no) => { try { const r = indexedDB.open('qtrack_pdf', 1); r.onupgradeneeded = () => r.result.createObjectStore('f'); r.onsuccess = () => ok(r.result); r.onerror = () => no(); } catch (e) { no(e); } });
const qvIdb = async (mode, fn) => { try { const db = await qvDb(); return await new Promise(ok => { const st = db.transaction('f', mode).objectStore('f'), rq = fn(st); rq.onsuccess = () => ok(rq.result); rq.onerror = () => ok(null); }); } catch (e) { return null; } };

async function qvLoad(buf, name) {
  qvBusy = true; qvRender();
  try {
    await qvEnsureLib();
    qvPdf = await pdfjsLib.getDocument({ data: new Uint8Array(buf.slice(0)) }).promise; qvPdfName = name; qvCache.clear();
    const h = await qvSha(buf), want = qvS().pdfHash; qvHashOk = !want ? null : h === want;
    if (want && h === want) qvIdb('readwrite', st => st.put(buf, want));
    await qvDetect();
  } catch (e) { qvPdf = null; showToast(e && e.message ? e.message : 'Could not open that PDF'); }
  qvBusy = false; qvRender();
}
async function qvPick(file) { if (!file) return; qvLoad(await file.arrayBuffer(), file.name); }
function qvChange() { qvPdf = null; qvPdfName = ''; qvCache.clear(); qvTried = true; qvRender(); }
function qvFlipToggle() { qvFlip = !qvFlip; qvCache.clear(); qvRender(); }

/* pdf2cbt gives coordinates from the top of the page; if the page has readable text we double-check that automatically */
async function qvDetect() {
  const qs = qvS().qs.filter(q => q.pd && q.pd.length).slice(0, 6); let top = 0, bot = 0;
  for (const q of qs) { const s = q.pd[0]; try { const pg = await qvPdf.getPage(s.page), vp = pg.getViewport({ scale: 1 }), H = vp.height, tc = await pg.getTextContent();
    tc.items.forEach(it => { const [x, y] = vp.convertToViewportPoint(it.transform[4], it.transform[5]); if (x >= s.x1 && x <= s.x2) { if (y >= s.y1 && y <= s.y2) top++; if (y >= H - s.y2 && y <= H - s.y1) bot++; } }); } catch (e) {} }
  qvFlip = bot > top * 1.5 && bot > 3;
}

/* cut one question out of the PDF → picture */
async function qvCrop(q, scale, keep) {
  const segs = (q.pd || []).filter(s => s && s.page); if (!segs.length || !qvPdf) return null;
  const key = q.id + '|' + scale + '|' + qvFlip; if (qvCache.has(key)) return qvCache.get(key);
  const parts = [];
  for (const s of segs) {
    const pg = await qvPdf.getPage(s.page), vp = pg.getViewport({ scale }), W = vp.width / scale, H = vp.height / scale, pad = 6;
    let y1 = s.y1, y2 = s.y2; if (qvFlip) [y1, y2] = [H - s.y2, H - s.y1];
    const x1 = Math.max(0, s.x1 - pad), x2 = Math.min(W, s.x2 + pad); y1 = Math.max(0, y1 - pad); y2 = Math.min(H, y2 + pad);
    const cv = document.createElement('canvas'); cv.width = Math.max(1, Math.round((x2 - x1) * scale)); cv.height = Math.max(1, Math.round((y2 - y1) * scale));
    await pg.render({ canvasContext: cv.getContext('2d'), viewport: vp, transform: [1, 0, 0, 1, -x1 * scale, -y1 * scale], background: '#ffffff' }).promise; parts.push(cv);
  }
  const out = document.createElement('canvas'); out.width = Math.max(...parts.map(p => p.width)); out.height = parts.reduce((a, p) => a + p.height, 0);
  const c = out.getContext('2d'); c.fillStyle = '#fff'; c.fillRect(0, 0, out.width, out.height); let y = 0; parts.forEach(p => { c.drawImage(p, 0, y); y += p.height; });
  const url = out.toDataURL('image/jpeg', .9); if (keep !== false) qvCache.set(key, url); return url;
}
function qvDraw(el) {
  const q = qvS().qs.find(x => x.id === el.dataset.qid); if (!q || el.dataset.done) return; el.dataset.done = 1;
  if (!q.pd || !q.pd.length) { el.innerHTML = '<div class="qv-nopic">No picture area was recorded for this question.</div>'; return; }
  qvQueue = qvQueue.then(() => qvCrop(q, 2)).then(u => { el.innerHTML = u ? `<img src="${u}" alt="Question ${q.n}" onclick="qvZoom('${q.id}')"><div class="qv-tap">Tap the picture to zoom</div>` : ''; }).catch(() => { el.innerHTML = '<div class="qv-nopic">Could not draw this question from the PDF.</div>'; });
}

/* ── screen ── */
function qvRender() {
  const host = document.getElementById('bdQView'); if (!host) return;
  const S = qvS(), subs = [...new Set(S.qs.map(q => q.sub))];
  if (!qvTried && !qvPdf && S.pdfHash) { qvTried = true; qvIdb('readonly', st => st.get(S.pdfHash)).then(b => { if (b) qvLoad(b, 'saved on this device'); }); }
  if (!qvSubj || !subs.includes(qvSubj)) qvSubj = subs[0];
  const anyPd = S.qs.some(q => q.pd && q.pd.length);
  let top;
  if (qvBusy) top = '<div class="bd-note">Opening your PDF…</div>';
  else if (qvPdf) top = `<div class="bd-note">Pictures are cut from <b>${qvEsc(qvPdfName)}</b>${qvHashOk === true ? ' · ✓ matches your export' : qvHashOk === false ? ' · ⚠ this is not the PDF recorded in your export, so pictures may be wrong' : ''}.<div class="qv-links"><button onclick="qvChange()">Change PDF</button><button onclick="qvFlipToggle()">Pictures cut from the wrong place? Tap here</button></div></div>`;
  else top = anyPd ? `<div class="bd-sm" style="margin-bottom:.6rem">To see each question as a picture, choose the question-paper PDF you used in pdf2cbt. It stays on your device — nothing is uploaded. Without it you still get each question’s number, chapter and topic below.</div><label class="qv-btn">Choose question-paper PDF<input type="file" accept="application/pdf" hidden onchange="qvPick(this.files[0]);this.value=''"></label>`
    : '<div class="bd-note">This paper has no picture positions (it didn’t come from a pdf2cbt export), so only question number, chapter and topic are shown.</div>';
  const list = S.qs.filter(q => q.sub === qvSubj), st = { C: ['Correct', 'good'], W: ['Wrong', 'bad'], U: ['Skipped', 'skip'], P: ['Partial', 'mid'], D: ['Dropped', 'skip'] };
  host.innerHTML = `<div class="bd-card"><div class="bd-h">Question view</div>${top}</div>
    <div class="qv-seg qv-subj">${subs.map(s => `<button class="${s === qvSubj ? 'on' : ''}" onclick="qvSetSubj('${s}')">${s} <span>${S.qs.filter(q => q.sub === s).length}</span></button>`).join('')}</div>
    ${list.map((q, i) => { const g = S.tags[q.id], ch = g ? g.split('|')[1] : '', tp = S.topics[q.id] || '', s = st[q.c] || st.U, ans = qvFmt(q.ya, q), cor = qvFmt(q.ca, q);
      return `<div class="bd-card qv-q"><div class="qv-head"><b>Q${i + 1}</b><span class="qv-sm">${q.sub} · paper Q${q.n}</span><span class="qv-st ${s[1]}">${s[0]}${q.mk ? ' ' + (q.mk > 0 ? '+' : '−') + Math.abs(q.mk) : ''}</span></div>
      <div class="qv-ct">${ch ? qvEsc(ch) + (tp ? ' › ' + qvEsc(tp) : '') : '<i>Chapter not tagged yet</i>'}</div>
      <div class="qv-img" data-qid="${q.id}">${qvPdf ? '<div class="qv-nopic">Loading picture…</div>' : '<div class="qv-nopic">Picture not loaded</div>'}</div>
      <div class="qv-grid"><div><span>Time taken</span><b>${qvTime(q.t)}</b></div><div><span>Your answer</span><b class="${q.c === 'C' ? 'qv-ok' : q.c === 'W' ? 'qv-no' : ''}">${ans || 'Not answered'}</b></div><div><span>Correct answer</span><b>${cor || '–'}</b></div></div></div>`; }).join('')}`;
  if (qvPdf) { if (qvObs) qvObs.disconnect(); qvObs = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { qvObs.unobserve(e.target); qvDraw(e.target); } }), { rootMargin: '400px' }); host.querySelectorAll('.qv-img').forEach(el => qvObs.observe(el)); }
}
function qvSetSubj(s) { qvSubj = s; qvRender(); window.scrollTo({ top: 0 }); }

/* ── zoom window: pinch / wheel / drag / double-tap ── */
function qvZoom(id) {
  const q = qvS().qs.find(x => x.id === id), url = qvCache.get(id + '|2|' + qvFlip); if (!q || !url) return;
  const lb = document.createElement('div'); lb.className = 'qv-lb';
  lb.innerHTML = `<div class="qv-lb-bar"><span>Q${q.n} · ${qvEsc(q.sub)}</span><div><button data-a="out">−</button><button data-a="in">＋</button><button data-a="fit">Fit</button><button data-a="x">✕</button></div></div><div class="qv-lb-stage"><img src="${url}" draggable="false" alt=""></div>`;
  document.body.appendChild(lb); document.body.style.overflow = 'hidden';
  const st = lb.querySelector('.qv-lb-stage'), img = lb.querySelector('img'); let s = 1, x = 0, y = 0;
  const apply = () => img.style.transform = `translate(${x}px,${y}px) scale(${s})`, box = () => st.getBoundingClientRect();
  const zoomAt = (f, px, py) => { const n = Math.min(8, Math.max(1, s * f)); x = px - (px - x) * (n / s); y = py - (py - y) * (n / s); s = n; if (s === 1) { x = 0; y = 0; } apply(); };
  const close = () => { lb.remove(); document.body.style.overflow = ''; document.removeEventListener('keydown', key); }, key = e => { if (e.key === 'Escape') close(); };
  document.addEventListener('keydown', key);
  lb.querySelector('.qv-lb-bar').onclick = e => { const a = e.target.dataset.a; if (!a) return; const r = box(); if (a === 'x') close(); else if (a === 'in') zoomAt(1.5, r.width / 2, r.height / 2); else if (a === 'out') zoomAt(1 / 1.5, r.width / 2, r.height / 2); else { s = 1; x = 0; y = 0; apply(); } };
  st.addEventListener('wheel', e => { e.preventDefault(); const r = box(); zoomAt(e.deltaY < 0 ? 1.2 : 1 / 1.2, e.clientX - r.left, e.clientY - r.top); }, { passive: false });
  st.addEventListener('dblclick', e => { const r = box(); if (s > 1) { s = 1; x = 0; y = 0; apply(); } else zoomAt(2.5, e.clientX - r.left, e.clientY - r.top); });
  const p = new Map();
  st.addEventListener('pointerdown', e => { st.setPointerCapture(e.pointerId); p.set(e.pointerId, { x: e.clientX, y: e.clientY }); });
  st.addEventListener('pointermove', e => { const o = p.get(e.pointerId); if (!o) return;
    if (p.size === 1) { x += e.clientX - o.x; y += e.clientY - o.y; apply(); }
    else if (p.size === 2) { const [a, b] = [...p.values()], d0 = Math.hypot(a.x - b.x, a.y - b.y); o.x = e.clientX; o.y = e.clientY; const [c, d] = [...p.values()], r = box(); zoomAt(Math.hypot(c.x - d.x, c.y - d.y) / d0, (c.x + d.x) / 2 - r.left, (c.y + d.y) / 2 - r.top); return; }
    o.x = e.clientX; o.y = e.clientY; });
  ['pointerup', 'pointercancel'].forEach(t => st.addEventListener(t, e => p.delete(e.pointerId)));
  qvCrop(q, 3.5, false).then(u => { if (u && lb.isConnected) img.src = u; });   // sharper copy for zooming
}

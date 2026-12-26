/* ════════════════════════════════════════════════════════════
   QUESTION VIEW (inside Paper In-Depth Breakdown)
   One neat table per subject: Q no · Chapter · Topic · Marked · Correct · Marks · Time
   v1.2.8: ✎ on every row lets you correct a question's marks (right / wrong / skipped / bonus / typed marks).
   The original marks are kept, so any correction can be undone. Saving writes the corrected paper into Exam Analytics.
════════════════════════════════════════════════════════════ */
let bdView = 'analysis', qvSubj = null, qvEdit = null;
const qvS = () => __bd.S();
const qvEsc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const qvR2 = n => Math.round(n * 100) / 100, qvSign = n => (n > 0 ? '+' : n < 0 ? '−' : '') + Math.abs(qvR2(n));

function bdViewBar() {
  return `<div class="qv-seg">${[['analysis', 'Analysis'], ['questions', 'Question view']].map(([v, l]) => `<button class="${bdView === v ? 'on' : ''}" onclick="bdSetView('${v}')">${l}</button>`).join('')}</div>`;
}
function bdSetView(v) { bdView = v; qvEdit = null; bdRender(); window.scrollTo({ top: 0 }); }
function qvSetSubj(s) { qvSubj = s; qvEdit = null; qvRender(); }

/* option answers are stored by pdf2cbt as 1–4 → shown as A–D; numerical answers stay as they are */
function qvFmt(v, q) {
  if (v == null || v === '' || (Array.isArray(v) && !v.length)) return '';
  const opt = q.ty === 'mcq' || q.ty === 'msq' || q.ty === 'msm' || Array.isArray(q.ca);
  const one = x => opt && /^[1-4]$/.test(String(x).trim()) ? 'ABCD'[Number(x) - 1] : String(x).trim();
  return Array.isArray(v) ? v.map(one).join(', ') : one(v);
}
const qvTime = t => { if (t == null || isNaN(t)) return '–'; t = Math.round(t); return Math.floor(t / 60) + ':' + String(t % 60).padStart(2, '0') + ' min'; };

/* ── corrections ── */
function qvToggleEdit(i) { qvEdit = qvEdit === i ? null : i; qvRender(); }
function qvApply(i, kind) { if (bdQSet(i, kind)) { qvEdit = null; qvRender(); } }
function qvApplyCustom(i) {
  const el = document.getElementById('qvCustom'), v = el ? el.value : '';
  if (v === '' || isNaN(parseFloat(v))) { showToast('Type the marks first, e.g. 4, -1 or 2.5'); return; }
  if (bdQSet(i, 'X', v)) { qvEdit = null; qvRender(); }
}
function qvReset(i) { bdQReset(i); qvEdit = null; qvRender(); }
function qvResetAll() { bdQResetAll(); qvEdit = null; qvRender(); }

function qvFixBar() {
  const f = bdFixInfo();
  if (!f.n && !f.dirty) return '<div class="bd-note qv-hint">Found a mistake in the marking? Tap ✎ on any question to change its result or give a bonus. Score, analysis and Exam Analytics all update together, and you can undo any change.</div>';
  return `<div class="bd-card qv-fix"><div class="qv-fixtxt"><b>${f.n} corrected question${f.n === 1 ? '' : 's'}</b> · score now <b>${qvR2(f.now)}/${qvR2(f.max)}</b>${f.now !== f.was ? ` (original ${qvR2(f.was)})` : ''}<span class="${f.dirty ? 'qv-unsaved' : 'qv-saved'}">${f.dirty ? 'not saved yet' : 'saved'}</span></div>
  <div class="bd-row"><button class="bd-save" ${f.dirty ? '' : 'disabled'} onclick="bdFixSave()">${f.saved ? 'Save corrections' : '＋ Save to Exam Analytics'}</button>${f.n ? '<button class="bd-btn" onclick="qvResetAll()">Undo all</button>' : ''}</div></div>`;
}

function qvEditor(q, gi, n) {
  const f = bdQInfo(gi), b = (k, t) => `<button class="bd-btn" onclick="qvApply(${gi},'${k}')">${t}</button>`;
  return `<tr class="qv-ed"><td colspan="9"><div class="qv-edbox"><div class="qv-edt">Q${n} · ${qvEsc(q.sub)} — what should this question be?</div>
    <div class="bd-row">${b('R', `✓ Right (${qvSign(f.full)})`)}${b('W', `✗ Wrong (${qvSign(f.neg)})`)}${b('U', 'Skipped (0)')}${b('B', `★ Bonus (${qvSign(f.full)} to everyone)`)}</div>
    <div class="bd-row">Or type marks: <input type="number" step="any" id="qvCustom" placeholder="e.g. 2" style="width:78px"><button class="bd-btn bd-primary" onclick="qvApplyCustom(${gi})">Set</button>${q.og ? `<button class="bd-btn" onclick="qvReset(${gi})">Reset to original (${qvSign(q.og.mk)})</button>` : ''}<button class="bd-btn" onclick="qvToggleEdit(${gi})">Cancel</button></div></div></td></tr>`;
}

function qvIdeal(q) {
  const v = (qvS().ideal || {})[q.id]; if (!v) return '–';
  const m = Number.isFinite(q.t) ? q.t / 60 : null, [c, t] = m == null ? ['qv-dim', ''] : m > v.hi ? ['qv-no', 'over time'] : m < v.lo ? ['qv-dim', 'faster'] : ['qv-ok', 'on time'];
  return `${v.lo}–${v.hi} min<div class="${c}">${t}</div><div class="qv-was">${qvEsc(v.d)}${v.c === 'sure' ? '' : ' · AI answer unverified'}</div>`;
}
function qvRender() {
  const host = document.getElementById('bdQView'); if (!host) return;
  const S = qvS(), subs = [...new Set(S.qs.map(q => q.sub))];
  if (!qvSubj || !subs.includes(qvSubj)) qvSubj = subs[0];
  if (qvEdit != null && !S.qs[qvEdit]) qvEdit = null;
  const list = S.qs.filter(q => q.sub === qvSubj), noAns = !S.qs.some(q => qvFmt(q.ca, q) || qvFmt(q.ya, q)), untagged = !S.qs.some(q => S.tags[q.id]);
  const notes = (noAns ? '<div class="bd-note bd-warn">This paper has no answers stored (it was saved or loaded before this feature existed). Upload the pdf2cbt JSON again and the Marked and Correct columns will fill in.</div>' : '') +
    (untagged ? '<div class="bd-note">Chapter and Topic fill in after you tag this paper (Analysis view → step 2).</div>' : '');
  const rows = list.map((q, i) => {
    const gi = S.qs.indexOf(q), g = S.tags[q.id], ch = g ? g.split('|')[1] : '', tp = S.topics[q.id] || '', m = qvFmt(q.ya, q), c = qvFmt(q.ca, q), o = q.og;
    return `<tr class="${o ? 'qv-edited' : ''}"><td class="qv-n">${i + 1}</td><td>${ch ? qvEsc(ch) : '–'}</td><td>${tp ? qvEsc(tp) : '–'}</td><td class="${q.c === 'C' ? 'qv-ok' : q.c === 'W' || q.c === 'P' ? 'qv-no' : 'qv-dim'}">${m || '–'}</td><td>${c || '–'}</td>
      <td class="${q.mk > 0 ? 'qv-ok' : q.mk < 0 ? 'qv-no' : 'qv-dim'}">${qvSign(q.mk)}${q.c === 'D' ? ' ★' : ''}${o ? `<div class="qv-was"><span class="qv-tag">edited</span>was ${qvSign(o.mk)}</div>` : ''}</td><td>${qvTime(q.t)}</td><td>${qvIdeal(q)}</td>
      <td><button class="qv-pen ${qvEdit === gi ? 'on' : ''}" onclick="qvToggleEdit(${gi})" title="Correct this question's marks">✎</button></td></tr>` + (qvEdit === gi ? qvEditor(q, gi, i + 1) : '');
  }).join('');
  host.innerHTML = `<div class="qv-seg qv-subj">${subs.map(s => `<button class="${s === qvSubj ? 'on' : ''}" onclick="qvSetSubj('${s}')">${s} <span>${S.qs.filter(q => q.sub === s).length}</span></button>`).join('')}</div>${notes}${qvFixBar()}
  <div class="bd-card"><div class="qv-tw"><table class="qv-t"><tr><th>Q</th><th>Chapter</th><th>Topic</th><th>Marked</th><th>Correct</th><th>Marks</th><th>Time</th><th>Ideal time</th><th></th></tr>${rows}</table></div></div>`;
}

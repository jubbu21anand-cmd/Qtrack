/* ════════════════════════════════════════════════════════════
   QUESTION VIEW (inside Paper In-Depth Breakdown)
   One neat table per subject: Q no · Chapter · Topic · Marked · Correct · Time
════════════════════════════════════════════════════════════ */
let bdView = 'analysis', qvSubj = null;
const qvS = () => __bd.S();
const qvEsc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

function bdViewBar() {
  return `<div class="qv-seg">${[['analysis', 'Analysis'], ['questions', 'Question view']].map(([v, l]) => `<button class="${bdView === v ? 'on' : ''}" onclick="bdSetView('${v}')">${l}</button>`).join('')}</div>`;
}
function bdSetView(v) { bdView = v; bdRender(); window.scrollTo({ top: 0 }); }
function qvSetSubj(s) { qvSubj = s; qvRender(); }

/* option answers are stored by pdf2cbt as 1–4 → shown as A–D; numerical answers stay as they are */
function qvFmt(v, q) {
  if (v == null || v === '' || (Array.isArray(v) && !v.length)) return '';
  const opt = q.ty === 'mcq' || q.ty === 'msq' || q.ty === 'msm' || Array.isArray(q.ca);
  const one = x => opt && /^[1-4]$/.test(String(x).trim()) ? 'ABCD'[Number(x) - 1] : String(x).trim();
  return Array.isArray(v) ? v.map(one).join(', ') : one(v);
}
const qvTime = t => { if (t == null || isNaN(t)) return '–'; t = Math.round(t); return Math.floor(t / 60) + ':' + String(t % 60).padStart(2, '0') + ' min'; };

function qvRender() {
  const host = document.getElementById('bdQView'); if (!host) return;
  const S = qvS(), subs = [...new Set(S.qs.map(q => q.sub))];
  if (!qvSubj || !subs.includes(qvSubj)) qvSubj = subs[0];
  const list = S.qs.filter(q => q.sub === qvSubj), noAns = !S.qs.some(q => qvFmt(q.ca, q) || qvFmt(q.ya, q)), untagged = !S.qs.some(q => S.tags[q.id]);
  const notes = (noAns ? '<div class="bd-note bd-warn">This paper has no answers stored (it was saved or loaded before this feature existed). Upload the pdf2cbt JSON again and the Marked and Correct columns will fill in.</div>' : '') +
    (untagged ? '<div class="bd-note">Chapter and Topic fill in after you tag this paper (Analysis view → step 2).</div>' : '');
  host.innerHTML = `<div class="qv-seg qv-subj">${subs.map(s => `<button class="${s === qvSubj ? 'on' : ''}" onclick="qvSetSubj('${s}')">${s} <span>${S.qs.filter(q => q.sub === s).length}</span></button>`).join('')}</div>${notes}
  <div class="bd-card"><div class="qv-tw"><table class="qv-t"><tr><th>Q</th><th>Chapter</th><th>Topic</th><th>Marked</th><th>Correct</th><th>Time</th></tr>
  ${list.map((q, i) => { const g = S.tags[q.id], ch = g ? g.split('|')[1] : '', tp = S.topics[q.id] || '', m = qvFmt(q.ya, q), c = qvFmt(q.ca, q);
    return `<tr><td class="qv-n">${i + 1}</td><td>${ch ? qvEsc(ch) : '–'}</td><td>${tp ? qvEsc(tp) : '–'}</td><td class="${q.c === 'C' ? 'qv-ok' : q.c === 'W' || q.c === 'P' ? 'qv-no' : 'qv-dim'}">${m || '–'}</td><td>${c || '–'}</td><td>${qvTime(q.t)}</td></tr>`; }).join('')}
  </table></div></div>`;
}

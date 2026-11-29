/* ════════════════════════════════════════════════════════════
   CHAPTER ANALYTICS (inside Exam Analytics)
   Built live from EVERY test this person ever saved from Paper In-Depth
   Breakdown — nothing extra is stored, so it is always up to date.
   Protected by the same Exam Analytics password as everything else.
════════════════════════════════════════════════════════════ */
let examView = 'tests', caSubj = 'All', caSort = 'asked';
const caOpen = new Set();
const CA_SUBJ = ['Physics', 'Chemistry', 'Mathematics'];

function setExamView(v) { examView = v; renderExamPage(); }
function renderExamViewToggle() {
  const host = document.getElementById('examViewToggle'); if (!host) return;
  host.innerHTML = [['tests', 'Tests & charts'], ['chapters', 'Chapter analytics']].map(([id, l]) => `<button class="exam-mode-btn ${examView === id ? 'active' : ''}" onclick="setExamView('${id}')">${l}</button>`).join('');
}

const caNew = () => ({ asked: 0, C: 0, W: 0, P: 0 });
function caBump(e, r) { e.asked++; if (r.c === 'C') e.C++; else if (r.c === 'W') e.W++; else if (r.c === 'P') e.P++; }

function caAggregate(uid) {
  const tests = Object.values(state.exams.tests).filter(t => t.ownerUid === uid && t.bdData && t.bdData.q);
  const chs = {}; let total = 0, tagged = 0;
  tests.forEach(t => t.bdData.q.forEach(r => {
    if (!r) return; total++; if (!r.g) return;
    const [sb, c] = r.g.split('|'); if (!sb || !c) return; tagged++;
    const a = chs[r.g] || (chs[r.g] = Object.assign(caNew(), { sb, ch: c, tp: {}, cu: [] }));
    caBump(a, r);
    const t0 = tcResolve(sb, c, r.o);   // old free-text topics are matched to the catalogue here too
    if (t0.kind === 'none') caBump(a.tp['-'] || (a.tp['-'] = Object.assign(caNew(), { name: 'Topic not specified', none: true })), r);
    else if (t0.kind === 'list') caBump(a.tp['l' + t0.id] || (a.tp['l' + t0.id] = Object.assign(caNew(), { name: t0.name })), r);
    else a.cu.push({ name: t0.name, r });
  }));
  Object.values(chs).forEach(a => tcCluster(a.cu).forEach((g, i) => { const e = a.tp['c' + i] = Object.assign(caNew(), { name: g.name, custom: true }); g.members.forEach(m => caBump(e, m.r)); }));
  return { tests: tests.length, total, tagged, chs: Object.values(chs) };
}

function caRow(e, cls, first) {
  const att = e.C + e.W + e.P, skip = e.asked - att, acc = att ? Math.round(e.C / att * 100) : null;
  return `<td>${first}</td><td>${e.asked}</td><td>${att}<span class="ca-sm"> ${Math.round(att / e.asked * 100)}%</span></td><td>${e.C}</td><td>${e.W + e.P}</td><td>${skip}</td><td class="${acc == null ? '' : acc >= 75 ? 'ca-good' : acc >= 50 ? 'ca-mid' : 'ca-bad'}">${acc == null ? '–' : acc + '%'}</td>`;
}

function renderChapterAnalytics() {
  const host = document.getElementById('examChapView'); if (!host) return;
  const A = caAggregate(examUid);
  if (!A.tests) { host.innerHTML = '<div class="exam-empty" style="padding:1.4rem .8rem;text-align:center"><strong>No papers yet</strong><br>Open Paper In-Depth Breakdown, load a pdf2cbt export, tag its chapters and tap <b>＋ Save</b>. Every saved paper is added up here automatically.</div>'; return; }
  const order = {}; CA_SUBJ.forEach(s => Object.keys(BD_DB[s]).forEach((c, i) => order[s + '|' + c] = i));
  const att = e => e.C + e.W + e.P, acc = e => att(e) ? e.C / att(e) : 2;
  const sorters = { asked: (a, b) => b.asked - a.asked, att: (a, b) => att(b) - att(a), weak: (a, b) => (att(b) >= 2) - (att(a) >= 2) || acc(a) - acc(b), syl: (a, b) => order[a.sb + '|' + a.ch] - order[b.sb + '|' + b.ch] };
  let h = `<div class="ca-top"><div class="ca-note">${A.tests} saved test${A.tests === 1 ? '' : 's'} · ${A.tagged} of ${A.total} questions tagged with a chapter${A.tagged < A.total ? ' (untagged ones are left out)' : ''}</div>
    <div class="ca-controls">${['All', ...CA_SUBJ].map(s => `<button class="exam-mode-btn ${caSubj === s ? 'active' : ''}" onclick="caSetSubj('${s}')">${s}</button>`).join('')}
    <select class="ca-select" onchange="caSetSort(this.value)">${[['asked', 'Most asked first'], ['att', 'Most attempted first'], ['weak', 'Weakest accuracy first'], ['syl', 'Syllabus order']].map(([v, l]) => `<option value="${v}" ${caSort === v ? 'selected' : ''}>${l}</option>`).join('')}</select></div></div>`;
  CA_SUBJ.filter(s => caSubj === 'All' || caSubj === s).forEach(s => {
    const list = A.chs.filter(a => a.sb === s).sort((a, b) => sorters[caSort](a, b) || sorters.syl(a, b));
    if (!list.length) { h += `<div class="exam-section"><div class="exam-section-title">${s}</div><div class="exam-empty">No ${s} questions tagged yet.</div></div>`; return; }
    const totQ = list.reduce((n, a) => n + a.asked, 0);
    h += `<div class="exam-section"><div class="exam-section-title">${s} <span class="exam-sub-note">${list.length} chapters · ${totQ} questions asked</span></div><div class="bd-tw ca-tw"><table class="ca-t"><tr><th>Chapter</th><th>Asked</th><th>Attempted</th><th>✓</th><th>✗</th><th>Skip</th><th>Acc.</th></tr>`;
    list.forEach(a => {
      const id = 'c' + tcHash(a.sb + '|' + a.ch), open = caOpen.has(id), tps = Object.values(a.tp).sort((x, y) => y.asked - x.asked || x.name.localeCompare(y.name));
      h += `<tr class="ca-ch" onclick="caToggle('${id}')">${caRow(a, '', `<span class="ca-chev ${open ? 'open' : ''}">▾</span>${escHtml(a.ch)}<div class="ca-sm">${tps.length} topic${tps.length === 1 ? '' : 's'}</div>`)}</tr>`;
      if (open) tps.forEach(t => { h += `<tr class="ca-tp">${caRow(t, '', `<span class="ca-ind">${escHtml(t.name)}${t.custom ? ' <span class="ca-tag">added</span>' : ''}</span>`)}</tr>`; });
    });
    h += '</table></div></div>';
  });
  host.innerHTML = h;
}
function caToggle(id) { caOpen.has(id) ? caOpen.delete(id) : caOpen.add(id); renderChapterAnalytics(); }
function caSetSubj(s) { caSubj = s; renderChapterAnalytics(); }
function caSetSort(v) { caSort = v; renderChapterAnalytics(); }

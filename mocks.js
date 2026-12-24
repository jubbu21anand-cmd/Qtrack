/* Exponentra 1.3.1 — Mocks page. The list is read straight from the /mocks folder of the GitHub repo,
   so only whoever can commit to the repo (the developer) can add mocks. */
(() => {
const $ = id => document.getElementById(id);
const API = 'https://api.github.com/repos/jubbu21anand-cmd/Qtrack/contents/mocks', KEY = 'qt_mocks_cache', FRESH = 10 * 60 * 1000;
const PDF2CBT = 'https://pdf2cbt.vercel.app/';
const ARROW = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 17L17 7M9 7h8v8"/></svg>';

$('examNav').insertAdjacentHTML('afterend', '<button class="nav-item" id="mocksNav" onclick="showPage(\'mocksPage\',\'mocksNav\')">Mocks</button>');
const last = document.querySelector('#topNav button:last-child');
if (last) last.insertAdjacentHTML('beforebegin', '<button data-p="mocksPage" onclick="showPage(\'mocksPage\',\'mocksNav\')">Mocks</button>');

const steps = [
 'Download the mock file from the list above. Keep it where you can find it, such as your Downloads folder.',
 'Tap <b>Click here to go to the test interface</b>. pdf2cbt opens in a new tab.',
 'On pdf2cbt, choose <b>Test Interface</b> (CBT) from the top menu.',
 'Upload the mock file you downloaded (a ZIP or JSON). If the mock also comes with a PDF, upload that as well.',
 'Under <b>Test Settings</b>, set the test name and the time (180 minutes for a full JEE Main paper).',
 'Tap <b>Prepare Test</b>, wait until it finishes, then start. On a phone, open <b>Customize UI</b>, then <b>Main Layout</b>, and change <b>Main Layout Size</b> until the screen fits.',
 'Submit when you are done. The results page opens by itself.',
 'For a deeper analysis, open <b>My Tests</b> in pdf2cbt, choose your test and tap <b>Export</b>. Then upload that file in <a href="#" data-bd>Paper In-Depth Breakdown</a>.'
];
document.querySelector('.page-wrap').insertAdjacentHTML('beforeend', `<div class="page" id="mocksPage"><div class="mk">
<h1>Mock <em>tests</em></h1>
<p class="mk-sub">Free mocks added by the Exponentra developer. Download one, open it in the test interface and solve it like the real exam.</p>
<a class="mk-cta" href="${PDF2CBT}" target="_blank" rel="noopener noreferrer">Click here to go to the test interface ${ARROW}</a>
<h2>Available mocks</h2><div id="mkList" class="mk-list"><p class="mk-sub">Loading…</p></div>
<h2>How to take a mock</h2><ol class="mk-steps">${steps.map(s => `<li>${s}</li>`).join('')}</ol>
<p class="mk-note">The test interface is pdf2cbt, a free open-source tool by TheMoonVyy. It is not part of Exponentra, needs no login, and keeps your test inside your own browser.</p>
</div></div>`);
$('mocksPage').addEventListener('click', e => {
 if (e.target.closest('[data-bd]')) { e.preventDefault(); showPage('breakdownPage', 'breakdownNav'); }
 if (e.target.closest('[data-retry]')) load(true);
});

const fmtSize = b => b >= 1048576 ? (b / 1048576).toFixed(1) + ' MB' : Math.max(1, Math.round(b / 1024)) + ' KB';
function group(files) {
 const m = {};
 files.filter(f => f.type === 'file' && /\.(json|zip|pdf)$/i.test(f.name)).forEach(f => {
  const base = f.name.replace(/\.(json|zip|pdf)$/i, ''); (m[base] = m[base] || []).push({ name: f.name, size: f.size });
 });
 return Object.keys(m).sort((a, b) => b.localeCompare(a, undefined, { numeric: true, sensitivity: 'base' })).map(k => ({ base: k, files: m[k] }));
}
function draw(list, stale) {
 const h = $('mkList'); if (!h) return;
 if (!list.length) { h.innerHTML = '<p class="mk-sub">No mocks yet. Check back soon.</p>'; return; }
 h.innerHTML = list.map(g => `<div class="mk-card"><div class="mk-name">${escHtml(g.base.replace(/_/g, ' '))}</div><div class="mk-files">${g.files.map(f =>
  `<a class="mk-btn" href="/mocks/${encodeURIComponent(f.name)}" download="${escHtml(f.name)}">Download ${escHtml(f.name.split('.').pop().toUpperCase())} <small>${fmtSize(f.size)}</small></a>`).join('')}</div></div>`).join('')
  + (stale ? '<p class="mk-note">Showing the last saved list. <a href="#" data-retry>Refresh</a></p>' : '');
}
async function load(force) {
 let c = null; try { c = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) {}
 if (c && !force && Date.now() - c.t < FRESH) return draw(c.list);
 try {
  const r = await fetch(API); if (r.status === 404) { draw([]); return; } if (!r.ok) throw 0;
  const list = group(await r.json()); try { localStorage.setItem(KEY, JSON.stringify({ t: Date.now(), list })); } catch (e) {}
  draw(list);
 } catch (e) {
  if (c) draw(c.list, true);
  else $('mkList').innerHTML = '<p class="mk-sub">The list could not be loaded right now. <a href="#" data-retry>Try again</a> in a minute.</p>';
 }
}
ROUTES.mocksPage = ['mocks', 'mocksNav', 'Mocks']; SLUG2PAGE.mocks = 'mocksPage';
const prev = showPage; showPage = (p, n) => { prev(p, n); if (p === 'mocksPage') load(); };
})();

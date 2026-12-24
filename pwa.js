/* Exponentra 1.3.2: install as an app + offline mode */
(() => {
const $ = id => document.getElementById(id);
const standalone = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;

if ('serviceWorker' in navigator) addEventListener('load', () => navigator.serviceWorker.register('/sw.js').catch(() => {}));

/* ── Install ── */
let deferred = null;
addEventListener('beforeinstallprompt', e => { e.preventDefault(); deferred = e; });
addEventListener('appinstalled', () => { deferred = null; document.querySelectorAll('[data-install]').forEach(x => x.remove()); showToast('Exponentra installed'); });
document.body.insertAdjacentHTML('beforeend', `<div class="modal-overlay" id="installModal"><div class="modal" style="max-width:400px"><div class="modal-drag"></div>
<h2>Install Exponentra</h2><p class="modal-hint">Add Exponentra to your device so it opens like an app, with its own icon and offline support.</p>
<div class="ins-row"><b>Android (Chrome)</b><span>Tap the ⋮ menu, then <b>Install app</b> or <b>Add to Home screen</b>.</span></div>
<div class="ins-row"><b>iPhone and iPad (Safari)</b><span>Tap the <b>Share</b> button, then <b>Add to Home Screen</b>.</span></div>
<div class="ins-row"><b>Windows, Linux and Mac (Chrome or Edge)</b><span>Click the install icon at the right end of the address bar, or open the browser menu and choose <b>Install Exponentra</b>.</span></div>
<div class="modal-btns"><button class="btn-confirm" onclick="closeModal('installModal')">Got it</button></div></div></div><div id="offBar" role="status">You are offline. Everything saved on this device still works. Live session features are paused, and your changes will sync when you are back online.</div>`);
window.exInstall = async () => {
  if (deferred) { deferred.prompt(); try { await deferred.userChoice; } catch (e) {} deferred = null; return; }
  closeModal('settingsModal'); openModal('installModal');
};
if (!standalone()) {
  const row = document.querySelector('#settingsModal .modal-btns');
  if (row) row.insertAdjacentHTML('beforebegin', '<div class="settings-row" data-install onclick="exInstall()"><span>Install Exponentra as an app</span><span class="settings-row-arrow">›</span></div>');
  const nav = document.getElementById('changelogNav');
  if (nav) nav.insertAdjacentHTML('afterend', '<button class="nav-item" data-install onclick="exInstall();closeSidebar()">Install app</button>');
}

/* ── Offline mode ── */
const sync = () => document.body.classList.toggle('is-offline', !navigator.onLine);
addEventListener('online', sync); addEventListener('offline', sync); sync();
const needNet = (name, msg) => { const f = window[name]; if (typeof f !== 'function') return; window[name] = function (...a) { if (!navigator.onLine) { showToast(msg || 'You are offline. This needs internet.'); return; } return f.apply(this, a); }; };
['submitFeedback', 'submitBug', 'joinSession', 'joinSessionId', 'toggleGlobalOptIn'].forEach(n => needNet(n));
const lbv = window.setLbView;
if (typeof lbv === 'function') window.setLbView = function (v, b) { if (v === 'global' && !navigator.onLine) { showToast('The global leaderboard needs internet'); return; } return lbv.call(this, v, b); };
document.addEventListener('click', e => {
  if (navigator.onLine) return;
  if (e.target.closest('.mk-btn,.mk-cta')) { e.preventDefault(); e.stopPropagation(); showToast('You are offline. Connect to the internet to use this.'); }
}, true);
})();

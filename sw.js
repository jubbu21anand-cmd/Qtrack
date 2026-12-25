/* Exponentra service worker: makes the app open and work without internet. */
const V = 'exponentra-v1.4.1';
const SHELL = ["/", "/index.html", "/manifest.json", "/app.js", "/breakdown-data.js", "/breakdown-pyq.js", "/breakdown.css", "/breakdown.js", "/chapter-analytics.js", "/chart.umd.js", "/dark.css", "/dark.js", "/deadline.js", "/exam.js", "/init.js", "/light.css", "/mocks.js", "/planner.js", "/question-view.js", "/revision-data.js", "/revision.js", "/sticky.js", "/study.js", "/style.css", "/syllabus-data.js", "/syllabus.js", "/topic-catalog.js", "/icon.svg", "/icon-192.png", "/icon-512.png", "/maskable-512.png", "/apple-touch-icon.png", "/favicon-32.png", "/pwa.js", "/exam-portal.js", "/analysis.js", "/portal/", "/portal/_payload.json", "/portal/favicon.ico", "/portal/404.html", "/portal", "/portal/200.html", "/portal/_nuxt/Di7oYENb.js", "/portal/_nuxt/DkVnCxxM.js", "/portal/_nuxt/ques-markedAnswered.B8yJ-gze.svg", "/portal/_nuxt/Btiqr-kd.js", "/portal/_nuxt/BQTICsaF.js", "/portal/_nuxt/D4YPiLLs.js", "/portal/_nuxt/4IDJvhEu.js", "/portal/_nuxt/BRUuRmhI.js", "/portal/_nuxt/ques-notAnswered.Dfjed2Mm.svg", "/portal/_nuxt/BtESRiSe.js", "/portal/_nuxt/utilSaveFile.BioxtDrg.css", "/portal/_nuxt/Ce8YiiJR.js", "/portal/_nuxt/D1hFg4P6.js", "/portal/_nuxt/updates.CssKx4eM.css", "/portal/_nuxt/YCW1Qbu4.js", "/portal/_nuxt/Dkj5UUjZ.js", "/portal/_nuxt/XDuLH5Kr.js", "/portal/_nuxt/RAAcDnFI.js", "/portal/_nuxt/D8Rd58Lm.js", "/portal/_nuxt/CYNEONvp.js", "/portal/_nuxt/upi-qr.DnXTNrr_.jpg", "/portal/_nuxt/CG7UU0zB.js", "/portal/_nuxt/CW_TQCpm.js", "/portal/_nuxt/FOgs0OqZ.js", "/portal/_nuxt/C6_0X-Wz.js", "/portal/_nuxt/B0piKZ9z.js", "/portal/_nuxt/C5PPzljV.js", "/portal/_nuxt/D0--E0ee.js", "/portal/_nuxt/nEQpNfv6.js", "/portal/_nuxt/xKRA4hJl.js", "/portal/_nuxt/DGHpS9JF.js", "/portal/_nuxt/COOYU737.js", "/portal/_nuxt/maker.DBzBoTjn.css", "/portal/_nuxt/g9IEESrv.js", "/portal/_nuxt/mupdf.worker-BtdvEbIR.js", "/portal/_nuxt/docs-image-2.DnvqCCTi.svg", "/portal/_nuxt/DqiGlqw_.js", "/portal/_nuxt/DId2aaaO.js", "/portal/_nuxt/DU3hTQiZ.js", "/portal/_nuxt/BIdHCSCh.js", "/portal/_nuxt/profile.BRxrnH2n.svg", "/portal/_nuxt/B7m8nOcK.js", "/portal/_nuxt/BXRlkOiP.js", "/portal/_nuxt/6EBTy_mO.js", "/portal/_nuxt/allen-dlp-75q-right-column.mT4b2Aqj.json", "/portal/_nuxt/BWrusazK.js", "/portal/_nuxt/D3Beot1M.js", "/portal/_nuxt/DsEFDoCa.js", "/portal/_nuxt/DRsiBE9J.js", "/portal/_nuxt/allen-dlp-75q-left-column.Bt6SR2je.json", "/portal/_nuxt/text-pattern-based-crop.worker-eS5EhmWG.js", "/portal/_nuxt/allen-dlp-90q-left-column.DMgslAeE.json", "/portal/_nuxt/DuU7XTuX.js", "/portal/_nuxt/DQ4XClNo.js", "/portal/_nuxt/BlieMJSk.js", "/portal/_nuxt/g0ta-EFy.js", "/portal/_nuxt/V8HywNOj.js", "/portal/_nuxt/CFABImAC.js", "/portal/_nuxt/ln9xbxDN.js", "/portal/_nuxt/arrow-up.DAyvwQRY.svg", "/portal/_nuxt/allen-dlp-90q-right-column.CL_RR0sa.json", "/portal/_nuxt/CxQYqi8o.js", "/portal/_nuxt/DyJkciPc.js", "/portal/_nuxt/ques-answered.CFT1jiFr.svg", "/portal/_nuxt/BgB6pUpl.js", "/portal/_nuxt/ques-marked.a_oAUyDZ.svg", "/portal/_nuxt/C1DpzOiI.js", "/portal/_nuxt/arrow-down.DjOBEXsr.svg", "/portal/_nuxt/ques-notVisited.Hi9mx8a9.svg", "/portal/_nuxt/cvrGXrwl.js", "/portal/_nuxt/LMnBfU0G.js", "/portal/_nuxt/interface.DERPkQ6B.css", "/portal/_nuxt/BzBbrBKd.js", "/portal/_nuxt/QuestionPanel.Y6zrH4cs.css", "/portal/_nuxt/entry.45A2_u-X.css", "/portal/_nuxt/D7fBiGQd.js", "/portal/_nuxt/BzuIh9IN.js", "/portal/_nuxt/DropdownMenuTrigger.CF5d-woi.css", "/portal/_nuxt/docs-image-1.DKV5W8wA.svg", "/portal/_nuxt/results.zCAuMN79.css", "/portal/_nuxt/utilGetParsedInstructionsDataForTemplate.D0D9ZdzE.css", "/portal/_nuxt/BjFKPQAt.js", "/portal/_nuxt/DQI3V_XM.js", "/portal/_nuxt/D4QGCti2.js", "/portal/_nuxt/L9fO-eob.js", "/portal/_nuxt/DwIajqi5.js", "/portal/_nuxt/C11p0h9E.js", "/portal/_nuxt/C3makN65.js", "/portal/_nuxt/DasF0PBD.js", "/portal/donate/_payload.json", "/portal/donate", "/portal/updates/_payload.json", "/portal/updates", "/portal/cbt", "/portal/pdf-cropper", "/portal/_nuxt/builds/latest.json", "/portal/_nuxt/builds/meta/4d74d3bd-3e36-42df-be2f-509dfc0c6da1.json", "/portal/assets/_mupdf/mupdf-wasm.wasm", "/portal/assets/_mupdf/mupdf.js", "/portal/assets/_mupdf/mupdf-wasm.js", "/portal/cbt/interface/_payload.json", "/portal/cbt/interface", "/portal/cbt/generate-answer-key/_payload.json", "/portal/cbt/generate-answer-key", "/portal/cbt/results/_payload.json", "/portal/cbt/results", "/portal/cbt/maker/_payload.json", "/portal/cbt/maker"];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(V).then(c => Promise.all(SHELL.map(u => c.add(u).catch(() => {})))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== V).map(x => caches.delete(x)))).then(() => self.clients.claim()));
});
const timeout = ms => new Promise((_, r) => setTimeout(() => r(new Error('timeout')), ms));
async function networkFirst(req, fallback) {
  const c = await caches.open(V);
  try {
    const res = await Promise.race([fetch(req), timeout(4000)]);
    if (res && res.ok) c.put(req, res.clone());
    return res;
  } catch (e) {
    return (await c.match(req, { ignoreSearch: true })) || (fallback && await c.match(fallback)) || Response.error();
  }
}
async function staleWhileRevalidate(req) {
  const c = await caches.open(V), hit = await c.match(req);
  const net = fetch(req).then(res => { if (res && (res.ok || res.type === 'opaque')) c.put(req, res.clone()); return res; }).catch(() => null);
  return hit || (await net) || Response.error();
}
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET') return;
  if (u.hostname.endsWith('googleapis.com') || u.hostname.endsWith('gstatic.com')) { e.respondWith(staleWhileRevalidate(r)); return; }   // fonts
  if (u.origin !== location.origin) return;                                    // Firebase, GitHub and other sites go straight to the network
  if (u.pathname.startsWith('/mocks/') || u.pathname.startsWith('/_vercel/')) return;
  if (r.mode === 'navigate') { e.respondWith(networkFirst(r, '/index.html')); return; }
  e.respondWith(networkFirst(r));
});

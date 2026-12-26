/* Exponentra service worker: makes the app open and work without internet. */
const V = 'exponentra-v1.4.1b';
const SHELL = ["/", "/index.html", "/manifest.json", "/app.js", "/breakdown-data.js", "/breakdown-pyq.js", "/breakdown.css", "/breakdown.js", "/chapter-analytics.js", "/chart.umd.js", "/dark.css", "/dark.js", "/deadline.js", "/exam.js", "/init.js", "/light.css", "/mocks.js", "/planner.js", "/question-view.js", "/revision-data.js", "/revision.js", "/sticky.js", "/study.js", "/style.css", "/syllabus-data.js", "/syllabus.js", "/topic-catalog.js", "/icon.svg", "/icon-192.png", "/icon-512.png", "/maskable-512.png", "/apple-touch-icon.png", "/favicon-32.png", "/pwa.js", "/exam-portal.js", "/analysis.js", "/portal/", "/portal/_payload.json", "/portal/favicon.ico", "/portal/404.html", "/portal", "/portal/200.html", "/portal/_nuxt/Dn84bIHz.js", "/portal/_nuxt/CCIEr7Kg.js", "/portal/_nuxt/DkVnCxxM.js", "/portal/_nuxt/ques-markedAnswered.B8yJ-gze.svg", "/portal/_nuxt/BjYDzXIE.js", "/portal/_nuxt/DzPosZkX.js", "/portal/_nuxt/CUwzZC43.js", "/portal/_nuxt/Ca0unwEg.js", "/portal/_nuxt/DUl12I_i.js", "/portal/_nuxt/BIyq8EUt.js", "/portal/_nuxt/ques-notAnswered.Dfjed2Mm.svg", "/portal/_nuxt/utilSaveFile.BioxtDrg.css", "/portal/_nuxt/1jt1REKE.js", "/portal/_nuxt/Ce8YiiJR.js", "/portal/_nuxt/CMGb7N8w.js", "/portal/_nuxt/XoQbJR3m.js", "/portal/_nuxt/BQiDKRhG.js", "/portal/_nuxt/Bhodh_H8.js", "/portal/_nuxt/C-yLsqBn.js", "/portal/_nuxt/DWeDyu3w.js", "/portal/_nuxt/CYNEONvp.js", "/portal/_nuxt/upi-qr.DnXTNrr_.jpg", "/portal/_nuxt/Csi3OIYw.js", "/portal/_nuxt/FOgs0OqZ.js", "/portal/_nuxt/CmxUztMk.js", "/portal/_nuxt/D0--E0ee.js", "/portal/_nuxt/B24toCbB.js", "/portal/_nuxt/ZfqvruU5.js", "/portal/_nuxt/xKRA4hJl.js", "/portal/_nuxt/yxO6NAW5.js", "/portal/_nuxt/maker.DBzBoTjn.css", "/portal/_nuxt/76uBqE6H.js", "/portal/_nuxt/BIMV2-Yb.js", "/portal/_nuxt/mupdf.worker-BtdvEbIR.js", "/portal/_nuxt/docs-image-2.DnvqCCTi.svg", "/portal/_nuxt/DqdnJCaF.js", "/portal/_nuxt/CGcLh3yR.js", "/portal/_nuxt/vCz0O-pi.js", "/portal/_nuxt/profile.BRxrnH2n.svg", "/portal/_nuxt/Bzl945qT.js", "/portal/_nuxt/6c4dZQ_s.js", "/portal/_nuxt/RPKtTINu.js", "/portal/_nuxt/CLfbjMnS.js", "/portal/_nuxt/BknIsHOX.js", "/portal/_nuxt/allen-dlp-75q-right-column.mT4b2Aqj.json", "/portal/_nuxt/allen-dlp-75q-left-column.Bt6SR2je.json", "/portal/_nuxt/CMK-sTTN.js", "/portal/_nuxt/H0sc5i4E.js", "/portal/_nuxt/text-pattern-based-crop.worker-eS5EhmWG.js", "/portal/_nuxt/allen-dlp-90q-left-column.DMgslAeE.json", "/portal/_nuxt/VgOG8cex.js", "/portal/_nuxt/DuU7XTuX.js", "/portal/_nuxt/DG6HoHH-.js", "/portal/_nuxt/D2SHxJAc.js", "/portal/_nuxt/ChqToutL.js", "/portal/_nuxt/ln9xbxDN.js", "/portal/_nuxt/arrow-up.DAyvwQRY.svg", "/portal/_nuxt/allen-dlp-90q-right-column.CL_RR0sa.json", "/portal/_nuxt/ques-answered.CFT1jiFr.svg", "/portal/_nuxt/ques-marked.a_oAUyDZ.svg", "/portal/_nuxt/CeVUPfiZ.js", "/portal/_nuxt/arrow-down.DjOBEXsr.svg", "/portal/_nuxt/ques-notVisited.Hi9mx8a9.svg", "/portal/_nuxt/BbTrpwvD.js", "/portal/_nuxt/jiPV-XvN.js", "/portal/_nuxt/entry.Ilc0mL02.css", "/portal/_nuxt/interface.DERPkQ6B.css", "/portal/_nuxt/BzBbrBKd.js", "/portal/_nuxt/ET3jrpR6.js", "/portal/_nuxt/QuestionPanel.Y6zrH4cs.css", "/portal/_nuxt/DropdownMenuTrigger.CF5d-woi.css", "/portal/_nuxt/DYMDVdAm.js", "/portal/_nuxt/docs-image-1.DKV5W8wA.svg", "/portal/_nuxt/results.zCAuMN79.css", "/portal/_nuxt/utilGetParsedInstructionsDataForTemplate.D0D9ZdzE.css", "/portal/_nuxt/BzZddPMP.js", "/portal/_nuxt/DB6YsKxh.js", "/portal/_nuxt/D-OhEDVa.js", "/portal/_nuxt/BYlLNoE3.js", "/portal/_nuxt/BIVUJVWz.js", "/portal/_nuxt/CmsIaOcU.js", "/portal/_nuxt/Bxlqanzr.js", "/portal/donate/_payload.json", "/portal/donate", "/portal/cbt", "/portal/pdf-cropper", "/portal/_nuxt/builds/latest.json", "/portal/_nuxt/builds/meta/e6f87d91-79ce-4828-93dd-12670d909305.json", "/portal/assets/_mupdf/mupdf-wasm.wasm", "/portal/assets/_mupdf/mupdf.js", "/portal/assets/_mupdf/mupdf-wasm.js", "/portal/cbt/interface/_payload.json", "/portal/cbt/interface", "/portal/cbt/generate-answer-key/_payload.json", "/portal/cbt/generate-answer-key", "/portal/cbt/results/_payload.json", "/portal/cbt/results", "/portal/cbt/maker/_payload.json", "/portal/cbt/maker"];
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

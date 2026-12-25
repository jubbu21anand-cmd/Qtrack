/* Exponentra 1.4.0: Exam Portal hub (test tools live in /portal, AGPL-3.0, based on pdf2cbt by TheMoonVyy) */
(() => {
const $=id=>document.getElementById(id);
const pages=[['portalPage','portalNav','Tests'],['mocksPage','mocksNav','Mocks'],['breakdownPage','breakdownNav','Paper breakdown']];
const tabs=on=>`<div class="ep-tabs">${pages.map(([p,n,t])=>`<button class="${p===on?'on':''}" onclick="showPage('${p}','${n}')">${t}</button>`).join('')}</div>`;
document.head.insertAdjacentHTML('beforeend',`<style>#mocksNav,#breakdownNav{display:none}#breakdownPage .bd-wrap{margin-top:0}
.ep-tabs{display:flex;gap:8px;overflow-x:auto;max-width:860px;margin:0 auto 20px}.ep-tabs button{min-height:46px;padding:0 20px;border-radius:99px;border:1px solid var(--border);background:var(--surface2);color:var(--text);font-weight:700;white-space:nowrap;cursor:pointer}.ep-tabs .on{background:var(--accent);color:var(--bg)}
.ep{max-width:860px;margin:auto}.ep h1{margin-bottom:16px}.ep a{display:block;padding:22px;margin-bottom:14px;border-radius:22px;background:var(--surface);border:1px solid var(--border);color:var(--text);text-decoration:none;line-height:1.7}.ep a b{display:block;font-size:1.15rem}.ep a span{color:var(--muted)}</style>`);
const tiles=[['cbt/maker','1. Make a test','Crop questions from a PDF, set sections and marking, then download the test file.'],['cbt/generate-answer-key','2. Answer key','Add the correct answers to your test file.'],['cbt/interface','3. Take a test','Open a test file and solve it on a timed exam screen.'],['cbt/results','4. Results','Scores, charts, question review and notes.']];
document.querySelector('.page-wrap').insertAdjacentHTML('beforeend',`<div class="page" id="portalPage">${tabs('portalPage')}<div class="ep"><h1>Exam portal</h1>${tiles.map(([u,t,d])=>`<a href="/portal/${u}"><b>${t}</b><span>${d}</span></a>`).join('')}</div></div>`);
['mocksPage','breakdownPage'].forEach(p=>$(p).insertAdjacentHTML('afterbegin',tabs(p)));
$('examNav').insertAdjacentHTML('afterend','<button class="nav-item" id="portalNav" onclick="showPage(\'portalPage\',\'portalNav\')">Exam Portal</button>');
const top=document.querySelector('#topNav [data-p="mocksPage"]');
if(top){top.dataset.p='portalPage';top.textContent='Portal';top.setAttribute('onclick',"showPage('portalPage','portalNav')")}
const cta=document.querySelector('.mk-cta');if(cta){cta.href='/portal/cbt/interface';cta.removeAttribute('target')}
ROUTES.portalPage=['exam-portal','portalNav','Exam Portal'];SLUG2PAGE['exam-portal']='portalPage';
const prev=showPage;showPage=(p,n)=>{prev(p,n);if(pages.some(x=>x[0]===p)){$('portalNav').classList.add('active');document.querySelector('#topNav [data-p="portalPage"]')?.classList.add('on')}};
document.querySelectorAll('.logo sub,#sidebarVersionTag,.about-version,.dk-ver,footer span').forEach(x=>x.textContent=x.textContent.replace('1.3.2','1.4.0'));
document.querySelector('.changelog-wrap')?.insertAdjacentHTML('afterbegin','<div class="cl-version"><span class="cl-ver-num">1.4.0</span><ul class="cl-items"><li>New: Exam Portal with test maker, answer key, test screen and results. Mocks and Paper Breakdown now live here too</li></ul></div>');
})();

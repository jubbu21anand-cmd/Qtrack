/* Exponentra 1.4.1: Exam Portal. Tools in /portal are AGPL-3.0, based on pdf2cbt by TheMoonVyy */
(() => {
const TUTORIAL='[EXPONENTRA_TUTORIAL_VIDEO_URL]'; /* put your video link here */
const $=id=>document.getElementById(id);
const tools=[['cbt/maker','Make test'],['cbt/generate-answer-key','Answer key'],['cbt/interface','Take test'],['cbt/results','Results']];
let tool='cbt/maker';
const tabs=()=>`<div class="ep-tabs">${tools.map(([u,t])=>`<button data-tool="${u}">${t}</button>`).join('')}<button data-pg="mocksPage,mocksNav">Mocks</button><button data-pg="breakdownPage,breakdownNav">Paper breakdown</button>${TUTORIAL.startsWith('http')?`<a href="${TUTORIAL}" target="_blank" rel="noopener">Tutorial</a>`:''}</div>`;
document.head.insertAdjacentHTML('beforeend',`<style>#mocksNav,#breakdownNav{display:none}#breakdownPage .bd-wrap{margin-top:0}
.ep-tabs{display:flex;gap:6px;overflow-x:auto;margin:0 auto 12px;max-width:1180px;padding-bottom:2px}.ep-tabs>*{flex:none;min-height:44px;display:flex;align-items:center;padding:0 18px;border-radius:99px;border:1px solid var(--border);background:var(--surface);color:var(--text);font-weight:700;font-size:.85rem;cursor:pointer;text-decoration:none}.ep-tabs .on{background:var(--accent);color:var(--bg);border-color:var(--accent)}
#portalPage.page{padding:12px 10px}#epFrame{display:block;width:100%;max-width:1180px;margin:auto;height:calc(100dvh - var(--header-h) - 90px);min-height:520px;border:1px solid var(--border);border-radius:22px;background:var(--surface)}
#epFrame.full{position:fixed;inset:0;max-width:none;height:100dvh;z-index:1000;border:0;border-radius:0}
.syl-formula-box summary{cursor:pointer;font-weight:700}
.ab-run{display:none}.ex-about{margin:3rem 0;perspective:900px}.ex-about>div{display:grid;gap:12px;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));padding:1.6rem;border-radius:28px;border:1px solid var(--border);background:var(--surface);transition:clip-path 1s ease,transform .9s ease,opacity .9s}.ex-about h2{grid-column:1/-1}.ex-about p{line-height:1.7;color:var(--muted)}
[data-theme="dark"] .ex-about>div{clip-path:circle(0 at 50% 0)}[data-theme="dark"] .ex-about.in>div{clip-path:circle(150% at 50% 0)}
[data-theme="light"] .ex-about>div{transform:rotateX(-35deg) scale(.92);opacity:0;transform-origin:top}[data-theme="light"] .ex-about.in>div{transform:none;opacity:1}
@media(prefers-reduced-motion:reduce){.ex-about>div{clip-path:none!important;transform:none!important;opacity:1!important;transition:none}}</style>`);
document.querySelector('.page-wrap').insertAdjacentHTML('beforeend',`<div class="page" id="portalPage">${tabs()}<iframe id="epFrame" title="Exam Portal tool" allow="clipboard-write; fullscreen"></iframe></div>`);
['mocksPage','breakdownPage'].forEach(p=>$(p).insertAdjacentHTML('afterbegin',tabs()));
$('examNav').insertAdjacentHTML('afterend','<button class="nav-item" id="portalNav" onclick="showPage(\'portalPage\',\'portalNav\')">Exam Portal</button>');
const top_=document.querySelector('#topNav [data-p="mocksPage"]');
if(top_){top_.dataset.p='portalPage';top_.textContent='Portal';top_.setAttribute('onclick',"showPage('portalPage','portalNav')")}
const cta=document.querySelector('.mk-cta');if(cta){cta.href='/portal/cbt/interface';cta.removeAttribute('target')}
const mark=p=>document.querySelectorAll('.ep-tabs button').forEach(b=>b.classList.toggle('on',p==='portalPage'?b.dataset.tool===tool:(b.dataset.pg||'').startsWith(p)));
document.addEventListener('click',e=>{const b=e.target.closest('.ep-tabs button');if(!b)return;
 if(b.dataset.pg)return showPage(...b.dataset.pg.split(','));
 if(b.dataset.tool==='cbt/interface')return location.assign('/portal/cbt/interface');
 tool=b.dataset.tool;showPage('portalPage','portalNav')});
ROUTES.portalPage=['exam-portal','portalNav','Exam Portal'];SLUG2PAGE['exam-portal']='portalPage';
const prev=showPage;showPage=(p,n)=>{prev(p,n);if(!['portalPage','mocksPage','breakdownPage'].includes(p))return;
 $('portalNav').classList.add('active');document.querySelector('#topNav [data-p="portalPage"]')?.classList.add('on');mark(p);
 const f=$('epFrame');if(p==='portalPage'&&f.dataset.t!==tool){f.dataset.t=tool;f.src='/portal/'+tool}};
/* a test started from inside a tool fills the screen; browser Back leaves it */
setInterval(()=>{try{$('epFrame').classList.toggle('full',$('epFrame').contentWindow.location.pathname.includes('/interface'))}catch(e){}},300);
/* About */
const about=`<section class="ex-about"><div><h2>From question paper to next step.</h2><p><b>Exam Portal</b><br>Turn a PDF into a timed test on a JEE Main style screen, then review every answer.</p><p><b>Paper analysis</b><br>See chapters, mistakes and your time against each question’s Ideal Timeframe. An AI prompt drafts the key and tags for you to check.</p><p><b>Where it is going</b><br>Practice, tests and revision in one place, each telling you what to do next.</p></div></section>`;
document.querySelector('#dkTl')?.closest('section').insertAdjacentHTML('afterend',about);
document.querySelector('.ab-scroll')?.insertAdjacentHTML('afterend',about);
const io=new IntersectionObserver(l=>l.forEach(x=>x.target.classList.toggle('in',x.isIntersecting)),{threshold:.15});
document.querySelectorAll('.ex-about').forEach(x=>io.observe(x));
})();

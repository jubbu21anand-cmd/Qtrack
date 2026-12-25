/* Exponentra 1.4.0: Exam Portal (create, key, take, result) */
(() => {
const $=id=>document.getElementById(id), E=s=>escHtml(s??''), L='ABCD';
const CDN='https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/';
const SUBS=['Physics','Chemistry','Mathematics'], ATT='ep_att';

/* storage (this device) */
const db=new Promise((ok,no)=>{const r=indexedDB.open('ex_portal',1);r.onupgradeneeded=()=>r.result.createObjectStore('tests',{keyPath:'id'});r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)});
const tx=async(m,f)=>{const d=await db;return new Promise((ok,no)=>{const t=d.transaction('tests',m),r=f(t.objectStore('tests'));t.oncomplete=()=>ok(r.result);t.onerror=t.onabort=()=>{showToast('Could not save on this device');no(t.error)}})};
const all=()=>tx('readonly',s=>s.getAll()), get=id=>tx('readonly',s=>s.get(id)), put=t=>tx('readwrite',s=>s.put(t)), del=id=>tx('readwrite',s=>s.delete(id));

document.head.insertAdjacentHTML('beforeend',`<style>
#breakdownPage .bd-wrap{margin-top:0}#breakdownNav,#mocksNav{display:none}
.ep-tabs{display:flex;gap:.4rem;overflow-x:auto;max-width:900px;margin:0 auto 1.2rem}
.ep,.ep-full{color:var(--text)}.ep{max-width:900px;margin:auto}.ep h1{font-size:2.2rem;margin-bottom:.8rem}
.ep-b{min-height:46px;padding:.6rem 1.1rem;border-radius:14px;border:1px solid var(--border);background:var(--surface2);color:var(--text);font-weight:600;font-size:.9rem;cursor:pointer;white-space:nowrap}
.ep-b.on{background:var(--accent);color:var(--bg);border-color:var(--accent)}
.ep-card{background:var(--surface);border:1px solid var(--border);border-radius:20px;padding:1.2rem;margin-bottom:1rem;line-height:1.7}
.ep-row{display:flex;flex-wrap:wrap;gap:.6rem;align-items:center;margin-top:.7rem}
.ep input,.ep select,.ep textarea,.ep-full input,.ep-full select{min-height:46px;padding:.6rem .8rem;border-radius:12px;border:1px solid var(--border);background:var(--surface2);color:var(--text);font-size:16px}
.ep-full{position:fixed;inset:0;z-index:800;background:var(--bg);display:flex;flex-direction:column;padding:env(safe-area-inset-top) 0 env(safe-area-inset-bottom)}
.ep-bar{display:flex;gap:.5rem;align-items:center;padding:.6rem .8rem;overflow-x:auto;flex:none;background:var(--surface)}
.ep-main{flex:1;display:flex;min-height:0}.ep-q{flex:1;overflow:auto;padding:1rem}
.ep-q>img{width:100%;max-width:800px;background:#fff;border-radius:12px;padding:8px}
.ep-pal{width:290px;overflow:auto;padding:1rem;background:var(--surface)}
.ep-grid{display:grid;grid-template-columns:repeat(5,1fr);gap:.5rem}
.ep-n{aspect-ratio:1;border:0;border-radius:12px;font-weight:700;background:var(--surface2);color:var(--text);cursor:pointer}
.ep-n.no{background:#c8453c;color:#fff}.ep-n.yes{background:#2e8b57;color:#fff}.ep-n.mrk{background:#7a55b5;color:#fff}.ep-n.both{background:#7a55b5;color:#fff;box-shadow:inset 0 -6px #3ecf7a}.ep-n.cur{outline:3px solid var(--text)}
.ep-opt{display:block;width:100%;max-width:800px;text-align:left;margin-top:.6rem}
#epClose{display:none}
@media(max-width:760px){.ep-pal{display:none;position:absolute;inset:0;width:auto;z-index:2}.ep-pal.open{display:block}#epClose{display:block}.ep-full .ep-foot .ep-b{flex:1}}
</style>`);

document.querySelector('.page-wrap').insertAdjacentHTML('beforeend','<div class="page" id="portalPage"><div class="ep" id="epBody"></div></div>');
$('homeNav').parentNode.querySelector('#examNav').insertAdjacentHTML('afterend','<button class="nav-item" id="portalNav" onclick="showPage(\'portalPage\',\'portalNav\')">Exam Portal</button>');
const top=document.querySelector('#topNav [data-p="mocksPage"]');
if(top){top.dataset.p='portalPage';top.textContent='Portal';top.setAttribute('onclick',"showPage('portalPage','portalNav')")}
const tabs=on=>`<div class="ep-tabs">${[['portalPage','portalNav','My tests'],['mocksPage','mocksNav','Mocks'],['breakdownPage','breakdownNav','Paper breakdown']].map(([p,n,t])=>`<button class="ep-b ${p===on?'on':''}" onclick="showPage('${p}','${n}')">${t}</button>`).join('')}</div>`;
['mocksPage','breakdownPage'].forEach(p=>$(p).insertAdjacentHTML('afterbegin',tabs(p)));

const load=(u,g)=>window[g]||new Promise((ok,no)=>{const x=document.createElement('script');x.src=u;x.onload=ok;x.onerror=()=>{x.remove();no()};document.head.append(x)});
const openPdf=async data=>{await load(CDN+'pdf.min.js','pdfjsLib');pdfjsLib.GlobalWorkerOptions.workerSrc=CDN+'pdf.worker.min.js';return pdfjsLib.getDocument({data,isEvalSupported:false}).promise};
const canvas=(w,h)=>Object.assign(document.createElement('canvas'),{width:w,height:h});
const render=async(pdf,n)=>{const p=await pdf.getPage(n),v=p.getViewport({scale:2}),c=canvas(v.width,v.height);await p.render({canvasContext:c.getContext('2d'),viewport:v}).promise;return{p,v,c}};
const cut=(c,x,y,w,h)=>{const m=Math.min(1,1200/w),o=canvas(w*m,h*m);o.getContext('2d').drawImage(c,x,y,w,h,0,0,o.width,o.height);return o};
const stitch=l=>{const o=canvas(Math.max(...l.map(c=>c.width)),l.reduce((a,c)=>a+c.height,0)),g=o.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,o.width,o.height);let y=0;for(const c of l){g.drawImage(c,0,y);y+=c.height}return o.toDataURL('image/jpeg',.85)};
const subs=t=>[...new Set(t.qs.map(q=>q.s))];
const score=(q,a)=>{const[c,w,p]=q.m||[4,-1,0];if(!a||!q.k)return['notAnswered',0];
 if(q.t==='nat'){const[l,h=l]=String(q.k).split(/TO/i).map(Number);return +a>=l&&+a<=h?['correct',c]:['incorrect',w]}
 if(a===q.k)return['correct',c];return p&&[...a].every(x=>q.k.includes(x))?['partial',a.length*p]:['incorrect',w]};

/* open a pdf2cbt ZIP (question PDF + data.json) */
async function fromZip(buf,name){
 showToast('Opening test, please wait');
 await load('https://cdnjs.cloudflare.com/ajax/libs/jszip/3.10.1/jszip.min.js','JSZip');
 const z=await JSZip.loadAsync(buf),file=re=>Object.values(z.files).find(f=>re.test(f.name));
 const d=JSON.parse(await file(/\.json$/i).async('string')),pdf=await openPdf(await file(/\.pdf$/i).async('uint8array'));
 const qs=[],pages={};let skipped=0;
 for(const[sub,secs]of Object.entries(d.pdfCropperData))for(const[sec,list]of Object.entries(secs))for(const[n,q]of Object.entries(list)){
  if(q.type==='msm'){skipped++;continue}
  const parts=[];for(const r of q.pdfData){const{c}=pages[r.page]??=await render(pdf,r.page);parts.push(cut(c,Math.min(r.x1,r.x2)*2,Math.min(r.y1,r.y2)*2,Math.abs(r.x2-r.x1)*2,Math.abs(r.y2-r.y1)*2))}
  const k=d.testAnswerKey?.[sub]?.[sec]?.[n]?.correctAnswer;
  qs.push({img:stitch(parts),s:sub,t:q.type,k:k==null?'':Array.isArray(k)?[...k].sort().join(''):String(k),m:[+q.marks.cm,-Math.abs(q.marks.im),+q.marks.pm||0]})}
 await put({id:'t'+Date.now(),name,mins:180,qs});
 showToast(skipped?skipped+' match-the-column questions were left out':'Test added. Check the time and answer key.');
}

/* home */
async function home(){
 const list=(await all()).sort((a,b)=>b.id.localeCompare(a.id));
 $('epBody').innerHTML=tabs('portalPage')+`<h1>Exam portal</h1><div class="ep-card"><b>Make a test from a question paper PDF</b><div class="ep-row"><label class="ep-b on">Choose PDF<input type="file" accept=".pdf" hidden id="epPdf"></label><label class="ep-b">Open a ZIP or test file<input type="file" accept=".json,.zip" hidden id="epImp"></label></div></div>`+
 (list.map(t=>{const k=t.qs.filter(q=>q.k).length;return `<div class="ep-card" data-id="${E(t.id)}"><b>${E(t.name)}</b><br>${t.qs.length} questions, ${t.mins} minutes, ${k} answers in key<div class="ep-row"><button class="ep-b on" data-a="start">Start test</button><button class="ep-b" data-a="key">Answer key</button>${t.last?'<button class="ep-b" data-a="res">Result</button>':''}<button class="ep-b" data-a="exp">Share file</button><button class="ep-b" data-a="del">Delete</button></div></div>`}).join('')||'<p>No tests yet. Choose a PDF to make your first one.</p>');
 $('epPdf').onchange=e=>e.target.files[0]&&make(e.target.files[0]);
 $('epImp').onchange=async e=>{try{const F=e.target.files[0];if(/\.zip$/i.test(F.name)){await fromZip(F,F.name.slice(0,-4));return home()}const t=JSON.parse(await F.text());
  const qs=t.qs.filter(q=>/^data:image\/(jpeg|png);base64,[A-Za-z0-9+/=]+$/.test(q.img)).map(q=>({img:q.img,s:String(q.s),m:Array.isArray(q.m)?q.m.map(Number):undefined,t:['mcq','msq','nat'].includes(q.t)?q.t:'mcq',k:String(q.k||'').replace(/[^\d.\-TO ]/g,'')}));
  if(!qs.length)throw 0;await put({id:'t'+Date.now(),name:String(t.name),mins:+t.mins||180,qs});home()}catch(x){showToast('Could not open that file')}};
}
$('epBody').addEventListener('click',async e=>{
 const b=e.target.closest('[data-a]');if(!b)return;const id=b.closest('[data-id]').dataset.id,t=await get(id),a=b.dataset.a;
 if(a==='start')start(t);if(a==='key')key(t);if(a==='res')result(t);
 if(a==='del'&&confirm('Delete this test?')){await del(id);home()}
 if(a==='exp'){const u=URL.createObjectURL(new Blob([JSON.stringify({name:t.name,mins:t.mins,qs:t.qs})])),l=document.createElement('a');l.href=u;l.download=t.name.replace(/\W+/g,'_')+'.json';l.click();setTimeout(()=>URL.revokeObjectURL(u),1000)}
});

const full=html=>{let f=$('epFull');if(!f){document.body.insertAdjacentHTML('beforeend','<div class="ep-full" id="epFull"></div>');f=$('epFull')}f.innerHTML=html;f.onclick=f.onchange=null;return f};
const close=()=>{$('epFull')?.remove();home()};

/* 1. create: auto detect or draw a box around each question */
async function make(file){
 let pdf;try{pdf=await openPdf(await file.arrayBuffer())}catch(x){return showToast('Could not open the PDF. Check your internet.')}
 const qs=[];let n=1,crop=true,zoom=1,busy=false,pg;
 const types={mcq:'One correct',msq:'Many correct',nat:'Number'};
 const f=full(`<div class="ep-bar"><button class="ep-b" data-c="x">Cancel</button><input id="epName" value="${E(file.name.replace(/\.pdf$/i,''))}"><input id="epMin" type="number" value="180" style="width:90px"><span>min</span><button class="ep-b on" data-c="save">Save test</button></div>
 <div class="ep-bar"><select id="epS">${SUBS.map(s=>`<option>${s}</option>`).join('')}</select><select id="epT">${Object.entries(types).map(([v,l])=>`<option value="${v}">${l}</option>`).join('')}</select>Right<input id="epCm" type="number" value="4" style="width:70px">Wrong<input id="epIm" type="number" value="-1" style="width:70px"><button class="ep-b" data-c="auto">Auto crop page</button><button class="ep-b" data-c="rev">Review (0)</button></div>
 <div class="ep-q"><div id="epWrap" style="position:relative;touch-action:none"><canvas id="epC" style="width:100%;display:block"></canvas><div id="epSel" style="position:absolute;border:2px solid #e0752d;background:#e0752d33;display:none;pointer-events:none"></div></div><div id="epRev" class="ep" hidden></div></div>
 <div class="ep-bar ep-foot"><button class="ep-b" data-c="prev">Previous</button><span id="epPg"></span><button class="ep-b" data-c="next">Next page</button><button class="ep-b" data-c="mode">Scroll</button><button class="ep-b" data-c="zoom">Zoom</button></div>`);
 const c=$('epC'),w=$('epWrap'),sel=$('epSel'),rev=$('epRev'),btn=()=>f.querySelector('[data-c=rev]');
 const page=async()=>{busy=true;pg=await render(pdf,n);c.width=pg.c.width;c.height=pg.c.height;c.getContext('2d').drawImage(pg.c,0,0);$('epPg').textContent=n+'/'+pdf.numPages;busy=false};
 const list=()=>{btn().textContent=rev.hidden?`Review (${qs.length})`:'Back to PDF';rev.innerHTML=qs.map((q,i)=>`<div class="ep-card">Question ${i+1}<br><img src="${q.img}" style="max-width:100%;max-height:200px"><div class="ep-row"><select data-i="${i}">${SUBS.map(s=>`<option ${s===q.s?'selected':''}>${s}</option>`).join('')}</select>${types[q.t]}${i?`<button class="ep-b" data-j="${i}">Join to previous</button>`:''}<button class="ep-b" data-d="${i}">Delete</button></div></div>`).join('')};
 const add=part=>{const t=$('epT').value;qs.push({parts:[part],img:stitch([part]),s:$('epS').value,t,k:'',m:[+$('epCm').value,-Math.abs($('epIm').value),t==='msq'?1:0]});list()};
 const auto=async()=>{const W=c.width,found=[];for(const it of(await pg.p.getTextContent()).items){const m=it.str.match(/^\s*(?:Q\.?\s*(\d{1,3})|(\d{1,3})\s*[.)](?!\d))/);if(!m)continue;const[x,y]=pg.v.convertToViewportPoint(it.transform[4],it.transform[5]);found.push({n:+(m[1]||m[2]),x,y:y-it.height*2-8,col:x>W*.48?1:0})}
  found.sort((a,b)=>a.col-b.col||a.y-b.y);let last=0;const q=found.filter(a=>(!last||a.n===last+1)&&(last=a.n)),two=q.some(a=>a.col);
  q.forEach((a,i)=>{const end=q[i+1]?.col===a.col?q[i+1].y:c.height*.94;if(end-a.y>30)add(cut(c,two?a.col*W/2:0,Math.max(0,a.y),two?W/2:W,end-a.y))});
  showToast(q.length?`Found ${q.length}. Check them under Review.`:'None found. Draw boxes instead.')};
 let s=null;const pt=e=>{const r=w.getBoundingClientRect();return[Math.max(0,Math.min(r.width,e.clientX-r.left)),Math.max(0,Math.min(r.height,e.clientY-r.top))]};
 const box=e=>{const p=pt(e);return[Math.min(s[0],p[0]),Math.min(s[1],p[1]),Math.abs(p[0]-s[0]),Math.abs(p[1]-s[1])]};
 w.onpointerdown=e=>{if(!crop||busy)return;s=pt(e);w.setPointerCapture(e.pointerId)};
 w.onpointermove=e=>{if(!s)return;const[x,y,a,b]=box(e);Object.assign(sel.style,{display:'block',left:x+'px',top:y+'px',width:a+'px',height:b+'px'})};
 w.onpointercancel=()=>{s=null;sel.style.display='none'};
 w.onpointerup=e=>{if(!s)return;const[x,y,a,b]=box(e);s=null;sel.style.display='none';if(a<30||b<20)return;const k=c.width/w.clientWidth;add(cut(c,x*k,y*k,a*k,b*k));showToast('Question '+qs.length+' added')};
 f.onchange=e=>{if(e.target.dataset.i)qs[e.target.dataset.i].s=e.target.value};
 f.onclick=async e=>{const b=e.target.closest('button');if(!b)return;const{c:a,d,j}=b.dataset;
  if(d){qs.splice(d,1);list()}
  if(j){const p=qs[j-1];p.parts.push(...qs[j].parts);p.img=stitch(p.parts);qs.splice(j,1);list()}
  if(a==='rev'){rev.hidden=!rev.hidden;w.hidden=!rev.hidden;list()}
  if(a==='auto'&&!busy&&!w.hidden)auto();
  if(a==='x'&&(!qs.length||confirm('Discard this test?')))close();
  if((a==='prev'||a==='next')&&!busy){const m=n+(a==='next'?1:-1);if(m>0&&m<=pdf.numPages){n=m;page()}}
  if(a==='mode'){crop=!crop;w.style.touchAction=crop?'none':'auto';b.textContent=crop?'Scroll':'Crop'}
  if(a==='zoom'){zoom=zoom===1?2:1;w.style.width=zoom*100+'%'}
  if(a==='save'){if(!qs.length)return showToast('Add at least one question');qs.forEach(q=>delete q.parts);const t={id:'t'+Date.now(),name:$('epName').value||'My test',mins:+$('epMin').value||180,qs};await put(t);key(t)}};
 page();
}

/* 2. answer key */
const show=(q,v)=>q.t==='nat'?v:[...String(v||'')].map(x=>L[x-1]).join('');
const parse=(q,v)=>{v=String(v).trim().toUpperCase();if(q.t==='nat')return isNaN(parseFloat(v))?'':v;const d=[...new Set(v.replace(/[A-D]/g,x=>L.indexOf(x)+1).replace(/[^1-4]/g,''))].sort().join('');return q.t==='mcq'?d.slice(0,1):d};
function key(t){
 const f=full(`<div class="ep-bar"><button class="ep-b on" data-c="ok">Save key</button><button class="ep-b" data-c="ai">Copy ChatGPT prompt</button></div><div class="ep-q"><div class="ep"><div class="ep-card">Time in minutes <input id="epDur" type="number" value="${t.mins}"></div><div class="ep-card">Paste all answers in order, separated by spaces (example: B D AC 12.5), or type them one by one below.<div class="ep-row"><textarea id="epAll" style="flex:1"></textarea><button class="ep-b" data-c="fill">Fill</button></div></div>${t.qs.map((q,i)=>`<div class="ep-card"><b>Question ${i+1}</b> (${E(q.s)})<br><img src="${q.img}" style="max-width:100%;max-height:220px;background:#fff"><div class="ep-row"><input data-k="${i}" value="${E(show(q,q.k))}" placeholder="${q.t==='nat'?'Number':'A, B, C or D'}"></div></div>`).join('')}</div></div>`);
 const inputs=()=>[...f.querySelectorAll('[data-k]')];
 f.onclick=async e=>{const a=e.target.closest('[data-c]')?.dataset.c;if(!a)return;
  if(a==='ai'){navigator.clipboard.writeText(`I am attaching a question paper. Solve it and reply with only the answers to these ${t.qs.length} questions, in order, on one line, separated by spaces. Use A-D for options (AC if several are correct) and the number for numerical questions.`);showToast('Prompt copied. Check its answers before trusting them.')}
  if(a==='fill'){const v=$('epAll').value.trim().split(/[\s;]+/);inputs().forEach((x,i)=>v[i]&&(x.value=v[i]));showToast(`Filled ${Math.min(v.length,t.qs.length)} of ${t.qs.length}`)}
  if(a==='ok'){inputs().forEach((x,i)=>t.qs[i].k=parse(t.qs[i],x.value));t.mins=+$('epDur').value||t.mins;await put(t);close()}};
}

/* 3. test interface */
let timer;
function start(t){
 let S;try{S=JSON.parse(localStorage.getItem(ATT))}catch(e){}
 if(!S||S.id!==t.id||!confirm('Resume your unfinished attempt?'))S={id:t.id,i:0,left:t.mins*60,a:[],t:[],v:[1],m:[]};
 const f=full(`<div class="ep-bar"><b id="epTime" style="font-size:1.3rem"></b>${subs(t).map(s=>`<button class="ep-b" data-sub="${E(s)}">${E(s)}</button>`).join('')}<button class="ep-b" data-c="paper">Question paper</button><button class="ep-b" data-c="big">Zoom</button><button class="ep-b" data-c="pal">All questions</button><button class="ep-b" data-c="exit">Pause</button></div>
 <div class="ep-main" style="position:relative"><div class="ep-q" id="epQ"></div><aside class="ep-pal" id="epPal"></aside></div>
 <div class="ep-bar ep-foot"><button class="ep-b" data-c="mark">Mark and next</button><button class="ep-b" data-c="clear">Clear</button><button class="ep-b on" data-c="next">Save and next</button></div>`);
 const save=()=>localStorage.setItem(ATT,JSON.stringify(S));
 const cls=i=>S.m[i]?(S.a[i]?'both':'mrk'):S.a[i]?'yes':S.v[i]?'no':'';
 const draw=()=>{const q=t.qs[S.i],v=S.a[S.i]||'';S.v[S.i]=1;
  $('epQ').innerHTML=`<p><b>Question ${S.i+1}</b>, ${E(q.s)}, marks ${(q.m||[4,-1]).slice(0,2).join(" / ")}</p><img src="${q.img}">`+(q.t==='nat'?`<p><input id="epNum" inputmode="decimal" placeholder="Your answer" value="${E(v)}"></p>`:[1,2,3,4].map(o=>`<button class="ep-b ep-opt ${v.includes(o)?'on':''}" data-o="${o}">${L[o-1]}</button>`).join(''));
  $('epPal').innerHTML=`<button class="ep-b" id="epClose" data-c="pal">Close</button><p>Green answered, red skipped, purple marked</p><div class="ep-grid">${t.qs.map((x,i)=>`<button class="ep-n ${cls(i)} ${i===S.i?'cur':''}" data-n="${i}">${i+1}</button>`).join('')}</div><div class="ep-row"><button class="ep-b on" data-c="submit">Submit test</button></div>`;
  f.querySelectorAll('[data-sub]').forEach(b=>b.classList.toggle('on',b.dataset.sub===q.s));
  const n=$('epNum');if(n)n.oninput=()=>{S.a[S.i]=n.value.trim();save()};save()};
 const go=i=>{S.i=(i+t.qs.length)%t.qs.length;draw();$('epQ').scrollTop=0};
 const tick=()=>$('epTime').textContent=new Date(Math.max(0,S.left)*1000).toISOString().slice(11,19);
 const stop=()=>{clearInterval(timer);save()};
 const submit=async()=>{stop();t.last={a:S.a,t:S.t};(t.hist??=[]).push(t.qs.reduce((n,q,i)=>n+score(q,S.a[i]||'')[1],0));await put(t);localStorage.removeItem(ATT);result(t)};
 f.onclick=e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset,q=t.qs[S.i];if($('epGo')&&d.c!=='exit')return;
  if(d.o){const v=S.a[S.i]||'';S.a[S.i]=q.t==='mcq'?d.o:v.includes(d.o)?v.replace(d.o,''):[...v+d.o].sort().join('');draw()}
  if(d.n){$('epPal').classList.remove('open');go(+d.n)}
  if(d.sub)go(t.qs.findIndex(x=>x.s===d.sub));
  if(d.c==='next'){S.m[S.i]=0;go(S.i+1)}
  if(d.c==='mark'){S.m[S.i]=1;go(S.i+1)}
  if(d.c==='clear'){S.a[S.i]='';draw()}
  if(d.c==='paper')$('epQ').innerHTML=t.qs.map((x,i)=>`<p>Question ${i+1}</p><img src="${x.img}">`).join('')+'<p><button class="ep-b on" data-n="'+S.i+'">Back to test</button></p>';
  if(d.c==='big'){const m=$('epQ').querySelector('img');m.style.width=m.style.maxWidth?'100%':'200%';m.style.maxWidth=m.style.maxWidth?'':'none'}
  if(d.c==='pal')$('epPal').classList.toggle('open');
  if(d.c==='exit'){stop();close()}
  if(d.c==='submit'&&confirm(`Answered ${S.a.filter(Boolean).length} of ${t.qs.length}. Submit?`))submit()};
 const begin=()=>{clearInterval(timer);timer=setInterval(()=>{S.left--;S.t[S.i]=(S.t[S.i]||0)+1;tick();save();if(S.left<=0)submit()},1000);
 draw();tick()};
 draw();clearInterval(timer);tick();
 $('epQ').innerHTML=`<div class="ep-card"><h2>${E(t.name)}</h2><p>${t.qs.length} questions, ${t.mins} minutes. Marks for each question are shown above it. Green means answered, red skipped, purple marked for review. The test submits itself when time ends.</p><button class="ep-b on" id="epGo">Begin</button></div>`;
 const bar=f.querySelector('.ep-foot');bar.hidden=true;bar.style.display='none';$('epGo').onclick=()=>{bar.style.display='';bar.hidden=false;begin()};
}

/* 4. result */
function result(t){
 const R=t.qs.map((q,i)=>{const a=t.last.a[i]||'',[st,m]=score(q,a);return{q,a,st,m,time:t.last.t[i]||0}});
 const sum=l=>l.reduce((s,r)=>s+r.m,0),num=(l,s)=>l.filter(r=>r.st===s).length,max=t.qs.reduce((s,q)=>s+(q.m?.[0]??4),0),nokey=t.qs.filter(q=>!q.k).length;
 const f=full(`<div class="ep-bar"><button class="ep-b" data-c="x">Done</button><button class="ep-b on" data-c="bd">Open paper breakdown</button></div><div class="ep-q"><div class="ep"><h1>${sum(R)} / ${max}</h1>${nokey?`<div class="ep-card">${nokey} questions have no answer in the key, so they are not scored.</div>`:''}<div class="ep-card"><div style="height:200px"><canvas id="epChart"></canvas></div>Past scores: ${(t.hist||[]).join(', ')||'none yet'}</div>${subs(t).map(s=>{const l=R.filter(r=>r.q.s===s);return`<div class="ep-card"><b>${E(s)}: ${sum(l)}</b><br>${num(l,'correct')} correct, ${num(l,'partial')} partial, ${num(l,'incorrect')} wrong, ${Math.round(l.reduce((x,r)=>x+r.time,0)/60)} minutes</div>`}).join('')}<div class="ep-row">${[['','All'],['incorrect','Wrong'],['notAnswered','Skipped']].map(([v,l])=>`<button class="ep-b" data-f="${v}">${l}</button>`).join('')}</div>${R.map((r,i)=>`<details class="ep-card" data-st="${r.st}"><summary>Question ${i+1}: ${r.m>0?'+':''}${r.m}, ${r.time}s, you: ${E(show(r.q,r.a))||'skipped'}, key: ${E(show(r.q,r.q.k))||'none'}</summary><img src="${r.q.img}" style="max-width:100%;background:#fff"><textarea data-note="${i}" placeholder="Your note" style="width:100%">${E(t.qs[i].note)}</textarea></details>`).join('')}</div></div>`);
 new Chart($('epChart'),{type:'doughnut',data:{labels:['Correct','Partial','Wrong','Skipped'],datasets:[{data:['correct','partial','incorrect','notAnswered'].map(s=>num(R,s)),backgroundColor:['#2e8b57','#d9a23a','#c8453c','#999']}]},options:{maintainAspectRatio:false}});
 f.onchange=e=>{const i=e.target.dataset.note;if(i){t.qs[i].note=e.target.value;put(t)}};
 f.onclick=e=>{const b=e.target.closest('button');if(!b)return;const a=b.dataset.c;
  if(b.dataset.f!=null)f.querySelectorAll('details').forEach(d=>d.hidden=!!b.dataset.f&&d.dataset.st!==b.dataset.f);
  if(a==='x')close();
  if(a==='bd'){const data={};R.forEach((r,i)=>{((data[r.q.s]??={}).All??={})['q'+i]={queId:i+1,subject:r.q.s,type:r.q.t,answer:r.a&&r.q.t==='msq'?[...r.a]:r.a,timeSpent:r.time,marks:{cm:r.q.m?.[0]??4},result:{status:r.st,marks:r.m,correctAnswer:r.q.t==='msq'?[...r.q.k]:r.q.k}}});
   $('epFull').remove();showPage('breakdownPage','breakdownNav');__bd.ingest(JSON.stringify({testOutputDatas:[{testConfig:{testName:t.name},testResultData:data}]}))}};
}

/* take a mock straight from the Mocks page */
const mocks=()=>$('mkList')?.querySelectorAll('a.mk-btn:not([data-ep])').forEach(a=>{a.dataset.ep=1;if(!/\.zip$/i.test(a.getAttribute('href')))return;const b=document.createElement('button');b.className='ep-b on';b.textContent='Add to my tests';b.onclick=async()=>{b.disabled=true;try{const r=await fetch(a.getAttribute('href'));if(!r.ok)throw 0;await fromZip(await r.arrayBuffer(),a.download.slice(0,-4).replace(/_/g,' '));showPage('portalPage','portalNav')}catch(x){showToast('Could not open this mock');b.disabled=false}};a.before(b)});
new MutationObserver(mocks).observe($('mocksPage'),{childList:true,subtree:true});

/* routing, version, log */
ROUTES.portalPage=['exam-portal','portalNav','Exam Portal'];SLUG2PAGE['exam-portal']='portalPage';
const prev=showPage;showPage=(p,n)=>{prev(p,n);if(['portalPage','mocksPage','breakdownPage'].includes(p)){$('portalNav').classList.add('active');document.querySelector('#topNav [data-p="portalPage"]')?.classList.add('on')}if(p==='portalPage')home()};
document.querySelectorAll('.logo sub,#sidebarVersionTag,.about-version,.dk-ver,footer span').forEach(x=>x.textContent=x.textContent.replace('1.3.2','1.4.0'));
document.querySelector('.changelog-wrap')?.insertAdjacentHTML('afterbegin','<div class="cl-version"><span class="cl-ver-num">1.4.0</span><ul class="cl-items"><li>New: Exam Portal. Make tests from a PDF (auto or manual cropping), open pdf2cbt ZIP mocks, custom marking, timed test screen, results with charts and notes. Mocks and Paper Breakdown now live here too</li></ul></div>');
})();

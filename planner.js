/* QTrack 1.3.0: Planner + top menu */
(() => {
const $=id=>document.getElementById(id), add=(d,n)=>{const x=new Date(d+'T12:00');x.setDate(x.getDate()+n);return x.getFullYear()+'-'+pad(x.getMonth()+1)+'-'+pad(x.getDate())};
const fmt=(d,o)=>new Date(d+'T12:00').toLocaleDateString('en-IN',o);
let uid=null, day=todayStr(), week=false, prio='Medium';
const types=new Set(['Theory']);
const opt=a=>a.map(v=>`<option>${v}</option>`).join('');

$('homeNav').insertAdjacentHTML('afterend','<button class="nav-item" id="plannerNav" onclick="showPage(\'plannerPage\',\'plannerNav\')">Planner</button>');
document.querySelector('header').insertAdjacentHTML('beforeend','<nav id="topNav">'+[['homePage','homeNav','Tracker'],['plannerPage','plannerNav','Planner'],['syllabusPage','syllabusNav','Syllabus'],['examPage','examNav','Exams']].map(p=>`<button data-p="${p[0]}" onclick="showPage('${p[0]}','${p[1]}')">${p[2]}</button>`).join('')+'<button onclick="toggleSidebar()" aria-label="Menu">☰</button></nav>');
const chapters=[...new Set(Object.values(SYLLABUS_DATA).flatMap(e=>Object.values(e).flatMap(s=>s.chapters.map(c=>c.name))))];
document.querySelector('.page-wrap').insertAdjacentHTML('beforeend',`<div class="page" id="plannerPage"><div class="pl">
<div class="pl-hero pl-card"><div><h1 id="plDay"></h1><p id="plSub"></p></div><div class="pl-pct" id="plPct"></div></div>
<div class="pl-row" id="plPeople"></div>
<div class="pl-row"><button data-a="prev" aria-label="Previous">‹</button><input type="date" id="plDate"><button data-a="next" aria-label="Next">›</button><button data-a="today">Today</button><button data-a="view" id="plView"></button></div>
<div class="pl-strip" id="plStrip"></div>
<div class="pl-grid"><section class="pl-card"><h2>Agenda</h2>
<div class="pl-pick"><input id="plTitle" autocomplete="off" placeholder="Search a chapter or type a task"><div id="plDrop" hidden></div></div>
<div class="pl-row"><select id="plSubj">${opt(['Physics','Chemistry','Maths','Biology','Other'])}</select><input type="time" id="plTime" aria-label="Time"><input type="number" id="plQs" min="0" placeholder="Questions"></div>
<small>What to do (pick one or more)</small><div class="pl-row" id="plTypes"></div><small>Priority <b class="pl-q" tabindex="0" data-tip="High: exam critical, do first. Medium: do today. Low: if time allows. None: no rank.">?</b></small><div class="pl-row" id="plPrio"></div>

<button class="pl-add" data-a="add">Add plan</button><div id="plList"></div></section>
<aside><section class="pl-card"><h2>Carried over</h2><div id="plOld"></div></section><section class="pl-card"><h2>Next 7 days</h2><div id="plNext"></div></section></aside></div></div></div>`);

const mine=()=>Object.values((state.planner||{})[uid]||{}).sort((a,b)=>(a.date+(a.time||'99')).localeCompare(b.date+(b.time||'99')));
const ST={none:'Not started',part:'Partly done',done:'Done'}, stOf=p=>p.st||(p.done?'done':'none'), nxt=s=>({none:'part',part:'done',done:'none'})[s];
const ICON={none:'<circle cx="12" cy="12" r="8.5" fill="none" stroke="currentColor" stroke-width="2"/>',part:'<circle cx="12" cy="12" r="8.5" fill="none" stroke="currentColor" stroke-width="2"/><path d="M12 3.5a8.5 8.5 0 0 0 0 17z" fill="currentColor"/>',done:'<circle cx="12" cy="12" r="9.5" fill="currentColor"/><path d="M7.8 12.4l2.9 2.9 5.6-6" fill="none" stroke="var(--bg)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>'};
window.plStOf=stOf; window.plNext=nxt;
window.plStBtn=(p,attr,x='')=>`<button class="pl-st ${stOf(p)}" ${attr}="${p.id}" ${x} aria-label="${ST[stOf(p)]}. Tap to change" title="${ST[stOf(p)]}"><svg viewBox="0 0 24 24">${ICON[stOf(p)]}</svg></button>`;
let mvOpen=null;
const item=(p,old)=>`<div class="pl-wrap"><div class="pl-item ${stOf(p)} p-${p.prio}">${plStBtn(p,'data-id','data-a="st"')}<div><b>${escHtml(p.title)}</b><small>${[p.subj,p.type,p.time,p.qs?p.qs+' Qs':'',stOf(p)==='part'?'partly done':'',p.date!==day?fmt(p.date,{day:'numeric',month:'short'}):''].filter(Boolean).join(', ')}</small></div>${old?`<button data-a="move" data-id="${p.id}">Move to today</button>`:''}<button data-a="mv" data-id="${p.id}" class="${mvOpen===p.id?'on':''}">Move</button><button data-a="del" data-id="${p.id}" aria-label="Delete">\u2715</button></div>${mvOpen===p.id?`<div class="pl-mv"><span>Move to</span><button data-a="tmr" data-id="${p.id}">Tomorrow</button><input type="date" data-mvdate="${p.id}" min="${todayStr()}" aria-label="Pick a date"></div>`:''}</div>`;
const list=(a,empty,old)=>a.map(p=>item(p,old)).join('')||`<p class="pl-empty">${empty}</p>`;

function render(){
 const us=userList(); if(!us.some(u=>u.id===uid)) uid=us[0]?.id||null;
 const all=mine(), mon=add(day,-((new Date(day+'T12:00').getDay()+6)%7)), days=[...Array(7)].map((_,i)=>add(mon,i));
 const shown=all.filter(p=>week?days.includes(p.date):p.date===day), done=shown.filter(p=>stOf(p)==='done').length, part=shown.filter(p=>stOf(p)==='part').length, d=state.deadline;
 $('plDay').textContent=week?'This week':fmt(day,{weekday:'long'});
 $('plSub').textContent=fmt(day,{day:'numeric',month:'long',year:'numeric'})+(d?.ts>Date.now()?`. ${Math.ceil((d.ts-Date.now())/864e5)} days to ${d.name}.`:'');
 $('plPct').innerHTML=`${shown.length?Math.round((done+part/2)/shown.length*100):0}%<small>${done} of ${shown.length} done${part?', '+part+' partly':''}, ${shown.reduce((s,p)=>s+(p.qs||0),0)} Qs planned</small>`;
 $('plPeople').innerHTML=us.map(u=>`<button data-a="user" data-id="${u.id}" class="${u.id===uid?'on':''}">${escHtml(u.name)}</button>`).join('')||'<p class="pl-empty">Add a person on the Tracker page first.</p>';
 $('plDate').value=day; $('plView').textContent=week?'Show day':'Show week';
 $('plStrip').innerHTML=days.map(x=>`<button data-a="pick" data-id="${x}" class="${x===day?'on':''}">${fmt(x,{weekday:'short'})}<b>${+x.slice(8)}</b></button>`).join('');
 $('plTypes').innerHTML=['Theory','PYQs','Practice','Revision','Mock test','Backlog'].map(v=>`<button data-a="type" data-id="${v}" class="${types.has(v)?'on':''}">${v}</button>`).join('');
 $('plPrio').innerHTML=['High','Medium','Low','None'].map(v=>`<button data-a="prio" data-id="${v}" class="${v===prio?'on':''}">${v}</button>`).join('');
 $('plList').innerHTML=list(shown,'Nothing planned. Add your first plan above.');
 $('plOld').innerHTML=list(all.filter(p=>!p.done&&p.date<todayStr()),'Nothing left behind.',true);
 $('plNext').innerHTML=list(all.filter(p=>p.date>todayStr()&&p.date<=add(todayStr(),7)).sort((a,b)=>'HMLN'.indexOf(a.prio[0])-'HMLN'.indexOf(b.prio[0])),'Nothing planned yet.');
}
const put=p=>fbPut(`/planner/${uid}/${p.id}`,p);
async function addPlan(){
 const title=$('plTitle').value.trim(); if(!uid) return showToast('Add a person first'); if(!title) return showToast('Type a task first');
 const base={title,subj:$('plSubj').value,type:[...types].join(', '),time:$('plTime').value,qs:Math.max(0,+$('plQs').value||0),prio,done:false}, id='p'+Date.now();
 if(!types.size) return showToast('Pick what to do');
 if(await doWrite(()=>put({...base,id,date:day}))){$('plTitle').value='';$('plQs').value=''}
}
$('plannerPage').addEventListener('click',e=>{
 const b=e.target.closest('[data-a]'); if(!b) return; const {a,id}=b.dataset, p=((state.planner||{})[uid]||{})[id];
 if(a==='add') return addPlan();
 if(a==='st'){const n=nxt(stOf(p));return doWrite(()=>put({...p,st:n,done:n==='done'})).then(render)}
 if(a==='mv'){mvOpen=mvOpen===id?null:id;return render()}
 if(a==='tmr') return doWrite(()=>put({...p,date:add(todayStr(),1)})).then(()=>{mvOpen=null;render()});
 if(a==='move') return doWrite(()=>put({...p,date:todayStr()}));
 if(a==='del') return confirm('Delete this plan?')&&doWrite(()=>fbDelete(`/planner/${uid}/${id}`));
 if(a==='type') types.has(id)?types.delete(id):types.add(id); if(a==='user') uid=id; if(a==='pick') day=id; if(a==='prio') prio=id; if(a==='view') week=!week; if(a==='today') day=todayStr();
 if(a==='prev') day=add(day,week?-7:-1); if(a==='next') day=add(day,week?7:1);
 render();
});
$('plannerPage').addEventListener('change',e=>{const d=e.target.closest('[data-mvdate]');if(!d||!d.value)return;const q=((state.planner||{})[uid]||{})[d.dataset.mvdate];if(q)doWrite(()=>put({...q,date:d.value})).then(()=>{mvOpen=null;render()})});
$('plDate').onchange=e=>{day=e.target.value||todayStr();render()};

/* hook into the existing app */
ROUTES.plannerPage=['planner','plannerNav','Planner']; SLUG2PAGE.planner='plannerPage';
const mark=id=>document.querySelectorAll('#topNav [data-p]').forEach(b=>b.classList.toggle('on',b.dataset.p===id));
const show=showPage; showPage=(p,n)=>{show(p,n);mark(p);if(p==='plannerPage')render()}; mark('homePage');
const apply=applyRemote; applyRemote=r=>{if(!r){state.planner={};return}apply(r);state.planner=r.planner||{};saveLocal();render()};
})();

/* Light mode home */
(() => {
const $=id=>document.getElementById(id), iso=x=>x.getFullYear()+'-'+pad(x.getMonth()+1)+'-'+pad(x.getDate()), back=d=>{const x=new Date(d+'T12:00');x.setDate(x.getDate()-1);return iso(x)};
const goal=()=>+localStorage.getItem('qt_goal')||50;
let sel=null,who=null;
$('homePage').insertAdjacentHTML('afterbegin',`<section class="lx lx-hero"><div><p id="lxHi"></p><h1 id="lxDay"></h1><p id="lxDate"></p><div class="lx-clock" id="lxClock"></div><button id="lxDl" onclick="openDeadlineModal()"></button><blockquote id="lxQ"></blockquote></div><div class="lx-ring" id="lxRing"></div><div><h3 id="lxTitle">Solved today</h3><div id="lxBars"></div><button id="lxGoal"></button></div></section><div class="lx lx-week" id="lxWeek"></div><section class="lx lx-next" id="lxNext"></section>`);

function tick(){
 const d=state.deadline, ok=d&&d.ts, now=Date.now(), l=ok?Math.max(0,d.ts-now):0, p=ok?Math.min(100,l/Math.max(1,d.ts-(d.start||now))*100):0;
 $('lxClock').innerHTML=ok?[[l/864e5,'days'],[l/36e5%24,'hours'],[l/6e4%60,'min'],[l/1e3%60,'sec']].map(([v,n])=>`<span><b>${pad(Math.floor(v))}</b>${n}</span>`).join(''):'';
 $('lxRing').style.setProperty('--p',p);
 $('lxRing').innerHTML=`<div><b>${ok?p.toFixed(1)+'%':'–'}</b>${ok?'time left to '+escHtml(d.name||'exam'):'Set a deadline to start'}</div>`;
 $('lxDl').textContent=ok?'Edit deadline':'Set deadline';
}
function draw(){
 const us=visibleUserList(), g=goal(), now=todayStr(), t=sel||now, dt=new Date(t+'T12:00'), h=new Date().getHours(), q=DAILY_QUOTES[dayOfYear(logicalNow())%DAILY_QUOTES.length];
 $('lxHi').textContent='Good '+(h<12?'morning':h<17?'afternoon':'evening');
 if(sel)$('lxHi').textContent='Viewing another day. Tap today to return.';
 $('lxTitle').textContent=sel?'Solved on '+dt.toLocaleDateString('en-IN',{weekday:'short',day:'numeric',month:'short'}):'Solved today';
 $('lxDay').textContent=dt.toLocaleDateString('en-IN',{weekday:'long'});
 $('lxDate').textContent=dt.toLocaleDateString('en-IN',{day:'numeric',month:'long',year:'numeric'});
 $('lxQ').innerHTML=escHtml(q.en)+'<br>'+escHtml(q.hi);
 $('lxBars').innerHTML=us.map(u=>{const n=dayTotal(u.id,t);let s=0,d=n>=g?t:back(t);while(dayTotal(u.id,d)>=g){s++;d=back(d)}
  return `<div class="lx-bar"><span>${escHtml(u.name)}${s?` <small><svg class="fire" viewBox="0 0 24 24"><path d="M12 2c1 5 7 7 7 13a7 7 0 0 1-14 0c0-3 2-5 3-6 0 2 1 3 2 3 1-3-1-6 2-10z"/></svg>${s} day streak</small>`:''}</span><b>${n} / ${g}</b><i><u style="width:${Math.min(100,n/g*100)}%"></u></i></div>`}).join('')||'<p>Tap + Person to start.</p>';
 $('lxGoal').textContent='Change daily goal';
 const m=getMondayOfWeek();
 $('lxWeek').innerHTML=[0,1,2,3,4,5,6].map(i=>{const x=new Date(m);x.setDate(x.getDate()+i);const k=iso(x);
  return `<button data-d="${k}" class="${k===t?'on':''}${k===now?' now':''}">${x.toLocaleDateString('en-IN',{weekday:'short'})}<b>${x.getDate()}</b><small>${us.reduce((a,u)=>a+dayTotal(u.id,k),0)} Qs</small></button>`}).join('');
 if(!us.some(u=>u.id===who))who=null;
 const of=id=>Object.values((state.planner||{})[id]||{}).filter(p=>p.date===now);
 $('lxNext').innerHTML=`<header><h2>Today's plan</h2><button data-open>Open planner</button></header><nav>${us.map(u=>`<button data-u="${u.id}" class="${who===u.id?'on':''}">${escHtml(u.name)}<b>${of(u.id).length}</b></button>`).join('')}</nav>${who?`<div>${of(who).map(p=>`<article class="p-${p.prio}">${plStBtn(p,'data-st')}<p><b>${escHtml(p.title)}</b><small>${escHtml([p.subj,p.type,p.time].filter(Boolean).join(', '))}</small></p><button data-tm="${p.id}">Tomorrow</button></article>`).join('')||'<p>No tasks set today.</p>'}</div>`:''}`;
 tick();
}
$('lxWeek').onclick=e=>{const b=e.target.closest('[data-d]');if(!b)return;sel=b.dataset.d===todayStr()?null:b.dataset.d;draw()};
$('lxNext').onclick=e=>{const t=e.target;if(t.closest('[data-open]'))return showPage('plannerPage','plannerNav');const u=t.closest('[data-u]');if(u){who=who===u.dataset.u?null:u.dataset.u;return draw()}const st=t.closest('[data-st]');if(st){const p=state.planner[who][st.dataset.st],n=plNext(plStOf(p));return doWrite(()=>fbPut(`/planner/${who}/${p.id}`,{...p,st:n,done:n==='done'}))}const tm=t.closest('[data-tm]');if(tm){const p=state.planner[who][tm.dataset.tm],x=new Date(todayStr()+'T12:00');x.setDate(x.getDate()+1);return doWrite(()=>fbPut(`/planner/${who}/${p.id}`,{...p,date:iso(x)}))}};
$('lxGoal').onclick=()=>{const n=parseInt(prompt('Daily question goal for each person',goal()),10);if(n>0){localStorage.setItem('qt_goal',n);draw()}};


const ra=renderAll; renderAll=()=>{ra();draw()};
const ap=applyRemote; applyRemote=r=>{ap(r);draw()};
setInterval(tick,1000);
})();


/* 1.3.1 */
(() => {
const $=id=>document.getElementById(id), light=()=>document.documentElement.dataset.theme==='light';
if(!localStorage.getItem('qttrack_theme'))document.documentElement.dataset.theme='light';
const toAbout=()=>{if(!pathSlug()){routing=true;showPage('aboutPage','aboutNav');routing=false}};
document.addEventListener('DOMContentLoaded',toAbout); addEventListener('popstate',toAbout);
document.querySelector('.logo sub').textContent=$('sidebarVersionTag').textContent='1.3.1';

/* chapter picker */
const ch=Object.values(SYLLABUS_DATA).flatMap(e=>Object.values(e).flatMap(s=>s.chapters.map(c=>[c.name,s.name==='Mathematics'?'Maths':s.name]))).filter((c,i,a)=>a.findIndex(x=>x[0]===c[0])===i);
const inp=$('plTitle'), drop=$('plDrop');
const find=()=>{const q=inp.value.toLowerCase();drop.innerHTML=ch.filter(c=>c[0].toLowerCase().includes(q)).map(c=>`<div data-s="${c[1]}"><span>${escHtml(c[0])}</span><small>${c[1]}</small></div>`).join('');drop.hidden=!drop.innerHTML};
inp.onfocus=inp.oninput=find; inp.onblur=()=>setTimeout(()=>drop.hidden=true,200);
drop.onclick=e=>{const d=e.target.closest('[data-s]');if(d){inp.value=d.firstChild.textContent;$('plSubj').value=d.dataset.s;drop.hidden=true}};

/* zoom popup */
document.body.insertAdjacentHTML('beforeend','<div id="zm" hidden><div id="zmBox"><button id="zmX" aria-label="Close">✕</button><div id="zmBody"></div></div></div>');
let chart=null;
const close=()=>{$('zm').hidden=true;chart&&chart.destroy();chart=null};
$('zm').onclick=e=>{if(e.target.id==='zm'||e.target.id==='zmX')close()}; addEventListener('keydown',e=>e.key==='Escape'&&close());
function open(el,html){$('zmBody').innerHTML=html;$('zm').hidden=false;const r=el.getBoundingClientRect();$('zmBox').animate([{transform:`translate(${r.x+r.width/2-innerWidth/2}px,${r.y+r.height/2-innerHeight/2}px) scale(.4)`,opacity:0},{transform:'none',opacity:1}],{duration:400,easing:'cubic-bezier(.2,.8,.2,1)'})}
const goal=()=>+localStorage.getItem('qt_goal')||50;
const tiles=a=>`<div class="zm-t">${a.map(([v,l])=>`<p><b>${v}</b>${l}</p>`).join('')}</div>`;
function person(el,id){const u=state.users[id], days=Object.keys(state.history).filter(d=>dayTotal(id,d)>0), tot=days.reduce((a,d)=>a+dayTotal(id,d),0), n=days.length||1;
 const sub=state.subjects.map(s=>[s,days.reduce((a,d)=>a+((state.history[d][id]||{})[s.id]||0),0)]);
 open(el,`<h2>${escHtml(u.name)}</h2>${tiles([[tot,'total questions'],[(tot/n).toFixed(1),'average per active day'],[days.length,'active days'],[Math.max(0,...days.map(d=>dayTotal(id,d))),'best day'],[days.filter(d=>dayTotal(id,d)>=goal()).length,'goal days'],[dayTotal(id,todayStr()),'today']])}<h3>By subject</h3>${sub.map(([s,v])=>`<div class="lx-bar"><span>${escHtml(s.name)}</span><b>${v} total, ${(v/n).toFixed(1)} a day</b><i><u style="width:${tot?v/tot*100:0}%"></u></i></div>`).join('')}`)}
function graph(el){const us=visibleUserList(), o=(v,t)=>`<option value="${v}">${escHtml(String(t))}</option>`;
 open(el,`<h2>Question explorer</h2><div class="zm-f"><select id="zu">${o('','Everyone')+us.map(u=>o(u.id,u.name)).join('')}</select><select id="zs">${o('','All subjects')+state.subjects.map(s=>o(s.id,s.name)).join('')}</select><select id="zr">${o(7,'Last 7 days')+o(30,'Last 30 days')+o(90,'Last 90 days')+o(0,'All time')}</select><select id="zo">${o('','By date')+o(1,'Highest first')}</select></div><p id="zsum"></p><div class="zm-c"><canvas id="zc"></canvas></div>`);
 const run=()=>{const who=us.filter(u=>!$('zu').value||u.id===$('zu').value), sb=$('zs').value, r=+$('zr').value;
  let keys=r?[...Array(r)].map((_,i)=>{const x=logicalNow();x.setDate(x.getDate()-r+1+i);return x.getFullYear()+'-'+pad(x.getMonth()+1)+'-'+pad(x.getDate())}):Object.keys(state.history).sort();
  const val=(u,d)=>sb?((state.history[d]||{})[u.id]||{})[sb]||0:dayTotal(u.id,d), sum=d=>who.reduce((a,u)=>a+val(u,d),0);
  if($('zo').value)keys.sort((a,b)=>sum(b)-sum(a));
  const t=keys.reduce((a,d)=>a+sum(d),0);$('zsum').textContent=`${t} questions, ${(t/(keys.length||1)).toFixed(1)} a day on average`;
  chart&&chart.destroy();chart=buildChart('zc',keys.map(d=>d.slice(8)+'/'+d.slice(5,7)),who.map(u=>({label:u.name,data:keys.map(d=>val(u,d)),backgroundColor:userColor(us.indexOf(u))})))};
 $('zmBody').onchange=run;run()}
let cm;
const dl=()=>{if(!state.deadline?.ts)return'';const x=new Date(state.deadline.ts);return x.getFullYear()+'-'+pad(x.getMonth()+1)+'-'+pad(x.getDate())};
function month(pick){const y=cm.getFullYear(),m=cm.getMonth(),us=visibleUserList();
 let h=['Su','Mo','Tu','We','Th','Fr','Sa'].map(d=>`<small>${d}</small>`).join('')+'<i></i>'.repeat(cm.getDay());
 for(let d=1;d<=new Date(y,m+1,0).getDate();d++){const k=y+'-'+pad(m+1)+'-'+pad(d),t=us.reduce((a,u)=>a+dayTotal(u.id,k),0);h+=`<button data-k="${k}" class="${k===dl()?'dl':''}${k===pick?' on':''}">${d}<small>${k===dl()?escHtml(state.deadline.name):t||''}</small>${us.some(u=>dayTotal(u.id,k)>=goal())?'<i class="ok"></i>':''}</button>`}
 $('zmBody').innerHTML=`<div class="zm-f"><button data-m="-1">‹</button><h2>${cm.toLocaleDateString('en-IN',{month:'long',year:'numeric'})}</h2><button data-m="1">›</button></div><div class="zm-cal">${h}</div><h3>${dateLabel(pick)}</h3>${us.map(u=>`<p>${dayTotal(u.id,pick)>=goal()?'<i class="ok"></i>':''}<b>${escHtml(u.name)}</b> ${dayTotal(u.id,pick)} / ${goal()} questions</p>`).join('')}`;
 $('zmBody').onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.m){cm.setMonth(cm.getMonth()+ +b.dataset.m);month(pick)}else month(b.dataset.k)}}
$('homePage').addEventListener('click',e=>{if(e.target.closest('button,input,select,label,a'))return;const c=e.target.closest('.user-card:not(.anon-locked-card)'),g=e.target.closest('.chart-section');if(!c&&!g)return;e.stopPropagation();$('zmBody').onclick=$('zmBody').onchange=null;
 if(c)return person(c,c.dataset.uid);
 if(g.querySelector('#calGrid')){cm=new Date(calYear,calMonth,1);open(g,'');return month(todayStr())}graph(g)},true);
const rc=renderCalendar; renderCalendar=()=>{rc();const k=dl();k&&document.querySelector(`#calGrid [onclick*="${k}"]`)?.classList.add('dl')};

/* About */
const W=t=>t.split(' ').map((w,i)=>`<span class="w" style="--i:${i}">${w}</span>`).join(' ');
const run=a=>`<div class="ab-run"><div>${a.split(' ').map(x=>`<span>${x}</span>`).join('').repeat(6)}</div></div>`;
const bars=a=>a.split(',').map((x,i)=>{const [l,v]=x.split(':');return `<div class="gl" style="--v:${v}%;--i:${i}"><span>${l}</span><i></i><b>${v}%</b></div>`}).join('');
const S=[
['Question Tracker','Every solved question counts.','Log questions subject by subject and watch effort become a visible record. Set a daily goal, keep streaks, open any graph to filter it, and tap your card for a personal report.','Daily goal and streaks|Zoomable graphs and calendar|Personal insight card','Physics:72,Chemistry:56,Maths:84'],
['Planner','Know your next move.','Pick a chapter, choose everything you will do with it, such as theory and PYQs, set a priority and go. Unfinished work follows you, so nothing quietly disappears.','Several task types in one entry|High priority shown first|Carried-over tasks','Theory done:100,PYQs done:60,Mock review:20'],
['Syllabus Tracker','See real readiness.','Chapters are weighted by how much they matter. Finishing an important chapter moves your score more than ticking several small ones, and backlog stays in sight.','JEE, NEET or custom|Weighted progress|Backlog and practice counts','Physics:64,Chemistry:48,Maths:39'],
['Revision Planner','Revise in rounds.','Three revision ticks, PYQ and weak marks for every JEE topic. Sort by yield and effort to spend your last weeks where they pay the most.','Frequently asked topics marked|Sort by yield and effort|Weak topic flags','Revision 1:90,Revision 2:55,Revision 3:20'],
['Exam Analytics','Marks become insight.','Save every mock in one place. Follow scores, percentile and subject strength over time, so you can see whether your work is turning into marks.','Trends and comparisons|Percentile estimates|Password lock for casual privacy','Mock 1:48,Mock 2:61,Mock 3:74'],
['Paper Breakdown','Find the lost marks.','Upload a pdf2cbt result to see accuracy, time and negative marking by chapter. Stop guessing why a score dropped and fix that exact gap.','Chapter and topic analysis|Time and negative marks|JEE Main PYQ percentiles','Concept gaps:35,Rushed:25,Time sinks:40'],
['Study together','One board for friends.','Share a Session ID and your boards stay in sync. A leaderboard adds friendly competition, and anonymous mode hides your numbers when you want.','Live sync across devices|Leaderboard, global only if you opt in|Anyone with your ID can view and edit','You:70,Friend:62,Study group:81']];
$('aboutPage').insertAdjacentHTML('beforeend',`<div class="lx lx-about"><section class="ab-hero"><div class="ab-logo">Q<em>T</em>rack</div><h1>${W('Study with proof, not guesswork.')}</h1><p>QTrack is a study companion for JEE and NEET aspirants. It keeps your daily questions, plans, syllabus, revision and mock results together, then shows what they say about your preparation.</p><div class="ab-free"><b>100% free</b><b>0 ads</b><b>No login</b></div><button data-go>Start tracking</button></section>${run('Log Plan Revise Test Analyse Improve')}<section class="ab-pain"><h2>${W('Sound familiar?')}</h2>${[['Mock scores scattered everywhere?','Exam Analytics keeps each test and draws the trend.'],['Unable to plan your day?','The Planner turns chapters into ranked tasks.'],['Studying hard but unsure it works?','Daily counts, goals and weighted progress show it.']].map(([a,b],i)=>`<article style="--i:${i}"><h3>${a}</h3><p>${b}</p></article>`).join('')}</section>${run('Solve Track Reflect Repeat')}<div class="ab-scroll" style="height:${S.length*80+40}vh"><div class="ab-stage"><div id="abSlide"></div><div id="abDots">${'<i></i>'.repeat(S.length)}</div></div></div><section class="ab-hero"><h1>${W('Your next question starts here.')}</h1><button data-go>Open the tracker</button></section></div>`);
document.querySelector('.lx-about').onclick=e=>e.target.closest('[data-go]')&&showPage('homePage','homeNav');
let cur=-1;
function scroll(){const el=document.querySelector('.ab-scroll'), r=el.getBoundingClientRect(); if(!r.height)return;
 const i=Math.floor(Math.min(.999,Math.max(0,(80-r.top)/(r.height-innerHeight)))*S.length); if(i===cur)return; cur=i;
 const [name,head,text,pts,g]=S[i];
 $('abSlide').innerHTML=`<div><small>${name}</small><h3>${W(head)}</h3><p>${text}</p><ul>${pts.split('|').map(x=>`<li>${x}</li>`).join('')}</ul></div><figure>${bars(g)}<figcaption>Sample preview</figcaption></figure>`;
 [...$('abDots').children].forEach((d,j)=>d.classList.toggle('on',i===j))}
addEventListener('scroll',scroll,{passive:true});scroll();
})();

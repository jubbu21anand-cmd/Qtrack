/* QTrack 1.3.0: Planner + top menu */
(() => {
const $=id=>document.getElementById(id), add=(d,n)=>{const x=new Date(d+'T12:00');x.setDate(x.getDate()+n);return x.getFullYear()+'-'+pad(x.getMonth()+1)+'-'+pad(x.getDate())};
const fmt=(d,o)=>new Date(d+'T12:00').toLocaleDateString('en-IN',o);
let uid=null, day=todayStr(), week=false, prio='Medium';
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
<input id="plTitle" list="plCh" placeholder="Chapter or task"><datalist id="plCh">${chapters.map(c=>`<option value="${escHtml(c)}">`).join('')}</datalist>
<div class="pl-row"><select id="plSubj">${opt(['Physics','Chemistry','Maths','Biology','Other'])}</select><select id="plType">${opt(['Theory','PYQs','Practice','Revision','Mock test','Backlog'])}</select><input type="time" id="plTime" aria-label="Time"><input type="number" id="plQs" min="0" placeholder="Questions"></div>
<div class="pl-row" id="plPrio"></div>
<label class="pl-chk"><input type="checkbox" id="plSpaced"> Also revise after 1, 7 and 30 days</label>
<button class="pl-add" data-a="add">Add plan</button><div id="plList"></div></section>
<aside><section class="pl-card"><h2>Carried over</h2><div id="plOld"></div></section><section class="pl-card"><h2>Next 7 days</h2><div id="plNext"></div></section></aside></div></div></div>`);

const mine=()=>Object.values((state.planner||{})[uid]||{}).sort((a,b)=>(a.date+(a.time||'99')).localeCompare(b.date+(b.time||'99')));
const item=(p,old)=>`<div class="pl-item ${p.done?'done':''} p-${p.prio}"><input type="checkbox" data-a="done" data-id="${p.id}" ${p.done?'checked':''} aria-label="Done"><div><b>${escHtml(p.title)}</b><small>${[p.subj,p.type,p.time,p.qs?p.qs+' Qs':'',p.date!==day?fmt(p.date,{day:'numeric',month:'short'}):''].filter(Boolean).join(', ')}</small></div>${old?`<button data-a="move" data-id="${p.id}">Move to today</button>`:''}<button data-a="del" data-id="${p.id}" aria-label="Delete">✕</button></div>`;
const list=(a,empty,old)=>a.map(p=>item(p,old)).join('')||`<p class="pl-empty">${empty}</p>`;

function render(){
 const us=userList(); if(!us.some(u=>u.id===uid)) uid=us[0]?.id||null;
 const all=mine(), mon=add(day,-((new Date(day+'T12:00').getDay()+6)%7)), days=[...Array(7)].map((_,i)=>add(mon,i));
 const shown=all.filter(p=>week?days.includes(p.date):p.date===day), done=shown.filter(p=>p.done).length, d=state.deadline;
 $('plDay').textContent=week?'This week':fmt(day,{weekday:'long'});
 $('plSub').textContent=fmt(day,{day:'numeric',month:'long',year:'numeric'})+(d?.ts>Date.now()?`. ${Math.ceil((d.ts-Date.now())/864e5)} days to ${d.name}.`:'');
 $('plPct').innerHTML=`${shown.length?Math.round(done/shown.length*100):0}%<small>${done} of ${shown.length} done, ${shown.reduce((s,p)=>s+(p.qs||0),0)} Qs planned</small>`;
 $('plPeople').innerHTML=us.map(u=>`<button data-a="user" data-id="${u.id}" class="${u.id===uid?'on':''}">${escHtml(u.name)}</button>`).join('')||'<p class="pl-empty">Add a person on the Tracker page first.</p>';
 $('plDate').value=day; $('plView').textContent=week?'Show day':'Show week';
 $('plStrip').innerHTML=days.map(x=>`<button data-a="pick" data-id="${x}" class="${x===day?'on':''}">${fmt(x,{weekday:'short'})}<b>${+x.slice(8)}</b></button>`).join('');
 $('plPrio').innerHTML=['High','Medium','Low','None'].map(v=>`<button data-a="prio" data-id="${v}" class="${v===prio?'on':''}">${v}</button>`).join('');
 $('plList').innerHTML=list(shown,'Nothing planned. Add your first plan above.');
 $('plOld').innerHTML=list(all.filter(p=>!p.done&&p.date<todayStr()),'Nothing left behind.',true);
 $('plNext').innerHTML=list(all.filter(p=>p.date>todayStr()&&p.date<=add(todayStr(),7)),'Nothing planned yet.');
}
const put=p=>fbPut(`/planner/${uid}/${p.id}`,p);
async function addPlan(){
 const title=$('plTitle').value.trim(); if(!uid) return showToast('Add a person first'); if(!title) return showToast('Type a task first');
 const base={title,subj:$('plSubj').value,type:$('plType').value,time:$('plTime').value,qs:Math.max(0,+$('plQs').value||0),prio,done:false}, id='p'+Date.now();
 const gaps=$('plSpaced').checked?[0,1,7,30]:[0];
 if(await doWrite(async()=>{for(const g of gaps) await put({...base,id:id+'_'+g,date:add(day,g),type:g?'Revision':base.type})})){$('plTitle').value='';$('plQs').value=''}
}
$('plannerPage').addEventListener('click',e=>{
 const b=e.target.closest('[data-a]'); if(!b) return; const {a,id}=b.dataset, p=((state.planner||{})[uid]||{})[id];
 if(a==='add') return addPlan();
 if(a==='done') return doWrite(()=>put({...p,done:!p.done})).then(render);
 if(a==='move') return doWrite(()=>put({...p,date:todayStr()}));
 if(a==='del') return confirm('Delete this plan?')&&doWrite(()=>fbDelete(`/planner/${uid}/${id}`));
 if(a==='user') uid=id; if(a==='pick') day=id; if(a==='prio') prio=id; if(a==='view') week=!week; if(a==='today') day=todayStr();
 if(a==='prev') day=add(day,week?-7:-1); if(a==='next') day=add(day,week?7:1);
 render();
});
$('plDate').onchange=e=>{day=e.target.value||todayStr();render()};

/* hook into the existing app */
ROUTES.plannerPage=['planner','plannerNav','Planner']; SLUG2PAGE.planner='plannerPage';
const mark=id=>document.querySelectorAll('#topNav [data-p]').forEach(b=>b.classList.toggle('on',b.dataset.p===id));
const show=showPage; showPage=(p,n)=>{show(p,n);mark(p);if(p==='plannerPage')render()}; mark('homePage');
const apply=applyRemote; applyRemote=r=>{if(!r){state.planner={};return}apply(r);state.planner=r.planner||{};saveLocal();render()};
})();

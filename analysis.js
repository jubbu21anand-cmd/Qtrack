/* Exponentra 1.4.1: one AI prompt for answer key, tags, difficulty and Ideal Timeframe */
(() => {
const $=id=>document.getElementById(id), E=s=>escHtml(String(s??'')), S=()=>__bd.S(), SUB=['Physics','Chemistry','Mathematics'];
let msg='', chart=null, sub='';
const ranges=st=>{const o=[];st.qs.forEach((q,i)=>{const l=o[o.length-1];l&&l.s===q.sub?l.b=i+1:o.push({s:q.sub,a:i+1,b:i+1})});return o.map(r=>`Q${r.a}-Q${r.b} ${r.s}`).join(', ')};
const rules=()=>`Line format, one line per question, nothing else (no headings, no table, no code block):
Q<number> | Subject | Chapter | Topic (2-4 words) | Answer | sure, unsure or unclear | easy, moderate or tough | min-max
Examples:
Q1 | Physics | Kinematics | Projectile range | B | sure | easy | 0.5-1
Q30 | Chemistry | Chemical Bonding | Bond order | C | sure | easy | 0.3-0.7
Q60 | Mathematics | 3D Geometry | Shortest distance | 17 | sure | moderate | 4-6

Answer: A, B, C or D (several as AC) or the number. Solve it before writing "sure". If the question is unreadable write - and unclear.

Time is in minutes: reading plus solving by the quickest sound exam method. Judge each question by the work it really needs:
- Direct fact or statement (most inorganic, NCERT recall, theory physics): 0.3-1
- One formula with light arithmetic: 1-2
- Physical chemistry numerical or organic mechanism: 1-3
- Physics multi-step problem: 2-4, hard ones 4-6
- Mathematics: usually 4-6; only a plain formula question is 2-3; heavy casework, calculus, 3D or counting 5-9
- Exceptionally long: 10-14, at most 3 in a paper, usually none
Most Chemistry questions take under 1 minute. Most Mathematics questions take over 4 minutes. Ranges must differ between questions. Do not force the total to 180.

Subject is Physics, Chemistry or Mathematics. Copy Chapter exactly from:
${SUB.map(s=>s+': '+Object.keys(BD_DB[s]).join(' ; ')).join('\n')}`;
const prompt=st=>`You are a JEE Main expert. I have attached a question paper with ${st.qs.length} questions in this order: ${ranges(st)}. Analyse EVERY question. Q<number> is the position in the paper, continuing across sections. If your reply is cut off, continue from the next number when I ask.

${rules()}`;
const same=st=>{const v=Object.values(st.ideal||{}),c={};v.forEach(x=>{const k=x.lo+'-'+x.hi;c[k]=(c[k]||0)+1});return v.length>9&&Math.max(...Object.values(c))>v.length*.45};
const missing=st=>st.qs.map((q,i)=>st.ideal?.[q.id]?0:i+1).filter(Boolean);
const fixPrompt=st=>{const m=missing(st);return `Your analysis of my paper needs correcting.${m.length?` These questions were missing or invalid: ${m.map(n=>'Q'+n+' ('+st.qs[n-1].sub+')').join(', ')}.`:''}${same(st)?` You gave the same time to too many questions. Judge every question again separately and resend ALL ${st.qs.length} lines.`:' Send only those lines.'}

${rules()}`};
const copy=t=>{const old=()=>{const a=document.createElement('textarea');a.value=t;document.body.append(a);a.select();const ok=document.execCommand('copy');a.remove();showToast(ok?'Prompt copied':'Open "See the prompt" and copy it by hand')};
 navigator.clipboard?navigator.clipboard.writeText(t).then(()=>showToast('Prompt copied'),old):old()};

function run(text){
 const st=S(),useTags=$('exTags').checked,ownKey=!st.aiKey&&st.qs.some(q=>q.ca!=null),pos={},keys=[],P=st.qs.map(q=>pos[q.sub]=(pos[q.sub]||0)+1);
 let n=0;const bad=[];st.ideal??={};
 for(const line of text.split('\n')){
  const c=line.replace(/[*`]/g,'').trim().replace(/^\||\|$/g,'').split('|').map(x=>x.trim()),m=c[0].match(/^(?:Q\.?\s*)?(\d+)/i);
  if(!m||c.length<8)continue;
  const i=m[1]-1,q=st.qs[i],t=c[7].match(/(\d*\.?\d+)\s*(?:-|–|—|to)\s*(\d*\.?\d+)/);
  if(!q||(q.sub!=='Other'&&!c[1].toLowerCase().startsWith(q.sub.slice(0,4).toLowerCase()))||!t||!(+t[2]>+t[1])||+t[2]>20){bad.push('Q'+m[1]);continue}
  n++;const conf=c[5].toLowerCase(),ans=c[4]==='-'?'':c[4].toUpperCase();
  st.ideal[q.id]={lo:+t[1],hi:+t[2],d:c[6],c:conf,a:ans};
  if(useTags&&q.sub!=='Other'){const g=__bd.matchCh(q.sub,c[2]);if(g){st.tags[q.id]=g;st.topics[q.id]=tcResolve(q.sub,g.split('|')[1],c[3]).name}}
  if(!ownKey&&conf==='sure'&&ans&&q.ya!=null&&q.sub!=='Other'){keys.push(`${q.sub} | Q${P[i]} | ${ans}`);q.ca=ans}
 }
 msg=n?`Imported ${n} questions.${bad.length?' Rejected: '+bad.join(', ')+'.':''}${ownKey?' Your own answer key was kept.':''} See each one in Question view, and the graph under Time analysis.`:'No valid lines found. Each line needs 8 parts separated by |.';
 if(keys.length){st.aiKey=true;__bd.applyKey(keys.join('\n'))}
 if(!st.sample)try{localStorage.setItem('qt_bd_v1',JSON.stringify(st))}catch(e){}
 bdRender();
}
function draw(){
 const pr=$('bdPrompt'),st=S();if(!pr||!st.qs.length)return;
 $('exAI')?.remove();
 const fix=st.ideal&&Object.keys(st.ideal).length&&(missing(st).length||same(st));
 pr.closest('.bd-card').insertAdjacentHTML('beforebegin',`<div class="bd-card" id="exAI"><div class="bd-h">AI paper analysis</div>
 <div class="bd-step"><b>1.</b> <button class="bd-btn bd-primary" id="exCopy">Copy prompt</button><span class="bd-sm">give it to ChatGPT or Claude with your question paper</span></div>
 <details class="bd-fix"><summary>See the prompt</summary><textarea class="bd-ta" readonly rows="8">${E(prompt(st))}</textarea></details>
 <div class="bd-step"><b>2.</b> Paste the reply</div><textarea class="bd-ta" id="exPaste" placeholder="Q1 | Physics | Kinematics | …"></textarea>
 <div class="bd-row"><button class="bd-btn" id="exGo">Import</button><label class="bd-note"><input type="checkbox" id="exTags" checked> Use AI chapter tags</label></div>
 <div class="bd-note" role="status">${E(msg)}</div>
 ${fix?`<div class="bd-msg"><b>Needs fixing:</b> ${missing(st).length} questions missing${same(st)?', and most times are identical':''}.<div class="bd-step"><b>A.</b> <button class="bd-btn bd-primary" id="exFixCopy">Copy fix prompt</button><span class="bd-sm">send it in the same AI chat</span></div><div class="bd-step"><b>B.</b> Paste the corrected lines here</div><textarea class="bd-ta" id="exFix"></textarea><div class="bd-row"><button class="bd-btn" id="exFixGo">Apply fix</button></div></div>`:''}
 <div class="bd-note">AI answers and times are estimates and can be wrong.</div></div>`);
 $('exCopy').onclick=()=>copy(prompt(S()));
 $('exGo').onclick=()=>run($('exPaste').value);
 if(fix){$('exFixCopy').onclick=()=>copy(fixPrompt(S()));$('exFixGo').onclick=()=>run($('exFix').value)}
}
/* one-click load of results made in the Exam Portal */
const results=()=>new Promise(ok=>{const r=indexedDB.open('CBT-Interface');r.onupgradeneeded=()=>r.transaction.abort();r.onerror=()=>ok([]);
 r.onsuccess=()=>{const d=r.result,done=v=>{d.close();ok(v)};if(!d.objectStoreNames.contains('testOutputDatas'))return done([]);const g=d.transaction('testOutputDatas').objectStore('testOutputDatas').getAll();g.onsuccess=()=>done(g.result.map(x=>x.testOutputData).filter(x=>x?.testResultData).slice(-6).reverse());g.onerror=()=>done([])}});
function recent(){
 const body=$('bdBody');if($('exRecent')||!body.firstChild)return;
 body.insertAdjacentHTML('afterbegin','<div class="bd-card" id="exRecent"><div class="bd-h">Analyse a test from the Exam Portal</div></div>');
 const card=$('exRecent');
 results().then(list=>{
  card.insertAdjacentHTML('beforeend',list.length?`<div class="bd-row">${list.map((t,i)=>`<button class="bd-btn" data-r="${i}">${E(t.testConfig?.testName||'Test '+(i+1))}</button>`).join('')}</div>`:'<div class="bd-note">Finish a test and open its result once. It will appear here.</div>');
  card.onclick=e=>{const b=e.target.closest('[data-r]');if(!b)return;if((Object.keys(S().tags||{}).length||S().ideal)&&!confirm('Replace the paper now open? Unsaved tags and times will be cleared.'))return;__bd.ingest(JSON.stringify({testOutputDatas:[list[b.dataset.r]]}))}});
}
function summary(st){
 const pos={},L=st.qs.map(q=>({q,id:`${q.sub} Q${pos[q.sub]=(pos[q.sub]||0)+1}`,v:st.ideal[q.id]})).filter(x=>x.v);
 const n=f=>L.filter(f).length,skip=L.filter(x=>x.v.hi>=10),over=L.filter(x=>x.q.t/60>x.v.hi).sort((a,b)=>(b.q.t/60-b.v.hi)-(a.q.t/60-a.v.hi)).slice(0,5);
 const ideal=Math.round(L.reduce((a,x)=>a+(x.v.lo+x.v.hi)/2,0)),you=Math.round(L.reduce((a,x)=>a+(x.q.t||0),0)/60);
 return `<div class="bd-msg">Quick (up to 3 min): <b>${n(x=>x.v.hi<=3)}</b> · Moderate (up to 6): <b>${n(x=>x.v.hi>3&&x.v.hi<=6)}</b> · Lengthy: <b>${n(x=>x.v.hi>6)}</b><br>Ideal time for these ${L.length} questions: about <b>${ideal} min</b> of 180. You used <b>${you} min</b>.${skip.length?`<br>Consider skipping or leaving till last: ${skip.map(x=>E(x.id)).join(', ')}.`:''}${over.length?`<br>Most over time: ${over.map(x=>`${E(x.id)} (+${(x.q.t/60-x.v.hi).toFixed(1)} min)`).join(', ')}.`:''}</div>`;
}
function graph(){
 const at=$('bdTimeLine')?.closest('.bd-chart'),st=S();if(!at||$('exTime')||!st.ideal||!Object.keys(st.ideal).length)return;
 const list=[...new Set(st.qs.map(q=>q.sub))];if(!list.includes(sub))sub=list[0];
 const Q=st.qs.filter(q=>q.sub===sub),mine=q=>Number.isFinite(q.t)?+(q.t/60).toFixed(2):null;
 at.insertAdjacentHTML('beforebegin',`<div id="exTime"><div class="bd-sh">Ideal window vs your time</div>${summary(st)}<div class="bd-row">${list.map(s=>`<button class="bd-chipb ${s===sub?'active':''}" data-s="${s}">${s}</button>`).join('')}</div><div style="overflow-x:auto"><div style="position:relative;height:280px;min-width:${Q.length*30}px"><canvas id="exChart"></canvas></div></div><div class="bd-note">Tall candle: ideal window. Thin bar: your time (red over, green within, blue faster). Scroll sideways for more.</div></div>`);
 $('exTime').onclick=e=>{const s=e.target.dataset.s;if(s){sub=s;$('exTime').remove();graph()}};
 chart?.destroy();
 chart=new Chart($('exChart'),{type:'bar',data:{labels:Q.map((q,i)=>'Q'+(i+1)),datasets:[
  {label:'Your time (min)',data:Q.map(mine),backgroundColor:Q.map(q=>{const v=st.ideal[q.id],m=mine(q);return !v?'#888':m>v.hi?'#c0705f':m<v.lo?'#7f97c4':'#6f9e82'}),grouped:false,barPercentage:.3,order:0},
  {label:'Ideal window (min)',data:Q.map(q=>{const v=st.ideal[q.id];return v?[v.lo,v.hi]:null}),backgroundColor:'rgba(201,164,95,.35)',borderColor:'#c9a45f',borderWidth:1,borderSkipped:false,grouped:false,barPercentage:.85,order:1}]},
  options:{responsive:true,maintainAspectRatio:false,plugins:{legend:{display:false}},scales:{y:{beginAtZero:true,title:{display:true,text:'Minutes'}},x:{grid:{display:false}}}}});
}
const tidy=()=>{const pr=$('bdPrompt');if(pr){const card=pr.closest('.bd-card');
  if(!card.dataset.ex){card.dataset.ex=1;[...card.children].forEach(c=>{if(!c.matches('details'))c.style.display='none'});card.insertAdjacentHTML('afterbegin','<div class="bd-h">Manual tagging</div>')}
  const k=$('bdKeyPrompt')?.closest('details');if(k)k.style.display='none';if(!$('exAI'))draw()}
 recent();graph()};
new MutationObserver(tidy).observe($('bdBody'),{childList:true,subtree:true});tidy();
})();

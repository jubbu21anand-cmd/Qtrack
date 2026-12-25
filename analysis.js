/* Exponentra 1.4.1: one AI prompt for answer key, tags, difficulty and Ideal Timeframe */
(() => {
const $=id=>document.getElementById(id), E=s=>escHtml(String(s??'')), S=()=>__bd.S(), SUB=['Physics','Chemistry','Mathematics'];
const sig=st=>st.qs.map(q=>q.id+':'+q.t).join();
let msg='', confirmed='';
const prompt=st=>`You are an expert JEE teacher. I am attaching a question paper. It has ${st.qs.length} questions (${SUB.map(s=>`${s} ${st.qs.filter(q=>q.sub===s).length}`).join(', ')}).
Analyse every question independently and reply with ONLY valid JSON, no markdown:
{"questions":[{"q":1,"subject":"Physics","chapter":"","topic":"","answer":"B","confidence":"sure","difficulty":"easy","min":1,"max":3,"exceptional":false}],"strategy":""}

Rules:
- q is the position in the paper, 1 to ${st.qs.length}, in the original order. If numbering restarts in a section, keep counting. Never invent a question or skip a number you can read.
- answer: A, B, C or D (several as "AC"), or the number. confidence: "sure" only if verified by solving; "unsure" if doubtful; "unclear" if the question is ambiguous, incomplete or unreadable (answer "").
- difficulty: easy, moderate or tough.
- min and max: minutes a reasonably prepared JEE aspirant needs using the most efficient reasonable method, not a textbook derivation. Weigh concepts, number of steps, calculation length, intermediate results and shortcuts. Ranges are usually 2 to 4 minutes wide, such as 1-3, 3-6 or 5-8. Do not inflate hard questions.
- JEE Main gives 180 minutes for the whole paper, including reading, choosing and review. Keep estimates realistic with that in mind, but do not force them to add up to 180.
- exceptional: true only for a genuinely very long question (about 10-14 minutes). Usually none in a paper, at most 3.
- strategy: under 80 words on time distribution, what to attempt first and what to leave.
- subject must be Physics, Chemistry or Mathematics. Copy chapter and topic exactly from these lists:
${SUB.map(s=>s+'\n'+tcPromptList(s)).join('\n')}`;

function read(text,st){
 let d;try{d=JSON.parse(text.slice(text.indexOf('{'),text.lastIndexOf('}')+1).replace(/,\s*([}\]])/g,'$1'))}catch(e){return{fatal:'This is not complete JSON. Ask the AI to send the whole reply again as JSON only.'}}
 if(!Array.isArray(d.questions))return{fatal:'The reply has no "questions" list.'};
 const rows=new Map(),bad=[];
 for(const r of d.questions){const n=+r?.q,q=st.qs[n-1],lo=+r?.min,hi=+r?.max;
  const why=!Number.isInteger(n)||!q?'no such question':rows.has(n)?'listed twice':q.sub!=='Other'&&r.subject!==q.sub?`subject should be ${q.sub}`:!(lo>=0&&hi>lo&&hi<=30)?'time range is wrong':'';
  why?bad.push(`Question ${r?.q}: ${why}`):rows.set(n,r)}
 st.qs.forEach((q,i)=>!rows.has(i+1)&&bad.push(`Question ${i+1}: missing`));
 return{rows,bad,strategy:String(d.strategy??'')};
}
function run(){
 const st=S(),text=$('exPaste').value,r=read(text,st);
 if(r.fatal||!r.rows.size){msg=r.fatal||'No usable rows. '+r.bad.slice(0,5).join('; ');return draw(text)}
 if(r.bad.length&&confirmed!==text){confirmed=text;msg=`${r.rows.size} rows are fine. Problems: ${r.bad.slice(0,8).join('; ')}. Tap Import again to use only the good rows.`;return draw(text)}
 const useTags=$('exTags').checked,ownKey=st.qs.some(q=>q.ca!=null),pos={},tags=[],keys=[];
 st.ideal={};st.idealFor=sig(st);st.strategy=r.strategy;
 st.qs.forEach((q,i)=>{const p=pos[q.sub]=(pos[q.sub]||0)+1,a=r.rows.get(i+1);if(!a)return;
  const ans=String(a.answer??'').trim();
  st.ideal[q.id]={lo:+a.min,hi:+a.max,d:String(a.difficulty??''),x:a.exceptional===true,c:a.confidence,a:ans};
  if(q.sub==='Other')return;
  if(a.chapter)tags.push(`${q.sub} | Q${p} | ${a.chapter} | ${a.topic??''}`);
  if(!ownKey&&a.confidence==='sure'&&ans&&q.ya!=null){keys.push(`${q.sub} | Q${p} | ${ans}`);q.ca=ans}});
 msg=`Imported ${r.rows.size} questions.`+(ownKey?' Your paper’s own answer key was kept.':keys.length?` ${keys.length} confident answers were marked.`:'');
 confirmed='';
 if(keys.length)__bd.applyKey(keys.join('\n'));
 if(useTags&&tags.length)__bd.applyTags(tags.join('\n'));
 if(!st.sample)try{localStorage.setItem('qt_bd_v1',JSON.stringify(st))}catch(e){}
 bdRender();
}
function times(st){
 if(!st.ideal||st.idealFor!==sig(st))return'';
 const L=st.qs.map((q,i)=>({q,n:i+1,v:st.ideal[q.id]})).filter(x=>x.v);
 const kind=v=>v.x||v.hi>=10?'Consider skipping':v.hi<=3?'Quick':v.hi<=6?'Moderate':'Lengthy';
 const total=Math.round(L.reduce((a,x)=>a+(x.v.lo+x.v.hi)/2,0));
 return `<div class="bd-h" style="margin-top:14px">Ideal Timeframe</div><div class="bd-note">${['Quick','Moderate','Lengthy','Consider skipping'].map(k=>`${k}: ${L.filter(x=>kind(x.v)===k).length}`).join(' · ')}<br>Solving all of these would take about ${total} of 180 minutes.<br>${E(st.strategy)}</div>
 <details class="bd-fix"><summary>Question by question</summary><div class="bd-tw"><table class="bd-t"><tr><th>Q</th><th>Ideal</th><th>Type</th><th>You</th><th>Level</th><th>Answer</th></tr>${L.map(({q,n,v})=>`<tr><td>${n}</td><td>${v.lo}–${v.hi} min</td><td>${kind(v)}</td><td>${isNaN(q.t)||q.t==null?'–':(q.t/60).toFixed(1)+' min'+(q.t/60>v.hi?' (over)':'')}</td><td>${E(v.d)}</td><td>${E(v.a)||'–'}${v.c==='sure'?'':' (not verified)'}</td></tr>`).join('')}</table></div></details>`;
}
function draw(keep=''){
 const old=$('exAI'),pr=$('bdPrompt');if(!pr||!S().qs.length)return;
 const card=pr.closest('.bd-card');old?.remove();
 card.insertAdjacentHTML('beforebegin',`<div class="bd-card" id="exAI"><div class="bd-h">AI paper analysis</div><div class="bd-note">Copy the prompt, give it to ChatGPT or Claude with your question paper, then paste the reply here. AI answers and times can be wrong.</div><div class="bd-row"><button class="bd-btn bd-primary" id="exCopy">Copy prompt</button><label class="bd-note"><input type="checkbox" id="exTags" checked> Use AI chapter tags</label></div><textarea class="bd-ta" id="exPaste" placeholder="Paste the AI’s JSON reply">${E(keep)}</textarea><div class="bd-row"><button class="bd-btn" id="exGo">Import</button></div><div class="bd-note" role="status">${E(msg)}</div>${times(S())}</div>`);
 $('exCopy').onclick=()=>navigator.clipboard.writeText(prompt(S())).then(()=>showToast('Prompt copied'),()=>showToast('Could not copy'));
 $('exGo').onclick=run;
}
const tidy=()=>{const pr=$('bdPrompt');if(!pr)return;const card=pr.closest('.bd-card');
 if(!card.dataset.ex){card.dataset.ex=1;[...card.children].forEach(c=>{if(!c.matches('details'))c.style.display='none'});card.insertAdjacentHTML('afterbegin','<div class="bd-h">Manual tagging</div>')}
 const k=$('bdKeyPrompt')?.closest('details');if(k)k.style.display='none';
 if(!$('exAI'))draw()};
new MutationObserver(tidy).observe($('bdBody'),{childList:true,subtree:true});tidy();
})();

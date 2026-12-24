/* Exponentra 1.3.1 — dark mode About page (one scrolling story) */
(() => {
const $ = id => document.getElementById(id), dark = () => document.documentElement.dataset.theme === 'dark';
const W = t => t.split(' ').map((w, i) => `<span class="w" style="--i:${i}">${w}</span>`).join(' ');

const steps = [
 ['Add people', 'Tap <b>+ Person</b> in the header. Everyone gets their own card, their own bar on the charts, and their own plans.'],
 ['Add subjects', 'On any card, tap <b>Subjects</b>, add what you study, pick a colour and save. Subjects are shared by everyone in your session.'],
 ['Log your questions', 'Type how many you solved per subject and tap <b>Add</b>. Forgot a day? Use <b>Log for</b> to pick it. When you are done, tap <b>✓ Log done</b> to lock the day.'],
 ['Set a goal and a deadline', 'Under <b>Solved today</b>, tap <b>Change daily goal</b>. Hit it on consecutive days to build a streak. Tap <b>Set deadline</b> to name your exam: the square card shows time left and how much of the journey is complete, and the calendar marks the day.'],
 ['Plan your day', 'In <b>Planner</b>, pick a chapter, choose what to do (theory, PYQs, practice, revision, mock test, backlog), set a priority and add it. Unfinished tasks are carried over, and <b>Today\'s plan</b> on the Tracker shows a quick preview.'],
 ['Track your syllabus', 'In <b>Syllabus Tracker</b>, choose JEE, NEET or your own list. Mark each chapter Pending, Theory, +PYQs or Mastered. <b>Backlog</b> flags a chapter in red, and <b>Practice</b> keeps a running total of questions that can only go up.'],
 ['Revise in rounds', '<b>Revision Planner</b> lists every JEE chapter and topic with ticks for Revision 1, 2, 3, PYQ and Weak. Sort by yield and effort to spend your last weeks where they pay most.'],
 ['Test and analyse', 'Save every mock in <b>Exam Analytics</b> to follow marks, percentile and subject strength. Upload a pdf2cbt result to <b>Paper In-Depth Breakdown</b> to see exactly where marks were lost.'],
 ['Focus time', '<b>Study Tracker</b> offers a stopwatch, a timer and Pomodoro. It is paused for now while its bugs are fixed.'],
 ['Study together', 'Tap <b>⚡</b>, copy your Session ID and send it. A friend pastes it under Join and both boards sync live. The <b>Leaderboard</b> ranks everyone, and the 🕶 button hides your numbers from other devices.'],
 ['Tap to zoom', 'Tap a person\'s card for a personal report, any graph for a filterable question explorer, or the calendar to open a full month. Tap outside the pop-up or press Esc to close.']
];
const faq = [
 ['What is a Session ID?', 'A code that links devices to one shared board. Tap ⚡, copy your ID and send it. Your friend pastes it under Join. Your session is remembered next time.'],
 ['Does Exponentra count questions automatically?', 'No. You enter your numbers yourself. That keeps it fast, private, and independent of whichever book or app you use.'],
 ['What does Anonymous mode hide?', 'Your counts, subject split and chart numbers disappear from every other device in the session. Only the device that switched it on can switch it off.'],
 ['Is the Exam Analytics lock real security?', 'It is a casual lock between friends, not bank-grade security. Do not store anything there that would harm you if seen.'],
 ['Who can see me on the Global Leaderboard?', 'Nobody, until you open Leaderboard, choose Global and turn sharing on. You can turn it off any time and your entries are removed.'],
 ['Is AI coming to Exponentra?', 'It is on the roadmap as an opt-in layer that connects your questions, syllabus and exam results. Nothing is live yet and no data is sent anywhere for it.']
];
const wts = [['A', '3.0×'], ['Adv', '2.5×'], ['B', '2.0×'], ['C', '1.5×'], ['D', '1.0×']];

$('aboutPage').insertAdjacentHTML('beforeend', `<div class="dk-about">
<section class="dk-hero dk-r"><div class="dk-kick">Study companion for JEE and NEET</div><div class="dk-logo"><em>Σ</em>xponentra</div><h1>${W('Your mantra to success!')}</h1><p class="dk-sub2">Study with proof, not guesswork.</p>
<div class="dk-chips"><b>100% free</b><b>0 ads</b><b>No login</b><b>Works on any device</b></div><div class="dk-ver">Version 1.3.2 · Beta</div><div class="dk-cue">Scroll</div></section>

<section class="dk-sec dk-r"><div class="dk-kick">What it is</div><h2>One calm place for your preparation.</h2>
<p><b>Exponentra</b> is a study tracking platform that helps you organise your work, monitor progress and keep everything in one place. It covers every subject and keeps your data connected across devices.</p>
<p>Log daily questions, plan your day, follow your syllabus, revise in rounds, and study together with friends. Save your mock tests and let the analytics show whether your work is turning into marks, without scattered notes or apps that mainly increase screen time.</p>
<p>Exponentra is independently built with the help of modern AI tools. It is still in beta and will leave beta at version 1.5.0, so expect frequent updates and the odd rough edge. Please report anything odd with the Report Bug button at the bottom of the page.</p></section>

<section class="dk-sec"><div class="dk-r"><div class="dk-kick">How to use</div><h2>Eleven steps, in the order that makes sense.</h2></div>
<div class="dk-tl" id="dkTl">${steps.map((s, i) => `<article class="dk-step dk-r"><i>${i + 1}</i><h3>${s[0]}</h3><p>${s[1]}</p></article>`).join('')}</div></section>

<section class="dk-sec"><div class="dk-r"><div class="dk-kick">How progress is counted</div><h2>Important chapters count for more.</h2>
<p>Every chapter has a priority based on how often it appears in past papers and how many marks it carries. Priority becomes a weight, so one A chapter is worth three D chapters.</p></div>
<div class="dk-w dk-r">${wts.map(w => `<div><b>${w[1]}</b><small>Priority ${w[0]}</small></div>`).join('')}</div>
<div class="dk-r"><p>Your status then decides how much of that weight you have earned: <b>Pending</b> 0%, <b>Theory</b> 50%, <b>+PYQs</b> or <b>Mastered</b> 100%.</p>
<div class="dk-formula"><b>Progress % = weight earned ÷ weight possible</b>, added up across every chapter you track. Finishing one A chapter moves the needle far more than ticking several D chapters, so the number stays honest about how exam-ready you are. Backlog and Practice are only for your own reference and never change the percentage.</div></div></section>

<section class="dk-sec"><div class="dk-r"><div class="dk-kick">Good to know</div><h2>Quick answers.</h2></div>
${faq.map(f => `<div class="faq-item dk-r" onclick="toggleFaq(this)"><div class="faq-q">${f[0]} <span class="faq-chevron">▼</span></div><div class="faq-a">${f[1]}</div></div>`).join('')}</section>

<section class="dk-sec dk-end dk-r"><h2>${W('Your next question starts here.')}</h2><button class="dk-go" data-go>Open the tracker</button></section>
</div>`);
document.querySelector('.dk-about').onclick = e => e.target.closest('[data-go]') && showPage('homePage', 'homeNav');

/* new things rise in from below, earlier things fade upward */
const items = [...document.querySelectorAll('.dk-r')], tl = $('dkTl');
let tick = 0;
function update() {
 tick = 0;
 if (!dark() || !$('aboutPage').classList.contains('active')) return;
 const h = innerHeight, top = (parseInt(getComputedStyle(document.documentElement).getPropertyValue('--header-h')) || 66) + 40;
 items.forEach(el => { const r = el.getBoundingClientRect(); el.classList.toggle('dn', r.top > h * .9); el.classList.toggle('up', r.bottom < top); });
 const r = tl.getBoundingClientRect();
 tl.style.setProperty('--p', Math.max(0, Math.min(1, (h * .6 - r.top) / r.height)));
}
const ask = () => { if (!tick) tick = requestAnimationFrame(update); };
addEventListener('scroll', ask, { passive: true }); addEventListener('resize', ask);
new MutationObserver(ask).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
const prev = showPage; showPage = (p, n) => { prev(p, n); if (p === 'aboutPage') { items.forEach(el => el.classList.remove('dn', 'up')); setTimeout(ask, 30); } };
ask();
})();

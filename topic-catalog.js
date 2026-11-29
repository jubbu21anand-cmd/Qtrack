/* ════════════════════════════════════════════════════════════
   TOPIC CATALOGUE — one fixed list of topics per chapter, so the same topic
   never ends up under two different names.
   Chapters = Paper Breakdown chapters (breakdown-data.js).
   Topics   = the detailed topics of the Revision Planner (revision-data.js),
              linked below. Chapters with no match use their built-in topic list.
   Any wording ChatGPT (or an old saved test) uses is matched to the closest
   catalogue topic; truly new topics are kept once and merged when they repeat.
════════════════════════════════════════════════════════════ */
const TC_MAP = {
  Physics: { 'Units & Measurements': ['P01'], 'Kinematics': ['P02'], 'Laws of Motion': ['P03'], 'Work, Energy & Power': ['P04', 'P05'], 'Rotational Motion': ['P05', 'P06'], 'Gravitation': ['P09'], 'Properties of Solids & Liquids': ['P08', 'P10'],
    'Thermodynamics & KTG': ['P12', 'P13', 'P14', 'P15', 'P16'], 'Oscillations & Waves': ['P07', 'P11'], 'Electrostatics': ['P17', 'P18'], 'Current Electricity': ['P19'], 'Magnetism & Moving Charges': ['P20', 'P21'], 'EMI & AC': ['P22', 'P23'], 'Electromagnetic Waves': ['P24'],
    'Ray Optics': ['P25'], 'Wave Optics': ['P26'], 'Dual Nature of Matter': ['P28', 'P31'], 'Atoms & Nuclei': ['P27', 'P29', 'P30'], 'Experimental Physics': ['P01'] },
  Chemistry: { 'Mole Concept': ['C01'], 'Atomic Structure': ['C03'], 'States of Matter': ['C02'], 'Thermodynamics & Thermochemistry': ['C05'], 'Chemical Equilibrium': ['C06'], 'Ionic Equilibrium': ['C06'], 'Redox Reactions': ['C01'], 'Solutions': ['C10'], 'Electrochemistry': ['C07'], 'Chemical Kinetics': ['C08'],
    'Periodic Table & Periodicity': ['C12'], 'Chemical Bonding': ['C04'], 's & p Block Elements': ['C15'], 'd & f Block Elements': ['C16', 'C17'], 'Coordination Compounds': ['C18'], 'Salt Analysis & Practical': ['C20', 'C37'], 'GOC & Isomerism': ['C22'], 'IUPAC Nomenclature': ['C22'],
    'Hydrocarbons': ['C23', 'C24', 'C25'], 'Haloalkanes & Haloarenes': ['C27', 'C33'], 'Alcohols, Phenols & Ethers': ['C26', 'C28', 'C29'], 'Aldehydes, Ketones & Acids': ['C30', 'C31'], 'Amines & Nitrogen Compounds': ['C32'], 'Biomolecules & Polymers': ['C34'] },
  Mathematics: { 'Sets, Relations & Functions': ['M01', 'M02', 'M03'], 'Complex Numbers': ['M04'], 'Quadratic Equations': ['M05'], 'Sequences & Series': ['M06'], 'Permutations & Combinations': ['M07'], 'Binomial Theorem': ['M07'], 'Matrices & Determinants': ['M08'], 'Trigonometry': ['M11'],
    'Straight Lines': ['M12'], 'Circles': ['M13'], 'Conic Sections': ['M14', 'M15'], 'Limits': ['M17'], 'Continuity & Differentiability': ['M17', 'M18'], 'Application of Derivatives': ['M18'], 'Integration': ['M19', 'M20'], 'Differential Equations': ['M21'], 'Vectors': ['M22'], '3D Geometry': ['M16'], 'Probability': ['M09'], 'Statistics': ['M10'] }
};
const TC_REVKEY = { Physics: 'physics', Chemistry: 'chemistry', Mathematics: 'maths' };
const TC_STOP = new Set('and of the in on a an to for with by its using based problem problems concept concepts basic basics type types'.split(' '));
const TC_CACHE = {};
const tcHash = s => { let h = 5381; for (let i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0; return (h >>> 0).toString(36); };

function tcTok(t) {
  return String(t || '').toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '').replace(/&/g, ' and ').replace(/[^a-z0-9]+/g, ' ').trim().split(' ')
    .filter(w => w && !TC_STOP.has(w)).map(w => w.length > 3 && w.endsWith('s') && !w.endsWith('ss') ? w.slice(0, -1) : w);
}
function tcLev(a, b) {
  const m = a.length, n = b.length; if (!m) return n; if (!n) return m; let p = Array.from({ length: n + 1 }, (_, j) => j);
  for (let i = 1; i <= m; i++) { const c = [i]; for (let j = 1; j <= n; j++) c[j] = Math.min(p[j] + 1, c[j - 1] + 1, p[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); p = c; }
  return p[n];
}
/* 0 – 1: how likely two topic names mean the same thing */
function tcScore(x, y) {
  const A = tcTok(x), B = tcTok(y); if (!A.length || !B.length) return 0;
  const ja = A.join(' '), jb = B.join(' '); if (ja === jb) return 1;
  const sa = new Set(A), sb = new Set(B), inter = [...sa].filter(w => sb.has(w)).length;
  let s = inter / (sa.size + sb.size - inter);
  const small = sa.size <= sb.size ? sa : sb, big = small === sa ? sb : sa;
  if ([...small].every(w => big.has(w)) && (small.size >= 2 || big.size <= 2)) s = Math.max(s, .9);
  const lv = 1 - tcLev(ja, jb) / Math.max(ja.length, jb.length); if (lv >= .85) s = Math.max(s, lv);
  return s;
}
/* the fixed topic list of one Paper Breakdown chapter */
function tcCatalog(sub, ch) {
  const k = sub + '|' + ch; if (TC_CACHE[k]) return TC_CACHE[k];
  const ids = ((TC_MAP[sub] || {})[ch]) || [], out = [], seen = new Set();
  ((typeof REV_DATA !== 'undefined' && REV_DATA[TC_REVKEY[sub]]) || []).filter(c => ids.includes(c.id)).forEach(c => c.g.forEach(g => g[1].forEach(t => { if (!seen.has(t[2])) { seen.add(t[2]); out.push({ id: t[2], name: t[0] }); } })));
  if (!out.length) ((((typeof BD_DB !== 'undefined' && BD_DB[sub]) || {})[ch]) || '').split(';').map(x => x.trim()).filter(Boolean).forEach(n => out.push({ id: 'b' + tcHash(sub + ch + n), name: n }));
  return TC_CACHE[k] = out;
}
/* turn whatever text we were given into: a catalogue topic ('list'), a new topic ('custom'), an unrecognised one ('unlisted') or nothing ('none') */
function tcResolve(sub, ch, text) {
  let t = String(text || '').trim(); const isNew = /^new\s*[:\-–]/i.test(t); if (isNew) t = t.replace(/^new\s*[:\-–]\s*/i, '').trim();
  if (!t || /^(unknown|none|n\/a|na|-|—|other|nil)$/i.test(t)) return { kind: 'none', id: '', name: '' };
  const cat = tcCatalog(sub, ch); let best = null, bs = 0;
  cat.forEach(c => { const s = tcScore(t, c.name); if (s > bs) { bs = s; best = c; } });
  if (best && bs >= .55) return { kind: 'list', id: best.id, name: best.name };
  return { kind: isNew || !cat.length ? 'custom' : 'unlisted', id: '', name: t };
}
/* text block put into the ChatGPT prompt: every chapter with its allowed topics */
function tcPromptList(sub) {
  return Object.keys(BD_DB[sub]).map(ch => `${ch}: ${tcCatalog(sub, ch).map(c => c.name).join(' ; ')}`).join('\n');
}
/* groups look-alike custom names (same chapter) so one topic is counted once */
function tcCluster(items) {   // items: [{name, ...}] -> [{name, members:[...]}]
  const groups = [];
  items.forEach(it => { const g = groups.find(x => tcScore(x.name, it.name) >= .6); if (g) { g.members.push(it); if (it.name.length < g.name.length) g.name = it.name; } else groups.push({ name: it.name, members: [it] }); });
  return groups;
}

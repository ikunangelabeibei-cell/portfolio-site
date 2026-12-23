import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { STAGES, STYLES, LENSES, SCENARIOS, SOURCES, getLens, getVariant, checkpointDirection, imaginedPerspective, responseExplanation, repairSuggestion } from './parenting-model.js';
import { SCENE_INFO, STAGE_INFO, openingMoods, opener, ON_SCREEN } from './scene-content.js?v=1798044282';
export { STAGES, SCENARIOS } from './parenting-model.js';
import { createCustomMode } from './custom-ui.js?v=1798044282';
import { LEVEL_SHORT, bullets, typesButton, typesPanel, toggleTypes, lead, basis, honestNote } from './analysis-parts.js?v=1798044282';
import { judgeOwnWords, makeNextRound } from './custom-scenario.js?v=1798044282';
import { theoryTag, FRAMEWORKS } from './evidence.js';
import { THEORY_IDS } from './theory-library.js';

const escapeHTML = value => String(value).replace(/[&<>"']/g, character => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[character]));
const stageNote = 'The five age stages follow Erikson’s first five psychosocial tasks. Age boundaries are approximate, not developmental deadlines.';
const KEY = 'baby-sim-journal-v3';
const SEEN_KEY = 'baby-sim-onboarded-v1';
const TIPS_KEY = 'baby-sim-tips-done-v1';
const RECOMMENDED = { stage:'toddler', id:'milk' };
const SCENE_EMOJI = { tower: '🧱', milk: '🥛', bed: '🌙', share: '🧸', store: '🛒' };
// Age stages offered for now; the model and content still cover all five.
const AGES = ['infant', 'toddler'];
// How the child's mood moves after each response level; it carries through the scene and shows as hearts.
const MOOD_STEP = { level1:20, level2:10, level3:-8, level4:-18, level5:-26 };
const MOODS = [[20,'very upset'],[40,'upset'],[60,'unsure'],[80,'settling'],[101,'calm']];
const moodWord = value => MOODS.find(([max]) => value < max)[1];
const hearts = value => Math.max(0, Math.min(5, Math.round(value / 20)));
const TIPS = []; // No pop-up tips: each screen now says what to do in one line.
// One plain sentence per response type, shown on the result screen.
const DIR_WORD = { supported: ['↑', 'Supported', 'good'], mixed: ['→', 'Mixed', 'mixed'], strained: ['↓', 'Strained', 'bad'], safety: ['⚠', 'Safety concern', 'bad'] };
// Every in-scene screen starts with the same header: which step, what it is, what to do.
const stepHead = (n, title, hint, extra = '') => `<div class="step-head"><span class="step-no">Step ${n} of 4${extra}</span><h2>${title}</h2>${hint ? `<p class="step-hint">${hint}</p>` : ''}</div>`;
// Small line icons drawn inline so the interface needs no icon font.
const svg = (body, label = '') => `<svg viewBox="0 0 24 24" ${label ? `role="img" aria-label="${label}"` : 'aria-hidden="true"'}>${body}</svg>`;
const ICON = {
  grid: svg('<rect x="4" y="4" width="7" height="7" rx="2"/><rect x="13" y="4" width="7" height="7" rx="2"/><rect x="4" y="13" width="7" height="7" rx="2"/><rect x="13" y="13" width="7" height="7" rx="2"/>'),
  book: svg('<path d="M5 5.5A1.5 1.5 0 0 1 6.5 4H18v14H6.5A1.5 1.5 0 0 0 5 19.5z"/><path d="M5 19.5A1.5 1.5 0 0 0 6.5 21H18v-3"/>'),
  help: svg('<circle cx="12" cy="12" r="8.5"/><path d="M9.6 9.6a2.5 2.5 0 1 1 3.4 2.3c-.6.3-1 .8-1 1.5v.6"/><circle cx="12" cy="17" r=".6"/>'),
  soundOn: svg('<path d="M4 10h3l5-4v12l-5-4H4z"/><path d="M16 9.5a3.5 3.5 0 0 1 0 5M18.5 7a7 7 0 0 1 0 10"/>'),
  soundOff: svg('<path d="M4 10h3l5-4v12l-5-4H4z"/><path d="M16 10l5 5M21 10l-5 5"/>'),
  back: svg('<path d="M15 5l-7 7 7 7"/>'),
  heart: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20.5l-1.3-1.2C5.6 14.7 2.5 11.9 2.5 8.4 2.5 5.6 4.7 3.5 7.4 3.5c1.6 0 3.1.7 4.1 1.9 1-1.2 2.5-1.9 4.1-1.9 2.7 0 4.9 2.1 4.9 4.9 0 3.5-3.1 6.3-8.2 10.9z"/></svg>',
};
const SCENE_ART = {
  milk: svg('<path d="M8 4h8l-1.3 14.5a1.5 1.5 0 0 1-1.5 1.5h-2.4a1.5 1.5 0 0 1-1.5-1.5z"/><path d="M8.4 9h7.2"/>'),
  bed: svg('<path d="M15.5 3.5a8.5 8.5 0 1 0 5 13.5A7 7 0 0 1 15.5 3.5z"/>'),
  store: svg('<path d="M3 5h2.2l2.1 10.2h10.4L20 8H6.2"/><circle cx="9" cy="19" r="1.4"/><circle cx="16.5" cy="19" r="1.4"/>'),
  tower: svg('<rect x="5" y="14" width="6" height="6" rx="1"/><rect x="13" y="14" width="6" height="6" rx="1"/><rect x="9" y="7" width="6" height="6" rx="1" transform="rotate(12 12 10)"/>'),
  share: svg('<circle cx="12" cy="13" r="6"/><circle cx="7" cy="7" r="2.3"/><circle cx="17" cy="7" r="2.3"/><circle cx="10" cy="12.5" r=".6"/><circle cx="14" cy="12.5" r=".6"/><path d="M10.5 15.5c.9.7 2.1.7 3 0"/>'),
};
const store = { get(key, fallback) { try { return localStorage.getItem(key) ?? fallback; } catch { return fallback; } }, set(key, value) { try { localStorage.setItem(key, value); } catch {} } };
const shuffle = () => {
  const result = STYLES.map((_, index) => index);
  for (let i = result.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [result[i], result[j]] = [result[j], result[i]]; }
  return result;
};

// Gentle synthesized sound: a quiet room tone and short cues after each response. Off until the visitor turns it on.
function createSound() {
  let ctx = null, master = null, on = false;
  function init() {
    if (ctx) return;
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    master = ctx.createGain(); master.gain.value = 0; master.connect(ctx.destination);
    [196, 247, 294].forEach((f, i) => {
      const osc = ctx.createOscillator(), gain = ctx.createGain(), lfo = ctx.createOscillator(), depth = ctx.createGain();
      osc.type = 'sine'; osc.frequency.value = f; gain.gain.value = 0.018;
      lfo.frequency.value = 0.05 + i * 0.03; depth.gain.value = 0.012; lfo.connect(depth); depth.connect(gain.gain);
      osc.connect(gain); gain.connect(master); osc.start(); lfo.start();
    });
  }
  function tone(freq, start, length, volume = 0.12, type = 'sine') {
    if (!on || !ctx) return;
    const osc = ctx.createOscillator(), gain = ctx.createGain(), t = ctx.currentTime + start;
    osc.type = type; osc.frequency.setValueAtTime(freq, t);
    gain.gain.setValueAtTime(0, t); gain.gain.linearRampToValueAtTime(volume, t + 0.03); gain.gain.exponentialRampToValueAtTime(0.0008, t + length);
    osc.connect(gain); gain.connect(ctx.destination); osc.start(t); osc.stop(t + length + 0.05);
  }
  return {
    get on() { return on; },
    toggle() { init(); on = !on; ctx.resume(); master.gain.setTargetAtTime(on ? 1 : 0, ctx.currentTime, 0.4); return on; },
    cue(level) {
      if (level === 'level1' || level === 'level2') { tone(659, 0, 0.6); tone(880, 0.12, 0.7); if (level === 'level1') tone(1047, 0.24, 0.9, 0.09); }
      else if (level === 'level3') { tone(440, 0, 0.4, 0.08); tone(415, 0.2, 0.5, 0.08); }
      else if (level) { tone(196, 0, 0.9, 0.1, 'triangle'); tone(185, 0.25, 1.1, 0.08, 'triangle'); }
    },
    click() { tone(988, 0, 0.12, 0.04); },
  };
}

export function createPractice({ G, ui, show, run, THREE, scene, mesh, mat, blocks, rug, wall, clock }) {
  const panel = document.createElement('section');
  panel.id = 'practice';
  panel.setAttribute('aria-label', 'Baby Sim');
  document.getElementById('ui').append(panel);
  // The heads-up display sits over the scene.
  const hud = document.createElement('div');
  hud.id = 'hud';
  // Game-style dialogue layer: the parent's own bubble, a floating reaction burst, and a thought cloud over the child.
  const youBubble = document.createElement('div'); youBubble.id = 'youBubble'; youBubble.className = 'say-bubble you';
  const burst = document.createElement('div'); burst.id = 'burst'; burst.setAttribute('aria-hidden', 'true');
  // The opening is told one line at a time; afterwards a short recap stays in the top-left corner.
  const talkBox = document.createElement('section'); talkBox.id = 'talk'; talkBox.hidden = true; talkBox.setAttribute('aria-label', 'Story');
  const recapBox = document.createElement('aside'); recapBox.id = 'recap'; recapBox.hidden = true; recapBox.setAttribute('aria-label', 'What just happened');
  let talk = null;
  const talks = {};   // the lines of each round, so Back can show them again
  const startTalk = (phase, lines) => { talk = { phase, lines, i: 0 }; talks[custom.isCustom(phase) ? 'custom' : round] = lines; };
  const reopenTalk = (phase, key) => { if (!talks[key]) return false; talk = { phase, lines: talks[key], i: talks[key].length - 1 }; G.phase = phase; G.chosen = null; render(); return true; };
  const talking = () => !!talk && talk.phase === G.phase;
  document.getElementById('ui').append(hud, youBubble, burst, talkBox, recapBox);
  let burstShownFor = -1;
  const header = document.createElement('header');
  header.id = 'appHeader';
  header.innerHTML = `<a class="brand" href="#" aria-label="Baby Sim home"><i aria-hidden="true"></i><span>Baby Sim</span></a><nav class="page-nav" aria-label="Back and exit" hidden><button data-nav="back">← Back</button><button data-nav="exit">Exit</button></nav><nav class="header-actions">
    <button data-nav="library" id="libraryBtn" class="icon-btn" hidden aria-label="All scenes">${ICON.grid}</button>
    <button data-nav="sound" class="icon-btn" hidden aria-label="Turn sound on">${ICON.soundOff}</button>
    <button data-nav="journal" class="memory-btn" aria-label="Memories: everything you have practiced">${ICON.book}<span>Memories</span></button></nav>`;
  document.body.append(header);
  const nav = header.querySelector('#libraryBtn');
  const soundBtn = header.querySelector('[data-nav="sound"]');
  const sound = createSound();
  let soundOn = false;

  let stage = 'toddler';
  let name = store.get('baby-sim-name', 'Mia') || 'Mia';
  const saveName = value => { const v = String(value || '').trim().slice(0, 24); name = v || 'Mia'; if (v) store.set('baby-sim-name', v); else try { localStorage.removeItem('baby-sim-name'); } catch {} };
  let selected = SCENARIOS.find(s => s.id === RECOMMENDED.id);
  let round = 0;
  const ROUNDS = 2;
  let turnLimit = ROUNDS;
  let story = [];        // rounds after the first, written to follow the parent's answers
  let upcoming = null;   // the next one, prepared while the parent reads
  let history = [];
  let order = shuffle();
  let journal = [];
  let lastPhase = '';
  let customOpen = false;
  let comparing = false;
  let tipIndex = store.get(TIPS_KEY, '') ? TIPS.length : 0;
  let replyAt = -10;
  let introAt = 0;
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) || '[]');
    if (Array.isArray(saved)) journal = saved.filter(entry => entry && typeof entry.name === 'string' && Array.isArray(entry.turns) && entry.turns.every(t => t && typeof t.text === 'string')).slice(-30);
  } catch {}

  const custom = createCustomMode({ G, run,
    getStage: () => stage, setStage: value => { stage = value; if (!selected.variants[stage]) selected = SCENARIOS.find(s => s.variants[stage]); },
    getName: () => name, setName: saveName,
    addJournal: entry => { journal.push(entry); journal = journal.slice(-30); save(); },
    rerender: () => render(), now: () => clock.now(), onPick: level => { sound.cue(`level${level}`); run(['jump', 11.6]); },
    talk: (phase, lines) => startTalk(phase, lines) });
  const customEntry = '<button class="custom-entry" data-action="custom-start"><span aria-hidden="true">✍️</span><span><b>Your own situation</b><small>Describe a real moment you found hard and get research-based feedback</small></span><span class="scene-arrow" aria-hidden="true">›</span></button>';
  const button = (text, action, css = 'opt') => `<button class="${css}" data-action="${action}">${text}</button>`;
  const named = text => String(text).replaceAll('Mia', name);
  const firstSentence = text => String(text).split(/(?<=[.!?])\s/)[0];
  const lensId = () => getLens(stage);
  const lens = () => LENSES[lensId()];
  const info = (scenario = selected, st = stage) => SCENE_INFO?.[scenario.id]?.[st] || null;
  const stageInfo = st => STAGE_INFO?.[st] || { short: STAGES[st].label.split(' · ')[0], ages: STAGES[st].label.split(' · ')[1] || '', blurb: STAGES[st].note };
  const variant = () => getVariant(selected, stage, name);
  const extraTurns = () => (info()?.extraTurns || []).map(t => ({ ...t, speech: named(t.speech), choices: t.choices.map(named) }));
  const turns = () => turnLimit > 3 ? [...variant().turns, ...extraTurns()] : variant().turns;
  // Round one is ready-made; later rounds come from the story so far.
  const turnAt = i => {
    const base = turns()[i];
    if (story[i]) return { ...base, ...story[i] };
    const o = i === 0 && opener(selected.id, stage);
    return o ? { ...base, choices: o.choices.map(named), replies: o.replies.map(named) } : base;
  };
  const moment = () => turnAt(round);
  const active = () => history[round];
  const activeStyle = () => STYLES.find(style => style.id === active()?.approach);
  const replyFor = (turn, styleId) => { const k = STYLES.findIndex(s => s.id === styleId); if (k < 0) return null; const own = turnAt(turn)?.replies?.[k]; if (own) return own; const extra = turn >= 3; const t = extra ? info()?.extraTurns?.[turn - 3] : info()?.replies?.[turn]; const line = extra ? t?.replies?.[k] : t?.[k]; return line ? named(line) : null; };
  const startMood = () => stage === 'infant' && ['bed','store'].includes(selected.id) ? 30 : stage === 'infant' ? 40 : 45;
  const moodAfter = upTo => history.slice(0, upTo).reduce((m, h) => Math.max(0, Math.min(100, m + (MOOD_STEP[h.approach] ?? 0))), startMood());
  const mood = () => moodAfter(history.length);
  const disclaimer = () => `<p class="fine">One possible experience, not a prediction. One moment doesn’t define anyone.</p>`;
  const heartRow = (value, css = '') => `<span class="hearts ${css}" role="img" aria-label="${escapeHTML(name)} feels ${moodWord(value)}">${Array.from({length: 5}, (_, i) => `<i class="${i < hearts(value) ? 'on' : ''}">${ICON.heart}</i>`).join('')}</span>`;
  const delta = (before, after) => { const d = hearts(after) - hearts(before); return d > 0 ? `<span class="delta up">+${d} ${ICON.heart}</span>` : d < 0 ? `<span class="delta down">${d} ${ICON.heart}</span>` : '<span class="delta">No change</span>'; };

 const props = new THREE.Group(); scene.add(props);
 const add = (geo,color,x,y,z)=>{const m=mesh(geo,mat(color));m.position.set(x,y,z);props.add(m);return m;};
 function decorate() {
  while(props.children.length) {const p=props.children[0];props.remove(p);p.geometry.dispose();p.material.dispose();}
  const box=(w,h,d,c,x,y,z)=>add(new THREE.BoxGeometry(w,h,d),c,x,y,z);
  rug.material.color.set(selected.id==='bed'?'#c7c3e6':selected.id==='store'?'#c6d7df':'#bfe0d8');
  wall.material.color.set(selected.id==='bed'?'#d6dcf2':'#fdf1d2');
  // Soft, rounded toys that sit on the rug beside the illustrated baby.
  const soft=(w,h,d,c,x,y,z,r=.06)=>add(new RoundedBoxGeometry(w,h,d,5,Math.min(r,w/2.01,h/2.01,d/2.01)),c,x,y,z), ballAt=(r,c,x,y,z,sx=1,sy=1,sz=1)=>{const b=add(new THREE.SphereGeometry(r,36,24),c,x,y,z);b.scale.set(sx,sy,sz);return b;}, tube=(r1,r2,h,c,x,y,z)=>add(new THREE.CylinderGeometry(r1,r2,h,48),c,x,y,z);
  if(selected.id==='milk') {
    tube(.46,.46,.07,'#d9a46c',1.25,.34,.4);tube(.43,.43,.03,'#c08a55',1.25,.295,.4);[[-.27,.2],[.27,.2],[0,-.28]].forEach(([a,b])=>{tube(.045,.035,.3,'#c08a55',1.25+a,.15,.4+b);});
    const cup=tube(.105,.085,.25,'#f0889f',1.12,.475,.34);cup.rotation.z=1.42;cup.rotation.y=.35;const rim=add(new THREE.TorusGeometry(.105,.014,12,48),'#ffd9e0',.995,.494,.385);rim.rotation.y=Math.PI/2+.35;rim.rotation.x=0;
    const drip=ballAt(.07,'#fffaf0',1.33,.3,.84,.8,1.5,.35);drip.material.roughness=.25;const puddle=ballAt(.2,'#fffaf0',1.36,.008,.98,1.3,.06,.8);puddle.material.roughness=.25;
    const spill=add(new THREE.SphereGeometry(.27,36,24).scale(1.15,.05,.95),'#fffaf0',1.28,.378,.5);spill.material.roughness=.25;}
  if(selected.id==='bed') {
    const pillow=ballAt(.42,'#cdbbe8',1.3,.15,.25,1.25,.38,.95);pillow.rotation.z=.05;const top=ballAt(.3,'#efe6fb',1.36,.31,.22,1.25,.36,.95);top.rotation.z=-.06;
    const cover=soft(.46,.075,.36,'#5d86c6',1.02,.045,.92,.03);cover.rotation.y=.35;const pages=soft(.43,.05,.34,'#fff8e6',1.03,.047,.925,.012);pages.rotation.y=.35;const front=soft(.46,.02,.36,'#6f9ad8',1.02,.088,.92,.01);front.rotation.y=.35;
    const moon=add(new THREE.TorusGeometry(.07,.024,12,32,Math.PI*1.25),'#ffe08a',1.02,.101,.92);moon.rotation.x=-Math.PI/2;moon.rotation.z=.9;
    const lamp=ballAt(.15,'#ffe9ad',1.88,.2,.75);lamp.material.emissive.set('#ffcf6b');lamp.material.emissiveIntensity=.9;tube(.09,.11,.06,'#c08a55',1.88,.03,.75);}
  if(selected.id==='share' && ['infant','toddler','preschool'].includes(stage)) {
    const fur='#c58d5e',pale='#f0d3ae',X=1.55,Zt=.1;
    ballAt(.23,fur,X,.25,Zt,1,1.05,.9);ballAt(.15,pale,X,.25,Zt+.11,1,1.1,.75);ballAt(.185,fur,X,.6,Zt,1.08,.98,1);ballAt(.075,pale,X,.55,Zt+.165,1.15,.9,.8);ballAt(.026,'#4a2d1c',X,.575,Zt+.228,1.3,.9,.8);
    [-1,1].forEach(q=>{ballAt(.07,fur,X+q*.145,.755,Zt,1,1,.7);ballAt(.043,pale,X+q*.145,.755,Zt+.035,1,1,.6);ballAt(.02,'#2f1c12',X+q*.07,.625,Zt+.17);const arm=ballAt(.085,fur,X+q*.23,.33,Zt+.07,.8,1.35,.8);arm.rotation.z=q*.6;ballAt(.1,fur,X+q*.15,.09,Zt+.2,.95,.9,1.25);ballAt(.06,pale,X+q*.15,.095,Zt+.31,1,1,.4);});
    soft(.62,.1,.32,'#4f7fc0',1.02,.17,.92,.04);soft(.36,.2,.32,'#f2b84b',.9,.31,.92,.05);soft(.21,.29,.31,'#e8705a',1.23,.34,.92,.06);soft(.015,.12,.22,'#cfe8f7',1.337,.39,.92,.006);
    [.84,1.2].forEach(wx=>[.77,1.08].forEach(wz=>{const wheel=tube(.095,.095,.07,'#4b3a33',wx,.095,wz);wheel.rotation.x=Math.PI/2;const hub=tube(.042,.042,.078,'#f7e3bf',wx,.095,wz);hub.rotation.x=Math.PI/2;}));}
  if(selected.id==='share' && stage==='school') {box(1.2,.08,.9,'#c89b79',1,.32,.4);box(.35,.3,.35,'#8dabe0',.8,.51,.4);box(.3,.22,.3,'#efb98d',1.2,.47,.4);}
  if(selected.id==='share' && stage==='teen') {box(.65,.8,.1,'#8dabe0',1,.75,.2);const sleeve=box(.55,.25,.1,'#8dabe0',.5,1,.2);sleeve.rotation.z=.4;const other=box(.55,.25,.1,'#8dabe0',1.5,1,.2);other.rotation.z=-.4;}
  if(selected.id==='bed' && stage==='teen') {box(.17,.3,.03,'#394655',1,.55,.8);box(.13,.24,.01,'#9fd3ed',1,.55,.82);}
  if(selected.id==='bed' && stage==='school') {box(.48,.33,.02,'#fffaf0',1,.56,.8);}
  if(selected.id==='store') {
    const X=1.45,Zt=.35;soft(.8,.05,.54,'#d8574b',X,.05,Zt,.025);[-1,1].forEach(q=>{for(let i=0;i<7;i++)soft(.05,.3,.03,'#e8705a',X-.36+i*.12,.2,Zt+q*.26,.012);for(let i=0;i<5;i++)soft(.03,.3,.05,'#e8705a',X+q*.39,.2,Zt-.2+i*.1,.012);soft(.86,.05,.045,'#c94a40',X,.36,Zt+q*.265,.02);soft(.045,.05,.57,'#c94a40',X+q*.405,.36,Zt,.02);});
    const h=add(new THREE.TorusGeometry(.36,.02,12,48,Math.PI),'#c94a40',X,.37,Zt);h.scale.y=.75;soft(.22,.34,.14,'#fff4dc',X-.2,.3,Zt,.03);ballAt(.11,'#e85d4a',X+.12,.36,Zt-.04);ballAt(.1,'#f3a63c',X+.27,.35,Zt+.05);
    const bag=soft(.32,.4,.13,'#ffb938',.98,.23,.95,.06);bag.rotation.set(-.12,.18,-.06);const strip=soft(.325,.13,.137,'#7cc46b',.98,.25,.953,.05);strip.rotation.copy(bag.rotation);const star=ballAt(.05,'#fff7e0',.995,.255,1.025,1,1,.35);star.rotation.copy(bag.rotation);const seal=soft(.34,.045,.05,'#e8705a',1.0,.44,.925,.015);seal.rotation.copy(bag.rotation);}
 }

  const speech = () => moment().speech;
  const choices = () => moment().choices;
  function goTo(phase) {
    customOpen = false; comparing = false;
    G.phase = phase; G.chosen = null;
    run(['jump', -1]);
    decorate();
    render();
  }
  let designFrom = 'library';
  const welcome = () => goTo('welcome');
  const library = () => { custom.stop(); talk = null; goTo('library'); };
  // Back: one step back from any page.
  let journalFrom = 'library';
  const reviseAnswer = () => { history.length = round; comparing = false; customOpen = false; G.chosen = null; G.phase = 'choose'; run(['jump', 11.6]); render(); };
  function goBack() {
    const p = G.phase;
    if (p === 'create') return designFrom === 'welcome' ? welcome() : library();
    if (p === 'library') return welcome();
    if (p === 'journal') { G.phase = journalFrom; return render(); }
    if (p === 'research') { if (G.chosen && history[round]) { G.phase = 'analysis'; return render(); } return library(); }
    if (talking() && talk.i > 0) {
      talk.i--;
      if (p === 'intro' && talk.i === 0 && towerFalls()) run(['jump', -1.6], ['play', TOWER_FALL]);
      return renderTalk();
    }
    if (custom.isCustom(p)) {
      if (p === 'custom-choose' && !talking() && reopenTalk(p, 'custom')) return;
      talk = null;
      return custom.back() || library();
    }
    if (talking()) {
      talk = null;
      if (!round) return library();
      upcoming = Promise.resolve(story[round]); round--;   // the next part is already written, so keep it
      G.chosen = { style: 'dis' }; G.phase = 'analysis'; return render();
    }
    if (p === 'choose') { if (customOpen) { customOpen = false; return render(); } return reopenTalk(round ? 'choose' : 'intro', round) || library(); }
    if (p === 'react') return reviseAnswer();
    if (p === 'analysis') { if (comparing) comparing = false; else G.phase = 'react'; return render(); }
    if (p === 'summary') { journal.pop(); save(); comparing = false; G.phase = 'analysis'; return render(); }   // saved again when the scene is finished again
    library();
  }
  // The tower stands until the line that says it fell.
  const TOWER_FALL = 5.9;
  const towerFalls = () => selected.id === 'tower' && ['toddler','preschool'].includes(stage);
  function nextLine(skipAll = false) {
    if (!talking()) return;
    if (!skipAll && talk.i < talk.lines.length - 1) {
      talk.i++;
      if (G.phase === 'intro' && talk.i === 1 && towerFalls()) run(['jump', TOWER_FALL], ['play', 11.6]);
      renderTalk(); return;
    }
    talk = null;
    if (G.phase === 'intro') { run(['jump', 11.6]); G.phase = 'choose'; }
    render();
    panel.querySelector('h2')?.focus({ preventScroll: true });
  }
  function renderTalk() {
    talkBox.hidden = !talking(); document.body.toggleAttribute('data-talking', talking());
    if (!talking()) return;
    const { lines, i } = talk, line = lines[i], last = i === lines.length - 1;
    talkBox.innerHTML = `<p class="talk-step">${custom.isCustom(G.phase) ? 'Practice question · What happens' : `Round ${round + 1} of ${turnLimit} · ${round ? 'What happens next' : 'What happens'}`}</p>
      ${line.who ? `<p class="talk-who">${escapeHTML(line.who)}</p>` : ''}<p class="talk-text" aria-live="polite">${escapeHTML(line.text)}</p>
      <div class="talk-foot"><span class="talk-dots" aria-label="Line ${i + 1} of ${lines.length}">${lines.map((_, k) => `<i class="${k <= i ? 'on' : ''}"></i>`).join('')}</span>${last ? '' : '<button class="text-button" data-talk="skip">Skip</button>'}<button class="next-btn" data-talk="next">${last ? 'Choose a response →' : 'Continue →'}</button></div>`;
    talkBox.querySelector('.next-btn').focus({ preventScroll: true });
  }
  talkBox.onclick = event => { const b = event.target.closest('[data-talk]'); if (!b) return; sound.click(); nextLine(b.dataset.talk === 'skip'); };
  function renderRecap() {
    const r = talking() ? null : custom.isCustom(G.phase) ? custom.recap() : ['choose','react'].includes(G.phase) ? { title: variant().name, when: round ? `Round ${round + 1} · What happened next` : '', text: story[round]?.summary || (info()?.beats || [variant().intro]).map(named).join(' ') } : null;
    recapBox.hidden = !r;
    if (!r) return;
    const html = `<p class="recap-head"><b>${escapeHTML(r.title)}</b><small>${r.when || 'What just happened'}</small></p><p>${escapeHTML(r.text)}</p>${r.line ? `<p class="recap-line"><b>${escapeHTML(r.who)}:</b> ${escapeHTML(r.line)}</p>` : ''}`;
    recapBox.innerHTML = html;
    if (G.phase !== 'react') { const copy = document.createElement('div'); copy.className = 'recap-inline'; copy.innerHTML = html; panel.querySelector('h2')?.closest('.step-head')?.after(copy) ?? panel.querySelector('h2')?.after(copy); }   // phones show it inside the panel
  }
  // The recap fills the free space to the left of the panel.
  const fitRecap = () => { if (recapBox.hidden) return; const free = panel.getBoundingClientRect().left - recapBox.offsetLeft - 20; recapBox.style.maxWidth = Math.max(220, Math.min(560, free)) + 'px'; };
  function start(id, nextStage = stage) {
    const scenario = SCENARIOS.find(item => item.id === id);
    if (!scenario?.variants[nextStage]) return;
    stage = nextStage;
    selected = scenario;
    round = 0;
    turnLimit = ROUNDS;
    history = []; story = []; upcoming = null;
    order = shuffle();
    customOpen = false; comparing = false;
    G.chosen = null;
    store.set(SEEN_KEY, '1');
    decorate();
    G.phase = 'intro';
    startTalk('intro', [...(info()?.beats || [variant().intro]).map((text, i) => ({ text: named(text), mood: openingMoods(selected.id, stage)[i] })), { mood: openingMoods(selected.id, stage).at(-1), who: `${name}${stage === 'infant' ? ' signals' : ''}`, text: speech() }]);
    introAt = clock.now();
    // The opening plays and waits for the visitor instead of switching to the choices on its own.
    if (towerFalls()) run(['jump', -1.6], ['play', TOWER_FALL]); else run(['jump', 7.9], ['play', 11.6]);
    render();
  }
  function choose(index, text, ownReply = null) {
    if (G.phase !== 'choose' || !Number.isInteger(index) || index < -1 || index >= STYLES.length) return;
    const style = STYLES[index];
    history.push({
      approach: style?.id || null,
      styleName: style?.name || 'Not classified',
      text: text || choices()[index],
      prompt: speech(),
      reply: (typeof ownReply === 'string' && ownReply) || (style ? replyFor(round, style.id) : null),
      lens: lensId(),
      analysis: { task: lens().title, perspective: imaginedPerspective(style?.id,lensId()), explanation: responseExplanation(style?.id,lensId()), checkIns: lens().factors.map(f => ({name:f.name,direction:checkpointDirection(style?.id,f.id,moment().focus.includes(f.id)).label})), source: SOURCES[lens().source].url },
      selfSelected: false, aiEstimated: !!ownReply, guessed: !!ownReply?.guessed,
    });
    history.at(-1).mood = mood();
    customOpen = false;
    G.chosen = { style: index === 0 || index === 1 ? 'warm' : 'dis', level: style?.id || null };
    G.pickAt = clock.now();
    replyAt = clock.now() + 0.6;
    story.length = round + 1;
    upcoming = round < turnLimit - 1 ? writeNext() : null;   // starts now, so it is usually ready after the analysis
    G.phase = 'react';
    sound.cue(style?.id);
    run(['jump', 11.6]);
    render();
  }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(journal)); } catch {} }
  function complete() {
    journal.push({name: variant().name, character: name, stage: STAGES[stage].label, lens: lens().title, date: new Date().toLocaleString('en-US'), turns: history.map(item => ({...item})), plan: ''});
    journal = journal.slice(-30);
    save();
    G.phase = 'summary';
    render();
  }
  function styleName(entry) {
    return entry.styleName || STYLES.find(style => style.id === entry.approach)?.name || 'Not classified';
  }
  const pill = style => style ? `<span class="stylepill" style="--pill:${style.color}">${style.name}</span>` : '<span class="stylepill" style="--pill:#8b7d83">Not classified</span>';
  function areaChips(styleId, turn = moment()) {
    return lens().factors.filter(f => turn.focus.includes(f.id)).map(f => {
      const [arrow, word, kind] = DIR_WORD[checkpointDirection(styleId, f.id, true).kind] || DIR_WORD.mixed;
      return `<li class="area ${kind}"><b>${escapeHTML(f.name)}</b><span>${arrow} ${word}</span></li>`;
    }).join('');
  }
  const tipFor = (styleId, lens, turn) => {
    const base = String(repairSuggestion(styleId, lens)).split(/\s(?:For example|e\.g\.)[,:]?\s/i)[0].trim();
    const best = turn?.choices?.[0];
    return `${escapeHTML(base)}${styleId !== 'level1' && best ? `<span class="tip-example">For example: ${escapeHTML(named(best))}</span>` : ''}`;
  };
  const tipBlock = (...args) => { const [base, example] = tipFor(...args).split('<span class="tip-example">'); return bullets(base.replace(/[,;:]\s*$/, '.')) + (example ? `<p class="tip-line">🗣️ ${example.replace('</span>', '')}</p>` : ''); };
  const areaList = (styleId, turn) => `<ul class="area-list">${areaChips(styleId, turn)}</ul>`;
  function compareView() {
    const mine = active()?.approach;
    return `<div class="sheet-head"><button class="icon-btn ghost" data-action="compare-close" aria-label="Back to my result">${ICON.back}</button><h2>Five responses, five outcomes</h2></div>${lead([['💬', `The same moment, <b>answered five ways</b>`], ['👶', `See <b>how ${escapeHTML(name)} might react</b> to each one`]])}
      <section class="types-row">${typesButton()}${typesPanel(mine)}</section>
      <div class="compare-row">${STYLES.map((style, k) => `<article class="compare-card ${style.id === mine ? 'mine' : ''}">${pill(style)}${style.id === mine ? `<small class="mine-tag">${active()?.aiEstimated ? 'What you wrote fits here' : 'You chose this'}</small>` : ''}
        <p class="compare-said">🗣️ ${escapeHTML(choices()[k])}</p>
        ${replyFor(round, style.id) ? `<p class="compare-reply">👶 ${escapeHTML(replyFor(round, style.id))}</p>` : ''}
        ${heartRow(Math.max(0, Math.min(100, moodAfter(round) + MOOD_STEP[style.id])), 'small')}</article>`).join('')}</div>
      <div class="sheet-actions">${button('Back to my result','compare-close','next-btn')}${button('Try another response','retry','retry')}</div>`;
  }
  function analysis() {
    if (comparing) return compareView();
    const style = activeStyle();
    const last = round === turnLimit - 1;
    const before = moodAfter(round), after = moodAfter(round + 1);
    const n = escapeHTML(name);
    return `${stepHead(4, 'How did your response land?', '', ` · Round ${round + 1}`)}
      ${lead([['🏷️', '<b>Which type</b> of response it was'], ['🌱', `<b>What it does</b> for ${n}’s development`], ['💡', '<b>What to try</b> next time']])}
      <section class="result-block"><h3>🏷️ Response type${active()?.aiEstimated ? ` <small class="h-note">${active().guessed ? 'Estimated' : 'Judged by AI'}</small>` : ''} ${typesButton()}</h3>${typesPanel(style?.id)}<div class="type-row">${pill(style)}${delta(before, after)}</div>${style ? bullets(LEVEL_SHORT[style.id]) : '<p>Your own words, not classified.</p>'}</section>
      <section class="result-block"><h3>💭 What ${n} might be ${stage === 'infant' ? 'feeling' : 'thinking'}</h3><p class="feel-box">“${imaginedPerspective(style?.id, lensId())}”</p><p class="fine">An imagined perspective, not a prediction.</p></section>
      <section class="result-block"><h3>🌱 Effect on ${n}’s development <small class="h-note">${escapeHTML(lens().title)}</small></h3>${areaList(style?.id)}</section>
      <section class="result-block tip-block"><h3>${style?.id === 'level5' ? '🛟 Safety first' : '💡 Next time, try this'}</h3>${tipBlock(style?.id, lensId(), moment())}</section>
      <details class="more"><summary>🔍 Why does this matter?</summary>${bullets(responseExplanation(style?.id,lensId()).replaceAll('Mia',n))}<p class="fine">Basis: ${lens().title}. <a href="${SOURCES[lens().source].url}" target="_blank" rel="noopener">Read the original research</a></p></details>
      ${basis(theoryTag(`Framework: the five MAPS response levels and the developmental indicators for ${escapeHTML(lens().title)}.`, ['maps', 'erikson']))}
      <div class="sheet-actions">${button(last ? 'Finish this scene' : 'Continue: what happens next? →','next','next-btn')}${button('Try another response','retry','retry')}</div>
      <div class="sheet-links">${button('Compare all five responses','compare','text-button')}</div>`;
  }
  function moodLine() {
    const points = [startMood(), ...history.map((_, i) => moodAfter(i + 1))];
    const w = 300, h = 64, step = w / Math.max(1, points.length - 1);
    const xy = points.map((m, i) => [Math.round(i * step), Math.round(h - 8 - m / 100 * (h - 16))]);
    return `<svg class="mood-line" viewBox="-10 0 ${w + 20} ${h}" role="img" aria-label="${escapeHTML(name)}’s mood: ${points.map(moodWord).join(', then ')}"><polyline points="${xy.map(p => p.join(',')).join(' ')}"/>${xy.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="5"/>`).join('')}</svg>`;
  }
  function summary() {
    const worst = history.reduce((w, h) => (MOOD_STEP[h.approach] ?? 99) < (MOOD_STEP[w?.approach] ?? 99) ? h : w, null);
    const other = SCENARIOS.filter(s => s.variants[stage] && s.id !== selected.id && !journal.some(j => j.name === getVariant(s, stage, name).name))[0];
    // One card per exchange: what the child signalled, what you said, how they reacted and what it touched.
    const cards = history.map((h, i) => {
      const style = STYLES.find(s => s.id === h.approach);
      const turn = turnAt(i);
      return `<article class="ex-card"><header><b>${i + 1}</b>${pill(style)}${delta(moodAfter(i), moodAfter(i + 1))}</header>
        <p class="ex-child"><span>${escapeHTML(name)}</span>${escapeHTML(h.prompt)}</p>
        <p class="ex-you"><span>You</span>${escapeHTML(h.text)}</p>
        ${h.reply ? `<p class="ex-child"><span>${escapeHTML(name)}</span>${escapeHTML(h.reply)}</p>` : ''}
        <p class="ex-feel">💭 “${escapeHTML(h.analysis?.perspective || imaginedPerspective(h.approach, h.lens))}”</p>
        ${turn ? `<h4>🌱 Effect on development</h4>${areaList(h.approach, turn)}` : ''}
        <h4>${h.approach === 'level5' ? '🛟 Safety first' : '💡 Next time, try this'}</h4>${tipBlock(h.approach, h.lens, turn)}</article>`;
    }).join('');
    return `<div class="result-top"><p class="kicker">${escapeHTML(variant().name)}</p><h2>Scene complete 🎉</h2><p class="step-hint">Here is a review of this practice session.</p>${heartRow(mood(), 'big')}<p class="feel-note">${escapeHTML(name)} ended up feeling ${moodWord(mood())}</p>${moodLine()}</div>
      ${worst && !['level1','level2'].includes(worst.approach) ? `<section class="result-block tip-block"><h3>💡 Something to try next time</h3>${bullets(repairSuggestion(worst.approach, worst.lens))}</section>` : ''}
      <div class="sheet-actions">${other ? `<button class="next-btn" data-scenario="${other.id}">Next scene: ${escapeHTML(getVariant(other, stage, name).name)}</button>` : button('All scenes','library','next-btn')}${button('Replay this scene','replay','retry')}${other ? button('Exit to all scenes','library','retry') : ''}</div>
      <section class="types-row"><h3>📖 Round by round ${typesButton()}</h3>${typesPanel()}</section>${cards}
      ${disclaimer()}`;
  }
  function sceneTiles() {
    return SCENARIOS.filter(s => s.variants[stage]).map(s => {
      const v = getVariant(s, stage, name), meta = info(s);
      const done = journal.some(j => j.name === v.name && j.stage === STAGES[stage].label);
      return `<button class="scene-tile ${done ? 'done' : ''}" data-scenario="${s.id}"><span class="art art-${s.id}">${SCENE_EMOJI[s.id] || SCENE_ART[s.id]}</span><b>${escapeHTML(v.name)}</b><small>${escapeHTML(meta ? named(firstSentence(meta.summary)) : v.setting)}</small>${done ? '<em>Played</em>' : ''}</button>`;
    }).join('');
  }
  function render() {
    const phaseChanged = lastPhase !== G.phase;
    lastPhase = G.phase;
    panel.dataset.phase = G.phase;
    document.body.dataset.phase = G.phase;
    const inApp = !['title','create'].includes(G.phase);
    header.querySelector('.page-nav').hidden = ['title','welcome'].includes(G.phase);
    header.querySelector('[data-nav="exit"]').hidden = G.phase === 'library';
    document.body.toggleAttribute('data-nav', !header.querySelector('.page-nav').hidden);
    header.querySelector('.header-actions').hidden = !inApp;
    nav.setAttribute('aria-current', G.phase === 'library' ? 'page' : 'false');
    panel.hidden = !inApp || talking();
    if (custom.isCustom(G.phase)) panel.innerHTML = custom.html();
    // The child card: name, age and a big "dress up" button, shown on the home page and the scene list.
    const babyCard = () => `<div class="baby-card"><span class="baby-ava" aria-hidden="true">👶</span><div class="baby-id"><label for="characterName">Baby’s name</label><input id="characterName" maxlength="24" value="${escapeHTML(name)}" autocomplete="off"><small>${escapeHTML(stageInfo(stage).short)} · ${escapeHTML(stageInfo(stage).ages)} years</small></div>${button('👗 Change look','design','dress-btn')}</div>`;
    if (G.phase === 'welcome') panel.innerHTML = `
      <p class="cred"><span class="cred-rule" aria-hidden="true"></span><span>Harvard Graduate School of Education<small>Evidence-based parenting research project</small></span></p>
      <h1 class="w-title">First, make the baby<br>look like your child</h1>
      <label class="w-name" for="characterName"><span>What’s your baby’s name?</span><input id="characterName" maxlength="24" value="${store.get('baby-sim-name', '') ? escapeHTML(name) : ''}" autocomplete="off" placeholder="For example: Mia"></label>
      <button class="w-dress" data-action="design"><span class="w-dress-ico" aria-hidden="true">👗</span><b>Customize my baby</b><small>Skin · Face · Hair · Clothes</small></button>
      ${button('My baby is ready. Start practicing →','library','w-start')}`;
    if (G.phase === 'library') panel.innerHTML = `
      <h2>Choose a scene</h2><p class="step-hint">Pick your child’s age, then tap a scene to begin.</p>
      ${babyCard()}
      <p class="field-label">How old is your child?</p>
      <div class="age-toggle" role="tablist" aria-label="Child’s age">${AGES.map(id => { const s = stageInfo(id); return `<button role="tab" aria-selected="${id === stage}" data-age="${id}"><b>${escapeHTML(s.short)}</b><small>${escapeHTML(s.ages)} yrs</small></button>`; }).join('')}</div>
      <section class="lib-sec own">
        <p class="sec-title">Personalized practice</p>
        <button class="menu-btn own-btn" data-action="custom-start"><span class="mi" aria-hidden="true">📝</span><b>Practice with a real situation of your own</b><small>Describe something that really happened and get research-based analysis and suggestions</small></button>
      </section>
      <section class="lib-sec">
        <p class="sec-title">Everyday scenes</p>
        <div class="scene-grid">${sceneTiles()}</div>
      </section>
      ${basis(theoryTag('Scenes are built around developmental stages. Each stage has its own core task, and the same response can land differently at different ages.', ['erikson']))}
      <p class="fine lib-foot">Based on ${THEORY_IDS.length} verified research sources · ${button('See the research','research','text-button inline')} · ${button(soundOn ? 'Sound: on' : 'Sound: off','sound-toggle','text-button inline')} · <a class="text-button inline" href="../baby-sim-zh/" lang="zh-CN">中文版</a><br>An independent research project at the Harvard Graduate School of Education. For learning only.</p>`;
    if (G.phase === 'intro') panel.innerHTML = '';   // told in the dialogue box
    if (G.phase === 'choose') panel.innerHTML = `
      ${stepHead(2, 'How would you respond?', '', turnLimit > 1 ? ` · Round ${round + 1}` : '')}
      ${honestNote()}
      <p class="child-line"><span>${escapeHTML(name)}</span>${escapeHTML(speech())}</p>
      <div class="choices">${order.map((index,position) => `<button class="choice" data-choice="${index}"><b>${String.fromCharCode(65+position)}</b><span>${escapeHTML(choices()[index])}</span></button>`).join('')}</div>
      <div class="tray-links">${button('None of these? Write your own','custom','text-button')}</div>
      ${basis(theoryTag('The five options are written with reference to the MAPS parenting scale.', ['maps', 'baumrind']))}`;
    if (G.phase === 'react') {
      const entry = active();
      panel.innerHTML = `${stepHead(3, `${escapeHTML(name)}’s reaction`, `See how ${escapeHTML(name)} responds to what you said.`, ` · Round ${round + 1}`)}
        <p class="you-line"><span>You</span>${escapeHTML(entry.text)}</p>
        ${entry.reply ? `<p class="child-line reply"><span>${escapeHTML(name)}</span>${escapeHTML(entry.reply)}</p>` : ''}
        <p class="mood-row">${escapeHTML(name)}’s mood ${delta(moodAfter(round), mood())}</p>
        ${button('See the analysis →','analyze','next-btn')}
        ${basis(theoryTag('Reactions are based on parent–child interaction research: each adult response immediately shapes the child’s emotions and next behavior.', stage === 'infant' ? ['tronick', 'bowlby-ainsworth'] : ['tronick', 'patterson']))}`;
    }
    if (G.phase === 'analysis') panel.innerHTML = analysis();
    if (G.phase === 'summary') panel.innerHTML = summary();
    if (G.phase === 'journal') panel.innerHTML = `<h2>Memories</h2><p class="step-hint">${journal.length ? `Every moment you and ${escapeHTML(name)} have practiced is kept here, in this browser only.` : `No memories yet. Finish a scene and it will be saved here.`}</p>${journal.length ? journal.slice().reverse().map(j => `<article class="ex-card"><header><b>${escapeHTML(j.name)}</b><small>${escapeHTML(j.date)}</small></header>${j.question ? `<p class="fine">🙋 Question: ${escapeHTML(j.question)}</p>` : ''}${j.story ? `<p class="fine">📖 ${escapeHTML(j.story)}</p>` : ''}${j.turns.map(h => `<p class="ex-you"><span>${escapeHTML(styleName(h))}${h.aiEstimated ? ' · AI estimate' : ''}</span>${escapeHTML(h.text)}</p>${h.analysis?.betterResponse ? `<p class="fine">💡 A better way: ${escapeHTML(h.analysis.betterResponse)}</p>` : ''}${h.reason ? `<p class="fine">✍️ Your reasoning: ${escapeHTML(h.reason)}</p>` : ''}${h.tip ? `<p class="fine">📌 Remember: ${escapeHTML(h.tip)}</p>` : ''}`).join('')}</article>`).join('') : ''}<div class="sheet-actions">${button(journal.length ? 'Keep practicing' : 'Start practicing','library','next-btn')}${journal.length ? button('Download','download','retry') : ''}</div>`;
    if (G.phase === 'research') panel.innerHTML = `<h2>What this is based on</h2><p class="fine">An independent student project at the Harvard Graduate School of Education; not an official Harvard University product. For learning only — not a substitute for professional advice.</p><p>${stageNote}</p><p>The five response types come from a MAPS-based workbook. MAPS measures seven parenting practices; the five levels used here are an interpretation, not a clinical type. Baby and toddler examples adapt it for younger ages.</p><p>The hearts, reactions, and areas are written for reflection. They aren’t a test or a measurement.</p><ul class="source-list">${SOURCES.map(s => `<li><a href="${s.url}" target="_blank" rel="noopener">${s.title}</a></li>`).join('')}</ul><p><a href="research/parenting-development-review.md" target="_blank">Full literature review</a></p><div class="sheet-actions">${G.chosen && history[round] ? button('Back to the scene','back-analysis','next-btn') : button('All scenes','library','next-btn')}</div>`;
    panel.scrollTop = 0;
    if (phaseChanged) {
      const heading = panel.querySelector('h1,h2,button');
      if (heading) { if (!/BUTTON/.test(heading.tagName)) heading.tabIndex = -1; heading.focus({preventScroll:true}); }
    }
    if (custom.isCustom(G.phase)) custom.afterRender(phaseChanged);
    renderRecap(); renderTalk();
  }
  function renderCustom() {
    customOpen = true;
    panel.innerHTML = `${stepHead(2, 'Write your own', 'Type what you would say or do.')}${honestNote('write what you would really do')}<label for="customText">What would you say?</label><textarea id="customText" maxlength="500" placeholder="Your words or action"></textarea><p id="customNote" class="fine" role="status">AI will read what you write and show how ${escapeHTML(name)} might react.</p><div class="sheet-actions">${button('Say it','send','next-btn')}${button('Back','cancel','retry')}</div>`;
    document.getElementById('customText').focus();
  }
  // The parent only writes; the AI works out the type and the child's reaction.
  async function sendOwn() {
    const box = document.getElementById('customText'), note = document.getElementById('customNote'), send = panel.querySelector('[data-action="send"]');
    const text = box.value.trim();
    if (!text) { box.focus(); return; }
    box.readOnly = send.disabled = true; send.textContent = 'One moment…'; note.textContent = `${name} is listening…`;
    const here = () => box.isConnected && G.phase === 'choose';
    try {
      const r = await twice(opts => judgeOwnWords({ scene: story[round]?.summary || named(info()?.summary || variant().intro), childLine: speech(), text }, { stage, name }, opts), 5000, 6000);
      if (here()) choose(r.level - 1, text, r.reply);
    } catch {
      if (here()) choose(guessLevel(text), text, { guessed: true });
    }
  }
  // Answers normally take a few seconds, so give up on a stuck request early and ask once more
  const twice = async (ask, first = 14000, second = 12000) => { try { return await ask({ timeoutMs: first }); } catch { return ask({ timeoutMs: second }); } };
  const within = (job, ms) => Promise.race([job, new Promise((_, no) => setTimeout(() => no(new Error('too slow')), ms))]);
  // If the AI cannot be reached, the scene goes on with the built-in reactions and lines instead of stopping.
  const guessLevel = text => { const k = [/\b(hit|smack|spank|slap|beat)\b/i,/\b(stupid|dumb|clumsy|annoying|shut up|ashamed|embarrass\w*|bad (boy|girl|kid)|stop crying|why can.t you|what.s wrong with you|useless)\b/i,/\b(never mind|fine,? (then|take)|whatever|just this once|okay,? you can have)\b/i,/\b(together|let.s|you (feel|look|want|seem)|sad|upset|hard|help you|which one|do you want)\b/i].findIndex(p => p.test(text)); return k < 0 ? 1 : [4, 3, 2, 0][k]; };
  const builtInNext = () => ({ beats: [{ text: 'A little later…', mood: 'curious' }], speech: named(turns()[round + 1].speech), mood: 'sad', summary: `A little later, ${name} looks at you again.` });
  const writeNext = () => {
    const input = { scene: named(info()?.summary || variant().intro), onScreen: ON_SCREEN[selected.id] || '', last: round + 1 === turnLimit - 1,
      history: history.map(h => ({ prompt: h.prompt, text: h.text, reply: h.reply, level: STYLES.findIndex(s => s.id === h.approach) + 1 })) }, who = { stage, name };
    const job = twice(opts => makeNextRound(input, who, opts));
    job.catch(() => {});
    return job;
  };
  async function continueStory(btn) {
    const label = btn.textContent;
    btn.disabled = true; btn.textContent = 'The story continues…';
    const job = upcoming ||= writeNext();
    try {
      const next = await within(job, 14000).catch(() => builtInNext());
      if (job !== upcoming || G.phase !== 'analysis' || !btn.isConnected) return;
      upcoming = null; round++; story[round] = next;
      order = shuffle(); comparing = false; G.chosen = null;
      startTalk('choose', [...next.beats, { who: `${name}${stage === 'infant' ? ' signals' : ''}`, text: next.speech, mood: next.mood }]);
      G.phase = 'choose'; run(['jump', 11.6]); render();
    } catch {
      if (job === upcoming) upcoming = null;
      if (!btn.isConnected) return;
      btn.disabled = false; btn.textContent = label;
      if (!panel.querySelector('.story-note')) btn.closest('.sheet-actions').insertAdjacentHTML('beforebegin', '<p class="fine story-note" role="alert">The connection is slow and the next part isn’t ready yet. Please tap again.</p>');
    }
  }
  panel.oninput = event => {
    if (custom.isCustom(G.phase) && custom.onInput(event)) return;
    if (event.target.id === 'characterName') saveName(event.target.value);
  };
  panel.onchange = event => { if (custom.isCustom(G.phase) && custom.onChange(event)) return; if (event.target.id === 'characterName') render(); };
  panel.onclick = event => {
    const target = event.target.closest('button');
    if (!target || target.disabled) return;
    sound.click();
    if (target.dataset.types !== undefined) { toggleTypes(target); return; }
    if (custom.isCustom(G.phase) && custom.onClick(target)) return;
    if (target.dataset.action === 'custom-start') { custom.start(); return; }
    if (target.dataset.age) { stage = target.dataset.age; if (!selected.variants[stage]) selected = SCENARIOS.find(s => s.variants[stage]); decorate(); render(); panel.querySelector(`[data-age="${stage}"]`)?.focus(); return; }
    if (target.dataset.scenario) { start(target.dataset.scenario, target.dataset.stage || stage); return; }
    if (target.dataset.choice !== undefined) { choose(Number(target.dataset.choice)); return; }
    switch (target.dataset.action) {
      case 'library': library(); break;
      case 'welcome': welcome(); break;
      case 'research': G.phase = 'research'; render(); break;
      case 'sound-toggle': soundOn = sound.toggle(); render(); break;
      case 'back-analysis': G.phase = 'analysis'; render(); break;
      case 'design': designFrom = G.phase; G.phase = 'create'; run(['jump',clock.createAt]); render(); break;
      case 'replay': start(selected.id); break;
      case 'analyze': G.phase = 'analysis'; render(); break;
      case 'compare': comparing = true; render(); break;
      case 'compare-close': comparing = false; render(); break;
      case 'tip-next': tipIndex++; if (tipIndex >= TIPS.length) store.set(TIPS_KEY, '1'); render(); break;
      case 'next':
        if (G.phase !== 'analysis') break;
        if (round === turnLimit - 1) complete();
        else continueStory(target);
        break;
      case 'retry':
        if (G.phase !== 'analysis') break;
        reviseAnswer(); break;
      case 'custom': renderCustom(); break;
      case 'cancel': customOpen = false; render(); break;
      case 'send': sendOwn(); break;
      case 'download': {
        const blob = new Blob([JSON.stringify(journal,null,2)], {type:'application/json'});
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url; link.download = 'baby-sim-practice-journal.json'; link.click();
        setTimeout(() => URL.revokeObjectURL(url),1000);
        break;
      }
    }
  };
  header.onclick = event => {
    const target = event.target.closest('button,a');
    if (!target) return;
    event.preventDefault();
    if (target.classList.contains('brand')) return welcome();
    const where = target.dataset.nav;
    if (where === 'library') library();
    if (where === 'back') { sound.click(); goBack(); return; }
    if (where === 'exit') { sound.click(); library(); return; }
    if (where === 'journal') { if (G.phase !== 'journal') journalFrom = G.phase; G.phase = 'journal'; render(); }
    if (where === 'help') welcome();
    if (where === 'sound') { const on = sound.toggle(); soundBtn.innerHTML = on ? ICON.soundOn : ICON.soundOff; soundBtn.setAttribute('aria-label', on ? 'Turn sound off' : 'Turn sound on'); }
  };
  document.addEventListener('keydown', event => {
    if (talking()) return;
    if (G.phase === 'custom-choose' && !event.repeat && !event.metaKey && !event.ctrlKey && !event.altKey && !['INPUT','TEXTAREA','SELECT'].includes(event.target.tagName)) { const p = 'abcde'.indexOf(event.key.toLowerCase()); if (p >= 0) custom.chooseByKey(p); return; }
    if (G.phase !== 'choose' || customOpen || event.repeat || event.metaKey || event.ctrlKey || event.altKey || ['INPUT','TEXTAREA','SELECT'].includes(event.target.tagName)) return;
    const position = 'abcde'.indexOf(event.key.toLowerCase());
    if (position >= 0) choose(order[position]);
  });
  ui.startBtn.onclick = () => (designFrom === 'welcome' ? welcome() : library());
  document.getElementById('restartBtn').hidden = true;   // replaced by Exit in the header
  ui.startBtn.textContent = 'Done →';
  welcome();

  // Emotion targets for the 3D child. The page blends toward these each frame.
  const emo = { happy: 0, sad: 0, worried: 0, sob: 0, surprise: 0, comfort: 0, talk: 0, push: 0 };
  function targets(W) {
    const t = { happy: 0, sad: 0, worried: 0, sob: 0, surprise: 0, comfort: 0, talk: 0, push: 0 };
    if (['custom-choose','custom-react','custom-analysis'].includes(G.phase)) {
      const lv = custom.chosenLevel(), since = W - G.pickAt;
      if (!lv) { t.worried = 0.6; t.sad = 0.3; t.push = 0.2; return t; }
      if (lv === 1) { t.happy = 0.9; t.comfort = 1; } else if (lv === 2) { t.happy = 0.5; t.worried = 0.15; t.comfort = 0.7; }
      else if (lv === 3) { t.worried = 0.95; t.sad = 0.25; } else if (lv === 4) { t.sad = 0.85; t.worried = 0.3; t.surprise = since < 0.8 ? 0.6 : 0; }
      else { t.sad = 1; t.worried = 0.4; t.surprise = since < 1 ? 1 : 0; t.sob = ['infant','toddler'].includes(stage) ? 0.8 : 0.3; }
      t.push = 0.2; return t;
    }
    if (!['intro','choose','react','analysis'].includes(G.phase)) return t;
    const m = mood();
    t.sad = Math.max(0, Math.min(1, (45 - m) / 35)) * 0.8;
    t.happy = Math.max(0, Math.min(1, (m - 60) / 40)) * 0.6;
    t.worried = Math.max(0, 1 - Math.abs(m - 45) / 30) * 0.7;
    if (stage === 'infant' && m < 40) t.sob = Math.min(1, (40 - m) / 25);
    if (G.phase === 'intro') t.push = Math.min(1, (W - introAt) / 6) * 0.35;
    if (G.phase === 'choose') t.push = 0.2;
    const level = active()?.approach;
    if (['react','analysis'].includes(G.phase) && level) {
      const since = W - G.pickAt;
      if (level === 'level1') { t.happy = 0.9; t.sad = 0; t.worried = 0; t.sob = 0; t.comfort = 1; }
      if (level === 'level2') { t.happy = 0.5; t.sad = 0; t.worried = 0.15; t.sob = 0; t.comfort = 0.7; }
      if (level === 'level3') { t.worried = 0.95; t.happy = 0; t.sad = 0.25; }
      if (level === 'level4') { t.sad = 0.85; t.happy = 0; t.worried = 0.3; t.surprise = since < 0.8 ? 0.6 : 0; }
      if (level === 'level5') { t.sad = 1; t.happy = 0; t.worried = 0.4; t.surprise = since < 1 ? 1 : 0; t.sob = stage === 'infant' || stage === 'toddler' ? 0.8 : 0.3; }
      t.push = G.phase === 'react' ? 0.3 : 0.15;
    }
    const sinceReply = W - replyAt;
    if (G.phase === 'react' && stage !== 'infant' && sinceReply > 0 && sinceReply < 2.6) t.talk = 1;
    return t;
  }
  let hudKey = '';
  return {
    library,
    getName: () => name,
    setName: value => { saveName(value); },
    place: () => G.phase.startsWith('custom-') ? custom.place() : '',
    art: () => G.phase.startsWith('custom-') ? custom.art() : null,
    // Smoothed emotion weights for the 3D child, or null outside a scene.
    emotion(W, dt) {
      const t = targets(W);
      const k = 1 - Math.exp(-dt * 3);
      for (const key in emo) emo[key] += (t[key] - emo[key]) * k;
      return ['intro','choose','react','analysis','custom-choose','custom-react','custom-analysis'].includes(G.phase) ? { ...emo, scene: G.phase.startsWith('custom-') ? 'own' : selected.id, ...(talking() ? { mood: talk.lines[talk.i].mood, say: talk.lines[talk.i].who && stage !== 'infant' ? talk.lines[talk.i].text : '' } : {}) } : null;
    },
    update(t,W) {
      if (lastPhase !== G.phase) render();
      show(ui.title,G.phase === 'title');
      show(ui.creator,G.phase === 'create');
      if (G.phase === 'create') clock.renderCreator();
      show(ui.chapter,false);
      const inScene = ['intro','choose','react','analysis'].includes(G.phase);
      hud.hidden = !inScene;
      const key = inScene ? `${variant().name}|${round}|${turnLimit}|${mood()}|${name}` : '';
      if (inScene && key !== hudKey) hud.innerHTML = `<div class="hud-scene"><b>${escapeHTML(variant().name)}</b><span class="dots">${Array.from({length: turnLimit}, (_, i) => `<i class="${i < round ? 'done' : i === round ? 'now' : ''}"></i>`).join('')}</span></div>
        <div class="plate"><div class="hex"><b>${hearts(mood())}</b><small>Mood</small></div><div class="plate-txt"><b>${escapeHTML(name)}</b><small>${escapeHTML(stageInfo(stage).short)} · ${escapeHTML(lens().title.split(' vs')[0])} stage</small>${heartRow(mood())}</div></div>`;
      hudKey = key;
      // Speech bubble over the child: their line while choosing, their reply after a response.
      const reply = active()?.reply;
      fitRecap();
      const bubbleText = talking() ? '' : G.phase === 'custom-choose' && !custom.writing() ? custom.childLine() : G.phase === 'choose' && !customOpen ? speech() : G.phase === 'react' && reply && W > replyAt ? reply : '';
      show(ui.bubble, !!bubbleText);
      if (bubbleText && ui.bubble.textContent !== bubbleText) ui.bubble.textContent = bubbleText;
      // Your words as a second bubble, then a +/- burst once the child reacts.
      const youText = G.phase === 'react' ? active()?.text || '' : '';
      youBubble.classList.toggle('show', !!youText);
      if (youText && youBubble.dataset.t !== youText) { youBubble.dataset.t = youText; youBubble.innerHTML = `<small>You</small><span class="said-text">${escapeHTML(youText)}</span>`; }
      if (G.phase === 'react' && W > replyAt && burstShownFor !== history.length) {
        burstShownFor = history.length;
        const d = hearts(moodAfter(round + 1)) - hearts(moodAfter(round));
        burst.className = d > 0 ? 'up' : d < 0 ? 'down' : 'same';
        burst.innerHTML = d > 0 ? `+${d} ${ICON.heart}` : d < 0 ? `${d} ${ICON.heart}` : 'No change';
        burst.style.animation = 'none'; burst.offsetWidth; burst.style.animation = '';
        burst.classList.add('go');
      }
      if (G.phase !== 'react') burst.classList.remove('go');
      props.visible = ['intro','choose','react','analysis'].includes(G.phase) && selected.id !== 'tower';
      blocks.forEach(block => { block.visible = ['intro','choose','react','analysis'].includes(G.phase) && selected.id === 'tower'; });
      if (selected.id === 'milk' && props.visible && ['react','analysis'].includes(G.phase) && ['level1','level2'].includes(active()?.approach)) props.children.at(-1).scale.setScalar(Math.max(.15,1-(W-G.pickAt)*.15));
      else if (selected.id === 'milk' && props.children.length) props.children.at(-1).scale.setScalar(1);
    } };
}

// "我的真实情境": learn, then practise.
// 1) The parent describes a real moment and how they actually responded (3 short steps).
// 2) The AI analyzes that response and gives 2–3 better ones, each with the reason and a citation
//    from the verified theory library.
// 3) A similar practice case: the parent picks a response, explains why, and gets feedback
//    on whether the reasoning used what they just learned.
import { STAGES, STYLES, LENSES, getLens } from './parenting-model.js';
import { validateIntake, wordingNudges, analyzeOwnResponse, makePractice, judgePractice, ConfigMissingError } from './custom-scenario.js?v=1798042240';
import { getTheory, formatReference, THEORY_IDS } from './theory-library.js';
import { theoryTag } from './evidence.js';
import { pron, follow } from './pronoun.js';
import { bullets, typesButton, typesPanel, lead, basis, honestNote } from './analysis-parts.js?v=1798042240';
import { knownPlace } from './places.js';
import { readScene, drawPlace, drawThing } from './scene-art.js?v=1798042240';

const escapeHTML = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const DRAFT_KEY = 'baby-sim-custom-draft-zh';
const DIRECTION = { supported:{label:'有帮助',position:82,arrow:'↑'}, mixed:{label:'一般',position:50,arrow:'↔'}, strained:{label:'受影响',position:24,arrow:'↓'}, safety:{label:'有安全风险',position:10,arrow:'↓'} };
const FOOTER = '<p class="practice-note custom-footer">建议由 AI 根据研究生成，仅供参考；担心安全时，请找专业人士。</p>';
const SUPPORT = `<div class="safety-panel" role="alert"><b>先确保安全</b><p>如果有人正处在危险中，请马上拨打紧急电话。</p><ul><li><b>中国大陆：</b>紧急情况拨 <a href="tel:110">110</a> / <a href="tel:120">120</a>；心理援助热线 <a href="tel:12356">12356</a></li><li><b>美国儿童保护热线 Childhelp：</b>电话或短信 <a href="tel:18004224453">1-800-422-4453</a>（24 小时）</li><li><b>美国危机热线：</b>电话或短信 <a href="tel:988">988</a>（24 小时）；紧急情况拨 911</li><li>觉得自己快控制不住了？先把孩子放在安全的地方，走开几分钟，给信任的人打个电话。</li></ul></div>`;
// Editable example situations, one per age stage, so a parent can press Continue without typing.
export const PRESETS = {
  infant: { who:'就我们俩', where:'在家，宝宝的房间', when:'睡觉时间，很累，今天午觉很短', what:'我把宝宝放进小床，走到门口。没几秒宝宝就大哭，身子使劲往后仰。一抱就不哭，一放下又哭。现在她边哭边朝我伸手。', whyChild:'累了、想要我陪', whyParent:'累坏了、担心', parentDid:'我站在门口叹了口气，说：“又来了。”然后没过去。', question:'宝宝睡前哭，我怎么回应才不算忽视，又不会养成我坚持不了的习惯？' },
  toddler: { who:'旁边有陌生人', where:'超市收银台', when:'刚从托班接回来，饿了', what:'排队结账时，孩子抓起一根巧克力棒。我说“今天不买”，放了回去。她一下躺在地上，蹬着腿尖叫：“我的！我就要！”旁边的人都看过来。', whyChild:'累了、饿了', whyParent:'尴尬、赶时间', parentDid:'我说：“快起来！别人都在看你呢。”', question:'那一刻我该怎么说，才能让她平静下来，又坚持不买？' },
  preschool: { who:'兄弟姐妹', where:'在家，客厅', when:'周末上午', what:'4 岁的孩子在搭积木塔，弟弟一下给碰倒了。她大喊“我讨厌你！”，推了弟弟一把，弟弟摔在地毯上哭了。她攥着拳头站在旁边喊：“是他弄坏的！”', whyChild:'受挫了', whyParent:'担心、生气', parentDid:'我大声说：“不许推人！回你房间去！”', question:'怎么制止推人，又让她知道我懂她有多难过？' },
  school: { who:'就我们俩', where:'在家，厨房', when:'放学后，我刚下班到家', what:'9 岁的孩子拿给我一张 58 分的数学卷子。我问怎么回事，她把卷子往桌上一扔：“我就是数学笨，努力有什么用？”说完转过身去。', whyChild:'不好意思、怕我失望', whyParent:'失望、担心', parentDid:'我说：“你要是真复习了，怎么会考成这样？”', question:'考砸了怎么跟她聊，她才会继续努力，而不是放弃？' },
  teen: { who:'兄弟姐妹', where:'在家，孩子卧室门口', when:'上学日晚上 11:30', what:'我们约好 10:30 手机关机。11:30 我看到门缝里还亮着，15 岁的孩子在跟朋友发消息。我让她把手机收起来，她头都没抬：“你从来不信任我。别人都能玩。别管我！”接着打字。', whyChild:'想自己做主', whyParent:'烦躁、担心她睡不够', parentDid:'我说：“现在把手机给我，不然没收一个星期。”', question:'怎么守住手机约定，又不伤感情，也不用每晚吵一架？' },
};
// Three short screens: the situation, what happened, and how the parent actually responded.
const STEPS = [
  { w:'基本情况', tag:['情境会影响孩子的表现：同样的行为，在不同年龄、不同场合，意义可能完全不同。', ['erikson']], title:'当时是什么情况？', hint:'点选符合的选项，没有合适的再自己写。', fields:[
    { id:'where', label:'在哪里？', line:true, placeholder:'或者写下地点', chips:['在家','超市','车上','接孩子放学','餐厅','游乐场'] },
    { id:'when', label:'什么时候？', line:true, placeholder:'或者写下时间', chips:['早上出门前','放学后','晚饭时','睡前','累了','饿了','赶时间'] },
    { id:'who', label:'还有谁在场？', line:true, placeholder:'或者写下是谁', chips:['就我们俩','兄弟姐妹','另一半','爷爷奶奶','旁边有陌生人'] }] },
  { w:'发生了什么', tag:['先如实描述孩子的言行，再推测感受：这是“情绪辅导”的第一步，也能让分析更客观。', ['gottman']], title:'孩子当时怎么了？', hint:'按顺序写，写到孩子最后那句话或那个动作为止。你怎么回应的，下一步再写。', fields:[
    { id:'what', label:'经过（最好写下原话）', big:true, placeholder:'比如：我说“今天不买”，把糖放回去。她一下躺在地上尖叫“我的！我就要！”' },
    { id:'whyChild', label:'{name}当时可能……（可选）', chipsOnly:true, chips:['累了','饿了','受挫了','想自己做主','不好意思','害怕','想要关注'] },
    { id:'whyParent', label:'你当时……（可选）', chipsOnly:true, chips:['压力大','尴尬','生气','担心','赶时间','累坏了'] }] },
  { w:'你的回应', tag:['你的回应会按 MAPS 多维养育量表的五个层级分析，并对照这个年龄的发展任务。', ['maps', 'erikson']], title:'你当时是怎么回应的？', hint:'照实写你说的话、做的事。这里不打分，分析就针对这一句。', fields:[
    { id:'parentDid', label:'你说了什么、做了什么', placeholder:'比如：我说“快起来！别人都在看你呢。”' },
    { id:'question', label:'你最想知道什么？（可选）', placeholder:'比如：怎么说她才会平静下来？', set:true, chips:['那一刻我具体该说什么？','怎么坚持规矩，又不让孩子崩溃？','我自己火上来时怎么冷静？','事后怎么修复关系？'] }] },
];
follow(PRESETS, STEPS);
const STEP_REQUIRED = { 1:['what'], 2:['parentDid'] };
// Retry once on a timeout or a temporary Gemini 5xx ("high demand"); both usually clear within seconds.
const withRetry = async fn => { try { return await fn({ timeoutMs: 45000 }); } catch (e) { if (!e?.timeout && !(e?.status >= 500)) throw e; if (!e?.timeout) await new Promise(r => setTimeout(r, 2500)); return fn({ timeoutMs: 50000 }); } };
const shuffle = () => { const r = [0,1,2,3,4]; for (let i = 4; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [r[i], r[j]] = [r[j], r[i]]; } return r; };

// now(): the scene clock; onPick(level): optional custom reaction animation (defaults to timeline jumps).
const ROOMS = ['room', 'kitchen', 'bath', 'hall'], BEDTIME = /睡觉|睡前|午睡|哄睡|半夜/;
export function createCustomMode({ G, run, getStage, setStage, getName, setName, addJournal, rerender, now = () => performance.now() / 1000, onPick = null, talk = null }) {
  let intake = {};
  try { intake = JSON.parse(sessionStorage.getItem(DRAFT_KEY) || '{}') || {}; } catch { intake = {}; }
  // presetStage is set while the fields still hold an untouched example, so changing age swaps the example.
  let presetStage = null;
  const loadPreset = () => { intake = { ...PRESETS[getStage()] }; presetStage = getStage(); saveDraft(); };
  // Still this age's example word for word (whichever pronoun it was filled in with)
  const same = v => String(v || '').replaceAll('她', '他');
  const untouched = () => { const p = PRESETS[getStage()]; return Object.keys({ ...p, ...intake }).every(k => same(p[k]) === same(intake[k])); };
  const isEmpty = () => !Object.values(intake).some(v => String(v || '').trim());
  let errors = {};
  let step = 0;
  let analysis = null;
  let choice = null;       // the parent's own response, analyzed
  let practice = null;     // the current practice case
  let practicePick = null; // { level, text } picked in the practice case
  let reason = '';         // why the parent picked it
  let feedback = null;
  let pastPractice = [];   // situations already used, so the next case is different
  let order = shuffle();
  let saved = false;
  let message = '';
  let token = 0;
  let retryAction = null;

  const stage = () => getStage();
  const name = () => getName();
  const lens = () => LENSES[getLens(stage())];
  const ctx = () => ({ stage: stage(), name: name() });
  const btn = (text, action, css = 'retry', extra = '') => `<button class="${css}" data-action="${action}" ${extra}>${text}</button>`;
  const saveDraft = () => { try { sessionStorage.setItem(DRAFT_KEY, JSON.stringify(intake)); } catch {} };
  const go = phase => { G.phase = phase; rerender(); };

  const focusFirst = () => setTimeout(() => document.querySelector('#practice textarea[data-field]')?.focus(), 0);
  // Questions picked or typed without "?" get one, rather than an error.
  const tidyQuestion = () => { const q = String(intake.question || '').trim(); if (q && !/[?？]$/.test(q)) { intake.question = `${q.replace(/[.!。！，,]+$/, '')}？`; saveDraft(); } };
  function friendly(error) {
    if (error instanceof ConfigMissingError || error?.name === 'ConfigMissingError') return 'AI 还没连上。需要在 gemini-config.js 里填 Gemini 密钥，或在 app-config.js 里设置 geminiProxyUrl（见 worker/README.md）。';
    return error?.message || '连接 AI 时出了点问题，再试一次吧。';
  }

  // ---------- screens ----------
  function nudgeHTML() {
    const nudges = wordingNudges(intake);
    if (!nudges.length) return '';
    const seen = new Set();
    const items = nudges.filter(n => !seen.has(n.word.toLowerCase()) && seen.add(n.word.toLowerCase())).slice(0, 4);
    return `<div class="wording-nudge" role="status"><b>换个说法试试</b><p>${items.map(n => `“${escapeHTML(n.word)}”`).join('、')}是评判，不是经过。${escapeHTML(items[0].suggestion)}</p><small>不改也能继续。</small></div>`;
  }
  function chipsHTML(f) {
    if (!f.chips) return '';
    const value = String(intake[f.id] || '').toLowerCase();
    return `<div class="chip-row" role="group" aria-label="快捷选项">${f.chips.map(c => `<button type="button" class="chip ${value.includes(c.toLowerCase()) ? 'on' : ''}" data-chip="${escapeHTML(c)}" data-chip-field="${f.id}" ${f.set ? 'data-chip-set="1"' : ''}>${escapeHTML(c)}</button>`).join('')}</div>`;
  }
  const named = text => String(text || '').replaceAll('{name}', name());
  function fieldHTML(f) {
    const value = intake[f.id] || '';
    const err = errors[f.id];
    const label = `<label for="cf-${f.id}">${escapeHTML(named(f.label))}</label>`;
    if (f.chipsOnly) return `<div class="intake-field compact">${label.replace('<label for', '<span data-for').replace('</label>', '</span>')}${chipsHTML(f)}</div>`;
    const attrs = `id="cf-${f.id}" data-field="${f.id}" maxlength="1200" placeholder="${escapeHTML(named(f.placeholder))}" ${err ? 'aria-invalid="true"' : ''}`;
    const input = f.line ? `<input ${attrs} value="${escapeHTML(value)}" autocomplete="off">` : `<textarea ${attrs} rows="${f.big ? 6 : 2}">${escapeHTML(value)}</textarea>`;
    return `<div class="intake-field ${f.line ? 'compact' : ''}">${label}${chipsHTML(f)}${input}${err ? `<p class="field-error">${escapeHTML(err)}</p>` : ''}</div>`;
  }
  function intakeHTML() {
    const S = STEPS[step];
    const progress = `<ol class="w-steps" aria-label="进度">${STEPS.map((x, i) => `<li class="${i < step ? 'done' : i === step ? 'now' : ''}"><button type="button" data-step="${i}" ${i > step ? 'disabled' : ''} aria-label="第 ${i + 1} 步：${escapeHTML(x.w)}">${escapeHTML(x.w)}</button></li>`).join('')}</ol>`;
    const identity = step === 0 ? `<div class="identity-controls custom-identity"><div><label for="cName">孩子的名字</label><input id="cName" maxlength="24" value="${escapeHTML(name())}" autocomplete="off"></div><div><label for="cStage">年龄</label><select id="cStage">${Object.entries(STAGES).map(([id,s]) => `<option value="${id}" ${id === stage() ? 'selected' : ''}>${s.label}</option>`).join('')}</select></div></div>` : '';
    const preset = step === 0 ? `<div class="preset-bar">${presetStage ? `<span>已填好一个例子，可以直接改，或${btn('直接用这个例子练习','c-quick','text-button inline')}</span>${btn('清空','c-clear','text-button')}` : `<span>不知道怎么写？</span>${btn('填入例子','c-preset','text-button')}`}</div>` : '';
    const last = step === STEPS.length - 1;
    return `<div class="eyebrow">第 ${step + 1} 步（共 ${STEPS.length} 步）· ${escapeHTML(S.w)}</div>${progress}
      <h2>${escapeHTML(named(S.title))}</h2>${S.hint ? `<p class="field-hint step-hint">${escapeHTML(named(S.hint))}</p>` : ''}
      ${step >= 1 ? honestNote('写') : ''}
      ${preset}${identity}${S.fields.map(fieldHTML).join('')}
      ${step === 1 ? `<div id="nudgeBox">${nudgeHTML()}</div>` : ''}
      ${S.tag ? basis(theoryTag(S.tag[0], S.tag[1])) : ''}
      <div class="step-nav">${step ? btn('← 上一步','c-back') : btn('取消','library')}${btn(last ? '开始练习 →' : '下一步 →', last ? 'c-submit' : 'c-next', 'next-btn')}</div>${step === 0 ? FOOTER : ''}`;
  }
  const LOADING = {
    'custom-loading': ['正在分析你的回应……', `正在对照 ${THEORY_IDS.length} 篇核对过的研究文献，评估你的回应对孩子发展的影响，并给出更好的说法。大约 10–20 秒。`],
    'custom-practice-loading': ['正在出一道练习题……', '还是在你写的那个地方，换一件相似的事：在新情境里练习，才能真正掌握。'],
    'custom-feedback-loading': ['正在看你的答案……', '会分别评估你选的回应和你写的理由，看是否用上了刚学到的原则。'],
  };
  function loadingHTML() {
    const [title, text] = LOADING[G.phase] || LOADING['custom-loading'];
    return `<div class="eyebrow">请稍等</div><h2>${title}</h2><div class="ai-loading" aria-live="polite"><span></span><span></span><span></span></div><p class="scene-context">${text}</p>${btn('取消','c-cancel','text-button')}`;
  }
  // Practice, step 1: a similar case and five responses (keys A–E also work).
  function practiceHTML() {
    const pr = practice;
    return `<div class="eyebrow">练习题 · 第 1 步（共 2 步）</div><h2>换一件事，试试刚学的</h2>
      <p class="field-hint step-hint">选一个你觉得最好的回应。下一步要写为什么。</p>
      ${order.map((i, pos) => `<button class="opt dialogue-choice" data-cchoice="${i}"><b>${String.fromCharCode(65 + pos)}</b><span>${escapeHTML(pr.options[i].text)}</span></button>`).join('')}
      ${basis(theoryTag('在新情境中练习并获得即时反馈，能增强家长的自我效能感：相信自己下次也做得到。', ['bandura']))}`;
  }
  // Practice, step 2: say why.
  function whyHTML() {
    return `<div class="eyebrow">练习题 · 第 2 步（共 2 步）</div><h2>你为什么选这个？</h2>
      <p class="field-hint step-hint">用一两句话说说理由。想想刚才学到的：孩子需要什么？这句话能帮到${pron()}什么？</p>
      <div class="confirm-line"><div class="confirm-head"><small>你选的回应</small>${btn('重新选','c-repick','text-button')}</div><p>${escapeHTML(practicePick.text)}</p></div>
      <label for="cReason" class="field-label">我的理由</label><textarea id="cReason" rows="4" maxlength="500" placeholder="比如：先说出${pron()}的感受，${pron()}才听得进规矩。">${escapeHTML(reason)}</textarea>
      <div class="step-nav">${btn('← 返回','c-repick')}${btn('提交，看反馈 →','c-submit-why','next-btn')}</div>
      ${basis(theoryTag('把想法用语言说出来，能帮助把刚学到的做法内化成自己的原则，下次遇到新情况也能用上。', ['vygotsky']))}`;
  }
  // Practice result: feedback on the choice and on the reasoning.
  function feedbackHTML() {
    const f = feedback, style = STYLES[practicePick.level - 1], best = practice.options.find(o => o.level === 1);
    const applied = { yes: ['👏 用上了刚学的', 'good'], partly: ['👍 用上了一部分', 'mixed'], no: ['💡 还可以再想想', 'bad'] }[f.applied];
    return `<div class="head-row"><div class="eyebrow">练习题 · 反馈</div>${btn('✏️ 修改我的场景','c-edit','edit-top')}</div><h2>你的答案</h2>
      <section class="result-block"><h3>🏷️ 你选的回应 ${typesButton()}</h3>${typesPanel(style.id)}<div class="type-row"><span class="stylepill" style="--pill:${style.color}">${escapeHTML(style.name)}</span></div><p>${escapeHTML(practicePick.text)}</p>${bullets(escapeHTML(f.choiceFeedback))}
        ${practicePick.level !== 1 && best ? `<p class="better-pick"><b>最好的选项是：</b>${escapeHTML(best.text)}</p>` : ''}</section>
      <section class="result-block"><h3>✍️ 你的理由</h3><p class="reason-quote">“${escapeHTML(reason || '（没有写）')}”</p><p><span class="applied ${applied[1]}">${applied[0]}</span></p>${bullets(escapeHTML(f.reasonFeedback))}${citeInline(f.theoryId)}</section>
      <section class="result-block tip-block"><h3>📌 记住这一点</h3><p>${escapeHTML(f.tip)}</p></section>
      <div class="analysis-actions">${btn(f.saved ? '已存进回忆 ✓' : '存进回忆','c-save-practice','next-btn', f.saved ? 'disabled' : '')}${btn('再练一题 →','c-practice','retry')}${btn('回到分析','c-back-analysis')}${btn('退出，回到场景列表','library','retry')}</div>`;
  }
  // Inline evidence: the research that backs a point sits right under it, with the finding and a link.
  function citeInline(id) {
    const t = id && getTheory(id);
    if (!t) return '';
    const shortAuthor = t.author.split(/,|&| and /)[0].trim().split(' ').pop() + (/,|&| and /.test(t.author) ? ' 等' : '');
    const finding = t.quote
      ? (t.quoteZh
        ? `“${escapeHTML(t.quoteZh)}”<small class="cite-original">原文：“${escapeHTML(t.quote)}”${t.quoteSource ? `（${escapeHTML(t.quoteSource)}）` : ''}</small>`
        : `“${escapeHTML(t.quote)}”${t.quoteSource ? ` <small>（${escapeHTML(t.quoteSource)}）</small>` : ''}`)
      : `${escapeHTML(t.keyIdea)} <small>（意译）</small>`;
    return `<details class="cite-inline"><summary class="cite-who">📚 依据：${escapeHTML(shortAuthor)} (${escapeHTML(t.year)})</summary><span class="cite-finding">${finding}</span><a href="${escapeHTML(t.url)}" target="_blank" rel="noopener" aria-label="来源：${escapeHTML(t.author)} ${escapeHTML(t.year)}">${escapeHTML(t.publication || t.title)} ↗</a></details>`;
  }
  function analysisHTML() {
    const a = analysis;
    const style = STYLES[a.level - 1];
    const L = lens();
    const n = escapeHTML(name());
    const factorOf = id => L.factors.find(x => x.id === id);
    const points = a.points?.length ? a.points : [{ text: a.why, theoryId: a.theories?.[0]?.id }];
    const better = a.betterResponses?.length ? a.betterResponses : [{ text: a.betterResponse, why: '', theoryId: null }];
    const cited = [...new Set([...points, ...better].map(x => x.theoryId).concat(a.answer ? a.answerTheoryId : null).filter(id => id && getTheory(id)))];
    const rows = (a.factors || []).map(f => ({ f, factor: factorOf(f.id), d: DIRECTION[f.direction] || DIRECTION.mixed })).filter(r => r.factor);
    const table = `<table class="glance-table"><thead><tr><th scope="col">方面</th><th scope="col">影响</th><th scope="col">具体来说</th></tr></thead><tbody>
      <tr class="overall"><th scope="row">整体类型</th><td><span class="stylepill" style="--pill:${style.color}">${escapeHTML(style.name)}</span></td><td>${escapeHTML(a.verdict)}</td></tr>
      ${rows.map(({ f, factor, d }) => `<tr class="${f.direction}"><th scope="row">${escapeHTML(factor.name)}<small>${escapeHTML(factor.domain)}</small></th><td><span class="effect ${f.direction}">${d.arrow} ${d.label}</span></td><td>${escapeHTML(f.note || factor.focus)}</td></tr>`).join('')}</tbody></table>`;
    const point = pt => {
      const factor = factorOf(pt.factorId);
      const row = factor ? rows.find(r => r.f.id === pt.factorId) : null;
      return `<div class="evidence-point"><p class="plain-guide your-words">${pt.quote ? `你说：<b>“${escapeHTML(pt.quote)}”</b>` : '<b>你的整体回应</b>'}${factor ? `<span class="row-tag ${row?.f.direction || ''}">${row ? (DIRECTION[row.f.direction] || DIRECTION.mixed).arrow + ' ' : ''}${escapeHTML(factor.name)}</span>` : ''}</p>${bullets(escapeHTML(pt.text))}${citeInline(pt.theoryId)}</div>`;
    };
    return `<div class="analysis-heading"><div class="head-row"><div class="eyebrow">结果 · 分析你的回应</div>${btn('✏️ 修改我的场景','c-edit','edit-top')}</div><h2>你的回应怎么样？</h2>${lead([['📊', `你的回应对${n}有<b>什么影响</b>`], ['💬', '有哪些<b>更好的说法</b>'], ['✏️', '最后<b>练一题</b>，巩固一下']])}</div>
      ${a.safety !== 'none' || a.level === 5 ? SUPPORT + (a.safetyNote ? `<p class="scene-context">${escapeHTML(a.safetyNote)}</p>` : '') : ''}
      <div class="fb-row fb-child"><div class="ava">🧸</div><div><span class="who">${n}${stage() === 'infant' ? '的信号' : '说'}</span><div class="line">${escapeHTML(a.childLine)}</div></div></div>
      <div class="fb-row fb-you"><div class="ava">你</div><div><span class="who">你当时的回应</span><div class="line">${escapeHTML(choice.text)}</div></div></div>
      <section class="evidence-block glance"><h3>📊 一眼看懂 ${typesButton()}</h3>${typesPanel(style.id)}<p class="plain-guide">这句话对${n}有什么影响？<b>↑</b> 是有帮助，<b>↓</b> 是要改一改的地方。</p>${table}</section>
      <section class="evidence-block"><h3>💭 ${n}心里可能${stage() === 'infant' ? '是什么感受' : '在想什么'}</h3><p class="perspective">“${escapeHTML(String(a.perspective).replace(/^[“「"]+|[”」"]+$/g, ""))}”</p><p class="practice-note">这是想象，不是预测。</p></section>
      <section class="evidence-block"><h3>🔍 逐句看你的话</h3>${points.map(point).join('')}</section>
      <section class="evidence-block better-way"><h3>💬 ${a.level === 1 ? '做得很好，还可以这样说' : '更好的说法'} <small class="h-note">有研究支持</small></h3><p class="field-hint">同一个时刻，可以这样回应。每一种都写了为什么有用。</p>
        ${better.map((b, i) => `<div class="better-item"><span class="better-no">${i === 0 ? '最推荐' : `说法 ${i + 1}`}</span><blockquote>${escapeHTML(b.text)}</blockquote>${b.why ? `<p class="why-label"><b>✅ 为什么有用</b></p>${bullets(escapeHTML(b.why))}` : ''}${citeInline(b.theoryId)}</div>`).join('')}</section>
      ${a.answer ? `<section class="evidence-block answer-box"><h3>🙋 回答你的问题</h3><p class="answer-q">${escapeHTML(intake.question)}</p>${bullets(escapeHTML(a.answer))}${citeInline(a.answerTheoryId)}</section>` : ''}
      <section class="practice-cta"><h3>✏️ 学完了，来练一题</h3><p>我们会出一个和你相似的新场景。你选一个回应，再说说为什么。</p>${btn('做一道练习题 →','c-practice','next-btn')}</section>
      <details class="factor-details references"><summary>📚 参考文献（${cited.length}）</summary>${theoryTag(`分析框架：MAPS 五级回应 × ${escapeHTML(lens().title)}。每条结论下方都标注了出处，引文逐字核对过原文。`, ['maps', 'erikson'])}<p class="practice-note">引用都来自核对过的资料库，AI 只负责解释怎么用到你的情况。引号里的原文都逐字核对过，中文是译文。</p><ol>${cited.map(id => { const t = getTheory(id); return `<li>${escapeHTML(formatReference(t))} <a href="${escapeHTML(t.url)}" target="_blank" rel="noopener">链接</a></li>`; }).join('')}</ol></details>
      ${FOOTER}
      <div class="analysis-actions">${btn(saved ? '已存进回忆 ✓' : '存进回忆','c-save','retry', saved ? 'disabled' : '')}${btn('🔄 重新填写','c-new','retry')}</div>`;
  }
  function errorHTML() {
    return `<div class="eyebrow">出错了</div><h2>没能完成，再试一次吧</h2><p class="field-error" role="alert">${escapeHTML(message)}</p><div class="custom-actions">${retryAction ? btn('再试一次','c-again','next-btn') : ''}${btn('修改情况','c-edit')}${btn('回到场景列表','library','text-button')}</div>`;
  }

  // ---------- actions ----------
  async function runAI(loadingPhase, task, done) {
    const my = ++token;
    go(loadingPhase);
    try {
      const result = await withRetry(task);
      if (my !== token) return;
      done(result);
    } catch (error) {
      if (my !== token) return;
      message = friendly(error); go('custom-error');
    }
  }
  // Scenery for this scenario, prepared while the analysis runs. Anything that fails is simply left out.
  const sceneKey = () => [intake.where, intake.when, intake.what].map(v => String(v || '').trim()).join('|');
  let scenery = null;
  const sceneryNow = () => (scenery?.key === sceneKey() ? scenery : null);
  async function prepareScenery() {
    if (sceneryNow()) return;
    const mine = scenery = { key: sceneKey(), place: null, bg: '', things: [], names: [] };
    try {
      const seen = await readScene(intake);
      mine.place = seen.place; mine.names = seen.things.map(t => t.name);
      if (seen.placeName) drawPlace(seen.placeName).then(url => { mine.bg = url; }).catch(() => {});
      seen.things.forEach((t, i) => drawThing(t.name).then(pic => { mine.things = [...mine.things, { ...pic, size: t.size, slot: i }]; }).catch(() => {}));
    } catch { if (scenery === mine && !mine.place) scenery = null; }   // may be tried again
  }
  function requestAnalysis() {
    tidyQuestion();
    prepareScenery();
    analysis = null; saved = false; practice = null; feedback = null; pastPractice = [];
    choice = { text: String(intake.parentDid || '').trim(), level: null };
    retryAction = requestAnalysis;
    runAI('custom-loading', opts => analyzeOwnResponse(intake, ctx(), opts), result => {
      analysis = result;
      const lvl = result.level;
      G.chosen = { style: lvl <= 2 ? 'warm' : 'dis' }; G.pickAt = now();
      if (onPick) onPick(lvl); else run(['jump', 11.6]);
      go('custom-analysis');
    });
  }
  function requestPractice() {
    practicePick = null; reason = ''; feedback = null;
    retryAction = requestPractice;
    runAI('custom-practice-loading', opts => makePractice(intake, { ...analysis, things: sceneryNow()?.names || [] }, ctx(), pastPractice, opts), result => {
      practice = result; pastPractice.push(result.situation); order = shuffle();
      G.chosen = null; run(['jump', 11.6]);
      talk?.('custom-choose', [...practice.beats, { mood: practice.childMood, who: `${name()}${stage() === 'infant' ? '的信号' : ''}`, text: practice.childLine }]);
      go('custom-choose');
    });
  }
  function requestFeedback() {
    retryAction = requestFeedback;
    runAI('custom-feedback-loading', opts => judgePractice(practice, practicePick, reason, analysis, ctx(), opts), result => {
      feedback = result;
      const lvl = practicePick.level;
      G.chosen = { style: lvl <= 2 ? 'warm' : 'dis' }; G.pickAt = now();
      if (onPick) onPick(lvl);
      go('custom-feedback');
    });
  }
  function pick(i) {
    if (G.phase !== 'custom-choose' || !practice) return;
    practicePick = { ...practice.options[i] };
    go('custom-why');
    setTimeout(() => document.getElementById('cReason')?.focus(), 0);
  }
  function save() {
    if (saved || !analysis) return;
    const style = STYLES[analysis.level - 1];
    addJournal({ type: 'custom', name: `我的真实情境：${analysis.setting || '真实的一刻'}`, character: name(), stage: STAGES[stage()].label, lens: lens().title, date: new Date().toLocaleString('zh-CN'), question: intake.question || '',
      turns: [{ approach: style.id, styleName: style.name, text: choice.text, prompt: analysis.childLine, lens: getLens(stage()), selfSelected: false, aiEstimated: true,
        analysis: { why: analysis.why, perspective: analysis.perspective, betterResponse: analysis.betterResponse, steps: (analysis.betterResponses || []).map(b => `${b.text}（${b.why}）`), answer: analysis.answer, sources: analysis.theories.map(x => getTheory(x.id)).filter(Boolean).map(formatReference) } }], plan: '' });
    saved = true; rerender();
  }

  // After a practice question: keep the parent's own moment (if not kept yet) and this answer.
  function savePractice() {
    if (!feedback || feedback.saved) return;
    save();
    const style = STYLES[practicePick.level - 1], best = practice.options.find(o => o.level === 1);
    addJournal({ type: 'custom-practice', name: `练习题：${practice.setting}`, character: name(), stage: STAGES[stage()].label, lens: lens().title, date: new Date().toLocaleString('zh-CN'), story: practice.summary,
      turns: [{ approach: style.id, styleName: style.name, text: practicePick.text, prompt: practice.childLine, lens: getLens(stage()), reason, tip: feedback.tip, analysis: practicePick.level !== 1 && best ? { betterResponse: best.text } : {} }], plan: '' });
    feedback.saved = true; rerender();
  }

  return {
    start() { errors = {}; step = 0; if (isEmpty() || untouched()) loadPreset(); go('custom-intake'); },
    isCustom: phase => String(phase).startsWith('custom-'),
    childLine: () => (G.phase === 'custom-choose' ? practice?.childLine : analysis?.childLine) || '',
    // The background follows the whole scenario. While the parent is still writing it goes by their words;
    // once the AI has read everything, its choice is used for the analysis and the practice question.
    place() {
      if (sceneryNow()?.place) return scenery.place;
      if (analysis?.place && !['custom-intake', 'custom-loading', 'custom-error'].includes(G.phase)) return analysis.place;
      const where = knownPlace(intake.where), inStory = knownPlace(intake.what);
      if (where && where !== 'living') return where;
      if (!where) return inStory || 'room';
      if (ROOMS.includes(inStory)) return inStory;   // “at home”, and the story names the room
      return BEDTIME.test(intake.when || '') ? 'room' : 'living';
    },
    // Drawn background and things, shown once they are ready
    art: () => (G.phase === 'custom-error' ? null : sceneryNow()),
    recap: () => ['custom-choose', 'custom-why'].includes(G.phase) && practice ? { title: practice.setting, text: practice.summary, line: practice.childLine, who: name() } : null,
    stop() { token++; },
    // One step back; false means leave this mode.
    back() {
      token++; errors = {};
      const p = G.phase;
      if (p === 'custom-intake') { if (!step) return false; step--; rerender(); return true; }
      if (['custom-feedback', 'custom-feedback-loading'].includes(p) && practicePick) go('custom-why');
      else if (p === 'custom-why') go('custom-choose');
      else if (['custom-choose', 'custom-practice-loading'].includes(p) && analysis) go('custom-analysis');
      else { step = STEPS.length - 1; go('custom-intake'); }
      return true;
    },
    setting: () => (G.phase === 'custom-choose' ? practice?.setting : analysis?.setting) || '我的真实情境',
    html() {
      switch (G.phase) {
        case 'custom-intake': return intakeHTML();
        case 'custom-loading': case 'custom-practice-loading': case 'custom-feedback-loading': return loadingHTML();
        case 'custom-analysis': return analysisHTML();
        case 'custom-choose': return practiceHTML();
        case 'custom-why': return whyHTML();
        case 'custom-feedback': return feedbackHTML();
        default: return errorHTML();
      }
    },
    afterRender(phaseChanged) {
      if (G.phase === 'custom-intake' && !phaseChanged) {
        const first = Object.keys(errors)[0];
        if (first) document.getElementById(`cf-${first}`)?.focus();
      }
    },
    onInput(event) {
      const t = event.target;
      if (t.dataset.field) { intake[t.dataset.field] = t.value; if (presetStage) { presetStage = null; const bar = document.querySelector('.preset-bar'); if (bar) bar.innerHTML = '<span>已改成你自己的情况。</span>'; } saveDraft(); if (errors[t.dataset.field]) { delete errors[t.dataset.field]; t.removeAttribute('aria-invalid'); t.parentElement.querySelector('.field-error')?.remove(); } const box = document.getElementById('nudgeBox'); if (box) box.innerHTML = nudgeHTML(); return true; }
      if (t.id === 'cName') { setName(t.value.trim().slice(0, 24) || '朵朵'); return true; }
      return false;
    },
    onChange(event) {
      if (event.target.id === 'cStage') { setStage(event.target.value); if (presetStage || isEmpty()) { loadPreset(); errors = {}; rerender(); } return true; }
      return false;
    },
    onClick(target) {
      if (target.dataset.step !== undefined) { const i = Number(target.dataset.step); if (i <= step) { step = i; errors = {}; rerender(); } return true; }
      if (target.dataset.chip) {
        const f = target.dataset.chipField, c = target.dataset.chip, cur = String(intake[f] || '');
        if (target.dataset.chipSet) intake[f] = c;
        else if (cur.toLowerCase().includes(c.toLowerCase())) intake[f] = cur.replace(new RegExp(`([,，、]\\s*)?${c.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}`, 'i'), '').replace(/^[,，、]\s*/, '').trim();
        else intake[f] = cur.trim() ? `${cur.trim().replace(/[.,。，、]$/, '')}、${c.toLowerCase()}` : c;
        presetStage = null; delete errors[f]; saveDraft(); rerender(); return true;
      }
      if (target.dataset.cchoice !== undefined) { pick(Number(target.dataset.cchoice)); return true; }
      switch (target.dataset.action) {
        case 'c-next': case 'c-submit': {
          if (target.dataset.action === 'c-submit') tidyQuestion();
          const result = validateIntake(intake);
          const need = target.dataset.action === 'c-next' ? (STEP_REQUIRED[step] || []) : Object.keys(result.errors);
          errors = Object.fromEntries(Object.entries(result.errors).filter(([k]) => need.includes(k)));
          if (Object.keys(errors).length) {
            if (target.dataset.action === 'c-submit') { const bad = STEPS.findIndex(S => S.fields.some(f => errors[f.id])); if (bad >= 0) step = bad; }
            rerender(); return true;
          }
          if (target.dataset.action === 'c-next') { step++; G.phase = 'custom-intake'; rerender(); focusFirst(); }
          else requestAnalysis();
          return true;
        }
        case 'c-quick': { tidyQuestion(); const result = validateIntake(intake); errors = result.errors; if (result.ok) requestAnalysis(); else { step = STEPS.findIndex(S => S.fields.some(f => errors[f.id])); rerender(); } return true; }
        case 'c-back': errors = {}; step = Math.max(0, step - 1); rerender(); focusFirst(); return true;
        case 'c-cancel': token++; go(analysis && G.phase !== 'custom-loading' ? 'custom-analysis' : 'custom-intake'); return true;
        case 'c-edit': token++; errors = {}; step = 0; go('custom-intake'); return true;
        case 'c-practice': requestPractice(); return true;
        case 'c-repick': reason = document.getElementById('cReason')?.value || reason; go('custom-choose'); return true;
        case 'c-submit-why': { reason = document.getElementById('cReason')?.value.trim() || ''; if (reason.length < 4) { const el = document.getElementById('cReason'); el?.focus(); if (el && !el.nextElementSibling?.classList.contains('field-error')) el.insertAdjacentHTML('afterend', '<p class="field-error">写一两句理由吧，哪怕很短。</p>'); return true; } requestFeedback(); return true; }
        case 'c-back-analysis': go('custom-analysis'); return true;
        case 'c-save': save(); return true;
        case 'c-save-practice': savePractice(); return true;
        case 'c-clear': intake = {}; presetStage = null; errors = {}; saveDraft(); rerender(); return true;
        case 'c-preset': loadPreset(); errors = {}; rerender(); return true;
        case 'c-new': token++; intake = {}; presetStage = null; step = 0; saveDraft(); analysis = null; practice = null; feedback = null; errors = {}; go('custom-intake'); return true;
        case 'c-again': retryAction?.(); return true;
      }
      return false;
    },
    chooseByKey(position) {
      if (G.phase !== 'custom-choose' || !practice) return;
      const i = order[position];
      if (i !== undefined) pick(i);
    },
    writing: () => false,
    // Response level (1-5) driving the 3D child's reaction; null before a choice.
    chosenLevel: () => (G.phase === 'custom-analysis' ? analysis?.level ?? null : G.phase === 'custom-feedback' ? practicePick?.level ?? null : null),
  };
}

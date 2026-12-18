// "Your own situation": a parent describes a real moment (5W + question), Gemini proposes five
// responses (one per MAPS-based level), and the parent's choice is analyzed with citations
// drawn only from the verified theory library.
import { STAGES, STYLES, LENSES, getLens } from './parenting-model.js';
import { validateIntake, wordingNudges, understandScenario, analyzeChoice, applyFollowUps, ConfigMissingError } from './custom-scenario.js';
import { getTheory, formatReference } from './theory-library.js';

const escapeHTML = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const DRAFT_KEY = 'baby-sim-custom-draft-zh';
const DIRECTION = { supported:{label:'有帮助',position:82,arrow:'↑'}, mixed:{label:'好坏参半',position:50,arrow:'↔'}, strained:{label:'受影响',position:24,arrow:'↓'}, safety:{label:'安全隐患',position:10,arrow:'↓'} };
const FOOTER = '<p class="practice-note custom-footer">本练习仅供学习参考，不构成专业、医疗或法律建议。建议由 AI 生成，并以所引用的研究为依据。如果你担心孩子或自己的安全，请联系专业人士。</p>';
const SUPPORT = `<div class="safety-panel" role="alert"><b>安全第一</b><p>如果有人正处于紧急危险中，请立即拨打当地紧急电话。</p><ul><li><b>如果在中国大陆：</b>紧急情况拨打 <a href="tel:110">110</a> / <a href="tel:120">120</a>；心理援助热线 <a href="tel:12356">12356</a></li><li><b>Childhelp 全国儿童虐待求助热线（美国）：</b>电话或短信 <a href="tel:18004224453">1-800-422-4453</a>（24 小时）</li><li><b>988 自杀与危机求助热线（美国）：</b>电话或短信 <a href="tel:988">988</a>（24 小时）；美国紧急电话 911</li><li>感觉快要控制不住自己了？先把孩子放在安全的地方，离开几分钟，给你信任的人打个电话。</li></ul></div>`;
// Editable example situations, one per age stage, so a parent can press Continue without typing.
export const PRESETS = {
  infant: { who:'就我们俩', where:'在家，宝宝的房间', when:'睡觉时间，很累，今天午觉很短', what:'我把宝宝放进小床，走到门口。没几秒宝宝就大哭，身体使劲往后仰。我一抱起来就不哭了，一放下又开始哭。现在宝宝一边哭一边朝我伸手，我站在门口叹气：“又来了。”', whyChild:'累了、想要我陪', whyParent:'筋疲力尽、担心', question:'宝宝睡前哭闹，我怎样回应才既不忽视宝宝，又不养成我坚持不下去的习惯？' },
  toddler: { who:'旁边有陌生人', where:'超市收银台', when:'刚从托班接回来，饿了', what:'在收银台，孩子抓起一根巧克力棒。我说“今天不买”，放了回去。孩子一下子躺在地上，踢腿尖叫：“我的！我就要！”旁边的人都看过来。我让孩子赶紧起来，因为别人都在看。', whyChild:'累了、饿了', whyParent:'尴尬、赶时间', question:'当时我该怎么说，才能让孩子平静下来，同时还坚持不买？' },
  preschool: { who:'弟弟或妹妹', where:'在家，客厅', when:'周末上午', what:'我家 4 岁的孩子在搭积木塔，弟弟一下把它碰倒了。孩子大喊“我讨厌你！”推了弟弟一把，弟弟摔在地毯上哭了。现在孩子攥着拳头站在弟弟旁边，喊着：“是他弄坏的！”', whyChild:'很受挫、为积木塔骄傲', whyParent:'担心、生气', question:'怎样制止推人，同时也承认孩子当时真的很难过？' },
  school: { who:'就我们俩', where:'在家，厨房', when:'放学后，我刚下班到家', what:'9 岁的孩子给我看了一张 58 分的数学卷子。我问怎么回事，孩子把卷子往桌上一扔，说“我就是数学笨，努力有什么用？”然后转过身去。这周早些时候孩子还说自己复习过了。', whyChild:'难为情、怕我失望', whyParent:'失望、担心', question:'考得不好时我该怎么跟孩子谈，才能让孩子继续努力而不是放弃？' },
  teen: { who:'弟弟妹妹在走廊那头睡觉', where:'在家，孩子卧室门口', when:'上学日晚上 11:30', what:'我们约好 10:30 手机关机。11:30 我看到门缝里有光：15 岁的孩子在跟朋友发消息。我让孩子把手机收起来。孩子头都没抬，说：“你从来都不信任我。别人都可以玩。别管我！”然后接着打字。', whyChild:'想要自主、和朋友之间有事', whyParent:'烦躁、担心睡眠', question:'我怎样执行我们的手机约定，既不伤害信任，也不每晚都吵一架？' },
};
// Three short screens. Chips answer most of it with a tap; only "what happened" and the question need typing.
const STEPS = [
  { w:'基本情况', title:'基本情况', hint:'点选合适的选项，都不合适再自己写。', fields:[
    { id:'where', label:'在哪里？', line:true, placeholder:'或者写下地点', chips:['在家','超市','车上','学校接孩子','餐厅','游乐场'] },
    { id:'when', label:'什么时候？', line:true, placeholder:'或者写下时间', chips:['早上赶时间','放学/下托班后','晚饭时间','睡觉时间','累了','饿了','赶时间'] },
    { id:'who', label:'当时还有谁在场？', line:true, placeholder:'或者写下是谁', chips:['就我们俩','兄弟姐妹','另一半','爷爷奶奶/外公外婆','旁边有陌生人'] }] },
  { w:'发生了什么', title:'发生了什么？', hint:'像摄像机一样按顺序写：你说了什么，{name}说了什么、做了什么。写到你卡住的那一刻就停。用引号写下原话会很有帮助。', fields:[
    { id:'what', label:'发生了什么', big:true, placeholder:'例如：我说“今天不买”，把糖放了回去。她一下子躺在地上尖叫“我的！”我让她起来。' },
    { id:'whyChild', label:'{name}当时好像……（可选）', chipsOnly:true, chips:['累了','饿了','很受挫','想自己做主','难为情','害怕','想要关注'] },
    { id:'whyParent', label:'你当时觉得……（可选）', chipsOnly:true, chips:['压力大','尴尬','生气','担心','赶时间','筋疲力尽'] }] },
  { w:'你的问题', title:'你最想知道什么？', hint:'选一个，或者自己写。分析会直接回答这个问题。', fields:[
    { id:'question', label:'你的问题', placeholder:'例如：我该怎么说，才能让她平静下来，同时还坚持不买？', set:true, chips:['在那一刻我具体该说什么？','怎样坚持规则又不引发崩溃？','我有这种情绪时怎样保持冷静？','下次怎样避免这种情况？','事后怎样修复关系？'] }] },
];
const STEP_REQUIRED = { 1:['what'], 2:['question'] };
// Retry once on a timeout or a temporary Gemini 5xx ("high demand"); both usually clear within seconds.
const withRetry = async fn => { try { return await fn({ timeoutMs: 45000 }); } catch (e) { if (!e?.timeout && !(e?.status >= 500)) throw e; if (!e?.timeout) await new Promise(r => setTimeout(r, 2500)); return fn({ timeoutMs: 50000 }); } };
const shuffle = () => { const r = [0,1,2,3,4]; for (let i = 4; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [r[i], r[j]] = [r[j], r[i]]; } return r; };

// now(): the scene clock; onPick(level): optional custom reaction animation (defaults to timeline jumps).
export function createCustomMode({ G, run, getStage, setStage, getName, setName, addJournal, rerender, now = () => performance.now() / 1000, onPick = null }) {
  let intake = {};
  try { intake = JSON.parse(sessionStorage.getItem(DRAFT_KEY) || '{}') || {}; } catch { intake = {}; }
  // presetStage is set while the fields still hold an untouched example, so changing age swaps the example.
  let presetStage = null;
  const loadPreset = () => { intake = { ...PRESETS[getStage()] }; presetStage = getStage(); saveDraft(); };
  const isEmpty = () => !Object.values(intake).some(v => String(v || '').trim());
  let errors = {};
  let step = 0;
  let followRound = 0;
  let understanding = null;
  let analysis = null;
  let choice = null;
  let order = shuffle();
  let writing = false;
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
    if (error instanceof ConfigMissingError || error?.name === 'ConfigMissingError') return 'AI 连接还没有设置好。请在 gemini-config.js 中填写 Gemini 密钥，或在 app-config.js 中设置 geminiProxyUrl（见 worker/README.md）。';
    return error?.message || '连接 AI 时出了点问题，请再试一次。';
  }

  // ---------- screens ----------
  function nudgeHTML() {
    const nudges = wordingNudges(intake);
    if (!nudges.length) return '';
    const seen = new Set();
    const items = nudges.filter(n => !seen.has(n.word.toLowerCase()) && seen.add(n.word.toLowerCase())).slice(0, 4);
    return `<div class="wording-nudge" role="status"><b>用词小提醒</b><p>像${items.map(n => `“${escapeHTML(n.word)}”`).join('、')}这样的词，描述的是一种评判，而不是发生了什么。${escapeHTML(items[0].suggestion)}</p><small>这不会影响你继续。</small></div>`;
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
    const preset = step === 0 ? `<div class="preset-bar">${presetStage ? `<span>✨ 已为这个年龄填好一个<b>示例</b>。你可以逐步看看、随意修改，或者${btn('直接开始练习','c-quick','text-button inline')}</span>${btn('全部清空','c-clear','text-button')}` : `<span>想从一个示例开始吗？</span>${btn('使用示例','c-preset','text-button')}`}</div>` : '';
    const last = step === STEPS.length - 1;
    return `<div class="eyebrow">我的真实情境 · 第 ${step + 1} / ${STEPS.length} 步</div>${progress}
      <h2>${escapeHTML(named(S.title))}</h2>${S.hint ? `<p class="field-hint step-hint">${escapeHTML(named(S.hint))}</p>` : ''}
      ${preset}${identity}${S.fields.map(fieldHTML).join('')}
      ${step === 1 ? `<div id="nudgeBox">${nudgeHTML()}</div>` : ''}
      <div class="step-nav">${step ? btn('← 上一步','c-back') : btn('取消','library')}${btn(last ? '继续 →' : '下一步 →', last ? 'c-submit' : 'c-next', 'next-btn')}</div>${step === 0 ? FOOTER : ''}`;
  }
  function loadingHTML(text) {
    return `<div class="eyebrow">我的真实情境</div><h2>${escapeHTML(text)}</h2><div class="ai-loading" aria-live="polite"><span></span><span></span><span></span></div><p class="scene-context">AI 正在对照五种回应类型和“${escapeHTML(lens().title)}”这一视角阅读你的描述，通常需要几秒钟。</p>${btn('取消','c-cancel')}`;
  }
  // Shown only when the AI needs one or two missing details. Nothing the parent typed is repeated back.
  function confirmHTML() {
    const follow = understanding.followUps || [];
    return `<div class="eyebrow">我的真实情境 · 还差一点</div><h2>${follow.length === 1 ? '再补充一个小细节' : '再补充两个小细节'}</h2>
      <p class="field-hint step-hint">这样练习里${escapeHTML(name())}的反应才会和真实情况一致。记不清可以跳过。</p>
      <div class="follow-ups">${follow.map((f, i) => `<label for="fu-${i}">${escapeHTML(f.question)}</label><input id="fu-${i}" data-fu="${i}" maxlength="300" autocomplete="off">`).join('')}</div>
      <div class="step-nav">${btn('跳过','c-confirm')}${btn('继续 →','c-followup','next-btn')}</div>`;
  }
  function chooseHTML() {
    const u = understanding;
    if (writing) return `<div class="eyebrow">${escapeHTML(u.setting || '你的情境')} · ${escapeHTML(name())}</div><h2>你会怎么说？</h2><label for="cWrite">你的话或做法</label><textarea id="cWrite" maxlength="500"></textarea><p class="practice-note">AI 会估计你的话最接近五种回应类型中的哪一种，分析中会注明这是 AI 的估计。</p><div class="custom-actions">${btn('就这么说','c-write-send','next-btn')}${btn('返回选项','c-write-cancel')}</div>${FOOTER}`;
    return `<div class="eyebrow">${escapeHTML(u.setting || '你的情境')} · ${escapeHTML(name())}</div><h2>你会怎样回应？</h2>
      ${u.safety !== 'none' ? SUPPORT + (u.safetyNote ? `<p class="scene-context">${escapeHTML(u.safetyNote)}</p>` : '') : ''}
      <details class="understood"><summary>我们理解到的情况</summary><dl class="w-summary">${[['谁',u.summary.who],['哪里',u.summary.where],['何时',u.summary.when],['发生了什么',u.summary.what],['为什么',u.summary.why]].filter(([,v]) => v && v !== '未描述。' && v !== 'Not described.').map(([k,v]) => `<div><dt>${k}</dt><dd>${escapeHTML(v)}</dd></div>`).join('')}</dl>${btn('修改细节','c-edit','text-button')}</details>
      <blockquote class="custom-line"><small>${escapeHTML(name())}${stage() === 'infant' ? '发出的信号' : '说的或做的'}</small>${escapeHTML(u.childLine)}</blockquote>
      <p class="turn-counter">选最接近你真实做法的回应，而不是“标准答案”。</p>
      ${order.map((i, pos) => `<button class="opt dialogue-choice" data-cchoice="${i}"><b>${String.fromCharCode(65 + pos)}</b><span>${escapeHTML(u.options[i].text)}</span></button>`).join('')}
      ${btn('自己写一个……','c-write','opt write')}${FOOTER}`;
  }
  function reactHTML() {
    return `<div class="eyebrow">你的回应</div><h2>${escapeHTML(name())}愣了一下……</h2><p class="selected-dialogue">${escapeHTML(choice.text)}</p>
      ${analysis ? btn('查看分析 →','c-show-analysis','next-btn') : `<div class="ai-loading" aria-live="polite"><span></span><span></span><span></span></div><p class="scene-context">正在对照发展心理学研究分析你的回应……</p>`}`;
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
    return `<span class="cite-inline"><span class="cite-who">📚 ${escapeHTML(shortAuthor)} (${escapeHTML(t.year)})</span><span class="cite-finding">${finding}</span><a href="${escapeHTML(t.url)}" target="_blank" rel="noopener" aria-label="来源：${escapeHTML(t.author)} ${escapeHTML(t.year)}">${escapeHTML(t.publication || t.title)} ↗</a></span>`;
  }
  // Every block says what it refers to and why it is worth reading.
  const guide = (refers, why) => `<p class="block-guide"><span><b>针对</b> ${refers}</span><span><b>为什么要看</b> ${why}</span></p>`;
  function analysisHTML() {
    const a = analysis;
    const style = STYLES[a.level - 1];
    const L = lens();
    const n = escapeHTML(name());
    const factorOf = id => L.factors.find(x => x.id === id);
    const points = a.points?.length ? a.points : [{ text: a.why, theoryId: a.theories?.[0]?.id }];
    const steps = (a.steps || []).map(x => typeof x === 'string' ? { text: x, theoryId: null } : x);
    const cited = [...new Set([...points, ...steps].map(x => x.theoryId).concat(a.answerTheoryId).filter(id => id && getTheory(id)))];
    const rows = (a.factors || []).map(f => ({ f, factor: factorOf(f.id), d: DIRECTION[f.direction] || DIRECTION.mixed })).filter(r => r.factor);
    const table = `<table class="glance-table"><thead><tr><th scope="col">方面</th><th scope="col">影响</th><th scope="col">你的回应带来了什么</th></tr></thead><tbody>
      <tr class="overall"><th scope="row">整体类型</th><td><span class="stylepill" style="background:${style.color}">${escapeHTML(style.name)}</span></td><td>${escapeHTML(a.verdict)}</td></tr>
      ${rows.map(({ f, factor, d }) => `<tr class="${f.direction}"><th scope="row">${escapeHTML(factor.name)}<small>${escapeHTML(factor.domain)}</small></th><td><span class="effect ${f.direction}">${d.arrow} ${d.label}</span></td><td>${escapeHTML(f.note || factor.focus)}</td></tr>`).join('')}</tbody></table>`;
    const point = pt => {
      const factor = factorOf(pt.factorId);
      const row = factor ? rows.find(r => r.f.id === pt.factorId) : null;
      const refers = `${pt.quote ? `你说的 <q>${escapeHTML(pt.quote)}</q>` : '你的回应'}${factor ? ` · 表格中的 <b class="row-tag ${row?.f.direction || ''}">${escapeHTML(factor.name)}</b> 一行` : ''}`;
      const lower = t => String(t || '').replace(/^./, c => c.toLowerCase()).replace(/[.。]$/, '');
      const why = factor ? `它解释了为什么“${escapeHTML(factor.name)}”是“${escapeHTML(row ? (DIRECTION[row.f.direction] || DIRECTION.mixed).label : DIRECTION.mixed.label)}”。这一方面关注的是：${escapeHTML(lower(factor.focus))}。` : `它说明了${n}在这一刻可能会怎样理解这些话。`;
      return `<div class="evidence-point">${guide(refers, why)}<p>${escapeHTML(pt.text)}</p>${citeInline(pt.theoryId)}</div>`;
    };
    return `<div class="analysis-heading"><div class="eyebrow">我的真实情境 · 分析</div><h2>你的回应分析</h2></div>
      <div class="fb-row fb-you"><div class="ava">你</div><div><span class="who">你说</span><div class="line">${escapeHTML(choice.text)}</div>${a.estimated ? '<small>回应类型由 AI 根据你自己写的话估计。</small>' : ''}</div></div>
      ${a.level === 5 ? SUPPORT : ''}
      <section class="evidence-block glance"><h3>1 · 一目了然</h3>${guide(`你的回应在这个年龄最重要的几个发展方面上的表现（${escapeHTML(L.title)}）`, '一眼就能看出哪里做得好、哪里可以改进。下面每一条评论解释表格中的一行。')}${table}</section>
      <section class="evidence-block"><h3>2 · ${n}可能在${stage() === 'infant' ? '经历' : '想'}什么</h3>${guide(`${n}当时的表现：<q>${escapeHTML(understanding.childLine)}</q>`, `从${n}的角度看，TA 的反应会更好理解。这是想象，不是预测。`)}<p class="perspective">“${escapeHTML(a.perspective)}”</p></section>
      <section class="evidence-block"><h3>3 · 为什么：逐句看你的话</h3>${points.map(point).join('')}</section>
      <section class="evidence-block better-way"><h3>4 · ${a.level === 5 ? '安全第一，然后试试这样' : a.level === 1 ? '你做得很好，还可以这样更进一步' : '更好的回应方式'}</h3>${guide('同一个时刻，用高支持型（温暖且有规则）的方式回应', '这些是你下次真的可以用上的话，每一步都有研究支持。')}
        <blockquote>“${escapeHTML(a.betterResponse)}”</blockquote>
        <ol>${steps.map(x => `<li><p>${escapeHTML(x.text)}</p>${citeInline(x.theoryId)}</li>`).join('')}</ol></section>
      <section class="evidence-block answer-box"><h3>5 · 回答你的问题</h3>${guide(`你的问题：<q>${escapeHTML(understanding.question || intake.question)}</q>`, '这是对你所问问题的直接回答。')}<p>${escapeHTML(a.answer)}</p>${citeInline(a.answerTheoryId)}</section>
      <details class="factor-details references"><summary>完整参考文献（${cited.length}）</summary><p class="practice-note">每一条引用都来自经过核对的资料库，AI 只负责解释它如何适用于你的情况。只有逐字核对过的内容才会以引文形式出现，中文为译文。</p><ol>${cited.map(id => { const t = getTheory(id); return `<li>${escapeHTML(formatReference(t))} <a href="${escapeHTML(t.url)}" target="_blank" rel="noopener">链接</a></li>`; }).join('')}</ol></details>
      ${FOOTER}
      <div class="analysis-actions">${btn(saved ? '已存入成长日记 ✓' : '存入成长日记','c-save','next-btn', saved ? 'disabled' : '')}${btn('换一种回应试试','c-retry')}${btn('新的情境','c-new','text-button')}</div>`;
  }
  function errorHTML() {
    return `<div class="eyebrow">我的真实情境</div><h2>没有成功</h2><p class="field-error" role="alert">${escapeHTML(message)}</p><div class="custom-actions">${retryAction ? btn('再试一次','c-again','next-btn') : ''}${btn('修改细节','c-edit')}${btn('返回场景','library','text-button')}</div>`;
  }

  // ---------- actions ----------
  async function requestUnderstanding() {
    const my = ++token;
    understanding = null; analysis = null; choice = null; saved = false;
    retryAction = requestUnderstanding;
    go('custom-loading');
    try {
      tidyQuestion();
      const result = await withRetry(opts => understandScenario(intake, ctx(), opts));
      if (my !== token) return;
      understanding = result;
      if (followRound < 1 && result.followUps?.length) go('custom-confirm');
      else { order = shuffle(); enterChoose(); }
    } catch (error) {
      if (my !== token) return;
      message = friendly(error); go('custom-error');
    }
  }
  async function requestAnalysis() {
    const my = ++token;
    analysis = null; saved = false;
    retryAction = requestAnalysis;
    if (G.phase !== 'custom-react') go('custom-react');
    try {
      const result = await withRetry(opts => analyzeChoice(intake, understanding, choice, ctx(), opts));
      if (my !== token) return;
      analysis = result;
      if (G.phase === 'custom-react') rerender();
    } catch (error) {
      if (my !== token) return;
      message = friendly(error); go('custom-error');
    }
  }
  function enterChoose() {
    writing = false; G.chosen = null;
    run(['jump', 11.6]);
    go('custom-choose');
  }
  function pick(level, text) {
    if (G.phase !== 'custom-choose') return;
    choice = { text, level };
    const animLevel = level || 2;
    G.chosen = { style: animLevel <= 2 ? 'warm' : 'dis' };
    G.pickAt = now();
    if (onPick) onPick(animLevel);
    else { const time = animLevel <= 2 ? 26.2 : animLevel >= 4 ? 14 : 11.6; run(['jump', time], ['play', time + 1.8]); }
    go('custom-react');
    requestAnalysis();
  }
  function save() {
    if (saved || !analysis) return;
    const style = STYLES[analysis.level - 1];
    addJournal({ type: 'custom', name: `我的真实情境：${understanding.setting || '一个真实时刻'}`, character: name(), stage: STAGES[stage()].label, lens: lens().title, date: new Date().toLocaleString('zh-CN'), question: understanding.question || intake.question,
      turns: [{ approach: style.id, styleName: style.name, text: choice.text, prompt: understanding.childLine, lens: getLens(stage()), selfSelected: false, aiEstimated: analysis.estimated,
        analysis: { why: analysis.why, perspective: analysis.perspective, betterResponse: analysis.betterResponse, steps: (analysis.steps || []).map(x => x.text || x), answer: analysis.answer, sources: analysis.theories.map(x => getTheory(x.id)).filter(Boolean).map(formatReference) } }], plan: '' });
    saved = true; rerender();
  }

  return {
    start() { errors = {}; writing = false; step = 0; followRound = 0; if (isEmpty()) loadPreset(); go('custom-intake'); },
    isCustom: phase => String(phase).startsWith('custom-'),
    childLine: () => understanding?.childLine || '',
    setting: () => understanding?.setting || '我的真实情境',
    html() {
      switch (G.phase) {
        case 'custom-intake': return intakeHTML();
        case 'custom-loading': return loadingHTML('正在理解你的情境……');
        case 'custom-confirm': return confirmHTML();
        case 'custom-choose': return chooseHTML();
        case 'custom-react': return reactHTML();
        case 'custom-analysis': return analysis ? analysisHTML() : reactHTML();
        default: return errorHTML();
      }
    },
    afterRender(phaseChanged) {
      if (G.phase === 'custom-choose' && writing) document.getElementById('cWrite')?.focus();
      if (G.phase === 'custom-intake' && !phaseChanged) {
        const first = Object.keys(errors)[0];
        if (first) document.getElementById(`cf-${first}`)?.focus();
      }
    },
    onInput(event) {
      const t = event.target;
      if (t.dataset.field) { intake[t.dataset.field] = t.value; if (presetStage) { presetStage = null; const bar = document.querySelector('.preset-bar'); if (bar) bar.innerHTML = '<span>正在编辑你自己的版本，不合适的地方都可以改。</span>'; } saveDraft(); if (errors[t.dataset.field]) { delete errors[t.dataset.field]; t.removeAttribute('aria-invalid'); t.parentElement.querySelector('.field-error')?.remove(); } const box = document.getElementById('nudgeBox'); if (box) box.innerHTML = nudgeHTML(); return true; }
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
      if (target.dataset.cchoice !== undefined) { const i = Number(target.dataset.cchoice); pick(understanding.options[i].level, understanding.options[i].text); return true; }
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
          else { followRound = 0; requestUnderstanding(); }
          return true;
        }
        case 'c-quick': { tidyQuestion(); const result = validateIntake(intake); errors = result.errors; if (result.ok) { followRound = 0; requestUnderstanding(); } else { step = STEPS.findIndex(S => S.fields.some(f => errors[f.id])); rerender(); } return true; }
        case 'c-back': errors = {}; step = Math.max(0, step - 1); rerender(); focusFirst(); return true;
        case 'c-followup': {
          const answers = (understanding.followUps || []).map((f, i) => ({ ...f, answer: document.getElementById(`fu-${i}`)?.value.trim() || '' })).filter(x => x.answer);
          followRound++;
          if (!answers.length) { order = shuffle(); enterChoose(); return true; }
          intake = applyFollowUps(intake, answers); presetStage = null; saveDraft(); requestUnderstanding();
          return true;
        }
        case 'c-cancel': token++; go('custom-intake'); return true;
        case 'c-edit': token++; errors = {}; step = 0; followRound = 0; go('custom-intake'); return true;
        case 'c-confirm': order = shuffle(); enterChoose(); return true;
        case 'c-write': writing = true; rerender(); return true;
        case 'c-write-cancel': writing = false; rerender(); return true;
        case 'c-write-send': { const text = document.getElementById('cWrite').value.trim(); if (text) { writing = false; pick(null, text); } else document.getElementById('cWrite').focus(); return true; }
        case 'c-show-analysis': go('custom-analysis'); return true;
        case 'c-retry': token++; analysis = null; order = shuffle(); enterChoose(); return true;
        case 'c-save': save(); return true;
        case 'c-clear': intake = {}; presetStage = null; errors = {}; saveDraft(); rerender(); return true;
        case 'c-preset': loadPreset(); errors = {}; rerender(); return true;
        case 'c-new': token++; intake = {}; presetStage = null; step = 0; followRound = 0; saveDraft(); understanding = null; analysis = null; errors = {}; go('custom-intake'); return true;
        case 'c-again': retryAction?.(); return true;
      }
      return false;
    },
    chooseByKey(position) {
      if (G.phase !== 'custom-choose' || writing || !understanding) return;
      const i = order[position];
      if (i !== undefined) pick(understanding.options[i].level, understanding.options[i].text);
    },
    writing: () => writing,
    // Response level (1-5) driving the 3D child's reaction; null before a choice.
    chosenLevel: () => (['custom-react','custom-analysis'].includes(G.phase) ? (analysis?.level ?? choice?.level ?? null) : null),
  };
}

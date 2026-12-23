// Shared pieces of the two analysis pages: the five response types, bullet points, and a small evidence line.
import { STYLES } from './parenting-model.js';
export const LEVEL_SHORT = {
  level1: '温和地接住情绪，讲清规则，再给一个下一步。这是最理想的做法。',
  level2: '态度是温和的，但解释和引导少了一点。',
  level3: '原本定好的规矩，在孩子哭闹时松动了。',
  level4: '用指责、吼叫或施压让孩子听话。',
  level5: '用打骂来威胁孩子，有伤害风险。先保证安全。',
};
// Splits already-escaped text into sentences; a stop inside a quotation does not end one.
export function sentences(text) {
  const out = []; let now = '', depth = 0; const t = String(text || '');
  for (let i = 0; i < t.length; i++) {
    const c = t[i]; now += c;
    if ('“「（('.includes(c)) depth++; else if ('”」）)'.includes(c)) depth = Math.max(0, depth - 1);
    const closed = '”」'.includes(c) && /[。！？!?]/.test(t[i - 1] || '') && !/[，、；。！？的]/.test(t[i + 1] || '');
    if (!depth && (closed || '。！？!?；'.includes(c)) && !/[。！？!?”」）)]/.test(t[i + 1] || '')) { out.push(now.trim().replace(/；$/, '。')); now = ''; }
  }
  if (now.trim()) out.push(now.trim());
  return out;
}
export const bullets = html => { const s = sentences(html); return s.length > 1 ? `<ul class="points">${s.map(x => `<li>${x}</li>`).join('')}</ul>` : `<p>${html}</p>`; };
export const typesButton = () => '<button type="button" class="types-link" data-types aria-expanded="false">MAPS 框架：点这里看五种类型 ▾</button>';
export const typesPanel = mine => `<div class="types-panel" hidden><p>MAPS 是一份多维养育量表。这里参考它，把家长的回应分成五类：</p><ul>${STYLES.map(s => `<li${s.id === mine ? ' class="mine"' : ''}><span class="stylepill" style="--pill:${s.color};background:${s.color}">${s.name}</span>${s.id === mine ? '<small>👈 你这次</small>' : ''}<p>${LEVEL_SHORT[s.id]}</p></li>`).join('')}</ul></div>`;
export function toggleTypes(button) {
  const panel = button.closest('section').querySelector('.types-panel'), open = panel.hidden;
  panel.hidden = !open; button.setAttribute('aria-expanded', String(open));
  button.textContent = open ? '收起五种类型 ▴' : 'MAPS 框架：点这里看五种类型 ▾';
}
// Said wherever a parent is asked for their own reaction. Keep it true: nothing is stored on a server, but answers do go to the AI.
export const honestNote = (verb = '选') => `<p class="honest-note">❗ 请按你平时的真实反应来${verb}。没有对错，不用担心影响自己的形象。<br>🔒 你的回答会保密：记录只存在你自己的浏览器里，我们不收集，也不会公开。<small>回答会交给 AI 来写后面的内容，请不要写真实姓名、地址等信息。</small></p>`;
export const lead = items => `<ul class="lead">${items.map(([e, t]) => `<li><span aria-hidden="true">${e}</span>${t}</li>`).join('')}</ul>`;
export const basis = html => `<details class="basis"><summary>📚 研究依据</summary>${html}</details>`;

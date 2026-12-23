// Shared pieces of the two analysis pages: the five response types, bullet points, and a small evidence line.
import { STYLES } from './parenting-model.js';
export const LEVEL_SHORT = {
  level1: 'Warmly names the feeling, keeps the limit clear, and offers a next step. This is the strongest pattern.',
  level2: 'Kind in tone, but with less explanation or guidance.',
  level3: 'A rule that was already set gives way once the child gets upset.',
  level4: 'Uses blame, shouting, or pressure to get the child to comply.',
  level5: 'Threatens physical punishment, which risks real harm. Safety comes first.',
};
// Splits already-escaped text into sentences; a stop inside a quotation does not end one.
export function sentences(text) {
  const out = [], t = String(text || ''); let start = 0, depth = 0;
  for (let i = 0; i < t.length; i++) {
    const c = t[i];
    if ('“('.includes(c)) depth++; else if ('”)'.includes(c)) depth = Math.max(0, depth - 1);
    if (depth || !/[.!?…”)]/.test(c) || !/[.!?…]/.test(c === '”' || c === ')' ? t[i - 1] || '' : c)) continue;
    if (!/^\s+(?:&quot;|&#39;|[A-Z“‘"])/.test(t.slice(i + 1, i + 12)) || /\b(?:vs|e\.g|i\.e|Dr|Mr|Mrs|Ms|al)\.$/.test(t.slice(start, i + 1))) continue;
    out.push(t.slice(start, i + 1).trim()); start = i + 1;
  }
  const rest = t.slice(start).trim(); if (rest) out.push(rest);
  return out;
}
export const bullets = html => { const s = sentences(html); return s.length > 1 ? `<ul class="points">${s.map(x => `<li>${x}</li>`).join('')}</ul>` : `<p>${html}</p>`; };
const OPEN = 'MAPS framework: see the five types ▾';
export const typesButton = () => `<button type="button" class="types-link" data-types aria-expanded="false">${OPEN}</button>`;
export const typesPanel = mine => `<div class="types-panel" hidden><p>MAPS is a research questionnaire about parenting. Based on it, this app sorts responses into five types:</p><ul>${STYLES.map(s => `<li${s.id === mine ? ' class="mine"' : ''}><span class="stylepill" style="--pill:${s.color};background:${s.color}">${s.name}</span>${s.id === mine ? '<small>👈 Yours this time</small>' : ''}<p>${LEVEL_SHORT[s.id]}</p></li>`).join('')}</ul></div>`;
export function toggleTypes(button) {
  const panel = button.closest('section').querySelector('.types-panel'), open = panel.hidden;
  panel.hidden = !open; button.setAttribute('aria-expanded', String(open));
  button.textContent = open ? 'Hide the five types ▴' : OPEN;
}
// Said wherever a parent is asked for their own reaction. Keep it true: nothing is stored on a server, but answers do go to the AI.
export const honestNote = (what = 'choose what you would really do') => `<p class="honest-note">To get the most from this practice, ${what}. Your answers will not be made public.</p>`;
export const lead = items => `<ul class="lead">${items.map(([e, t]) => `<li><span aria-hidden="true">${e}</span><span class="lead-t">${t}</span></li>`).join('')}</ul>`;
export const basis = html => `<details class="basis"><summary>📚 Research basis</summary>${html}</details>`;

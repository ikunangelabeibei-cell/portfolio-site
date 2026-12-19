// Evidence tags: one short line per screen naming the theory behind that step.
// Author and year always come from the verified theory library, never typed by hand.
import { getTheory } from './theory-library.js';

const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const surname = t => {
  const names = t.author.replace(/\(.*?\)/g, '').split(/\s*,\s*|\s*&\s*|\s+and\s+/).map(x => x.trim()).filter(Boolean);
  const last = n => n.split(' ').pop();
  return names.length === 1 ? last(names[0]) : names.length === 2 ? `${last(names[0])} & ${last(names[1])}` : `${last(names[0])} 等`;
};
export const cite = id => { const t = getTheory(id); return t ? `${surname(t)}, ${t.year}` : ''; };

// label: what the theory says about this step, in plain words.
export function theoryTag(label, ids, link = true) {
  const refs = ids.map(id => getTheory(id)).filter(Boolean);
  if (!refs.length) return '';
  const refText = refs.map(t => `<a href="${esc(t.url)}" target="_blank" rel="noopener">${esc(surname(t))}, ${esc(t.year)}</a>`).join('；');
  return `<p class="theory-tag"><span class="theory-k">理论依据</span><span class="theory-v">${label}<small>${link ? refText : refs.map(t => `${esc(surname(t))}, ${esc(t.year)}`).join('；')}</small></span></p>`;
}

// The six frameworks shown on the first page.
export const FRAMEWORKS = [
  { id: 'erikson', name: '心理社会发展理论', who: 'Erikson' },
  { id: 'maps', name: 'MAPS 多维养育量表', who: 'Parent & Forehand' },
  { id: 'bowlby-ainsworth', name: '依恋理论', who: 'Ainsworth 等' },
  { id: 'deci-ryan', name: '自我决定理论', who: 'Ryan & Deci' },
  { id: 'gottman', name: '情绪辅导', who: 'Gottman 等' },
  { id: 'wood-bruner-ross', name: '支架式教学', who: 'Wood, Bruner & Ross' },
];

// Evidence tags: one short line per screen naming the theory behind that step.
// Author and year always come from the verified theory library, never typed by hand.
import { getTheory } from './theory-library.js';

const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
// Surnames of more than one word, so citations read "Klein Velderman et al.", not "Velderman et al.".
const COMPOUND = ['Klein Velderman', 'van IJzendoorn'];
const surname = t => {
  const names = t.author.replace(/\(.*?\)/g, '').split(/\s*,\s*|\s*&\s*|\s+and\s+/).map(x => x.trim()).filter(Boolean);
  const last = n => COMPOUND.find(c => n.endsWith(c)) || n.split(' ').pop();
  return names.length === 1 ? last(names[0]) : names.length === 2 ? `${last(names[0])} & ${last(names[1])}` : `${last(names[0])} et al.`;
};
export const cite = id => { const t = getTheory(id); return t ? `${surname(t)}, ${t.year}` : ''; };

// label: what the theory says about this step, in plain words.
export function theoryTag(label, ids, link = true) {
  const refs = ids.map(id => getTheory(id)).filter(Boolean);
  if (!refs.length) return '';
  const refText = refs.map(t => `<a href="${esc(t.url)}" target="_blank" rel="noopener">${esc(surname(t))}, ${esc(t.year)}</a>`).join('; ');
  return `<p class="theory-tag"><span class="theory-k">Evidence</span><span class="theory-v">${label}<small>${link ? refText : refs.map(t => `${esc(surname(t))}, ${esc(t.year)}`).join('; ')}</small></span></p>`;
}

// The six frameworks shown on the first page.
export const FRAMEWORKS = [
  { id: 'erikson', name: 'Psychosocial development', who: 'Erikson' },
  { id: 'maps', name: 'MAPS parenting scale', who: 'Parent & Forehand' },
  { id: 'bowlby-ainsworth', name: 'Attachment theory', who: 'Ainsworth et al.' },
  { id: 'deci-ryan', name: 'Self-determination theory', who: 'Ryan & Deci' },
  { id: 'gottman', name: 'Emotion coaching', who: 'Gottman et al.' },
  { id: 'wood-bruner-ross', name: 'Scaffolding', who: 'Wood, Bruner & Ross' },
];

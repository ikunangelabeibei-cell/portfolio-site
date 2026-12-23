// The built-in lines are written with “她”. When the child is a boy they switch to “他”; what the parent typed is never touched.
let boy = false;
const spots = [], seen = new Set();
const swap = text => text.replaceAll('她', '他');
export const pron = () => boy ? '他' : '她';
export const say = text => boy && typeof text === 'string' ? swap(text) : text;
// Register built-in content (nested arrays and plain objects) so its lines follow the child
export function follow(...items) {
  const walk = o => {
    if (!o || typeof o !== 'object' || seen.has(o) || !(Array.isArray(o) || Object.getPrototypeOf(o) === Object.prototype)) return;
    seen.add(o);
    for (const k of Object.keys(o)) {
      if (typeof o[k] === 'string') { if (o[k].includes('她')) { spots.push([o, k, o[k]]); o[k] = say(o[k]); } } else walk(o[k]);
    }
  };
  items.forEach(walk);
}
export function setBoy(value) {
  if (value === boy) return; boy = value;
  for (const [o, k, text] of spots) o[k] = say(text);
}

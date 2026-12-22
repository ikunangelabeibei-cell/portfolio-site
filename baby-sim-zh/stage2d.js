// The room, the baby and everything about where they sit on the page.
// The Three.js canvas stays on top and only draws the props (blocks, milk, bed, teddy, cart).
import { createBaby } from './baby2d.js?v=1797981686';

const DIR = new URL('./baby/', import.meta.url).href;
const RUG = { x: .547, y: .85 };                       // where the rug is in the room picture
const OUTFIT = { strawberry: 'berry' }, HAIR = { bob: 'bowl', pigtails: 'bun' };
const SHAPE = { round: { w: 1, h: 1, c: 0 }, oval: { w: .965, h: 1.035, c: -.035 }, chubby: { w: 1.045, h: .985, c: .06 } };
const SCENES = ['intro', 'choose', 'react', 'analysis', 'custom-choose', 'custom-react', 'custom-analysis'];
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));

export function createStage(canvas) {
  const root = document.createElement('div'); root.id = 'stage'; root.setAttribute('aria-hidden', 'true');
  root.innerHTML = '<img class="st-room" alt=""><img class="st-room st-store" alt=""><i class="st-shadow"></i><div class="st-baby"><canvas></canvas><canvas></canvas></div><i class="st-night"></i>';
  canvas.before(root);
  const [room, store] = root.querySelectorAll('img'), shadow = root.querySelector('.st-shadow'), box = root.querySelector('.st-baby'), [cv, fx] = box.children;
  room.src = DIR + 'room.webp';
  const baby = createBaby(cv, fx);
  let rect = null, moodAt = -9, lastSaid = '', clock = 0, first = true;

  function target(phase) {
    const w = innerWidth, h = innerHeight, phone = w <= 700, scene = SCENES.includes(phase);
    const el = document.getElementById(phase === 'create' ? 'creator' : 'practice'), p = el?.getBoundingClientRect(), head = phone ? 58 : 64;
    let x0 = 0, x1 = w, bottom = h;
    if (p && p.width) { if (phone) { bottom = clamp(p.top, h * .3, h * .62); if (phase === 'create') x0 = w * .32; } else if (phase === 'create') x0 = p.right; else x1 = p.left; }
    if (!phone && x1 - x0 < 240) { x0 = 0; x1 = w; }
    const wide = scene ? 1.5 : .8, free = x1 - x0;     // scenes leave room for the props beside the baby
    const above = !scene ? 12 : !phone ? 116 : phase === 'intro' ? 128 : Math.max(48, document.getElementById('bubble').offsetHeight) + 6;     // and for the speech bubble above
    const base = phone ? bottom - 6 : scene ? h - 112 : h * .93;   // in scenes the name plate sits below the baby
    const size = Math.max(phone ? 120 : 240, Math.min(free / wide, (base - head - above) / .9, h * .82));
    const cx = x0 + (free - size * wide) / 2 + size * (scene ? .42 : .4);
    return { x: cx - size * .48, y: base - size * .95, s: size };
  }
  function place(phase, dt) {
    const t = target(phase), k = first || matchMedia('(prefers-reduced-motion: reduce)').matches ? 1 : 1 - Math.exp(-dt * 5);
    rect = rect ? { x: rect.x + (t.x - rect.x) * k, y: rect.y + (t.y - rect.y) * k, s: rect.s + (t.s - rect.s) * k } : t; first = false;
    const { x, y, s } = rect, w = innerWidth, h = innerHeight, cx = x + s * .48, fy = y + s * .86;
    if (box.dataset.s !== s.toFixed(1)) { box.dataset.s = s.toFixed(1); box.style.width = box.style.height = s + 'px'; shadow.style.width = s * .86 + 'px'; shadow.style.height = s * .15 + 'px'; }
    box.style.transform = `translate(${x}px,${y}px)`; shadow.style.transform = `translate(${cx - s * .43}px,${y + s * .85}px)`;
    const bh = Math.max(fy / RUG.y, w <= 700 ? 0 : (h - fy) / (1 - RUG.y),   // on phones the panel covers everything below the rug
      Math.max(cx / RUG.x, (w - cx) / (1 - RUG.x)) * 9 / 16, s * 1.45), bw = bh * 16 / 9;
    for (const im of [room, store]) { im.style.width = bw + 'px'; im.style.height = bh + 'px'; im.style.transform = `translate(${cx - RUG.x * bw}px,${fy - RUG.y * bh}px)`; }
  }
  // Which picture fits the child's feelings right now
  function pick(emo, t, phase) {
    if (!emo) return 'happy';
    if (emo.sob > .42) return 'cry';
    if (emo.sad > .45) return 'sad';
    if (emo.happy > .28) return 'happy';
    if (emo.scene === 'bed' && ['intro', 'choose'].includes(phase)) return 'sleepy';
    if (emo.scene === 'tower' && t < 6.2) return 'curious';   // watching the tower before it falls
    return emo.worried > .3 || emo.sad > .25 ? 'sad' : 'curious';
  }
  addEventListener('pointermove', e => { if (rect) baby.lookAt((e.clientX - rect.x - rect.s * .478) / (rect.s * .8), (e.clientY - rect.y - rect.s * .37) / (rect.s * .6)); }, { passive: true });
  canvas.addEventListener('click', e => { const u = (e.clientX - rect.x) / rect.s, v = (e.clientY - rect.y) / rect.s; if (u > .15 && u < .82 && v > .06 && v < .95) baby.touch(); });

  return {
    baby, get rect() { return rect; },
    dress(options, look, hairColors, skinIndex) {
      const o = options.outfit[look.outfit].id, h = options.hair[look.hair].id, g = options.gender[look.gender].id;
      baby.setLook({ outfit: OUTFIT[o] || o, hair: HAIR[h] || h, hairColor: look.hairColor ? hairColors[look.hairColor] : null, skin: skinIndex, bow: g === 'girl' ? 'bow' : g === 'boy' ? 'cap' : null, shape: SHAPE[options.face[look.face].id] });
    },
    update({ phase, emo, t, dt, bubble }) {
      clock += dt;
      const m = pick(emo, t, phase);
      if (m !== baby.mood && clock - moodAt > .6) { moodAt = clock; baby.setMood(m); }
      place(phase, dt);
      const scene = emo?.scene;
      if (scene === 'store' && !store.src) store.src = DIR + 'room-store.webp';
      root.classList.toggle('store', scene === 'store'); root.classList.toggle('night', scene === 'bed');
      const said = bubble.classList.contains('show') ? bubble.textContent : '';
      if (said && said !== lastSaid) baby.say(said);
      lastSaid = said;
      baby.frame(dt);
    },
    // Lines the 3D props up with the baby: world (0,0,0) is where the baby sits and 1.75 units is the baby's height.
    aim(camera, w, h) {
      const unit = rect.s * .87 / 1.75; camera.position.set(0, 1.9, 6.4); camera.lookAt(0, .75, 0); camera.updateMatrixWorld(); camera.aspect = w / h; camera.updateProjectionMatrix();
      const p = camera.projectionMatrix, V = camera.matrixWorldInverse.elements, at = (x, y, z) => { const c = [0, 1, 2, 3].map(i => V[i] * x + V[4 + i] * y + V[8 + i] * z + V[12 + i]), e = p.elements; const q = [0, 1, 3].map(i => e[i] * c[0] + e[4 + i] * c[1] + e[8 + i] * c[2] + e[12 + i] * c[3]); return [q[0] / q[2], q[1] / q[2]]; };
      const o = at(0, 0, .45), r = at(1, 0, .45), k = unit / ((r[0] - o[0]) * w / 2);
      const X = rect.x + rect.s * .52, Y = rect.y + rect.s * .925, tx = X / w * 2 - 1 - k * o[0], ty = 1 - Y / h * 2 - k * o[1], e = p.elements;
      for (let c = 0; c < 4; c++) { e[c * 4] = e[c * 4] * k + tx * e[c * 4 + 3]; e[c * 4 + 1] = e[c * 4 + 1] * k + ty * e[c * 4 + 3]; }
      camera.projectionMatrixInverse.copy(p).invert();
    },
  };
}

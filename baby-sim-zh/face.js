// Face shape, eyes, nose and eyebrows. Works on the finished picture of any expression, so the child keeps the
// same features when they smile, cry or fall asleep. All positions are in a 1000 x 1000 picture.
const T = -.19;                                   // the head leans this much
export const EYES = {                             // centre x, y, half width, half height
  happy: [[396, 347, 38, 29], [533, 320, 37, 29]], curious: [[401, 353, 40, 30], [535, 310, 37, 32]], sad: [[396, 350, 36, 27], [533, 325, 36, 26]],
};
const NOSE = { happy: [473, 370], curious: [479, 374], sad: [478, 377], cry: [478, 365], sleepy: [478, 373] };
const BROWS = { "happy": [[[332, 334.6], [348, 307.4], [365, 290.8], [381, 281.9], [398, 277.8], [415, 275.8]], [[494, 257.1], [507, 252.5], [521, 250.1], [534, 250.9], [548, 255.9], [562, 266.2]]], "curious": [[[332, 349.8], [348, 317.3], [365, 296.8], [381, 285.5], [398, 280.3], [415, 278.2]], [[490, 251.8], [504, 246.3], [518, 243.6], [532, 244.5], [546, 249.8], [560, 260.3]]], "sad": [[[330, 343.2], [347, 321.5], [364, 308.2], [381, 299.2], [398, 290.1], [415, 276.9]], [[490, 261.5], [504, 264.9], [518, 265.9], [533, 266.3], [547, 267.7], [562, 271.7]]], "cry": [[[330, 342.6], [347, 319.4], [364, 303.3], [381, 292.1], [398, 283.6], [415, 275.6]], [[492, 258.4], [506, 259.0], [520, 260.2], [534, 262.3], [548, 265.7], [562, 270.7]]], "sleepy": [[[332, 336.3], [348, 314.4], [365, 298.8], [381, 288.8], [398, 283.8], [415, 283.0]], [[495, 263.9], [508, 258.3], [521, 255.4], [535, 255.5], [548, 259.0], [562, 266.3]]] };

export const EYE = {
  round: {}, almond: { drop: .28, up: .12, tilt: .13 }, single: { drop: .4, tilt: .04, single: true }, phoenix: { drop: .4, up: .13, tilt: .27, k: 1.06 },
  puppy: { drop: .2, tilt: -.24, k: 1.03 }, small: { k: .8 },
};
export const BROW = { natural: {}, straight: { flat: .8 }, thick: { s: 1.55, g: 1.35 }, light: { s: .85, g: .45 }, raised: { lift: 11, flat: .35, g: 1.1 } };
export const NOSES = { button: {}, small: { u: .77, v: .78, r: 36 }, high: { u: .8, v: 1.16, bridge: 1 }, wide: { u: 1.38, v: 1.08 } };
// Handles pull the outline of the cheeks, jaw and chin; the middle of the face stays where it is. [x, y, move x, move y, reach]
export const FACES = {
  round: [],
  oval: [[318, 432, 17, 0, 62], [372, 482, 9, 5, 55], [598, 412, -17, 0, 62], [548, 470, -11, 6, 55], [462, 497, 0, 13, 62]],
  heart: [[322, 440, 27, -2, 66], [368, 482, 19, 0, 52], [594, 418, -27, -2, 66], [552, 470, -20, 0, 52], [462, 497, 0, 15, 40], [300, 300, -7, 0, 60], [604, 270, 7, 0, 60]],
  chubby: [[318, 420, -15, 5, 66], [352, 470, -13, 9, 58], [600, 402, 15, 5, 66], [566, 456, 13, 9, 58], [462, 500, 0, 5, 60]],
  square: [[322, 452, -9, 8, 48], [372, 488, -9, 8, 46], [596, 432, 9, 8, 48], [552, 478, 9, 8, 46], [462, 498, 0, -5, 44], [306, 330, 5, 0, 60], [604, 300, -5, 0, 60]],
};
const step = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
const bell = x => Math.exp(-x * x);
const cos = Math.cos(T), sin = Math.sin(T);

export function shapeFace(img, n, mood, look) {
  const eye = EYE[look.eye] || {}, brow = BROW[look.brow] || {}, nose = NOSES[look.nose] || {}, face = FACES[look.face] || [], k = n / 1000, d = img.data;
  const X0 = Math.floor(215 * k), X1 = Math.ceil(700 * k), Y0 = Math.floor(200 * k), Y1 = Math.ceil(580 * k), w = X1 - X0, h = Y1 - Y0;
  let src = new Float32Array(w * h * 4);          // premultiplied working copy of the face
  for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i += 4) { const o = ((y + Y0) * n + x + X0) * 4, a = d[o + 3] / 255; src[i] = d[o] * a; src[i + 1] = d[o + 1] * a; src[i + 2] = d[o + 2] * a; src[i + 3] = d[o + 3]; }
  const out = [0, 0, 0, 0], hi = [0, 0, 0, 0], lo = [0, 0, 0, 0], at = [0, 0, 0, 0];
  const get = (S, x, y, r) => { x = Math.min(w - 1.01, Math.max(0, x * k - X0)); y = Math.min(h - 1.01, Math.max(0, y * k - Y0)); const xi = x | 0, yi = y | 0, fx = x - xi, fy = y - yi, i = (yi * w + xi) * 4, j = i + w * 4; for (let c = 0; c < 4; c++) r[c] = (S[i + c] * (1 - fx) + S[i + 4 + c] * fx) * (1 - fy) + (S[j + c] * (1 - fx) + S[j + 4 + c] * fx) * fy; return r; };
  const flat = (S, x, y, r) => { r[0] = r[1] = r[2] = r[3] = 0; for (let q = -2; q <= 2; q++) { get(S, x + q * 2, y, at); for (let c = 0; c < 4; c++) r[c] += at[c] / 5; } return r; };
  const pass = (x0, y0, x1, y1, fn) => {          // fn writes the new colour of (x, y) into `out`, or returns false to keep it
    const copy = src.slice();
    for (let py = Math.max(0, Math.floor(y0 * k) - Y0); py < Math.min(h, y1 * k - Y0); py++) for (let px = Math.max(0, Math.floor(x0 * k) - X0); px < Math.min(w, x1 * k - X0); px++)
      if (fn(copy, (px + X0) / k, (py + Y0) / k) !== false) src.set(out, (py * w + px) * 4);
  };

  if (look.brow && look.brow !== 'natural') BROWS[mood].forEach((pts, side) => {
    const H = side ? 15 : 17, [ax, ay] = pts[0], [bx, by] = pts[5], mid = pts.reduce((s, p) => s + p[1], 0) / 6, line = x => mid + (by - ay) / (bx - ax) * .8 * (x - (ax + bx) / 2);
    const curve = x => { const t = (x - ax) / (bx - ax) * 5, i = Math.min(4, Math.max(0, Math.floor(t))); return pts[i][1] + (pts[i + 1][1] - pts[i][1]) * (Math.min(6, Math.max(-1, t)) - i); };
    const s = brow.s || 1, g = brow.g ?? 1;
    pass(ax - 16, Math.min(ay, by, mid) - 48, bx + 18, Math.max(ay, by) + 34, (S, x, y) => {
      const c = curve(x), outer = side ? (x - ax) / (bx - ax) : (bx - x) / (bx - ax), end = step(ax - 15, ax - 2, x) * (1 - step(bx + 3, bx + 16, x));
      const to = c + ((line(x) - c) * (brow.flat || 0) - (brow.lift || 0) * Math.max(0, outer) ** 1.3) * end, v = y - c, nv = (y - to) / s, near = Math.abs(v) < H, on = Math.abs(nv) < H;
      if (!near && !on) return false;
      get(S, x, y, out);
      if (near) { flat(S, x, c - H, hi); flat(S, x, c + H, lo); const t = (v + H) / (2 * H); for (let q = 0; q < 4; q++) out[q] += (hi[q] + (lo[q] - hi[q]) * t - out[q]) * end; }
      if (on) { flat(S, x, c - H, hi); flat(S, x, c + H, lo); get(S, x, c + nv, at); const t = (nv + H) / (2 * H); for (let q = 0; q < 3; q++) out[q] = Math.max(0, out[q] + Math.min(4, at[q] - hi[q] - (lo[q] - hi[q]) * t) * g * end); }
    });
  });

  const eyes = EYES[mood];
  if (eyes && (eye.drop || eye.up)) eyes.forEach(([cx, cy, a, b], side) => pass(cx - a - 6, cy - b - 62, cx + a + 6, cy + b + 34, (S, x, y) => {
    const dx = x - cx, dy = y - cy, u = dx * cos + dy * sin, v = -dx * sin + dy * cos, r = 1 - (u / a) ** 2; if (r <= 0) return false;
    const arc = Math.sqrt(r) * b, top = (eye.drop || 0) * arc, low = (eye.up || 0) * arc; let q = v, shade = 1;
    if (v < -arc + top) q = v - top * step(-arc - 40, -arc + top, v); else if (v > arc - low) q = v + low * (1 - step(arc - low, arc + 26, v)); else shade = .62 + .38 * step(-arc + top, -arc + top + 11, v);
    const read = (vv, r2) => get(S, cx + u * cos - vv * sin, cy + u * sin + vv * cos, r2);
    if (eye.single && q < -arc - 11 && q > -arc - 19) { read(-arc - 10.5, lo); read(-arc - 20, hi); const t = step(-arc - 19, -arc - 11, q); for (let c = 0; c < 4; c++) out[c] = hi[c] + (lo[c] - hi[c]) * t; const e = step(-arc - 11, -arc - 14, q); read(q, at); for (let c = 0; c < 4; c++) out[c] = at[c] + (out[c] - at[c]) * e; }
    else read(q, out);
    for (let c = 0; c < 3; c++) out[c] *= shade;
  }));

  const [nx, ny] = NOSE[mood];
  if (nose.bridge) pass(nx - 45, ny - 95, nx + 45, ny + 5, (S, x, y) => {   // a soft highlight and side shadow lift the bridge
    const u = (x - nx) * cos + (y - ny) * sin, v = -(x - nx) * sin + (y - ny) * cos, len = step(-82, -48, v) * (1 - step(-18, 2, v)), lit = bell((u + 1) / 9) * len * 15, dark = (bell((u - 15) / 7) + .7 * bell((u + 17) / 7)) * len * .1;
    get(S, x, y, out); for (let c = 0; c < 3; c++) out[c] = Math.min(out[3], out[c] * (1 - dark * (c ? 1.25 : .7)) + lit * (c === 2 ? .7 : 1));
  });

  const local = [];                                // features that are scaled or turned in place
  if (eyes && (eye.k || eye.tilt)) eyes.forEach(([cx, cy, a], side) => { const t = (side ? -1 : 1) * (eye.tilt || 0), s = 1 / (eye.k || 1); local.push([cx, cy, a * 1.4, Math.cos(t) * s, Math.sin(t) * s, -Math.sin(t) * s, Math.cos(t) * s, 0]); });
  if (nose.u) local.push([nx, ny, nose.r || 44, 1 / nose.u, 0, 0, 1 / nose.v, 1]);
  if (local.length || face.length) pass(215, 200, 700, 580, (S, x, y) => {
    let ox = 0, oy = 0;
    for (const [cx, cy, mx, my, r] of face) { const e = ((x - cx) ** 2 + (y - cy) ** 2) / (r * r); if (e < 5) { const f = Math.exp(-e); ox -= mx * f; oy -= my * f; } }
    for (const [cx, cy, R, A, B, C, D, lean] of local) {
      const dx = x - cx, dy = y - cy, e = (dx * dx + dy * dy) / (R * R); if (e > 2.6) continue; const f = Math.exp(-(e ** 2.2));
      if (lean) { const u = dx * cos + dy * sin, v = -dx * sin + dy * cos, U = u * (A - 1) * f, V = v * (D - 1) * f; ox += U * cos - V * sin; oy += U * sin + V * cos; }
      else { ox += (A * dx + B * dy - dx) * f; oy += (C * dx + D * dy - dy) * f; }
    }
    if (Math.abs(ox) + Math.abs(oy) < .02) return false; get(S, x + ox, y + oy, out);
  });
  for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i += 4) { const o = ((y + Y0) * n + x + X0) * 4, a = src[i + 3] / 255; if (a > .004) { d[o] = src[i] / a; d[o + 1] = src[i + 1] / a; d[o + 2] = src[i + 2] / a; } d[o + 3] = src[i + 3]; }
}
// Where the eyes are after shaping, for the blink and gaze
export function eyeBox(mood, look) {
  const E = EYES[mood]; if (!E) return null; const e = EYE[look?.eye] || {}, k = e.k || 1;
  return E.flatMap(([x, y, a, b]) => { const t = (e.drop || 0) * b, l = (e.up || 0) * b; return [x, y + (t - l) / 2 * k, a * k, (b - (t + l) / 2) * k]; });
}

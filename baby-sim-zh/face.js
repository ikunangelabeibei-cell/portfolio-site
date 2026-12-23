// Face shape, eyes, nose and eyebrows. Works on the finished picture of any expression, so the child keeps the
// same features when they smile, cry or fall asleep. All positions are in a 1000 x 1000 picture.
const T = -.19;                                   // the head leans this much
export const EYES = {                             // centre x, y, half width, half height
  happy: [[396, 347, 38, 29], [533, 320, 37, 29]], curious: [[401, 353, 40, 30], [535, 310, 37, 32]], sad: [[396, 350, 36, 27], [533, 325, 36, 26]],
};
const NOSE = { happy: [473, 370], curious: [479, 374], sad: [478, 377], cry: [478, 365], sleepy: [478, 373] };
const BROWS = { "happy": [[[332, 334.6], [348, 307.4], [365, 290.8], [381, 281.9], [398, 277.8], [415, 275.8]], [[494, 257.1], [507, 252.5], [521, 250.1], [534, 250.9], [548, 255.9], [562, 266.2]]], "curious": [[[332, 349.8], [348, 317.3], [365, 296.8], [381, 285.5], [398, 280.3], [415, 278.2]], [[490, 251.8], [504, 246.3], [518, 243.6], [532, 244.5], [546, 249.8], [560, 260.3]]], "sad": [[[330, 343.2], [347, 321.5], [364, 308.2], [381, 299.2], [398, 290.1], [415, 276.9]], [[490, 261.5], [504, 264.9], [518, 265.9], [533, 266.3], [547, 267.7], [562, 271.7]]], "cry": [[[330, 342.6], [347, 319.4], [364, 303.3], [381, 292.1], [398, 283.6], [415, 275.6]], [[492, 258.4], [506, 259.0], [520, 260.2], [534, 262.3], [548, 265.7], [562, 270.7]]], "sleepy": [[[332, 336.3], [348, 314.4], [365, 298.8], [381, 288.8], [398, 283.8], [415, 283.0]], [[495, 263.9], [508, 258.3], [521, 255.4], [535, 255.5], [548, 259.0], [562, 266.3]]] };

// Lid lines traced on each open eye, in eye coordinates (across, down): where the lashes meet the eyeball, and the lower rim
const LIDS = {
  happy: [{ t: [[-36, 12], [-33, 2], [-30, -4], [-20, -16], [-10, -21.5], [0, -23], [10, -22], [20, -15], [28, -3], [32, 9]], b: [[-36, 12], [-20, 19], [-10, 23], [0, 25.5], [10, 25], [20, 23], [32, 17]] },
    { t: [[-31, 5], [-28, -6], [-24, -13], [-20, -18], [-10, -23], [0, -25], [10, -22], [20, -14], [27, -3], [31, 9]], b: [[-31, 14], [-24, 21], [-10, 23.5], [0, 22.5], [10, 20], [20, 16], [31, 10]] }],
  curious: [{ t: [[-36, 12], [-34, 4], [-30, -4], [-20, -16], [-10, -22], [0, -23.5], [10, -22], [20, -15], [28, -1], [33, 12]], b: [[-36, 13], [-20, 20], [-10, 25], [0, 27.5], [10, 26.5], [20, 23], [33, 16]] },
    { t: [[-32, 5], [-29, -4], [-25, -9], [-20, -14], [-10, -20], [0, -21], [10, -18], [20, -10], [27, 1], [30, 10]], b: [[-32, 18], [-24, 28], [-10, 31], [0, 30], [10, 26], [20, 20], [30, 10]] }],
  sad: [{ t: [[-35, 10], [-33, 3], [-30, -3], [-20, -14], [-10, -20], [0, -22], [10, -21], [20, -16], [28, -5], [34, 10]] }, { t: [[-30, 3], [-28, -5], [-24, -12], [-20, -18], [-10, -25], [0, -27], [10, -23], [20, -16], [28, -6], [33, 8]] }],
};
// drop: upper lid comes down, lift: lower lid comes up, rise: outer corner goes up, long: outer corner goes out, k: size
export const EYE = {
  round: null, almond: { drop: 5, lift: 3, rise: 3, long: 3 }, single: { drop: 7, lift: 2, rise: 1, long: 2, single: true },
  phoenix: { drop: 6, lift: 3, rise: 5, long: 5 }, puppy: { drop: 5, lift: 0, rise: -6, long: 2 }, small: { k: .85 },
};
export const BROW = { natural: {}, straight: { flat: .8 }, thick: { s: 1.55, g: 1.35 }, light: { s: .85, g: .45 }, raised: { lift: 11, flat: .35, g: 1.1 } };
export const NOSES = { button: {}, small: { u: .8, v: .82 }, high: { u: .86, v: 1.08, bridge: 1 }, wide: { u: 1.26, v: 1.04 } };
// Both sides move the same amount, measured across the leaning head. cheek / jaw: outline out (+) or in (-); chin: longer (+); point: narrower chin
export const FACES = {
  round: null, oval: { cheek: -7, jaw: -13, chin: 9, point: 3 }, heart: { cheek: -7, jaw: -22, chin: 9, point: 12 }, chubby: { cheek: 11, jaw: 9, chin: 0, point: -5 },
};
const step = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
const bell = x => Math.exp(-x * x);
const cos = Math.cos(T), sin = Math.sin(T), FC = Math.cos(-.13), FS = Math.sin(-.13);

export function shapeFace(img, n, mood, look) {
  const eye = EYE[look.eye], brow = BROW[look.brow] || {}, nose = NOSES[look.nose] || {}, face = FACES[look.face], k = n / 1000, d = img.data;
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

  if (eye && EYES[mood]) EYES[mood].forEach(([cx, cy, a, b], side) => {
    const { t: top, b: rim } = LIDS[mood][side], out1 = side ? 1 : -1, from = top[0][0], to = top.at(-1)[0], mid = (from + to) / 2, half = (to - from) / 2;
    const line = (L, u) => { let q = 0; while (q < L.length - 2 && u > L[q + 1][0]) q++; const p0 = L[Math.max(0, q - 1)], p1 = L[q], p2 = L[q + 1], p3 = L[Math.min(L.length - 1, q + 2)], t = Math.min(1, Math.max(0, (u - p1[0]) / (p2[0] - p1[0]))); const m1 = (p2[1] - p0[1]) / (p2[0] - p0[0]) * (p2[0] - p1[0]), m2 = (p3[1] - p1[1]) / (p3[0] - p1[0]) * (p2[0] - p1[0]); return (2 * t ** 3 - 3 * t * t + 1) * p1[1] + (t ** 3 - 2 * t * t + t) * m1 + (3 * t * t - 2 * t ** 3) * p2[1] + (t ** 3 - t * t) * m2; };
    const at2 = (S, u, v, r) => get(S, cx + u * cos - v * sin, cy + u * sin + v * cos, r);
    if (eye.drop) pass(cx - 50, cy - 62, cx + 50, cy + 60, (S, x, y) => {   // lids slide along their own line; the iris stays round
      const u = (x - cx) * cos + (y - cy) * sin, v = -(x - cx) * sin + (y - cy) * cos, z = (u - mid) / half; if (Math.abs(z) >= 1) return false;
      const p = (1 - z * z) ** .8, d = eye.drop * p, L = line(top, u) + d;
      at2(S, u, v, out);
      if (v > L - .8) {                            // inside the eye: a soft shadow under the lid
        const sh = 1 - .45 * Math.min(1, d / 5) * (1 - step(0, 9, v - L)); for (let c = 0; c < 3; c++) out[c] *= sh;
        if (rim && eye.lift) { const M = line(rim, u) - eye.lift * p; if (v > M - .8) { const e = v - M; at2(S, u, v + eye.lift * p * (1 - step(3, 26, e)), hi); const f = step(-.8, .8, e); for (let c = 0; c < 4; c++) out[c] += (hi[c] - out[c]) * f; } }
      }
      if (v < L + .8) {
        const e = L - v, skip = eye.single ? 6.5 * step(3.5, 6, e) * step(0, .35, p) * (1 - step(-.7, .5, z * out1)) : 0;
        at2(S, u, v - (d + skip) * (1 - step(9, 30, e)), hi); const f = 1 - step(-.8, .8, v - L); for (let c = 0; c < 4; c++) out[c] += (hi[c] - out[c]) * f;
      }
    });
    if (eye.rise || eye.long) pass(cx - 75, cy - 62, cx + 75, cy + 62, (S, x, y) => {
      const u = (x - cx) * cos + (y - cy) * sin, v = -(x - cx) * sin + (y - cy) * cos, q = u * out1, f = step(2, 34, q) * (1 - step(38, 66, q)) * (1 - step(16, 46, Math.abs(v - 4))); if (f < .004) return false;
      at2(S, u - out1 * eye.long * f, v + eye.rise * f, out);
    });
    if (eye.k) pass(cx - 75, cy - 70, cx + 75, cy + 70, (S, x, y) => { const dx = x - cx, dy = y - cy, r = Math.hypot(dx / 58, dy / 47); if (r >= 1) return false; const f = 1 + (1 / eye.k - 1) * (1 - step(.62, 1, r)); get(S, cx + dx * f, cy + dy * f, out); });
  });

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

  const [nx, ny] = NOSE[mood];
  if (nose.bridge) pass(nx - 45, ny - 95, nx + 45, ny + 5, (S, x, y) => {   // a soft highlight and side shadow lift the bridge
    const u = (x - nx) * cos + (y - ny) * sin, v = -(x - nx) * sin + (y - ny) * cos, len = step(-82, -48, v) * (1 - step(-18, 2, v)), lit = bell((u + 1) / 9) * len * 15, dark = (bell((u - 17) / 12) + .7 * bell((u + 19) / 12)) * len * .045;
    get(S, x, y, out); for (let c = 0; c < 3; c++) out[c] = Math.min(out[3], out[c] * (1 - dark * (c ? 1.25 : .7)) + lit * (c === 2 ? .7 : 1));
  });

  if (nose.u || face) pass(215, 200, 700, 580, (S, x, y) => {
    let ox = 0, oy = 0;
    if (face) {                                     // head coordinates: u across, v down from the nose
      const X = x - 468, Y = y - 375, u = X * FC + Y * FS, v = -X * FS + Y * FC, s = Math.sign(u), r = Math.abs(u);
      const side = step(62, 122, r) * (1 - step(165, 235, r)), du = side * (face.cheek * bell((v - 28) / 52) + face.jaw * bell((v - 88) / 40)) - face.point * step(12, 60, r) * (1 - step(80, 140, r)) * bell((v - 122) / 24);
      const dv = face.chin * step(78, 122, v) * (1 - step(135, 185, v)) * (1 - step(50, 135, r));
      const U = -s * du, V = -dv; ox += U * FC - V * FS; oy += U * FS + V * FC;
    }
    if (nose.u) {
      const dx = x - nx, dy = y - ny, u = dx * cos + dy * sin, v = -dx * sin + dy * cos, e = Math.hypot(u / 40, v / (v < 0 ? 40 : 27));
      if (e < 1) { const f = 1 - step(.5, 1, e), U = u * (1 / nose.u - 1) * f, V = v * (1 / nose.v - 1) * f; ox += U * cos - V * sin; oy += U * sin + V * cos; }
    }
    if (Math.abs(ox) + Math.abs(oy) < .02) return false; get(S, x + ox, y + oy, out);
  });
  for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i += 4) { const o = ((y + Y0) * n + x + X0) * 4, a = src[i + 3] / 255; if (a > .004) { d[o] = src[i] / a; d[o + 1] = src[i + 1] / a; d[o + 2] = src[i + 2] / a; } d[o + 3] = src[i + 3]; }
}
// Where the eyes are after shaping, for the blink and gaze
export function eyeBox(mood, look) {
  const E = EYES[mood]; if (!E) return null; const e = EYE[look?.eye]; if (!e) return E.flat(); const { drop = 0, lift = 0, long = 0, k = 1 } = e;
  return E.flatMap(([x, y, a, b]) => [x, y + (drop - lift) / 2, (a + long / 2) * k, (b - (drop + lift) / 2) * k]);
}

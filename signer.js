// Draws the signer and moves it through the steps in signs.js. No libraries.
// The signers are 3D models: people.js holds their bodies, faces, hair and clothes, and hand.js
// holds the hand. Everything is lit and drawn live, so the face and fingers can move freely.
{
/* ---------- small vector helpers ---------- */
const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const mul = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const len = a => Math.hypot(...a);
const norm = a => mul(a, 1 / (len(a) || 1));
const mix = (a, b, t) => a + (b - a) * t;
const mix3 = (a, b, t) => a.map((v, i) => mix(v, b[i], t));
const rad = d => d * Math.PI / 180;

/* Rotation from three axes to a quaternion, and back */
function toQuat(x, y, z) {
  const m = [x[0], y[0], z[0], x[1], y[1], z[1], x[2], y[2], z[2]], tr = m[0] + m[4] + m[8];
  let q;
  if (tr > 0) { const s = Math.sqrt(tr + 1) * 2; q = [(m[7] - m[5]) / s, (m[2] - m[6]) / s, (m[3] - m[1]) / s, s / 4]; }
  else if (m[0] > m[4] && m[0] > m[8]) { const s = Math.sqrt(1 + m[0] - m[4] - m[8]) * 2; q = [s / 4, (m[1] + m[3]) / s, (m[2] + m[6]) / s, (m[7] - m[5]) / s]; }
  else if (m[4] > m[8]) { const s = Math.sqrt(1 + m[4] - m[0] - m[8]) * 2; q = [(m[1] + m[3]) / s, s / 4, (m[5] + m[7]) / s, (m[2] - m[6]) / s]; }
  else { const s = Math.sqrt(1 + m[8] - m[0] - m[4]) * 2; q = [(m[2] + m[6]) / s, (m[5] + m[7]) / s, s / 4, (m[3] - m[1]) / s]; }
  return q;
}
function turn(q, v) {
  const u = [q[0], q[1], q[2]], t = mul(cross(u, v), 2);
  return add(add(v, mul(t, q[3])), cross(u, t));
}
function slerp(a, b, t) {
  let d = a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3];
  if (d < 0) { b = b.map(v => -v); d = -d; }
  if (d > 0.9995) { const q = a.map((v, i) => mix(v, b[i], t)), l = Math.hypot(...q); return q.map(v => v / l); }
  const o = Math.acos(d), s = Math.sin(o);
  return a.map((v, i) => (v * Math.sin((1 - t) * o) + b[i] * Math.sin(t * o)) / s);
}

/* ---------- hand shapes ----------
   fingers: index, middle, ring, little. Each is [knuckle bend, middle bend, tip bend, spread] in degrees.
   thumb: three points in hand space (toward thumb side, toward fingertips, out of the palm). */
const UP = [0, 4, 4, 0], FIST = [84, 100, 58, 0];
const THUMB = {
  side: [[0.2, 0.18, 0.06], [0.215, 0.32, 0.06], [0.2, 0.44, 0.06]],
  out: [[0.25, 0.17, 0.05], [0.37, 0.28, 0.06], [0.46, 0.38, 0.06]],
  fistSide: [[0.21, 0.2, 0.09], [0.225, 0.34, 0.13], [0.215, 0.46, 0.13]],
  up: [[0.25, 0.15, 0.1], [0.4, 0.18, 0.12], [0.53, 0.2, 0.11]],
  front: [[0.2, 0.18, 0.15], [0.15, 0.28, 0.28], [0.0, 0.29, 0.31]],
  hold: [[0.18, 0.17, 0.14], [0.1, 0.26, 0.25], [-0.03, 0.29, 0.3]],
  under: [[0.2, 0.16, 0.14], [0.2, 0.27, 0.27], [0.16, 0.37, 0.37]]
};
const SHAPES = {
  loose: { fingers: [[18, 22, 12, 2], [22, 25, 14, 0], [26, 28, 16, -2], [30, 30, 18, -4]], thumb: THUMB.side },
  flat: { fingers: [UP, UP, UP, UP], thumb: THUMB.side },
  five: { fingers: [[4, 6, 4, 14], [2, 5, 4, 3], [4, 6, 4, -9], [6, 8, 5, -22]], thumb: THUMB.out },
  a: { fingers: [FIST, FIST, FIST, FIST], thumb: THUMB.fistSide },
  s: { fingers: [FIST, FIST, FIST, FIST], thumb: THUMB.front },
  thumbUp: { fingers: [FIST, FIST, FIST, FIST], thumb: THUMB.up },
  one: { fingers: [UP, FIST, FIST, FIST], thumb: THUMB.hold },
  h: { fingers: [UP, UP, FIST, FIST], thumb: THUMB.hold },
  noOpen: { fingers: [[22, 8, 6, 2], [22, 8, 6, -2], FIST, FIST], thumb: THUMB.under },
  noShut: { fingers: [[62, 26, 12, 1], [62, 26, 12, -1], FIST, FIST], thumb: "meet" },
  y: { fingers: [FIST, FIST, FIST, [2, 5, 4, -14]], thumb: [[0.25, 0.17, 0.05], [0.39, 0.26, 0.06], [0.5, 0.33, 0.06]] },
  flatO: { fingers: [[52, 24, 10, -3], [54, 24, 10, 0], [54, 26, 12, 3], [50, 28, 14, 7]], thumb: "meet" },
  fiveUp: { fingers: [[30, 14, 6, 14], [2, 5, 4, 3], [30, 14, 6, -9], [6, 8, 5, -22]], thumb: THUMB.out },
  fiveDown: { fingers: [[4, 6, 4, 14], [30, 14, 6, 3], [4, 6, 4, -9], [32, 14, 6, -22]], thumb: THUMB.out },
  w: { fingers: [[2, 4, 4, 13], [0, 4, 4, 0], [2, 4, 4, -13], [80, 70, 40, 0]], thumb: [[0.18, 0.17, 0.14], [0.08, 0.27, 0.25], [-0.06, 0.32, 0.27]] },
  c: { fingers: [[34, 38, 26, 1], [34, 38, 26, 0], [34, 38, 26, -1], [34, 40, 28, -2]], thumb: [[0.2, 0.15, 0.17], [0.2, 0.22, 0.32], [0.14, 0.3, 0.43]] },
  bent: { fingers: [[62, 6, 4, 0], [62, 6, 4, 0], [62, 6, 4, 0], [62, 8, 4, 0]], thumb: THUMB.side },
  eight: { fingers: [[4, 6, 4, 10], [58, 12, 6, 0], [6, 8, 5, -8], [8, 8, 5, -20]], thumb: THUMB.out },
  cup: { fingers: [[66, 26, 14, 2], [66, 26, 14, 0], [66, 28, 14, -2], [66, 30, 16, -4]], thumb: [[0.21, 0.18, 0.1], [0.25, 0.31, 0.13], [0.24, 0.43, 0.16]] },
  claw: { fingers: [[26, 24, 14, 10], [26, 24, 14, 2], [28, 26, 14, -6], [30, 28, 16, -15]], thumb: [[0.22, 0.18, 0.14], [0.27, 0.3, 0.24], [0.26, 0.42, 0.31]] }
};
/* ---------- the hand's bones ----------
   Bone 0 is the palm, 1 to 3 the thumb, then four for each finger (the first of each is unused). */
const BIND = HAND_MESH.bind, TIPS = HAND_MESH.tips;
const BASE = [0, 1, 2, 3].map(i => BIND[5 + i * 4]);
const BONES = [0, 1, 2, 3].map(i => { const a = 5 + i * 4; return [len(sub(BIND[a + 1], BIND[a])), len(sub(BIND[a + 2], BIND[a + 1])), len(sub(TIPS[i], BIND[a + 2])) + 0.04]; });
const THICK = [[0.06, 0.054, 0.05, 0.042], [0.061, 0.056, 0.051, 0.043], [0.059, 0.053, 0.048, 0.041], [0.051, 0.046, 0.042, 0.037], [0.08, 0.066, 0.057, 0.045]];
const THUMB_ROOT = [0.1, 0.1, 0.06];

function fingerPoints(i, [a, b, c, s]) {
  const pts = [BASE[i]], sp = rad(s);
  let bend = 0;
  [a, b, c].forEach((d, n) => {
    bend += rad(d);
    const f = Math.cos(bend), dir = [Math.sin(sp) * f, Math.cos(sp) * f, Math.sin(bend)];
    pts.push(add(pts[n], mul(dir, BONES[i][n])));
  });
  return pts;
}
// A full hand in hand space: 4 fingers of 4 points, then the thumb
function handPoints(name) {
  const s = SHAPES[name], fingers = s.fingers.map((f, i) => fingerPoints(i, f));
  let thumb = s.thumb;
  if (thumb === "meet") {
    const tip = add(mul(add(fingers[0][3], fingers[1][3]), 0.5), [0.03, -0.06, -0.03]);
    thumb = [[0.2, 0.16, 0.13], add(mul(add([0.2, 0.16, 0.13], tip), 0.5), [0.045, -0.01, 0.03]), tip];
  }
  return [...fingers, [THUMB_ROOT, ...thumb]];
}
const HANDS = Object.fromEntries(Object.keys(SHAPES).map(k => [k, handPoints(k)]));
const REFS = {
  wrist: () => [0, 0, 0],
  palm: () => [0, 0.24, 0.06],
  mid: () => [0.1, 0.62, 0],
  tips: h => mul(add(h[0][3], h[1][3]), 0.5),
  thumb: h => h[4][3],
  index: h => h[0][3],
  middle: h => h[1][3]
};

/* ---------- faces ---------- */
const FACES = { // brow height, brow slant (minus = worried, plus = frown), smile, mouth open
  calm: [0, 0, 0.45, 0], smile: [0.03, 0, 1, 0.25], raise: [0.07, 0, 0.55, 0.1], ask: [-0.03, 0.42, 0.1, 0.12],
  sad: [0.02, -1, -0.6, 0], plead: [0.06, -0.8, 0.3, 0], query: [0.12, -0.1, 0.35, 0.15], plain: [0, 0, 0.35, 0], firm: [-0.02, 0.35, -0.1, 0]
};

/* ---------- the two signers ---------- */
const PEOPLE = {
  woman: { arm: 1.0, hand: 1.02, sh: PEOPLE_MESH.woman.arms.L.sh, warm: 0.05,
    paint: { skin: "#835a3b", blood: "#ffa08c", shirt: "#1a6165", hair: "#2b1c14", hairL: "#5f3f2a", iris: "#417585" },
    tones: { light: [0.48, 1, 0.93, 0.88], medium: [0.72, 1, 0.95, 0.88], deep: [1, 1, 1, 1] } },
  man: { arm: 1.2, hand: 1.14, sh: PEOPLE_MESH.man.arms.L.sh, warm: 0.22,
    paint: { skin: "#67492f", blood: "#ffb59c", shirt: "#24375f", hair: "#191412", hairL: "#3d3029", iris: "#5e4030" },
    tones: { light: [0.44, 1, 0.93, 0.86], medium: [0.64, 1, 0.94, 0.86], deep: [1, 1, 1, 1] } }
};
const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255);

/* ---------- arms ---------- */
const UPPER = 1.08, FORE = 0.98;
// Where the shoulder and elbow are when the wrist is at w
function armOf(w, side, who, sh = [-who.sh[0] * side, who.sh[1], who.sh[2]]) {
  let d = sub(w, sh);
  const D = Math.min(len(d), UPPER + FORE - 0.01); d = norm(d);
  const along = (UPPER * UPPER - FORE * FORE + D * D) / (2 * D), out = Math.sqrt(Math.max(0, UPPER * UPPER - along * along));
  const hint = [-(0.55 + Math.max(0, w[1] - 0.5) * 0.6) * side, -1, -0.25], pole = norm(sub(hint, mul(d, dot(hint, d))));
  return [sh, add(add(sh, mul(d, along)), mul(pole, out))];
}

/* ---------- turn steps into poses ----------
   A pose is one flat list of numbers: for each hand its turn (4), wrist (3) and finger points (60),
   then the face (4) and head (3). */
const HAND_N = 67, POSE_N = HAND_N * 2 + 7;
function solveHand(h, side, who) {
  const y = norm(h.f), z = norm(sub(h.p, mul(y, dot(h.p, y)))), x = cross(y, z);
  const q = toQuat(x, y, z), pts = HANDS[h.shape], ref = REFS[h.ref](pts);
  return [...q, ...sub(h.at, mul(turn(q, [ref[0] * side, ref[1], ref[2]]), who.hand)), ...pts.flat(2)];
}
// A name such as #SAM is a word to spell: the signer waits while the page shows the letters
const movesOf = n => n[0] === "#" ? [{ go: 0.4, hold: 0.7 * (n.length - 1), R: REST_R, face: "smile" }] : MOVES[n];

// mood, if given, sets the face for the whole sentence
function build(names, mood, who = PEOPLE.woman) {
  let R = REST_R, L = REST_L, t = 0;
  const keys = [];
  const pose = (s, word) => {
    if (s.R) R = s.R;
    if (s.L) L = s.L;
    const head = { nod: word >= 0 && mood === "query" ? 0.14 : 0, turn: 0, tilt: 0, ...s.head };
    const v = [...solveHand(R, 1, who), ...solveHand(L, -1, who), ...FACES[word >= 0 && mood || s.face || "calm"], head.nod, head.turn, head.tilt], last = keys[keys.length - 1];
    // A turn can be written two ways. Keep the one nearest to the step before.
    if (last) [0, HAND_N].forEach(o => { let d = 0; for (let i = 0; i < 4; i++) d += v[o + i] * last.v[o + i]; if (d < 0) for (let i = 0; i < 4; i++) v[o + i] *= -1; });
    keys.push({ t, word, v });
  };
  const hold = s => { t += s; keys.push({ ...keys[keys.length - 1], t }); };
  pose({}, -1);
  names.forEach((n, w) => movesOf(n).forEach((s, i) => {
    if (!i && !s.L) L = REST_L;
    t += s.go; pose(s, w);
    if (s.hold) hold(s.hold);
  }));
  R = REST_R; L = REST_L;
  t += 0.6; pose({}, -1);
  hold(0.5);
  slopes(keys);
  // More than once, because moving a hand also moves its forearm
  separate(keys, who); for (let n = 0; n < 2 && keys.apart; n++) separate(keys, who);
  return keys;
}
// How fast each number is changing at each step. The hands glide through a step they only
// pass, and slow to a stop where they turn back or wait.
function slopes(keys) {
  const n = keys.length;
  keys.forEach(k => { k.m = new Float64Array(POSE_N); });
  for (let i = 1; i < n - 1; i++) {
    const a = keys[i - 1], b = keys[i], c = keys[i + 1], h0 = b.t - a.t, h1 = c.t - b.t;
    if (h0 < 1e-6 || h1 < 1e-6) continue;
    for (let j = 0; j < POSE_N; j++) {
      const d0 = (b.v[j] - a.v[j]) / h0, d1 = (c.v[j] - b.v[j]) / h1;
      if (d0 * d1 > 0) { const w0 = 2 * h1 + h0, w1 = h1 + 2 * h0; b.m[j] = (w0 + w1) / (w0 / d0 + w1 / d1); }
    }
  }
}
// The pose at one moment, straight from the steps
function plain(keys, time) {
  let i = 1;
  while (i < keys.length - 1 && keys[i].t < time) i++;
  const a = keys[i - 1], b = keys[i], h = b.t - a.t || 1, t = Math.min(1, Math.max(0, (time - a.t) / h)), t2 = t * t, t3 = t2 * t;
  const p0 = 2 * t3 - 3 * t2 + 1, m0 = (t3 - 2 * t2 + t) * h, p1 = 3 * t2 - 2 * t3, m1 = (t3 - t2) * h, v = new Float64Array(POSE_N);
  for (let j = 0; j < POSE_N; j++) v[j] = p0 * a.v[j] + m0 * a.m[j] + p1 * b.v[j] + m1 * b.m[j];
  // Between two signs, and to and from rest, the hands swing through a small arc instead of a straight line
  if (a.word !== b.word) [0, HAND_N].forEach((o, n) => {
    const dy = b.v[o + 5] - a.v[o + 5], far = Math.hypot(b.v[o + 4] - a.v[o + 4], dy, b.v[o + 6] - a.v[o + 6]), s = Math.sin(Math.PI * p1) * Math.min(0.2, far * 0.13);
    v[o + 4] += (n ? 1 : -1) * s * 0.8; v[o + 6] += s;
  });
  return v;
}
// Real arms do not turn sharp corners. Each moment is blended with the moments around it, and the
// fingers and the turn of the wrist come a little after the arm, the way a relaxed hand follows.
const SOFT = [[-0.05, 0.12], [-0.025, 0.23], [0, 0.3], [0.025, 0.23], [0.05, 0.12]], TRAIL = 0.03;
function sample(keys, time) {
  let at = 1; while (at < keys.length - 1 && keys[at].t < time) at++;
  const v = new Float64Array(POSE_N), b = keys[at];
  SOFT.forEach(([d, w]) => {
    const now = plain(keys, time + d), late = plain(keys, time + d - TRAIL);
    for (let j = 0; j < POSE_N; j++) { const o = j < HAND_N ? j : j - HAND_N, arm = j < HAND_N * 2 && o >= 4 && o < 7; v[j] += w * (arm || j >= HAND_N * 2 ? now[j] : late[j]); }
  });
  const hand = o => {
    const q = Array.from(v.slice(o, o + 4)), l = Math.hypot(...q), pts = [];
    for (let f = 0; f < 5; f++) { pts.push([]); for (let k = 0; k < 4; k++) { const e = o + 7 + f * 12 + k * 3; pts[f].push([v[e], v[e + 1], v[e + 2]]); } }
    return { q: q.map(x => x / l), wrist: Array.from(v.slice(o + 4, o + 7)), pts };
  };
  const p = { word: b.word, R: hand(0), L: hand(HAND_N), face: Array.from(v.slice(HAND_N * 2, HAND_N * 2 + 4)), head: { nod: v[POSE_N - 3], turn: v[POSE_N - 2], tilt: v[POSE_N - 1] } };
  if (keys.apart) { // move the hands by the space they need, see below
    const x = Math.max(0, time) * RATE, n = Math.min(keys.apart.length - 1, Math.floor(x)), A = keys.apart[n], B = keys.apart[Math.min(keys.apart.length - 1, n + 1)];
    p.R.wrist = add(p.R.wrist, mix3(A[0], B[0], x - n)); p.L.wrist = add(p.L.wrist, mix3(A[1], B[1], x - n));
  }
  return p;
}

/* ---------- keep the hands from passing into each other ----------
   Every hand is treated as a set of rounded rods. Where rods of the two hands overlap, the hands
   are moved apart until they only touch. This is worked out once for the whole movement. */
const RATE = 60;
function rods(h, side, who) {
  const k = who.hand, W = p => add(h.wrist, mul(turn(h.q, [p[0] * side, p[1], p[2]]), k)), out = [], elbow = armOf(h.wrist, side, who)[1];
  h.pts.forEach((f, i) => { const w = f.map(W); for (let n = i === 4 ? 1 : 0; n < 3; n++) out.push([w[n], w[n + 1], THICK[i][n] * k, THICK[i][n + 1] * k]); });
  BASE.forEach(b => out.push([W([b[0] * 0.6, 0.06, 0]), W([b[0], b[1], 0]), 0.07 * k, 0.062 * k]));
  out.push([mix3(h.wrist, elbow, 0.45), h.wrist, 0.1 * who.arm, 0.078 * who.arm]);
  return out;
}
// Rods as plain numbers: both ends, both widths, then the middle and how far the rod reaches from it
const flatRods = (h, side, who) => rods(h, side, who).map(([a, b, r, s]) => [...a, ...b, r, s, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2, len(sub(a, b)) / 2 + Math.max(r, s)]);
// The deepest overlap when the first hand is moved by m: [depth, direction]
function deepest(A, B, m) {
  let depth = 0.004, nx = 0, ny = 0, nz = 0;
  for (const a of A) for (const b of B) {
    const mx = a[8] + m[0] - b[8], my = a[9] + m[1] - b[9], mz = a[10] + m[2] - b[10], reach = a[11] + b[11];
    if (mx * mx + my * my + mz * mz > reach * reach) continue;
    // the closest points of the two rods
    const px = a[0] + m[0], py = a[1] + m[1], pz = a[2] + m[2], ux = a[3] - a[0], uy = a[4] - a[1], uz = a[5] - a[2], vx = b[3] - b[0], vy = b[4] - b[1], vz = b[5] - b[2], wx = px - b[0], wy = py - b[1], wz = pz - b[2];
    const aa = ux * ux + uy * uy + uz * uz, e = vx * vx + vy * vy + vz * vz, f = vx * wx + vy * wy + vz * wz, c = ux * wx + uy * wy + uz * wz, k = ux * vx + uy * vy + uz * vz, den = aa * e - k * k;
    let s = den > 1e-9 ? Math.min(1, Math.max(0, (k * f - c * e) / den)) : 0, t = (k * s + f) / e;
    if (t < 0) { t = 0; s = Math.min(1, Math.max(0, -c / aa)); } else if (t > 1) { t = 1; s = Math.min(1, Math.max(0, (k - c) / aa)); }
    const x = wx + ux * s - vx * t, y = wy + uy * s - vy * t, z = wz + uz * s - vz * t, d = a[6] + (a[7] - a[6]) * s + b[6] + (b[7] - b[6]) * t - Math.sqrt(x * x + y * y + z * z);
    if (d > depth) { depth = d; nx = x; ny = y; nz = z; }
  }
  return depth > 0.004 ? [depth, [nx, ny, nz]] : null;
}
function separate(keys, who) {
  const end = keys[keys.length - 1].t, N = Math.ceil(end * RATE) + 1;
  // If one hand waits as a base during a sign, only the other hand gives way
  const still = {};
  keys.forEach((k, i) => { const a = keys[i - 1]; if (!a || a.word !== k.word) return; const w = o => Math.hypot(k.v[o + 4] - a.v[o + 4], k.v[o + 5] - a.v[o + 5], k.v[o + 6] - a.v[o + 6]); (still[k.word] = still[k.word] || [0, 0])[1] += w(HAND_N); });
  // Only the space between the hands matters, so one offset is kept for each moment
  const base = Array.from({ length: N }, (_, i) => { const p = sample(keys, i / RATE); return { word: p.word, A: flatRods(p.R, 1, who), B: flatRods(p.L, -1, who), mid: sub(add(p.R.wrist, turn(p.R.q, [0, 0.35, 0])), add(p.L.wrist, turn(p.L.q, [0, 0.35, 0]))) }; });
  let off = base.map(() => [0, 0, 0]);
  const before = keys.apart; if (!before) keys.worst = 0;
  const solve = first => off.forEach((o, i) => {
    const { A, B, mid } = base[i];
    for (let n = 0; n < 24; n++) {
      const hit = deepest(A, B, o);
      if (!hit) break;
      if (first) keys.worst = Math.max(keys.worst, hit[0]);
      // When two rods cross, their closest points say little, so use the way the hands face each other
      const trust = Math.min(1, len(hit[1]) / 0.05), dir = norm(add(mul(norm(hit[1]), trust), mul(norm(add(mid, o)), 1.05 - trust)));
      o = add(o, mul(dir, hit[0] * 1.05));
    }
    // Then bring them back until they are about to touch
    let keep = 1;
    if (len(o) > 0.02) for (let n = 0, step = 0.5; n < 6; n++, step /= 2) if (!deepest(A, B, mul(o, keep - step))) keep -= step;
    off[i] = mul(o, keep);
  });
  solve(!before);
  if (!keys.worst) return;
  for (let round = 0; round < 2; round++) {
    const W = [0.06, 0.1, 0.2, 0.28, 0.2, 0.1, 0.06];
    off = off.map((_, i) => W.reduce((sum, w, k) => add(sum, mul(off[Math.min(N - 1, Math.max(0, i + k - 3))], w)), [0, 0, 0]));
    solve();
  }
  let half = 0.5; // how much of the space the right hand gives, changing gently from sign to sign
  keys.apart = off.map((o, i) => { const st = still[base[i].word], want = st && st[1] < 0.01 ? 1 : 0.5; half += (want - half) * 0.15; const m = [mul(o, half), mul(o, half - 1)]; return before ? m.map((v, k) => add(v, before[i][k])) : m; });
}

/* ---------- drawing ----------
   One 3D scene: a person from people.js and two hands from hand.js, with one main light that
   casts shadows, soft light from the room, and a light from behind along the edges. */
const COMMON = `#version 300 es
precision highp float;`;
const VS = COMMON + `
layout(location=0) in vec3 v; layout(location=1) in vec3 nor; layout(location=2) in vec4 j; layout(location=3) in vec4 wt; layout(location=4) in vec4 info; layout(location=5) in vec3 ex;
uniform mat4 B[20], sun; uniform float zoom, caster; centroid out vec3 n, w3, e, ob; centroid out vec4 inf, sh;
void main(){ mat4 m = B[int(j.x)]*wt.x + B[int(j.y)]*wt.y + B[int(j.z)]*wt.z + B[int(j.w)]*wt.w; mat3 r = mat3(m);
 n = r*nor; w3 = (m*vec4(v,1.)).xyz; inf = info; ob = v; e = (info.y==2.||info.y==6.||info.y==7.) ? r*ex : ex;
 vec4 s = sun*vec4(w3 + normalize(n)*.012,1.); sh = s;
 if(caster>.5){ gl_Position = sun*vec4(w3,1.); return; }
 vec3 w = w3 - vec3(0.,.68,9.); float dep = -w.z; gl_Position = vec4(w.xy*zoom, (dep-4.)/10.*dep*2.-dep, dep); }`;
const FD = COMMON + ` centroid in vec4 inf; void main(){ if(inf.y==1. && inf.z<0.) discard; if(inf.y==7. && inf.z<0.) discard; }`;
const FS = COMMON + `
centroid in vec3 n, w3, e, ob; centroid in vec4 inf, sh; uniform vec4 tone; uniform vec3 skin, blood, shirt, hair, hairL, iris, gaze[2]; uniform float hand, lashes; uniform highp sampler2DShadow map; out vec4 o;
const vec3 L = vec3(-.40,.62,.675), L2 = vec3(.75,.12,.62), R1 = vec3(.62,.42,-.66), R2 = vec3(-.72,.3,-.62);
float hash(vec2 p){ return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453); }
float noise(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f); return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y); }
float shade(float soft){ vec3 p = sh.xyz*.5+.5; float s=0., a=hash(gl_FragCoord.xy)*6.28; mat2 m=mat2(cos(a),-sin(a),sin(a),cos(a));
 for(int i=0;i<12;i++){ float f=float(i)+.5, r=sqrt(f/12.)*soft, t=f*2.4; s+=texture(map, vec3(p.xy+m*vec2(cos(t),sin(t))*r, p.z-soft*.45)); } return s/12.; }
float ggx(float nh, float a){ float d=nh*nh*(a*a-1.)+1.; return a*a/(3.1416*d*d); }
vec3 film(vec3 c){ c*=1.02; c = c*(1.+c*.12)/(1.+c*.42); return pow(clamp(c,0.,1.), vec3(1./2.2)); }
void main(){
 float mat = floor(inf.y+.5), ao = inf.x; vec3 N = normalize(n), V = normalize(vec3(0.,.68,9.)-w3), H = normalize(L+V);
 bool back = !gl_FrontFacing; if(mat==1.||mat==4.||mat==7.||mat==2.) { if(dot(N,V)<0.) N=-N; }
 float nl = dot(N,L), nv = clamp(dot(N,V),.001,.9999), s = shade(mat==2.||mat==7.?.010:.0055), up = N.y*.5+.5; vec3 c;
 vec3 sky = mix(vec3(.46,.36,.33), vec3(.74,.78,.90), up)*.62*mix(vec3(ao*ao), vec3(ao), .55), key = vec3(1.42,1.27,1.12);
 float fres = pow(1.-nv, 3.2), rim = (max(dot(N,R1),0.)*.9+max(dot(N,R2),0.)*.55)*fres*ao*ao*2.2;
 vec3 fill = vec3(.30,.24,.27)*max(dot(N,L2)*.6+.4,0.)*ao;
 if(mat==0.){
  vec3 k = hand>.5 ? skin : pow(max(e,0.), vec3(2.2)); float shine = .4;
  if(hand>.5) { k = mix(k, k*blood, clamp(e.x,0.,1.)*.3); k = pow(k, vec3(mix(1.,.94,smoothstep(-.03,.07,ob.z)))); }
  k = pow(k, vec3(tone.x))*tone.yzw;
  vec3 wrap = vec3(.42,.2,.14), d = clamp((nl+wrap)/(1.+wrap),0.,1.); d *= d*.35+.65; vec3 ss = mix(vec3(s), vec3(1.), vec3(.16,.03,.015));
  c = k*(d*ss*key + sky + fill); c += k*vec3(.5,.12,.06)*pow(clamp(1.-abs(nl-.05),.0001,1.),6.)*.10*ao;
  float rough = shine; float sp = ggx(max(dot(N,H),0.),rough)*max(nl,0.)*s*(.045+.35*pow(1.-clamp(dot(H,V),0.,.9999),5.));
  c += sp*key*ao; c += rim*vec3(1.,.82,.72)*.75;
 } else if(mat==1.){
  if(inf.z<0.) discard;
  { vec2 f = ob.xy*vec2(2.6,5.2)+ob.zz*1.7; float n0=noise(f), nx=noise(f+vec2(.12,0.)), ny=noise(f+vec2(0.,.12)); N = normalize(N + vec3(n0-nx, n0-ny, 0.)*1.1); nl = dot(N,L); }
  float w = noise(ob.xy*vec2(210.,90.))*.5+noise(ob.yx*vec2(190.,70.))*.5; vec3 k = shirt*(.9+.2*w);
  float rib = smoothstep(.062,.056,inf.z); k *= 1.-.16*rib*step(.5,fract(atan(ob.x,ob.z+.1)*28.)) ; k *= 1.-.42*(smoothstep(.054,.059,inf.z)*smoothstep(.068,.062,inf.z)); if(back) k*=.35;
  c = k*(clamp((nl+.12)/1.12,0.,1.)*s*key + sky*1.05 + fill) + k*fres*.55*(sky+.15) + rim*vec3(.9,.9,1.)*.32*sqrt(shirt+.02);
 } else if(mat==2.||mat==7.||mat==6.){
  if(mat==7.&&inf.z<0.) discard;
  vec3 T = normalize(e); float id = floor(inf.w), t = (fract(inf.w)-.1)*1.25, u = inf.z;
  float st = mat==2. ? mix(noise(vec2(u*13.+id*7., t*2.+id)), noise(vec2(u*38.+id*3., t*3.)), .45) : mat==7. ? noise(vec2(ob.x*90.,ob.y*7.+ob.z*8.)) : .5;
  T = normalize(T + N*(st-.5)*.5); float tl = dot(T,L), th = dot(T,H), thb = dot(normalize(T+N*.22),H);
  float dif = clamp(mix(sqrt(max(1.-tl*tl,0.)), nl*.5+.5, .72),0.,1.);
  vec3 k = mix(hair, hairL, clamp(.08+st*.34+(mat==2.?t*t*.28:0.),0.,1.)); if(mat==6.) k = inf.w>1.9 ? mix(hair, hairL, .10+.25*hash(vec2(id,3.))) : hair*.3;
  float occ = ao*ao*mix(.6,1.,st);
  c = k*(dif*mix(.22,1.,s)*key*1.05*mix(.45,1.,ao) + sky*1.1*ao + fill)*mix(.72,1.12,st);
  if(mat==2.) { float g = smoothstep(-1.,.0,tl); c += (pow(sqrt(max(1.-th*th,0.)),70.)*.16*vec3(1.,.93,.86) + pow(sqrt(max(1.-thb*thb,0.)),16.)*.42*hairL)*s*occ*g*clamp(nl*.8+.5,0.,1.)*(.5+st); }
  if(mat!=6.) c += rim*mix(hairL,vec3(1.,.85,.7),.35)*.8*(.4+st);
 } else if(mat==3.){
  vec3 q = normalize(e), g3 = gaze[inf.z>0.?0:1]; float a = acos(clamp(dot(q,g3),-1.,1.)), ir = .43, pu = .215, ang = atan(q.x-g3.x,q.y-g3.y);
  float fib = noise(vec2(ang*11.,a*7.))*.6+noise(vec2(ang*27.,a*3.))*.4, soft = max(fwidth(a),.012), r = clamp((a-pu)/(ir-pu),0.,1.);
  vec3 W = vec3(.90,.87,.85)*(1.-.32*smoothstep(.55,1.25,a)); vec3 I = iris*(.72+.6*fib)*mix(.75,1.25,smoothstep(0.,.55,r))*(1.+.35*smoothstep(.1,-.4,q.y-g3.y));
  I = mix(I, iris*.22, smoothstep(.72,1.,r)); I = mix(vec3(.006), I, smoothstep(pu-soft,pu+soft,a)); vec3 k = mix(I, W, smoothstep(ir-soft,ir+soft*1.6,a));
  float lid = smoothstep(.62,.18,q.y); c = k*(clamp(nl*.5+.5,0.,1.)*key*.72*mix(.6,1.,s)+sky*.95)*mix(.5,1.,lid);
  vec3 lamp = normalize(g3+vec3(-.17,.17,0.)); c += smoothstep(.075,.05,acos(clamp(dot(q,lamp),-1.,1.)))*vec3(.95);
  c += .10*smoothstep(.5,1.,fres);
 } else if(mat==5.){ vec3 k = pow(max(e,0.),vec3(2.2)); c = k*(clamp(nl*.7+.3,0.,1.)*s*key+sky)*ao;
 } else { vec3 k = vec3(.92,.89,.85); float x = abs(fract((e.x*.5+.5)*9.)-.5); k *= 1.-.12*smoothstep(.44,.5,x); c = k*(clamp(nl*.5+.5,0.,1.)*key*.62+sky)*mix(.55,1.,ao)*.86; }
 o = vec4(film(c),1.); }`;

const IDENTITY = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1];
const matrix = (x, y, z, o) => [...x, 0, ...y, 0, ...z, 0, ...o, 1];
const apply = (m, v, w = 1) => [0, 1, 2].map(i => m[i] * v[0] + m[4 + i] * v[1] + m[8 + i] * v[2] + m[12 + i] * w);
const times = (a, b) => [0, 1, 2, 3].flatMap(c => [0, 1, 2, 3].map(r => a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3]));
// A turn around a point: x nods, y turns, z tilts
function pivot(at, x, y, z) {
  const cx = Math.cos(x), sx = Math.sin(x), cy = Math.cos(y), sy = Math.sin(y), cz = Math.cos(z), sz = Math.sin(z);
  const X = [cy * cz, sz, -sy * cz], Y = [-sz * cy * cx + sy * sx, cz * cx, sz * sy * cx + cy * sx], Z = cross(X, Y);
  const m = matrix(X, Y, Z, [0, 0, 0]), o = sub(at, apply(m, at, 0)); m[12] = o[0]; m[13] = o[1]; m[14] = o[2];
  return m;
}
// The turn that carries direction a to direction b, applied to v
function carry(a, b, v) {
  const c = cross(a, b), d = dot(a, b);
  return d < -0.999 ? mul(v, -1) : add(add(mul(v, d), cross(c, v)), mul(c, dot(c, v) / (1 + d)));
}
// From one set of three directions and a place to another
function shift(a, b) {
  const col = i => add(add(mul(b[0], a[0][i]), mul(b[1], a[1][i])), mul(b[2], a[2][i])), M = [col(0), col(1), col(2)];
  return matrix(...M, sub(b[3], add(add(mul(M[0], a[3][0]), mul(M[1], a[3][1])), mul(M[2], a[3][2]))));
}
// One bone: from its place in the resting hand to where it is now. Fingers bend around the
// hand's own cross axis, and the thumb takes the shortest turn.
function bone(J, C, T, U, thumb, tip) {
  const a = norm(sub(C, J)), b = norm(sub(U, T)), k = tip ? 1 : len(sub(U, T)) / len(sub(C, J));
  const axis = d => norm(sub([1, 0, 0], mul(d, d[0])));
  const xa = axis(a), za = cross(xa, a), xb = thumb ? carry(a, b, xa) : axis(b), zb = cross(xb, b);
  const col = i => add(add(mul(xb, xa[i]), mul(b, a[i] * k)), mul(zb, za[i])), M = [col(0), col(1), col(2)];
  return [...M, sub(T, add(add(mul(M[0], J[0]), mul(M[1], J[1])), mul(M[2], J[2])))];
}
function handBones(h, side, who) {
  const local = [[[1, 0, 0], [0, 1, 0], [0, 0, 1], [0, 0, 0]]], th = h.pts[4];
  local[1] = bone(BIND[1], BIND[2], th[0], th[1], true); local[2] = bone(BIND[2], BIND[3], th[1], th[2], true); local[3] = bone(BIND[3], TIPS[4], th[2], th[3], true, true);
  for (let i = 0; i < 4; i++) {
    const f = h.pts[i], a = 5 + i * 4;
    local[a - 1] = local[0];
    local[a] = bone(BIND[a], BIND[a + 1], f[0], f[1]); local[a + 1] = bone(BIND[a + 1], BIND[a + 2], f[1], f[2]); local[a + 2] = bone(BIND[a + 2], TIPS[i], f[2], f[3], false, true);
  }
  const V = v => mul(turn(h.q, [v[0] * side, v[1], v[2]]), who.hand);
  return local.flatMap(([x, y, z, o]) => matrix(V(x), V(y), V(z), add(h.wrist, V(o))));
}
const ease = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const bytes = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));

// The light's own view, used to find what lies in shadow
const SUN = (() => {
  const L = norm([-0.40, 0.62, 0.675]), x = norm(cross([0, 1, 0], L)), y = cross(L, x), at = [0, 0.5, 0.2], k = 1 / 2.5, d = 1 / 4;
  return [x[0] * k, y[0] * k, -L[0] * d, 0, x[1] * k, y[1] * k, -L[1] * d, 0, x[2] * k, y[2] * k, -L[2] * d, 0, -dot(x, at) * k, -dot(y, at) * k, dot(L, at) * d, 1];
})();
const MAP = 1536, STRIDE = 13; // place 3, direction 3, shadow, kind, two numbers, three more

class Scene {
  constructor() {
    this.canvas = document.createElement("canvas");
    const gl = this.gl = this.canvas.getContext("webgl2", { alpha: true, premultipliedAlpha: true, antialias: true });
    this.ok = !!gl;
    if (!gl) return;
    const program = (v, f) => {
      const p = gl.createProgram();
      [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]].forEach(([k, src]) => {
        const s = gl.createShader(k); gl.shaderSource(s, src); gl.compileShader(s);
        if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
        gl.attachShader(p, s);
      });
      gl.linkProgram(p);
      const u = {}, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS);
      for (let i = 0; i < n; i++) { const name = gl.getActiveUniform(p, i).name; u[name.replace("[0]", "")] = gl.getUniformLocation(p, name); }
      return { p, u };
    };
    this.paint = program(VS, FS); this.cast = program(VS, FD);
    this.people = {}; this.hand = this.handMesh();
    this.map = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, this.map);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.DEPTH_COMPONENT24, MAP, MAP, 0, gl.DEPTH_COMPONENT, gl.UNSIGNED_INT, null);
    [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE], [gl.TEXTURE_COMPARE_FUNC, gl.LEQUAL]].forEach(([k, v]) => gl.texParameteri(gl.TEXTURE_2D, k, v));
    this.fbo = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, this.fbo);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, this.map, 0); gl.drawBuffers([gl.NONE]); gl.readBuffer(gl.NONE);
    this.canvas.addEventListener("webglcontextlost", e => { e.preventDefault(); this.ok = false; });
  }
  // data: STRIDE numbers for each point. bones: four bone numbers, then four weights, as bytes
  mesh(data, bones, idx) {
    const gl = this.gl, vao = gl.createVertexArray(), buf = gl.createBuffer();
    gl.bindVertexArray(vao); gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferData(gl.ARRAY_BUFFER, data, gl.DYNAMIC_DRAW);
    [[0, 3, 0], [1, 3, 3], [4, 4, 6], [5, 3, 10]].forEach(([loc, n, at]) => { gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, n, gl.FLOAT, false, STRIDE * 4, at * 4); });
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, bones, gl.STATIC_DRAW);
    gl.enableVertexAttribArray(2); gl.vertexAttribPointer(2, 4, gl.UNSIGNED_BYTE, false, 8, 0); gl.enableVertexAttribArray(3); gl.vertexAttribPointer(3, 4, gl.UNSIGNED_BYTE, true, 8, 4);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, idx, gl.STATIC_DRAW);
    return { vao, buf, count: idx.length, data };
  }
  handMesh() {
    const raw = bytes(HAND_MESH.data), N = HAND_MESH.points, view = new DataView(raw.buffer), data = new Float32Array(N * STRIDE), bones = new Uint8Array(N * 8);
    for (let i = 0; i < N; i++) {
      const o = i * 16, d = i * STRIDE, p = [0, 1, 2].map(k => view.getInt16(o + k * 2, true) / 20000), t = ease(-0.1, 0.17, p[1]);
      let tip = 9; TIPS.forEach(q => { tip = Math.min(tip, len(sub(q, p))); });
      let knuckle = 9; BASE.forEach(q => { knuckle = Math.min(knuckle, len(sub(q, p))); });
      data.set(p, d); for (let k = 0; k < 3; k++) data[d + 3 + k] = view.getInt8(o + 6 + k) / 127;
      data.set([1, 0, 0, 0, Math.max(1 - ease(0.03, 0.15, tip), 0.55 * (1 - ease(0.03, 0.1, knuckle))), 0, 0], d + 6);
      bones.set(t < 1 ? [0, 4, 0, 0, Math.round(t * 255), 255 - Math.round(t * 255), 0, 0] : [raw[o + 9], raw[o + 10], raw[o + 11], 0, raw[o + 12], raw[o + 13], raw[o + 14], 0], i * 8);
    }
    return this.mesh(data, bones, new Uint16Array(raw.buffer.slice(N * 16)));
  }
  person(name) {
    if (this.people[name]) return this.people[name];
    const P = PEOPLE_MESH[name], N = P.points, raw = bytes(P.data).buffer; let at = 0;
    const take = (T, n) => { const a = new T(raw, at, n); at += Math.ceil(a.byteLength / 4) * 4; return a; };
    const pos = take(Int16Array, N * 3), nor = take(Int8Array, N * 3), ex = take(Int8Array, N * 3), ao = take(Uint8Array, N), mat = take(Uint8Array, N), u = take(Int8Array, N), q = take(Uint16Array, N), jo = take(Uint8Array, N * 4), wt = take(Uint8Array, N * 4);
    const idx = take(Uint16Array, P.tris * 3).slice(), who = take(Uint16Array, P.moving), move = take(Int8Array, P.moving * 3 * P.morphs.length);
    const data = new Float32Array(N * STRIDE), bones = new Uint8Array(N * 8);
    for (let i = 0; i < N; i++) {
      const d = i * STRIDE;
      for (let k = 0; k < 3; k++) { data[d + k] = pos[i * 3 + k] / 10000; data[d + 3 + k] = nor[i * 3 + k] / 127; data[d + 10 + k] = ex[i * 3 + k] / 127; }
      data[d + 6] = ao[i] / 255; data[d + 7] = mat[i]; data[d + 8] = u[i] / 127; data[d + 9] = q[i] / 2048;
      bones.set(jo.subarray(i * 4, i * 4 + 4), i * 8); bones.set(wt.subarray(i * 4, i * 4 + 4), i * 8 + 4);
    }
    const m = this.mesh(data, bones, idx), rest = data.slice();
    // the part of the face that moves, and the triangles that need new light when it does
    const moves = new Uint8Array(N); who.forEach(i => { moves[i] = 1; });
    const lit = new Uint8Array(N), face = [];
    for (let t = 0; t < P.skinTris * 3; t += 3) if (moves[idx[t]] || moves[idx[t + 1]] || moves[idx[t + 2]]) lit[idx[t]] = lit[idx[t + 1]] = lit[idx[t + 2]] = 1;
    for (let t = 0; t < P.skinTris * 3; t += 3) if (lit[idx[t]] || lit[idx[t + 1]] || lit[idx[t + 2]]) face.push(idx[t], idx[t + 1], idx[t + 2]);
    // The arms as they stand in the model: hinge axis, along the bone, and the way the thumb looks
    const arms = ["R", "L"].map(k => {
      const { sh, el, wr } = P.arms[k], up = norm(sub(sh, el)), fo = norm(sub(el, wr)), x = mul(norm(sub([1, 0, 0], mul(up, up[0]))), -1), xf = carry(up, fo, x);
      const front = norm(sub([0, 0, 1], mul(fo, fo[2]))), y = cross(fo, xf);
      return { sh, el, up, fo, x, xf, y, a: Math.atan2(dot(front, y), dot(front, xf)) };
    });
    return this.people[name] = { m, rest, who, move, lit, face: new Uint16Array(face), arms, eyes: P.eyes, morphs: P.morphs, last: "", skin: P.skin };
  }
  // Put the face in the given expression
  express(P, w) {
    const key = w.map(x => x.toFixed(3)).join(); if (key === P.last) return; P.last = key;
    const { rest, who, move, lit, face } = P, d = P.m.data, n = who.length, gl = this.gl;
    for (let i = 0; i < n; i++) for (let k = 0; k < 3; k++) { let v = rest[who[i] * STRIDE + k]; for (let m = 0; m < w.length; m++) if (w[m]) v += move[(m * n + i) * 3 + k] * 0.002 * w[m]; d[who[i] * STRIDE + k] = v; }
    for (let i = 0; i < face.length; i++) if (lit[face[i]]) { const o = face[i] * STRIDE; d[o + 3] = d[o + 4] = d[o + 5] = 0; }
    for (let i = 0; i < face.length; i += 3) {
      const a = face[i] * STRIDE, b = face[i + 1] * STRIDE, c = face[i + 2] * STRIDE, ux = d[b] - d[a], uy = d[b + 1] - d[a + 1], uz = d[b + 2] - d[a + 2], vx = d[c] - d[a], vy = d[c + 1] - d[a + 1], vz = d[c + 2] - d[a + 2];
      const x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx;
      for (let k = 0; k < 3; k++) if (lit[face[i + k]]) { const o = face[i + k] * STRIDE; d[o + 3] += x; d[o + 4] += y; d[o + 5] += z; }
    }
    gl.bindBuffer(gl.ARRAY_BUFFER, P.m.buf); gl.bufferData(gl.ARRAY_BUFFER, d, gl.DYNAMIC_DRAW);
  }
  // The bones of one arm, and the hand at its end
  arm(P, h, side, who, body, B) {
    const A = P.arms[side > 0 ? 0 : 1], [sh, el] = armOf(h.wrist, side, who, apply(body, A.sh)), up = norm(sub(sh, el)), fo = norm(sub(el, h.wrist));
    let x = cross(up, fo); x = len(x) > 0.02 ? norm(x) : norm(cross([0, 0, 1], up));
    const at = 2 + (side > 0 ? 0 : 8), put = (i, m) => B.set(m, i * 16), chest = v => apply(body, v, 0), u0 = chest(A.up), x0 = chest(A.x);
    const swing = carry(u0, up, x0), y0 = cross(up, swing), full = Math.atan2(dot(x, y0), dot(x, swing));
    const frame = f => { const X = add(mul(swing, Math.cos(full * f)), mul(y0, Math.sin(full * f))); return [X, up, cross(X, up), sh]; }, rest = [A.x, A.up, cross(A.x, A.up), A.sh];
    put(at, shift(rest, frame(0.25))); put(at + 1, shift(rest, frame(1)));
    // the forearm turns with the thumb, a little more at each bone toward the wrist
    const hx = turn(h.q, [side, 0, 0]); let wide = sub(hx, mul(fo, dot(hx, fo))); wide = len(wide) > 0.05 ? norm(wide) : x;
    const xf = carry(up, fo, x), y = cross(fo, xf); let a = Math.atan2(dot(wide, y), dot(wide, xf)); if (a < -Math.PI / 2) a += 2 * Math.PI;
    for (let k = 0; k <= 5; k++) {
      const now = (a - A.a) * k / 5, X = add(mul(xf, Math.cos(now)), mul(y, Math.sin(now)));
      put(at + 2 + k, shift([A.xf, A.fo, cross(A.xf, A.fo), A.el], [X, fo, cross(X, fo), el]));
    }
    const H = handBones(h, side, who), out = mul(fo, -1); // bone 4 ties the edge of the hand to the forearm
    H.splice(64, 16, ...matrix(mul(wide, who.hand), mul(out, who.hand), mul(cross(wide, out), side * who.hand), h.wrist));
    return new Float32Array(H);
  }
  render(p, name, S, life, tone) {
    const gl = this.gl, who = PEOPLE[name], P = this.person(name), f = p.face;
    if (this.canvas.width !== S) this.canvas.width = this.canvas.height = S;
    this.express(P, [life.blink, Math.min(1.1, Math.max(0, f[2]) * 0.95 + who.warm * ease(0, 0.4, f[2])), Math.max(0, -f[2]) * 1.5, Math.max(0, f[3] - 0.15) * 3, f[0] * 6 + Math.max(0, -f[1]) * 0.25, f[1] * (f[1] < 0 ? 0.8 : 1.25)]);
    const B = new Float32Array(20 * 16), body = pivot([0, -1.6, -0.1], life.lean[0], life.lean[1], life.lean[2]); body[13] += life.breath;
    const head = times(body, pivot([0, 0.72, -0.12], p.head.nod * 1.1 + life.head[0], p.head.turn * 1.1 + life.head[1], p.head.tilt * 0.8 + life.head[2]));
    B.set(body, 0); B.set(head, 16);
    const HR = this.arm(P, p.R, 1, who, body, B), HL = this.arm(P, p.L, -1, who, body, B);
    // the eyes look where the head does not have to
    const gaze = P.eyes.flatMap(e => norm([life.look[0] - e[0] * 0.02, life.look[1], 1]));
    const scene = pr => {
      const u = pr.u, go = (m, bones, hand) => { gl.uniformMatrix4fv(u.B, false, bones); if (u.hand) gl.uniform1f(u.hand, hand); gl.bindVertexArray(m.vao); gl.drawElements(gl.TRIANGLES, m.count, gl.UNSIGNED_SHORT, 0); };
      gl.useProgram(pr.p); gl.uniformMatrix4fv(u.sun, false, SUN); gl.uniform1f(u.zoom, ZOOM); gl.uniform1f(u.caster, pr === this.cast ? 1 : 0);
      if (pr === this.paint) {
        Object.entries(who.paint).forEach(([k, v]) => gl.uniform3fv(u[k], linear(v))); gl.uniform3fv(u.gaze, gaze); gl.uniform4fv(u.tone, who.tones[tone] || who.tones.medium);
        gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, this.map); gl.uniform1i(u.map, 0);
      }
      go(P.m, B, 0); go(this.hand, HR, 1); go(this.hand, HL, 1);
    };
    gl.enable(gl.DEPTH_TEST); gl.disable(gl.BLEND); gl.bindTexture(gl.TEXTURE_2D, null);
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.fbo); gl.viewport(0, 0, MAP, MAP); gl.clear(gl.DEPTH_BUFFER_BIT); scene(this.cast);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, S, S); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); scene(this.paint);
    return this.canvas;
  }
}
const linear = h => rgb(h).map(v => Math.pow(v, 2.2));
const ZOOM = 4.02, FLAT = ZOOM / 8.7; // FLAT: the scale of the flat arrows drawn over the picture

// A smooth line through points
function curve(c, pts) {
  const n = pts.length, P = i => pts[Math.max(0, Math.min(n - 1, i))];
  c.beginPath(); c.moveTo(...pts[0]);
  for (let i = 0; i < n - 1; i++) {
    const a = P(i - 1), b = P(i), d = P(i + 1), e = P(i + 2);
    c.bezierCurveTo(b[0] + (d[0] - a[0]) / 6, b[1] + (d[1] - a[1]) / 6, d[0] - (e[0] - b[0]) / 6, d[1] - (e[1] - b[1]) / 6, d[0], d[1]);
  }
}
/* Small movements that make the signer look alive: breath, blinks, a glance toward the hands, and
   shoulders and head that go along with the signing */
function lifeAt(keys, time, now) {
  const w = (a, b) => Math.sin(now / 1000 * a + b), soft = t => { const v = plain(keys, t); return [v.slice(4, 7), v.slice(HAND_N + 4, HAND_N + 7)].map(x => Array.from(x)); };
  let R = [0, 0, 0], L = [0, 0, 0]; [-0.3, -0.18, -0.06, 0.06].forEach(d => { const [r, l] = soft(time + d); R = add(R, mul(r, 0.25)); L = add(L, mul(l, 0.25)); });
  const lift = ((R[1] + 1.1) - (L[1] + 1.1)) * 0.5, mid = (R[0] + L[0]) / 2, reach = (R[2] + L[2]) / 2, busy = Math.min(1, Math.max(0, Math.max(R[1], L[1]) + 1));
  const lead = R[1] > L[1] ? R : L, b = (now % 4300) / 1000, two = Math.floor(now / 4300) % 3 === 1 ? 0.32 : 9, shut = t => t < 0 || t > 0.2 ? 0 : t < 0.07 ? t / 0.07 : 1 - (t - 0.07) / 0.13;
  return {
    breath: 0.008 * w(1.7, 0), blink: Math.max(shut(b), shut(b - two)),
    lean: [0.012 * (reach - 0.4) + 0.004 * w(1.7, 0.6), -0.05 * lift + mid * 0.05 + 0.008 * w(0.6, 0), -0.022 * lift + 0.006 * w(0.47, 1)],
    head: [0.012 * w(0.9, 2) - 0.02 * busy, 0.05 * mid + 0.02 * lift + 0.02 * w(0.53, 1), 0.035 * lift + 0.016 * w(0.41, 0.4)],
    look: [Math.max(-0.16, Math.min(0.16, lead[0] * 0.12 * busy)) + 0.015 * Math.round(w(0.7, 3)), -0.05 * busy * (lead[1] < 0.6 ? 1 : 0)]
  };
}
function drawArrow(c, pts, both) {
  const TEAL = "#0c8f8a", HALO = "#ffffff";
  curve(c, pts); c.lineWidth = 0.075; c.strokeStyle = HALO; c.stroke();
  c.lineWidth = 0.034; c.strokeStyle = TEAL; c.setLineDash([0.075, 0.06]); c.stroke(); c.setLineDash([]);
  const tip = (a, b) => {
    const d = Math.atan2(b[1] - a[1], b[0] - a[0]);
    c.beginPath(); [[0.09, 0], [-0.05, 0.075], [-0.05, -0.075]].forEach(([x, y], i) => c[i ? "lineTo" : "moveTo"](b[0] + x * Math.cos(d) - y * Math.sin(d), b[1] + x * Math.sin(d) + y * Math.cos(d)));
    c.closePath(); c.lineWidth = 0.05; c.strokeStyle = HALO; c.stroke(); c.fillStyle = TEAL; c.fill();
  };
  tip(pts[pts.length - 2], pts[pts.length - 1]);
  if (both) tip(pts[1], pts[0]);
}

// On a slow device the picture is drawn a little smaller, so that the movement stays smooth
let quality = 1, slow = 0;
function pace(ms) {
  slow = ms > 40 ? slow + 1 : Math.max(0, slow - 0.5);
  if (slow > 10 && quality > 0.7) { quality = Math.max(0.67, quality * 0.82); slow = 0; }
}
class Signer {
  constructor(canvas) {
    this.canvas = canvas; this.c = canvas.getContext("2d"); this.limbs = new Scene(); this.ok = this.limbs.ok;
    this.speed = 1; this.time = 0; this.names = []; this.who = "woman"; this.tone = "medium"; this.flip = false;
  }
  frame(now) {
    if (!this.limbs.ok) return;
    if (this.built !== this.who) { this.keys = build(this.names, this.mood, PEOPLE[this.who]); this.built = this.who; }
    const c = this.c, box = this.canvas.getBoundingClientRect().width, S = Math.max(64, Math.min(1100, Math.round(box * Math.min(Math.max(devicePixelRatio || 1, 1.5), 2) * quality)));
    if (this.canvas.width !== S) this.canvas.width = this.canvas.height = S;
    const p = sample(this.keys, this.time), k = S / 2 * FLAT;
    c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, S, S);
    const img = this.limbs.render(p, this.who, S, lifeAt(this.keys, this.time, now), this.tone);
    c.setTransform(this.flip ? -1 : 1, 0, 0, 1, this.flip ? S : 0, 0); c.drawImage(img, 0, 0);
    c.setTransform(this.flip ? -k : k, 0, 0, -k, S / 2, S / 2 + 0.68 * k); c.lineCap = c.lineJoin = "round";
    const arrows = behind => { if (p.word >= 0) (ARROWS[this.names[p.word]] || []).filter(a => !!a.behind === behind).forEach(a => drawArrow(c, a.path, a.both)); };
    arrows(true); arrows(false);
    if (p.word !== this.word) { this.word = p.word; this.onWord && this.onWord(p.word); }
  }
  set(names, mood) { this.names = names; this.mood = mood; this.keys = build(names, mood, PEOPLE[this.who]); this.built = this.who; }
  play(names, { onWord, mood, onEnd } = {}) {
    this.set(names, mood); this.time = 0; this.word = -1; this.onWord = onWord; this.onEnd = onEnd;
    if (!this.ok) return;
    cancelAnimationFrame(this.raf);
    let last = performance.now();
    const tick = now => {
      if (!this.canvas.isConnected) return;
      this.time += Math.min(0.1, Math.max(0, now - last) / 1000) * this.speed; if (now > last && now - last < 1000) pace(now - last); last = now;
      if (this.time > this.keys[this.keys.length - 1].t) {
        this.time = 0;
        if (this.onEnd) { this.onEnd(); return; }
      }
      this.frame(now); this.raf = requestAnimationFrame(tick);
    };
    this.raf = requestAnimationFrame(tick);
  }
  // Draw one still moment, used for testing
  still(names, time) { cancelAnimationFrame(this.raf); this.set(names); this.time = time; this.frame(1000); }
}
window.Signer = Signer;
Signer.faces = FACES;
Signer.keys = (names, who = "woman") => build(names, undefined, PEOPLE[who]);
// How deep the hands still pass into each other, and how deep they would without help. Used for testing.
Signer.overlap = (names, who) => {
  const keys = Signer.keys(names, who); let left = 0;
  for (let t = 0; t <= keys[keys.length - 1].t; t += 1 / 60) { const p = sample(keys, t), hit = deepest(flatRods(p.R, 1, PEOPLE[who]), flatRods(p.L, -1, PEOPLE[who]), [0, 0, 0]); if (hit) left = Math.max(left, hit[0]); }
  return { before: keys.worst, left, moved: keys.apart ? Math.max(...keys.apart.map(o => Math.max(len(o[0]), len(o[1])))) : 0 };
};
}

// How each sign moves. Written from published ASL guides (see WORDS in data.js for links).
//
// Directions are seen by the person watching: x is right, y is up, z is toward the viewer.
// The signer is right-handed, so R is the hand on the left of the screen.
// Each step: go = seconds to get there, hold = seconds to stay, R / L = the hands, face, head.
// A hand: shape, at = where its "ref" point goes, f = where the fingers point, p = where the palm faces.

const REST_R = { shape: "loose", ref: "wrist", at: [-1.12, -1.75, 0.05], f: [0.1, -1, 0.1], p: [1, 0, 0] };
const REST_L = { shape: "loose", ref: "wrist", at: [1.12, -1.75, 0.05], f: [-0.1, -1, 0.1], p: [-1, 0, 0] };

const FLAT_BASE = { shape: "flat", ref: "palm", at: [0.08, -0.3, 0.95], f: [-0.75, 0.05, 0.6], p: [0, 0.88, 0.45] };
const circle = (hand, cx, cy, z, r, turns) => {
  const steps = [];
  for (let i = 0; i <= 12 * turns; i++) {
    const a = Math.PI / 2 - i * Math.PI / 6;
    steps.push({ go: i ? 0.09 : 0.5, linear: i > 0, R: { ...hand, at: [cx + r * Math.cos(a), cy + r * Math.sin(a), z] } });
  }
  return steps;
};
const times = (n, steps) => Array.from({ length: n }, () => steps).flat();
const TALL_BASE = { shape: "flat", ref: "palm", at: [0.24, 0.3, 1.0], f: [0, 1, 0.05], p: [-0.85, 0, 0.5] };
// Both hands doing the same thing, palms down. shift moves the pair sideways.
const both = (go, face, shape, y, shift = 0) => ({ go, face,
  R: { shape, ref: "palm", at: [-0.55 + shift, y, 0.95], f: [0.1, 0.25, 0.95], p: [0, -0.96, 0.25] }, L: { shape, ref: "palm", at: [0.55 + shift, y, 0.95], f: [-0.1, 0.25, 0.95], p: [0, -0.96, 0.25] } });
const temples = (go, x, y, z, hold = 0) => ({ go, hold, face: "raise",
  R: { shape: "flatO", ref: "tips", at: [-x, y, z], f: [0.45, 0.55, 0.7], p: [0.6, -0.75, 0.2] }, L: { shape: "flatO", ref: "tips", at: [x, y, z], f: [-0.45, 0.55, 0.7], p: [-0.6, -0.75, 0.2] } });
// The left arm lies flat across the body, like the horizon
const HORIZON = { shape: "flat", ref: "wrist", at: [0.42, -0.28, 0.95], f: [-0.99, 0.02, 0.1], p: [0, -1, 0.05] };
const SUNRISE = { ...HORIZON, at: [0.4, -0.42, 0.72] };
const YEAR_BASE = { shape: "s", ref: "palm", at: [0.06, -0.12, 1.0], f: [-0.85, 0.1, 0.5], p: [-0.5, 0, -0.85] };
const waveHand = d => ({ shape: "five", ref: "wrist", at: [-0.82, 1.0, 0.85], f: [d, 0.95, 0.1], p: [0, 0, 1] });
const haveHands = z => ({ R: { shape: "bent", ref: "tips", at: [-0.26, 0.05, z], f: [0.85, 0.2, 0.45], p: [0.45, 0, -0.9] }, L: { shape: "bent", ref: "tips", at: [0.26, 0.05, z], f: [-0.85, 0.2, 0.45], p: [-0.45, 0, -0.9] } });

const MOVES = {
  hello: [
    { go: 0.5, hold: 0.15, face: "smile", R: { shape: "flat", ref: "tips", at: [-0.36, 1.72, 0.5], f: [0.72, 0.68, -0.1], p: [0.1, -0.2, 1] } },
    { go: 0.4, hold: 0.5, face: "smile", R: { shape: "flat", ref: "tips", at: [-0.84, 1.95, 0.8], f: [0.3, 0.95, 0.1], p: [0, 0, 1] } }
  ],
  thankyou: [
    { go: 0.5, hold: 0.15, face: "smile", R: { shape: "flat", ref: "tips", at: [-0.03, 1.08, 0.66], f: [0.35, 0.9, -0.3], p: [0.1, -0.2, -1] } },
    { go: 0.5, hold: 0.5, face: "smile", head: { nod: 0.14 }, R: { shape: "flat", ref: "tips", at: [-0.12, 0.62, 1.4], f: [0.2, 0.55, 0.8], p: [0, 0.8, -0.6] } }
  ],
  please: circle({ shape: "flat", ref: "palm", f: [0.95, 0.3, 0.05], p: [0, 0, -1] }, -0.02, 0.0, 0.5, 0.15, 2).map(s => ({ ...s, face: "plead" })),
  sorry: circle({ shape: "a", ref: "palm", f: [0.93, 0.35, 0.05], p: [0, 0, -1] }, -0.02, 0.0, 0.7, 0.15, 2).map(s => ({ ...s, face: "sad" })),
  yes: [
    { go: 0.45, hold: 0.05, face: "smile", R: { shape: "s", ref: "wrist", at: [-0.55, 0.3, 0.8], f: [0.05, 1, 0.1], p: [0.1, -0.1, 1] } },
    ...times(2, [
      { go: 0.2, face: "smile", head: { nod: 0.2 }, R: { shape: "s", ref: "wrist", at: [-0.55, 0.3, 0.8], f: [0.05, 0.25, 1], p: [0.1, -1, 0.25] } },
      { go: 0.2, face: "smile", head: { nod: 0 }, R: { shape: "s", ref: "wrist", at: [-0.55, 0.3, 0.8], f: [0.05, 1, 0.1], p: [0.1, -0.1, 1] } }
    ])
  ],
  no: [
    { go: 0.45, hold: 0.08, face: "firm", R: { shape: "noOpen", ref: "wrist", at: [-0.6, 0.35, 0.8], f: [0.35, 0.93, 0.1], p: [0.55, -0.1, 0.8] } },
    ...times(2, [
      { go: 0.16, hold: 0.08, face: "firm", head: { turn: 0.22 }, R: { shape: "noShut", ref: "wrist", at: [-0.6, 0.35, 0.8], f: [0.35, 0.93, 0.1], p: [0.55, -0.1, 0.8] } },
      { go: 0.18, hold: 0.04, face: "firm", head: { turn: -0.22 }, R: { shape: "noOpen", ref: "wrist", at: [-0.6, 0.35, 0.8], f: [0.35, 0.93, 0.1], p: [0.55, -0.1, 0.8] } }
    ])
  ],
  help: [
    { go: 0.5, hold: 0.2, face: "raise", L: FLAT_BASE, R: { shape: "thumbUp", ref: "palm", at: [0.05, 0.0, 0.92], f: [0.75, 0, 0.66], p: [0.66, 0, -0.75] } },
    { go: 0.5, hold: 0.4, face: "raise", L: { ...FLAT_BASE, at: [0.08, 0.15, 1.0] }, R: { shape: "thumbUp", ref: "palm", at: [0.05, 0.45, 0.97], f: [0.75, 0, 0.66], p: [0.66, 0, -0.75] } }
  ],
  more: [
    { go: 0.5, face: "raise", R: { shape: "flatO", ref: "tips", at: [-0.24, 0.3, 1.0], f: [0.37, 0.74, 0.56], p: [0.93, -0.3, -0.22] }, L: { shape: "flatO", ref: "tips", at: [0.24, 0.3, 1.0], f: [-0.37, 0.74, 0.56], p: [-0.93, -0.3, -0.22] } },
    ...times(2, [
      { go: 0.18, hold: 0.08, face: "raise", R: { shape: "flatO", ref: "tips", at: [-0.04, 0.3, 1.0], f: [0.37, 0.74, 0.56], p: [0.93, -0.3, -0.22] }, L: { shape: "flatO", ref: "tips", at: [0.04, 0.3, 1.0], f: [-0.37, 0.74, 0.56], p: [-0.93, -0.3, -0.22] } },
      { go: 0.18, face: "raise", R: { shape: "flatO", ref: "tips", at: [-0.2, 0.3, 1.0], f: [0.37, 0.74, 0.56], p: [0.93, -0.3, -0.22] }, L: { shape: "flatO", ref: "tips", at: [0.2, 0.3, 1.0], f: [-0.37, 0.74, 0.56], p: [-0.93, -0.3, -0.22] } }
    ])
  ],
  mom: [
    { go: 0.45, face: "smile", R: { shape: "five", ref: "thumb", at: [-0.04, 0.9, 0.8], f: [-0.22, 0.95, 0.15], p: [0.8, 0.1, 0.6] } },
    ...times(2, [
      { go: 0.16, hold: 0.12, face: "smile", R: { shape: "five", ref: "thumb", at: [-0.02, 0.9, 0.6], f: [-0.22, 0.95, 0.15], p: [0.8, 0.1, 0.6] } },
      { go: 0.16, face: "smile", R: { shape: "five", ref: "thumb", at: [-0.04, 0.9, 0.74], f: [-0.22, 0.95, 0.15], p: [0.8, 0.1, 0.6] } }
    ])
  ],
  dad: [
    { go: 0.45, face: "smile", R: { shape: "five", ref: "thumb", at: [-0.04, 1.74, 0.84], f: [-0.22, 0.95, 0.15], p: [0.8, 0.1, 0.6] } },
    ...times(2, [
      { go: 0.16, hold: 0.12, face: "smile", R: { shape: "five", ref: "thumb", at: [-0.02, 1.74, 0.64], f: [-0.22, 0.95, 0.15], p: [0.8, 0.1, 0.6] } },
      { go: 0.16, face: "smile", R: { shape: "five", ref: "thumb", at: [-0.04, 1.74, 0.78], f: [-0.22, 0.95, 0.15], p: [0.8, 0.1, 0.6] } }
    ])
  ],
  good: [
    { go: 0.5, hold: 0.15, face: "smile", L: FLAT_BASE, R: { shape: "flat", ref: "tips", at: [-0.03, 1.08, 0.66], f: [0.35, 0.9, -0.3], p: [0.1, -0.2, -1] } },
    { go: 0.45, hold: 0.55, face: "smile", L: FLAT_BASE, R: { shape: "flat", ref: "palm", at: [0.02, -0.1, 0.95], f: [0.75, 0.1, 0.6], p: [0, 0.88, 0.45] } }
  ],
  learn: [
    { go: 0.5, hold: 0.15, face: "raise", L: FLAT_BASE, R: { shape: "claw", ref: "tips", at: [0.05, -0.24, 0.98], f: [0.55, -0.7, 0.3], p: [0.2, -0.45, -0.85] } },
    { go: 0.25, hold: 0.05, face: "raise", L: FLAT_BASE, R: { shape: "flatO", ref: "tips", at: [0.03, -0.18, 0.98], f: [0.55, -0.7, 0.3], p: [0.2, -0.45, -0.85] } },
    { go: 0.5, hold: 0.45, face: "raise", L: FLAT_BASE, R: { shape: "flatO", ref: "tips", at: [-0.42, 1.5, 0.9], f: [0.45, 0.65, -0.6], p: [0.2, -0.65, -0.7] } }
  ],

  // Family, appearance, weather, food and school
  grandmother: [
    { go: 0.5, hold: 0.12, face: "smile", R: { shape: "five", ref: "thumb", at: [-0.02, 0.9, 0.62], f: [-0.22, 0.95, 0.15], p: [0.8, 0.1, 0.6] } },
    { go: 0.2, face: "smile", R: { shape: "five", ref: "thumb", at: [-0.12, 1.02, 0.95], f: [-0.22, 0.95, 0.2], p: [0.8, 0.1, 0.6] } },
    { go: 0.2, hold: 0.06, face: "smile", R: { shape: "five", ref: "thumb", at: [-0.22, 0.8, 1.2], f: [-0.22, 0.95, 0.25], p: [0.8, 0.1, 0.6] } },
    { go: 0.2, face: "smile", R: { shape: "five", ref: "thumb", at: [-0.32, 0.92, 1.45], f: [-0.22, 0.95, 0.3], p: [0.8, 0.1, 0.6] } },
    { go: 0.2, hold: 0.45, face: "smile", R: { shape: "five", ref: "thumb", at: [-0.42, 0.68, 1.65], f: [-0.22, 0.95, 0.35], p: [0.8, 0.1, 0.6] } }
  ],
  tall: [
    { go: 0.5, hold: 0.15, face: "raise", L: TALL_BASE, R: { shape: "one", ref: "palm", at: [0.04, -0.3, 1.0], f: [0.02, 1, 0], p: [0.75, 0, -0.66] } },
    { go: 0.6, hold: 0.5, face: "raise", L: TALL_BASE, R: { shape: "one", ref: "palm", at: [0.04, 0.42, 1.0], f: [0.02, 1, 0], p: [0.75, 0, -0.66] } }
  ],
  short: [
    { go: 0.45, face: "plain", R: { shape: "flat", ref: "palm", at: [-0.72, 0.12, 0.95], f: [0.35, 0.1, 0.93], p: [0, -1, 0.1] } },
    ...times(2, [
      { go: 0.2, hold: 0.1, face: "plain", R: { shape: "flat", ref: "palm", at: [-0.72, -0.2, 0.95], f: [0.35, 0.1, 0.93], p: [0, -1, 0.1] } },
      { go: 0.2, face: "plain", R: { shape: "flat", ref: "palm", at: [-0.72, 0.0, 0.95], f: [0.35, 0.1, 0.93], p: [0, -1, 0.1] } }
    ])
  ],
  old: [
    { go: 0.5, hold: 0.15, face: "plain", R: { shape: "c", ref: "palm", at: [-0.08, 0.72, 0.95], f: [0.85, 0.3, -0.2], p: [-0.1, 0.35, -0.9] } },
    { go: 0.2, face: "plain", R: { shape: "s", ref: "palm", at: [-0.08, 0.62, 0.95], f: [0.85, 0.3, -0.2], p: [-0.1, 0.35, -0.9] } },
    { go: 0.45, hold: 0.45, face: "plain", R: { shape: "s", ref: "palm", at: [-0.08, 0.05, 1.05], f: [0.85, 0.3, -0.2], p: [-0.1, 0.35, -0.9] } }
  ],
  beautiful: [
    { go: 0.5, hold: 0.1, face: "smile", R: { shape: "five", ref: "palm", at: [-0.42, 1.2, 0.95], f: [0.25, 0.95, 0], p: [0.1, 0, -1] } },
    { go: 0.22, linear: true, face: "smile", R: { shape: "five", ref: "palm", at: [-0.28, 1.62, 0.95], f: [0.25, 0.95, 0], p: [0.1, 0, -1] } },
    { go: 0.2, linear: true, face: "smile", R: { shape: "five", ref: "palm", at: [0.16, 1.68, 0.95], f: [0.3, 0.93, 0], p: [0.1, 0, -1] } },
    { go: 0.2, linear: true, face: "smile", R: { shape: "claw", ref: "palm", at: [0.32, 1.25, 0.95], f: [0.35, 0.92, 0], p: [0.05, 0, -1] } },
    { go: 0.3, hold: 0.5, face: "smile", R: { shape: "flatO", ref: "palm", at: [-0.05, 0.72, 0.95], f: [0.25, 0.95, 0], p: [0.1, 0, -1] } }
  ],
  rain: [
    both(0.45, "plain", "claw", 1.0),
    ...times(2, [both(0.26, "plain", "claw", 0.3), both(0.24, "plain", "claw", 0.85)]),
    { ...both(0.26, "plain", "claw", 0.3), hold: 0.35 }
  ],
  snow: [0, 1, 2, 3, 4, 5, 6, 7].map(i => ({ ...both(i ? 0.2 : 0.5, "smile", i % 2 ? "fiveUp" : "fiveDown", 1.05 - i * 0.14, 0.14 * Math.sin(i * Math.PI / 2)), hold: i === 7 ? 0.3 : 0 })),
  wind: [-0.28, 0.28, -0.28, 0.28, -0.1].map((d, i) => ({ go: i ? 0.38 : 0.5, face: "plain",
    R: { shape: "five", ref: "palm", at: [-0.42 + d, 0.5, 1.0], f: [d * 1.2, 0.75, 0.66], p: [0.95, 0, 0.1] }, L: { shape: "five", ref: "palm", at: [0.42 + d, 0.5, 1.0], f: [d * 1.2, 0.75, 0.66], p: [-0.95, 0, 0.1] } })),
  cold: Array.from({ length: 11 }, (_, i) => ({ go: i ? 0.08 : 0.5, linear: i > 0, hold: i === 10 ? 0.25 : 0, face: "plead",
    R: { shape: "s", ref: "palm", at: [-0.42 + (i % 2 ? 0.05 : -0.05), 0.42, 0.9], f: [0.25, 0.95, 0.1], p: [0.9, -0.2, 0.3] }, L: { shape: "s", ref: "palm", at: [0.42 + (i % 2 ? -0.05 : 0.05), 0.42, 0.9], f: [-0.25, 0.95, 0.1], p: [-0.9, -0.2, 0.3] } })),
  eat: [
    { go: 0.5, face: "calm", R: { shape: "flatO", ref: "tips", at: [-0.1, 1.0, 0.98], f: [0.4, 0.75, -0.5], p: [0.15, -0.55, -0.82] } },
    ...times(2, [
      { go: 0.18, hold: 0.1, face: "calm", R: { shape: "flatO", ref: "tips", at: [-0.03, 1.07, 0.7], f: [0.4, 0.75, -0.5], p: [0.15, -0.55, -0.82] } },
      { go: 0.18, face: "calm", R: { shape: "flatO", ref: "tips", at: [-0.1, 1.0, 0.94], f: [0.4, 0.75, -0.5], p: [0.15, -0.55, -0.82] } }
    ])
  ],
  drink: [
    { go: 0.5, hold: 0.15, face: "calm", R: { shape: "c", ref: "palm", at: [-0.2, 0.74, 1.05], f: [0.62, 0, 0.78], p: [0.78, 0, -0.62] } },
    { go: 0.45, hold: 0.45, face: "calm", head: { nod: -0.1 }, R: { shape: "c", ref: "palm", at: [-0.18, 0.95, 1.1], f: [0.62, 0.58, 0.53], p: [0.78, -0.46, -0.42] } }
  ],
  water: [
    { go: 0.5, face: "calm", R: { shape: "w", ref: "mid", at: [-0.12, 0.95, 0.98], f: [0.12, 0.98, -0.1], p: [0.85, 0, 0.5] } },
    ...times(2, [
      { go: 0.16, hold: 0.1, face: "calm", R: { shape: "w", ref: "mid", at: [-0.06, 0.95, 0.74], f: [0.12, 0.98, -0.1], p: [0.85, 0, 0.5] } },
      { go: 0.16, face: "calm", R: { shape: "w", ref: "mid", at: [-0.12, 0.95, 0.94], f: [0.12, 0.98, -0.1], p: [0.85, 0, 0.5] } }
    ])
  ],
  milk: [
    { go: 0.5, face: "calm", R: { shape: "c", ref: "palm", at: [-0.5, 0.4, 0.95], f: [0.62, 0.2, 0.75], p: [0.78, 0, -0.62] } },
    ...times(3, [
      { go: 0.2, hold: 0.06, face: "calm", R: { shape: "s", ref: "palm", at: [-0.5, 0.4, 0.95], f: [0.62, 0.2, 0.75], p: [0.78, 0, -0.62] } },
      { go: 0.2, face: "calm", R: { shape: "c", ref: "palm", at: [-0.5, 0.4, 0.95], f: [0.62, 0.2, 0.75], p: [0.78, 0, -0.62] } }
    ])
  ],
  school: [
    { go: 0.5, face: "calm", L: { ...FLAT_BASE, f: [-0.35, 0.05, 0.93] }, R: { shape: "flat", ref: "palm", at: [0.0, 0.25, 1.0], f: [0.8, 0.1, 0.55], p: [0, -0.88, -0.45] } },
    ...times(2, [
      { go: 0.14, hold: 0.08, face: "calm", L: { ...FLAT_BASE, f: [-0.35, 0.05, 0.93] }, R: { shape: "flat", ref: "palm", at: [0.06, -0.12, 0.95], f: [0.8, 0.02, 0.55], p: [0, -0.88, -0.45] } },
      { go: 0.18, face: "calm", L: { ...FLAT_BASE, f: [-0.35, 0.05, 0.93] }, R: { shape: "flat", ref: "palm", at: [0.0, 0.2, 1.0], f: [0.8, 0.1, 0.55], p: [0, -0.88, -0.45] } }
    ])
  ],
  teach: [
    temples(0.5, 0.36, 1.5, 0.8), ...times(2, [temples(0.24, 0.44, 1.36, 1.35, 0.08), temples(0.22, 0.38, 1.48, 0.95)]), { ...temples(0.24, 0.44, 1.36, 1.35), hold: 0.3 }
  ],
  book: [
    { go: 0.5, hold: 0.25, face: "calm", R: { shape: "flat", ref: "palm", at: [-0.07, 0.1, 1.0], f: [0, 0.5, 0.86], p: [1, 0, 0] }, L: { shape: "flat", ref: "palm", at: [0.07, 0.1, 1.0], f: [0, 0.5, 0.86], p: [-1, 0, 0] } },
    { go: 0.5, hold: 0.5, face: "calm", R: { shape: "flat", ref: "palm", at: [-0.24, 0.02, 1.0], f: [-0.08, 0.5, 0.86], p: [0.3, 0.82, -0.48] }, L: { shape: "flat", ref: "palm", at: [0.24, 0.02, 1.0], f: [0.08, 0.5, 0.86], p: [-0.3, 0.82, -0.48] } }
  ],
  study: Array.from({ length: 8 }, (_, i) => ({ go: i ? 0.17 : 0.5, hold: i === 7 ? 0.2 : 0, face: "calm", head: { nod: 0.1 },
    L: { shape: "flat", ref: "palm", at: [0.22, 0.0, 1.0], f: [-0.55, 0.6, 0.45], p: [-0.25, 0.45, -0.85] },
    R: { shape: i % 2 ? "fiveUp" : "fiveDown", ref: "tips", at: [-0.02, 0.3, 0.98], f: [0.72, -0.45, 0.2], p: [0.25, -0.35, -0.9] } })),

  // Small signs that link the others into sentences
  me: [
    { go: 0.4, face: "calm", R: { shape: "one", ref: "index", at: [-0.1, 0.1, 0.86], f: [0.6, 0.05, -0.8], p: [0, -1, -0.05] } },
    { go: 0.18, hold: 0.4, face: "calm", R: { shape: "one", ref: "index", at: [-0.03, 0.1, 0.6], f: [0.6, 0.05, -0.8], p: [0, -1, -0.05] } }
  ],
  my: [
    { go: 0.4, face: "calm", R: { shape: "flat", ref: "palm", at: [-0.06, 0.02, 0.85], f: [0.95, 0.3, 0.05], p: [0, 0, -1] } },
    { go: 0.18, hold: 0.45, face: "calm", R: { shape: "flat", ref: "palm", at: [-0.02, 0.02, 0.5], f: [0.95, 0.3, 0.05], p: [0, 0, -1] } }
  ],
  want: [
    { go: 0.45, hold: 0.08, face: "raise", R: { shape: "five", ref: "palm", at: [-0.5, 0.05, 1.45], f: [0.05, 0.3, 0.95], p: [0.1, 0.95, -0.3] }, L: { shape: "five", ref: "palm", at: [0.5, 0.05, 1.45], f: [-0.05, 0.3, 0.95], p: [-0.1, 0.95, -0.3] } },
    { go: 0.35, hold: 0.4, face: "raise", R: { shape: "claw", ref: "palm", at: [-0.5, -0.02, 0.95], f: [0.05, 0.3, 0.95], p: [0.1, 0.95, -0.3] }, L: { shape: "claw", ref: "palm", at: [0.5, -0.02, 0.95], f: [-0.05, 0.3, 0.95], p: [-0.1, 0.95, -0.3] } }
  ],

  // Used to show how one small change makes a different sign
  grandfather: [
    { go: 0.5, hold: 0.12, face: "smile", R: { shape: "five", ref: "thumb", at: [-0.02, 1.74, 0.64], f: [-0.22, 0.95, 0.15], p: [0.8, 0.1, 0.6] } },
    { go: 0.2, face: "smile", R: { shape: "five", ref: "thumb", at: [-0.12, 1.86, 0.95], f: [-0.22, 0.95, 0.2], p: [0.8, 0.1, 0.6] } },
    { go: 0.2, hold: 0.06, face: "smile", R: { shape: "five", ref: "thumb", at: [-0.22, 1.64, 1.2], f: [-0.22, 0.95, 0.25], p: [0.8, 0.1, 0.6] } },
    { go: 0.2, face: "smile", R: { shape: "five", ref: "thumb", at: [-0.32, 1.76, 1.45], f: [-0.22, 0.95, 0.3], p: [0.8, 0.1, 0.6] } },
    { go: 0.2, hold: 0.45, face: "smile", R: { shape: "five", ref: "thumb", at: [-0.42, 1.52, 1.65], f: [-0.22, 0.95, 0.35], p: [0.8, 0.1, 0.6] } }
  ],
  now: [
    { go: 0.45, hold: 0.1, face: "plain", R: { shape: "y", ref: "palm", at: [-0.56, 0.35, 0.95], f: [0.12, 0.8, 0.58], p: [0.05, 0.58, -0.8] }, L: { shape: "y", ref: "palm", at: [0.56, 0.35, 0.95], f: [-0.12, 0.8, 0.58], p: [-0.05, 0.58, -0.8] } },
    { go: 0.25, hold: 0.7, face: "plain", R: { shape: "y", ref: "palm", at: [-0.56, -0.05, 0.95], f: [0.12, 0.8, 0.58], p: [0.05, 0.58, -0.8] }, L: { shape: "y", ref: "palm", at: [0.56, -0.05, 0.95], f: [-0.12, 0.8, 0.58], p: [-0.05, 0.58, -0.8] } }
  ],
  stay: [
    { go: 0.45, hold: 0.1, face: "plain", R: { shape: "y", ref: "palm", at: [-0.72, 0.35, 0.95], f: [0.1, 0.35, 0.93], p: [0, -0.93, 0.35] }, L: { shape: "y", ref: "palm", at: [0.72, 0.35, 0.95], f: [-0.1, 0.35, 0.93], p: [0, -0.93, 0.35] } },
    { go: 0.25, hold: 0.7, face: "plain", R: { shape: "y", ref: "palm", at: [-0.72, -0.05, 0.95], f: [0.1, 0.35, 0.93], p: [0, -0.93, 0.35] }, L: { shape: "y", ref: "palm", at: [0.72, -0.05, 0.95], f: [-0.1, 0.35, 0.93], p: [0, -0.93, 0.35] } }
  ],
  youis: [
    { go: 0.4, hold: 1.2, face: "plain", R: { shape: "one", ref: "palm", at: [-0.32, 0.25, 1.05], f: [0.1, 0.12, 1], p: [0.4, -0.9, 0.1] } }
  ],
  youask: [
    { go: 0.4, hold: 1.2, face: "query", head: { nod: 0.16 }, R: { shape: "one", ref: "palm", at: [-0.32, 0.25, 1.05], f: [0.1, 0.12, 1], p: [0.4, -0.9, 0.1] } }
  ],

  // Used when the signer greets you
  hi: [
    { go: 0.45, face: "smile", R: waveHand(0) },
    ...times(3, [{ go: 0.2, face: "smile", R: waveHand(-0.4) }, { go: 0.2, face: "smile", R: waveHand(0.35) }]),
    { go: 0.15, hold: 0.3, face: "smile", R: waveHand(0) }
  ],
  how: [
    { go: 0.5, hold: 0.2, face: "raise", R: { shape: "cup", ref: "palm", at: [-0.24, 0.18, 1.05], f: [0.95, 0.2, 0.1], p: [0.05, -0.55, -0.83] }, L: { shape: "cup", ref: "palm", at: [0.24, 0.18, 1.05], f: [-0.95, 0.2, 0.1], p: [-0.05, -0.55, -0.83] } },
    { go: 0.6, hold: 0.4, face: "raise", R: { shape: "cup", ref: "palm", at: [-0.27, 0.05, 1.2], f: [0.8, 0.1, 0.58], p: [-0.1, 0.99, -0.05] }, L: { shape: "cup", ref: "palm", at: [0.27, 0.05, 1.2], f: [-0.8, 0.1, 0.58], p: [0.1, 0.99, -0.05] } }
  ],
  have: [
    { go: 0.45, face: "smile", ...haveHands(0.95) },
    { go: 0.22, hold: 0.3, face: "smile", ...haveHands(0.6) }
  ],
  // The left arm is the horizon and the right hand is the sun
  morning: [
    { go: 0.5, hold: 0.12, face: "smile", L: SUNRISE, R: { shape: "flat", ref: "wrist", at: [-0.3, -0.42, 1.4], f: [0.25, 0.1, 0.95], p: [0.1, 0.99, -0.1] } },
    { go: 0.7, hold: 0.5, face: "smile", L: SUNRISE, R: { shape: "flat", ref: "wrist", at: [-0.32, 0.12, 1.32], f: [0.15, 0.93, 0.3], p: [0.15, 0.3, -0.93] } }
  ],
  afternoon: [
    { go: 0.5, hold: 0.12, face: "smile", L: HORIZON, R: { shape: "flat", ref: "wrist", at: [-0.2, 0.05, 0.95], f: [0.1, 0.8, 0.6], p: [0.1, -0.6, 0.8] } },
    { go: 0.4, hold: 0.6, face: "smile", L: HORIZON, R: { shape: "flat", ref: "wrist", at: [-0.2, 0.0, 1.15], f: [0.08, 0.5, 0.86], p: [0.1, -0.86, 0.5] } }
  ],
  evening: [
    { go: 0.5, face: "smile", L: HORIZON, R: { shape: "bent", ref: "wrist", at: [-0.1, 0.24, 1.1], f: [0.3, 0.35, 0.88], p: [0.1, -0.93, 0.35] } },
    { go: 0.25, hold: 0.7, face: "smile", L: HORIZON, R: { shape: "bent", ref: "wrist", at: [-0.1, 0.02, 1.1], f: [0.3, 0.1, 0.95], p: [0.1, -0.99, 0.1] } }
  ],
  day: [
    { go: 0.5, hold: 0.12, face: "smile", L: HORIZON, R: { shape: "one", ref: "wrist", at: [-0.42, 0.5, 1.0], f: [-0.1, 1, 0.1], p: [0.9, 0.1, -0.1] } },
    { go: 0.3, linear: true, face: "smile", L: HORIZON, R: { shape: "one", ref: "wrist", at: [-0.08, 0.42, 1.05], f: [0.65, 0.75, 0.05], p: [0.7, -0.65, -0.1] } },
    { go: 0.35, hold: 0.35, face: "smile", L: HORIZON, R: { shape: "one", ref: "wrist", at: [0.18, 0.02, 1.1], f: [0.98, 0.12, 0.05], p: [0.1, -0.98, -0.1] } }
  ],
  happy: Array.from({ length: 17 }, (_, i) => {
    const a = i * Math.PI / 4, y = 0.05 + 0.2 * Math.cos(a), z = 0.75 + 0.2 * Math.sin(a);
    return { go: i ? 0.1 : 0.45, linear: i > 0, face: "smile",
      R: { shape: "flat", ref: "palm", at: [-0.52, y, z], f: [0.92, 0.35, 0.05], p: [0, 0, -1] }, L: { shape: "flat", ref: "palm", at: [0.52, y, z], f: [-0.92, 0.35, 0.05], p: [0, 0, -1] } };
  }),
  birthday: [
    { go: 0.5, hold: 0.25, face: "smile", R: { shape: "eight", ref: "middle", at: [0.0, 0.86, 0.74], f: [0.3, 0.9, 0.1], p: [0.1, 0.1, -1] } },
    { go: 0.45, hold: 0.5, face: "smile", R: { shape: "eight", ref: "middle", at: [0.12, 0.08, 0.6], f: [0.8, 0.5, 0.1], p: [0.1, 0.1, -1] } }
  ],
  new: [
    { go: 0.45, hold: 0.08, face: "smile", L: { ...FLAT_BASE, f: [-0.35, 0.05, 0.93] }, R: { shape: "flat", ref: "palm", at: [-0.3, 0.12, 1.1], f: [0.85, 0.15, 0.4], p: [0, 0.88, -0.45] } },
    { go: 0.2, linear: true, face: "smile", L: { ...FLAT_BASE, f: [-0.35, 0.05, 0.93] }, R: { shape: "flat", ref: "palm", at: [0.05, -0.1, 1.08], f: [0.85, 0.05, 0.45], p: [0, 0.88, -0.45] } },
    { go: 0.25, hold: 0.2, face: "smile", L: { ...FLAT_BASE, f: [-0.35, 0.05, 0.93] }, R: { shape: "flat", ref: "palm", at: [0.42, 0.12, 1.08], f: [0.85, 0.3, 0.4], p: [-0.2, 0.88, -0.45] } }
  ],
  year: [
    ...Array.from({ length: 9 }, (_, i) => { const a = i * Math.PI / 4; return { go: i ? 0.1 : 0.45, linear: i > 0, face: "smile", L: YEAR_BASE, R: { shape: "s", ref: "palm", at: [-0.02, -0.05 + 0.36 * Math.cos(a), 1.0 + 0.36 * Math.sin(a)], f: [0.85, 0.1, 0.5], p: [0.5, 0, -0.85] } }; }),
    { go: 0.12, hold: 0.45, face: "smile", L: YEAR_BASE, R: { shape: "s", ref: "palm", at: [-0.02, 0.22, 1.0], f: [0.85, 0.1, 0.5], p: [0.5, 0, -0.85] } }
  ],

  // Used in the conversation
  your: [
    { go: 0.45, face: "ask", R: { shape: "flat", ref: "palm", at: [-0.3, 0.35, 0.85], f: [0, 1, 0.05], p: [0, 0, 1] } },
    { go: 0.25, hold: 0.25, face: "ask", R: { shape: "flat", ref: "palm", at: [-0.26, 0.35, 1.2], f: [0, 1, 0.05], p: [0, 0, 1] } }
  ],
  name: [
    { go: 0.4, face: "ask", L: { shape: "h", ref: "mid", at: [0, 0.1, 1.05], f: [-0.8, 0, 0.6], p: [-0.6, 0, -0.8] }, R: { shape: "h", ref: "mid", at: [0, 0.45, 1.05], f: [0.8, 0, 0.6], p: [0.6, 0, -0.8] } },
    ...times(2, [
      { go: 0.16, hold: 0.1, face: "ask", L: { shape: "h", ref: "mid", at: [0, 0.1, 1.05], f: [-0.8, 0, 0.6], p: [-0.6, 0, -0.8] }, R: { shape: "h", ref: "mid", at: [0, 0.31, 1.05], f: [0.8, 0, 0.6], p: [0.6, 0, -0.8] } },
      { go: 0.16, face: "ask", L: { shape: "h", ref: "mid", at: [0, 0.1, 1.05], f: [-0.8, 0, 0.6], p: [-0.6, 0, -0.8] }, R: { shape: "h", ref: "mid", at: [0, 0.45, 1.05], f: [0.8, 0, 0.6], p: [0.6, 0, -0.8] } }
    ])
  ],
  what: [
    { go: 0.45, face: "ask", head: { nod: 0.08, tilt: 0.1 }, R: { shape: "five", ref: "palm", at: [-0.72, 0, 0.95], f: [-0.25, 0.3, 0.9], p: [0.1, 0.95, -0.3] }, L: { shape: "five", ref: "palm", at: [0.72, 0, 0.95], f: [0.25, 0.3, 0.9], p: [-0.1, 0.95, -0.3] } },
    ...times(2, [
      { go: 0.2, face: "ask", head: { nod: 0.08, tilt: 0.1 }, R: { shape: "five", ref: "palm", at: [-0.62, 0, 0.95], f: [-0.2, 0.3, 0.9], p: [0.1, 0.95, -0.3] }, L: { shape: "five", ref: "palm", at: [0.62, 0, 0.95], f: [0.2, 0.3, 0.9], p: [-0.1, 0.95, -0.3] } },
      { go: 0.2, hold: 0.05, face: "ask", head: { nod: 0.08, tilt: 0.1 }, R: { shape: "five", ref: "palm", at: [-0.78, 0, 0.95], f: [-0.3, 0.3, 0.9], p: [0.1, 0.95, -0.3] }, L: { shape: "five", ref: "palm", at: [0.78, 0, 0.95], f: [0.3, 0.3, 0.9], p: [-0.1, 0.95, -0.3] } }
    ]),
    { go: 0.1, hold: 0.5, face: "ask", head: { nod: 0.08, tilt: 0.1 } }
  ],
  nice: [
    { go: 0.45, hold: 0.05, face: "smile", L: { ...FLAT_BASE, f: [-0.35, 0.05, 0.93] }, R: { shape: "flat", ref: "palm", at: [0.1, -0.03, 0.85], f: [0.85, 0, 0.5], p: [0, -0.88, -0.45] } },
    { go: 0.5, hold: 0.15, face: "smile", L: { ...FLAT_BASE, f: [-0.35, 0.05, 0.93] }, R: { shape: "flat", ref: "palm", at: [-0.12, -0.02, 1.5], f: [0.7, 0, 0.7], p: [0, -0.88, -0.45] } }
  ],
  meet: [
    { go: 0.45, hold: 0.05, face: "smile", R: { shape: "one", ref: "palm", at: [-0.42, 0.25, 0.6], f: [0.05, 1, 0], p: [0.3, 0, 1] }, L: { shape: "one", ref: "palm", at: [0.17, 0.25, 1.15], f: [-0.05, 1, 0], p: [-0.5, 0, -1] } },
    { go: 0.45, hold: 0.25, face: "smile", R: { shape: "one", ref: "palm", at: [-0.05, 0.25, 0.9], f: [0.05, 1, 0], p: [0.5, 0, 1] }, L: { shape: "one", ref: "palm", at: [0.17, 0.25, 1.15], f: [-0.05, 1, 0], p: [-0.5, 0, -1] } }
  ],
  you: [
    { go: 0.4, hold: 0.6, face: "smile", R: { shape: "one", ref: "palm", at: [-0.32, 0.25, 1.05], f: [0.1, 0.12, 1], p: [0.4, -0.9, 0.1] } }
  ]
};

// Arrows that show which way the hand travels, as points on the picture. both = back and forth.
const ARROWS = {
  hello: [{ path: [[-0.5, 2.2], [-0.85, 2.36], [-1.25, 2.28]] }],
  thankyou: [{ path: [[0.42, 1.02], [0.52, 0.72], [0.42, 0.42]] }],
  please: [{ path: [[0.1, 0.42], [0.62, 0.2], [0.55, -0.35], [0.02, -0.5]], behind: true }],
  sorry: [{ path: [[0.1, 0.42], [0.55, 0.2], [0.5, -0.35], [0.02, -0.5]], behind: true }],
  yes: [{ path: [[-1.0, 0.95], [-1.12, 0.62], [-1.02, 0.3]], both: true }],
  no: [{ path: [[-1.0, 1.1], [-1.12, 0.85], [-1.02, 0.6]], both: true }],
  help: [{ path: [[0.72, -0.15], [0.74, 0.15], [0.72, 0.48]] }],
  more: [{ path: [[-0.62, -0.12], [-0.4, -0.16], [-0.14, -0.12]] }, { path: [[0.62, -0.12], [0.4, -0.16], [0.14, -0.12]] }],
  mom: [{ path: [[0.42, 0.72], [0.28, 0.76], [0.12, 0.84]] }],
  dad: [{ path: [[0.42, 1.6], [0.28, 1.63], [0.12, 1.7]] }],
  good: [{ path: [[0.42, 0.95], [0.52, 0.55], [0.38, 0.12]] }],
  learn: [{ path: [[0.5, 0.15], [0.62, 0.55], [0.5, 1.0]] }],
  your: [{ path: [[0.12, 0.75], [0.2, 0.55], [0.18, 0.3]] }],
  name: [{ path: [[0.62, 0.85], [0.64, 0.65], [0.62, 0.45]], both: true }],
  what: [{ path: [[-1.25, -0.35], [-1.0, -0.4], [-0.72, -0.35]], both: true }, { path: [[1.25, -0.35], [1.0, -0.4], [0.72, -0.35]], both: true }],
  nice: [{ path: [[0.2, -0.62], [-0.05, -0.7], [-0.35, -0.72]] }],
  meet: [{ path: [[-0.72, 0.95], [-0.5, 1.0], [-0.25, 0.95]] }],
  grandmother: [{ path: [[-0.62, 1.34], [-0.78, 1.5], [-0.94, 1.28], [-1.1, 1.4], [-1.28, 1.12]] }],
  tall: [{ path: [[-0.42, 0.2], [-0.44, 0.6], [-0.42, 1.0]] }],
  short: [{ path: [[-1.3, 0.25], [-1.32, 0.0], [-1.3, -0.3]] }],
  old: [{ path: [[0.5, 0.75], [0.56, 0.4], [0.5, 0.0]] }],
  beautiful: [{ path: [[-0.72, 1.5], [-0.42, 2.2], [0.3, 2.34], [0.76, 1.8], [0.66, 1.1]] }],
  rain: [{ path: [[-1.15, 1.0], [-1.17, 0.65], [-1.15, 0.25]] }, { path: [[1.15, 1.0], [1.17, 0.65], [1.15, 0.25]] }],
  snow: [{ path: [[-1.2, 1.3], [-1.08, 1.0], [-1.26, 0.7], [-1.12, 0.3]] }, { path: [[1.2, 1.3], [1.32, 1.0], [1.14, 0.7], [1.28, 0.3]] }],
  wind: [{ path: [[-0.5, -0.5], [0, -0.58], [0.5, -0.5]], both: true }],
  cold: [{ path: [[-1.12, 0.75], [-1.0, 0.8], [-0.88, 0.75]], both: true }, { path: [[1.12, 0.75], [1.0, 0.8], [0.88, 0.75]], both: true }],
  eat: [{ path: [[-0.78, 0.98], [-0.62, 1.16], [-0.42, 1.22]] }],
  drink: [{ path: [[0.52, 0.72], [0.6, 0.98], [0.46, 1.22]] }],
  water: [{ path: [[0.55, 0.82], [0.4, 0.88], [0.24, 0.92]] }],
  milk: [{ path: [[-0.98, 0.72], [-1.06, 0.5], [-0.98, 0.28]], both: true }],
  school: [{ path: [[0.72, 0.42], [0.74, 0.2], [0.72, -0.05]], both: true }],
  teach: [{ path: [[-1.0, 1.72], [-1.12, 1.5], [-1.08, 1.24]] }, { path: [[1.0, 1.72], [1.12, 1.5], [1.08, 1.24]] }],
  book: [{ path: [[-0.2, 0.72], [-0.48, 0.68], [-0.66, 0.42]] }, { path: [[0.2, 0.72], [0.48, 0.68], [0.66, 0.42]] }],
  study: [],
  me: [{ path: [[-0.7, 0.62], [-0.45, 0.66], [-0.2, 0.52]] }],
  my: [{ path: [[0.62, 0.5], [0.5, 0.42], [0.36, 0.3]] }],
  want: [{ path: [[-1.12, -0.42], [-1.1, -0.18], [-1.02, 0.08]] }, { path: [[1.12, -0.42], [1.1, -0.18], [1.02, 0.08]] }],
  hi: [{ path: [[-1.3, 2.15], [-0.95, 2.28], [-0.6, 2.15]], both: true }],
  how: [{ path: [[0.78, 0.25], [0.86, 0.05], [0.76, -0.2]] }],
  have: [{ path: [[-0.95, -0.05], [-0.8, 0.02], [-0.62, 0.06]] }, { path: [[0.95, -0.05], [0.8, 0.02], [0.62, 0.06]] }],
  morning: [{ path: [[-0.72, -0.2], [-0.78, 0.25], [-0.62, 0.7]] }],
  afternoon: [], evening: [{ path: [[-0.5, 0.45], [-0.54, 0.25], [-0.5, 0.05]] }],
  day: [{ path: [[0.62, 1.0], [0.98, 0.85], [1.12, 0.5]] }],
  happy: [{ path: [[-1.0, -0.2], [-1.06, 0.05], [-1.0, 0.32]] }, { path: [[1.0, -0.2], [1.06, 0.05], [1.0, 0.32]] }],
  birthday: [{ path: [[0.5, 0.85], [0.62, 0.55], [0.55, 0.25]] }],
  new: [{ path: [[-0.6, -0.42], [0.0, -0.62], [0.62, -0.4]] }],
  year: [{ path: [[0.5, 0.45], [0.66, 0.0], [0.4, -0.5]] }],
  you: [], youis: [], youask: [],
  grandfather: [{ path: [[-0.5, 2.3], [-0.68, 2.44], [-0.86, 2.22], [-1.04, 2.32], [-1.22, 2.04]] }],
  now: [{ path: [[-1.32, 0.6], [-1.34, 0.35], [-1.32, 0.1]] }, { path: [[1.32, 0.6], [1.34, 0.35], [1.32, 0.1]] }],
  stay: [{ path: [[-1.32, 0.6], [-1.34, 0.35], [-1.32, 0.1]] }, { path: [[1.32, 0.6], [1.34, 0.35], [1.32, 0.1]] }]
};

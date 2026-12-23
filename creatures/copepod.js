/*! Specimen creature: copepod. Part of Specimen (https://github.com/rohitdevdesigns/specimen), MIT License, Copyright (c) 2026 Rohit Kumar. Loaded by specimen-scan.js. */
(function (S) {
  if (!S) return;
  // Copepod: a glass teardrop with feathered antennae, one red eye, and a sudden darting jump
  S.define('copepod', ({ creature, TAU, lerp, clamp01, frac, hash }) => creature('CALANUS', [-2.05, -1.3, 2.05, 2.05], (K, t, ph) => {
    const C = '150,230,255', O = '255,170,90', E = '225,250,255', cy = (t * 0.45 + ph) % 1, j = cy < 0.12 ? Math.sin((cy / 0.12) * Math.PI) : 0, hop = -0.16 * j + 0.06 * Math.sin(t);
    K.glow([0, 0], 1.7, '90,200,255', 0.13);
    const F = K.frame(0, hop, 0.06 * Math.sin(t * 0.7), 1);
    if (j > 0.05) K.lines([-0.3, -0.12, 0.1, 0.3].map((x) => [[x, 1.0], [x * 1.2, 1.5]]), 1, C, 0.4 * j);
    // long first antennae swept out sideways, bristled on both edges, folding back on each jump
    for (const s of [-1, 1]) {
      const p = K.curve(F([[s * 0.16, -0.95], [s * 0.6, -1.1 + j * 0.4], [s * 1.15, -0.92 + j * 0.7], [s * (1.75 - j * 0.5), -0.62 + j * 1.2]]), 46), T = K.tube(p, (k) => 0.026 * (1 - k * 0.75), { c: C, fill: 0.5, edge: E, ea: 0.8, bloom: 0.05 });
      K.form(T, E, 0.5, { n: 24, bow: 0, long: [] }); K.lines(p.filter((_, i) => i % 2 === 0).flatMap((q, i) => [[q, [q[0] + s * 0.05, q[1] - 0.12 - 0.05 * hash(i, 1)]], [q, [q[0] + s * 0.06, q[1] + 0.09 + 0.06 * hash(i, 2)]]]), 0.5, E, 0.42);
      K.plume(p.slice(38), (k) => 0.28 * (1 - k * 0.3), 9, { c: O, a: 0.45, lean: 0.6 }); if (s > 0) K.tag('ANTENNULE', p[26]);
      for (let i = 0; i < 4; i++) { const q = K.strand(F([s * 0.2, -0.72 + i * 0.09]), s > 0 ? 0.35 + i * 0.28 : Math.PI - 0.35 - i * 0.28, 0.44, { n: 10, amp: 0.8, speed: 9 - j * 8, ph: i, w0: 0.014, w1: 0.003, c: C, edge: E, a: 0.35 }); K.lines(q.filter((_, m) => m > 3).map((v) => [v, [v[0] + s * 0.08, v[1] + 0.07]]), 0.45, E, 0.4); if (s < 0 && i === 2) K.tag('MAXILLA', q[8]); }
      for (let i = 0; i < 5; i++) { const a = 0.75 + (0.45 * Math.sin(t * 7 - i * 0.7)) * (0.3 + j) + j * 0.6, h = F([s * 0.2, -0.12 + i * 0.13]), f = K.frame(h[0], h[1], s > 0 ? a : Math.PI - a, 0.36 - i * 0.02); K.shape(f([[0, -0.1], [0.5, -0.12], [1, 0], [0.5, 0.12], [0, 0.1]]), { c: C, fill: 0.2, edge: E, ea: 0.6, bloom: 0 }); K.lines([0, 1, 2, 3, 4, 5].map((m) => f([[0.5 + m * 0.1, 0], [0.75 + m * 0.12, s * 0.3]])), 0.45, E, 0.4); if (s > 0 && i === 3) K.tag('SWIMMING-LEG', f([0.8, 0])); }
    }
    const T = K.tube(K.curve(F([[0, -1.12], [0, -0.5], [0, 0.2], [0, 0.72]]), 40), (k) => 0.05 + 0.34 * Math.sin(Math.PI * clamp01(0.06 + k * 0.9)) ** 0.75 * (1 - 0.25 * k), { c: C, side: 1, fill: 0.24, edge: E, ea: 0.9, bloom: 0.2, skin: { seed: 93, hue: 195, span: 70, speck: 120, motes: 18, twinkle: 6 } });
    K.form(T, E, 0.16, { n: 26, bow: 0.03 }); for (const k of [0.42, 0.57, 0.7, 0.82, 0.92]) K.lines([0, 0.012].map((d) => [-1, -0.5, 0, 0.5, 1].map((s) => T.at(k + d + 0.035 * (1 - s * s), s))), 0.9, E, 0.55);
    // inside: oil sac glowing amber, gut with moving food, muscle fans, heart
    const oil = K.tube(T.edge(0.12, 0.25, 0.88, 20), (k) => 0.02 + 0.085 * Math.sin(Math.PI * k), { c: O, fill: 0.6, edge: '255,220,160', ea: 0.8, bloom: 0.12 }); K.form(oil, '255,240,200', 0.35, { n: 8 }); K.glow(oil.at(0.5, 0), 0.35, O, 0.3); K.tag('OIL-SAC', oil.at(0.5, 0));
    K.line(T.edge(-0.22, 0.12, 0.98), 4.5, '140,230,130', 0.3); for (let i = 0; i < 7; i++) { const k = frac(i / 7 + t * 0.06); K.dot(T.at(0.12 + k * 0.86, -0.22), 1.8, '190,255,150', 0.8 * Math.sin(Math.PI * k)); }
    for (const s of [-1, 1]) K.lines(Array.from({ length: 8 }, (_, i) => [T.at(0.3 + i * 0.05, s * 0.3), T.at(0.38 + i * 0.055, s * 0.92)]), 0.6, '255,235,220', 0.3);
    const he = T.at(0.42, -0.5), hb = 0.03 + 0.01 * Math.sin(t * 9); K.shape(K.ring(he[0], he[1], hb, hb * 1.3, 10), { c: '255,110,130', fill: 0.6, ea: 0.8 });
    // abdomen, egg clusters and feathery tail forks
    const A = K.tube(K.curve(F([[0, 0.7], [0, 0.95], [0.01, 1.18]]), 20), (k) => 0.09 - 0.035 * k, { c: C, fill: 0.35, edge: E, ea: 0.8 }); K.form(A, E, 0.5, { n: 6 });
    for (const s of [-1, 1]) { for (let i = 0; i < 13; i++) { const q = F([s * (0.2 + 0.07 * Math.sin(i * 2.4)), 0.82 + i * 0.022 + 0.05 * Math.cos(i * 2.4)]); K.shape(K.ring(q[0], q[1], 0.042, 0.042, 10), { c: O, fill: 0.32, ea: 0.65, bloom: 0 }); K.dot(q, 0.9, '255,250,220', 0.8); } const p = K.curve(F([[s * 0.03, 1.17], [s * 0.09, 1.35], [s * 0.2, 1.68]]), 14); K.plume(p, (k) => 0.14 + 0.12 * k, 14, { c: O, c2: E, a: 0.4, lean: 0.8, tips: 0.4 }); if (s > 0) { K.tag('EGG-SAC', F([0.24, 0.95])); K.tag('CAUDAL-RAMUS', p[10]); } }
    K.eye(F([0, -0.97]), 0.045, { c: '255,70,70', glow: 0.7 }); K.tag('NAUPLIAR-EYE', F([0, -0.97]));
    K.motes(28, [-1.8, -1.4, 1.8, 1.7], '190,240,255', { seed: 17 });
  }));
})(typeof window !== 'undefined' ? window.Specimen : null);

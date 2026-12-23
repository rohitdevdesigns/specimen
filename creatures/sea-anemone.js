/*! Specimen creature: sea-anemone. Part of Specimen (https://github.com/rohitdevdesigns/specimen), MIT License, Copyright (c) 2026 Rohit Kumar. Loaded by specimen-scan.js. */
(function (S) {
  if (!S) return;
  // Sea anemone: a stout warty column, rings of beaded tentacles, and a pair of tiny shrimp-like glints
  S.define('sea-anemone', ({ creature, TAU, lerp, clamp01, frac, hash }) => creature('ACTINIARIA', [-1.7, -1.7, 1.7, 1.5], (K, t, ph) => {
    const C = '255,150,190', G = '150,255,215', br = 0.03 * Math.sin(t * 0.8 + ph);
    K.glow([0, -0.3], 1.7, '255,110,170', 0.12); K.glow([0, 1.0], 1.0, '110,160,220', 0.1);
    // rock it sits on
    const rock = [[-1.15, 1.32], [-0.95, 1.05], [-0.55, 0.93], [0, 0.98], [0.5, 0.92], [0.92, 1.02], [1.2, 1.3], [0.6, 1.42], [-0.5, 1.42]];
    K.shape(rock, { c: '110,140,190', fill: 0.18, ea: 0.4, skin: { seed: 71, hue: 220, speck: 130, motes: 2, twinkle: 2, angle: 0.3 } });
    for (let i = 0; i < 16; i++) K.shape(K.ring(-0.95 + i * 0.125, 1.16 + 0.12 * Math.sin(i * 2.1), 0.05, 0.03, 9), { c: '140,170,215', fill: 0.12, ea: 0.28, bloom: 0, w: 0.6 });
    // back rings of tentacles, then the column, then the front rings
    const tent = (n, sx, sy, len, z, front) => {
      for (let i = 0; i < n; i++) {
        const a = Math.PI + (Math.PI * (i + 0.5)) / n, x = Math.cos(a) * sx, y = -0.28 + (front ? -1 : 1) * Math.sin(a) * sy, u = Math.cos(a);
        const p = K.strand([x, y + br], -Math.PI / 2 + u * 1.0 + (front ? u * 0.25 : 0), len * (0.85 + 0.3 * hash(i, z)), { amp: 0.42, freq: 4, speed: 1.1, ph: i * 0.9 + z, curl: u * 0.9, w0: 0.042, w1: 0.016, c: i % 2 ? C : '235,150,255', edge: '255,215,235', a: 0.2 + z * 0.05, ea: 0.3 + z * 0.09, n: 16 });
        const T = K.tube(p, () => 0.028); K.lines([3, 5, 7, 9, 11, 13].map((j) => [T.at(j / 16, -1), T.at(j / 16 + 0.02, 0), T.at(j / 16, 1)]), 0.6, '255,235,245', 0.18 + z * 0.06);
        const e = p[16]; K.glow(e, 0.09, G, 0.28 + 0.2 * Math.sin(t * 2 + i)); K.dot(e, 2, G, 0.75); K.dot(e, 0.8, '255,255,255', 0.9);
        if (front && z === 4 && i === 2) K.tag('TENTACLE-TIP', e);
      }
    };
    tent(17, 0.56, 0.17, 1.0, 1); tent(15, 0.5, 0.12, 0.84, 2);
    const col = K.tube(K.curve([[0, -0.3 + br], [0.02, 0.1], [-0.02, 0.6], [0, 1.02]], 40), (k) => 0.58 - 0.17 * Math.sin(Math.PI * clamp01(k * 1.05)) + 0.1 * k * k + 0.012 * Math.sin(k * 40), { c: C, c2: '190,110,255', side: 1, fill: 0.3, skin: { seed: 72, hue: 330, span: 50, speck: 90, motes: 12, angle: 0 } });
    K.form(col, '255,215,235', 0.24, { n: 18, bow: 0.05, long: [-0.92, -0.76, -0.55, -0.3, 0, 0.3, 0.55, 0.76, 0.92] });
    for (let i = 0; i < 9; i++) for (let j = 0; j < 7; j++) { const q = col.at(0.12 + j * 0.125, Math.sin((i / 8 - 0.5) * 2.7)); K.dot(q, 1.5, G, 0.25 + 0.4 * Math.max(0, Math.sin(t * 1.5 + i + j))); K.lines([K.ring(q[0], q[1], 0.02, 0.016, 8)], 0.6, '255,235,245', 0.4, { closed: true }); }
    // oral disc: striped, with a puckered mouth
    const disc = K.ring(0, -0.28 + br, 0.57, 0.17, 40, (a) => 1 + 0.03 * Math.sin(a * 14));
    K.shape(disc, { c: '255,185,205', fill: 0.34, ea: 0.8 });
    K.lines(Array.from({ length: 44 }, (_, i) => { const a = (i / 44) * TAU; return [[Math.cos(a) * 0.13, -0.28 + br + Math.sin(a) * 0.04], [Math.cos(a) * 0.52, -0.28 + br + Math.sin(a) * 0.155]]; }), 0.6, '255,235,240', 0.35);
    K.shape(K.ring(0, -0.29 + br, 0.12, 0.045, 24, (a) => 1 + 0.16 * Math.sin(a * 8)), { c: '255,230,150', fill: 0.6, ea: 0.9 });
    tent(14, 0.54, 0.13, 0.66, 3, true); tent(11, 0.46, 0.09, 0.5, 4, true);
    // foot gripping the rock
    K.lines(Array.from({ length: 20 }, (_, i) => { const x = -0.5 + i * 0.053; return [[x, 0.96], [x * 1.12, 1.05 + 0.015 * (i % 2)]]; }), 0.8, C, 0.55);
    K.tag('MOUTH', [0, -0.29]); K.tag('COLUMN', [0.3, 0.45]); K.tag('PEDAL-DISC', [-0.45, 1.0]); K.tag('VERRUCAE', [-0.32, 0.3]); K.tag('ORAL-DISC', [0.4, -0.25]);
    K.motes(22, [-1.3, -1.6, 1.3, 1.2], '255,200,225', { seed: 6 });
  }));
})(typeof window !== 'undefined' ? window.Specimen : null);

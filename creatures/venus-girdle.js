/*! Specimen creature: venus-girdle. Part of Specimen (https://github.com/rohitdevdesigns/specimen), MIT License, Copyright (c) 2026 Rohit Kumar. Loaded by specimen-scan.js. */
(function (S) {
  if (!S) return;
  // Venus's girdle: a glassy ribbon rippling end to end, comb plates flashing rainbow along its edge
  S.define('venus-girdle', ({ creature, TAU, lerp, clamp01, frac, hash }) => creature('CESTUM VENERIS', [-2.1, -0.9, 2.05, 0.85], (K, t, ph) => {
    const C = '170,235,255';
    K.glow([0, 0], 2.0, '110,190,255', 0.1);
    const sp = Array.from({ length: 91 }, (_, i) => { const k = i / 90, x = (k - 0.5) * 3.9; return [x, 0.42 * Math.sin(k * 7.2 - t * 1.1 + ph) * (0.35 + 0.65 * Math.abs(k - 0.5) * 2) + 0.16 * Math.sin(k * 3 + t * 0.5)]; });
    const w = (k) => (0.045 + 0.27 * Math.sin(Math.PI * k) ** 0.45) * (0.72 + 0.28 * Math.cos(k * 7.2 - t * 1.1 + ph + 0.8));
    const T = K.tube(sp, w, { c: C, c2: '215,180,255', side: 1, fill: 0.17, ea: 0.65, bloom: 0.16, skin: { seed: 75, hue: 200, span: 110, speck: 150, motes: 26, twinkle: 7, rim: 0.7, angle: 1.35 } });
    // folded sheen: panels of the ribbon catch light as they turn to face us
    for (let i = 0; i < 30; i++) { const k = i / 30, a = Math.max(0, Math.cos(k * 14 - t * 2.2 + ph)); if (a > 0.05) { K.line([T.at(k, -0.92), T.at(k + 0.012, 0), T.at(k, 0.92)], 7, '190,225,255', 0.05 * a); } }
    K.form(T, '215,245,255', 0.17, { n: 74, bow: 0.008, long: [-0.86, -0.5, -0.16, 0.16, 0.5, 0.86] });
    // comb rows: each plate is a tiny diffraction grating
    for (const s of [-1, 1]) for (let i = 0; i < 120; i++) {
      const k = 0.02 + (i / 120) * 0.96, hue = (i * 9 + t * 130) % 360, a = 0.35 + 0.65 * Math.max(0, Math.sin(i * 0.33 - t * 6 * s)) ** 2, p = T.at(k, s * 0.97), q = T.at(k + 0.004, s * (1.0 + 0.032 / T.w(k)));
      const [cr, cg, cb] = [0, 120, 240].map((d) => Math.round(155 + 100 * Math.cos(((hue - d) * Math.PI) / 180)));
      K.line([p, q], 1.7, `${cr},${cg},${cb}`, a); if (i % 10 === 0) K.glow(q, 0.1, `${cr},${cg},${cb}`, a * 0.35);
    }
    // canals, the central gut and balance organ
    K.lines([T.edge(-0.03, 0.03, 0.97, 60), T.edge(0.03, 0.03, 0.97, 60)], 0.9, '235,250,255', 0.5);
    for (let i = 0; i < 30; i++) { const k = frac(i / 30 + t * 0.03); K.dot(T.at(k, 0), 1.2, '255,255,255', 0.8 * Math.sin(Math.PI * k)); }
    const gut = K.tube([-0.8, -0.4, 0, 0.4, 0.8].map((s) => T.at(0.5, s)), (k) => 0.035 + 0.05 * Math.sin(Math.PI * k), { c: '255,210,235', fill: 0.4, ea: 0.8 }); K.form(gut, '255,235,245', 0.4, { n: 9 });
    K.glow(T.at(0.5, -0.95), 0.12, '255,245,200', 0.6); K.dot(T.at(0.5, -0.95), 2.4, '255,250,220', 1);
    // short curtain of side tentacles from the mouth edge
    for (let i = 0; i < 44; i++) { const k = 0.14 + i * 0.0165, p = T.at(k, 1); K.strand(p, Math.PI / 2 + 0.3 * Math.sin(i), 0.13 + 0.09 * hash(i, 2), { n: 7, amp: 0.7, ph: i, w0: 0.004, w1: 0.001, c: '235,235,255', a: 0.4, ea: 0.35 }); }
    K.tag('COMB-ROW', T.at(0.25, -1)); K.tag('STATOCYST', T.at(0.5, -0.95)); K.tag('PHARYNX', T.at(0.5, 0.2)); K.tag('MERIDIONAL-CANAL', T.at(0.72, 0)); K.tag('ORAL-EDGE', T.at(0.36, 1)); K.tag('RIBBON-TIP', T.at(0.97, 0));
    K.motes(26, [-2, -1, 2, 1], C, { seed: 9 });
  }));
})(typeof window !== 'undefined' ? window.Specimen : null);

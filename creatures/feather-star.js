/*! Specimen creature: feather-star. Part of Specimen (https://github.com/rohitdevdesigns/specimen), MIT License, Copyright (c) 2026 Rohit Kumar. Loaded by specimen-scan.js. */
(function (S) {
  if (!S) return;
  // Feather star: twenty feathered arms rowing up and down in turn above curling root-claws
  S.define('feather-star', ({ creature, TAU, lerp, clamp01, frac, hash }) => creature('COMATULIDA', [-1.65, -1.35, 1.65, 0.95], (K, t, ph) => {
    const cols = ['255,190,80', '255,110,90', '255,225,130'], G = '255,245,200';
    K.glow([0, -0.2], 1.8, '255,150,60', 0.12);
    const arm = (i, n, back) => {
      const u = (i + 0.5) / n, s = u * 2 - 1, st = Math.sin(t * 2.1 + (i % 2) * Math.PI + ph), base = -Math.PI / 2 + s * 1.75 + (s > 0 ? 1 : -1) * st * 0.28, L = back ? 1.15 : 1.45;
      const p = [[s * 0.13, 0.12]]; let h = base; for (let j = 1; j <= 30; j++) { h += (s > 0 ? 1 : -1) * (0.012 + 0.05 * (j / 30) * (0.4 - st)) ; const q = p[j - 1]; p.push([q[0] + Math.cos(h) * L / 30, q[1] + Math.sin(h) * L / 30]); }
      const c = cols[i % 3], T = K.tube(p, (k) => 0.026 * (1 - k * 0.7));
      K.plume(p, (k) => 0.25 * Math.sin(Math.PI * (0.12 + 0.86 * k)) ** 0.6, back ? 26 : 40, { c, c2: G, a: back ? 0.16 : 0.34, lean: 0.75, tips: back ? 0 : 0.45, w: 0.7, curl: 0.4 });
      if (!back) { K.shape(T.out, { sharp: true, c, fill: 0.22, edge: c, ea: 0.5, bloom: 0 }); K.form(T, '120,40,30', 0.6, { n: 26, bow: 0, long: [] }); const pl = frac(t * 0.35 + i * 0.13); K.glow(T.at(pl, 0), 0.13, G, 0.55 * Math.sin(Math.PI * pl)); }
      if (!back && i === 9) K.tag('PINNULE', T.at(0.55, 3)); if (!back && i === 2) K.tag('ARM', T.at(0.6, 0)); if (!back && i === 6) K.tag('AMBULACRAL-GROOVE', T.at(0.4, 0));
    };
    for (let i = 0; i < 9; i++) arm(i, 9, true); for (let i = 0; i < 12; i++) arm(i, 12, false);
    // cirri: segmented claws that grip the reef
    for (let i = 0; i < 13; i++) { const s = (i / 12) * 2 - 1, p = K.strand([s * 0.13, 0.2], Math.PI / 2 - s * 1.15, 0.66, { n: 16, amp: 0.25, ph: i, speed: 0.8, curl: (s > 0 ? -1 : 1) * 1.8 * (0.3 + Math.abs(s)), w0: 0.022, w1: 0.008, c: cols[1], edge: G, a: 0.45, ea: 0.6 }); K.lines(p.filter((_, j) => j % 2).map((q) => [[q[0] - 0.016, q[1]], [q[0] + 0.016, q[1]]]), 0.8, '110,40,30', 0.7); if (i === 10) K.tag('CIRRUS', p[10]); }
    // cup with plates and the mouth
    const cup = [[-0.2, 0.08], [-0.17, 0.2], [-0.06, 0.29], [0.06, 0.29], [0.17, 0.2], [0.2, 0.08], [0.1, 0.0], [-0.1, 0.0]]; K.shape(cup, { c: cols[1], c2: cols[0], fill: 0.65, edge: G, ea: 0.95, bloom: 0.16, skin: { seed: 95, hue: 30, span: 30, speck: 40, motes: 4 } }); K.lines([0, 1, 2, 3, 4].map((i) => [[-0.14 + i * 0.07, 0.03], [-0.1 + i * 0.05, 0.26]]).concat([[[-0.19, 0.14], [0, 0.18], [0.19, 0.14]]]), 0.8, G, 0.5); K.glow([0, 0.05], 0.28, G, 0.4); K.tag('CALYX', [0, 0.17]);
    K.motes(26, [-1.5, -1.5, 1.5, 1.0], '255,220,150', { seed: 19 });
  }));
})(typeof window !== 'undefined' ? window.Specimen : null);

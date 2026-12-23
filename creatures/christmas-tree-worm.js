/*! Specimen creature: christmas-tree-worm. Part of Specimen (https://github.com/rohitdevdesigns/specimen), MIT License, Copyright (c) 2026 Rohit Kumar. Loaded by specimen-scan.js. */
(function (S) {
  if (!S) return;
  // Christmas tree worm: twin spiral crowns of feathery gills that vanish into the coral, then unfurl
  S.define('christmas-tree-worm', ({ creature, TAU, lerp, clamp01, frac, hash }) => creature('SPIROBRANCHUS', [-1.55, -1.4, 1.5, 1.55], (K, t, ph) => {
    const A = '90,200,255', B2 = '255,190,70', M = '255,110,200', E = '240,250,255', cy = (t + ph * 2) % 11, open = cy < 0.25 ? 1 - cy / 0.25 : cy < 1.4 ? 0 : cy < 3.4 ? ((cy - 1.4) / 2) ** 0.7 : 1, o = 0.12 + 0.88 * open;
    K.glow([0, -0.3], 1.8, '120,130,255', 0.13);
    // living coral head: polyps packed like honeycomb
    const co = [[-1.25, 1.4], [-1.2, 0.95], [-0.8, 0.62], [-0.25, 0.5], [0.3, 0.52], [0.85, 0.66], [1.2, 0.98], [1.25, 1.4]]; K.shape(co, { c: '255,150,110', c2: '190,80,140', fill: 0.3, ea: 0.6, bloom: 0.1, skin: { seed: 105, hue: 10, speck: 100, motes: 2 } });
    K.inside(co, () => { for (let j = 0; j < 8; j++) for (let i = 0; i < 20; i++) { const x = -1.25 + i * 0.132 + (j % 2) * 0.066, y = 0.6 + j * 0.115 + 0.18 * (x * x) * 0.6 * (1 - j / 9); K.lines([K.ring(x, y, 0.055, 0.045, 10, (a) => 1 + 0.1 * Math.sin(a * 5 + i))], 0.8, '255,205,175', 0.45, { closed: true }); K.lines([0, 1, 2, 3, 4, 5].map((q) => { const a = (q / 6) * TAU + i; return [[x + Math.cos(a) * 0.016, y + Math.sin(a) * 0.013], [x + Math.cos(a) * 0.045, y + Math.sin(a) * 0.036]]; }), 0.5, '255,220,190', 0.35); K.dot([x, y], 1.2, '150,255,190', 0.25 + 0.4 * Math.max(0, Math.sin(t * 1.4 + i + j))); } });
    K.tag('CORAL-POLYP', [0.7, 0.95]); K.tag('CORAL-HEAD', [-0.8, 0.9]);
    for (const [x, tilt, c1, c2, s] of [[-0.44, -0.16, A, M, -1], [0.44, 0.16, B2, M, 1]]) {
      const base = [x, 0.6], f = K.frame(base[0], base[1], tilt + 0.03 * Math.sin(t + s), 1), H = 1.75 * o;
      K.shape(f([[-0.13, 0.06], [-0.11, -0.1], [0.11, -0.1], [0.13, 0.06], [0, 0.12]]), { c: E, fill: 0.4, ea: 0.9 }); K.lines([-0.04, 0.02].map((y) => f([[-0.12, y], [0, y + 0.03], [0.12, y]])), 0.8, E, 0.6);
      if (o > 0.15) K.shape(K.tube(f([[0, 0], [0, -H * 0.5], [0, -H]]), (k) => 0.055 * (1 - 0.8 * k)).out, { c: c1, fill: 0.5, edge: E, ea: 0.8 });
      // six whorls; back half first, then the front half of each so the spiral reads in depth
      for (const front of [0, 1]) for (let q = 0; q < 330; q++) {
        const k = q / 330, a = k * TAU * 6.5 + t * 0.12, z = Math.sin(a); if ((z > 0) !== !!front) continue;
        const y = -0.1 - k * H, R0 = (0.56 * (1 - k) ** 0.85 + 0.04) * (0.25 + 0.75 * open), p = f([Math.cos(a) * 0.04, y]), m = f([Math.cos(a) * R0 * 0.6, y + z * R0 * 0.16 + 0.05]), e = f([Math.cos(a) * R0, y + z * R0 * 0.27 - 0.05]), c = hash(Math.floor(k * 13), 4) > 0.45 ? c1 : c2, d = front ? 0.62 : 0.24;
        K.line([p, m, e], 0.85, c, d); if (q % 2 === 0 && open > 0.4) { const g = [e[0] - m[0], e[1] - m[1]]; K.lines([0.35, 0.65, 0.9].map((v) => [[m[0] + g[0] * v, m[1] + g[1] * v], [m[0] + g[0] * (v + 0.25), m[1] + g[1] * (v + 0.25) - 0.035]]), 0.45, c, d * 0.8); } if (front) K.dot(e, 0.95, E, 0.3 + 0.6 * Math.max(0, Math.sin(k * 40 - t * 4)));
      }
      if (s < 0) { K.tag('RADIOLE', f([0.42 * o, -0.28 * o])); K.tag('SPIRAL-CROWN', f([0, -H * 0.55])); } else { K.tag('GILL-PLUME', f([0.2, -H * 0.55])); K.tag('CALCAREOUS-TUBE', f([0, 0])); }
      // operculum: the little antlered lid
      const q = f([s * 0.3, -0.1 - 0.12 * o]); K.line([f([s * 0.05, -0.02]), q], 2.4, c2, 0.7); K.shape(K.ring(q[0], q[1], 0.07, 0.03, 14), { c: B2, fill: 0.6, edge: E, ea: 0.9 }); K.lines([-0.04, 0, 0.04].map((d) => [[q[0] + d, q[1]], [q[0] + d * 1.6, q[1] - 0.1], [q[0] + d * 2.4 + 0.02, q[1] - 0.13]]), 1, E, 0.7); if (s > 0) K.tag('OPERCULUM', q);
    }
    K.motes(26, [-1.3, -1.5, 1.3, 0.8], '210,230,255', { seed: 24 });
  }));
})(typeof window !== 'undefined' ? window.Specimen : null);

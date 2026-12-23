/*! Specimen creature: krill. Part of Specimen (https://github.com/rohitdevdesigns/specimen), MIT License, Copyright (c) 2026 Rohit Kumar. Loaded by specimen-scan.js. */
(function (S) {
  if (!S) return;
  // Antarctic krill: one large translucent animal, with a swarm of small ones streaming past behind it
  S.define('krill', ({ creature, TAU, lerp, clamp01, frac, hash }) => creature('EUPHAUSIA SUPERBA', [-2.1, -1.45, 2, 1.35], (K, t, ph) => {
    const C = '255,170,150', G = '130,215,255', E = '255,230,220';
    K.glow([0, 0], 1.8, '120,170,255', 0.1);
    for (let i = 0; i < 20; i++) {
      const z = 0.09 + 0.13 * hash(i, 5), x = 1.9 - 3.8 * frac(hash(i, 1) + t * 0.03 * (0.6 + z * 4)), y = -1.25 + 2.5 * hash(i, 2) + 0.06 * Math.sin(t * 1.5 + i), f = K.frame(x, y, 0.15 * Math.sin(t + i), z * 1.5), al = 0.5 * Math.min(1, (1.9 - Math.abs(x)) * 2);
      K.shape(f([[-1, -0.05], [-0.4, -0.22], [0.3, -0.18], [0.95, 0.12], [0.3, 0.12], [-0.5, 0.16]]), { c: C, fill: al * 0.35, ea: al, w: 0.7, bloom: 0 });
      K.lines([0, 1, 2, 3, 4, 5, 6].map((j) => f([[-0.5 + j * 0.18, 0.1], [-0.42 + j * 0.18 + 0.1 * Math.sin(t * 9 - j + i), 0.4]])).concat([f([[-1, -0.05], [-1.7, -0.3]]), f([[-1, 0], [-1.6, 0.15]]), f([[0.95, 0.12], [1.3, 0.05]]), f([[0.95, 0.12], [1.25, 0.32]])]), 0.6, C, al * 0.8); K.dot(f([-0.88, -0.03]), 1.2, '255,255,255', al * 1.5); K.dot(f([0, 0.1]), 1, G, al * 1.6);
    }
    K.tag('SWARM', [1.35, -0.95]);
    const flex = 0.05 * Math.sin(t * 2 + ph), sp = K.curve([[-1.0, 0.0], [-0.55, -0.12], [0, -0.14], [0.55, -0.04 - flex], [1.05, 0.2], [1.38, 0.42 + flex]], 60);
    const T = K.tube(sp, (k) => [0.045 + 0.2 * Math.sin(Math.PI * (0.1 + 0.75 * k)) * (1 - 0.4 * k), 0.045 + 0.21 * Math.sin(Math.PI * (0.12 + 0.75 * k)) * (1 - 0.45 * k)]);
    for (const s of [0, 1]) { const p = K.curve([[-1.02, 0], [-1.45, -0.1 - s * 0.22], [-1.85, -0.02 - s * 0.5 + flex]], 40); K.line(p, 1.1, E, 0.6); K.lines(p.filter((_, i) => i % 3 === 0).map((q) => [q, [q[0] - 0.03, q[1] + 0.03]]), 0.5, E, 0.4); }
    K.tag('ANTENNA', [-1.6, -0.35]);
    // feeding basket: long legs combed with bristles
    for (let i = 0; i < 7; i++) { const b = T.at(0.14 + i * 0.047, 0.85), sw = 0.05 * Math.sin(t * 3 - i * 0.6), p = K.curve([b, [b[0] - 0.12, b[1] + 0.22], [b[0] - 0.3 + sw, b[1] + 0.42 + i * 0.02], [b[0] - 0.5 + i * 0.03 + sw * 2, b[1] + 0.48 + i * 0.03]], 20); K.line(p, 1.6, C, 0.7); K.lines(p.filter((_, j) => j > 2).map((q, j) => [q, [q[0] + 0.07, q[1] + 0.12 - j * 0.004]]), 0.45, E, 0.5); if (i === 2) K.tag('FEEDING-BASKET', p[13]); }
    // five pairs of swimmerets
    for (let i = 0; i < 5; i++) for (const b of [1, 0]) { const q = T.at(0.5 + i * 0.085, 0.85), a = Math.PI / 2 + 0.3 + 0.7 * Math.sin(t * 7 - i * 0.9 - b * 0.5), f = K.frame(q[0], q[1], a, 0.36); K.shape(f([[0, -0.09], [0.55, -0.13], [1, 0], [0.55, 0.12], [0, 0.08]]), { c: C, edge: E, fill: b ? 0.1 : 0.26, ea: b ? 0.25 : 0.65, bloom: 0, w: 0.9 }); K.lines(Array.from({ length: 11 }, (_, j) => f([[0.4 + j * 0.06, 0.1 - j * 0.01], [0.55 + j * 0.07, 0.34 - j * 0.018]])), 0.45, E, b ? 0.2 : 0.5); if (!b && i === 3) K.tag('SWIMMERET', f([0.75, 0])); }
    for (const [a, l] of [[0.95, 0.34], [0.2, 0.36], [0.72, 0.42], [0.42, 0.42]]) { const f = K.frame(...sp[60], a + 0.1 * Math.sin(t * 2), l); K.fin(f([[0, -0.06], [0, 0.06]]), f([[0.85, -0.18], [1, 0], [0.85, 0.18]]), { c: C, c2: E, n: 6, fill: 0.25, bands: 2 }); }
    K.tag('TELSON', [1.62, 0.6]);
    K.shape(T.out, { sharp: true, c: C, c2: '190,205,255', fill: 0.24, fill2: 0.14, edge: E, ea: 0.8, bloom: 0.15, skin: { seed: 83, hue: 15, span: 60, speck: 150, motes: 16, twinkle: 6 } });
    // see-through: gut full of green algae, beating heart, nerve cord
    K.line(T.edge(-0.25, 0.1, 0.96, 40), 4, '150,235,120', 0.35); K.line(T.edge(-0.25, 0.1, 0.96, 40), 1.2, '215,255,170', 0.7);
    const st = T.at(0.2, 0); K.shape(K.ring(st[0], st[1], 0.17, 0.095, 18, (a) => 1 + 0.07 * Math.sin(a * 5 + t)), { c: '150,240,110', fill: 0.5, ea: 0.7 }); K.tag('ALGAE-GUT', st);
    const he = T.at(0.36, -0.5), hb = 0.045 + 0.012 * Math.max(0, Math.sin(t * 7)); K.shape(K.ring(he[0], he[1], hb * 1.4, hb, 12), { c: '255,90,110', fill: 0.6, ea: 0.8 });
    K.line(T.edge(0.62, 0.1, 0.95), 0.8, '255,250,240', 0.5);
    for (let i = 0; i < 6; i++) { const k = 0.44 + i * 0.09; K.shape([...T.edge(-1, k, k + 0.1, 5), T.at(k + 0.11, 0), T.at(k + 0.08, 1.1), T.at(k + 0.02, 1.05), T.at(k + 0.01, 0)], { c: C, fill: 0.12, edge: E, ea: 0.5, bloom: 0 }); K.lines([0.02, 0.045, 0.07].map((d) => [T.at(k + d, 0.9), T.at(k + d + 0.015, 0.1), T.at(k + d - 0.01, -0.75)]), 0.5, E, 0.28); }
    K.lines([[...T.edge(-0.99, 0, 0.42, 8), T.at(0.45, 0), ...T.edge(0.95, 0.05, 0.42, 8).reverse()], T.edge(0.3, 0.04, 0.44)], 0.9, E, 0.5);
    K.spots(T, { n: 70, c: '255,95,80', a: 0.45, size: 0.013, seed: 84, ring: false });
    // blue light organs
    [[0.09, 0.8], [0.18, 1], [0.32, 1], [0.5, 1], [0.6, 1], [0.7, 1], [0.8, 1]].forEach(([k, s], i) => { const q = T.at(k, s), a = 0.5 + 0.5 * Math.sin(t * 2.4 - i * 0.7); K.glow(q, 0.13, G, 0.55 * a); K.dot(q, 2.2, G, 0.9); K.dot(q, 1, '255,255,255', 0.6 + 0.4 * a); });
    K.tag('PHOTOPHORE', T.at(0.32, 1));
    const ey = [-1.03, -0.03]; K.eye(ey, 0.085, { c: '170,190,255' }); K.tag('EYE', ey);
    K.motes(26, [-1.8, -1.3, 1.8, 1.3], '190,220,255', { seed: 14 });
  }));
})(typeof window !== 'undefined' ? window.Specimen : null);

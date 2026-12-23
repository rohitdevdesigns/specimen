/*! Specimen creature: deep-sea-shrimp. Part of Specimen (https://github.com/rohitdevdesigns/specimen), MIT License, Copyright (c) 2026 Rohit Kumar. Loaded by specimen-scan.js. */
(function (S) {
  if (!S) return;
  // Deep-sea shrimp: scarlet armour, sweeping antennae, and a cloud of glowing fluid when it startles
  S.define('deep-sea-shrimp', ({ creature, TAU, lerp, clamp01, frac, hash }) => creature('ACANTHEPHYRA', [-2.05, -1.45, 1.6, 1.25], (K, t, ph) => {
    const C = '255,75,70', E = '255,190,170', cyc = (t + ph) % 8, puff = cyc < 3 ? cyc / 3 : 0;
    K.glow([0, 0], 1.7, '255,60,60', 0.12);
    if (puff) for (let i = 0; i < 46; i++) { const a = Math.PI + (hash(i, 1) - 0.5) * 1.5, d = puff ** 0.5 * (0.25 + 0.9 * hash(i, 2)), p = [-0.95 + Math.cos(a) * d, 0.2 + Math.sin(a) * d + 0.06 * Math.sin(t * 2 + i)]; K.glow(p, 0.1 + 0.2 * puff, '90,200,255', 0.32 * (1 - puff)); K.dot(p, 1.3, '205,250,255', 0.95 * (1 - puff)); }
    const flex = 0.05 * Math.sin(t * 1.5 + ph);
    const sp = K.curve([[-0.95, -0.12], [-0.45, -0.22], [0.05, -0.24], [0.5, -0.1 - flex], [0.88, 0.22], [1.08, 0.62 + flex]], 60);
    // long antennae curving over and past the tail
    for (const [s, L] of [[0, 3.2], [1, 2.9]]) { const p = K.curve([[-0.98, -0.1 + s * 0.05], [-1.55, -0.35 + s * 0.2], [-1.75, -0.95 + s * 0.45 + flex], [-0.9, -1.35 + s * 0.4], [0.4, -1.12 + s * 0.3 + 2 * flex], [1.5, -0.7 + s * 0.2 - flex]], 90); K.line(p, 1.3, E, 0.65); K.lines(p.filter((_, i) => i % 2 && i > 8).map((q) => [q, [q[0] + 0.012, q[1] - 0.028]]), 0.5, E, 0.4); if (!s) K.tag('ANTENNA', p[50]); }
    for (let i = 0; i < 4; i++) K.strand([-1.0, -0.17], Math.PI + 0.3 - i * 0.22, 0.6 + 0.1 * i, { amp: 0.3, ph: i, w0: 0.01, w1: 0.002, c: E, a: 0.4, ea: 0.5 });
    // swimming legs beating under the abdomen, in sequence
    const T = K.tube(sp, (k) => [0.05 + 0.24 * Math.sin(Math.PI * (0.12 + 0.72 * k)) ** 0.9 * (1 - 0.45 * k), 0.05 + 0.25 * Math.sin(Math.PI * (0.14 + 0.72 * k)) * (1 - 0.5 * k)]);
    for (let i = 0; i < 5; i++) for (const b of [1, 0]) { const p = T.at(0.5 + i * 0.085, 0.8), a = Math.PI / 2 + 0.35 + 0.55 * Math.sin(t * 5 - i * 0.8 - b * 0.4), f = K.frame(p[0], p[1], a, 0.36 - i * 0.02); K.shape(f([[0, -0.1], [0.5, -0.16], [1, 0], [0.5, 0.14], [0, 0.1]]), { c: C, edge: E, fill: b ? 0.12 : 0.3, ea: b ? 0.3 : 0.7, bloom: 0 }); K.lines(Array.from({ length: 9 }, (_, j) => f([[0.35 + j * 0.075, 0.1 - j * 0.01], [0.5 + j * 0.08, 0.3 - j * 0.015]])), 0.5, E, b ? 0.2 : 0.5); if (!b && i === 2) K.tag('PLEOPOD', f([0.7, 0])); }
    // walking legs
    for (let i = 0; i < 5; i++) { const p = T.at(0.13 + i * 0.065, 0.75), s = 0.06 * Math.sin(t * 2 + i * 1.1), x = p[0], y = p[1]; K.leg([p, [x - 0.16 + i * 0.06, y + 0.24], [x - 0.02 + i * 0.09 + s, y + 0.52], [x - 0.16 + i * 0.1 + s * 2, y + 0.8]], 0.026, 0.008, { c: C, edge: E, a: 0.45, spines: 4, claw: i < 2 ? 0.07 : 0 }); if (i === 1) K.tag('PEREIOPOD', [x - 0.02 + s, y + 0.5]); }
    // tail fan
    for (const [a, l] of [[1.15, 0.42], [0.35, 0.44], [0.95, 0.5], [0.6, 0.5]]) { const f = K.frame(...sp[60], a + 0.35 + 0.08 * Math.sin(t * 2), l); K.fin(f([[0, -0.08], [0, 0.08]]), f([[0.85, -0.24], [1.02, 0], [0.85, 0.24]]), { c: C, c2: E, n: 7, fill: 0.34, bands: 2, tips: 0.5 }); }
    K.tag('TAIL-FAN', [1.3, 0.95]);
    K.shape(T.out, { sharp: true, c: C, c2: '215,30,70', fill: 0.5, fill2: 0.32, edge: E, ea: 0.85, bloom: 0.14, skin: { seed: 81, hue: 5, span: 25, speck: 130, motes: 10, twinkle: 4 } });
    // abdominal plates, each overlapping the next
    for (let i = 0; i < 6; i++) { const k = 0.44 + i * 0.09, pl = [...T.edge(-1, k, k + 0.1, 5), T.at(k + 0.115, -0.3), T.at(k + 0.11, 0.4), T.at(k + 0.08, 1.16), T.at(k + 0.02, 1.1), T.at(k, 0.3)]; K.shape(pl, { c: C, fill: 0.24, edge: E, ea: 0.6, bloom: 0.03 }); K.lines([0.02, 0.035].map((d) => [-0.95, -0.4, 0.2, 0.8].map((s) => T.at(k + d + 0.02 * (1 - s * s), s))), 0.5, '255,225,210', 0.35); K.dot(T.at(k + 0.05, 0.85), 1.4, '140,225,255', 0.5 + 0.5 * Math.sin(t * 3 - i)); }
    K.tag('ABDOMINAL-PLATE', T.at(0.62, -0.5));
    // carapace, saw-toothed rostrum
    const car = [...T.edge(-1, 0, 0.45, 12), T.at(0.47, 0), ...T.edge(1.05, 0.02, 0.42, 12).reverse()]; K.shape(car, { sharp: true, c: C, fill: 0.2, edge: E, ea: 0.7 });
    K.lines([T.edge(-0.45, 0.06, 0.42), T.edge(0.35, 0.05, 0.44), [T.at(0.18, -0.9), T.at(0.25, -0.2), T.at(0.2, 0.9)], [T.at(0.32, -0.95), T.at(0.38, 0), T.at(0.34, 0.95)]], 0.8, E, 0.42);
    K.spots(T, { n: 50, c: '255,210,190', a: 0.25, size: 0.018, seed: 82, k0: 0.04, k1: 0.42, s0: -0.8, s1: 0.8 });
    const ro = [[-0.62, -0.4], [-0.95, -0.33], [-1.5, -0.44], [-0.98, -0.2]]; K.shape(ro, { sharp: true, c: C, fill: 0.5, edge: E, ea: 0.9 }); K.teeth([[-0.66, -0.39], [-0.95, -0.335], [-1.42, -0.425]], 11, 0.055, 1, { c: '255,225,205' });
    K.lines([[T.at(0.02, 0.6), [-1.12, 0.08], [-1.3, 0.02]], [T.at(0.03, 0.8), [-1.1, 0.16], [-1.22, 0.2]]], 1.1, E, 0.6);
    const ey = [-0.97, -0.17]; K.line([T.at(0.04, -0.2), ey], 3, C, 0.6); K.eye(ey, 0.062, { c: '255,190,110' }); K.tag('EYE', ey); K.tag('ROSTRUM', [-1.4, -0.4]); K.tag('CARAPACE', T.at(0.25, -0.3)); K.tag('GLOWING-SPEW', [-1.3, 0.25]);
    K.motes(24, [-1.8, -1.4, 1.6, 1.4], '255,170,160', { seed: 13 });
  }));
})(typeof window !== 'undefined' ? window.Specimen : null);

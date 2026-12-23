/*! Specimen creature: swimming-cucumber. Part of Specimen (https://github.com/rohitdevdesigns/specimen), MIT License, Copyright (c) 2026 Rohit Kumar. Loaded by specimen-scan.js. */
(function (S) {
  if (!S) return;
  // Swimming sea cucumber: see-through crimson body, coiled gut on show, rowing with a webbed veil
  S.define('swimming-cucumber', ({ creature, TAU, lerp, clamp01, frac, hash }) => creature('ENYPNIASTES', [-1.25, -1.7, 1.4, 1.3], (K, t, ph) => {
    const C = '255,80,130', E = '255,195,215', bt = Math.sin(t * 1.7 + ph), y0 = 0.07 * Math.cos(t * 1.7 + ph);
    K.glow([0, y0], 1.8, '255,50,120', 0.14);
    const F = K.frame(0, y0, -0.12 + 0.04 * Math.sin(t * 0.6), 1);
    // rear skirt
    const sk = Array.from({ length: 15 }, (_, i) => { const u = (i / 14) * 2 - 1; return F([u * (0.78 + 0.1 * bt), 0.98 + 0.12 * Math.cos(u * 1.5) + 0.05 * Math.sin(i * 2 + t * 2)]); }); K.fin(F([[-0.42, 0.55], [0, 0.72], [0.42, 0.55]]), sk, { c: C, c2: E, n: 17, fill: 0.24, sag: 0.18, bands: 4, tips: 0.7 }); K.tag('REAR-FIN', sk[11]);
    const T = K.tube(K.curve(F([[0, -0.85], [0.03, -0.4], [0, 0.15], [0, 0.8]]), 40), (k) => 0.06 + 0.5 * Math.sin(Math.PI * clamp01(0.07 + k * 0.86)) ** 0.7 * (1 + 0.03 * bt), { c: C, side: 1, fill: 0.26, edge: E, ea: 0.85, bloom: 0.2, skin: { seed: 97, hue: 340, span: 35, speck: 160, motes: 24, twinkle: 7 } });
    K.form(T, E, 0.16, { n: 26, bow: 0.04, long: [-0.85, -0.6, -0.3, 0, 0.3, 0.6, 0.85] });
    // gut: one long looping tube, packed with drifting mud
    const gu = K.tube(K.curve([T.at(0.1, 0), T.at(0.3, -0.42), T.at(0.62, -0.5), T.at(0.8, -0.1), T.at(0.6, 0.12), T.at(0.32, 0.12), T.at(0.3, 0.5), T.at(0.62, 0.62), T.at(0.95, 0.1)], 90), (k) => 0.055 + 0.012 * Math.sin(k * 60 - t * 3), { c: '255,190,110', fill: 0.42, edge: '255,230,180', ea: 0.75, bloom: 0.06 }); K.form(gu, '255,240,210', 0.35, { n: 60, bow: 0.002, long: [0] });
    for (let i = 0; i < 16; i++) { const k = frac(i / 16 + t * 0.02); K.dot(gu.at(k, 0.4 * Math.sin(i * 5)), 1.8, '255,235,190', 0.7); } K.tag('COILED-GUT', gu.at(0.36, 0));
    K.lines([-0.72, 0.72, -0.05].map((s) => T.edge(s, 0.1, 0.93)), 2, '255,150,180', 0.35); K.tag('MUSCLE-BAND', T.at(0.5, 0.72));
    // the front veil: a broad webbed cape of long papillae that sweeps down each stroke
    const n = 13, tip = Array.from({ length: 25 }, (_, i) => { const u = (i / 24) * 2 - 1, a = -Math.PI / 2 + u * (1.45 + 0.42 * bt), l = 0.78 + 0.26 * (1 - u * u) + 0.03 * Math.sin(i * 1.3 + t * 2); return F([Math.cos(a) * l * 1.08, -0.42 + Math.sin(a) * l * 0.95]); });
    const v = K.fin(F(Array.from({ length: 9 }, (_, i) => { const u = (i / 8) * 2 - 1; return [u * 0.45, -0.44 - 0.12 * (1 - u * u)]; })), tip, { c: C, c2: E, n, fill: 0.34, sag: 0.2, bands: 5, ray: 0.55, tips: 0.9, bend: 0.04 * bt, skin: { seed: 98, hue: 330, speck: 60, motes: 10, twinkle: 5 } });
    v.B.forEach((q, i) => { K.strand(v.A[i], Math.atan2(q[1] - v.A[i][1], q[0] - v.A[i][0]), Math.hypot(q[0] - v.A[i][0], q[1] - v.A[i][1]) * 1.12, { n: 10, amp: 0.08, ph: i, w0: 0.026, w1: 0.008, c: C, edge: E, a: 0.3, ea: 0.6 }); K.glow(q, 0.09, '255,150,190', 0.4 + 0.3 * Math.sin(t * 2 + i)); }); K.tag('VEIL', K.along(tip, 0.35)); K.tag('PAPILLA', v.B[9]);
    // crown of mop-headed feeding tentacles
    for (let i = 0; i < 11; i++) { const s = i / 5 - 1, p = K.strand(F([s * 0.16, -0.74 - 0.04 * (1 - s * s)]), -Math.PI / 2 + s * 1.25, 0.24, { n: 8, amp: 0.3, ph: i, speed: 2, w0: 0.024, w1: 0.015, c: '255,150,120', edge: '255,230,210', a: 0.5, ea: 0.7 }), e = p[8], h = -Math.PI / 2 + s * 1.25; K.lines([-1.2, -0.7, -0.25, 0.25, 0.7, 1.2].map((d) => [e, [e[0] + Math.cos(h + d) * 0.07, e[1] + Math.sin(h + d) * 0.07]]), 1.2, '255,220,190', 0.7); if (i === 7) K.tag('FEEDING-TENTACLE', e); }
    // tiny tube feet down each side
    for (const s of [-1, 1]) for (let i = 0; i < 12; i++) { const p = T.at(0.36 + i * 0.045, s), a = s > 0 ? Math.PI - 0.2 : 0.2, h = T.dir(0.5) + s * 1.3; K.strand(p, h, 0.1, { n: 5, amp: 0.4, ph: i, w0: 0.014, w1: 0.008, c: C, edge: E, a: 0.4, ea: 0.6 }); }
    K.motes(24, [-1.3, -1.5, 1.3, 1.4], E, { seed: 21 });
  }));
})(typeof window !== 'undefined' ? window.Specimen : null);

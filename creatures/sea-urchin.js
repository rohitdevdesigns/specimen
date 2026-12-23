/*! Specimen creature: sea-urchin. Part of Specimen (https://github.com/rohitdevdesigns/specimen), MIT License, Copyright (c) 2026 Rohit Kumar. Loaded by specimen-scan.js. */
(function (S) {
  if (!S) return;
  // Sea urchin: a jewelled dome under a forest of moving spines, tube feet probing between them
  S.define('sea-urchin', ({ creature, TAU, lerp, clamp01, frac, hash }) => creature('DIADEMA', [-2, -1.85, 2, 1.85], (K, t, ph) => {
    const C = '130,120,255', E = '210,220,255', G = '90,230,255', O = '255,170,90';
    K.glow([0, 0], 1.8, '110,90,255', 0.14);
    const N = 150, pts = Array.from({ length: N }, (_, i) => { const y = 1 - (2 * (i + 0.5)) / N, a = i * 2.39996 + t * 0.05, q = Math.sqrt(1 - y * y); return [q * Math.cos(a), y * 0.95 + 0.0, q * Math.sin(a)]; });
    const spine = (p, i, front) => {
      const w = 0.09 * Math.sin(t * 1.4 + i * 1.3), x = p[0] + w, y = p[1] + 0.09 * Math.cos(t * 1.1 + i), L = 0.52 + (0.62 + 0.35 * hash(i, 7)) * Math.hypot(p[0], p[1]) ** 0.6, a = [p[0] * 0.5, p[1] * 0.44], b = [x * L * 1.28, y * L * 1.24], d = front ? 0.45 + 0.5 * p[2] : 0.24, l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = (-(b[1] - a[1]) / l) * 0.017, ny = ((b[0] - a[0]) / l) * 0.017;
      K.shape([[a[0] - nx, a[1] - ny], b, [a[0] + nx, a[1] + ny]], { sharp: true, c: C, c2: '190,150,255', fill: d * 0.7, edge: E, ea: d, bloom: 0, w: 0.7 });
      if (front) { K.lines([0.15, 0.3, 0.45, 0.6, 0.75].map((k) => { const m = [lerp(a[0], b[0], k), lerp(a[1], b[1], k)], z = 1 - k; return [[m[0] - nx * z, m[1] - ny * z], [m[0] + nx * z, m[1] + ny * z]]; }), 1, '255,255,255', d * 0.8); K.shape(K.ring(a[0], a[1], 0.026, 0.026, 9), { c: G, fill: 0.5, ea: 0.8, bloom: 0, w: 0.6 }); }
      K.dot(b, 0.9, '255,255,255', d); if (i === 60) K.tag('PRIMARY-SPINE', [lerp(a[0], b[0], 0.7), lerp(a[1], b[1], 0.7)]);
    };
    pts.forEach((p, i) => p[2] < 0 && spine(p, i, false));
    // tube feet, longer than the short spines
    for (let i = 0; i < 26; i++) { const a = (i / 26) * TAU, p = K.strand([Math.cos(a) * 0.47, Math.sin(a) * 0.42], a, 0.5 + 0.18 * hash(i, 3), { n: 12, amp: 0.7, ph: i * 2, speed: 1.6, w0: 0.012, w1: 0.007, c: O, edge: '255,220,170', a: 0.35, ea: 0.45 }); K.glow(p[12], 0.05, O, 0.5); K.dot(p[12], 1.9, '255,225,180', 0.9); if (i === 3) K.tag('TUBE-FOOT', p[12]); }
    const test = K.ring(0, 0, 0.53, 0.47, 40); K.shape(test, { c: C, c2: '60,40,200', fill: 0.6, fill2: 0.4, edge: E, ea: 0.95, bloom: 0.2, skin: { seed: 96, hue: 240, span: 60, speck: 120, motes: 8, twinkle: 6 } });
    // five double seams curving over the dome, dotted with pores and iridescent blue lines
    K.inside(test, () => { for (let i = 0; i < 10; i++) { const u = Math.sin(((i + frac(t * 0.05 / TAU * 10)) / 10 - 0.5) * Math.PI), m = (o) => Array.from({ length: 15 }, (_, j) => { const y = -0.47 + j * 0.067; return [(u * 0.52 + o) * Math.sqrt(Math.max(0, 1 - (y / 0.48) ** 2)), y]; }); K.lines([m(-0.015), m(0.015)], 0.9, i % 2 ? G : '255,190,240', 0.5); m(0).forEach((q, j) => K.dot(q, 1.2, i % 2 ? G : '255,255,255', 0.4 + 0.5 * Math.max(0, Math.sin(t * 2.5 - j * 0.6 + i)))); } });
    pts.forEach((p, i) => p[2] >= 0 && spine(p, i, true));
    // the pale ring and cone at the crown
    K.shape(K.ring(0, -0.06, 0.1, 0.09, 20), { c: O, fill: 0.55, ea: 0.95, bloom: 0.15 }); K.shape(K.ring(0, -0.06, 0.045, 0.045, 14), { c: '255,250,225', fill: 0.8, ea: 1 }); K.glow([0, -0.06], 0.26, O, 0.5); K.tag('PERIPROCT', [0, -0.06]); K.tag('TEST', [0.3, 0.22]); K.tag('AMBULACRUM', [-0.25, 0.1]); K.tag('TUBERCLE', [-0.2, -0.28]);
    K.motes(20, [-1.5, -1.5, 1.5, 1.5], E, { seed: 20 });
  }));
})(typeof window !== 'undefined' ? window.Specimen : null);

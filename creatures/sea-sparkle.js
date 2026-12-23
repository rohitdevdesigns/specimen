/*! Specimen creature: sea-sparkle. Part of Specimen (https://github.com/rohitdevdesigns/specimen), MIT License, Copyright (c) 2026 Rohit Kumar. Loaded by specimen-scan.js. */
(function (S) {
  if (!S) return;
  // Sea sparkle: clear living spheres, each with one tentacle, flashing blue as ripples pass through them
  S.define('sea-sparkle', ({ creature, TAU, lerp, clamp01, frac, hash }) => creature('NOCTILUCA', [-2.05, -1.85, 2.1, 1.85], (K, t, ph) => {
    const C = '120,190,255', E = '225,245,255', B = '70,150,255', wave = (x, y) => Math.max(0, Math.sin(Math.hypot(x + 1.6, y + 1.0) * 3.2 - t * 2.4 + ph)) ** 7;
    K.glow([0, 0], 2.0, '40,100,255', 0.12);
    // the bloom behind
    for (let i = 0; i < 90; i++) { const a = i * 2.4, d = 0.72 + 0.95 * Math.sqrt(hash(i, 1)), x = Math.cos(a) * d * 1.15 + 0.03 * Math.sin(t + i), y = Math.sin(a) * d + 0.03 * Math.cos(t * 0.8 + i), s = 0.03 + 0.055 * hash(i, 2), w = wave(x, y); if (w > 0.05) K.glow([x, y], s * 4.5, B, 0.6 * w); K.shape(K.ring(x, y, s, s, 14), { c: C, fill: 0.12 + 0.5 * w, edge: E, ea: 0.35 + 0.6 * w, bloom: 0, w: 0.8 }); K.dot([x - s * 0.3, y - s * 0.35], 0.8, '255,255,255', 0.7); K.lines([[[x + s, y], [x + s * 1.5, y + s * 0.4 * Math.sin(t * 3 + i)], [x + s * 2, y]]], 0.7, E, 0.4); if (i === 11) K.tag('BLOOM', [x, y]); }
    const cell = (x, y, R0, seed, main) => {
      const w = wave(x, y), n = main ? 46 : 22, wb = (a) => 1 + 0.012 * Math.sin(a * 3 + t * 1.2 + seed), cr = K.ring(x, y, R0, R0, 40, wb); K.glow([x, y], R0 * 1.8, B, 0.12 + 0.5 * w);
      // striped tentacle
      const p = K.strand([x + R0 * 0.1, y + R0 * 0.62], 0.75, R0 * 1.9, { n: 30, amp: 0.9, freq: 4, speed: 1.4, ph: seed, w0: R0 * 0.075, w1: R0 * 0.03, c: C, edge: E, a: 0.35, ea: 0.8 }), Tn = K.tube(p, (k) => R0 * lerp(0.075, 0.03, k)); K.lines(Array.from({ length: main ? 40 : 18 }, (_, i) => { const k = 0.02 + i / (main ? 41 : 19); return [Tn.at(k, -0.9), Tn.at(k + 0.008, 0), Tn.at(k, 0.9)]; }), 1, E, 0.5); if (main) K.tag('TENTACLE', Tn.at(0.65, 0));
      K.shape(cr, { c: C, c2: B, fill: 0.14 + 0.2 * w, edge: E, ea: 0.95, bloom: 0.2, skin: { seed: 160 + seed, hue: 210, span: 80, speck: main ? 90 : 30, motes: main ? 14 : 4, twinkle: 4, rim: 0.8, line: 'rgba(0,0,0,0)' } });
      // web of cytoplasm branching out from the nucleus to a net under the skin
      const nu = [x - R0 * 0.08, y + R0 * 0.28], ed = Array.from({ length: n }, (_, i) => { const a = (i / n) * TAU, d = 0.94 * Math.sqrt(0.35 + 0.65 * hash(i, seed + 3)); return [x + Math.cos(a) * R0 * d, y + Math.sin(a) * R0 * d]; });
      const mid = ed.map((q, i) => [lerp(nu[0], q[0], 0.5) + R0 * 0.09 * Math.sin(i * 2 + t * 0.4), lerp(nu[1], q[1], 0.5) + R0 * 0.09 * Math.cos(i * 3 + t * 0.4)]); K.lines(ed.map((q, i) => [nu, mid[i], q]), 0.8, E, 0.34 + 0.3 * w); K.lines(ed.flatMap((q, i) => [[mid[i], ed[(i + 1) % n]], [q, ed[(i + 1) % n]]]), 0.5, C, 0.36);
      ed.forEach((q, i) => { const f = Math.max(0, Math.sin(t * 5 + i * 2.3 + seed)) ** 6; K.dot(q, 1.5 + 1.4 * w, '190,235,255', 0.35 + 0.65 * Math.max(w, f)); if (main && f > 0.5) K.glow(q, 0.09, B, 0.7 * f); if (main && i % 2) K.dot(mid[i], 1.1, '255,220,170', 0.6); }); if (main) { K.tag('SCINTILLON', ed[31]); K.tag('CYTOPLASM-STRAND', mid[36]); }
      for (let i = 0; i < (main ? 7 : 3); i++) { const a = i * 1.9 + seed, d = R0 * (0.3 + 0.35 * hash(i, seed)), q = [x + Math.cos(a) * d, y + Math.sin(a) * d * 0.9]; K.shape(K.ring(q[0], q[1], R0 * 0.075, R0 * 0.065, 12), { c: '150,240,150', fill: 0.4, ea: 0.7, bloom: 0 }); K.dot(q, 1.2, '230,255,210', 0.7); if (main && i === 2) K.tag('FOOD-VACUOLE', q); }
      K.shape(K.ring(nu[0], nu[1], R0 * 0.1, R0 * 0.085, 14), { c: '255,190,130', fill: 0.6, edge: '255,240,210', ea: 0.95, bloom: 0.1 }); if (main) K.tag('NUCLEUS', nu); K.lines([[[x, y + R0 * 0.98], [x + R0 * 0.03, y + R0 * 0.7], [x - R0 * 0.02, y + R0 * 0.45]], [[x - R0 * 0.09, y + R0 * 0.96], [x, y + R0 * 0.6]], [[x + R0 * 0.1, y + R0 * 0.96], [x, y + R0 * 0.6]]], 1.4, E, 0.7); K.line(Array.from({ length: 10 }, (_, i) => { const a = -2.5 + i * 0.1; return [x + Math.cos(a) * R0 * 0.86, y + Math.sin(a) * R0 * 0.86]; }), 3, '255,255,255', 0.5);
    };
    cell(0.92, -0.62, 0.3, 2, false); cell(-0.95, 0.66, 0.26, 5, false); cell(0.75, 0.8, 0.2, 8, false); cell(-0.85, -0.72, 0.21, 11, false); cell(-0.02, -0.05 + 0.03 * Math.sin(t * 0.8), 0.66, 1, true);
  }));
})(typeof window !== 'undefined' ? window.Specimen : null);

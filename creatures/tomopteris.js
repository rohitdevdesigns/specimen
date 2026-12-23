/*! Specimen creature: tomopteris. Part of Specimen (https://github.com/rohitdevdesigns/specimen), MIT License, Copyright (c) 2026 Rohit Kumar. Loaded by specimen-scan.js. */
(function (S) {
  if (!S) return;
  // Gossamer worm: a glass ribbon rowing with paired paddles in rolling waves, flashing yellow light
  S.define('tomopteris', ({ creature, TAU, lerp, clamp01, frac, hash }) => creature('TOMOPTERIS', [-1.9, -1, 2.15, 1], (K, t, ph) => {
    const C = '175,225,255', E = '235,248,255', Y = '255,225,90';
    K.glow([0, 0], 1.9, '120,190,255', 0.11);
    const sp = Array.from({ length: 81 }, (_, i) => { const k = i / 80; return [-1.3 + k * 2.9, 0.26 * Math.sin(k * 6.5 - t * 1.6 + ph) * (0.25 + k * 0.9) + 0.05]; }), T = K.tube(sp, (k) => 0.045 + 0.085 * Math.sin(Math.PI * clamp01(0.12 + k * 0.85)) * (1 - 0.35 * k));
    const flash = Math.max(0, Math.sin(t * 0.9)) ** 6;
    for (const s of [-1, 1]) for (let i = 0; i < 24; i++) {
      const k = 0.1 + i * 0.0355, b = T.at(k, s * 0.7), a = T.dir(k) + s * (Math.PI / 2 + 0.55 * Math.sin(t * 5.5 - i * 0.62 + (s > 0 ? 0.5 : 0))), L = 0.44 * Math.sin(Math.PI * clamp01(0.1 + k * 0.88)) ** 0.7, f = K.frame(b[0], b[1], a, L, L * s);
      K.shape(f([[0, -0.13], [0.55, -0.12], [0.72, 0], [0.55, 0.12], [0, 0.13]]), { c: C, fill: 0.22, edge: E, ea: 0.6, bloom: 0, w: 0.9 });
      // each paddle splits into two leaf-shaped blades
      for (const [y, r1] of [[-0.14, -0.35], [0.14, 0.35]]) { K.shape(f([[0.62, y * 0.3], [0.8, y - 0.1], [1.05, y * 1.7], [0.85, y + 0.12]]), { c: '215,195,255', fill: 0.26, edge: E, ea: 0.65, bloom: 0, w: 0.8 }); K.lines([-0.08, 0, 0.08].map((d) => f([[0.68, y * 0.6], [0.98, y * 1.5 + d]])), 0.45, E, 0.4); }
      K.lines([f([[0, 0], [0.6, 0]]), f([[0.05, -0.08], [0.5, -0.06]])], 0.6, E, 0.4); const g = f([0.6, 0.02]); K.dot(g, 1.4, Y, 0.5 + 0.5 * flash); K.glow(g, 0.13, Y, 0.12 + 0.55 * flash * Math.max(0, Math.sin(i * 0.8 - t * 5)));
      if (i === 7) K.tag(s < 0 ? 'PARAPODIUM' : 'PINNULE-BLADE', f([0.8, 0.1])); if (i === 14 && s > 0) K.tag('YELLOW-GLAND', g);
    }
    K.shape(T.out, { sharp: true, c: C, c2: '225,205,255', fill: 0.3, edge: E, ea: 0.9, bloom: 0.15, skin: { seed: 99, hue: 210, span: 80, speck: 120, motes: 18, twinkle: 6 } }); K.form(T, E, 0.3, { n: 48, bow: 0.006 });
    K.line(T.edge(0, 0.04, 0.97, 60), 3.4, '255,190,170', 0.4); for (let i = 0; i < 14; i++) { const k = frac(i / 14 + t * 0.05); K.dot(T.at(k, 0), 1.5, '255,225,205', 0.8 * Math.sin(Math.PI * k)); } K.line(T.edge(0.55, 0.05, 0.95, 40), 0.9, '255,120,130', 0.6); K.tag('GUT', T.at(0.6, 0));
    // thread tail
    K.strand(sp[80], T.dir(1), 0.5, { amp: 0.4, ph: 2, w0: 0.022, w1: 0.002, c: C, edge: E, beads: 8 });
    // head with two long swept-back cirri as long as the body
    for (const s of [-1, 1]) { const p = K.curve([[-1.32, 0.05 + s * 0.04], [-1.52, s * 0.3], [-1.05, s * (0.72 + 0.05 * Math.sin(t))], [0.1, s * (0.86 + 0.08 * Math.sin(t * 1.3))], [1.1, s * (0.72 - 0.1 * Math.sin(t * 1.3))]], 60); K.lines([p.slice(0, 25), p.slice(24, 45), p.slice(44)], 1.3, E, 0.65); for (let i = 4; i < 60; i += 4) K.dot(p[i], 0.9, '255,255,255', 0.5); if (s < 0) K.tag('TENTACULAR-CIRRUS', p[30]); K.shape([[-1.28, s * 0.03 + 0.05], [-1.4, s * 0.12 + 0.05], [-1.62, s * 0.2 + 0.04], [-1.46, s * 0.04 + 0.05]], { c: C, fill: 0.4, edge: E, ea: 0.8 }); }
    const hd = K.ring(-1.31, 0.05 + 0.26 * Math.sin(-t * 1.6 + ph) * 0.25, 0.12, 0.1, 16); K.shape(hd, { c: C, fill: 0.45, edge: E, ea: 0.95 }); for (const s of [-1, 1]) K.eye([-1.33, 0.05 + 0.065 * Math.sin(-t * 1.6 + ph) + s * 0.05], 0.028, { c: '255,130,110' }); K.tag('HEAD', [-1.31, 0.05]);
    K.motes(26, [-1.8, -1, 2, 1], C, { seed: 22 });
  }));
})(typeof window !== 'undefined' ? window.Specimen : null);

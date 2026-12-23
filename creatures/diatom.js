/*! Specimen creature: diatom. Part of Specimen (https://github.com/rohitdevdesigns/specimen), MIT License, Copyright (c) 2026 Rohit Kumar. Loaded by specimen-scan.js. */
(function (S) {
  if (!S) return;
  // Diatom: jewel-box glass shells, one great pored disc turning slowly among boats, stars and chains
  S.define('diatom', ({ creature, TAU, lerp, clamp01, frac, hash }) => creature('BACILLARIOPHYTA', [-1.85, -1.45, 1.8, 1], (K, t, ph) => {
    const C = '255,205,120', G = '150,255,190', E = '255,250,225', B = '150,220,255';
    K.glow([0, 0], 1.9, '230,190,90', 0.13);
    const rot = t * 0.06 + ph, X = -0.18, Y = -0.05, R0 = 0.88;
    K.shape(K.ring(X, Y, R0 * 1.04, R0 * 1.04, 60), { c: C, c2: G, fill: 0.16, edge: E, ea: 0.95, bloom: 0.2, skin: { seed: 170, hue: 45, span: 90, speck: 0, motes: 18, twinkle: 7, rim: 0.9, line: 'rgba(0,0,0,0)' } });
    // chloroplasts glowing behind the glass
    for (let i = 0; i < 22; i++) { const a = i * 2.4 + rot, d = 0.24 + 0.52 * Math.sqrt(hash(i, 2)), p = [X + Math.cos(a) * d, Y + Math.sin(a) * d]; K.shape(K.ring(p[0], p[1], 0.075, 0.045, 11, (q) => 1 + 0.15 * Math.sin(q * 3 + i), a), { c: '190,220,70', fill: 0.4, ea: 0.45, bloom: 0 }); if (i === 5) K.tag('CHLOROPLAST', p); }
    // pores in hexagonal order inside twelve fan-shaped sectors, light diffracting over them
    const pt = (a, d) => [X + Math.cos(a + rot) * d, Y + Math.sin(a + rot) * d];
    for (let q = 0; q < 12; q++) { const a0 = (q / 12) * TAU; for (let j = 0; j < 13; j++) { const d = 0.2 + j * 0.049, m = Math.max(1, Math.round((d * TAU) / 12 / 0.052)); for (let i = 0; i < m; i++) { const a = a0 + ((i + 0.5) / m) * (TAU / 12), p = pt(a, d), sh = Math.max(0, Math.sin(a * 3 + d * 9 - t * 1.8)) ** 3; K.lines([K.ring(p[0], p[1], 0.0185, 0.0185, 6, null, a + rot)], 0.9, sh > 0.4 ? (q % 2 ? G : B) : C, 0.45 + 0.5 * sh, { closed: true, sharp: true }); K.dot(p, 0.75, '255,255,255', 0.25 + 0.7 * sh); } } K.line([pt(a0, 0.17), pt(a0, R0 * 0.94)], 1.5, E, 0.6); }
    K.lines([0.95, 1.0, 1.04].map((m) => K.ring(X, Y, R0 * m, R0 * m, 60)), 0.9, E, 0.6, { closed: true }); K.lines(Array.from({ length: 144 }, (_, i) => [pt((i / 144) * TAU, R0 * 0.95), pt((i / 144) * TAU, R0 * (i % 6 ? 1.0 : 1.09))]), 0.8, E, 0.5); for (let i = 0; i < 24; i++) K.dot(pt((i / 24) * TAU, R0 * 1.09), 1.5, '255,255,255', 0.5 + 0.4 * Math.sin(t * 2 + i));
    K.shape(K.ring(X, Y, 0.16, 0.16, 40, (a) => 1 + 0.14 * Math.cos(a * 6), rot), { c: G, fill: 0.36, edge: E, ea: 0.95, bloom: 0.12 }); for (let i = 0; i < 6; i++) K.lines([K.ring(...pt((i / 6) * TAU, 0.085), 0.034, 0.024, 10, null, (i / 6) * TAU + rot)], 1, E, 0.8, { closed: true }); K.dot([X, Y], 2.2, '255,255,255', 0.95);
    K.tag('CENTRAL-ROSETTE', [X, Y]); K.tag('AREOLA-PORE', pt(1, 0.55)); K.tag('GIRDLE-RIM', pt(-0.7, R0)); K.tag('COSTA', pt(TAU / 6, 0.7));
    // a boat-shaped cell with its long slit, gliding
    const F = K.frame(1.12 + 0.05 * Math.sin(t * 0.5), -0.55 + 0.06 * Math.sin(t * 0.4), -1.05 + 0.06 * Math.sin(t * 0.3), 1), bo = F([[-0.72, 0], [-0.42, -0.13], [0, -0.185], [0.42, -0.13], [0.72, 0], [0.42, 0.13], [0, 0.185], [-0.42, 0.13]]); K.shape(bo, { c: B, c2: G, side: 1, fill: 0.26, edge: E, ea: 0.95, bloom: 0.15, skin: { seed: 171, hue: 190, span: 80, speck: 0, motes: 6, line: 'rgba(0,0,0,0)' } });
    K.lines(Array.from({ length: 58 }, (_, i) => { const x = -0.66 + i * 0.0232, w = 0.183 * (1 - (x / 0.73) ** 2) ** 0.9, g = 0.03 + (Math.abs(x) < 0.05 ? 0.03 : 0); return [-1, 1].map((s) => F([[x, s * g], [x + 0.02 * Math.sign(x), s * w]])); }).flat(), 1, E, 0.5); K.lines([F([[-0.69, 0], [-0.3, -0.008], [-0.03, 0.006]]), F([[0.03, -0.006], [0.3, 0.008], [0.69, 0]])], 1.7, '255,255,255', 0.9); K.dot(F([0, 0]), 2.2, '255,255,255', 0.9); for (const s of [-1, 1]) K.shape(F([[-0.5, s * 0.05], [0, s * 0.06], [0.5, s * 0.05], [0, s * 0.13]]), { c: '200,225,80', fill: 0.35, ea: 0.3, bloom: 0 }); K.tag('RAPHE-SLIT', F([0.3, 0])); K.tag('STRIAE', F([-0.3, 0.09]));
    // a zig-zag chain, joined corner to corner
    let q = [-1.62, 0.55]; for (let i = 0; i < 7; i++) { const a = (i % 2 ? 0.75 : -0.5) + 0.06 * Math.sin(t * 0.9 + i), f = K.frame(q[0], q[1], a, 1), L = 0.4; K.shape(f([[0, -0.052], [L, -0.052], [L, 0.052], [0, 0.052]]), { sharp: true, c: G, fill: 0.3, edge: E, ea: 0.85, bloom: 0.06 }); K.lines(Array.from({ length: 15 }, (_, j) => f([[0.025 + j * 0.026, -0.045], [0.025 + j * 0.026, 0.045]])), 0.7, E, 0.42); K.dot(f([L / 2, 0]), 2, '205,230,90', 0.8); const e = f([L, i % 2 ? -0.05 : 0.05]); K.dot(e, 2, '255,255,255', 0.9); if (i === 2) K.tag('COLONY-CHAIN', f([L / 2, 0])); q = e; }
    // a small star and triangle
    const S = K.frame(-1.32, -0.92, -t * 0.12, 0.3); for (let i = 0; i < 8; i++) { const f = K.frame(-1.32, -0.92, (i / 8) * TAU - t * 0.12, 0.42); K.shape(f([[0.1, -0.05], [0.9, -0.075], [1, 0], [0.9, 0.075], [0.1, 0.05]]), { c: B, fill: 0.3, edge: E, ea: 0.85, bloom: 0.04 }); K.lines(Array.from({ length: 9 }, (_, j) => f([[0.2 + j * 0.08, -0.05], [0.2 + j * 0.08, 0.05]])), 0.6, E, 0.45); } K.dot([-1.32, -0.92], 2.4, '255,255,255', 0.9); K.tag('STAR-COLONY', [-1.32, -0.92]);
    const tr = K.ring(1.25, 0.32, 0.26, 0.26, 36, (a) => 0.82 + 0.2 * Math.cos(a * 3), t * 0.1); K.shape(tr, { c: C, fill: 0.3, edge: E, ea: 0.95, bloom: 0.1 }); K.lines([0.8, 0.6, 0.4, 0.2].map((m) => K.ring(1.25, 0.32, 0.26 * m, 0.26 * m, 36, (a) => 0.82 + 0.2 * Math.cos(a * 3), t * 0.1)), 1, E, 0.45, { closed: true });
    K.motes(26, [-1.8, -1.3, 1.8, 1.2], E, { seed: 34 });
  }));
})(typeof window !== 'undefined' ? window.Specimen : null);

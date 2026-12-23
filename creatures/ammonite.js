/*! Specimen creature: ammonite. Part of Specimen (https://github.com/rohitdevdesigns/specimen), MIT License, Copyright (c) 2026 Rohit Kumar. Loaded by specimen-scan.js. */
(function (S) {
  if (!S) return;
  // Ammonite: a ribbed, mother-of-pearl spiral with fern-like sutures, and a cluster of reaching arms
  S.define('ammonite', ({ creature, TAU, lerp, clamp01, frac, hash }) => creature('AMMONOIDEA', [-1.9, -1.2, 1.4, 1.2], (K, t, ph) => {
    const C = '255,190,140', V = '200,150,255', G = '140,240,220', E = '255,240,225', b = 0.05 * Math.sin(t * 0.9 + ph);
    K.glow([0, 0], 1.9, '220,150,200', 0.14);
    const X = 0.28, Y = -0.18 + b, rk = 0.02 * Math.sin(t * 0.7), END = TAU * 3.1 + 0.55, rad = (a) => 0.062 * Math.exp(a * 0.1445), pt = (a, m) => { const o = rad(a), i = a > TAU ? rad(a - TAU) * 0.985 : 0, d = lerp(i, o, m), th = -a + END + 2.75 + rk; return [X + Math.cos(th) * d, Y + Math.sin(th) * d]; };
    // soft body first: arms fan forward from the mouth of the shell
    const m0 = pt(END, 0.5), lipA = pt(END, 1), lipB = pt(END, 0), hx = lipA[0] - lipB[0], hy = lipA[1] - lipB[1], out = Math.atan2(-hx, hy) + (Math.cos(Math.atan2(-hx, hy)) > 0 ? Math.PI : 0);
    K.shape([lipA, [m0[0] - 0.22, m0[1] + 0.32], [m0[0] - 0.42, m0[1] + 0.12], [m0[0] - 0.4, m0[1] - 0.12], lipB, pt(END - 0.25, 0.3), pt(END - 0.25, 0.8)], { c: C, fill: 0.42, edge: E, ea: 0.8, bloom: 0.1 });
    for (let i = 0; i < 12; i++) { const u = i / 11 - 0.5, p = K.strand([m0[0] - 0.36, m0[1] + u * 0.28 + 0.02], Math.PI - u * 1.7, 0.85 + 0.28 * hash(i, 3), { n: 26, amp: 0.42, freq: 5, speed: 1.3, ph: i * 1.2, curl: -u * 1.4, w0: 0.043, w1: 0.005, c: i % 2 ? C : V, edge: E, a: 0.32, ea: 0.6, suckers: 14, side: u > 0 ? -1 : 1 }); K.lines(p.filter((_, j) => j % 2 && j < 22).map((q) => [[q[0], q[1] - 0.02], [q[0], q[1] + 0.02]]), 0.6, E, 0.25); if (i === 9) K.tag('ARM', p[16]); }
    // shell body
    const so = Array.from({ length: 150 }, (_, i) => pt(END - (i / 149) * TAU, 1)), si = Array.from({ length: 40 }, (_, i) => pt(END - TAU + 0.001 + (1 - i / 39) * 0, 1)); K.shape([...so, lipB], { sharp: true, c: C, c2: V, fill: 0.34, edge: E, ea: 0.95, bloom: 0.2, skin: { seed: 208, hue: 320, span: 150, speck: 120, motes: 14, twinkle: 8, rim: 0.9, glow: 0.2 } });
    // pearl: bands of shifting colour, ribs that fork toward the rim, tubercles
    for (let i = 0; i < 118; i++) { const a = END - 0.03 - i * 0.155 * (0.55 + 0.45 * Math.exp(-i * 0.012)); if (a < 0.9) break; const h = (i * 7 + t * 26) % 360, c = [0, 120, 240].map((d) => Math.round(178 + 77 * Math.cos(((h - d) * Math.PI) / 180))).join(), mid = pt(a - 0.05, 0.55); K.line([pt(a, 0.02), pt(a - 0.03, 0.3), mid], 1.5, c, 0.6); K.lines([[mid, pt(a - 0.035, 0.8), pt(a + 0.035, 1)], [mid, pt(a - 0.09, 0.8), pt(a - 0.045, 1)]], 1.3, c, 0.6); K.dot(mid, Math.max(0.8, rad(a) * 2.4), '255,255,255', 0.6); }
    K.lines([Array.from({ length: 260 }, (_, i) => pt(END - (i / 259) * (END - 0.1), 1)), Array.from({ length: 200 }, (_, i) => pt(END - (i / 199) * (END - 3), 0.06))], 1.3, E, 0.8);
    // sutures: frilled edges of the chamber walls, showing through the inner whorls
    for (let i = 0; i < 24; i++) { const a = END - 2.0 - i * 0.36; if (a < 3) break; const w = 0.085, p = Array.from({ length: 45 }, (_, j) => { const u = j / 44; return pt(a + w * Math.sin(u * TAU * 2.5) + 0.034 * Math.sin(u * TAU * 9) + 0.014 * Math.sin(u * TAU * 23), 0.04 + 0.92 * u); }); K.line(p, 0.9, G, 0.62); if (i === 1) K.tag('SUTURE-LINE', p[24]); const g = Math.max(0, Math.sin(t * 1.8 + i * 0.5)) ** 5; if (g > 0.1) K.glow(p[22], rad(a) * 0.45, G, 0.42 * g); }
    K.dot([X, Y], 2.4, '255,255,255', 0.9); K.glow([X, Y], 0.2, V, 0.5); K.tag('UMBILICUS', [X, Y]); K.tag('RIBBED-WHORL', pt(END - 2.6, 0.7)); K.tag('KEEL', pt(END - 4.1, 1));
    // flared lip, hood, eye and funnel
    K.line([lipA, pt(END + 0.03, 0.5), lipB], 3, E, 0.8); const ey = [m0[0] - 0.21, m0[1] - 0.01]; K.eye(ey, 0.088, { c: G, glow: 0.5 }); K.tag('EYE', ey); K.shape([[m0[0] - 0.14, m0[1] + 0.24], [m0[0] - 0.24, m0[1] + 0.42], [m0[0] - 0.36, m0[1] + 0.4], [m0[0] - 0.28, m0[1] + 0.22]], { c: C, fill: 0.46, edge: E, ea: 0.85 }); K.tag('FUNNEL', [m0[0] - 0.28, m0[1] + 0.36]); for (let i = 0; i < 9; i++) { const k = frac(i / 9 + t * 0.3); K.dot([m0[0] - 0.3 - k * 0.18 + 0.03 * Math.sin(i * 4), m0[1] + 0.42 + k * 0.42], 1.4, G, 0.7 * (1 - k)); }
    K.motes(24, [-1.7, -1.3, 1.5, 1.3], E, { seed: 43 });
  }));
})(typeof window !== 'undefined' ? window.Specimen : null);

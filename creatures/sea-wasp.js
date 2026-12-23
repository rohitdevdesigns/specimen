/*! Specimen creature: sea-wasp. Part of Specimen (https://github.com/rohitdevdesigns/specimen), MIT License, Copyright (c) 2026 Rohit Kumar. Loaded by specimen-scan.js. */
(function (S) {
  if (!S) return;
  // Sea wasp: a box-shaped bell seen corner-on, with a bundle of ribbon tentacles under each corner
  S.define('sea-wasp', ({ creature, TAU, lerp, clamp01, frac, hash }) => creature('CHIRONEX FLECKERI', [-1.5, -1.5, 1.55, 2.15], (K, t, ph) => {
    const C = '170,220,255', V = '205,185,255', pu = Math.sin(t * 2.2 + ph), sq = 1 - 0.07 * pu, dy = 0.04 * pu;
    K.glow([0, -0.5], 1.7, '120,180,255', 0.12);
    const X = 0.62 * sq, top = -1.35 + dy, bot = -0.18 - dy;
    // four corners of the box: left, front, right, back
    const cor = [[-X, bot - 0.08], [-0.12 * sq, bot + 0.1], [X, bot - 0.06], [0.14 * sq, bot - 0.22]];
    // tentacles first, the back bundle dimmest
    [3, 0, 2, 1].forEach((ci, z) => {
      const [cx, cy] = cor[ci], out = ci === 0 ? 0.35 : ci === 2 ? -0.35 : ci === 1 ? 0.08 : -0.08, dim = 0.45 + z * 0.18;
      const foot = [cx - out * 0.45, cy + 0.27];
      for (let i = 0; i < 11; i++) {
        const u = i / 10 - 0.5, p = K.strand([foot[0] + u * 0.13, foot[1] + 0.03], Math.PI / 2 + out * 0.7 + u * 0.5, 1.35 + 0.5 * hash(i, ci), { amp: 0.32, freq: 7, speed: 1.6, ph: i * 0.5 + ci, w0: 0.013, w1: 0.003, c: i % 3 ? C : V, a: 0.3 * dim, ea: 0.42 * dim, n: 26 });
        for (let j = 2; j < 26; j += 2) K.dot(p[j], 0.8, '255,255,255', dim * (0.12 + 0.4 * Math.max(0, Math.sin(t * 3 - j * 0.5 + i))));
      }
      // pedalium: the fleshy hand each bundle hangs from
      K.shape([[cx - 0.07, cy - 0.05], [cx + 0.07, cy - 0.05], [foot[0] + 0.12, foot[1] - 0.05], [foot[0] + 0.1, foot[1] + 0.06], [foot[0] - 0.02, foot[1] + 0.09], [foot[0] - 0.11, foot[1] + 0.05]], { c: V, fill: 0.3 * dim, ea: 0.6 * dim });
      K.lines([-0.06, 0, 0.06].map((d) => [[cx + d * 0.6, cy - 0.02], [(cx + foot[0]) / 2 + d, (cy + foot[1]) / 2], [foot[0] + d, foot[1] + 0.04]]), 0.6, '235,240,255', 0.4 * dim);
      if (ci === 1) K.tag('PEDALIUM', foot); if (ci === 0) K.tag('TENTACLE-RIBBON', [foot[0] - 0.12, foot[1] + 0.85]);
    });
    // bell: back rim, then the two front faces
    K.line([cor[0], [-0.2, bot - 0.2], cor[3], [0.42, bot - 0.17], cor[2]], 0.8, C, 0.3);
    const bell = [[-X, bot - 0.08], [-X * 1.06, -0.6], [-X * 0.98, -0.98], [-X * 0.72, top + 0.1], [-0.12, top], [X * 0.7, top + 0.08], [X * 0.98, -0.98], [X * 1.05, -0.6], [X, bot - 0.06], [X * 0.5, bot + 0.05], cor[1], [-X * 0.6, bot + 0.04]];
    K.shape(bell, { c: C, fill: 0.2, fill2: 0.08, bloom: 0.18, skin: { seed: 61, hue: 215, span: 60, speck: 110, motes: 14, twinkle: 5, angle: 1.57 } });
    K.inside(bell, () => {
      // the front edge of the box, wart rows running up it, and fine muscle bands round each face
      const edge = (d) => K.curve([[cor[1][0] + d, cor[1][1]], [-0.15 + d * 1.15, -0.6], [-0.14 + d, -1.05], [-0.1 + d * 0.2, top]], 26);
      K.lines([edge(-0.05), edge(0), edge(0.05)], 0.8, '235,245,255', 0.4);
      for (let i = 0; i < 26; i++) for (const d of [-0.05, 0.05]) K.dot(edge(d)[i], 1, '255,255,255', 0.2 + 0.4 * hash(i, 3));
      K.lines(Array.from({ length: 24 }, (_, i) => { const y = lerp(-1.25, bot, i / 23); return [[-X * 1.05, y - 0.05], [-0.4, y + 0.02], [-0.14, y + 0.06], [0.25, y + 0.03], [X * 1.05, y - 0.04]]; }), 0.5, C, 0.13);
      // stomach pouch, and a leaf-shaped gonad on either side of each seam
      K.shape(K.ring(-0.05, -1.08, 0.27, 0.12, 20, (a) => 1 + 0.08 * Math.sin(a * 6 + t)), { c: V, fill: 0.35, ea: 0.6 });
      for (const s of [-1, 1]) for (const [x, w] of [[0.16, 0.09], [0.44, 0.07]]) {
        const L = [[s * x - 0.05, -0.98], [s * (x + w) - 0.05, -0.72], [s * (x + w * 0.6) - 0.05, -0.4], [s * x - 0.05, -0.3], [s * (x - w * 0.5) - 0.05, -0.62]];
        K.shape(L, { c: '255,205,235', c2: V, fill: 0.2, ea: 0.45, bloom: 0.05 });
        K.lines(Array.from({ length: 9 }, (_, i) => { const y = -0.9 + i * 0.065; return [[s * x - 0.05, y + 0.04], [s * (x + w * 0.75) - 0.05, y]]; }), 0.5, '255,220,240', 0.35);
      }
      // manubrium hanging inside
      K.strand([-0.05, -1.0], Math.PI / 2, 0.42, { w0: 0.06, w1: 0.02, amp: 0.15, c: V, a: 0.3, ea: 0.55 });
      // velarium with branching canals along the lip
      K.lines(Array.from({ length: 22 }, (_, i) => { const x = lerp(-X, X, i / 21), y = bot + 0.06 - Math.abs(x) * 0.18; return [[x, y], [x * 0.97, y - 0.09], [x * 0.97 + (i % 2 ? 0.025 : -0.025), y - 0.14]]; }), 0.6, '225,240,255', 0.4);
    });
    // sensory clubs on the faces, each with real lensed eyes
    for (const [x, y] of [[-0.38, -0.36], [0.27, -0.33]]) { K.line([[x, y - 0.1], [x, y]], 1, V, 0.7); K.eye([x, y + 0.03], 0.034, { c: '255,205,120' }); }
    K.tag('RHOPALIUM-EYE', [-0.38, -0.33]); K.tag('BELL-FACE', [0.42, -0.75]); K.tag('GONAD', [0.18, -0.68]); K.tag('STOMACH', [-0.05, -1.08]); K.tag('VELARIUM', [0.35, bot]);
    K.motes(20, [-1.2, -1.5, 1.2, 1.7], C, { seed: 4 });
  }));
})(typeof window !== 'undefined' ? window.Specimen : null);

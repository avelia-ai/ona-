/* Onaé — « La formule » : le geste de chaque actif, mis en scène devant la photo réelle.
   Rien n'est peint par-dessus la matière : des billes de verre et des fils d'or, calculés en direct, laissent voir et déforment la photo comme de vraies lentilles
   (la photo est d'abord filmée, puis regardée à travers elles), avec leur ombre et leur lumière portées sur la texture.
   OnaeActifs.geste(nom de l'actif) -> clé du geste ; OnaeActifs.ondes(clé) -> gouttes qui touchent la surface ; OnaeActifs.calque(gl) -> couche de dessin. */
(function () {
  const PI = Math.PI, cl = x => x < 0 ? 0 : x > 1 ? 1 : x, ss = (a, b, x) => { x = cl((x - a) / (b - a)); return x * x * (3 - 2 * x); }, mix = (a, b, t) => a + (b - a) * t;
  const eo = x => 1 - Math.pow(1 - cl(x), 3), ei = x => cl(x) * cl(x) * cl(x), el = x => x <= 0 ? 0 : 1 - Math.exp(-5.2 * x) * Math.cos(9.5 * x);
  const h = (i, k = 0) => { const s = Math.sin(i * 127.1 + k * 311.7 + 17.3) * 43758.5453; return s - Math.floor(s); };
  const OR = [1, .82, .56], AMB = [1, .77, .43], TAU = PI * 2;

  /* ── quel geste pour quel actif (ce qu'il fait vraiment, traduit en mouvement) ── */
  const G = [[/hexapeptide/i, 'chaine'], [/k[ée]ratin/i, 'fibre'], [/prot[ée]ines? de bl[ée]|prot[ée]ine de riz|wheat|rice protein/i, 'maillons'], [/hyaluroni/i, 'eponge'], [/aloe/i, 'onde'], [/glyc[ée]rin/i, 'rosee'],
    [/f[ée]rul/i, 'bouclier'], [/vitamine?s? c|rooibos|citron|lemon/i, 'soleil'], [/lactobacillus/i, 'vivant'], [/niacinamide|arbutin|pr[ée]biotique|prebiotic sugar/i, 'unifie'], [/caff?[ée]ine/i, 'pulse'], [/lacti/i, 'voile'],
    [/menth|mint|th[ée] blanc|white tea|algue|furcellaria/i, 'souffle'], [/panth[ée]nol|bisabolol|karit[ée]|shea|chanvre|hemp|coco/i, 'cocon'], [/tournesol|sunflower|argan/i, 'or'], [/lin &|flax/i, 'boucle'], [/amidon|starch/i, 'poudre'], [/noyau|cherry/i, 'grain'], [/romarin|rosemary/i, 'seve:0'], [/marron|chestnut/i, 'seve:1'], [/ginkgo/i, 'seve:2'], [/ortie|nettle/i, 'seve:3'], [/bidens/i, 'seve:4'], [/rose|rhodiola/i, 'seve:5'], [/./, 'seve:6']];

  /* ── boîte à dessin : tout est exprimé dans le cadre (0,0 au centre, 1 = petit côté), z = hauteur au-dessus de la matière ── */
  function Boite(w, hh, e) {
    const S = e.s || 1, sf = e.sf ?? 1, X0 = e.x || 0, Y0 = e.y || 0, M = e.m || 1; w = (w + 2 * Math.abs(X0)) / S; hh = (hh + 2 * Math.abs(Y0)) / S;
    const B = { sf, o: [], t: [], d: [], L: { dim: 0, dc: [1, 1, 1], caus: 0, ray: 0, up: 0, rv: null, sw: null }, w, h: hh, a: 1, ox: 0, oy: 0 };
    const P = (x, y, z) => { const k = 1 / (1 - Math.min(z, 1.5) * .42); return [x * M * S * k + X0 + B.ox * z, y * S * k + Y0 + B.oy * z, k * S]; };
    B.P = P;
    B.bille = (x, y, z, r, tint, dens, o = {}) => { if (r <= .0006) return; const [a, b, k] = P(x, y, z), bl = Math.min(1.6, Math.abs(z - .16) > .22 ? (Math.abs(z - .16) - .22) * 1.1 : 0); B.o.push([z, a, b, r * k, z, ...tint, dens, o.g || 0, o.bl ?? bl, o.ty || 0, (o.al ?? 1) * B.a / (1 + bl * .7), o.sx || 0, o.sy || 0]); };
    B.fil = (pts, wd, o = {}) => { if (pts.length < 2) return; B.t.push({ p: pts.map(q => { const [a, b, k] = P(q[0], q[1], q[2] || 0); return [a, b, wd * k * (q[3] ?? 1), q[2] || 0]; }), c: o.c || OR, g: o.g ?? .35, u: o.u ?? -9, al: (o.al ?? 1) * B.a, a: o.a ?? 0, b: o.b ?? 1, ty: o.ty || 0, z: o.z ?? .1, clos: o.clos, uw: o.uw || 1 }); };
    B.eclat = (x, y, z, s, c, al, o = {}) => { if (al <= .004 || s <= 0) return; const [a, b, k] = P(x, y, z); B.d.push([a, b, s * k, o.rot || 0, ...c, al * B.a, o.ty || 0]); };
    return B;
  }
  const arc = (n, f) => Array.from({ length: n }, (_, i) => f(i / (n - 1), i));

  /* ── les gestes : u = secondes écoulées depuis l'arrivée sur l'actif, B = boîte à dessin, c = couleur de l'actif ── */
  const Z = {
    /* Hexapeptide : six acides aminés arrivent un à un, s'accrochent, la chaîne se tend et la lumière la parcourt */
    chaine(u, B, c) {
      const n = 6, ro = -.44 + u * .035, ca = Math.cos(ro), sa = Math.sin(ro), tw = u * .5, te = el((u - 2.7) * 1.2), S = mix(.190, .164, te), am = mix(.115, .052, te), W = Math.min(1, B.w / 1.04), T = (x, y, z) => [x * ca - y * sa, x * sa + y * ca - .02, z];
      const pos = i => { const a = i * 1.18 + tw; return T((i - (n - 1) / 2) * S * W, am * Math.sin(a), .17 + am * 1.1 * Math.cos(a)); }, at = i => .2 + i * .27, pts = [];
      B.L.dim = .55 * ss(0, 1, u); B.L.dc = [.60, .44, .40]; B.L.up = .05 * Math.exp(-Math.pow((u - 3.4) / .7, 2));
      for (let i = 0; i < n; i++) { const e = eo((u - at(i)) / .95), f = [(h(i, 1) - .5) * 1.9, (h(i, 2) - .5) * 1.5 - .2, 1.25], q = pos(i).map((v, k) => mix(f[k], v, e)); q[1] -= Math.sin(e * PI) * .10; pts.push(q);
        const pu = Math.exp(-Math.pow((u - 2.9 - i * .13) / .16, 2)) + .8 * Math.exp(-Math.pow((u - 4.6 - (n - 1 - i) * .10) / .15, 2)), R = mix(.053, .058, pu) * (.4 + .6 * e);
        if (u > at(i) - .05) { B.bille(...q, R, AMB, .85, { g: .14 + pu * .75 }); if (pu > .02) B.eclat(q[0], q[1], q[2], .15, [1, .88, .66], pu * .42); }
        /* la chaîne latérale de chaque acide aminé */
        const o = el((u - at(i) - .85) * 1.1); if (o > 0) for (let k = 0; k < (i % 2 ? 1 : 2); k++) { const a = i * 1.18 + tw * 1.6 + (k ? 2.5 : 0) + (i & 1 ? PI : 0) + .6, d = (.092 + .012 * k) * o, v = T((i - (n - 1) / 2) * S * W + .025 * Math.sin(a * 1.3), am * Math.sin(i * 1.18 + tw) + Math.sin(a) * d, .17 + am * 1.1 * Math.cos(i * 1.18 + tw) + Math.cos(a) * d * .8); B.fil([q, v], .0042, { z: Math.min(q[2], v[2]) - .02 }); B.bille(...v, (.019 - .004 * k) * o, i % 3 ? [1, .93, .84] : [1, .80, .74], .6, { g: .08 + pu * .4 }); } }
      for (let i = 0; i < n - 1; i++) { const g = ss(at(i + 1) + .55, at(i + 1) + .95, u); if (g <= 0) continue; const p = pts[i], q = pts[i + 1]; for (const k of [-1, 1]) { const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, x = -(q[1] - p[1]) / l * .0075 * k, y = (q[0] - p[0]) / l * .0075 * k; B.fil([[p[0] + x, p[1] + y, p[2]], [q[0] + x, q[1] + y, q[2]]], .0040, { b: g, z: Math.min(p[2], q[2]) - .03, u: (u - 2.9 - i * .13) / .13 }); } }
      poussiere(u, B, 26, .6);
    },
    /* Kératine : trois mèches défaites se rapprochent et se tressent, brin par brin, comme dans le cheveu */
    fibre(u, B) {
      const te = ss(.5, 2.9, u), ro = -.62, ca = Math.cos(ro), sa = Math.sin(ro), L = Math.hypot(B.w, B.h) * .62; B.L.dim = .6 * ss(0, 1, u); B.L.dc = [.58, .43, .38]; const m = 7;
      for (let k = 0; k < 3; k++) for (let f = 0; f < m; f++) { const pu = (u - 3.0 - k * .14 - f * .02) / 1.2, ph = f / m * TAU, pts = arc(80, t => { const s = (t - .5) * 2, x = s * L, sr = cl(te * 1.7 - Math.abs(s) * .7), a = s * 8.5 - u * .7 + k * 2.0944, fr = 1 - sr, ec = .020 + .030 * fr * (1 + Math.sin(s * 9 + f * 2.7)), y0 = (k - 1) * .17 + .07 * Math.sin(s * 5 + k * 2.1 + u * .7) + .016 * Math.sin(s * 19 + f * 4.4 - u * .9) * fr, z0 = .2 + .10 * Math.sin(s * 4 + k * 3.3 + u * .5), tt = ph + s * 6; return [0, mix(y0, .060 * Math.sin(a), sr) + Math.cos(tt) * ec, mix(z0, .17 + .085 * Math.cos(a), sr) + Math.sin(tt) * ec, 1].map((v, i, q) => i === 0 ? x * ca - q[1] * sa : i === 1 ? x * sa + q[1] * ca : v); });
        /* découpé en tronçons pour que chaque mèche passe devant puis derrière */
        const g = eo((u + .25 - k * .10 - f * .03) / 1.3), al = f % 3 ? 1 : .9; for (let c = 0; c < 8; c++) { const q = pts.slice(c * 10, c * 10 + 11); if (q.length < 2) continue; const a0 = c / 8, b0 = (c + 1) / 8; if (g <= a0) break; B.fil(q, .0056, { c: f % 3 === 1 ? [1, .74, .52] : f % 3 === 2 ? [1, .88, .68] : OR, al, a: -1, b: g >= b0 ? 2 : (g - a0) * 8, z: q[q.length >> 1][2], u: pu < -.1 || pu > 1.1 ? -9 : (pu - a0) * 8, uw: 8, g: .3 }); } }
      for (let i = 0; i < 18; i++) { const t = (i + h(i, 1)) / 18, s = (t - .5) * 1.8, x = s * L, a = s * 8.5 - u * .7 + (i % 3) * 2.0944, o = el((u - 2.1 - h(i, 2) * .9) * 1.1), hl = Math.exp(-Math.pow((u - 3.05 - t * 1.2) / .2, 2)); if (o <= 0) continue; const y = .060 * Math.sin(a) * 1.55, z = .17 + .13 * Math.cos(a); B.bille(x * ca - y * sa, x * sa + y * ca, z, (.009 + .010 * h(i, 3)) * o, AMB, .75, { g: .1 + hl * .8 }); if (hl > .03) B.eclat(x * ca - y * sa, x * sa + y * ca, z, .09, [1, .9, .7], hl * .5); }
      poussiere(u, B, 22, .5);
    },
    /* Protéines : la fibre est rompue, les maillons viennent combler le manque, la lumière passe de nouveau */
    maillons(u, B) {
      const ro = -.34, ca = Math.cos(ro), sa = Math.sin(ro), L = Math.hypot(B.w, B.h) * .6, n = 11, gp = .36, m = 9; B.L.dim = .55 * ss(0, 1, u); B.L.dc = [.62, .47, .40];
      const F = s => { const x = s * L, y = .055 * Math.sin(s * 3.4 + u * .55) + .012 * Math.sin(s * 9 - u); return [x * ca - y * sa, x * sa + y * ca, .15]; }, ok = i => .7 + (i < n / 2 ? i : n - 1 - i) * .24, fin = ok(5) + 1.0, pu = (u - fin) / 1.2, lum = pu > -.1 && pu < 1.15 ? pu : -9, re = ss(fin - .7, fin + .1, u);
      for (const sg of [-1, 1]) for (let f = 0; f < m; f++) { const ph = f / m * TAU, rr = f ? 1 : 0; B.fil(arc(44, t => { const s = sg * mix(1.05, gp * mix(1, .97, re) - (1 - re) * .05 * h(f, 3 + sg), t), p = F(s), tt = ph + s * 16, ec = rr * (.013 + (1 - re) * Math.pow(t, 3) * .055 * (.4 + h(f, 1 + sg))) * (1 - re * ss(.86, 1, t) * .8), y = Math.cos(tt) * ec + (1 - re) * .02 * Math.pow(t, 4) * Math.sin(f * 7 + u * 1.3); return [p[0] - sa * y, p[1] + ca * y, p[2] + Math.sin(tt) * ec]; }), .0046, { b: eo((u + .3) / 1.1), a: -1, c: f % 3 === 1 ? [1, .74, .52] : f % 3 ? [1, .88, .68] : OR, z: .1 + .01 * Math.sin(ph), u: lum < -1 ? -9 : sg < 0 ? lum * 2.1 / (1.05 - gp) : 1 - (lum * 2.1 - 1.05 - gp) / (1.05 - gp), g: .3 }); }
      let pr = null; for (let i = 0; i < n; i++) { const s = mix(-gp, gp, i / (n - 1)), e = eo((u - ok(i)) / 1.05), t = F(s), f = [(h(i, 1) - .5) * 1.6, (h(i, 2) - .5) * 1.6, 1.1], q = t.map((v, k) => mix(f[k], v, e)); q[1] -= Math.sin(e * PI) * .12; const hl = lum < -1 ? 0 : Math.exp(-Math.pow((s * .5 / 1.05 + .5 - lum) / .06, 2));
        if (u > ok(i) - .05) { B.bille(...q, (i % 2 ? .021 : .030) * (1 + .15 * hl) * (.4 + .6 * e), i % 2 ? [1, .93, .84] : AMB, .8, { g: .12 + hl * .8 }); if (hl > .02) B.eclat(...q, .12, [1, .9, .7], hl * .5); } if (pr && e > .8) B.fil([pr, q], .0042, { al: ss(.8, 1, e), z: .09 }); pr = e > .8 ? q : null; }
      poussiere(u, B, 22, .5);
    },
    /* Acide hyaluronique : les grandes molécules boivent l'eau et gonflent en surface, les petites descendent dans la matière */
    eponge(u, B) {
      B.L.dim = .42 * ss(0, 1, u); B.L.dc = [.50, .58, .70]; B.L.caus = .10 * ss(.4, 2, u); const g = [[-.17, -.05, .15, 1], [.17, .13, .11, .74], [.10, -.23, .085, .55]], W = Math.min(1, B.w / 1.02);
      B.L.sw = [g[0][0] * W, g[0][1], .24 * ss(1.0, 3.4, u), .30];
      for (let i = 0; i < 3; i++) { const q = g[i], gr = ss(.5 + i * .25, 3.6 + i * .2, u), r = mix(.030, q[2] * 1.12, gr) * (1 + .018 * Math.sin(u * 5.1 + i * 2) * (1 - ss(3.6, 5.5, u))), x = (q[0] + .016 * Math.sin(u * .7 + i * 2.2)) * W, y = q[1] + .014 * Math.cos(u * .6 + i * 1.7), z = .16 + .05 * i;
        q.p = [x, y, z, r]; const w = .05 * Math.sin(u * 4.4 + i * 1.9) * (1 - ss(3.4, 5.4, u)); B.bille(x, y, z, r * ss(0, .5, u - i * .12), [.90, .965, 1], .55, { g: .06, sx: w, sy: -w }); }
      for (let i = 0; i < 54; i++) { const k = i % 3, q = g[k].p, t0 = .45 + h(i, 1) * 2.7, e = (u - t0) / 1.05; if (e < 0 || e > 1) continue; const a = h(i, 2) * 6.283, R0 = q[3] + .16 + .30 * h(i, 3), R = mix(R0, q[3] * .72, ei(e) * .55 + .45 * e * e), aa = a + (1 - e) * 1.1; B.bille(q[0] + Math.cos(aa) * R, q[1] + Math.sin(aa) * R, q[2] + .05, (.006 + .010 * h(i, 4)) * ss(0, .25, e) * (1 - ss(.86, 1, e)), [.88, .96, 1], .4); }
      for (let i = 0; i < 15; i++) { const t0 = 3.0 + h(i, 5) * 1.7, e = (u - t0) / .95, x = (h(i, 6) - .5) * .92 * W, y = (h(i, 7) - .5) * .80; if (e < -.6) continue; const z = mix(.95, 0, ei(cl(e + .6) / 1)); if (e < .4) B.bille(x, y, z, .015 + .009 * h(i, 8), [.9, .97, 1], .4); else { const f = (e - .4) / 1.1; if (f < 1) { anneau(B, x, y, .02 + .085 * eo(f), .0032 * (1 - f), [1, 1, 1], (1 - f) * .42, B.sf ? 2 : 1); } } }
    },
    /* Vitamines, antioxydants : deux soleils se cherchent, se rejoignent, et la lumière revient sur toute la matière */
    soleil(u, B, c) {
      const b = 2.75, j = ss(b - .5, b, u), fl = u < b ? 0 : Math.exp(-(u - b) * 1.5); B.L.dim = .92 * ss(0, .9, u) * (1 - .56 * ss(b - .1, b + 1.1, u)); B.L.dc = u < b ? [.40, .24, .22] : [mix(.40, .74, ss(b, b + 1.2, u)), mix(.24, .56, ss(b, b + 1.2, u)), mix(.22, .42, ss(b, b + 1.2, u))]; B.L.up = .08 * fl + .02 * ss(b, b + 1, u); B.L.ray = (.22 * ss(.4, 1.6, u) + .42 * fl) * (1 - ss(b + 1.4, b + 3, u) * .6);
      const R = .21 * (1 - Math.pow(ss(.6, b, u), 2.2)) * (1 - j * .2), a = u * 1.6 + Math.pow(cl(u / b), 3) * 5.5, col = [[1, .84, .52], [1, .74, .62]];
      if (u < b + .05) for (let k = 0; k < 2; k++) { const A = a + k * PI, x = Math.cos(A) * R, y = Math.sin(A) * R * .82, i = ss(.05 + k * .15, .7 + k * .15, u); B.fil(arc(34, t => { const q = A - t * mix(.6, 2.1, cl(u / b)), r = R * (1 + t * .16); return [Math.cos(q) * r, Math.sin(q) * r * .82, .2, 1 - t * .92]; }), .011, { ty: 2, c: col[k], al: i * .9, g: 1, z: .15 }); B.bille(x, y, .22, .047 * el(i), col[k], .85, { g: 1.0 }); B.eclat(x, y, .22, .26, col[k], .46 * i); B.eclat(x, y, .22, .13, [1, .97, .88], .75 * i, { ty: 1, rot: .3 * u }); }
      if (u > b - .05) { const s = u - b, k = Math.exp(-s * .55); B.eclat(0, 0, .2, .55 + s * .5, [1, .86, .62], .62 * Math.exp(-s * 1.7)); B.eclat(0, 0, .2, .34 + .1 * k, [1, .97, .88], (.22 + .75 * Math.exp(-s * 1.8)) * k, { ty: 1, rot: s * .12 }); B.bille(0, 0, .2, .062 + .012 * Math.exp(-s * 2) * Math.cos(s * 13), [1, .82, .52], .85, { g: .55 + fl * .6 });
        for (let i = 0; i < 2; i++) { const e = (s - i * .16) / 1.7; if (e > 0 && e < 1) anneau(B, 0, 0, .07 + .85 * eo(e), .0036 * (1 - e) + .0008, [1, .93, .78], (1 - e) * .75, 2); }
        for (let i = 0; i < 70; i++) { const an = h(i, 1) * 6.283, v = .12 + .52 * Math.pow(h(i, 2), .7), d = v * (1 - Math.exp(-s * 1.9)) + s * .012, x = Math.cos(an) * d * B.w, y = Math.sin(an) * d + s * s * .004, tw = .55 + .45 * Math.sin(u * (3 + 5 * h(i, 4)) + i); i % 5 ? B.eclat(x, y, .2 + h(i, 3) * .5, .006 + .010 * h(i, 5), i % 2 ? [.95, .74, .40] : [1, .86, .58], tw * (1 - ss(2.4, 3.6, s)), { ty: 2, rot: i + u }) : B.bille(x * .9, y * .9, .15 + h(i, 3) * .4, .008 + .015 * h(i, 5), AMB, .8, { g: .4 * tw, al: 1 - .7 * ss(3.2, 5, s) }); } }
      else poussiere(u, B, 18, .6);
    },
    /* Aloe vera : la goutte d'eau tombe, la matière ondule, une couronne de gouttelettes s'élève au ralenti */
    onde(u0, B) {
      const im = .82, u = u0 % 6.4; B.L.dim = .34 * ss(0, 1, u0); B.L.dc = [.50, .64, .55]; B.L.caus = (.05 + .22 * Math.exp(-Math.max(0, u - im) * .45) * ss(im, im + .35, u)); const T = [.90, .985, .93];
      if (u < im) { const z = 1.35 * (1 - Math.pow(u / im, 2)); B.bille(0, -.02, z, .062, T, .5, { sx: -.10, sy: .12 }); return; }
      const s = u - im; for (let i = 0; i < 4; i++) { const e = (s - i * .26) / 2.3; if (e > 0 && e < 1) anneau(B, 0, -.02, .03 + .80 * eo(e) * (1 - .12 * i), .010 * (1 - e) * (1 - .15 * i) + .001, [1, 1, 1], (1 - e) * .85, 1); }
      const n = 22; for (let i = 0; i < n; i++) { const a = i / n * 6.283 + h(i, 1) * .25, v = .22 + .12 * h(i, 2), vz = .92 + .55 * h(i, 3), tt = s * .44, z = vz * tt - .62 * tt * tt * 1.15, d = .05 + v * tt * 1.15; if (z < 0) { const tl = vz / (.62 * 1.15), e = (tt - tl) / .62, dl = .05 + v * tl * 1.15; if (e < 1) anneau(B, Math.cos(a) * dl * B.w, -.02 + Math.sin(a) * dl * .92, .012 + .10 * eo(e), .0032 * (1 - e), [1, 1, 1], (1 - e) * .8, 1); continue; } B.bille(Math.cos(a) * d * B.w, -.02 + Math.sin(a) * d * .92, z, .015 + .017 * h(i, 4), T, .5); if (i % 2 === 0) B.bille(Math.cos(a + .1) * d * .8 * B.w, -.02 + Math.sin(a + .1) * d * .74, z * .8, .007 + .006 * h(i, 5), T, .5); }
      { const tt = s * .44, z = 1.12 * tt - .62 * tt * tt * 1.0; if (z > 0) { B.bille(.004 * Math.sin(u * 3), -.02, z * 1.05, .046, T, .5, { sx: .06 * Math.sin(s * 8) * Math.exp(-s), sy: -.06 * Math.sin(s * 8) * Math.exp(-s) }); } else { const e = (tt - 1.12 / .62) / .8; if (e < 1 && e > 0) anneau(B, 0, -.02, .02 + .30 * eo(e), .007 * (1 - e), [1, 1, 1], (1 - e) * .8, 1); } }
    },
    /* Glycérine : la rosée se dépose, grossit, se rejoint ; un rayon passe et chaque perle s'allume */
    rosee(u, B) {
      B.L.dim = .40 * ss(0, 1, u); B.L.dc = [.60, .52, .62]; const n = 62, T = [.97, .97, 1], sw = (u - 3.1) / 1.5; B.L.caus = .04;
      for (let i = 0; i < n; i++) { const g = i * 2.39996, R = Math.sqrt((i + .6) / n) * .66, x = (Math.cos(g) * R + (h(i, 1) - .5) * .07) * B.w * 1.02, y = (Math.sin(g) * R + (h(i, 2) - .5) * .07) * B.h * 1.02, big = i % 7 === 3 ? 2.1 : i % 3 === 0 ? 1.35 : .8, e = el((u - .25 - h(i, 3) * 1.5) * .9), r = (.012 + .015 * h(i, 4)) * big * e * (1 + .32 * ss(1.4, 5, u)); if (r <= 0) continue;
        const q = (x + y * .5) / (B.w * .9) * .5 + .5, hl = Math.exp(-Math.pow((q - sw) / .10, 2)); B.bille(x, y, .02, r, T, .35, { ty: 3, bl: 0, g: hl * .55 }); if (hl > .04 && big > 1) B.eclat(x - r * .3, y - r * .35, .03, r * 3.4, [1, .95, .86], hl * .8, { ty: 1, rot: h(i, 6) }); }
      for (let i = 0; i < 5; i++) { const t0 = .9 + i * .55, e = (u - t0) / 1.1; if (e < 0 || e > 1.4) continue; const x = (h(i, 11) - .5) * .7 * B.w, y = (h(i, 12) - .5) * .7, z = 1.1 * (1 - ei(e)); if (e < 1) B.bille(x, y, z, .022, T, .4); else anneau(B, x, y, .02 + .14 * eo((e - 1) / .4), .004 * (1 - (e - 1) / .4), [1, 1, 1], 1 - (e - 1) / .4, 1); }
    },
    /* Lactobacillus : la vie se divise en deux, puis trouve son équilibre et tourne d'un seul mouvement */
    vivant(u, B) {
      B.L.dim = .48 * ss(0, 1, u); B.L.dc = [.50, .44, .64]; const T = [.90, .83, 1], n = 8, W = Math.min(1, B.w), g1 = ss(1.1, 2.1, u), g2 = ss(2.5, 3.5, u), eq = ss(3.3, 4.7, u);
      for (let i = 0; i < n; i++) for (let j = 0; j < 2; j++) for (let k = 0; k < 2; k++) { if (g1 <= 0 && j || g2 <= 0 && k) continue; const e = el((u - .1 - i * .06) * .9), a0 = i / n * 6.283 + u * .22, R = (i % 2 ? .27 : .13) + .02 * Math.sin(u + i), a1 = h(i, 1) * 6.283 + u * .4, a2 = h(i * 2 + j, 2) * 6.283 - u * .3, r = mix(mix(.058, .046, g1), .035, g2) * (1 + .07 * Math.sin(u * 2.3 + i * 1.7 + j + k * 2)), d1 = g1 * .048 * (j ? 1 : -1), d2 = g2 * .034 * (k ? 1 : -1);
        let x = Math.cos(a0) * R + Math.cos(a1) * d1 + Math.cos(a2) * d2, y = Math.sin(a0) * R + Math.sin(a1) * d1 + Math.sin(a2) * d2, m = i * 4 + j * 2 + k, ga = m * 2.39996 + u * .16, gR = .068 * Math.sqrt(m + .5); x = mix(x, Math.cos(ga) * gR, eq); y = mix(y, Math.sin(ga) * gR, eq); const s1 = .16 * Math.sin(g1 * PI) + .14 * Math.sin(g2 * PI); B.bille(x * W, y, .16 + .05 * Math.sin(u * .9 + m) * (1 - eq), r * e, T, .60, { g: .06 + .40 * Math.exp(-Math.pow((u - 4.75 - gR * 1.4) / .22, 2)), sx: s1 * Math.cos(a1 * 2) * .6, sy: -s1 * Math.cos(a1 * 2) * .6 }); }
      poussiere(u, B, 14, .3);
    },
    /* Niacinamide, arbutine : des perles inégales et dispersées prennent la même taille, la même lumière, et dessinent une rosace parfaite */
    unifie(u, B) {
      B.L.dim = .5 * ss(0, 1, u) * (1 - .4 * ss(3.2, 4.4, u)); B.L.dc = [.58, .44, .48]; B.L.up = .03 * ss(3.2, 4.4, u); let m = 0; const W = Math.min(1, B.w);
      for (let j = 0; j < 6; j++) { const nb = j ? j * 6 : 1, R = j * .080; for (let i = 0; i < nb; i++) { m++; const e = ss(.8 + j * .22 + h(m, 7) * .3, 2.3 + j * .22 + h(m, 7) * .3, u), a = i / nb * TAU + (j & 1 ? 1 : -1) * u * .085 + j * .26, x0 = (h(m, 1) - .5) * B.w * 1.05, y0 = (h(m, 2) - .5) * B.h * 1.0, r0 = .007 + .030 * Math.pow(h(m, 3), 1.8), rf = [.036, .025, .021, .018, .015, .0125][j], wv = Math.exp(-Math.pow((u - 4.05 - j * .13) / .19, 2)), sh = h(m, 4), d0 = [mix(.72, 1, sh), mix(.42, .80, sh), mix(.34, .66, sh)], fi = j & 1 ? [1, .95, .92] : [1, .84, .80];
        B.bille(mix(x0 + .02 * Math.sin(u + m), Math.cos(a) * R * W, e), mix(y0 + .02 * Math.cos(u * .9 + m), Math.sin(a) * R, e), mix(.1 + .6 * h(m, 5), .10, e), mix(r0, rf, e) * el((u + .1 - h(m, 6) * .5) * 1.1) * (1 + .22 * wv), d0.map((v, k) => mix(v, fi[k], e)), mix(.85, .75, e), { g: .06 * e + wv * .6 }); } }
      for (let j = 1; j < 6; j++) { const o = ss(2.7 + j * .16, 3.6 + j * .16, u); if (o > 0) B.fil(arc(97, t => { const a = t * TAU + (j & 1 ? 1 : -1) * u * .085; return [Math.cos(a) * j * .080 * W, Math.sin(a) * j * .080, .085]; }), .0014, { a: -1, b: o >= 1 ? 2 : o, z: .06, al: .9 }); }
      const f = (u - 4.05) / 1.2; if (f > 0 && f < 1) anneau(B, 0, 0, .03 + .75 * eo(f), .0030 * (1 - f), [1, .95, .88], (1 - f) * .8, 2); poussiere(u, B, 18, .4);
    },
    /* Caféine : trois battements ; à chacun, les gouttes jaillissent et reviennent, la surface vibre */
    pulse(u, B) {
      const T = [.86, .94, 1], c0 = 4.7 * Math.floor(Math.max(0, u - .3) / 4.7), bt = [.75, 1.55, 2.35, 3.9].map(t => t + c0); let k = 0, li = 0; for (const t of bt) if (u > t) { k += Math.exp(-(u - t) * 3.2) * Math.sin((u - t) * 7.5) * 1.25; li += Math.exp(-(u - t) * 3.4); } B.L.dim = .52 * ss(0, .8, u); B.L.dc = [.44, .51, .68]; B.L.up = .05 * li; B.L.caus = .12 * li;
      for (const t of bt) for (let i = 0; i < 3; i++) { const e = (u - t - i * .09) / 1.15; if (e > 0 && e < 1) { const am = .012 * (1 - e) * (1 - i * .25), f = 14 + i * 5; B.fil(arc(241, q => { const a = q * 6.2832, r = .09 + .74 * eo(e) * (1 - i * .10) + am * Math.sin(a * f + u * 34) * Math.sin(a * 3 + i); return [Math.cos(a) * r, Math.sin(a) * r, .08]; }), .0036 * (1 - e) + .0009, { ty: 2, c: [.86, .94, 1], al: (1 - e) * .8, g: .5, z: .05 }); } }
      for (let i = 0; i < 44; i++) { const a = i * 2.39996, R = .085 + .36 * Math.sqrt(i / 44), kk = 1 + k * (.35 + .35 * h(i, 1)), j = li * .006; B.bille(Math.cos(a + u * .12) * R * kk * B.w + j * Math.sin(u * 60 + i), Math.sin(a + u * .12) * R * kk + j * Math.cos(u * 55 + i), .10 + .30 * h(i, 2) + .3 * Math.max(0, k) * h(i, 3), (.011 + .020 * h(i, 4)) * el((u - h(i, 5) * .5) * 1.2), T, .6, { g: .10 + li * .4 }); }
      B.bille(0, 0, .16, .075 * el(u * .9) * (1 + .22 * li - .10 * Math.max(0, k)), [.74, .87, 1], .75, { g: .16 + li * .5 }); B.eclat(0, 0, .10, .34 + .2 * li, [.78, .90, 1], .14 + li * .28);
    },
    /* Acide lactique : un voile terne se soulève d'un bord à l'autre et laisse la matière nette et lumineuse */
    voile(u, B) {
      const p = mix(-.95, 1.05, ss(.35, 3.3, u) * .55 + .45 * cl((u - .35) / 2.95)); B.L.rv = [p, ss(0, .7, u)]; B.L.dim = .16 * ss(0, 1, u); B.L.dc = [.72, .56, .58]; B.L.up = .02 * ss(3, 4, u);
      for (let i = 0; i < 120; i++) { const s = (h(i, 1) - .5) * 1.7, t0 = mix(.4, 3.3, h(i, 2)), pp = mix(-.95, 1.05, ss(.35, 3.3, t0) * .55 + .45 * cl((t0 - .35) / 2.95)), e = (u - t0) / 1.7; if (e < 0 || e > 1) continue; const nx = .84, ny = .54, x = nx * pp - ny * s + e * (.10 + .20 * h(i, 3)) + .03 * Math.sin(e * 7 + i), y = ny * pp + nx * s - e * (.12 + .22 * h(i, 4)) + .02 * Math.cos(e * 6 + i); B.eclat(x, y, .1 + e * .7, .006 + .015 * Math.pow(h(i, 5), 2), i % 3 ? [1, .93, .90] : [.96, .72, .42], Math.sin(e * PI) * .95, { ty: 2, rot: i + e * 9 }); }
      for (let i = 0; i < 34; i++) { const t0 = .7 + h(i, 7) * 2.7, e = (u - t0) / 2.2; if (e < 0) continue; const pp = mix(-.95, 1.05, ss(.35, 3.3, t0) * .55 + .45 * cl((t0 - .35) / 2.95)) - .10, s = (h(i, 8) - .5) * 1.2; B.bille(.84 * pp - .54 * s, .54 * pp + .84 * s, .04, (.010 + .020 * h(i, 9)) * el(e * 1.6), [1, .95, .96], .3, { ty: 3, bl: 0, g: .25 * Math.exp(-e * 2) }); const hl = Math.exp(-Math.pow((u - 3.7 - (pp + 1) * .5) / .22, 2)); if (hl > .04 && i % 2) B.eclat(.84 * pp - .54 * s, .54 * pp + .84 * s, .04, .07, [1, .97, .92], hl * .85, { ty: 1, rot: h(i, 3) }); }
    },
    /* Menthe, thé blanc, algue : un souffle frais traverse le cadre ; tout suit le même courant */
    souffle(u, B) {
      B.L.dim = .42 * ss(0, 1, u); B.L.dc = [.44, .62, .60]; B.L.caus = .10 * (.55 + .45 * Math.sin(u * 1.4 - .6)) * ss(0, 1.2, u); const T = [.84, 1, .96], F = (l, x) => l * .13 + .10 * Math.sin(x * 3.1 + l * .8 - u * .75) + .035 * Math.sin(x * 7.3 - l + u * 1.1);
      for (let j = 0; j < 2; j++) for (let l = -4 + j * .5; l <= 4; l++) { const t0 = .15 + Math.abs(l) * .10 + h(l + 9, 1) * .9 + j * 2.1, e = ((u - t0) % 4.3) / 3.5; if (u < t0 || e > 1.2) continue; const hd = mix(-.75, 1.75, e); B.fil(arc(80, t => { const x = (hd - t * 1.05) * B.w * .95, k = Math.sin(PI * cl(t * .96 + .02)); return [x, F(l, x), .12 + .16 * h(l + 9, 2) + .05 * Math.sin(x * 4), k]; }), .0052 + .004 * h(l + 9, 3), { ty: l % 2 ? 2 : 1, c: [.93, 1, .98], al: .9 * (1 - ss(.9, 1.15, e)), g: .5, z: .1 }); }
      for (let i = 0; i < 74; i++) { const l = (h(i, 1) - .5) * 8.6, v = .30 + .26 * h(i, 2), x = ((h(i, 3) * 1.7 + u * v) % 1.7 - .85) * B.w, z = .08 + .75 * Math.pow(h(i, 4), 2), y = F(l, x) + .02 * Math.sin(u * 2 + i); i % 4 === 0 ? B.eclat(x, y, z, .006 + .008 * h(i, 5), [.97, 1, .98], .9 * ss(0, .8, u), { ty: 2, rot: i + u * 2 }) : B.bille(x, y, z, (.006 + .017 * Math.pow(h(i, 5), 2)) * ss(0, .8, u - h(i, 6)), T, .5); }
    },
    /* Panthénol, karité, bisabolol, coco : des anneaux d'or se referment en cocon autour d'une perle au repos */
    cocon(u, B, c) { nid(u, B, [1, .93, .87], .5, c); },
    /* Acide férulique : le même bouclier, serré autour de la vitamine C qu'il protège */
    bouclier(u, B, c) { nid(u, B, [1, .78, .44], .85, c, 1); },
    /* Huiles : les perles d'or montent, se fondent en une seule, qui s'étale en film transparent et lumineux */
    or(u, B) {
      const b = 3.0, s = u - b, W = Math.min(1, B.w); B.L.dim = .58 * ss(0, 1, u) * (1 - .45 * ss(b, b + 1.4, u)); B.L.dc = [.60, .46, .34]; B.L.up = .04 * ss(b, b + .6, u); const T = [1, .80, .42], n = 26, rg = i => (.014 + .038 * Math.pow(h(i, 4), 1.9)); let got = 0;
      for (let i = 0; i < n; i++) { const a = i * 2.39996 + .3, R = .14 + .36 * Math.sqrt(i / n), t1 = 1.25 + i / n * 1.55, e = cl((u - t1) / .8), on = el((u - i * .035) * .9), q = 1 - ei(e) * .55 - e * e * .45, x = (Math.cos(a - (1 - q) * 1.6 + u * .1) * R * q) * W, y = Math.sin(a - (1 - q) * 1.6 + u * .1) * R * q + (1 - ss(0, 1.4, u - i * .03)) * .16; if (e < 1) B.bille(x, y, .16 + .28 * h(i, 5) * q, rg(i) * on, T, .85, { g: .12 }); else got += Math.pow(rg(i), 2); }
      if (u > 1.2) { const rr = Math.sqrt(.0012 + got * .42), st = s > 0 ? eo(s / 2.4) : 0, wob = s > 0 ? .10 * Math.sin(s * 7) * Math.exp(-s * 1.7) : .05 * Math.sin(u * 9) * ss(1.3, 2, u);
        B.bille(0, 0, .12 * (1 - st), mix(rr, .40, st) * ss(1.2, 1.7, u), T, mix(.85, .15, Math.pow(st, .6)), { g: .12 * (1 - st), ty: st > .25 ? 4 : 0, bl: 0, sx: wob, sy: -wob });
        if (s > 0) for (let i = 0; i < 22; i++) { const a = i * 2.39996 + 1, o = el((s - .5 - h(i, 14) * .9) * 1.1), R = .30 * Math.sqrt(h(i, 15)) + .03; if (o > 0) B.bille(Math.cos(a + u * .06) * R, Math.sin(a + u * .06) * R, .03, (.005 + .011 * h(i, 16)) * o, T, .75, { ty: 3, bl: 0, g: .15 }); }
        if (s > 0) for (let i = 0; i < 2; i++) { const e = (s - i * .35) / 2; if (e > 0 && e < 1) anneau(B, 0, 0, .14 + .62 * eo(e), .0026 * (1 - e) + .0008, OR, (1 - e) * .9, 0); } }
      for (let i = 0; i < 40; i++) { const x = (h(i, 21) - .5) * B.w * 1.1, y = .55 - ((h(i, 22) + u * (.05 + .05 * h(i, 23))) % 1.1); B.eclat(x + .02 * Math.sin(u + i), y, .2 + .5 * h(i, 24), .003 + .006 * h(i, 25), [.96, .76, .42], (.45 + .55 * Math.sin(u * 2.4 + i * 3)) * ss(.2, 1.2, u), { ty: 2, rot: i + u }); }
    },
    /* Lin & raisin : une mèche indisciplinée se détend, puis se referme en boucle parfaite */
    boucle(u, B) {
      B.L.dim = .58 * ss(0, 1, u); B.L.dc = [.56, .42, .46]; const te = cl(el((u - 1.2) * .60)), T2 = el((u - 1.2) * .60), L = Math.hypot(B.w, B.h) * .60, ro = -.70, ca = Math.cos(ro), sa = Math.sin(ro), m = 13, A = .128;
      for (let k = 0; k < m; k++) { const kk = k / (m - 1) - .5, pts = arc(200, t => { const s = (t - .5) * 2, a = s * 11.5 + kk * .50 - u * .35, fr = .016 * Math.sin(s * 27 + k * 5 + u) + .010 * Math.sin(s * 45 + k * 2.3), y0 = kk * .34 + .06 * Math.sin(s * 7 + k * .7) + fr, y = mix(y0, A * Math.sin(a) + kk * .042, T2), x = s * L + T2 * .135 * Math.cos(a), z = mix(.2 + .05 * Math.sin(k), .20 + .14 * Math.cos(a), T2); return [x * ca - y * sa, x * sa + y * ca, z]; }), pu = (u - 3.0 - k * .02) / 1.6, g = eo((u + .25 - k * .02) / 1.2);
        for (let c = 0; c < 25; c++) { const q = pts.slice(c * 8, c * 8 + 9); if (q.length < 2) continue; const a0 = c / 25; if (g <= a0) break; B.fil(q, .0052, { c: k % 3 === 1 ? [1, .74, .52] : k % 3 ? [1, .88, .68] : OR, a: -1, b: g >= a0 + .04 ? 2 : (g - a0) * 25, z: .20 + .14 * T2 * Math.cos(((c * 8 + 4) / 199 - .5) * 23 - u * .35) + k * 1e-4, u: pu > -.1 && pu < 1.1 ? (pu - a0) * 25 : -9, uw: 17, g: .3 }); } }
      for (let i = 0; i < 12; i++) { const s = (i / 11 - .5) * 1.5, a = s * 11.5 - u * .35, o = el((u - 2.5 - i * .10) * 1.1); if (o <= 0) continue; const y = (A + .012) * Math.sin(a), x = s * L + .145 * Math.cos(a), z = .23 + .15 * Math.cos(a); B.bille(x * ca - y * sa, x * sa + y * ca, z, .019 * o, [.95, .86, 1], .6, { g: .1 }); }
      poussiere(u, B, 20, .5);
    },
    /* Amidon : un nuage de poudre fine se pose et absorbe les perles de sébum une à une */
    poudre(v, B) { const u = v % 8.2;
      B.L.dim = .52 * ss(0, 1, u) * (1 - .6 * ss(4.2, 5.4, u)); B.L.dc = [.52, .44, .48]; const n = 11, pos = i => { const a = i * 2.39996, R = .10 + .31 * Math.sqrt(i / n); return [Math.cos(a) * R * B.w, Math.sin(a) * R]; };
      for (let i = 0; i < n; i++) { const p = pos(i), t1 = 2.0 + i * .19, r = (.034 + .026 * h(i, 1)) * el((u - i * .05) * .9) * (1 - ss(t1, t1 + 1.0, u)); B.bille(p[0], p[1], .06, r, AMB, .8, { g: .08, bl: 0 }); const e = (u - t1 - .75) / .8; if (e > 0 && e < 1) anneau(B, p[0], p[1], .02 + .09 * eo(e), .0018 * (1 - e), [1, 1, 1], (1 - e) * .6, 2); }
      for (let i = 0; i < 760; i++) { const k = i % n, p = pos(k), t0 = .35 + h(i, 1) * 1.5, t1 = 2.0 + k * .19 + h(i, 2) * .5, sx = (h(i, 3) - .5) * 1.25 * B.w, sy = (h(i, 4) - .5) * 1.2, e = eo((u - t0) / 1.9), f = ss(t1 - .75, t1 + .45, u), a = h(i, 5) * 6.283, x = mix(sx, p[0] + Math.cos(a) * .05 * (1 - f), f) + .018 * Math.sin(u * 1.3 + i) * (1 - f), y = mix(sy - .35 * (1 - e), p[1] + Math.sin(a) * .05 * (1 - f), f); if (u < t0) continue; B.eclat(x, y, mix(.9, .12, e), .0022 + .0042 * h(i, 6), [1, .985, .95], ss(0, .4, u - t0) * (i % 4 ? 1 - ss(t1 + .2, t1 + .9, u) : 1) * .95, { ty: 3 }); }
    },
    /* Noyau de cerise : les grains roulent en massage circulaire et polissent la matière sur leur passage */
    grain(u, B) {
      B.L.dim = .52 * ss(0, 1, u) * (1 - .5 * ss(3.4, 4.8, u)); B.L.dc = [.56, .40, .38]; B.L.up = .08 * ss(3.4, 4.8, u);
      for (let i = 0; i < 96; i++) { const R = .06 + .40 * Math.sqrt(h(i, 1)), v = 1.25 / (.35 + R * 2), a = h(i, 2) * 6.283 + v * (u + .35 * Math.sin(u * 1.6)), e = ss(.1 + h(i, 3) * 1.1, 1 + h(i, 3) * 1.1, u), out = ss(4.2 + h(i, 4), 6.4, u), k = R * (1 + out * .5), bz = Math.abs(Math.sin(u * 3 + i)) * .03; B.bille(Math.cos(a) * k * B.w * 1.05, Math.sin(a) * k, .03 + bz + (1 - e) * .9, (.009 + .013 * h(i, 5)) * mix(.4, 1, e), [[.74, .47, .34], [.86, .64, .46], [.62, .36, .28], [.95, .80, .62]][i % 4], .95, { ty: 1, rot: a * 6, bl: e > .98 ? 0 : undefined, al: 1 - out * .6 }); }
      for (let l = 0; l < 3; l++) { const a0 = u * 1.5 + l * 2.09; B.fil(arc(60, t => { const a = a0 - t * 1.9, r = .17 + l * .10; return [Math.cos(a) * r * B.w * 1.05, Math.sin(a) * r, .04, Math.pow(Math.sin(PI * Math.pow(cl(t), .45)), .9)]; }), .0042, { ty: 2, c: [1, .92, .82], al: .6 * ss(.6, 1.6, u) * (1 - ss(4.6, 6, u)), g: .7, z: .02 }); }
    },
    /* Plantes : un rameau d'or pousse, ses feuilles translucides se déplient, une perle de rosée se pose sur chacune ; la forme change selon la plante */
    seve(u, B, c, v) {
      /* [paires de feuilles, longueur, largeur, angle, dents, éventail, folioles] */
      const V = [[13, .150, .013, .72, 0, 0, 0], [3, .235, .046, .95, 0, 0, 5], [5, .170, .034, .95, 0, 1, 6], [6, .205, .062, .85, 1, 0, 0], [4, .215, .044, .85, 1, 0, 3], [7, .165, .058, .92, 0, 0, 0], [6, .215, .070, .82, 0, 0, 0]][+v || 0], [n, ll, lw, an, , , fo] = V, T = c ? c.map(x => mix(x, 1, .34)) : [.8, 1, .75];
      B.L.dim = .54 * ss(0, 1, u); B.L.dc = [.48, .48, .42]; const W = Math.min(1.05, B.w), D = (t) => { const x = mix(-.50, .47, t) * W, y = .50 - .98 * t + .13 * Math.sin(t * 3.1); return [x + .010 * Math.sin(u * .9 + t * 2) * t, y + .008 * Math.cos(u * .8) * t, .12 + .10 * t]; }, g = ss(-.25, 2.7, u) * 1.02;
      B.fil(arc(60, t => [...D(t), 1.15 - .8 * t]), .0062, { a: -1, b: g, z: .11, u: (u - 3.5) / 1.1 });
      for (let i = 0; i < n * 2 + 1; i++) { const bout = i === n * 2, t = bout ? .985 : .10 + .86 * (i + .5) / (n * 2), o = el((g - t) * 3.4 + (bout ? .08 : 0)) * (g > t - .01 ? 1 : 0); if (o <= 0) continue; const p = D(t), q = D(t + .01), dir = Math.atan2(q[1] - p[1], q[0] - p[0]), cote = bout ? 0 : i & 1 ? 1 : -1, sw = .05 * Math.sin(u * 1.2 + i * 1.3), ech = (bout ? 1 : mix(1.08, .62, t)) * (.88 + .24 * h(i, 1));
        const nf = fo || 1, hl = Math.exp(-Math.pow((u - 3.5 - t * 1.1) / .28, 2)); let tip = null; for (let k = 0; k < nf; k++) { const kk = nf > 1 ? k - (nf - 1) / 2 : 0, A = dir + cote * an * mix(1.5, 1, cl(o)) + sw + kk * (V[5] ? .25 : fo > 3 ? .52 : .62), len = ll * ech * o * (1 - Math.abs(kk) * (V[5] ? .05 : .16)), pt = nf > 1 ? .035 * o : .012; const b0 = [p[0] + Math.cos(dir + cote * an) * pt, p[1] + Math.sin(dir + cote * an) * pt]; if (!k) B.fil([p, [b0[0], b0[1], p[2]]], .0032, { a: -1, b: 2, z: p[2] - .005 });
          const pts = arc(26, x => { const cu = A + (cote || .4) * .30 * x * (1 - .3 * k), X = b0[0] + Math.cos(cu) * len * x, Y = b0[1] + Math.sin(cu) * len * x, w = V[5] ? Math.pow(Math.sin(PI * Math.pow(x, 2.1)), .6) * .97 + .03 : Math.pow(Math.sin(PI * Math.pow(x, .78)), .85) * (1 + (V[4] ? .10 * Math.abs(Math.sin(x * 26)) : 0)); return [X, Y, p[2] + .02 + .05 * x, Math.max(w, .02)]; });
          B.fil(pts, lw * ech * o, { ty: 4, c: T, a: -1, b: 2, al: .94, z: p[2] + .01 + .002 * k, g: hl, u: -9 }); if (kk === 0 || nf === 1) tip = pts[17]; }
        const d = el((u - 2.4 - t * 1.5 - h(i, 3) * .3) * 1.1); if (d > 0 && tip && (n < 9 || i % 3 === 0)) { B.bille(tip[0], tip[1], tip[2] + .01, (.010 + .009 * h(i, 9)) * d, [.94, 1, .95], .45, { ty: 3, bl: 0, g: hl * .5 }); if (hl > .05) B.eclat(tip[0], tip[1], tip[2], .09, [1, .96, .84], hl * .7, { ty: 1, rot: h(i, 2) }); } }
      poussiere(u, B, 26, .5);
    }
  };
  function anneau(B, x, y, r, w, c, al, ty) { if (ty === 1 && !B.sf) al *= r > .3 ? .5 : 0; if (r <= 0 || w <= 0 || al <= 0) return; B.fil(arc(73, t => { const a = t * 6.28319; return [x + Math.cos(a) * r, y + Math.sin(a) * r, .02]; }), w, { ty, c, al, g: .5, z: .02, clos: 1 }); }
  function poussiere(u, B, n, al) { for (let i = 0; i < n; i++) { const x = (h(i, 31) - .5) * 1.1 * B.w, y = ((h(i, 32) - u * (.02 + .03 * h(i, 33)) + 9) % 1 - .5) * 1.1 * B.h; B.eclat(x + .02 * Math.sin(u * .8 + i), y, .15 + .8 * h(i, 34), .0035 + .006 * h(i, 35), [.96, .76, .42], al * (.5 + .5 * Math.sin(u * 2.1 + i * 2.7)) * ss(0, 1, u), { ty: 2, rot: i + u * .8 }); } }
  function nid(u, B, T, dens, c, fort) {
    B.L.dim = .55 * ss(0, 1, u); B.L.dc = fort ? [.54, .40, .33] : [.60, .47, .46]; const f = ss(.5, 3.2, u), r = .092 * el((u + .1) * .8) * (1 + .03 * Math.sin(u * 1.9)), hl = Math.exp(-Math.pow((u - 3.45) / .38, 2)); B.L.up = .05 * hl;
    B.eclat(0, 0, .10, .40, [1, .90, .74], .16 * f + .30 * hl); B.bille(0, 0, .16, r, T, dens, { g: (fort ? .30 : .12) + hl * .6 });
    const n = fort ? 9 : 8, V = [], ry = u * .32, rx = .42 + .10 * Math.sin(u * .5), cy = Math.cos(ry), sy = Math.sin(ry), cx = Math.cos(rx), sx = Math.sin(rx);
    for (let k = 0; k < n; k++) { const z = 1 - (k + .5) / n * 1.0, ph = k * 2.39996, q = Math.sqrt(1 - z * z), N = [q * Math.cos(ph), q * Math.sin(ph), z], A0 = Math.abs(N[0]) < .8 ? [1, 0, 0] : [0, 1, 0]; let a1 = [N[1] * A0[2] - N[2] * A0[1], N[2] * A0[0] - N[0] * A0[2], N[0] * A0[1] - N[1] * A0[0]]; const l = Math.hypot(...a1); a1 = a1.map(v => v / l); const b1 = [N[1] * a1[2] - N[2] * a1[1], N[2] * a1[0] - N[0] * a1[2], N[0] * a1[1] - N[1] * a1[0]];
      const R = mix(.60, .175 + .0075 * k, el((u - .15 - k * .13) * .6)), al = ss(k * .11, .7 + k * .11, u), g = ss(.05 + k * .11, 1.8 + k * .13, u), at = a => { const p = a1.map((v, i) => (v * Math.cos(a) + b1[i] * Math.sin(a)) * R), x = p[0] * cy + p[2] * sy, zz = -p[0] * sy + p[2] * cy, y = p[1] * cx - zz * sx, zf = p[1] * sx + zz * cx; return [x, y, .16 + zf * .85, 1 + zf * 1.3]; };
      let run = [], sg = 0; const fin = () => { if (run.length > 1) V.push([sg > 0, run, al]); }; for (let i = 0; i <= 96; i++) { const t = i / 96; if (t > g) break; const p = at(t * TAU + k), s2 = p[2] >= .16 ? 1 : -1; if (s2 !== sg && run.length) { run.push(p); fin(); run = []; } sg = s2; run.push(p); } fin();
      const o = el((u - 1.9 - k * .13) * 1.2); if (o > 0) for (const d of [0, PI]) { const p = at((k & 1 ? 1 : -1) * u * .8 + k * 1.3 + d); B.bille(p[0], p[1], p[2], (d ? .008 : .0135) * o, d ? [1, .94, .86] : AMB, .75, { g: .15 + hl * .5 }); } }
    V.forEach(([dv, p, al]) => B.fil(p, .0034, { al: al * (dv ? 1 : .55), a: -1, b: 2, z: dv ? .17 : .12, g: .35 + hl }));
    const e = (u - 3.4) / 1.5; if (e > 0 && e < 1) anneau(B, 0, 0, .18 + .60 * eo(e), .0028 * (1 - e) + .0006, [1, .94, .82], (1 - e) * .8, 2); poussiere(u, B, 26, .5);
  }
  /* gouttes qui touchent la surface : [instant, x, y, force] dans le cadre */
  const ON = { chaine: [[2.6, 0, 0, .7]], eponge: [[1.6, -.17, -.05, .5], [3.6, .2, .1, .35], [4.4, -.1, .22, .35]], onde: [[.80, 0, -.02, 1.9], [1.15, 0, -.02, 1.2], [4.92, 0, -.02, 1.1], [7.2, 0, -.02, 1.9]], rosee: [[2.0, .1, -.1, .5], [3.1, -.2, .1, .5]], pulse: [[.75, 0, 0, 1.3], [1.55, 0, 0, 1.3], [2.35, 0, 0, 1.3], [3.9, 0, 0, 1.5], [5.45, 0, 0, 1.3]], soleil: [[2.75, 0, 0, 1.0]], or: [[3.0, 0, 0, 1.0]], cocon: [[3.4, 0, 0, .6]], bouclier: [[3.4, 0, 0, .7]], unifie: [[4.1, 0, 0, .6]], vivant: [[4.7, 0, 0, .5]], grain: [[1.5, .1, 0, .4]] };

  /* ── dessin ── */
  const QV = `#version 300 es
precision highp float;uniform vec2 rs;vec4 pl(vec2 s){return vec4(s*vec2(2.,-2.)*min(rs.x,rs.y)/rs,0.,1.);}vec2 tv(vec2 s){return s*vec2(1.,-1.)*min(rs.x,rs.y)/rs+.5;}
`, OV = QV + `layout(location=0)in vec2 p;layout(location=1)in vec4 A;layout(location=2)in vec4 B;layout(location=3)in vec4 C;layout(location=4)in vec2 D;out vec2 q;flat out vec4 a,b,c;flat out vec2 e;uniform float om;
void main(){float k=1.06+C.y*1.1;if(om>.5)k=2.6+A.w*3.;q=p*k;a=A;b=B;c=C;e=D;vec2 s=A.xy+q*A.z*(1.+D);if(om>.5)s=A.xy+vec2(.62,.80)*(A.w*.36+A.z*.42)+q*A.z*(1.+D);gl_Position=pl(s);}`;
  const OF = `#version 300 es
precision highp float;in vec2 q;flat in vec4 a,b,c;flat in vec2 e;out vec4 o;uniform vec2 rs;uniform sampler2D F;uniform float om,t;
vec2 tv(vec2 s){return s*vec2(1.,-1.)*min(rs.x,rs.y)/rs+.5;}
float bx(vec2 p,vec2 s,float r){vec2 d=abs(p)-s+r;return length(max(d,0.))+min(max(d.x,d.y),0.)-r;}
void main(){float d=length(q),mr=min(rs.x,rs.y);if(c.z>.5&&c.z<1.5){float an=atan(q.y,q.x);d*=1.+.07*sin(an*3.+a.z*900.)+.045*sin(an*5.+a.z*2100.);}
 if(om>.5){/* ombre douce et lumière concentrée sous la bille : 2 x source x fond */
  float sf=.35+a.w*2.6,s=1.-smoothstep(1.-min(.9,sf),1.+sf,d);float k=.34*b.w/(1.+a.w*3.2)*c.w;if(c.z>2.5)k*=.75;vec3 ca=b.rgb*exp(-d*d*5./(1.+a.w*2.))*(.42+c.x*.35)/(1.+a.w*2.2)*c.w*(c.z>.5&&c.z<1.5?0.:1.);o=vec4(.5*(1.-s*k*(1.15-b.rgb*.55))+.5*ca*.62,1.);return;}
 float px=1.3/(a.z*mr),f=max(px,c.y),al=1.-smoothstep(1.-f,1.+f*.75,d);if(al<.003)discard;
 vec2 n2=q/max(1.,d*1.0005);float dd=min(d,.9995),nz=sqrt(1.-dd*dd),k=1.-nz;vec3 N=vec3(n2,nz);vec2 u=q/max(d,1e-4),L=vec2(-.6,-.8);
 float lod=clamp(log2(1.+a.z*mr*.018)+c.y*3.,0.,6.);vec3 r;
 if(c.z>.5&&c.z<1.5){/* grain ou perle opaque */float g=dot(N,normalize(vec3(-.5,-.62,.62)));float ns=sin(n2.x*3.1+a.z*700.+1.6*sin(n2.y*2.7+a.z*500.))+.5*sin(n2.y*6.3+a.z*900.+n2.x*2.);r=b.rgb*(.34+.90*max(0.,g))*(1.+.10*ns)+vec3(1.,.93,.84)*pow(max(0.,g),26.)*.28+b.rgb*textureLod(F,tv(a.xy),5.).rgb*.25;}
 else{
  /* la photo vue à travers : la bille flottante la retourne, la goutte posée la grossit */
  vec2 of=c.z>3.5?n2*a.z*(1.-.10*smoothstep(.75,1.,dd)):c.z>2.5?n2*a.z*(.62-.95*k*k*k):-n2*a.z*(1.25+3.4*k*k);vec2 w=tv(a.xy+of);r=textureLod(F,w,lod).rgb;
  float en=dot(textureLod(F,tv(a.xy-n2*a.z*4.),6.).rgb,vec3(.33));
  float ab=c.z>2.5?mix(.55,1.,nz):.38+.62*nz;r*=pow(max(b.rgb,vec3(.02)),vec3(b.w*ab*1.55));
  /* foyer lumineux du côté opposé à la lumière */
  float fo=pow(max(0.,dot(n2,-L)),1.5)*smoothstep(1.,.62,dd);vec3 lc=mix(vec3(1.),b.rgb,.55*b.w);r+=(1.-r)*lc*fo*(c.z>3.5?.16:c.z>2.5?.34:.62)*(1.+c.x);
  r=1.-(1.-min(r,1.))*(1.-min(mix(b.rgb,vec3(1.,.95,.84),.45)*c.x*exp(-dd*dd*2.4)*.8,1.));
  /* bord : liseré sombre côté lumière, liseré clair à l'opposé */
  float fi=c.z>3.5?.55:1.;float rim=smoothstep(c.z>3.5?.90:.72,1.,dd);r*=1.-rim*(.20+.34*max(0.,dot(u,L)))*(c.z>2.5?.75:1.)*fi;r*=1.-smoothstep(.90,1.,dd)*.22*fi;
  r+=vec3(1.,.985,.96)*smoothstep(.80,.93,dd)*smoothstep(1.,.95,dd)*pow(max(0.,dot(u,-L)),3.)*(c.z>3.5?.45:.75);
  float fr=.03+.75*pow(k,3.);r=mix(r,vec3(min(1.,en*1.18+.06)),fr*.55);
  r+=.05*vec3(sin(k*22.+a.x*9.),sin(k*22.+2.1+a.x*9.),sin(k*22.+4.2+a.x*9.))*smoothstep(.45,.95,dd)*(1.-c.y)*(c.z>3.5?.45:.75);
 }
 /* reflet de fenêtre, puis petit éclat */
 float bl=.028+f*.5;vec2 m=mat2(.80,.60,-.60,.80)*(n2-vec2(-.40,-.50));m.y+=m.x*m.x*.9;float wd=smoothstep(bl,-bl,bx(m,vec2(.205,.105),.045));float cr=smoothstep(.0,.03,abs(m.x-.02));if(c.z<.5||c.z>2.5)r=mix(r,vec3(1.,.995,.985),wd*(.55+.40*cr)*(1.-.35*c.y)*(c.z>3.5?.5:1.));
 float pt=exp(-dot(n2-vec2(.47,.55),n2-vec2(.47,.55))*(c.z>2.5?170.:120.));r+=pt*.55*(c.z>.5&&c.z<1.5?0.:1.);
 al*=c.w;o=vec4(min(r,1.)*al,al);}`;
  const TV = QV + `layout(location=0)in vec4 A;layout(location=1)in vec3 B;out vec3 v;out vec2 n;out vec2 sp;uniform float ex;void main(){/* A = x,y,nx,ny ; B = largeur, côté, le long */v=vec3(B.y*ex*B.x,B.z,B.x);n=A.zw;sp=A.xy+A.zw*B.x*B.y*ex;gl_Position=pl(sp);}`;
  const TF = `#version 300 es
precision highp float;in vec3 v;in vec2 n;in vec2 sp;out vec4 o;uniform vec2 rs;uniform sampler2D F;uniform vec3 co;uniform vec4 pa,pb;/* pa = halo, impulsion, opacité, type ; pb = début, fin, fermé */
vec2 tv(vec2 s){return s*vec2(1.,-1.)*min(rs.x,rs.y)/rs+.5;}
void main(){float d=v.x/max(v.z,1e-5),ad=abs(d),px=1.2/(max(v.z,1e-5)*min(rs.x,rs.y));float en=pb.z>.5?1.:smoothstep(pb.x-.0005,pb.x+.012,v.y)*smoothstep(pb.y+.0005,pb.y-.012,v.y);float pu=exp(-pow((v.y-pa.y)/(.055*pb.w),2.));float al=smoothstep(1.+px*.7,1.-px*.7,ad)*min(1.,1.5/px);
 float nz=sqrt(max(0.,1.-min(1.,d*d)));vec2 N=normalize(n+1e-6)*d;float l=dot(N,vec2(-.6,-.8));vec3 c;
 if(pa.w<.5){/* or poli : une bande sombre, une bande vive, un liseré renvoyé par le dessous */float g=l*.80+nz*.42;vec3 dk=co*vec3(.36,.26,.20),md=co*vec3(.86,.78,.68),li=mix(co,vec3(1.,.985,.94),.72);c=mix(dk,md,smoothstep(-.42,.20,g));c=mix(c,co*vec3(.62,.50,.40),smoothstep(.22,.34,g)*(1.-smoothstep(.40,.56,g))*.75);c=mix(c,li,smoothstep(.50,.78,g));c+=co*.34*smoothstep(-.52,-.86,l);c+=vec3(1.,.98,.92)*pow(max(0.,l*.70+nz*.72),30.)*.8;c*=.80+.34*dot(textureLod(F,tv(sp),5.).rgb,vec3(.33));}
 else if(pa.w<1.5){c=textureLod(F,tv(sp+N*v.z*2.6),1.).rgb;c*=1.-.24*smoothstep(.55,1.,ad)*(.5+.8*max(0.,l));c+=vec3(1.)*pow(max(0.,l*.72+nz*.70),14.)*.8+.10;c=mix(c,vec3(1.),.10*nz);}
 else if(pa.w<2.5){c=mix(co,vec3(1.,.99,.95),.55+.45*nz);}
 else{/* feuille : film translucide, la photo se voit au travers, nervures et bord en or */float ev=0.;vec2 st=normalize(n+1e-6);vec3 f=textureLod(F,tv(sp+st*d*v.z*.30+vec2(.004,.006)),1.6).rgb;float lu=.5+.5*dot(normalize(vec3(st*d*.55,1.)),normalize(vec3(-.6,-.8,.75)));c=f*mix(vec3(1.),co,.80)*(.80+.30*lu)+vec3(1.,.98,.92)*.15*smoothstep(.72,.95,lu);
  float k=ev>.5?abs(fract(d*5.5+.5)-.5)/5.5*v.z:abs(fract(v.y*8.5-ad*1.05)-.5)/8.5*.17;float w2=1.1/min(rs.x,rs.y);float ne=smoothstep(w2*1.6,w2*.4,k)*.34*(ev>.5?1.:smoothstep(1.,.75,ad)),mi=ev>.5?0.:smoothstep(.0028,.0010,ad*v.z),bo=smoothstep(v.z-.0028,v.z-.0012,ad*v.z);vec3 go=vec3(1.,.82,.56)*(.62+.50*lu);c=mix(c,go*.96,ne*.8);c=mix(c,go*1.12,max(mi,bo));c=1.-(1.-c)*(1.-vec3(1.,.93,.76)*pa.x*.42);al*=mix(.88,1.,max(max(mi,bo),ne));}
 c=mix(c,vec3(1.,.97,.88),pu*.85);float ha=pa.w>2.5?0.:exp(-pow(max(0.,ad-.6),2.)*1.1)*pa.x*(pa.w>1.5?.55:.10)+exp(-pow(max(0.,ad-.4),2.)*.9)*pu*.85;vec3 hc=mix(co,vec3(1.,.93,.76),pu*.5);float A=pa.z*en;al*=pa.w>1.5&&pa.w<2.5?.92:1.;
 vec3 cc=min(c,1.)*al*A;ha*=(1.-al)*A;o=vec4(cc+hc*ha,al*A+ha*.35);}`;
  const DV = QV + `layout(location=0)in vec2 p;layout(location=1)in vec4 A;layout(location=2)in vec4 B;layout(location=3)in float T;out vec2 q;flat out vec4 b;flat out vec2 e;void main(){q=p;b=B;e=vec2(T,A.w);gl_Position=pl(A.xy+p*A.z);}`;
  const DF = `#version 300 es
precision highp float;in vec2 q;flat in vec4 b;flat in vec2 e;out vec4 o;
void main(){float d=length(q),a;vec3 c=b.rgb;if(e.x<.5){a=exp(-d*d*4.2)*smoothstep(1.,.7,d)*b.a;o=vec4(c*a,a*.18);return;}
 if(e.x<1.5){/* étoile d'objectif */float s=sin(e.y),k=cos(e.y);vec2 r=mat2(k,s,-s,k)*q;float x=exp(-abs(r.y)*46.)*exp(-abs(r.x)*4.2)+exp(-abs(r.x)*46.)*exp(-abs(r.y)*4.2);vec2 z=mat2(.7071,.7071,-.7071,.7071)*r;x+=.35*(exp(-abs(z.y)*60.)*exp(-abs(z.x)*8.)+exp(-abs(z.x)*60.)*exp(-abs(z.y)*8.));a=min(1.,x+exp(-d*d*42.)*1.2)*smoothstep(1.,.6,d)*b.a;o=vec4(mix(c,vec3(1.),.55)*a,a*.30);return;}
 if(e.x<2.5){/* paillette : une feuille d'or minuscule qui tourne sur elle-même */float s=sin(e.y),k=cos(e.y),pli=sin(e.y*2.3);vec2 r=mat2(k,s,-s,k)*q;r.y/=.22+.78*abs(pli);float w=max(abs(r.x)*.92+abs(r.y)*.42,abs(r.y)*1.02+abs(r.x)*.10);a=smoothstep(.86,.62,w)*b.a;float gl=.5+.5*sin(e.y*3.1+r.x*1.4);c=mix(c*.86,vec3(1.,.985,.93),smoothstep(.45,.98,gl)*.85);o=vec4(c*a,a);return;}
 a=smoothstep(1.,.25,d)*b.a;o=vec4(c*(1.-.18*smoothstep(-.4,.9,dot(q,vec2(.6,.8))))*a,a);}`;
  const CV = `#version 300 es
in vec2 p;out vec2 v;void main(){v=p*.5+.5;gl_Position=vec4(p,0.,1.);}`, CF = `#version 300 es
precision highp float;in vec2 v;out vec4 o;uniform sampler2D F;uniform float bl,t;uniform vec2 rs,rv;
float n2(vec2 p){return sin(p.x*7.+1.7*sin(p.y*5.+t*.5))*.5+sin(p.y*17.+2.*sin(p.x*13.-t*.4))*.3+sin(p.x*41.+p.y*37.)*.12;}
void main(){vec3 c=textureLod(F,v,0.).rgb;
 if(rv.y>.001){/* voile terne : la photo, floutée et ternie, se retire en suivant un bord irrégulier */vec2 s=(v-.5)*vec2(1.,-1.)*rs/min(rs.x,rs.y);float d=dot(s,vec2(.84,.54))-rv.x+.045*n2(s),m=smoothstep(-.004,.012,d)*rv.y;vec3 f=textureLod(F,v,3.6).rgb*.55+textureLod(F,v,5.).rgb*.45;float g=dot(f,vec3(.33));f=mix(f,vec3(g),.45)*vec3(.905,.872,.862);vec2 gg=floor(v*rs/1.5);f+=.030*(fract(sin(dot(gg,vec2(12.9898,78.233)))*43758.5453)-.5);f*=.985+.018*n2(s*1.1+4.);
  c=mix(c,f,m*.93);float e=exp(-pow(d/.017,2.));vec3 ir=.5+.5*cos(6.283*(d*14.+vec3(0.,.33,.67))+s.y*5.);c=mix(c,1.-(1.-c)*(1.-mix(vec3(1.,.95,.90),ir,.24)*.85),e*rv.y*.85);c*=1.-.22*rv.y*exp(-pow((d+.045)/.045,2.));}if(bl>.001){vec3 h=max(textureLod(F,v,4.).rgb-.62,0.)*1.1+max(textureLod(F,v,6.).rgb-.55,0.);c=1.-(1.-c)*(1.-min(h*bl,.9));}o=vec4(c,1.);}`;

  function calque(g) {
    const prog = (v, f, loc) => { const P = g.createProgram(); for (const [ty, s] of [[g.VERTEX_SHADER, v], [g.FRAGMENT_SHADER, f]]) { const x = g.createShader(ty); g.shaderSource(x, s); g.compileShader(x); if (!g.getShaderParameter(x, g.COMPILE_STATUS)) throw g.getShaderInfoLog(x); g.attachShader(P, x); } g.linkProgram(P); if (!g.getProgramParameter(P, g.LINK_STATUS)) throw g.getProgramInfoLog(P); const U = {}; loc.split(' ').forEach(k => U[k] = g.getUniformLocation(P, k)); return { P, U }; };
    const O = prog(OV, OF, 'rs F om t'), T = prog(TV, TF, 'rs F co pa pb ex'), D = prog(DV, DF, 'rs'), C = prog(CV, CF, 'F bl t rs rv');
    const quad = g.createBuffer(); g.bindBuffer(g.ARRAY_BUFFER, quad); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), g.STATIC_DRAW);
    const vao = (ins, st, div) => { const a = g.createVertexArray(), b = g.createBuffer(); g.bindVertexArray(a); let l = 0; if (div) { g.bindBuffer(g.ARRAY_BUFFER, quad); g.enableVertexAttribArray(0); g.vertexAttribPointer(0, 2, g.FLOAT, false, 0, 0); l = 1; } g.bindBuffer(g.ARRAY_BUFFER, b); let o = 0; for (const n of ins) { g.enableVertexAttribArray(l); g.vertexAttribPointer(l, n, g.FLOAT, false, st * 4, o * 4); if (div) g.vertexAttribDivisor(l, 1); l++; o += n; } g.bindVertexArray(null); return { a, b }; };
    const vo = vao([4, 4, 4, 2], 14, 1), vt = vao([4, 3], 7, 0), vd = vao([4, 4, 1], 9, 1), vc = g.createVertexArray(); g.bindVertexArray(vc); g.bindBuffer(g.ARRAY_BUFFER, quad); g.enableVertexAttribArray(0); g.vertexAttribPointer(0, 2, g.FLOAT, false, 0, 0); g.bindVertexArray(null);
    let fb = null, tx = null, W = 0, H = 0; const cible = (w, hh) => { if (w === W && hh === H) return; W = w; H = hh; if (tx) g.deleteTexture(tx); tx = g.createTexture(); g.activeTexture(g.TEXTURE4); g.bindTexture(g.TEXTURE_2D, tx); g.texStorage2D(g.TEXTURE_2D, Math.floor(Math.log2(Math.max(w, hh))) + 1, g.RGBA8, w, hh); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, g.LINEAR_MIPMAP_LINEAR); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MAG_FILTER, g.LINEAR); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_S, g.MIRRORED_REPEAT); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_T, g.MIRRORED_REPEAT); fb = fb || g.createFramebuffer(); g.bindFramebuffer(g.FRAMEBUFFER, fb); g.framebufferTexture2D(g.FRAMEBUFFER, g.COLOR_ATTACHMENT0, g.TEXTURE_2D, tx, 0); };
    let fo = new Float32Array(14 * 400), fd = new Float32Array(9 * 900), ft = new Float32Array(7 * 2 * 400);
    /* tous les fils de l'image partent en un seul envoi, puis chacun est dessiné à son tour */
    const prepare = l => { let n = 0; for (const f of l) n += f.p.length; if (ft.length < n * 14) ft = new Float32Array(n * 14); let o = 0; for (const f of l) { const p = f.p, m = p.length, al = [0]; let len = 0; f.o = o * 2; for (let i = 1; i < m; i++) { len += Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]); al.push(len); }
      for (let i = 0; i < m; i++, o++) { const a = p[Math.max(0, i - 1)], b = p[Math.min(m - 1, i + 1)], x = b[0] - a[0], y = b[1] - a[1], k = Math.hypot(x, y) || 1; for (let s = 0; s < 2; s++) { const c = (o * 2 + s) * 7; ft[c] = p[i][0]; ft[c + 1] = p[i][1]; ft[c + 2] = -y / k; ft[c + 3] = x / k; ft[c + 4] = Math.max(p[i][2], 1e-5); ft[c + 5] = s * 2 - 1; ft[c + 6] = al[i] / (len || 1); } } }
      g.bindBuffer(g.ARRAY_BUFFER, vt.b); g.bufferData(g.ARRAY_BUFFER, ft.subarray(0, n * 14), g.DYNAMIC_DRAW); };
    const ruban = f => { g.uniform3f(T.U.co, ...f.c); g.uniform1f(T.U.ex, f.ty > 3 ? 1.12 : 4.5); g.uniform4f(T.U.pa, f.g, f.u, f.al, f.ty); g.uniform4f(T.U.pb, f.a, f.b, f.clos ? 1 : 0, f.uw); g.drawArrays(g.TRIANGLE_STRIP, f.o, f.p.length * 2); };
    const billes = (l, om) => { if (!l.length) return; if (fo.length < l.length * 14) fo = new Float32Array(l.length * 14); l.forEach((e, i) => { fo.set([e[1], e[2], e[3], Math.max(0, e[4]), e[5], e[6], e[7], e[8], e[9], e[10], e[11], e[12], e[13], e[14]], i * 14); }); g.useProgram(O.P); g.uniform2f(O.U.rs, W, H); g.uniform1i(O.U.F, 4); g.uniform1f(O.U.om, om); g.bindVertexArray(vo.a); g.bindBuffer(g.ARRAY_BUFFER, vo.b); g.bufferData(g.ARRAY_BUFFER, fo.subarray(0, l.length * 14), g.DYNAMIC_DRAW); g.drawArraysInstanced(g.TRIANGLE_STRIP, 0, 4, l.length); };
    return {
      cible(w, hh) { cible(w, hh); g.bindFramebuffer(g.FRAMEBUFFER, fb); },
      /* à appeler quand la photo vient d'être filmée dans la cible */
      rendu(B, surface, bloom, tps) {
        g.enable(g.BLEND); g.activeTexture(g.TEXTURE4); g.bindTexture(g.TEXTURE_2D, tx);
        if (surface) { g.blendFunc(g.DST_COLOR, g.SRC_COLOR); g.bindTexture(g.TEXTURE_2D, null); billes(B.o.filter(e => e[4] < .75), 1); g.bindTexture(g.TEXTURE_2D, tx); }
        g.disable(g.BLEND); g.bindFramebuffer(g.FRAMEBUFFER, null); g.generateMipmap(g.TEXTURE_2D); g.useProgram(C.P); g.uniform1i(C.U.F, 4); g.uniform1f(C.U.bl, bloom || 0); g.uniform1f(C.U.t, tps || 0); g.uniform2f(C.U.rs, W, H); g.uniform2f(C.U.rv, ...(B.L.rv || [0, 0])); g.bindVertexArray(vc); g.drawArrays(g.TRIANGLE_STRIP, 0, 4);
        g.enable(g.BLEND); g.blendFunc(g.ONE, g.ONE_MINUS_SRC_ALPHA);
        /* du fond vers l'œil : billes et fils mêlés */
        const o = B.o.sort((a, b) => a[0] - b[0]), t = B.t.sort((a, b) => a.z - b.z); let i = 0; if (t.length) prepare(t); const fils = f => { g.useProgram(T.P); g.uniform2f(T.U.rs, W, H); g.uniform1i(T.U.F, 4); g.bindVertexArray(vt.a); f.forEach(ruban); };
        for (let k = 0; k < t.length;) { const z = t[k].z; let j = i; while (j < o.length && o[j][0] < z) j++; billes(o.slice(i, j), 0); i = j; let e = k; const lim = i < o.length ? o[i][0] : 1e9; while (e < t.length && t[e].z <= lim) e++; if (e === k) e = k + 1; fils(t.slice(k, e)); k = e; }
        billes(o.slice(i), 0);
        if (B.d.length) { if (fd.length < B.d.length * 9) fd = new Float32Array(B.d.length * 9); B.d.forEach((e, k) => fd.set(e, k * 9)); g.useProgram(D.P); g.uniform2f(D.U.rs, W, H); g.bindVertexArray(vd.a); g.bindBuffer(g.ARRAY_BUFFER, vd.b); g.bufferData(g.ARRAY_BUFFER, fd.subarray(0, B.d.length * 9), g.DYNAMIC_DRAW); g.drawArraysInstanced(g.TRIANGLE_STRIP, 0, 4, B.d.length); }
        g.disable(g.BLEND); g.bindVertexArray(null);
      }
    };
  }
  window.OnaeActifs = { geste: n => G.find(e => e[0].test(n))[1], ondes: k => ON[k.split(':')[0]] || [], calque, gestes: Object.keys(Z),
    /* L = [{k, u, a, c, x, y, s, m}] : un ou deux gestes en même temps (fondu d'un actif à l'autre) ; x, y, s = où et à quelle taille, m = -1 en miroir */
    /* devant une photo de scène, les gestes ramassés se placent à côté du produit : [part du décalage, taille] */
    cote: { cocon: [1, .94], bouclier: [1, .94], or: [1, .74], soleil: [.9, .9], eponge: [.75, .84], onde: [.8, .9], pulse: [.85, .88], vivant: [.7, .80], unifie: [.7, .80], chaine: [.2, .9], grain: [.4, 1], seve: [.75, .95], fibre: [.6, 1], maillons: [.6, 1], boucle: [.6, 1] },
    scene(L, w, hh, ox, oy) { let R = null; for (const e of L) { const B = Boite(w, hh, e); B.a = e.a; B.L.ce = [e.x || 0, e.y || 0]; B.ox = ox || 0; B.oy = oy || 0; const [ky, va] = e.k.split(':'); Z[ky](e.u, B, e.c, va); const l = B.L; l.dim *= e.a; l.caus *= e.a; l.ray *= e.a; l.up *= e.a; if (l.rv) l.rv[1] *= e.a; if (l.sw) { l.sw[2] *= e.a; } if (!R) R = B; else { R.o.push(...B.o); R.t.push(...B.t); R.d.push(...B.d); const s = R.L, q = s.dim + l.dim || 1; s.dc = s.dc.map((v, i) => (v * s.dim + l.dc[i] * l.dim) / q); s.ce = s.ce.map((v, i) => (v * s.dim + l.ce[i] * l.dim) / q); s.dim += l.dim; s.caus += l.caus; s.ray += l.ray; s.up += l.up; if (l.rv && (!s.rv || l.rv[1] > s.rv[1])) s.rv = l.rv; if (l.sw && (!s.sw || l.sw[2] > s.sw[2])) s.sw = l.sw; } } return R; } };
})();

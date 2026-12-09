/* Onaé — « Vos bénéfices » en 3D (09/12/2026).
   Reconstruit le volume du soin à partir de ses calques détourés (bnf/<id>-s*.webp, -d*.webp,
   générés par scratchpad/gen-explode.py) : chaque ligne de la silhouette devient une section
   ronde (un flacon redevient un cylindre, un pot un disque). Chaque tranche est un bloc fermé dont
   la face de coupe (cerclée d'or) apparaît quand le soin s'ouvre. Les décors (fruits, textures)
   deviennent des volumes flottants.
   API : OnaeBnf3D(canvas, {slices:[{src,r}], decos:[{src,r}]}) → Promise<{size(W,H,cw,ch), set(st)}>
   st = {e, focus, S:[{tx,ty,rot,sc,op,side}], D:[{tx,ty,rot,sc,op}], t}. Coordonnées en px écran. */
(function () {
  const T = () => window.THREE;
  const COLS = 84;

  function loadImg(src) {
    return new Promise((ok, ko) => { const im = new Image(); im.decoding = 'async'; im.onload = () => ok(im); im.onerror = ko; im.src = src; });
  }

  /* profondeur : pour chaque ligne, chaque segment opaque est vu comme une section circulaire */
  function build(img, isSlice, form) {
    const PF = { flat: [8, .14], box: [8, .72], mix: [3, .7] }[form] || [2, .82], PE = PF[0], PK = PF[1];
    const THREE = T();
    const w = img.naturalWidth, h = img.naturalHeight;
    const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
    const cx = cv.getContext('2d', { willReadFrequently: true }); cx.drawImage(img, 0, 0);
    const px = cx.getImageData(0, 0, w, h).data;
    const C = COLS, R = Math.max(6, Math.min(110, Math.round(C * h / w)));
    const A = (x, y) => px[(y * w + x) * 4 + 3];
    const rowRuns = y => { const out = []; let s = -1; for (let x = 0; x < w; x++) { const o = A(x, y) > 110; if (o && s < 0) s = x; if (!o && s >= 0) { out.push([s, x - 1]); s = -1; } } if (s >= 0) out.push([s, w - 1]); return out; };
    const zAt = (runs, x) => { for (const [a, b] of runs) if (x >= a - .5 && x <= b + .5) { const c = (a + b) / 2, r = Math.max(.5, (b - a) / 2 + .5); const d = (x - c) / r; return r * PK * Math.pow(Math.max(0, 1 - Math.pow(Math.abs(d), PE)), 1 / PE); } return 0; };
    // profondeur échantillonnée puis lissée verticalement (évite les marches entre lignes)
    const Z = [];
    for (let j = 0; j <= R; j++) {
      const y = Math.min(h - 1, Math.round(j / R * (h - 1)));
      const runs = rowRuns(y), row = [];
      for (let i = 0; i <= C; i++) row.push(zAt(runs, i / C * (w - 1)));
      Z.push(row);
    }
    for (let pass = 0; pass < 2; pass++) for (let j = 1; j < R; j++) for (let i = 0; i <= C; i++) {
      const a = Z[j - 1][i], b = Z[j][i], c = Z[j + 1][i];
      if (b > 0) Z[j][i] = b * .5 + (a > 0 ? a : b) * .25 + (c > 0 ? c : b) * .25;
    }
    // surface avant + arrière (miroir) en unités « pixels du calque », centrée
    const pos = [], uv = [], idx = [];
    for (const side of [1, -1]) {
      const base = pos.length / 3;
      for (let j = 0; j <= R; j++) for (let i = 0; i <= C; i++) {
        pos.push(i / C * w - w / 2, h / 2 - j / R * h, side * Z[j][i]);
        uv.push(i / C, 1 - j / R);
      }
      for (let j = 0; j < R; j++) for (let i = 0; i < C; i++) {
        const a = base + j * (C + 1) + i, b = a + 1, c = a + C + 1, d = c + 1;
        if (side > 0) idx.push(a, c, b, b, c, d); else idx.push(a, b, c, b, d, c);
      }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    g.setIndex(idx); g.computeVertexNormals();
    // faces de coupe (haut et bas des tranches) : ellipse fermée, cœur nacré + liseré doré
    let caps = null;
    if (isSlice) {
      const cp = [], cc = [], ci = [];
      const addCap = (yPix, ySign) => {
        const y = Math.max(0, Math.min(h - 1, yPix));
        const runs = rowRuns(y); if (!runs.length) return;
        // couleur moyenne de la ligne → teinte de la matière
        let r = 0, gg = 0, b = 0, n = 0;
        for (const [a0, a1] of runs) for (let x = a0; x <= a1; x += 2) { const k = (y * w + x) * 4; r += px[k]; gg += px[k + 1]; b += px[k + 2]; n++; }
        r /= n * 255; gg /= n * 255; b /= n * 255;
        const lift = v => Math.min(1, v * .78 + .3);
        const Y = ySign > 0 ? h / 2 - y / (h - 1) * h : h / 2 - y / (h - 1) * h;
        for (const [a0, a1] of runs) {
          const steps = Math.max(4, Math.round((a1 - a0) / w * C));
          const b0 = cp.length / 3;
          for (let s = 0; s <= steps; s++) {
            const x = a0 + (a1 - a0) * s / steps, z = zAt([[a0, a1]], x), X = x - w / 2;
            cp.push(X, Y, z, X, Y, 0, X, Y, -z);
            cc.push(.95, .8, .55, lift(r), lift(gg), lift(b), .95, .8, .55);
          }
          for (let s = 0; s < steps; s++) {
            const p = b0 + s * 3, q = p + 3;
            if (ySign > 0) ci.push(p, p + 1, q, q, p + 1, q + 1, p + 1, p + 2, q + 1, q + 1, p + 2, q + 2);
            else ci.push(p, q, p + 1, q, q + 1, p + 1, p + 1, q + 1, p + 2, q + 1, q + 2, p + 2);
          }
        }
      };
      addCap(1, 1); addCap(h - 2, -1);
      if (cp.length) {
        caps = new THREE.BufferGeometry();
        caps.setAttribute('position', new THREE.Float32BufferAttribute(cp, 3));
        caps.setAttribute('color', new THREE.Float32BufferAttribute(cc, 3));
        caps.setIndex(ci);
      }
    }
    const tex = new THREE.CanvasTexture(cv);
    tex.minFilter = THREE.LinearMipmapLinearFilter; tex.magFilter = THREE.LinearFilter;
    return { g, caps, tex, w, h };
  }

  const VERT = `varying vec2 vUv; varying vec3 vN; varying vec3 vP;
    void main(){ vUv = uv; vN = normalize(normalMatrix * normal); vec4 mv = modelViewMatrix * vec4(position,1.); vP = mv.xyz; gl_Position = projectionMatrix * mv; }`;
  const FRAG = `uniform sampler2D map; uniform float op; uniform float glow;
    varying vec2 vUv; varying vec3 vN; varying vec3 vP;
    void main(){
      vec4 c = texture2D(map, vUv);
      if(c.a < .42) discard; float a = op;
      vec3 n = normalize(vN); if(!gl_FrontFacing) n = -n;
      vec3 V = normalize(-vP);
      vec3 L = normalize(vec3(-.45,.6,.68)); vec3 L2 = normalize(vec3(.7,.15,-.25));
      float d = max(dot(n,L),0.);
      float shade = .84 + .24*d - .10*pow(1.-max(dot(n,V),0.),2.);
      vec3 H = normalize(L+V); float sp = pow(max(dot(n,H),0.),60.)*.22;
      float fr = pow(1.-max(dot(n,V),0.),4.);
      vec3 base = c.rgb; float lu = dot(base, vec3(.299,.587,.114)); base = clamp(mix(vec3(lu), base, 1.12), 0., 1.);
      vec3 col = base*shade + sp + fr*vec3(1.,.9,.8)*.12 + max(dot(n,L2),0.)*.06*vec3(1.,.86,.74);
      if(!gl_FrontFacing) col *= .78;
      col += glow*vec3(1.,.9,.72)*.10;
      gl_FragColor = vec4(col, a);
    }`;
  const CAPF = `uniform float op; varying vec3 vC; varying vec3 vN;
    void main(){ float l = .82 + .22*max(dot(normalize(vN), normalize(vec3(-.3,.9,.4))),0.); gl_FragColor = vec4(vC*l + vec3(.06,.05,.03), op); }`;
  const CAPV = `attribute vec3 color; varying vec3 vC; varying vec3 vN; void main(){ vC = color; vN = normalize(normalMatrix*vec3(0.,1.,0.)); gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }`;

  window.OnaeBnf3D = async function (canvas, spec) {
    const THREE = T(); if (!THREE) throw new Error('three');
    const DPR = Math.min(2, window.devicePixelRatio || 1);
    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, premultipliedAlpha: false, powerPreference: 'high-performance' });
    renderer.setPixelRatio(DPR); renderer.setClearColor(0, 0);
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(18, 1, 10, 20000);
    const rig = new THREE.Group(); scene.add(rig);
    const mk = (src) => loadImg(src);
    const [simg, dimg] = await Promise.all([Promise.all(spec.slices.map(s => mk(s.src))), Promise.all(spec.decos.map(d => mk(d.src)))]);
    const node = (img, r, isSlice) => {
      const b = build(img, isSlice, isSlice ? spec.form : (spec.form === 'flat' ? 'flat' : ''));
      const mat = new THREE.ShaderMaterial({ uniforms: { map: { value: b.tex }, op: { value: 1 }, glow: { value: 0 } }, vertexShader: VERT, fragmentShader: FRAG, side: THREE.DoubleSide, transparent: true });
      mat.transparent = false;
      const o = new THREE.Group(), m = new THREE.Mesh(b.g, mat); o.add(m);
      let cm = null;
      if (b.caps) { cm = new THREE.Mesh(b.caps, new THREE.ShaderMaterial({ uniforms: { op: { value: 0 } }, vertexShader: CAPV, fragmentShader: CAPF, side: THREE.DoubleSide, transparent: true, depthWrite: true })); o.add(cm); }
      rig.add(o);
      return { o, m, mat, cm, b, r };
    };
    const S = simg.map((im, k) => node(im, spec.slices[k].r, true));
    const D = dimg.map((im, k) => node(im, spec.decos[k].r, false));
    let W = 1, H = 1, CW = 1, CH = 1, last = null, raf = 0;
    const place = () => {
      // 1 unité = 1 px à z = 0
      camera.aspect = CW / CH; camera.position.set(0, 0, (CH / 2) / Math.tan(THREE.MathUtils.degToRad(9)));
      camera.near = camera.position.z * .3; camera.far = camera.position.z * 3; camera.updateProjectionMatrix();
      for (const L of S.concat(D)) { const [x, y, w, h] = L.r; L.cx = (x + w / 2 - .5) * W; L.cy = (.5 - (y + h / 2)) * H; const s = (w * W) / L.b.w; L.m.scale.setScalar(s); if (L.cm) L.cm.scale.setScalar(s); }
    };
    const draw = () => {
      raf = 0; const st = last; if (!st) return;
      const e = st.e, t = st.t || 0;
      rig.rotation.y = Math.sin(t * .55) * .2 * (1 - e * .4) + e * .28;
      rig.rotation.x = .05 + e * .22;
      S.forEach((L, k) => {
        const q = st.S[k] || {}; const side = q.side || 1, f = k === st.focus;
        L.o.position.set(L.cx + (q.tx || 0), L.cy - (q.ty || 0), f ? 60 * e : 0);
        L.o.rotation.set(0, side * .3 * e * (f ? .25 : 1), -(q.rot || 0) * Math.PI / 180);
        L.o.scale.setScalar(q.sc || 1);
        L.mat.uniforms.op.value = q.op == null ? 1 : q.op;
        L.mat.uniforms.glow.value = f ? e : 0;
        if (L.cm) { L.cm.material.uniforms.op.value = Math.min(1, e * 2.2); L.cm.visible = e > .02; }
      });
      D.forEach((L, k) => {
        const q = st.D[k] || {};
        L.o.position.set(L.cx + (q.tx || 0), L.cy - (q.ty || 0), 140 * e);
        L.o.rotation.set(e * .3, (q.rot || 0) * Math.PI / 90 + Math.sin(t * .8 + k) * .15, -(q.rot || 0) * Math.PI / 180);
        L.o.scale.setScalar(q.sc || 1);
        L.mat.uniforms.op.value = q.op == null ? 1 : q.op;
      });
      renderer.render(scene, camera);
    };
    return {
      size(w, h, cw, ch) { W = w; H = h; CW = cw; CH = ch; renderer.setSize(cw, ch, false); place(); if (last) draw(); },
      set(st) { last = st; if (!raf) raf = requestAnimationFrame(draw); },
      gl: renderer
    };
  };
})();

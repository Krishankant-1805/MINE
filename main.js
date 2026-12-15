/* Animated flower made from glowing particles (Three.js r128). */
(() => {
  'use strict';

  /* ---------- helpers ---------- */
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const lerp = (a, b, t) => a + (b - a) * t;
  const smooth = (x) => x * x * (3 - 2 * x);
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function mulberry32(a) {            // deterministic RNG -> same flower every load
    return () => { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  }
  const rand = mulberry32(2024);
  const NL = LANGS.length;

  /* ---------- timeline (seconds) ---------- */
  const T_STEM = 2.4, T_BUD = 1.4, T_BLOOM_START = 2.0, T_BLOOM = 9.0;
  const T_END = T_BLOOM_START + T_BLOOM;

  /* ---------- flower design ---------- */
  // Petal layers, outer -> inner. ao/ko = opening angle & curl when fully open.
  const LAYERS = [
    { n: 7, L: 3.5, W: 1.28, ao: 1.30, ko: -0.95, delay: 0.46, off: 0.00, c0: [1.00, 0.55, 0.76], c1: [0.92, 0.10, 0.50] },
    { n: 7, L: 3.1, W: 1.22, ao: 1.02, ko: -0.85, delay: 0.33, off: 0.45, c0: [1.00, 0.60, 0.80], c1: [0.95, 0.14, 0.55] },
    { n: 6, L: 2.6, W: 1.10, ao: 0.76, ko: -0.70, delay: 0.21, off: 0.20, c0: [1.00, 0.68, 0.85], c1: [1.00, 0.22, 0.62] },
    { n: 6, L: 2.1, W: 0.94, ao: 0.52, ko: -0.50, delay: 0.10, off: 0.60, c0: [1.00, 0.78, 0.90], c1: [1.00, 0.32, 0.68] },
    { n: 5, L: 1.5, W: 0.78, ao: 0.28, ko: -0.20, delay: 0.00, off: 0.10, c0: [1.00, 0.88, 0.94], c1: [1.00, 0.45, 0.75] },
  ];
  const N_PETAL = 5600, N_CENTER = 320, N_STEM = 400, N_LEAF = 140;
  const N = N_PETAL + N_CENTER + N_STEM + N_LEAF * 2;
  const LEAVES = [{ s0: 0.46, ang: 0.6, len: 1.8 }, { s0: 0.66, ang: 0.6 + Math.PI * 0.85, len: 1.5 }];

  const widthProfile = (u) => Math.pow(Math.sin(Math.PI * Math.pow(u, 0.7)), 0.75);
  const stemPt = (s) => [0.55 * Math.sin(s * 2.3), -0.15 - s * 5.0, 0.35 * Math.sin(s * 1.7 + 0.9)];

  /* ---------- per-particle data ---------- */
  const KIND = new Uint8Array(N);          // 0 petal, 1 stamen, 2 stem, 3 leaf
  const LAY  = new Uint8Array(N);          // petal layer / leaf index
  const U = new Float32Array(N), V = new Float32Array(N);
  const PHI = new Float32Array(N), WP = new Float32Array(N), SEED = new Float32Array(N);
  const J = new Float32Array(N * 3);       // static jitter
  const pos = new Float32Array(N * 3);
  const col = new Float32Array(N * 3);
  const size = new Float32Array(N);
  const alpha = new Float32Array(N);

  const tmpC = new THREE.Color();
  function setColor(i, r, g, b) { col[i * 3] = r; col[i * 3 + 1] = g; col[i * 3 + 2] = b; }

  let idx = 0;

  // --- petals
  const weights = LAYERS.map((l) => l.n * l.L * l.W);
  const wSum = weights.reduce((a, b) => a + b, 0);
  LAYERS.forEach((L, li) => {
    const count = li === LAYERS.length - 1 ? N_PETAL - idx : Math.round((weights[li] / wSum) * N_PETAL);
    for (let k = 0; k < count; k++) {
      const i = idx++;
      const petal = k % L.n;
      KIND[i] = 0; LAY[i] = li;
      let u;
      do { u = rand(); } while (rand() > widthProfile(u));
      const r = rand();
      let v;
      if (r < 0.30) v = (rand() < 0.5 ? -1 : 1) * (0.9 + rand() * 0.1);   // crisp petal rim
      else if (r < 0.40) v = (rand() - 0.5) * 0.14;                          // centre vein
      else v = rand() * 2 - 1;
      U[i] = u; V[i] = v;
      PHI[i] = (petal / L.n) * Math.PI * 2 + L.off + (rand() - 0.5) * 0.04;
      WP[i] = L.W * widthProfile(u);
      SEED[i] = rand();
      for (let a = 0; a < 3; a++) J[i * 3 + a] = (rand() - 0.5) * 0.07;
      const t = smooth(u);
      let cr = lerp(L.c0[0], L.c1[0], t), cg = lerp(L.c0[1], L.c1[1], t), cb = lerp(L.c0[2], L.c1[2], t);
      if (Math.abs(v) > 0.88) { cr = lerp(cr, 1, .18); cg = lerp(cg, 1, .22); cb = lerp(cb, 1, .22); }
      const sh = 0.8 + rand() * 0.25;
      setColor(i, cr * sh, cg * sh, cb * sh);
      size[i] = (0.33 + li * -0.014) * (0.9 + rand() * 0.3);
    }
  });

  // --- stamens (golden ring around the inner petals)
  for (let k = 0; k < N_CENTER; k++) {
    const i = idx++;
    KIND[i] = 1; SEED[i] = rand();
    const a = rand() * Math.PI * 2, r = 0.35 + rand() * 0.6;
    U[i] = a; V[i] = r;
    J[i * 3 + 1] = 0.05 + rand() * 0.55;
    const m = rand();
    setColor(i, 1.0, lerp(0.72, 0.9, m), lerp(0.25, 0.5, m));
    size[i] = 0.18 + rand() * 0.06;
  }

  // --- stem
  for (let k = 0; k < N_STEM; k++) {
    const i = idx++;
    KIND[i] = 2; SEED[i] = rand();
    U[i] = (k + rand()) / N_STEM;
    for (let a = 0; a < 3; a++) J[i * 3 + a] = (rand() - 0.5) * 0.13;
    const sh = 0.55 + rand() * 0.25;
    setColor(i, 0.12 * sh * 1.6, 0.62 * sh, 0.30 * sh * 1.2);
    size[i] = 0.19;
  }

  // --- leaves
  LEAVES.forEach((lf, li) => {
    for (let k = 0; k < N_LEAF; k++) {
      const i = idx++;
      KIND[i] = 3; LAY[i] = li; SEED[i] = rand();
      let u; do { u = rand(); } while (rand() > Math.sin(Math.PI * Math.pow(u, 0.8)));
      U[i] = u; V[i] = (rand() < 0.3 ? (rand() < 0.5 ? -1 : 1) : rand() * 2 - 1);
      for (let a = 0; a < 3; a++) J[i * 3 + a] = (rand() - 0.5) * 0.05;
      const sh = 0.5 + rand() * 0.3;
      setColor(i, 0.15 * sh * 1.5, 0.62 * sh, 0.32 * sh * 1.2);
      size[i] = 0.2;
    }
  });

  const LANGIDX = new Float32Array(N);
  {
    const perm = Array.from({ length: N }, (_, i) => i);
    for (let i = N - 1; i > 0; i--) {
      const j = Math.floor(rand() * (i + 1));
      [perm[i], perm[j]] = [perm[j], perm[i]];
    }
    for (let k = 0; k < N; k++) LANGIDX[perm[k]] = k % NL;
  }

  /* ---------- three.js setup ---------- */
  const canvas = document.getElementById('scene');
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: false, powerPreference: 'high-performance' });
  renderer.setClearColor(0x000000, 1);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));

  const FOV = 40, TAN = Math.tan((FOV / 2) * Math.PI / 180);
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(FOV, 1, 0.1, 100);
  const tilt = new THREE.Group();   // mouse tilt + camera-facing angle
  const spin = new THREE.Group();   // auto-rotation around the flower's axis
  tilt.add(spin); scene.add(tilt);
  spin.position.y = 1.4;            // flower head above the pivot so the whole plant is centred

  const CELL = 128, COLS = 16, ROWS = 8;
  function makeAtlas() {
    const canvas = document.createElement('canvas');
    canvas.width = COLS * CELL;
    canvas.height = ROWS * CELL;
    const context = canvas.getContext('2d');
    context.clearRect(0, 0, canvas.width, canvas.height);
    context.fillStyle = '#fff';
    context.textAlign = 'center';
    context.textBaseline = 'middle';

    const font = px => `600 ${px}px "Jost","Noto Sans","Segoe UI","Nirmala UI","Leelawadee UI","Microsoft YaHei","Yu Gothic","Malgun Gothic",system-ui,sans-serif`;
    const maxWidth = CELL * 0.88;
    const maxHeight = CELL * 0.86;

    LANGS.forEach((language, index) => {
      const centerX = (index % COLS) * CELL + CELL / 2;
      const centerY = Math.floor(index / COLS) * CELL + CELL / 2;
      context.direction = /[\u0590-\u08FF\uFB1D-\uFDFF\uFE70-\uFEFF]/.test(language.t) ? 'rtl' : 'ltr';
      let fontSize = 34;
      let lines = [];
      for (; fontSize >= 8; fontSize--) {
        context.font = font(fontSize);
        const words = language.t.split(' ');
        lines = [];
        let current = '';
        for (const word of words) {
          const candidate = current ? `${current} ${word}` : word;
          if (current && context.measureText(candidate).width > maxWidth) {
            lines.push(current);
            current = word;
          } else {
            current = candidate;
          }
        }
        lines.push(current);
        if (lines.length * fontSize * 1.2 <= maxHeight &&
            lines.every(line => context.measureText(line).width <= maxWidth)) break;
      }

      const lineHeight = fontSize * 1.2;
      const firstY = centerY - ((lines.length - 1) * lineHeight) / 2;
      lines.forEach((line, lineIndex) => {
        context.fillText(line, centerX, firstY + lineIndex * lineHeight);
      });
    });

    const texture = new THREE.CanvasTexture(canvas);
    texture.minFilter = THREE.LinearMipmapLinearFilter;
    texture.magFilter = THREE.LinearFilter;
    texture.generateMipmaps = true;
    return texture;
  }

  const geo = new THREE.BufferGeometry();
  const posAttr = new THREE.BufferAttribute(pos, 3).setUsage(THREE.DynamicDrawUsage);
  const alphaAttr = new THREE.BufferAttribute(alpha, 1).setUsage(THREE.DynamicDrawUsage);
  geo.setAttribute('position', posAttr);
  geo.setAttribute('aColor', new THREE.BufferAttribute(col, 3));
  geo.setAttribute('aSize', new THREE.BufferAttribute(size, 1));
  geo.setAttribute('aSeed', new THREE.BufferAttribute(SEED, 1));
  geo.setAttribute('aLang', new THREE.BufferAttribute(LANGIDX, 1));
  geo.setAttribute('aAlpha', alphaAttr);

  const material = new THREE.ShaderMaterial({
    uniforms: {
      uMap: { value: makeAtlas() },
      uGrid: { value: new THREE.Vector2(COLS, ROWS) },
      uScale: { value: 600 }, uTime: { value: 0 }, uCam: { value: 20 }, uBoost: { value: 1 },
    },
    vertexShader: `
      attribute vec3 aColor; attribute float aSize; attribute float aAlpha; attribute float aSeed; attribute float aLang;
      uniform float uScale; uniform float uTime; uniform float uCam; uniform float uBoost;
      varying vec3 vColor; varying float vAlpha; varying float vRot; varying float vLang;
      void main() {
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        float depth = -mv.z;
        gl_PointSize = aSize * uBoost * uScale / depth;
        gl_Position = projectionMatrix * mv;
        float dim = clamp(1.12 - (depth - uCam) * 0.11, 0.35, 1.12);   // far side of the flower is dimmer
        float tw = 0.86 + 0.14 * sin(uTime * 1.5 + aSeed * 40.0);        // gentle twinkle
        vec3 base = aColor * dim * tw * 0.92;
        vColor = mix(base, vec3(1.0, 0.92, 0.97), 0.18);
        vAlpha = aAlpha * 0.48;
        vRot = (aSeed - 0.5) * 0.5;
        vLang = aLang;
      }`,
    fragmentShader: `
      #ifdef GL_FRAGMENT_PRECISION_HIGH
      precision highp float;
      #else
      precision mediump float;
      #endif
      uniform sampler2D uMap; uniform vec2 uGrid;
      varying vec3 vColor; varying float vAlpha; varying float vRot; varying float vLang;
      void main() {
        vec2 point = vec2(gl_PointCoord.x, 1.0 - gl_PointCoord.y) - 0.5;
        float cosine = cos(vRot), sine = sin(vRot);
        vec2 uvCell = vec2(cosine * point.x - sine * point.y, sine * point.x + cosine * point.y) + 0.5;
        float inside = step(0.0, uvCell.x) * step(uvCell.x, 1.0) * step(0.0, uvCell.y) * step(uvCell.y, 1.0);
        uvCell = clamp(uvCell, 0.0, 1.0);
        float index = floor(vLang + 0.5);
        float column = mod(index, uGrid.x), row = floor(index / uGrid.x);
        vec2 uv = vec2((column + uvCell.x) / uGrid.x, (uGrid.y - 1.0 - row + uvCell.y) / uGrid.y);
        float alpha = texture2D(uMap, uv).a * vAlpha * inside;
        if (alpha < 0.02) discard;
        gl_FragColor = vec4(vColor, alpha);
      }`,
    transparent: true, depthWrite: false, depthTest: false, blending: THREE.NormalBlending,
  });
  const points = new THREE.Points(geo, material);
  points.frustumCulled = false;
  spin.add(points);

  /* ---------- sizing ---------- */
  let zoom = 1, baseDistance = 20;
  function resize() {
    const w = window.innerWidth, h = window.innerHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h; camera.updateProjectionMatrix();
    const needH = 10.4, needW = 7.8;                              // world-space box the plant must fit in
    baseDistance = Math.max((needH / 2) / TAN, (needW / 2) / (TAN * camera.aspect));
    const distance = baseDistance / zoom;
    camera.position.set(0, 0, distance); camera.lookAt(0, 0, 0);
    material.uniforms.uCam.value = distance;
    material.uniforms.uScale.value = renderer.domElement.height / (2 * TAN);
    material.uniforms.uBoost.value = w < 600 ? 1.15 : 1.0;       // keep words legible on phones
  }
  window.addEventListener('resize', resize);
  resize();

  /* ---------- interaction ---------- */
  let mx = 0, my = 0, tx = 0, ty = 0, dragging = false, lastX = 0, spinOffset = 0;
  canvas.addEventListener('wheel', (e) => {
    e.preventDefault();
    zoom = clamp(zoom * Math.exp(-e.deltaY * 0.001), 0.7, 2.4);
    const distance = baseDistance / zoom;
    camera.position.set(0, 0, distance);
    camera.lookAt(0, 0, 0);
    material.uniforms.uCam.value = distance;
  }, { passive: false });
  window.addEventListener('pointermove', (e) => {
    tx = (e.clientX / window.innerWidth) * 2 - 1;
    ty = (e.clientY / window.innerHeight) * 2 - 1;
    if (dragging) { spinOffset += (e.clientX - lastX) * 0.008; lastX = e.clientX; }
  });
  canvas.addEventListener('pointerdown', (e) => { dragging = true; lastX = e.clientX; canvas.setPointerCapture(e.pointerId); });
  const endDrag = () => { dragging = false; };
  canvas.addEventListener('pointerup', endDrag);
  canvas.addEventListener('pointercancel', endDrag);

  /* ---------- per-frame particle update ---------- */
  const nL = LAYERS.length;
  const ca = new Float32Array(nL), ck = new Float32Array(nL), cw = new Float32Array(nL),
        cup = new Float32Array(nL), cl = new Float32Array(nL);

  function update(t) {
    const g = reduceMotion ? 1 : smooth(clamp(t / T_STEM));                 // stem growth
    const bud = reduceMotion ? 1 : smooth(clamp((t - T_BUD) / 1.2));        // bud fades in
    const b = reduceMotion ? 1 : clamp((t - T_BLOOM_START) / T_BLOOM);      // global bloom 0..1
    const breathe = 1 + (b >= 1 ? 0.012 * Math.sin(t * 1.1) : 0);

    for (let l = 0; l < nL; l++) {                                          // inner layers open first
      const L = LAYERS[l];
      const p = smooth(clamp((b - L.delay) / 0.54));
      ca[l] = lerp(0.06, L.ao, p);
      let k = lerp(0.55, L.ko, p); k = k >= 0 ? Math.max(k, 0.03) : Math.min(k, -0.03);
      ck[l] = k;
      cw[l] = lerp(0.35, 1, p);
      cup[l] = lerp(1.1, 0.6, p);
      cl[l] = L.L * lerp(0.9, 1, p);
    }
    const cp = smooth(clamp((b - 0.1) / 0.6));                              // stamen progress

    for (let i = 0; i < N; i++) {
      const i3 = i * 3;
      let x = 0, y = 0, z = 0, a = 1;
      switch (KIND[i]) {
        case 0: {                                                            // ---- petal
          const l = LAY[i], u = U[i], v = V[i];
          const al = ca[l], k = ck[l], Ln = cl[l];
          const sA = al + k * u;
          let rad = 0.06 + (Ln * (Math.cos(al) - Math.cos(sA))) / k;
          let yy = (Ln * (Math.sin(sA) - Math.sin(al))) / k;
          const w = WP[i] * cw[l];
          const tan = v * w;
          yy += cup[l] * v * v * w * 0.42;
          yy += Math.sin(u * 9 + SEED[i] * 6.28) * 0.03 * Math.abs(v) * u;    // soft ruffled rim
          const sway = Math.sin(t * 0.9 + PHI[i] * 2 + l * 1.3) * 0.04 * u * b;
          rad += sway; yy += sway * 0.6;
          const c = Math.cos(PHI[i]), s = Math.sin(PHI[i]);
          x = (rad * c - tan * s) * breathe; z = (rad * s + tan * c) * breathe; y = yy * breathe;
          a = bud;
          break;
        }
        case 1: {                                                            // ---- stamens
          const r = V[i] * (0.3 + 0.7 * cp), ang = U[i] + t * 0.05;
          x = Math.cos(ang) * r; z = Math.sin(ang) * r; y = J[i3 + 1] * (0.4 + 0.6 * cp);
          a = bud * cp;
          break;
        }
        case 2: {                                                            // ---- stem
          const s = U[i], p = stemPt(s);
          x = p[0] + J[i3]; y = p[1] + J[i3 + 1]; z = p[2] + J[i3 + 2];
          a = clamp((g - s) * 14);
          break;
        }
        default: {                                                           // ---- leaves
          const lf = LEAVES[LAY[i]], u = U[i], v = V[i];
          const lg = reduceMotion ? 1 : smooth(clamp((t - 1.2 - lf.s0 * 2) / 2.0));
          const base = stemPt(lf.s0);
          const dx = Math.cos(lf.ang), dz = Math.sin(lf.ang);
          const d = u * lf.len * lg;
          const w = 0.3 * Math.sin(Math.PI * Math.pow(u, 0.8)) * lg;
          const rise = lf.len * (0.55 * u - 0.7 * u * u) * lg;
          x = base[0] + dx * d - dz * v * w + J[i3];
          z = base[2] + dz * d + dx * v * w + J[i3 + 2];
          y = base[1] + rise + v * v * w * 0.4 + J[i3 + 1];
          a = lg * clamp((g - lf.s0) * 8);
        }
      }
      pos[i3] = x + (KIND[i] === 0 ? J[i3] : 0);
      pos[i3 + 1] = y + (KIND[i] === 0 ? J[i3 + 1] : 0);
      pos[i3 + 2] = z + (KIND[i] === 0 ? J[i3 + 2] : 0);
      alpha[i] = a;
    }
    posAttr.needsUpdate = true; alphaAttr.needsUpdate = true;
  }

  /* ---------- main loop ---------- */
  let t = 0, last = performance.now(), autoSpin = 0;
  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    t += dt;
    mx += (tx - mx) * 0.05; my += (ty - my) * 0.05;                   // smoothed pointer
    if (!reduceMotion) autoSpin += dt * (0.22 + 0.1 * (1 - clamp(t / T_END)));
    spin.rotation.y = autoSpin + spinOffset + mx * 0.6;
    tilt.rotation.x = 0.42 + my * 0.28;
    tilt.rotation.z = -mx * 0.05;
    material.uniforms.uTime.value = t;
    update(t);
    renderer.render(scene, camera);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
})();
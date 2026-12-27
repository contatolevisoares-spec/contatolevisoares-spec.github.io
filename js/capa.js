/* Capa em vidro (three.js). Placas grossas de vidro com o pôster impresso.
   Os cortes saem do centro da estrela, seguindo as pontas dela. Ao rolar, o vidro
   quebra, as artes aparecem atrás e a foto fica. Sem WebGL, entra a versão 2D.
   A biblioteca só é carregada depois que a página já apareceu. */
(async () => {
  if (APP.S.hero.versao === 'cartaz') return;
  const HERO = window.HERO, { reduce } = APP;
  const canvas = document.getElementById('gl'), ui = document.getElementById('heroUI'), me = document.getElementById('heroMe');
  const heroEl = document.getElementById('inicio'), cue = document.getElementById('cue');
  const cl = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));

  /* versão 2D: o pôster sobe e some, e o que está atrás aparece do mesmo jeito */
  function semVidro() {
    window.__gl = false; HERO.semWebGL(); const fb = document.getElementById('fallback');
    let alt = heroEl.offsetHeight; addEventListener('resize', () => { alt = heroEl.offsetHeight; anda.p = -1; });
    const anda = () => {
      requestAnimationFrame(anda); if (APP.aberta || scrollY > alt) return;
      const p = cl(scrollY / (alt - innerHeight)), q = cl(p / .6); if (anda.p === p) return; anda.p = p;
      fb.style.transform = `translateY(${-q * q * 110}%) rotate(${q * -5}deg)`; ui.style.opacity = Math.max(0, 1 - q * 3); ui.style.visibility = q > .34 ? 'hidden' : 'visible'; cue.style.opacity = Math.max(0, 1 - p * 6); HERO.atras(q, cl((p - .6) / .4));
    };
    requestAnimationFrame(anda);
  }
  /* no celular os cortes passavam por cima do texto e do botão: lá a capa é sempre a 2D */
  if (innerWidth < 760) return semVidro();
  let THREE;
  try {
    const teste = document.createElement('canvas'); if (!(teste.getContext('webgl2'))) throw new Error('sem WebGL2');
    await new Promise((ok, erro) => { const s = document.createElement('script'); s.src = 'js/three.min.js'; s.onload = ok; s.onerror = () => erro(new Error('three.js não carregou')); document.head.append(s); });
    THREE = window.THREE;
  } catch (e) { console.info('Capa em 2D:', e.message); return semVidro(); }
  let renderer;
  try { renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' }); } catch { return semVidro(); }
  window.__gl = true;
  await HERO.ready;

  /* cortes: ângulos (graus) alinhados com pontas da estrela */
  const CUTS = [-144, -108, -36, 0, 72, 108, 180];

  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.outputColorSpace = THREE.SRGBColorSpace; renderer.setClearColor(0x000000, 0);
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(30, 1, 1, 10000);
  const pmrem = new THREE.PMREMGenerator(renderer); scene.environment = pmrem.fromScene(new THREE.RoomEnvironment(), .04).texture; pmrem.dispose();
  const key = new THREE.DirectionalLight(0xdfe8ff, 1.3); key.position.set(-900, 1100, 1400); scene.add(key);
  const panel = new THREE.Group(); scene.add(panel);
  const shared = { uPointer: { value: new THREE.Vector3(1e5, 1e5, 0) }, uGlow: { value: 0 }, uS: { value: 1 } };
  function glassMat() {
    const m = new THREE.MeshPhysicalMaterial({ color: 0xe9e9e4, roughness: .32, metalness: 0, clearcoat: .7, clearcoatRoughness: .12, specularIntensity: .7, iridescence: .55, iridescenceIOR: 1.3, iridescenceThicknessRange: [250, 650], envMapIntensity: 1 });
    m.onBeforeCompile = sh => {
      Object.assign(sh.uniforms, shared);
      sh.vertexShader = 'varying vec3 vWP;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvWP=(modelMatrix*vec4(transformed,1.0)).xyz;');
      sh.fragmentShader = 'uniform vec3 uPointer;uniform float uGlow;uniform float uS;varying vec3 vWP;\n' + sh.fragmentShader.replace('#include <dithering_fragment>', '#include <dithering_fragment>\nfloat dg=distance(vWP.xy,uPointer.xy);gl_FragColor.rgb+=vec3(.0,.29,.93)*.22*exp(-1.6*pow(dg/(300.0*uS),2.0))*uGlow;');
    };
    m.customProgramCacheKey = () => 'glassGlow'; return m;
  }
  const artC = document.createElement('canvas'), tex = new THREE.CanvasTexture(artC);
  tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  const printMat = new THREE.MeshBasicMaterial({ map: tex, transparent: true, toneMapped: false, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 });
  const shards = CUTS.map((a, i) => {
    const g = new THREE.Group(), mat = glassMat(), glass = new THREE.Mesh(new THREE.BufferGeometry(), mat), print = new THREE.Mesh(new THREE.BufferGeometry(), printMat);
    glass.userData.i = i; g.add(glass, print); panel.add(g);
    return { g, mat, glass, print, i, ax: new THREE.Vector3(Math.random() * 2 - 1, Math.random() * 2 - 1, Math.random() * 2 - 1).normalize(), spin: 2 + Math.random() * 1.6, zv: 420 + Math.random() * 380, dist: 280 + Math.random() * 320, ph: Math.random() * 6.28, per: 10 + Math.random() * 10, cen: new THREE.Vector2(), lift: 0, vl: 0, rx: 0, vrx: 0, ry: 0, vry: 0, irid: .55, front: 0 };
  });
  function applyTheme() { const n = document.documentElement.dataset.mode === 'night'; shards.forEach(s => { s.mat.color.set(n ? 0x17171b : 0xe9e9e4); s.mat.roughness = n ? .36 : .3; }); scene.environmentIntensity = n ? .42 : .55; }
  applyTheme();

  let L, S = 1, W = 0, H = 0, nitidez = 1, sujo = true;
  const ponto = () => Math.min(devicePixelRatio || 1, L.small ? 1.5 : 2) * nitidez;
  function resize() {
    W = innerWidth; H = innerHeight; L = HERO.heroLayout(W, H);
    renderer.setPixelRatio(ponto()); renderer.setSize(W, H, false);
    camera.aspect = W / H; const dist = (H / 2) / Math.tan(THREE.MathUtils.degToRad(15)); camera.position.set(0, 0, dist); camera.near = dist / 20; camera.far = dist * 20; camera.updateProjectionMatrix();
    panel.position.set(0, H / 2 - (L.mtop + L.PH / 2), 0);
    S = L.small ? Math.max(L.PW, L.PH * 1.25) / 1730 : L.PW / 1730; shared.uS.value = S;
    drawTex(); build(performance.now(), true); sujo = true;
  }
  function drawTex() { const d = Math.min(2, Math.max(1.5, devicePixelRatio || 1)); artC.width = Math.ceil(L.PW * d); artC.height = Math.ceil(L.PH * d); const x = artC.getContext('2d'); x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, artC.width, artC.height); HERO.drawArt(x, L, d, false); tex.dispose(); tex.needsUpdate = true; sujo = true; }

  /* geometria das placas */
  function rayHit(cx, cy, a, w, h) { const dx = Math.cos(a), dy = Math.sin(a); let t = 1e9; if (dx > 1e-6) t = Math.min(t, (w - cx) / dx); if (dx < -1e-6) t = Math.min(t, -cx / dx); if (dy > 1e-6) t = Math.min(t, (h - cy) / dy); if (dy < -1e-6) t = Math.min(t, -cy / dy); return [cx + dx * t, cy + dy * t]; }
  function per(p, w, h) { const [x, y] = p, e = .5; if (y <= e) return x; if (x >= w - e) return w + y; if (y >= h - e) return w + h + (w - x); return 2 * w + h + (h - y); }
  function offsetConvex(P, d) { const n = P.length, ln = []; for (let i = 0; i < n; i++) { const a = P[i], b = P[(i + 1) % n], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1; ln.push([a[0] - dy / l * d, a[1] + dx / l * d, dx, dy]); } const out = []; for (let i = 0; i < n; i++) { const A = ln[(i - 1 + n) % n], Bq = ln[i], den = A[2] * Bq[3] - A[3] * Bq[2]; if (Math.abs(den) < 1e-9) { out.push([Bq[0], Bq[1]]); continue; } const t = ((Bq[0] - A[0]) * Bq[3] - (Bq[1] - A[1]) * Bq[2]) / den; out.push([A[0] + A[2] * t, A[1] + A[3] * t]); } return out; }
  function roundedShape(P, R) { const s = new THREE.Shape(), n = P.length, pts = []; for (let i = 0; i < n; i++) { const v = P[i], a = P[(i - 1 + n) % n], b = P[(i + 1) % n], la = Math.hypot(a[0] - v[0], a[1] - v[1]), lb = Math.hypot(b[0] - v[0], b[1] - v[1]), r = Math.min(R, la / 2.2, lb / 2.2); pts.push({ v, p1: [v[0] + (a[0] - v[0]) / la * r, v[1] + (a[1] - v[1]) / la * r], p2: [v[0] + (b[0] - v[0]) / lb * r, v[1] + (b[1] - v[1]) / lb * r] }); } s.moveTo(pts[0].p2[0], pts[0].p2[1]); for (let k = 1; k <= n; k++) { const q = pts[k % n]; s.lineTo(q.p1[0], q.p1[1]); s.quadraticCurveTo(q.v[0], q.v[1], q.p2[0], q.p2[1]); } return s; }
  let pointerPanel = null, lastBuild = 0, mexeu = 0;
  function build(t, force) {
    /* parado, o corte anda tão devagar que basta refazer de vez em quando */
    if (!force && t - lastBuild < (L.small ? 120 : t - mexeu < 500 ? 40 : 100)) return; lastBuild = t; if (reduce) t = 0;
    const { PW, PH } = L, st = L.star;
    let jx = st.cx + Math.sin(t / 7000) * PW * .006, jy = st.cy + Math.cos(t / 9000) * PH * .01;
    if (pointerPanel) { const dx = jx - pointerPanel[0], dy = jy - pointerPanel[1], d = Math.hypot(dx, dy), r = .6 * Math.max(PW, PH); if (d < r && d > 1) { const k = (1 - d / r) * .03 * PW; jx += dx / d * k; jy += dy / d * k; } }
    const angs = CUTS.map((a, i) => (a + Math.sin(t / (shards[i].per * 1000) + shards[i].ph) * 2.5) * Math.PI / 180);
    const hits = angs.map(a => rayHit(jx, jy, a, PW, PH)), P2 = 2 * (PW + PH), corners = [[0, 0, 0], [PW, 0, PW], [PW, PH, PW + PH], [0, PH, 2 * PW + PH]];
    const depth = 13 * S, bev = 2.6 * S, gap = 7 * S + bev, R = 20 * S;
    shards.forEach((sh, i) => {
      const a = hits[i], b = hits[(i + 1) % hits.length], pa = per(a, PW, PH); let pb = per(b, PW, PH); if (pb <= pa) pb += P2;
      let poly = [[jx, jy], a]; for (const k of [0, 1]) for (const c of corners) { const pc = c[2] + k * P2; if (pc > pa && pc < pb) poly.push([c[0], c[1]]); } poly.push(b);
      poly = poly.filter((q, j) => { const nq = poly[(j + 1) % poly.length]; return Math.hypot(q[0] - nq[0], q[1] - nq[1]) > 1; });
      let P = poly.map(q => [q[0] - PW / 2, PH / 2 - q[1]]); let area = 0; for (let j = 0; j < P.length; j++) { const p = P[j], q = P[(j + 1) % P.length]; area += p[0] * q[1] - q[0] * p[1]; } if (area < 0) P.reverse();
      P = offsetConvex(P, gap);
      const cx = P.reduce((s, q) => s + q[0], 0) / P.length, cy = P.reduce((s, q) => s + q[1], 0) / P.length; sh.cen.set(cx, cy);
      const shape = roundedShape(P.map(q => [q[0] - cx, q[1] - cy]), R);
      const eg = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: true, bevelThickness: bev, bevelSize: bev, bevelSegments: 3, curveSegments: L.small ? 3 : 5 });
      sh.glass.geometry.dispose(); sh.glass.geometry = eg;
      const pg = new THREE.ShapeGeometry(shape, L.small ? 3 : 5), pos = pg.attributes.position, uv = pg.attributes.uv;
      for (let j = 0; j < pos.count; j++) { const X = pos.getX(j) + cx, Y = pos.getY(j) + cy; uv.setXY(j, (X + PW / 2) / PW, (Y + PH / 2) / PH); } uv.needsUpdate = true;
      sh.print.geometry.dispose(); sh.print.geometry = pg; sh.print.position.z = depth + bev + .3; sh.front = depth + bev;
    });
  }

  /* interação */
  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2(), ptr = { x: 0, y: 0, in: false, touch: false };
  addEventListener('pointermove', e => { ptr.x = e.clientX; ptr.y = e.clientY; ptr.in = true; ptr.touch = e.pointerType === 'touch'; mexeu = performance.now(); }, { passive: true });
  document.addEventListener('pointerleave', () => ptr.in = false); addEventListener('blur', () => ptr.in = false);
  addEventListener('touchend', () => setTimeout(() => ptr.in = false, 500), { passive: true });
  let tiltX = 0, tiltY = 0, hovered = -1, glow = 0, prev = performance.now(); const introStart = performance.now() + 250;
  const easeIn = t => t * t * t, easeOutBack = t => { const c1 = 1.5, c3 = c1 + 1; return 1 + c3 * (t - 1) ** 3 + c1 * (t - 1) ** 2; };
  const q = new THREE.Quaternion(), qh = new THREE.Quaternion(), eul = new THREE.Euler(), v3 = new THREE.Vector3();
  function homography(w, h, d) {
    const adj = m => [m[4] * m[8] - m[5] * m[7], m[2] * m[7] - m[1] * m[8], m[1] * m[5] - m[2] * m[4], m[5] * m[6] - m[3] * m[8], m[0] * m[8] - m[2] * m[6], m[2] * m[3] - m[0] * m[5], m[3] * m[7] - m[4] * m[6], m[1] * m[6] - m[0] * m[7], m[0] * m[4] - m[1] * m[3]];
    const mm = (a, b) => { const c = []; for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) { let s = 0; for (let k = 0; k < 3; k++) s += a[3 * i + k] * b[3 * k + j]; c[3 * i + j] = s; } return c; };
    const mv = (m, v) => [m[0] * v[0] + m[1] * v[1] + m[2] * v[2], m[3] * v[0] + m[4] * v[1] + m[5] * v[2], m[6] * v[0] + m[7] * v[1] + m[8] * v[2]];
    const b2p = (x1, y1, x2, y2, x3, y3, x4, y4) => { const m = [x1, x2, x3, y1, y2, y3, 1, 1, 1], v = mv(adj(m), [x4, y4, 1]); return mm(m, [v[0], 0, 0, 0, v[1], 0, 0, 0, v[2]]); };
    const s = b2p(0, 0, w, 0, 0, h, w, h), dd = b2p(d[0][0], d[0][1], d[1][0], d[1][1], d[3][0], d[3][1], d[2][0], d[2][1]), t = mm(dd, adj(s)); for (let i = 0; i < 9; i++) t[i] /= t[8];
    return `matrix3d(${t[0]},${t[3]},0,${t[6]},${t[1]},${t[4]},0,${t[7]},0,0,1,0,${t[2]},${t[5]},0,${t[8]})`;
  }
  const project = (x, y, z) => { v3.set(x, y, z).applyMatrix4(panel.matrixWorld).project(camera); return [(v3.x + 1) / 2 * W, (1 - v3.y) / 2 * H]; };

  /* se o computador não acompanhar, a capa fica um pouco menos nítida em vez de travar */
  let soma = 0, quadros = 0;
  function vigia(ms) { if (ms > 250) return; soma += ms; if (++quadros < 40) return; const media = soma / quadros; soma = quadros = 0; if (media > 24 && nitidez > .5) { nitidez = Math.max(.5, nitidez * .75); renderer.setPixelRatio(ponto()); renderer.setSize(W, H, false); } }

  let altura = heroEl.offsetHeight, caiu = false, perdeu = false;
  function frame(t) {
    if (perdeu) return; requestAnimationFrame(frame);
    const ms = t - prev, dt = Math.min(.05, ms / 1000); prev = t;
    if (APP.aberta || document.hidden) return;
    const y = scrollY; if (y > altura + 50) return;
    const prog = cl(y / (altura - H)), shatter = cl(prog / .6), fim = shatter >= .9999;
    cue.style.opacity = Math.max(0, 1 - prog * 6); HERO.atras(shatter, cl((prog - .6) / .4));
    /* vidro no chão: nada mais para desenhar até a pessoa voltar */
    if (fim && caiu && !sujo) return;
    let tx = .8 * Math.PI / 180, ty = -1.2 * Math.PI / 180;
    if (ptr.in && !reduce && !ptr.touch) { const nx = ptr.x / W * 2 - 1, ny = ptr.y / H * 2 - 1; ty = (nx * 7 - 1.2) * Math.PI / 180; tx = (ny * 5.5 + .8) * Math.PI / 180; }
    else if (!reduce) { ty += Math.sin(t / 2600) * .03; tx += Math.cos(t / 3100) * .02; }
    const k = 1 - Math.exp(-dt / .3); tiltX += (tx - tiltX) * k; tiltY += (ty - tiltY) * k; panel.rotation.set(tiltX * (1 - shatter), tiltY * (1 - shatter), 0); panel.updateMatrixWorld();
    // placa sob o cursor
    hovered = -1; pointerPanel = null;
    if (ptr.in && shatter < .02 && !ptr.touch) {
      ndc.set(ptr.x / W * 2 - 1, -(ptr.y / H) * 2 + 1); ray.setFromCamera(ndc, camera);
      const hit = ray.intersectObjects(shards.map(s => s.glass), false)[0];
      if (hit) { hovered = hit.object.userData.i; shared.uPointer.value.copy(hit.point); const lp = panel.worldToLocal(hit.point.clone()); pointerPanel = [lp.x + L.PW / 2, L.PH / 2 - lp.y]; }
    }
    glow += ((hovered >= 0 ? 1 : 0) - glow) * .08; shared.uGlow.value = glow;
    if (shatter < .01) build(t, false);      // enquanto quebra, os cacos não mudam de forma
    shards.forEach((sh, i) => {
      const intro = reduce ? 0 : 1 - easeOutBack(cl((t - introStart - i * 30) / 720));
      const p = Math.max(easeIn(cl(shatter * 1.3 - i * .045)), Math.max(0, intro));
      const on = i === hovered; let trx = 0, try_ = 0;
      if (on) { const lp = panel.worldToLocal(shared.uPointer.value.clone()); try_ = cl((lp.x - sh.cen.x) / (L.PW * .25) * .24, -.24, .24); trx = cl(-(lp.y - sh.cen.y) / (L.PH * .25) * .24, -.24, .24); }
      const kk = 170, c = 19, d2 = Math.min(dt, .033);
      sh.vl += (kk * ((on ? 1 : 0) - sh.lift) - c * sh.vl) * d2; sh.lift += sh.vl * d2;
      sh.vrx += (kk * (trx - sh.rx) - c * sh.vrx) * d2; sh.rx += sh.vrx * d2; sh.vry += (kk * (try_ - sh.ry) - c * sh.vry) * d2; sh.ry += sh.vry * d2;
      sh.irid += ((on ? 1 : .55) - sh.irid) * .1; sh.mat.iridescence = sh.irid; sh.mat.envMapIntensity = 1 + (sh.irid - .55) / .45 * .9;
      const dx = sh.cen.x - (L.star.cx - L.PW / 2), dy = sh.cen.y - (L.PH / 2 - L.star.cy), d = Math.hypot(dx, dy) || 1;
      sh.g.position.set(sh.cen.x + dx / d * sh.dist * S * 1.7 * p, sh.cen.y + dy / d * sh.dist * S * 1.7 * p - 340 * S * 1.5 * p * p, sh.zv * S * 1.3 * p + sh.lift * 50 * S * (1 - p));
      eul.set(sh.rx * (1 - p), sh.ry * (1 - p), 0); qh.setFromEuler(eul); q.setFromAxisAngle(sh.ax, sh.spin * p); sh.g.quaternion.copy(q).multiply(qh);
      sh.g.visible = p < .995;
    });
    // textos na perspectiva do painel
    const zf = shards[0].front + 1;
    ui.style.transform = homography(L.PW, L.PH, [[-L.PW / 2, L.PH / 2], [L.PW / 2, L.PH / 2], [L.PW / 2, -L.PH / 2], [-L.PW / 2, -L.PH / 2]].map(([x, y2]) => project(x, y2, zf)));
    const introUI = reduce ? 1 : cl((t - introStart - 500) / 500);
    ui.style.opacity = (introUI * Math.max(0, 1 - shatter * 3)).toFixed(3); ui.style.visibility = shatter > .34 ? 'hidden' : 'visible';
    // a foto fica um pouco acima do vidro (o vidro quebra, você fica)
    const m = L.me, x0 = m.x - L.PW / 2, x1 = x0 + m.w, yT = L.PH / 2 - m.y, yB = yT - m.h, zm = zf + 40 * S;
    me.style.transform = homography(m.w, m.h, [project(x0, yT, zm), project(x1, yT, zm), project(x1, yB, zm), project(x0, yB, zm)]);
    renderer.render(scene, camera); caiu = fim; sujo = false; if (t - introStart > 1500) vigia(ms);
  }
  resize();
  let rz, larg = innerWidth; addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(() => { altura = heroEl.offsetHeight; if (innerWidth !== larg || !L.small) { larg = innerWidth; resize(); } }, 150); });
  addEventListener('themechange', () => { applyTheme(); drawTex(); });
  canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); perdeu = true; canvas.style.display = 'none'; semVidro(); }, { once: true });
  requestAnimationFrame(frame);
})();

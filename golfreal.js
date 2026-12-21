/* Penny Quest — REAL-GEOGRAPHY GOLF (v62 pilot)
   Holes built from measured data (USGS lidar terrain, OpenStreetMap course outlines) are drawn here with WebGL (three.js),
   and the game's physics reads the SAME data through the bridge in app.js (gSurf / g49E / gSlope).
   Every other hole keeps the classic renderer. Turn this off in the "Course data" panel during the hole. */
(function(){
'use strict';
const RG = window.PQReal = {};
const HOLES = {peb7: {course: 'pebble', src: 'peb7', file: 'golf/peb7.json'}};
const packs = {}, loading = {};
let THREEP = null;               // promise for three.js
let R = null;                    // renderer state (one WebGL context, reused)
const host = () => RG.host;

/* ---------- loading ---------- */
function loadThree(){
  if (window.THREE) return Promise.resolve(window.THREE);
  if (THREEP) return THREEP;
  THREEP = new Promise((res, rej) => { const s = document.createElement('script'); s.src = 'https://cdn.jsdelivr.net/npm/three@0.158.0/build/three.min.js';
    s.onload = () => window.THREE ? res(window.THREE) : rej(new Error('three.js missing')); s.onerror = () => rej(new Error('three.js failed to load')); document.head.appendChild(s); });
  return THREEP;
}
const b64 = s => { const b = atob(s), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return u; };
function decode(p){
  const d = p.dem, raw = b64(d.h), n = d.nx * d.ny, H = new Float32Array(n), dv = new DataView(raw.buffer);
  for (let i = 0; i < n; i++) H[i] = dv.getUint16(i * 2, true) / 1000 - 10;
  p._H = H; p._M = b64(d.mask); p._V = b64(d.veg);
  const hz = b64(p.horizon.h); p._hz = new Float32Array(hz.buffer.slice(0));
  p._feat = p.feats.map(f => { let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9; f.p.forEach(([x,y])=>{x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y)}); return Object.assign({bb:[x0,y0,x1,y1]}, f); });
  p._green = p._feat.find(f => f.t === 'green' && inPoly(p.green.c[0], p.green.c[1], f.p)) || p._feat.find(f => f.t === 'green');
  return p;
}
function loadPack(key){
  if (packs[key]) return Promise.resolve(packs[key]);
  if (loading[key]) return loading[key];
  loading[key] = Promise.all([fetch(HOLES[key].file).then(r => { if (!r.ok) throw new Error('pack ' + r.status); return r.json(); }), loadThree()])
    .then(([p]) => { packs[key] = decode(p); return packs[key]; })
    .catch(e => { console.warn('[real golf] unavailable, using classic view:', e.message); loading[key] = null; throw e; });
  return loading[key];
}

/* ---------- geometry helpers (hole frame: x right, y toward green, z up; yards) ---------- */
function inPoly(x, y, p){ let c = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++){ const [xi, yi] = p[i], [xj, yj] = p[j]; if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c; } return c; }
function distPoly(x, y, p){ let m = 1e9; for (let i = 0, j = p.length - 1; i < p.length; j = i++){ const [ax, ay] = p[j], [bx, by] = p[i], vx = bx - ax, vy = by - ay, L = vx * vx + vy * vy || 1, t = Math.max(0, Math.min(1, ((x - ax) * vx + (y - ay) * vy) / L)); m = Math.min(m, Math.hypot(ax + vx * t - x, ay + vy * t - y)); } return m; }
const inBB = (f, x, y, pad = 0) => x >= f.bb[0] - pad && x <= f.bb[2] + pad && y >= f.bb[1] - pad && y <= f.bb[3] + pad;
function cell(p, x, y){ const d = p.dem; return [(x - d.x0) / d.step, (y - d.y0) / d.step]; }
function elevP(p, x, y){
  const d = p.dem, [fx, fy] = cell(p, x, y);
  if (fx < 0 || fy < 0 || fx > d.nx - 1 || fy > d.ny - 1) return -2;
  const i = Math.min(d.nx - 2, Math.floor(fx)), j = Math.min(d.ny - 2, Math.floor(fy)), u = fx - i, v = fy - j, H = p._H, n = d.nx;
  return (H[j*n+i]*(1-u) + H[j*n+i+1]*u)*(1-v) + (H[(j+1)*n+i]*(1-u) + H[(j+1)*n+i+1]*u)*v;
}
function maskP(p, x, y){ const d = p.dem, [fx, fy] = cell(p, x, y), i = Math.round(fx), j = Math.round(fy); if (i < 0 || j < 0 || i >= d.nx || j >= d.ny) return 0; return p._M[j * d.nx + i]; }
function surfP(p, x, y){
  const G = p._green;
  if (G && inBB(G, x, y) && inPoly(x, y, G.p)) return 'green';
  for (const f of p._feat) if (f.t === 'bunker' && inBB(f, x, y) && inPoly(x, y, f.p)) return 'sand';
  const m = maskP(p, x, y); if (m !== 1) return 'water';
  if (Math.hypot(x, y) < 6) return 'tee';
  for (const f of p._feat) if (f.t === 'tee' && inBB(f, x, y) && inPoly(x, y, f.p)) return 'tee';
  if (G && inBB(G, x, y, 2) && distPoly(x, y, G.p) < 1.6) return 'fringe';
  for (const f of p._feat) if (f.t === 'green' && f !== G && inBB(f, x, y) && inPoly(x, y, f.p)) return 'fringe';
  for (const f of p._feat) if (f.t === 'fairway' && inBB(f, x, y) && inPoly(x, y, f.p)) return 'fairway';
  return 'rough';
}

/* ---------- bridge API used by app.js ---------- */
RG.enabled = () => { const h = host(); return !!(h && !(h.S && h.S.golfClassic)); };
RG.keyFor = (GF) => { for (const k in HOLES){ const H = HOLES[k]; if (GF && GF.ck === H.course && GF.h && (GF.h.src === H.src || (GF.h._real && GF.h._real.id === k))) return k; } return null; };
RG.active = () => { const h = host(), GF = h && h.GF; return !!(GF && GF.h && GF.h._real && R && R.ok); };
RG.elev = (x, y) => elevP(host().GF.h._real, x, y);
RG.surf = (x, y) => surfP(host().GF.h._real, x, y);
RG.slope = (x, y) => { const p = host().GF.h._real, e = .6; return [(elevP(p, x + e, y) - elevP(p, x - e, y)) / (2 * e), (elevP(p, x, y + e) - elevP(p, x, y - e)) / (2 * e)]; };

/* Called by the app after every golfHole(): swap in the real hole if this is one, preload the course's real holes. */
RG.prepare = function(GF){
  const h = host(); if (!GF || !h) return;
  if (GF.ck === 'pebble') loadPack('peb7').catch(() => {});      // preload while the earlier holes are played
  const key = RG.keyFor(GF); if (!key || !RG.enabled()) return;
  const apply = (p) => {
    const G2 = h.GF; if (!G2 || G2 !== GF || RG.keyFor(G2) !== key || G2.strokes > 0 || G2.h._real) return;
    if (!ensureRenderer()) return;
    const orig = G2.h, gp = p._green.p; let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; gp.forEach(([x, y]) => { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); });
    const cx = p.pin[0], cy = p.pin[1];
    G2.h = Object.assign({}, orig, {
      _real: p, _orig: orig,
      gr: [cx, cy, Math.max(3, (x1 - x0) / 2), Math.max(3, (y1 - y0) / 2)], pin: null, sl: [0, 0], gc: [],
      tr: p.trees.filter(t => t[2] > 3).map(t => [t[0], t[1], Math.max(1.5, t[3] * .8), 'cypress']),
      bk: [], sa: [], wa: [], ld: [], fws: [], az: [], el: null, island: false, bridge: null
    });
    G2.ball = [0, 0]; G2.aimA = h.aimToPin(); G2.club = h.autoClub(); G2.pm = null; G2.camSnap = 1;
    buildScene(p); addInfoButton(); bindTap(); h.upd();
  };
  if (packs[key]) apply(packs[key]); else loadPack(key).then(apply).catch(() => {});
};

/* ---------- renderer ---------- */
function ensureRenderer(){
  if (R) return R.ok;
  R = {ok: false};
  try {
    const T = window.THREE; if (!T) return false;
    const cv = document.createElement('canvas');
    const r = new T.WebGLRenderer({canvas: cv, antialias: true, preserveDrawingBuffer: true, powerPreference: 'high-performance'});
    r.shadowMap.enabled = true; r.shadowMap.type = T.PCFSoftShadowMap;
    r.outputColorSpace = T.SRGBColorSpace; r.toneMapping = T.NoToneMapping;   /* Penny Quest look: flat, bright colour */
    Object.assign(R, {ok: true, T, r, cv, cam: new T.PerspectiveCamera(30, 1, .3, 60000), key: null});
  } catch (e) { console.warn('[real golf] WebGL unavailable, classic view kept', e); R.ok = false; }
  return R.ok;
}

const SUN = {azDeg: 232, elDeg: 30};
/* CARTOON STYLE (matches the rest of Penny Quest: bright flat colour, ink outlines, chunky light bands) */
function toonRamp(){ if (R.ramp) return R.ramp; const T = R.T, t = new T.DataTexture(new Uint8Array([120,120,120,255, 200,200,200,255, 255,255,255,255]), 3, 1); t.minFilter = t.magFilter = T.NearestFilter; t.generateMipmaps = false; t.needsUpdate = true; return R.ramp = t; }
const toon = (o) => new R.T.MeshToonMaterial(Object.assign({gradientMap: toonRamp()}, o));   /* afternoon light: an artistic choice, not data */
function sunVec(p){ const r = (SUN.azDeg - p.frame.azDeg) * Math.PI / 180, e = SUN.elDeg * Math.PI / 180; return [Math.sin(r) * Math.cos(e), Math.sin(e), -Math.cos(r) * Math.cos(e)]; }
const W3 = (x, y, z) => [x, z, -y];   // hole (x,y,z) -> three (x,y,z)

function buildScene(p){
  if (R.key === p.id) return;
  const T = R.T, S = new T.Scene(), d = p.dem, sea = p.sea;
  R.scene = S; R.key = p.id; R.p = p;
  const sk = (host().GF && host().GF.c && host().GF.c.sky) || ['#5aa6ee', '#cfe9ff'], skyTop = new T.Color(sk[0]), skyMid = new T.Color(sk[Math.floor((sk.length - 1) / 2)]), skyHor = new T.Color(sk[sk.length - 1]);
  S.fog = new T.Fog(skyHor, 900, 14000);
  /* sky dome */
  const sky = new T.Mesh(new T.SphereGeometry(50000, 32, 16), new T.ShaderMaterial({side: T.BackSide, depthWrite: false, fog: false,
    uniforms: {top: {value: skyTop}, mid: {value: skyMid}, hor: {value: skyHor}, sun: {value: new T.Vector3(...sunVec(p)).normalize()}},
    vertexShader: 'varying vec3 vD;void main(){vD=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: 'uniform vec3 top,mid,hor,sun;varying vec3 vD;void main(){float h=max(vD.y,0.);vec3 c=h<.18?mix(hor,mid,h/.18):mix(mid,top,min(1.,(h-.18)/.5));vec3 sd=normalize(vec3(sun.x,.05,sun.z));float s=max(dot(vD,sd),0.);c=mix(c,vec3(1.,.97,.85),step(.9994,s));c+=vec3(1.,.85,.6)*pow(s,40.)*.35;gl_FragColor=vec4(c,1.);}'}));
  S.add(clouds(p));
  sky.renderOrder = -1; S.add(sky); R.sky = sky;
  /* light */
  const sv = sunVec(p), sl = new T.DirectionalLight(0xffe6c4, 2.1);
  const mid = [p.pin[0] * .5, p.pin[1] * .5];
  sl.position.set(...W3(mid[0] + sv[0] * 400, mid[1] - sv[2] * 400, 20 + sv[1] * 400)); sl.target.position.set(...W3(mid[0], mid[1], 15));
  sl.castShadow = true; sl.shadow.mapSize.set(2048, 2048); const sc = sl.shadow.camera; sc.left = -130; sc.right = 130; sc.top = 130; sc.bottom = -130; sc.near = 50; sc.far = 1200; sl.shadow.bias = -.0006; sl.shadow.normalBias = .4;
  S.add(sl, sl.target); S.add(new T.HemisphereLight(0xd8e8ff, 0x6a7a4a, 1.25));
  /* terrain */
  const geo = new T.PlaneGeometry((d.nx - 1) * d.step, (d.ny - 1) * d.step, d.nx - 1, d.ny - 1); geo.rotateX(-Math.PI / 2);
  const pos = geo.attributes.position;
  for (let j = 0; j < d.ny; j++) for (let i = 0; i < d.nx; i++){
    const k = j * d.nx + i, x = d.x0 + i * d.step, y = d.y0 + (d.ny - 1 - j) * d.step;   /* plane rows run far -> near */
    pos.setXYZ(k, x, p._H[(d.ny - 1 - j) * d.nx + i], -y);
  }
  geo.computeVertexNormals();
  const uvs = geo.attributes.uv; for (let k = 0; k < uvs.count; k++){ const x = pos.getX(k), y = -pos.getZ(k); uvs.setXY(k, (x - d.x0) / ((d.nx - 1) * d.step), (y - d.y0) / ((d.ny - 1) * d.step)); }
  const tex = new T.CanvasTexture(paintGround(p)); tex.colorSpace = T.SRGBColorSpace; tex.anisotropy = R.r.capabilities.getMaxAnisotropy(); tex.flipY = false;
  const mat = toon({map: tex});
  mat.onBeforeCompile = sh => {   /* fine grain so close-ups are not blurry: world-space noise, purely visual */
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWp;').replace('#include <worldpos_vertex>', '#include <worldpos_vertex>\nvWp=(modelMatrix*vec4(transformed,1.)).xyz;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vWp;float hh(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hh(i),hh(i+vec2(1,0)),f.x),mix(hh(i+vec2(0,1)),hh(i+vec2(1,1)),f.x),f.y);}')
      .replace('#include <map_fragment>', '#include <map_fragment>\nfloat gN=vn(vWp.xz*7.)*.55+vn(vWp.xz*23.)*.3+vn(vWp.xz*1.3)*.15;diffuseColor.rgb*=.95+.1*gN;');
  };
  const ground = new T.Mesh(geo, mat); ground.receiveShadow = true; ground.castShadow = true; S.add(ground); R.ground = ground;
  /* distant real terrain (coarse) */
  S.add(horizonMesh(p));
  /* sea */
  S.add(seaMesh(p));
  /* vegetation measured by lidar */
  S.add(vegetation(p));
  /* flag + cup */
  const pin = p.pin, pz = elevP(p, pin[0], pin[1]), g = new T.Group();
  const pole = new T.Mesh(new T.CylinderGeometry(.03, .03, 2.4, 8), toon({color: 0xffffff})); pole.position.set(...W3(pin[0], pin[1], pz + 1.2)); pole.castShadow = true;
  const flagGeo = new T.PlaneGeometry(.9, .6, 8, 2); flagGeo.translate(.45, 0, 0);
  const flag = new T.Mesh(flagGeo, toon({color: 0xe5484d, side: T.DoubleSide})); flag.position.set(...W3(pin[0], pin[1], pz + 2.1)); flag.castShadow = true;
  const cup = new T.Mesh(new T.CircleGeometry(.13, 20), new T.MeshBasicMaterial({color: 0x111111})); cup.rotation.x = -Math.PI / 2; cup.position.set(...W3(pin[0], pin[1], pz + .02));
  g.add(pole, flag, cup); S.add(g); R.flag = flag; R.flagBase = flagGeo.attributes.position.array.slice(0);
}

function clouds(p){
  const T = R.T, g = new T.Group(), sunset = (host().GF.c.sky || []).length > 2, mk = (k) => {
    const cv = document.createElement('canvas'); cv.width = 512; cv.height = 220; const c = cv.getContext('2d'), rnd = (i) => { const v = Math.sin(i * 91.7 + k * 13.3) * 43758.5; return v - Math.floor(v); };
    const puffs = []; for (let i = 0; i < 7; i++) puffs.push([90 + i * 55 + rnd(i) * 30, 140 - Math.sin(i / 6 * Math.PI) * (40 + rnd(i + 9) * 30), 42 + Math.sin(i / 6 * Math.PI) * 36 + rnd(i + 3) * 14]);
    c.fillStyle = sunset ? '#e9b9a4' : '#d6e6f5'; puffs.forEach(([x, y, r]) => { c.beginPath(); c.arc(x, y + 10, r, 0, 7); c.fill(); });
    c.fillStyle = sunset ? '#fff1e2' : '#ffffff'; puffs.forEach(([x, y, r]) => { c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); });
    const t = new T.CanvasTexture(cv); t.colorSpace = T.SRGBColorSpace; return t; };
  const tex = [0, 1, 2, 3].map(mk);
  for (let i = 0; i < 14; i++){
    const a = i / 14 * 6.283 + Math.sin(i * 3.1) * .3, d = 2600 + (i % 4) * 900, sp = new T.Sprite(new T.SpriteMaterial({map: tex[i % 4], fog: false, transparent: true, depthWrite: false}));
    sp.position.set(Math.sin(a) * d, 260 + (i % 3) * 140 + d * .05, -Math.cos(a) * d + p.pin[1] * -.5); const w = 520 + (i % 5) * 160; sp.scale.set(w, w * .43, 1); g.add(sp);
  }
  return g;
}

/* the ground picture: one texel grid over the measured area; same polygons the physics uses */
function paintGround(p){
  const game=host().GF, scenic=game && (game.relax || window.__gbRelax || !game.speed);
  const d = p.dem, PX = 5, Wc = (d.nx - 1) * PX, Hc = (d.ny - 1) * PX;
  const base = document.createElement('canvas'); base.width = d.nx; base.height = d.ny;
  const bc = base.getContext('2d'), im = bc.createImageData(d.nx, d.ny), H = p._H;
  const rnd = (i) => { const s = Math.sin(i * 12.9898) * 43758.5453; return s - Math.floor(s); };
  for (let j = 0; j < d.ny; j++) for (let i = 0; i < d.nx; i++){
    const k = j * d.nx + i, m = p._M[k], z = H[k];
    const gx = (H[j*d.nx+Math.min(d.nx-1,i+1)] - H[j*d.nx+Math.max(0,i-1)]) / 2, gy = (H[Math.min(d.ny-1,j+1)*d.nx+i] - H[Math.max(0,j-1)*d.nx+i]) / 2, st = Math.hypot(gx, gy), veg = p._V[k] / 10, n = rnd(k);
    let c;
    if (m === 0) c = z < p.sea - 1.2 ? [40, 110, 160] : [236, 214, 160];                  /* sea floor: dark; tidal sand */
    else if (m === 2) c = [122, 108, 104];                                                  /* rocks in the sea */
    else if (st > .75) c = (Math.floor(z * 1.4) % 2) ? [128, 114, 98] : [112, 100, 88];   /* cliff: warm cartoon strata */                     /* cliff face: bare sandstone/soil */
    else if (z < p.sea + 1.2) c = [240, 220, 170];                                         /* beach / rock shelf */
    else if (veg > .4) c = [62 + n * 10, 142 + n * 12, 70];                                /* coastal scrub and ice plant (species estimated) */
    else c = [92 + n * 8, 168 + n * 10, 78];                                     /* native rough */
    if (m === 1 && st > .45 && st <= .75) c = c.map((v, q) => v * .6 + [120, 108, 94][q] * .4);
    im.data.set([c[0], c[1], c[2], 255], k * 4);
  }
  bc.putImageData(im, 0, 0);
  const cv = document.createElement('canvas'); cv.width = Wc; cv.height = Hc; const c = cv.getContext('2d');
  c.imageSmoothingEnabled = true; c.drawImage(base, 0, 0, Wc, Hc);
  const X = x => (x - d.x0) * PX, Y = y => (y - d.y0) * PX;
  const path = pts => { c.beginPath(); pts.forEach(([x, y], i) => i ? c.lineTo(X(x), Y(y)) : c.moveTo(X(x), Y(y))); c.closePath(); };
  const stripes = (pts, a, b, w) => { c.save(); path(pts); c.clip(); for (let y = d.y0; y < d.y0 + d.ny; y += w * 2){ c.fillStyle = b; c.fillRect(0, Y(y), Wc, w * PX); } c.restore(); };
  const F = p._feat, by = t => F.filter(f => f.t === t);
  const INK = 'rgba(29,60,34,.8)', ink = (pts, w) => { path(pts); c.lineJoin = 'round'; c.lineWidth = w * PX; c.strokeStyle = INK; c.stroke(); };
  by('rough').forEach(f => { path(f.p); c.fillStyle = 'rgba(100,176,84,.5)'; c.fill(); });
  by('fairway').forEach(f => { path(f.p); c.fillStyle = (scenic?'#5f994e':'#7fcb67'); c.fill(); stripes(f.p, '', (scenic?'#6ca456':'#8ad372'), 6); ink(f.p, .25); });
  by('tee').forEach(f => { path(f.p); c.fillStyle = (scenic?'#77a852':'#86d06a'); c.fill(); stripes(f.p, '', (scenic?'#82b35a':'#93da78'), 1.5); ink(f.p, .2); });
  by('green').forEach(f => { path(f.p); c.lineJoin = 'round'; c.lineWidth = 3.2 * PX; c.strokeStyle = (scenic?'#62953d':'#66b24f'); c.stroke(); });
  by('green').forEach(f => { path(f.p); c.fillStyle = (scenic?'#91af56':'#93dc74'); c.fill(); stripes(f.p, '', (scenic?'#99b85c':'#a0e683'), 1.2); ink(f.p, .22); });
  by('bunker').forEach(f => { path(f.p); c.lineJoin = 'round'; c.lineWidth = 1.2 * PX; c.strokeStyle = (scenic?'#46643a':'#3e7a33'); c.stroke(); c.lineWidth = .35 * PX; c.strokeStyle = INK; c.stroke(); c.fillStyle = (scenic?'#fbf7eb':'#f6e9bd'); c.fill();
    c.save(); path(f.p); c.clip(); const g = c.createLinearGradient(0, Y(f.bb[1]), 0, Y(f.bb[3])); g.addColorStop(0, 'rgba(200,160,90,.35)'); g.addColorStop(.45, 'rgba(200,160,90,0)'); g.addColorStop(1, 'rgba(255,255,255,.25)'); c.fillStyle = g; c.fillRect(X(f.bb[0]), Y(f.bb[1]), X(f.bb[2]) - X(f.bb[0]), Y(f.bb[3]) - Y(f.bb[1]));
    c.strokeStyle = 'rgba(190,160,110,.3)'; c.lineWidth = 1; for (let k = f.bb[1]; k < f.bb[3]; k += .5){ c.beginPath(); c.moveTo(X(f.bb[0]), Y(k)); c.lineTo(X(f.bb[2]), Y(k + .3)); c.stroke(); } c.restore(); });
  return cv;
}

function horizonMesh(p){
  const T = R.T, n = p.horizon.n, span = p.horizon.span_m, st = span / (n - 1), YD = p.frame.yd, az = p.frame.azDeg * Math.PI / 180, te = p.frame.teeE, tn = p.frame.teeN;
  const geo = new T.BufferGeometry(), P = [], C = [], I = [], d = p.dem;
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++){
    const e = -span / 2 + i * st - te, nn = span / 2 - j * st - tn;
    const x = (e * Math.cos(az) - nn * Math.sin(az)) / YD, y = (e * Math.sin(az) + nn * Math.cos(az)) / YD;
    let z = p._hz[j * n + i] / YD;
    const inside = x > d.x0 - 30 && x < d.x0 + d.nx + 30 && y > d.y0 - 30 && y < d.y0 + d.ny + 30;
    if (inside || p._hz[j * n + i] < 3) z = Math.min(z, -6);   /* tiles store the bay as a ~1.2 m water surface: anything under 3 m is sea */                 /* the measured lidar mesh owns this area; sea floor elsewhere */
    P.push(...W3(x, y, z));
    const t = Math.min(1, Math.max(0, z / 500)); C.push(.42 + t * .18, .62 - t * .08, .40 + t * .06);
  }
  for (let j = 0; j < n - 1; j++) for (let i = 0; i < n - 1; i++){ const a = j * n + i; I.push(a, a + n, a + 1, a + 1, a + n, a + n + 1); }
  geo.setAttribute('position', new T.Float32BufferAttribute(P, 3)); geo.setAttribute('color', new T.Float32BufferAttribute(C, 3)); geo.setIndex(I); geo.computeVertexNormals();
  return new T.Mesh(geo, toon({vertexColors: true, side: T.DoubleSide}));
}

function seaMesh(p){
  const T = R.T, d = p.dem, cv = document.createElement('canvas'); cv.width = d.nx; cv.height = d.ny;
  const c = cv.getContext('2d'), im = c.createImageData(d.nx, d.ny);
  for (let k = 0; k < d.nx * d.ny; k++){ const dep = Math.max(0, Math.min(1, (p.sea - p._H[k]) / 4)); im.data.set([dep * 255, 0, 0, 255], k * 4); }
  c.putImageData(im, 0, 0); const dt = new T.CanvasTexture(cv); dt.flipY = false; dt.minFilter = T.LinearFilter;
  const geo = new T.PlaneGeometry(60000, 60000, 1, 1); geo.rotateX(-Math.PI / 2);
  const sv = sunVec(p), m = new T.ShaderMaterial({transparent: true, fog: true, depthWrite: false,
    uniforms: Object.assign(T.UniformsUtils.clone(T.UniformsLib.fog), {t: {value: 0}, dep: {value: dt}, reg: {value: new T.Vector4(d.x0, d.y0, d.nx - 1, d.ny - 1)}, sun: {value: new T.Vector3(...sv).normalize()},
      deep: {value: new T.Color('#1f6fc0')}, mid: {value: new T.Color('#2f9fd8')}, shal: {value: new T.Color('#62d6df')}, skyc: {value: new T.Color('#bfe3ff')}}),
    vertexShader: '#include <fog_pars_vertex>\nvarying vec3 vW;void main(){vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;vec4 mvPosition=viewMatrix*w;gl_Position=projectionMatrix*mvPosition;\n#include <fog_vertex>\n}',
    fragmentShader: `#include <fog_pars_fragment>
uniform float t;uniform sampler2D dep;uniform vec4 reg;uniform vec3 sun,deep,mid,shal,skyc;varying vec3 vW;
float hh(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hh(i),hh(i+vec2(1,0)),f.x),mix(hh(i+vec2(0,1)),hh(i+vec2(1,1)),f.x),f.y);}
void main(){vec2 hp=vec2(vW.x,-vW.z);vec2 uv=(hp-reg.xy)/reg.zw;float dd=1.;
 if(uv.x>0.&&uv.x<1.&&uv.y>0.&&uv.y<1.){dd=texture2D(dep,uv).r;}
 vec2 q=hp*.35;float w1=vn(q+vec2(t*.35,t*.2)),w2=vn(q*2.3-vec2(t*.5,-t*.3)),w3=vn(hp*1.9+t*.8);
 vec3 n=normalize(vec3((w1-.5)*.35+(w2-.5)*.22+(w3-.5)*.12,1.,(w2-.5)*.3+(w1-.5)*.18));
 vec3 v=normalize(cameraPosition-vW);float fr=pow(1.-max(dot(n,v),0.),4.);
 vec3 col=dd<.12?shal:(dd<.45?mid:deep);
 col=mix(col,skyc,step(.35,fr)*.25);
 float dash=step(.985,vn(vec2(hp.x*.45,hp.y*2.6)+vec2(t*.6,0.)))*step(.55,w2);col=mix(col,vec3(1.),dash*.9);
 float sp=step(.92,pow(max(dot(reflect(-sun,n),v),0.),60.));col=mix(col,vec3(1.,.98,.9),sp*.8);
 float ring=step(.5,sin(dd*55.-t*2.4+w1*4.))*(1.-step(.16,dd));float fo=max(1.-step(.04,dd),ring*step(.45,vn(hp*.8+t*.25)));
 col=mix(col,vec3(1.),fo);
 float a=dd<.04?.98:mix(.8,.97,step(.12,dd));gl_FragColor=vec4(col,a);
 #include <fog_fragment>
}`});
  const sea = new T.Mesh(geo, m); sea.position.y = p.sea; sea.renderOrder = 2; R.seaMat = m; return sea;
}

function vegetation(p){
  const T = R.T, g = new T.Group(), list = p.trees; if (!list.length) return g;
  const blob = new T.IcosahedronGeometry(1, 1); const pa = blob.attributes.position; for (let i = 0; i < pa.count; i++){ const y = pa.getY(i); pa.setY(i, y * .45); } blob.computeVertexNormals();
  const can = new T.InstancedMesh(blob, toon({color: 0xffffff}), list.length * 3);
  const shell = new T.InstancedMesh(blob.clone().scale(1.09, 1.12, 1.09), new T.MeshBasicMaterial({color: 0x1d3c22, side: T.BackSide}), list.length * 3);
  const trunk = new T.InstancedMesh(new T.CylinderGeometry(.12, .22, 1, 6), toon({color: 0x7a4f2e}), list.length);
  can.castShadow = trunk.castShadow = true; can.receiveShadow = true;
  const M = new T.Matrix4(), Q = new T.Quaternion(), V = new T.Vector3(), Sc = new T.Vector3(), col = new T.Color();
  let ci = 0;
  list.forEach((t, i) => {
    const [x, y, h, r] = t, z = elevP(p, x, y), seed = Math.abs(Math.sin(x * 12.3 + y * 7.1));
    const tall = h > 3;   /* cypress-like canopy for trees, low mound for shrubs: shape is estimated, size/position measured */
    M.compose(V.set(...W3(x, y, z + h * .4)), Q.identity(), Sc.set(tall ? .7 : .15, h * .8, tall ? .7 : .15)); trunk.setMatrixAt(i, M);
    for (let k = 0; k < 3; k++){
      const a = seed * 6 + k * 2.1, off = r * .35, rr = Math.max(.8, r * (k ? .7 : 1)), hh = tall ? h * (.75 + k * .12) : h * .55;
      Q.setFromAxisAngle(V.set(0, 1, 0), a);
      M.compose(V.set(...W3(x + Math.cos(a) * off * (k ? 1 : 0), y + Math.sin(a) * off * (k ? 1 : 0), z + hh)), Q, Sc.set(rr, Math.max(.6, tall ? h * .38 : h * .6), rr * .9));
      can.setMatrixAt(ci, M); shell.setMatrixAt(ci, M); can.setColorAt(ci, col.setHSL(.3 + seed * .04, .55, .32 + k * .05)); ci++;
    }
  });
  can.count = shell.count = ci; g.add(trunk, shell, can); return g;
}

/* ---------- per-frame draw ---------- */
function camFrom(GF, p, putt){
  const T = R.T, cam = R.cam;
  if (putt){
    /* the camera is set while lining up the putt and then stays put, so the ball is seen rolling to the hole (it used to ride along on top of the ball) */
    if (GF.state === 'aim' || !R._pc){
      const b = host().ballNow(), A = GF.aimA, dx = Math.sin(A), dy = Math.cos(A), pin = p.pin, dist = Math.hypot(pin[0] - b[0], pin[1] - b[1]);
      const back = 4.2 + Math.min(5, dist * .18), hgt = 2.1 + Math.min(3.6, dist * .12);
      const cx = b[0] - dx * back, cy = b[1] - dy * back, cz = Math.max(elevP(p, cx, cy), elevP(p, b[0], b[1])) + hgt;
      const L = Math.max(1.5, Math.min(dist * .55, 9)), lx = b[0] + dx * L, ly = b[1] + dy * L;
      R._pc = [cx, cy, cz, lx, ly, elevP(p, lx, ly)];
    }
    const q = R._pc; cam.position.set(...W3(q[0], q[1], q[2])); cam.lookAt(...W3(q[3], q[4], q[5]));
    return;
  }
  R._pc = null;
  const C = GF.cam || {x: GF.ball[0] - Math.sin(GF.aimA) * 9, y: GF.ball[1] - Math.cos(GF.aimA) * 9, h: 2.7, a: GF.aimA};
  const B = host().ballPos(), dx = Math.sin(C.a), dy = Math.cos(C.a);
  let z = Math.max(elevP(p, C.x, C.y), GF.state === 'intro' ? -9 : elevP(p, GF.ball[0], GF.ball[1])) + C.h;   /* behind an elevated tee the ground drops away */
  for (let k = 1; k <= 6; k++){ const t = k / 6, x = C.x + (B[0] - C.x) * t, y = C.y + (B[1] - C.y) * t; z = Math.max(z, elevP(p, x, y) + .9 * (1 - t) + .6); }  /* never inside a cliff */
  const pitch = Math.atan(.2 / .95);
  cam.position.set(...W3(C.x, C.y, z));
  cam.lookAt(...W3(C.x + dx * 100, C.y + dy * 100, z - Math.tan(pitch) * 100));
}
function proj(x, y, z){
  const v = new R.T.Vector3(...W3(x, y, z)), cam = R.cam, rel = v.clone().sub(cam.position), fwd = new R.T.Vector3(); cam.getWorldDirection(fwd);
  const dep = rel.dot(fwd); if (dep < .3) return null;
  v.project(cam); return [(v.x + 1) / 2 * R.W, (1 - v.y) / 2 * R.H, dep];
}
function ballWorld(p){
  const h = host(), GF = h.GF, B = h.ballPos();
  if (GF.state === 'flying' && GF.flight){ const f = GF.flight, t = Math.min(1, f.t), a = elevP(p, f.a[0], f.a[1]), b = elevP(p, f.b[0], f.b[1]); return [B[0], B[1], a + (b - a) * t + B[2]]; }
  return [B[0], B[1], elevP(p, B[0], B[1]) + (B[2] || 0)];
}

RG.draw = function(putt){
  const h = host(), GF = h.GF, p = GF.h._real, T = R.T;
  const cv = document.getElementById('gcv'); if (!cv) return;
  const W = cv.clientWidth, H = cv.clientHeight, dpr = Math.min(2, devicePixelRatio || 1); if (W < 10 || H < 10) return;
  if (cv.width !== W * dpr || cv.height !== H * dpr){ cv.width = W * dpr; cv.height = H * dpr; }
  if (R.W !== W || R.H !== H || R.dpr !== dpr){ R.r.setPixelRatio(dpr); R.r.setSize(W, H, false); R.W = W; R.H = H; R.dpr = dpr; }
  const now = performance.now() / 1000; buildScene(p);
  const F = W * .95; R.cam.fov = 2 * Math.atan((H / 2) / F) * 180 / Math.PI; R.cam.aspect = W / H; R.cam.updateProjectionMatrix();
  camFrom(GF, p, putt); R.cam.updateMatrixWorld();
  if (R.seaMat) R.seaMat.uniforms.t.value = now;
  if (R.flag){ const a = R.flag.geometry.attributes.position, b = R.flagBase, ws = GF.wind ? Math.min(1, GF.wind.s / 15) : .5; for (let i = 0; i < a.count; i++){ const x = b[i * 3]; a.setZ(i, Math.sin(x * 5 - now * 7) * .08 * x * (0.4 + ws)); } a.needsUpdate = true;
    R.flag.rotation.y = (GF.wind ? GF.wind.a : 0) - Math.PI / 2; }
  R.r.render(R.scene, R.cam);
  const c = cv.getContext('2d'); c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, W, H); c.drawImage(R.cv, 0, 0, W, H);
  overlay(c, W, H, F, p, putt, now);
};

function overlay(c, W, H, F, p, putt, T){
  const h = host(), GF = h.GF, E = (x, y) => elevP(p, x, y); c.textAlign = 'left';
  const live = GF.state === 'aim' || GF.state === 'm1' || GF.state === 'm2';
  /* slope arrows on the green (from the measured surface) */
  if (putt && GF.state !== 'rolling'){
    const G = p._green; c.save(); c.lineWidth = GF.read ? 2 : 1; c.strokeStyle = GF.read ? 'rgba(255,255,255,.95)' : 'rgba(255,255,255,.16)';
    const stp = GF.read ? 1.6 : 2.4; for (let x = G.bb[0]; x <= G.bb[2]; x += stp) for (let y = G.bb[1]; y <= G.bb[3]; y += stp){
      if (!inPoly(x, y, G.p)) continue; const [sx, sy] = RG.slope(x, y), m = Math.hypot(sx, sy); if (m < .004) continue;
      const ph = GF.read ? ((T * .8 + x * .05 + y * .05) % 1) : 0, L = .5 + Math.min(1, m / .03) * .7, ux = -sx / m, uy = -sy / m;
      const a = proj(x + ux * L * ph * .4, y + uy * L * ph * .4, E(x, y) + .02), b = proj(x + ux * L * (ph * .4 + 1), y + uy * L * (ph * .4 + 1), E(x, y) + .02); if (!a || !b) continue;
      c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.stroke(); const ang = Math.atan2(b[1] - a[1], b[0] - a[0]);
      c.beginPath(); c.moveTo(b[0], b[1]); c.lineTo(b[0] - Math.cos(ang - .5) * 5, b[1] - Math.sin(ang - .5) * 5); c.moveTo(b[0], b[1]); c.lineTo(b[0] - Math.cos(ang + .5) * 5, b[1] - Math.sin(ang + .5) * 5); c.stroke(); }
    c.restore();
  }
  /* aim target and line */
  if (live){
    const cl = putt ? Math.min(30, Math.hypot(p.pin[0] - GF.ball[0], p.pin[1] - GF.ball[1]) + 1.5) : h.GCLUBS[GF.club][1] * ({rough: .82, sand: GF.club === 6 ? .92 : .62}[GF.lie] || 1);
    const tg = [GF.ball[0] + Math.sin(GF.aimA) * cl, GF.ball[1] + Math.cos(GF.aimA) * cl];
    c.save(); c.setLineDash([4, 6]); c.strokeStyle = 'rgba(255,255,255,.6)'; c.lineWidth = 1.5; c.beginPath(); let st = 0;
    for (let t = .02; t <= 1; t += .02){ const x = GF.ball[0] + (tg[0] - GF.ball[0]) * t, y = GF.ball[1] + (tg[1] - GF.ball[1]) * t, q = proj(x, y, E(x, y) + .05); if (q){ st ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1]); st = 1; } else st = 0; }
    c.stroke(); c.restore();
    if (!putt){ const q = proj(tg[0], tg[1], E(tg[0], tg[1])); if (q){ const s = F / q[2]; c.strokeStyle = 'rgba(255,255,255,.95)'; c.lineWidth = 2; c.beginPath(); c.ellipse(q[0], q[1], Math.max(8, s * 4), Math.max(3, s * 1.3), 0, 0, 7); c.stroke(); c.fillStyle = 'rgba(255,255,255,.22)'; c.fill(); } }
  }
  /* golfer */
  if (GF.state !== 'intro' && !putt){
    const gp = (GF.state === 'flying' || GF.state === 'bounce') && GF.flight ? GF.flight.a : GF.ball, ga = GF.aimA, G = [gp[0] - Math.cos(ga) * .85, gp[1] + Math.sin(ga) * .85], q = proj(G[0], G[1], E(G[0], G[1]));
    if (q) h.golfer(c, q, F / q[2], T);
  }
  /* trail and ball */
  const B = ballWorld(p);
  if (GF.state === 'flying'){ GF._rtrail = GF._rtrail || []; GF._rtrail.push(B); } else if (GF.state === 'aim') GF._rtrail = null;
  if (GF._rtrail && GF._rtrail.length > 1){ c.strokeStyle = 'rgba(255,90,60,.85)'; c.lineWidth = 2.5; c.lineCap = 'round'; c.beginPath(); let st = false; GF._rtrail.forEach(q => { const s = proj(q[0], q[1], q[2]); if (s && s[2] > 1.5){ st ? c.lineTo(s[0], s[1]) : c.moveTo(s[0], s[1]); st = true; } else st = false; }); c.stroke(); }
  if (GF.state !== 'intro'){
    const sp = proj(B[0], B[1], E(B[0], B[1])), bp = proj(B[0], B[1], B[2] + .06);
    if (sp && GF.state !== 'holed'){ const s = F / sp[2]; c.fillStyle = 'rgba(0,0,0,.3)'; c.beginPath(); c.ellipse(sp[0], sp[1], Math.max(2, s * .12), Math.max(1, s * .04), 0, 0, 7); c.fill(); }
    if (bp && GF.state !== 'holed' && !(GF.splash && !GF.splash.sand && GF.state === 'bounce')){ const r = Math.max(2.4, F / bp[2] * .07), g = c.createRadialGradient(bp[0] - r * .3, bp[1] - r * .4, r * .2, bp[0], bp[1], r); g.addColorStop(0, '#fff'); g.addColorStop(1, '#cfd4dc'); c.fillStyle = g; c.beginPath(); c.arc(bp[0], bp[1], r, 0, 7); c.fill(); }
  }
  if (GF.splash){ const s = GF.splash, q = proj(s.x, s.y, s.sand ? E(s.x, s.y) : p.sea); if (q){ const k = s.t / 1.2, sc = F / q[2]; c.strokeStyle = s.sand ? `rgba(233,220,190,${1 - k})` : `rgba(255,255,255,${1 - k})`; c.lineWidth = 2; for (let i = 0; i < 3; i++){ c.beginPath(); c.ellipse(q[0], q[1], sc * (.4 + k * 2 + i * .5), sc * (.15 + k * .7 + i * .18), 0, 0, 7); c.stroke(); } } }
  /* intro banner (same as classic) */
  if (GF.state === 'intro'){
    const C = GF.c, hh = GF.h, t = GF.introT, a = Math.min(1, t * 2, (3.6 - t) * 2); c.globalAlpha = Math.max(0, a); c.fillStyle = 'rgba(12,16,28,.82)'; const bw = Math.min(W - 40, 520);
    c.beginPath(); c.roundRect ? c.roundRect(W / 2 - bw / 2, H - 120, bw, 100, 14) : c.rect(W / 2 - bw / 2, H - 120, bw, 100); c.fill();
    c.textAlign = 'center'; c.fillStyle = '#ffd400'; c.font = '900 13px Nunito,sans-serif'; c.fillText(`${C.n.toUpperCase()} · HOLE ${GF.hi + 1} OF ${C.holes.length}`, W / 2, H - 98);
    c.fillStyle = '#fff'; c.font = '900 22px Nunito,sans-serif'; c.fillText(`${hh.name ? hh.name.replace(/^Hole \d+ · /, '') : 'Hole ' + (GF.hi + 1)}  ·  Par ${hh.par}  ·  ${hh.y} yds`, W / 2, H - 70);
    c.font = '700 12px Nunito,sans-serif'; c.fillStyle = '#9ee6b8'; c.fillText('Real geography: built from lidar + course maps', W / 2, H - 48);
    c.font = '600 12px Nunito,sans-serif'; c.fillStyle = '#cfd6e4'; c.fillText('Flyover… tap SKIP to play', W / 2, H - 30); c.globalAlpha = 1; c.textAlign = 'left';
    return;
  }
  if (putt){
    const b = GF.ball, pin = p.pin; c.textAlign = 'left'; c.fillStyle = 'rgba(12,16,28,.7)'; c.beginPath(); c.roundRect ? c.roundRect(10, 10, 250, 64, 10) : c.rect(10, 10, 250, 64); c.fill();
    c.fillStyle = '#fff'; c.font = '800 15px Nunito,sans-serif'; c.fillText(`🟢 ${Math.round(Math.hypot(b[0] - pin[0], b[1] - pin[1]) * 3)} ft to the cup`, 20, 32);
    c.font = '600 11.5px Nunito,sans-serif'; c.fillStyle = '#cfd6e4'; c.fillText(GF.read ? 'Arrows flow DOWNHILL: the ball breaks that way' : 'Tap 🔍 Read green to see the slope', 20, 50); c.fillText('Aim: ◀ ▶ or tap where to aim', 20, 65);
  }
  h.hud(c, W, H);
}

/* tap where to aim while putting: march along the view ray to the ground */
function bindTap(){
  const cv = document.getElementById('gcv'); if (!cv || cv._rgTap) return; cv._rgTap = 1;
  cv.addEventListener('pointerdown', e => {
    const h = host(), GF = h && h.GF; if (!RG.active() || !GF.putt || GF.state !== 'aim') return;
    const r = cv.getBoundingClientRect(), T = R.T, ndc = new T.Vector2((e.clientX - r.left) / r.width * 2 - 1, -((e.clientY - r.top) / r.height * 2 - 1));
    const ray = new T.Raycaster(); ray.setFromCamera(ndc, R.cam); const o = ray.ray.origin, d = ray.ray.direction, p = GF.h._real;
    for (let s = 0; s < 120; s += .1){ const x = o.x + d.x * s, y = -(o.z + d.z * s), z = o.y + d.y * s; if (z <= elevP(p, x, y)){ GF.aimA = Math.atan2(x - GF.ball[0], y - GF.ball[1]); break; } }
  });
}

/* data sources panel (also the OpenStreetMap attribution the licence asks for) */
function addInfoButton(){
  const bar = document.getElementById('gCtl'); if (!bar || document.getElementById('gReal')) return;
  const b = document.createElement('button'); b.id = 'gReal'; b.textContent = '🛰️ Course data'; b.onclick = showInfo; bar.appendChild(b);
}
const esc = s => String(s).replace(/[&<>"']/g, ch => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[ch]));
function showInfo(){
  const h = host(), p = h.GF && h.GF.h && h.GF.h._real; if (!p) return; const s = p.stats;
  const rows = p.prov.map(([what, how, src]) => `<tr><td><b>${esc(what)}</b></td><td>${esc(how)}</td><td class="small mute">${esc(src)}</td></tr>`).join('');
  h.modal(`<h3>🛰️ ${esc(p.name)}</h3>
   <p class="small">Measured from the data: tee to green <b>${s.teeToGreenYd} yds</b> (scorecard 106) · drop <b>${Math.round(s.teeZft - s.greenZft)} ft</b> (often quoted as 40) · green about <b>${Math.round(s.greenAreaSqft).toLocaleString()} sq ft</b> · <b>${s.bunkersTouchingGreen}</b> bunkers hug the green · plays toward <b>${Math.round(p.frame.azDeg)}°</b> (south, into Carmel Bay).</p>
   <div style="overflow-x:auto"><table class="small" style="border-collapse:collapse;width:100%"><tr><th align="left">Part</th><th align="left">How we know</th><th align="left">Source</th></tr>${rows}</table></div>
   <p class="small mute">${esc(p.credit)}</p>
   <div class="row2" style="gap:8px;flex-wrap:wrap"><button id="rgClassic">${h.S.golfClassic ? 'Use real-geography view' : 'Use the classic view instead'}</button><button id="rgX" class="btn-go">Close</button></div>`);
  const close = () => { try { h.closeModal(); } catch (e) {} };
  document.getElementById('rgX').onclick = close;
  document.getElementById('rgClassic').onclick = () => { h.S.golfClassic = !h.S.golfClassic; h.save(); close(); h.restartHole(); };
}
})();

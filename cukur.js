/* Cukur: pisau cukur, gunting, dan penumbuh untuk alis, kumis, janggut, jambang, dan rambut.
   Bekas cukur dicatat pada peta arah dari pusat kepala (M). Helai yang akarnya tercukur atau tersentuh dibuang dari bentuknya,
   sedangkan bayangan akar, lembaran rambut, dan alis dipudarkan lewat peta itu. */
(function () {
  "use strict";
  var T = THREE, C = {}, LB = 1024, TG = 512, NP = 512, YA = -.45, YP = .6, PI = Math.PI;
  C.ALAT = [["habis", "Cukur habis"], ["tipis", "Cukur tipis"], ["gunting", "Gunting"], ["tumbuh", "Tumbuh"]];
  C.KET = { habis: "Usap bagian yang ingin dicukur sampai licin", tipis: "Cukur dan sisakan bayangan tipis", gunting: "Potong rambut tepat di bawah kuas", tumbuh: "Usap untuk menumbuhkan kembali" };
  C.POLA = [["alis", "Alis habis"], ["belah", "Belah alis"], ["jambang", "Jambang habis"], ["garis", "Garis samping"], ["stipis", "Samping tipis"], ["shabis", "Samping habis"]];
  /* peta: merah = helai hilang, hijau = bayangan ikut hilang, biru = ujung digunting, alfa = alis */
  var D = new Uint8Array(LB * TG * 4), P = new Uint8Array(NP * 4), tek = new T.DataTexture(D, LB, TG, T.RGBAFormat), tekP = new T.DataTexture(P, NP, 1, T.RGBAFormat), kotor = false, isi = false, kunci = "", aktif = null;
  [tek, tekP].forEach(function (t) { t.magFilter = t.minFilter = T.LinearFilter; t.wrapS = T.RepeatWrapping; t.generateMipmaps = false; t.unpackAlignment = 1; t.needsUpdate = true; });
  var U = { uCkT: { value: tek }, uCkP: { value: tekP }, uCkM: { value: 0 }, uCkA: { value: 0 } }, SA = [], CA = [], SH = [], CH = [], i;
  for (i = 0; i < LB; i++) { var a0 = ((i + .5) / LB - .5) * 2 * PI; SA.push(Math.sin(a0)); CA.push(Math.cos(a0)); } for (i = 0; i < TG; i++) { a0 = ((i + .5) / TG - .5) * PI; SH.push(Math.sin(a0)); CH.push(Math.cos(a0)); }
  function jepit(v, a, b) { return v < a ? a : v > b ? b : v; } function halus(a, b, x) { x = jepit((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); }

  var ISI = {
    cangkang: "vec4 ck=petaCukur();diffuseColor.a*=(1.-ck.g)*mix(1.,.62,ck.r);if(diffuseColor.a<.01)discard;",
    alis: "float ca=petaCukur().a;diffuseColor.a*=ca>.7?1.-smoothstep(.7,.95,ca):mix(1.,.3,smoothstep(.1,.6,ca));",
    lembar: "if(uCkA>.5){float hc=fract(sin(floor(vH.x*160.)*12.98)*43758.5);if(uCkL>.5){float yp=tinggiPotong();if(yp>0.&&vCk.y-uCkM<yp*.6-.45+(hc-.5)*.012)discard;}else{vec4 ck=petaCukur();if(max(max(ck.r,ck.g),ck.b)>.35+.4*hc)discard;}}",
    dasar: "if(petaCukur().r>.5)discard;"
  };
  /* menyisipkan peta cukur ke bahan apa pun; jenis menentukan caranya memudar */
  C.tambal = function (m, jenis, panjang) {
    var l = m.onBeforeCompile, kl = m.customProgramCacheKey, L = { value: panjang ? 1 : 0 }; m.onBeforeCompile = function (s, r) {
      if (l) l.call(m, s, r); Object.assign(s.uniforms, U); s.uniforms.uCkL = L; if (m.userData.ckM) s.uniforms.uCkM = m.userData.ckM;
      s.vertexShader = s.vertexShader.replace("void main() {", "varying vec3 vCk;\nvoid main() {\nvCk=position;"); s.fragmentShader = s.fragmentShader.replace("void main() {", "uniform sampler2D uCkT,uCkP;uniform float uCkM,uCkA,uCkL;varying vec3 vCk;\nvec4 petaCukur(){vec3 d=normalize(vCk-vec3(0.,uCkM,0.));return uCkA>.5?texture2D(uCkT,vec2(atan(d.x,d.z)/6.2831853+.5,asin(clamp(d.y,-1.,1.))/3.1415927+.5)):vec4(0.);}\nfloat tinggiPotong(){return texture2D(uCkP,vec2(atan(vCk.x,vCk.z)/6.2831853+.5,.5)).r;}\nvoid main() {").replace("#include <alphamap_fragment>", ISI[jenis] + "\n#include <alphamap_fragment>");
    }; m.customProgramCacheKey = function () { return (kl ? kl.call(m) : "") + (l ? l.toString().length : "") + "cukur-" + jenis; }; return m;
  };

  /* ---------- helai ---------- */
  function tabel(q, o) {
    var g = q.m.geometry, u = g.userData; if (u.ck) return u.ck; var H = g.attributes.aH, n = H.count, st = [], I = g.index.array, s, k; for (k = 0; k < n; k += 2) if (H.getX(k) === 0) st.push(k); var ns = st.length, c = { st: new Int32Array(ns), np: new Int16Array(ns), io: new Int32Array(ns), cut: new Int16Array(ns), kini: new Int16Array(ns), sid: new Int32Array(n), I0: I.slice(), mati: new Uint8Array(n), az: new Float32Array(ns), h: new Float32Array(ns), dx: new Float32Array(ns), dy: new Float32Array(ns), dz: new Float32Array(ns) }, io = 0;
    for (s = 0; s < ns; s++) { var a = st[s], b = s + 1 < ns ? st[s + 1] : n; c.st[s] = a; c.np[s] = (b - a) / 2; c.io[s] = io; io += (c.np[s] - 1) * 6; c.cut[s] = c.kini[s] = c.np[s]; for (k = a; k < b; k++) c.sid[k] = s; var x = q.W[a * 3], y = q.W[a * 3 + 1] - o.mata, z = q.W[a * 3 + 2], r = Math.hypot(x, y, z); c.dx[s] = x / r; c.dy[s] = y / r; c.dz[s] = z / r; c.az[s] = Math.abs(Math.atan2(x, z)) * 180 / PI; c.h[s] = Math.asin(y / r) * 180 / PI; }
    return u.ck = c;
  }
  function terapkan(g) { var c = g.userData.ck, I = g.index.array, ubah = false; if (!c) return; for (var s = 0; s < c.st.length; s++) { var k = c.cut[s]; if (k === c.kini[s]) continue; ubah = true; c.kini[s] = k; var a = c.io[s], b = a + (c.np[s] - 1) * 6, t = a + Math.max(0, k - 1) * 6; for (var i = a; i < b; i++) I[i] = i < t ? c.I0[i] : 0; for (i = 0; i < c.np[s] * 2; i++) c.mati[c.st[s] + i] = i < k * 2 && k > 1 ? 0 : 1; } if (ubah) g.index.needsUpdate = true; }
  function pulih(g) { var c = g.userData.ck; if (c) { c.cut.set(c.np); terapkan(g); } g.userData.mati = null; }
  function daftar() { return Cat.daftar().filter(function (q) { return q.a; }); }
  function jenggot(q, o) { return !!o.jg && q.m.parent === o.jg; }

  /* ---------- satu tempelan alat ---------- */
  function warnai(p, r, u, o) {
    var y0 = p[1] - o.mata, R = Math.hypot(p[0], y0, p[2]) || .1, dx = p[0] / R, dy = y0 / R, dz = p[2] / R, sd = r / Math.max(R, .075), h = Math.asin(jepit(dy, -1, 1)), a = Math.atan2(dx, dz), j0 = Math.max(0, Math.floor(((h - sd) / PI + .5) * TG)), j1 = Math.min(TG - 1, Math.ceil(((h + sd) / PI + .5) * TG)), c1 = Math.cos(sd), c0 = Math.cos(sd * .72), t = u.t;
    for (var j = j0; j <= j1; j++) { var lb = CH[j] < .12 || Math.abs(h) + sd > 1.45 ? LB / 2 : Math.min(LB / 2, Math.ceil(sd * 1.15 / CH[j] / (2 * PI) * LB) + 1), ip = Math.floor((a / (2 * PI) + .5) * LB); for (var q = -lb; q < lb; q++) {
      var i = (ip + q + LB) % LB, k = SA[i] * CH[j] * dx + SH[j] * dy + CA[i] * CH[j] * dz; if (k < c1) continue; var f = halus(c1, c0, k) * 255, e = (j * LB + i) * 4;
      if (u.al) { if (t === "tumbuh") D[e + 3] = Math.min(D[e + 3], 255 - f); else D[e + 3] = Math.max(D[e + 3], t === "tipis" ? f * .6 : f); }
      else if (t === "tumbuh") for (var w = 0; w < 3; w++) D[e + w] = Math.min(D[e + w], 255 - f); else if (t === "gunting") D[e + 2] = Math.max(D[e + 2], f); else { D[e] = Math.max(D[e], f); if (t === "habis") D[e + 1] = Math.max(D[e + 1], f); }
    } }
    if (!u.al) { /* rambut panjang bawaan: tinggi potongan menurut arah */ var rh = Math.hypot(p[0], p[2]), sp = r / Math.max(.04, rh), n = Math.ceil(sp / (2 * PI) * NP), m0 = Math.floor((Math.atan2(p[0], p[2]) / (2 * PI) + .5) * NP), v = jepit(Math.round((y0 - YA) / YP * 255), 1, 255); for (q = -n; q <= n; q++) { e = ((m0 + q + NP) % NP) * 4; P[e] = t === "tumbuh" ? 0 : Math.max(P[e], v); } }
    kotor = true; if (u.al) return;
    daftar().forEach(function (q) {
      if (!q.helai) return; var c = tabel(q, o), s, lap = q.m.geometry.userData.akar, panjang = q.m.geometry.userData.luar; if (lap && q.m.geometry.userData.panjang) return;
      for (s = 0; s < c.st.length; s++) if (c.dx[s] * dx + c.dy[s] * dy + c.dz[s] * dz > c1) { if (t === "tumbuh") c.cut[s] = c.np[s]; else if (t !== "gunting") c.cut[s] = 0; }
      if (!q.m.visible) return; var N = [q.nx, q.ny, q.nz], A = [], B = [], SEL = .02; for (s = 0; s < 3; s++) { A[s] = Math.max(0, Math.floor((p[s] - r - q.x0[s]) / SEL)); B[s] = Math.min(N[s] - 1, Math.floor((p[s] + r - q.x0[s]) / SEL)); } if (B[0] < A[0]) return;
      for (var z = A[2]; z <= B[2]; z++) for (var y = A[1]; y <= B[1]; y++) { var b = q.nx * (y + q.ny * z), e2 = q.mulai[b + B[0] + 1]; for (var k = q.mulai[b + A[0]]; k < e2; k++) { var i = q.isi[k], px = q.W[i * 3] - p[0], py = q.W[i * 3 + 1] - p[1], pz = q.W[i * 3 + 2] - p[2]; if (px * px + py * py + pz * pz > r * r) continue; s = c.sid[i]; if (t === "tumbuh") c.cut[s] = c.np[s]; else if (t === "gunting" || panjang) c.cut[s] = Math.min(c.cut[s], Math.max(2, i - c.st[s] >> 1)); else c.cut[s] = 0; } }
    });
  }
  function ruas(u, a, b, o) { var n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) / (u.r * .5))); for (var i = a === b ? n : 1; i <= n; i++) { var t = i / n, p = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; warnai(p, u.r, u, o); if (u.s) warnai([-p[0], p[1], p[2]], u.r, u, o); } }
  function syarat(p) {
    if (p === "jambang") return function (a, h) { return a > 32 && a < 57 && h > -34 && h < 3; };
    if (p === "garis") return function (a, h) { if (a < 34 || a > 128) return false; var g = 13 + (a - 34) * .1; return Math.abs(h - g) < 1.1 || a > 46 && Math.abs(h - g - 5.5) < 1.1; };
    return function (a, h) { return a > 34 && h < 23 + 7 * halus(34, 70, a) - 9 * halus(120, 180, a) && !(a < 62 && h < -13); };
  }
  function pola(u, o) {
    var i, j, k; if (u.p === "alis") { for (i = 3; i < D.length; i += 4) D[i] = 255; kotor = true; return; }
    var f = syarat(u.p), licin = u.p !== "stipis"; for (j = 0; j < TG; j++) for (i = 0; i < LB; i++) if (f(Math.abs((i + .5) / LB - .5) * 360, ((j + .5) / TG - .5) * 180)) { k = (j * LB + i) * 4; D[k] = 255; if (licin) D[k + 1] = 255; } kotor = true;
    daftar().forEach(function (q) { if (!q.helai || q.m.geometry.userData.akar && q.m.geometry.userData.panjang) return; var c = tabel(q, o), jg = jenggot(q, o); for (var s = 0; s < c.st.length; s++) {
      if (jg) { var ac = Math.abs(Math.sin(s * 12.98) * 43758.5) % 1; if (c.az[s] > 32 && c.h[s] > (u.p === "jambang" ? -34 : u.p === "garis" ? 90 : -16) + ac * 12) c.cut[s] = 0; continue; } /* janggut menipis ke atas, tidak terpotong lurus */
      if (f(c.az[s], c.h[s])) { c.cut[s] = 0; continue; } if (u.p !== "garis") continue;
      for (var k = 1; k < c.np[s]; k++) { var e = (c.st[s] + k * 2) * 3, x = q.W[e], y = q.W[e + 1] - o.mata, z = q.W[e + 2]; if (f(Math.abs(Math.atan2(x, z)) * 180 / PI, Math.asin(y / Math.hypot(x, y, z)) * 180 / PI)) { c.cut[s] = Math.min(c.cut[s], k < 2 ? 0 : k); break; } }
    } });
  }
  function ulang(u, o) { if (u.t === "pola") return pola(u, o); var a = null; for (var i = 0; i < u.P.length; i += 3) { var b = [u.P[i], u.P[i + 1] + o.mata, u.P[i + 2]]; ruas(u, a && Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]) < .05 ? a : b, b, o); a = b; } }
  /* menyamakan bentuk helai dan lembaran dengan peta */
  function selaras(o) {
    if (!kotor) return; kotor = false; tek.needsUpdate = tekP.needsUpdate = true;
    daftar().forEach(function (q) {
      var g = q.m.geometry, u = g.userData, i, k; if (q.helai) { var c = tabel(q, o); if (u.akar && u.panjang) for (var s = 0; s < c.st.length; s++) { var n = c.np[s]; for (k = 0; k < n; k++) { i = (c.st[s] + k * 2) * 3; if (q.W[i + 1] - o.mata < batas(q.W[i], q.W[i + 2])) { n = k < 2 ? 0 : k; break; } } c.cut[s] = n; } terapkan(g); u.mati = c.mati; return; }
      if (q.alis || q.boleh) return; var mt = u.mati || (u.mati = new Uint8Array(q.n)); for (i = 0; i < q.n; i++) { var x = q.W[i * 3], y = q.W[i * 3 + 1] - o.mata, z = q.W[i * 3 + 2]; if (u.panjang) mt[i] = y < batas(x, z) ? 1 : 0; else { k = (jepit(Math.floor((Math.asin(y / (Math.hypot(x, y, z) || 1)) / PI + .5) * TG), 0, TG - 1) * LB + Math.floor((Math.atan2(x, z) / (2 * PI) + .5) * LB) % LB) * 4; mt[i] = Math.max(D[k], D[k + 1], D[k + 2]) > 140 ? 1 : 0; } }
    });
  }
  function batas(x, z) { var v = P[Math.floor((Math.atan2(x, z) / (2 * PI) + .5) * NP) % NP * 4]; return v ? v / 255 * YP + YA : -9; }

  C.terap = function (o, G, paksa) {
    G = G || []; o.G.traverse(function (m) { if (m.isMesh && m.geometry.userData.ck && !G.length) pulih(m.geometry); if (m.isMesh && !G.length) m.geometry.userData.mati = null; }); U.uCkM.value = o.mata; U.uCkA.value = G.length ? 1 : 0;
    if (!G.length) { if (isi) { D.fill(0); P.fill(0); tek.needsUpdate = tekP.needsUpdate = true; isi = false; } kunci = ""; return; } void paksa;
    var k = Cat.tanda() + JSON.stringify(G); if (k === kunci) return; kunci = k; isi = true; D.fill(0); P.fill(0); daftar().forEach(function (q) { if (q.helai) { var c = tabel(q, o); c.cut.set(c.np); } }); G.forEach(function (u) { ulang(u, o); }); kotor = true; selaras(o);
  };
  C.mulai = function (o, G, u) { U.uCkM.value = o.mata; U.uCkA.value = 1; isi = true; u.P = []; G.push(u); aktif = { o: o, u: u, G: G, a: null }; };
  C.titik = function (p) { if (!aktif) return; var A = aktif, u = A.u, m = A.o.mata, b = [p.x, p.y, p.z].map(function (v, i) { return Math.round((v - (i === 1 ? m : 0)) * 1e4) / 1e4; }), q = [b[0], b[1] + m, b[2]], a = A.a, d = a ? Math.hypot(a[0] - q[0], a[1] - q[1], a[2] - q[2]) : 9; if (d < u.r * .25) return; u.P.push(b[0], b[1], b[2]); ruas(u, d < .05 ? a : q, q, A.o); A.a = q; };
  C.segar = function () { if (aktif) selaras(aktif.o); };
  C.selesai = function (batal) { if (!aktif) return; var A = aktif; if (batal || !A.u.P.length) { aktif = null; A.G.pop(); kunci = ""; C.terap(A.o, A.G); return; } selaras(A.o); aktif = null; kunci = Cat.tanda() + JSON.stringify(A.G); };
  C.tertutup = function () { return daftar().some(function (q) { var u = q.m.geometry.userData; return Cat.tampak(q.m) && (u.panjang || u.luar); }); };
  C.banyak = Cat.banyak;
  C.kena = function (ndc, kam, alat) { return Cat.kena(ndc, kam, alat === "tumbuh" ? 2 : 1); };
  /* belah alis: dua goresan pisau tipis di ujung luar kedua alis */
  C.buatPola = function (o, id) {
    if (id !== "belah") return [{ t: "pola", p: id }]; var A = o.B.alis.P, b = [0, 0, 0], n = 0, lo = 9, hi = -9; for (var i = 0; i < A.length; i += 3) { if (A[i] > 0) { lo = Math.min(lo, A[i]); hi = Math.max(hi, A[i]); } } var xc = lo + (hi - lo) * .66; for (i = 0; i < A.length; i += 3) if (Math.abs(A[i] - xc) < .006) { b[0] += A[i]; b[1] += A[i + 1] - o.mata; b[2] += A[i + 2]; n++; } if (!n) return []; b = b.map(function (v) { return v / n; }); var G = []; for (i = -3; i < 4; i++) G.push(b[0] + i * .0014, b[1] + i * .0045, b[2]); return [{ t: "habis", al: 1, bg: "alis", r: .0017, s: 1, P: G }];
  };
  C.kalimat = function (G) { if (!G || !G.length) return ""; var L = [], t = function (n) { if (L.indexOf(n) < 0) L.push(n); }; G.forEach(function (u) { if (u.t === "tumbuh") return; if (u.t === "pola") t({ alis: "alis", jambang: "jambang", garis: "garis samping", stipis: "rambut samping", shabis: "rambut samping" }[u.p]); else t(u.bg || "rambut"); }); return L.length ? "Dicukur di " + (L.length > 1 ? L.slice(0, -1).join(", ") + " dan " : "") + L[L.length - 1] : ""; };
  window.Cukur = C;
})();

/* Cat rambut: mengusap warna langsung ke helai rambut, kumis, dan janggut, seperti merias wajah.
   Usapan disimpan sebagai titik di ruang kepala, lalu diulang setiap kali model rambut berganti. */
(function () {
  "use strict";
  var T = THREE, C = {}, L = [], tanda = "", kunci = "", SEL = .02, aktif = null, ray = new T.Raycaster();
  C.ALAT = [["kuas", "Kuas"], ["sisir", "Sisir"], ["hapus", "Penghapus"]];
  C.KET = { kuas: "Usap rambut, kumis, atau janggut", sisir: "Sisir mewarnai sebagian helai saja", hapus: "Usap cat yang ingin dibersihkan" };
  C.POLA = [["untai", "Untaian"], ["belah", "Belah dua"], ["bingkai", "Bingkai wajah"], ["pita", "Belang"], ["tutul", "Tutul macan"], ["pelangi", "Pelangi"]];
  var PELANGI = ["#d8232f", "#ec7a1c", "#f2c318", "#2ca24e", "#1f6fd0", "#7a35b5"];
  C.DEPAN_V = "attribute vec4 aCt;uniform float uCt;varying vec4 vCt;";
  C.DEPAN_F = "varying vec4 vCt;vec3 warnaCat(){vec3 c=min(vCt.rgb/max(vCt.a,.004),1.);return pow(c,vec3(2.2));}";
  function jepit(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
  function halus(a, b, x) { x = jepit((x - a) / (b - a)); return x * x * (3 - 2 * x); }
  function acak(x) { x = Math.sin(x * 127.1 + 3.7) * 43758.5453; return x - Math.floor(x); }
  function rgb(h) { var n = parseInt(h.slice(1), 16); return [n >> 16, n >> 8 & 255, n & 255]; }

  /* mengumpulkan semua helai yang bisa dicat beserta kisi letaknya */
  function kumpul(o) {
    var M = [], t = ""; o.G.updateMatrixWorld(true);
    o.G.traverse(function (m) { if (m.isMesh && m.material.userData.cat) { M.push(m); t += m.uuid; } });
    if (t === tanda) return false; tanda = t; var dulu = L, wadah = []; L = [];
    M.forEach(function (m) {
      var g = m.geometry, P = g.attributes.position, n = P.count, a = g.attributes.aCt, kulit = g === o.B.kulit.g; m.material.userData.cat.value = 0;
      if (!a) { a = new T.BufferAttribute(new Uint8Array(n * 4), 4, true); a.setUsage(T.DynamicDrawUsage); g.setAttribute("aCt", a); }
      if (wadah.indexOf(a) >= 0) { L.push({ m: m, tamu: true }); return; } wadah.push(a);
      var d = dulu.filter(function (q) { return q.a === a && q.id === m.uuid; })[0]; if (d) { L.push(d); return; }
      var W = new Float32Array(n * 3), v = new T.Vector3(), i, H = g.attributes.aH, R = new Float32Array(n), Kc = new Int32Array(n), x0 = [9, 9, 9], x1 = [-9, -9, -9];
      for (i = 0; i < n; i++) { v.fromBufferAttribute(P, i).applyMatrix4(m.matrixWorld); W[i * 3] = v.x; W[i * 3 + 1] = v.y; W[i * 3 + 2] = v.z; R[i] = H ? acak(H.getY(i) * 97) : acak(Math.floor(g.attributes.uv.getX(i) * 260)); x0 = [Math.min(x0[0], v.x), Math.min(x0[1], v.y), Math.min(x0[2], v.z)]; x1 = [Math.max(x1[0], v.x), Math.max(x1[1], v.y), Math.max(x1[2], v.z)]; }
      var nx = Math.floor((x1[0] - x0[0]) / SEL) + 1, ny = Math.floor((x1[1] - x0[1]) / SEL) + 1, nz = Math.floor((x1[2] - x0[2]) / SEL) + 1, mulai = new Int32Array(nx * ny * nz + 1), isi = new Int32Array(n), boleh = null;
      if (kulit) { boleh = new Uint8Array(n); for (i = 0; i < n; i++) boleh[i] = Gaya.berambut(W[i * 3], W[i * 3 + 1] - o.mata, W[i * 3 + 2]) ? 1 : 0; }
      for (i = 0; i < n; i++) { var k = Math.floor((W[i * 3] - x0[0]) / SEL) + nx * (Math.floor((W[i * 3 + 1] - x0[1]) / SEL) + ny * Math.floor((W[i * 3 + 2] - x0[2]) / SEL)); Kc[i] = k; mulai[k + 1]++; }
      for (i = 0; i < nx * ny * nz; i++) mulai[i + 1] += mulai[i]; var ps = mulai.slice(); for (i = 0; i < n; i++) isi[ps[Kc[i]]++] = i;
      L.push({ id: m.uuid, m: m, a: a, W: W, R: R, n: n, x0: x0, nx: nx, ny: ny, nz: nz, mulai: mulai, isi: isi, A: a.array, D: new Uint8Array(n * 4), S: new Uint8Array(n), boleh: boleh, kartu: !H, alis: !!m.material.userData.alis, helai: !!g.userData.helai });
    });
    return true;
  }
  function nyala(v) { L.forEach(function (q) { q.m.material.userData.cat.value = v; if (q.a) q.a.needsUpdate = true; }); }
  /* satu titik: warna usapan ini ditumpuk di atas warna sebelum usapan, jadi tebalnya tidak bertambah saat kuas bolak-balik */
  function tetes(q, i, f, c, hapus) {
    var s = Math.round(f * 255); if (s <= q.S[i]) return; q.S[i] = s; var j = i * 4, A = q.A, D = q.D, k = 1 - f; if (hapus) { A[j] = D[j] * k; A[j + 1] = D[j + 1] * k; A[j + 2] = D[j + 2] * k; A[j + 3] = D[j + 3] * k; return; }
    A[j] = D[j] * k + c[0] * f; A[j + 1] = D[j + 1] * k + c[1] * f; A[j + 2] = D[j + 2] * k + c[2] * f; A[j + 3] = D[j + 3] * k + 255 * f;
  }
  function awal() { L.forEach(function (q) { if (q.a) { q.D.set(q.A); q.S.fill(0); } }); }
  /* usapan berbentuk kapsul dari titik sebelumnya ke titik ini */
  function ruas(u, a, b) {
    var r = u.r, c = rgb(u.w), dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2], pj = dx * dx + dy * dy + dz * dz, sisir = u.t === "sisir", hapus = u.t === "hapus";
    L.forEach(function (q) {
      if (!q.a || q.alis || !q.m.parent) return; var A0 = [], A1 = [], N = [q.nx, q.ny, q.nz], i; for (i = 0; i < 3; i++) { A0[i] = Math.max(0, Math.floor((Math.min(a[i], b[i]) - r - q.x0[i]) / SEL)); A1[i] = Math.min(N[i] - 1, Math.floor((Math.max(a[i], b[i]) + r - q.x0[i]) / SEL)); }
      for (var z = A0[2]; z <= A1[2]; z++) for (var y = A0[1]; y <= A1[1]; y++) { var o = q.nx * (y + q.ny * z), e = q.mulai[o + A1[0] + 1]; for (var k = q.mulai[o + A0[0]]; k < e && A1[0] >= A0[0]; k++) {
        i = q.isi[k]; if (q.boleh && !q.boleh[i]) continue; var px = q.W[i * 3] - a[0], py = q.W[i * 3 + 1] - a[1], pz = q.W[i * 3 + 2] - a[2], t = pj ? jepit((px * dx + py * dy + pz * dz) / pj) : 0; px -= dx * t; py -= dy * t; pz -= dz * t; var d = Math.sqrt(px * px + py * py + pz * pz); if (d >= r) continue;
        var f = (1 - halus(r * .55, r, d)) * u.o; if (sisir) f *= q.boleh || q.kartu ? .22 : q.R[i] < .36 ? 1 : 0; if (f > .004) tetes(q, i, f, c, hapus);
      } }
    });
  }
  function pola(u, o) {
    var c = rgb(u.w), P = PELANGI.map(rgb), m = o.mata; L.forEach(function (q) { if (!q.a || q.alis) return; for (var i = 0; i < q.n; i++) {
      if (q.boleh && !q.boleh[i]) continue; var x = q.W[i * 3], y = q.W[i * 3 + 1] - m, z = q.W[i * 3 + 2], a = Math.atan2(x, z + .005) * 57.3, f = 0, w = c, r = q.R[i];
      if (u.p === "untai") f = q.boleh ? 0 : q.kartu ? .12 : r < .33 ? 1 : 0; else if (u.p === "belah") f = halus(-.002, .002, x + (r - .5) * .004); else if (u.p === "bingkai") { var b = Math.abs(a); var kt = halus(.045, .07, y); f = halus(16, 24, b) * halus(76, 62, b) * (1 - kt) + halus(.012, .035, z) * kt; }
      else if (u.p === "pita") f = halus(-.25, .25, Math.sin((y + (r - .5) * .004) * 150)); else if (u.p === "tutul") { var g = .021, X = a * .0015 / g, Y = y / g, F = 9, S = 0; for (var h = 0; h < 9; h++) { var cx = Math.floor(X) + h % 3 - 1, cy = Math.floor(Y) + (h / 3 | 0) - 1, s = cx * 7.3 + cy * 31.7, d = Math.hypot(X - cx - .2 - .6 * acak(s), Y - cy - .2 - .6 * acak(s + 5)); if (d < F) { F = d; S = s; } } F += (r - .5) * .06; f = halus(.15, .22, F) * halus(.47, .4, F); }
      else if (u.p === "pelangi") { var e = (a + 195) / 30 % 6, k = Math.floor(e), l = halus(.35, .65, e - k), p2 = P[(k + 1) % 6]; w = P[k].map(function (v, j) { return v * (1 - l) + p2[j] * l; }); f = 1; }
      f *= u.o; if (f > .004) tetes(q, i, f, w);
    } });
  }
  function ulang(o, u) { awal(); if (u.t === "pola") return pola(u, o); var P = u.P, a = null; for (var i = 0; i < P.length; i += 3) { var b = [P[i], P[i + 1] + o.mata, P[i + 2]], s = a && Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]) < .06 ? a : b; ruas(u, s, b); if (u.s) ruas(u, [-s[0], s[1], s[2]], [-b[0], b[1], b[2]]); a = b; } }

  /* dipanggil setiap kali gaya atau tampilan berganti */
  C.terap = function (o, D, paksa) {
    D = D || []; if (!D.length && !paksa) { if (kunci) { nyala(0); kunci = ""; tanda = ""; L = []; } else if (L.length) { tanda = ""; L = []; } return; }
    var k = JSON.stringify(D), baru = kumpul(o); if (!baru && k === kunci) return; kunci = k; L.forEach(function (q) { if (q.a) q.A.fill(0); }); D.forEach(function (u) { ulang(o, u); }); nyala(D.length ? 1 : 0);
  };
  C.mulai = function (o, D, u) { C.terap(o, D, true); awal(); u.P = []; D.push(u); aktif = { o: o, u: u, D: D, a: null }; nyala(1); };
  C.titik = function (p) {
    if (!aktif) return; var u = aktif.u, m = aktif.o.mata, b = [p.x, p.y, p.z].map(function (v, i) { return Math.round((v - (i === 1 ? m : 0)) * 1e4) / 1e4; }), a = aktif.a, q = [b[0], b[1] + m, b[2]]; if (a && Math.hypot(a[0] - q[0], a[1] - q[1], a[2] - q[2]) < u.r * .18) return; u.P.push(b[0], b[1], b[2]);
    var s = a && Math.hypot(a[0] - q[0], a[1] - q[1], a[2] - q[2]) < .06 ? a : q; ruas(u, s, q); if (u.s) ruas(u, [-s[0], s[1], s[2]], [-q[0], q[1], q[2]]); aktif.a = q; L.forEach(function (z) { if (z.a) z.a.needsUpdate = true; });
  };
  C.selesai = function (batal) { if (!aktif) return; var A = aktif; aktif = null; if (batal || !A.u.P.length) { A.D.pop(); C.terap(A.o, A.D, true); } else kunci = JSON.stringify(A.D); };
  C.siap = function (o, D) { C.terap(o, D, true); };
  C.banyak = function (D) { return D.reduce(function (s, u) { return s + (u.P ? u.P.length / 3 : 1); }, 0); };

  function tampak(m) { while (m) { if (!m.visible) return false; m = m.parent; } return true; }
  /* helai terdepan di bawah penunjuk; kulit wajah yang lebih dekat menutupinya */
  /* cukur: 1 = termasuk alis, 2 = termasuk yang sudah tercukur */
  C.daftar = function () { return L; }; C.tampak = tampak; C.tanda = function () { return tanda; };
  C.kena = function (ndc, kam, cukur) {
    ray.setFromCamera(ndc, kam); var o = ray.ray.origin, d = ray.ray.direction, tb = 1e9, tm = null, ox = o.x, oy = o.y, oz = o.z, dx = d.x, dy = d.y, dz = d.z;
    L.forEach(function (q) { if (!q.a || q.alis || !tampak(q.m)) return; var W = q.W, mt = cukur === 2 ? null : q.m.geometry.userData.mati; for (var i = 0, j = 0, lk = q.boleh || q.kartu ? 1 : 2; i < q.n; i += lk, j += lk * 3) { var x = W[j] - ox, y = W[j + 1] - oy, z = W[j + 2] - oz, t = x * dx + y * dy + z * dz; if (t >= tb || t < .02) continue; if (x * x + y * y + z * z - t * t < 1.6e-5 && (!q.boleh || q.boleh[i]) && !(mt && mt[i])) { tb = t; tm = q; } } });
    if (cukur) L.forEach(function (q) { if (!q.alis) return; var h = ray.intersectObject(q.m, false)[0]; if (h && h.distance < tb) { tb = h.distance; tm = q; } });
    var k = Wajah.jarakKulit(ray); if (k < tb - .007) { tb = 1e9; tm = null; }
    if (cukur && tb > 1e8) { /* alis tipis: sentuhan yang meleset sampai 6 mm tetap dihitung */ var O = ray.ray.origin, A = ray.ray.direction, dk = .006 * .006; L.forEach(function (q) { if (!q.alis || !q.a) return; for (var i = 0; i < q.n; i++) { var x = q.W[i * 3] - O.x, y = q.W[i * 3 + 1] - O.y, z = q.W[i * 3 + 2] - O.z, t = x * A.x + y * A.y + z * A.z, e = x * x + y * y + z * z - t * t; if (e < dk && (tm !== q || t < tb + .02)) { dk = e; tb = t; tm = q; } } }); }
    if (tb > 1e8) return null; if (k < tb - .012) return null; return { p: o.clone().addScaledVector(d, tb), n: d.clone().negate(), q: tm };
  };
  C.kalimat = function (D) {
    if (!D || !D.length) return ""; var N = [], P = []; D.forEach(function (u) { if (u.t === "hapus") return; if (u.t === "pola") { var n = C.POLA.filter(function (q) { return q[0] === u.p; })[0]; n = n ? n[1].toLowerCase() : ""; if (n && P.indexOf(n) < 0) P.push(n); if (u.p === "pelangi") return; } var w = Gaya.WARNA.filter(function (q) { return q[1] === u.w; })[0]; w = w ? w[0].toLowerCase() : "warna sendiri"; if (N.indexOf(w) < 0) N.push(w); });
    if (!N.length && !P.length) return ""; return "Cat rambut " + N.join(", ") + (P.length ? (N.length ? ", " : "") + "pola " + P.join(" dan ") : "");
  };
  window.Cat = C;
})();

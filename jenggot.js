/* Kumis dan janggut tempel. Helai tumbuh dari kulit wajah dan ikut bergerak bersama ekspresi.
   Letak ditulis dalam sentimeter terhadap garis mata, dalam ukuran wajah perempuan (lihat Rias.yy). */
window.Jenggot = (function () {
  "use strict";
  var T = THREE, J = {}, V = function (x, y, z) { return new T.Vector3(x, y, z); }, bibit = 5;
  function acak() { bibit = bibit * 16807 % 2147483647; return bibit / 2147483647; }
  function jepit(x, a, b) { return Math.max(a, Math.min(b, x)); } function halus(a, b, x) { x = jepit((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); }
  function garis(P, x) { var i = 0; if (x <= P[0][0]) return P[0][1]; while (i < P.length - 2 && x > P[i + 1][0]) i++; return P[i][1] + (P[i + 1][1] - P[i][1]) * jepit((x - P[i][0]) / (P[i + 1][0] - P[i][0]), 0, 1); }
  J.KUMIS = [{ id: "tipis", n: "Tipis" }, { id: "tebal", n: "Tebal rapi" }, { id: "lebat", n: "Lebat" }, { id: "baplang", n: "Baplang" }, { id: "tapal", n: "Tapal kuda" }, { id: "juntai", n: "Menjuntai" }];
  J.JANGGUT = [{ id: "bayang", n: "Tumbuh tiga hari" }, { id: "cambang", n: "Cambang" }, { id: "bibir", n: "Bawah bibir" }, { id: "kambing", n: "Kambing" }, { id: "rahang", n: "Garis rahang" }, { id: "penuh", n: "Penuh rapi" }, { id: "brewok", n: "Brewok lebat" }, { id: "panjang", n: "Panjang" }];
  /* ---------- daerah tumbuh: 0 = tidak ada, 1 = rapat ---------- */
  function atas(x) { return -5.3 - .85 * Math.pow(x / 2.45, 2); } function bawah(x) { return -7.72 + 1.5 * Math.pow(x / 2.45, 2); }
  function bidang(y, lo, hi, t) { return halus(lo - t, lo + t, y) * halus(hi + t, hi - t, y); }
  function kumis(id, x, y, z) {
    x = Math.abs(x); if (z < 8 || y > -4 || y < -10.6 || x > 3.3) return 0; var pl = Math.min(-4.3, -4.3 - .62 * (x - 1.5)), bl = x < 2.45 ? atas(x) : -6.15 - (x - 2.45) * 1.2, r = bidang(y, bl + .1, pl - .05, .2), cl = .45 + .55 * halus(.05, .35, x);
    if (id === "tipis") return bidang(y, bl + .08, bl + .42, .07) * halus(2.5, 2.2, x) * halus(.1, .22, x);
    if (id === "tebal") return r * cl * halus(2.65, 2.35, x); if (id === "baplang") return r * cl * halus(2.25, 1.7, x); if (id === "lebat") return Math.max(r, x > 2.3 ? bidang(y, -7, -5.2, .2) * halus(3.1, 2.7, x) : 0);
    if (id === "tapal") return Math.max(r * cl * halus(3, 2.7, x), y < -5.4 ? bidang(x, 2.45 - .25 * halus(-7, -9, y), 3.15 - .3 * halus(-7, -9.5, y), .1) * halus(-9.7, -9.2, y) * halus(9.2, 10, z) : 0); if (id === "juntai") return r * halus(.55, .9, x) * halus(2.65, 2.35, x); return 0;
  }
  /* PIPI: batas atas di pipi, DAGU: batas bawah, RHG: garis rahang, BLK: batas belakang (z) di depan telinga */
  var PIPI = [[10, -6.7], [18, -6.2], [27, -5.6], [33, -4.8], [36, -3.4], [37.5, -1], [39, 1.6], [41, 3.6]], DAGU = [[0, -12.8], [35, -11.8], [52, -10], [64, -8.2], [76, -6.6]], RHG = [[0, -9.9], [25, -9.3], [42, -7.7], [52, -6.1], [62, -4.5]], BLK = [[-10, 3.4], [-8, 3.8], [-6.8, 4.6], [-5.6, 5.5], [-4.6, 6], [-3, 6], [0, 6.05], [1.2, 5.2], [2.2, 3.8], [4, 3]];
  var ATAS = [3.8, 1.4]; /* pudar di ujung atas; lebih rendah pada kepala yang dicukur */
  J.cukur = function (id) { return id === "mohawk" || id === "botak"; };
  function samping(y, z, bw) { var b = garis(BLK, y); void b; /* tepi depan mengikuti garis pelipis, tidak lurus seperti guntingan */ var dp = 8.25 + .12 * Math.sin(y * 5.1) + .08 * Math.sin(y * 11.7 + 1), ujung = bw + .35 * (8 - z); return halus(dp, dp - 1, z) * halus(ATAS[0], ATAS[1], y) * halus(ujung - .9, ujung + 1.3, y); }
  function janggut(id, x, y, z) {
    x = Math.abs(x); var th = Math.atan2(x, z) * 57.2958, bibir = x < 2.45 && y > bawah(x) - .12, dagu = garis(DAGU, th), bl = garis(BLK, y), depan = halus(bl, bl + .65, z), tuju; if (z < 1 || y > 3.8 || bibir && y < -3.9 && id !== "bayang" || y < dagu - .4) return 0;
    var ps = id === "brewok" || id === "panjang" ? 1 : .6, pipi = th > 11 && x > 2.45 ? halus(garis(PIPI, th) + ps * .6, garis(PIPI, th) - ps, y) : y < -6.2 ? 1 : 0, lekuk = 1 - .8 * bidang(y, -8.15, -7.6, .15) * halus(.5, .8, x) * halus(2.4, 1.8, x), penuh = pipi * (1 - halus(-4.4, -2.6, y) * (1 - halus(8.4, 7.2, z))) * lekuk * depan * halus(ATAS[0], ATAS[1], y) * halus(dagu - .3, dagu + .5, y);
    if (id === "bayang") { if (x < 2.45 && y < atas(x) + .05 && y > bawah(x) - .1) return 0; return Math.max(penuh * .9, kumis("lebat", x, y, z) * .9); }
    if (id === "cambang") return samping(y, z, -4.6) * depan;
    if (id === "bibir") return bidang(y, -8.8, -7.85, .25) * halus(.72 - .45 * halus(-7.8, -8.8, y), .3 - .3 * halus(-7.8, -8.8, y), x) * halus(8, 9, z);
    if (id === "kambing") return Math.max(janggut("bibir", x, y, z), y < -8.1 ? halus(2.15, 1.5, x) * halus(-8.2, -8.9, y + x * .15) * halus(-12.6, -12, y) * halus(9.4, 10.6, z) : 0);
    if (id === "rahang") { tuju = garis(RHG, th); return Math.max(bidang(y, tuju - 1.8, tuju, .15), samping(y, z, -7)) * depan * halus(dagu - .3, dagu + .5, y); }
    return penuh;
  }
  function rapat(g, x, y, z) { return Math.max(g.k ? kumis(g.k, x, y, z) : 0, g.j ? janggut(g.j, x, y, z) : 0); }
  /* gambar kecil untuk tombol */
  J.contoh = function (k, j) {
    var c = document.createElement("canvas"), x = c.getContext("2d"), n = 128, i, h; c.width = c.height = n; x.fillStyle = "#e3bd9c"; x.beginPath(); x.moveTo(12, 0); x.bezierCurveTo(8, 60, 22, 104, 50, 120); x.quadraticCurveTo(64, 127, 78, 120); x.bezierCurveTo(106, 104, 120, 60, 116, 0); x.fill(); x.strokeStyle = "#a06a55"; x.lineWidth = 3; x.lineCap = "round"; x.beginPath(); x.moveTo(52, 30); x.quadraticCurveTo(64, 38, 76, 30); x.stroke(); x.fillStyle = "#b8645c"; x.beginPath(); x.ellipse(64, 58, 21, 8, 0, 0, 7); x.fill();
    var P = x.getImageData(0, 0, n, n), D = P.data; for (h = 0; h < n; h++) for (i = 0; i < n; i++) { var q = (h * n + i) * 4; if (!D[q + 3]) continue; var xc = (i - 64) / 8.4, yc = -2.1 - (h + 2) * .074, zc = Math.sqrt(Math.max(.01, 1 - xc * xc / 40)) * 10.5, a = Math.max(k ? kumis(k, xc, yc, 11) : 0, j ? janggut(j, xc, yc, zc) : 0) * (j === "bayang" ? .45 : 1); if (a > .02) for (var e = 0; e < 3; e++) D[q + e] = D[q + e] * (1 - a) + [38, 26, 20][e] * a; } x.putImageData(P, 0, 0);
    x.strokeStyle = "#261a14"; x.lineWidth = 5; [-1, 1].forEach(function (s) { x.beginPath(); if (k === "baplang") { x.moveTo(64 + s * 16, 47); x.bezierCurveTo(64 + s * 34, 56, 64 + s * 46, 50, 64 + s * 44, 36); x.stroke(); } if (k === "juntai") { x.moveTo(64 + s * 18, 46); x.quadraticCurveTo(64 + s * 28, 60, 64 + s * 27, 116); x.stroke(); } }); if (j === "panjang") { x.fillStyle = "#261a14"; x.beginPath(); x.moveTo(30, 98); x.quadraticCurveTo(64, 160, 98, 98); x.fill(); } return c;
  };
  /* ---------- menumbuhkan helai ---------- */
  function balik(o) { if (!o.lk) return function (y) { return y; }; var P = Rias.YP, L = P.map(function (q) { return [q[1], q[0]]; }); return function (y) { var i = 0; while (i < L.length - 2 && y > L[i + 1][0]) i++; var a = L[i], b = L[i + 1]; return a[1] + (y - a[0]) / (b[0] - a[0]) * (b[1] - a[1]); }; }
  var TT = []; for (var t1 = 0; t1 < 5; t1++) for (var t2 = 0; t2 < 5 - t1; t2++) TT.push([t1 / 4, t2 / 4]);
  function benih(o, n, f) {
    var b = o.B.kulit, I = b.g.index.array, P = b.P, N = b.N, by = balik(o), L = [], s = 0, i, O = []; for (i = 0; i < I.length; i += 3) { var a = I[i] * 3, c = I[i + 1] * 3, d = I[i + 2] * 3, y = by(((P[a + 1] + P[c + 1] + P[d + 1]) / 3 - o.mata) * 100), z = (P[a + 2] + P[c + 2] + P[d + 2]) / 3; if (y > 4 || y < -14 || z < .005) continue; var ux = P[c] - P[a], uy = P[c + 1] - P[a + 1], uz = P[c + 2] - P[a + 2], vx = P[d] - P[a], vy = P[d + 1] - P[a + 1], vz = P[d + 2] - P[a + 2], l = Math.hypot(uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx), r = 0; for (var h = 0; h < 15 && r <= .01; h++) { var h1 = TT[h][0], h2 = TT[h][1], h0 = 1 - h1 - h2; r = f((P[a] * h0 + P[c] * h1 + P[d] * h2) * 100, by((P[a + 1] * h0 + P[c + 1] * h1 + P[d + 1] * h2 - o.mata) * 100), (P[a + 2] * h0 + P[c + 2] * h1 + P[d + 2] * h2) * 100); } if (r > .01) { s += l; L.push([s, a, c, d]); } }
    if (!L.length) return O; for (i = 0; i < n * 5 && O.length < n; i++) { var t = acak() * s, lo = 0, hi = L.length - 1; while (lo < hi) { var q = lo + hi >> 1; if (L[q][0] < t) lo = q + 1; else hi = q; } var e = L[lo], u = acak(), w = acak(); if (u + w > 1) { u = 1 - u; w = 1 - w; } var k = 1 - u - w, g = function (B, j) { return B[e[1] + j] * k + B[e[2] + j] * u + B[e[3] + j] * w; }, p = V(g(P, 0), g(P, 1), g(P, 2)), yc = by((p.y - o.mata) * 100); var rp = f(p.x * 100, yc, p.z * 100); if (rp * rp * .97 < acak()) continue; O.push({ r: rp, p: p, n: V(g(N, 0), g(N, 1), g(N, 2)).normalize(), x: p.x * 100, y: yc, i: e[1 + (k > u && k > w ? 0 : u > w ? 1 : 2)] / 3 }); } O.luas = s / 2; return O;
  }
  var AT = ["aDa", "aDb", "aNa", "aNb"];
  /* g: { k: kumis, j: janggut, w: warna, p: panjang, u: uban 0..1 } */
  J.pasang = function (o, g, warnaRambut, kecil) {
    ATAS = J.cukur(o.gy && o.gy.rambut) ? [1, -2.6] : [3.8, 1.4]; bibit = 9173; var X = Ekspresi, e = X.siapkan(o), H = new Gaya.Helai(o), G = new T.Group(), akar = [], w = g.w || warnaRambut || "#1a1310", pj = g.p || 1, m = o.mata, by = balik(o), lb = kecil ? 1.45 : 1, jl = kecil ? .55 : 1, pusat = V(0, m - .055, .02), dada = {}; void e;
    function zDada(y) { var k = Math.round(y * 100); if (dada[k] === undefined) dada[k] = Gaya.depanBaju(o, 0, k / 100); return dada[k]; }
    function helai(b, L, lebar) { L = L.map(function (q, i) { return i ? q.sub(b.p).multiplyScalar(.7 + .3 * b.r).add(b.p) : q; }); var a = H.P.length / 3; H.tambah(L, lebar * lb * (.2 + .8 * b.r), pusat); for (var i = H.P.length / 3 - a; i--;) akar.push(b.i); }
    /* arah awal rebah di kulit, lalu melengkung ke arah tujuan */
    function lengkung(b, pjg, ar, naik, tuju, lentur, n, ombak) { var d = ar.clone().addScaledVector(b.n, -ar.dot(b.n)).normalize().addScaledVector(b.n, naik).normalize(), p = b.p.clone().addScaledVector(b.n, -.0004), L = [p.clone()], st = pjg / (n - 1), f = acak() * 6; for (var i = 1; i < n; i++) { d.lerp(tuju, lentur).normalize(); p.addScaledVector(d, st); var q = p.clone(); if (ombak) { q.x += Math.sin(i * .9 + f) * ombak * i / n; q.z += Math.cos(i * 1.1 + f) * ombak * i / n; } L.push(q); } return L; }
    var ac = function (k) { return (acak() - .5) * k; }, BW = V(0, -1, 0);
    if (g.k) {
      var KM = { tipis: [900, .5, .0013], tebal: [2300, .75, .0017], lebat: [3000, 1.25, .0021], baplang: [2300, 1, .002], tapal: [3300, .85, .0018], juntai: [1300, .9, .0018] }[g.k];
      H.G = null; H.mut = { n: kecil ? 1 : 2, r: .0008, lb: g.k === "baplang" ? .95 : .62, gp: [g.k === "baplang" || g.k === "juntai" ? .009 : .0045, .4], ac: .0007, fk: 5, pd: g.k === "baplang" || g.k === "juntai" ? .15 : .4, lepas: g.k === "lebat" ? .06 : .025 }; benih(o, KM[0] * jl, function (x, y, z) { return kumis(g.k, x, y, z); }).forEach(function (b) {
        var s = b.x < 0 ? -1 : 1, ax = Math.abs(b.x), l = KM[1] / 100 * (.75 + acak() * .4) * (.5 + pj * .5), sm = halus(0, 1.6, ax), ar = V(s * (.35 + sm * 1.1) + ac(.35), -1 + ac(.2), 0);
        if (g.k !== "lebat") l = Math.min(l, Math.max(.0028, (b.y - (ax < 2.45 ? atas(ax) : -9)) / 100 * (g.k === "tipis" ? 1.6 : 1.15) + (ax > 2 ? .004 : .0012)));
        if (g.k === "tipis") ar = V(s * 1.6, -.6 + ac(.3), 0);
        if (g.k === "tapal" && b.y < -5.6) ar = V(ac(.3), -1, 0);
        if (g.k === "baplang") { var uj = halus(.3, 1.9, ax), L = [b.p.clone().addScaledVector(b.n, -.0004)], pn = (.006 + (.012 + .022 * pj) * uj * (.75 + .25 * acak())), P1 = V(s * .0245, m + Rias.yy(-5.75) / 100, b.p.z + .004), P2 = V(s * .041, m + Rias.yy(-5.95) / 100, b.p.z - .002), P3 = V(s * .05, m + Rias.yy(-5.05) / 100, b.p.z - .008), P4 = V(s * .0455, m + Rias.yy(-4.25) / 100, b.p.z - .008), tb = (1 - uj * .6) * .0035; if (uj > .25 && acak() < .75) { var c = new T.CatmullRomCurve3([b.p.clone(), b.p.clone().addScaledVector(b.n, .0025).add(V(s * .003, -.0012, 0)), P1.add(V(ac(tb), ac(tb), ac(tb))), P2.add(V(ac(tb), ac(tb), ac(tb))), P3.add(V(ac(tb * .7), ac(tb * .7), ac(tb))), P4]), ak = jepit(pn / .036, .35, 1); for (var i = 1; i < 14; i++) L.push(c.getPoint(i / 13 * ak)); helai(b, L, KM[2]); return; } ar = V(s * 1.8, -.7, 0); l = .007; }
        if (g.k === "juntai" && ax > 1.35) { l = (.03 + .05 * pj) * (.65 + acak() * .35); var T0 = lengkung(b, .013, V(s * 1.5, -1, 0), .4, V(s * .55, -1, .1).normalize(), .25, 5), a = T0[T0.length - 1], p = a.clone(), dd = V(s * .25, -1, .05).normalize(); for (var q = 0; q < 11; q++) { dd.lerp(BW, .22).normalize(); p.addScaledVector(dd, l / 11); p.x += (s * .0285 - p.x) * .1; var yk = by((p.y - m) * 100); if (yk < -9.5) p.z = Math.max(p.z, zDada(p.y) + .008); T0.push(p.clone()); } helai(b, T0, .002); return; }
        helai(b, lengkung(b, l, ar, g.k === "lebat" ? .55 : .32, V(s * sm * .5, -1, -.12).normalize(), .16, 6), KM[2]);
      });
    }
    if (g.j) {
      var JM = { bayang: [6500, .26, .0008], cambang: [3600, .95, .0013], bibir: [420, .75, .0016], kambing: [2300, 2.3, .0021], rahang: [5200, .85, .0013], penuh: [9000, 1.05, .0014], brewok: [8000, 2.4, .0022], panjang: [7000, 2.2, .003] }[g.j];
      H.G = null; H.mut = g.j === "bayang" ? { n: 1, r: 0, lb: .8, ac: 0, pd: .5, lepas: 0 } : { n: kecil ? 1 : 2, r: .0012, lb: .6, gp: [JM[1] > 1.5 ? .008 : .005, JM[1] > 1.5 ? .5 : .35], ac: JM[1] > 1.5 ? .0032 : .0012, fk: JM[1] > 1.5 ? 11 : 6, pd: .5, lepas: .05 }; benih(o, JM[0] * jl, function (x, y, z) { return janggut(g.j, x, y, z); }).forEach(function (b) {
        var ax = Math.abs(b.x), l = JM[1] / 100 * (.7 + acak() * .45) * (g.j === "bayang" ? .7 + pj * .3 : pj), dagu = halus(-7.6, -9.6, b.y), dp = halus(4.6, 1.2, ax), ar = V(ac(.5) + (ax > 3 ? Math.sign(b.x) * -.05 : 0), -1, ax > 4 ? .3 : 0), tj = V(-b.x * .06, -1, .22 * dagu).normalize();
        if (g.j === "kambing") { l *= .35 + .65 * dagu; if (b.y > -8.9) l = Math.min(l, .007); tj = V(-b.x * .28, -1, .25).normalize(); }
        if (g.j === "brewok") { l *= .4 + .6 * dagu; if (b.y > -8.4 && ax < 2.4) l = Math.min(l, .008); }
        if (g.j === "panjang") { l *= .45 + .3 * dagu; if (b.y > -8.4 && ax < 2.4) l = .009; else if (dagu > .3) l = (.035 + .085 * dp) * pj * (.7 + acak() * .4) * (.4 + .6 * dagu); }
        var pjg = l > .025, L = lengkung(b, l, ar, g.j === "bayang" ? .5 : pjg ? .55 : .38, tj, pjg ? .22 : .1, g.j === "bayang" ? 3 : pjg ? 14 : 6, pjg ? .0022 : l > .012 ? .0009 : 0);
        if (pjg) L.forEach(function (q, i) { var y = by((q.y - m) * 100); if (y < -11.5) { q.x *= 1 - .3 * halus(-12, -24, y); q.z = Math.max(q.z, zDada(q.y) + .007 + (i % 3) * .001); } });
        helai(b, L, JM[2]);
      });
    }
    /* bayangan akar di kulit, supaya helai tidak tampak melayang */
    var k = o.B.kulit, n = k.P.length / 3, A = new Float32Array(n), I = k.g.index.array, D = [], i, kf = g.j === "bayang" ? .34 : .45; for (i = 0; i < n; i++) if (k.P[i * 3 + 2] > .005) A[i] = rapat(g, k.P[i * 3] * 100, by((k.P[i * 3 + 1] - m) * 100), k.P[i * 3 + 2] * 100) * kf; for (i = 0; i < I.length; i += 3) if (A[I[i]] + A[I[i + 1]] + A[I[i + 2]] > .01) D.push(I[i], I[i + 1], I[i + 2]);
    if (D.length) {
      var gb = new T.BufferGeometry(); ["position", "normal"].concat(AT).forEach(function (q) { gb.setAttribute(q, k.g.attributes[q]); }); gb.setAttribute("aJ", new T.BufferAttribute(A, 1)); gb.setIndex(D); gb.dispose = function () { ["position", "normal"].concat(AT).forEach(function (q) { gb.deleteAttribute(q); }); T.BufferGeometry.prototype.dispose.call(gb); }; /* titiknya milik kulit, jangan ikut dibuang */
      var mb = new T.MeshLambertMaterial({ color: new T.Color(w).multiplyScalar(.7), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2 }); mb.onBeforeCompile = function (s) { s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nattribute float aJ;varying float vJ;varying vec3 vA;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvJ=aJ;vA=position;"); s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\nvarying float vJ;varying vec3 vA;" + Wajah.DERAU).replace("#include <map_fragment>", "diffuseColor.a=clamp(vJ*(.35+.95*n3(vA*vec3(2600.,1500.,2600.))),0.,.92);"); }; var qb = new T.Mesh(gb, Cukur.tambal(X.sambung(mb, "akar"), "cangkang")); qb.frustumCulled = false; qb.receiveShadow = true; qb.renderOrder = 1; G.add(qb);
    }
    if (H.P.length) {
      var gh = H.bentuk(), nv = akar.length, u = gh.attributes.aUban.array, hs = gh.attributes.aH.array; for (i = 0; i < nv; i++) { var ra = Math.abs(Math.sin(hs[i * 2 + 1] * 917.3) * 4375.85) % 1; u[i] = g.u ? g.u * .3 + (ra < g.u ? .42 : 0) : 0; } AT.forEach(function (q) { gh.setAttribute(q, new T.BufferAttribute(new Float32Array(nv * 3), 3)); });
      var mh = X.sambung(Gaya.bahanHelai(w, w, .52, 3), "jenggot"), q = new T.Mesh(gh, mh); q.customDepthMaterial = X.bayangan(); q.castShadow = g.j !== "bayang" || !!g.k; q.receiveShadow = true; q.frustumCulled = false; G.add(q); G.helai = q; G.akar = akar;
    }
    J.ikut(o, G); return G;
  };
  /* menyalin geseran kulit ke tiap helai */
  J.ikut = function (o, G) { G = G || o.jg; if (!G || !G.helai) return; var a = G.helai.geometry.attributes, k = o.B.kulit.g.attributes, R = G.akar; AT.forEach(function (q) { var A = a[q].array, B = k[q].array; for (var i = 0; i < R.length; i++) { var r = R[i] * 3, j = i * 3; A[j] = B[r]; A[j + 1] = B[r + 1]; A[j + 2] = B[r + 2]; } a[q].needsUpdate = true; }); };
  J.kalimat = function (g) { if (!g || !g.k && !g.j) return ""; var c = function (L, i) { return L.filter(function (q) { return q.id === i; })[0].n.toLowerCase(); }, o = []; if (g.k) o.push("kumis " + c(J.KUMIS, g.k)); if (g.j) o.push("janggut " + c(J.JANGGUT, g.j)); var s = o.join(" dan "), w = Gaya.WARNA.filter(function (q) { return q[1] === g.w; })[0]; return s.charAt(0).toUpperCase() + s.slice(1) + (g.w ? ", " + (w ? w[0].toLowerCase() : "warna sendiri") : "") + (g.u >= .1 ? ", beruban" : ""); };
  return J;
})();

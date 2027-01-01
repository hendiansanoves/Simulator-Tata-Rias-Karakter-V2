/* Softlens: gambar iris dilukis di kanvas lalu dipasang pada bola mata. Mata kiri dan kanan bisa berbeda. */
window.Softlens = (function () {
  "use strict";
  var T = THREE, L = {}, PI2 = Math.PI * 2, sd = 1, N = 1024, R0 = .115 * N, simpan = {};
  function acak() { sd = sd * 16807 % 2147483647; return sd / 2147483647; }
  function bulat(x, r, w) { x.fillStyle = w; x.beginPath(); x.arc(0, 0, r, 0, PI2); x.fill(); }
  function cincin(x, r, t, w) { x.strokeStyle = w; x.lineWidth = t; x.beginPath(); x.arc(0, 0, r, 0, PI2); x.stroke(); }
  /* iris berserat. c: luar, tengah, dekat manik; q: ukuran manik, tepi: warna garis tepi */
  function iris(x, r, c, q, tepi, serat) {
    var g = x.createRadialGradient(0, 0, r * .2, 0, 0, r), i; g.addColorStop(0, c[2]); g.addColorStop(.42, c[1]); g.addColorStop(.85, c[0]); g.addColorStop(1, tepi || "#0b0808"); bulat(x, r, g); x.save(); x.beginPath(); x.arc(0, 0, r, 0, PI2); x.clip();
    for (i = 0; i < 260; i++) { var a = acak() * PI2, d = r * (.26 + acak() * .2), e = r * (.62 + acak() * .36), b = (acak() - .5) * .09; x.strokeStyle = acak() > .45 ? "rgba(255,255,255," + (.06 + acak() * .22) * (serat || 1) + ")" : "rgba(0,0,0," + (.08 + acak() * .24) + ")"; x.lineWidth = r * (.006 + acak() * .014); x.beginPath(); x.moveTo(Math.cos(a) * d, Math.sin(a) * d); x.quadraticCurveTo(Math.cos(a + b) * (d + e) / 2, Math.sin(a + b) * (d + e) / 2, Math.cos(a + b * .4) * e, Math.sin(a + b * .4) * e); x.stroke(); }
    x.restore(); g = x.createRadialGradient(0, 0, r * .8, 0, 0, r); g.addColorStop(0, "rgba(0,0,0,0)"); g.addColorStop(1, tepi || "rgba(8,6,8,.9)"); bulat(x, r, g); if (q) manik(x, r * q);
  }
  function manik(x, r) { var g = x.createRadialGradient(0, 0, r * .8, 0, 0, r * 1.12); g.addColorStop(0, "#020202"); g.addColorStop(1, "rgba(2,2,2,0)"); bulat(x, r * 1.12, g); }
  function terang(a, b, c) { return function (x, r) { iris(x, r, [a, b, c], .33); }; }
  function celah(x, r, l) { x.fillStyle = "#020202"; x.beginPath(); x.moveTo(0, -r * .86); x.quadraticCurveTo(r * l, 0, 0, r * .86); x.quadraticCurveTo(-r * l, 0, 0, -r * .86); x.fill(); }
  /* warna alami: iris redup, manik besar, dan garis tepi lembut seperti mata asli */
  function alami(a, b, c) { return function (x, r) { iris(x, r, [a, b, c], .37, null, .38); }; }
  L.DAFTAR = [
    { id: "hitam", n: "Hitam alami", f: alami("#0d0806", "#160d09", "#21130c") }, { id: "tua", n: "Cokelat tua", f: alami("#1f0f07", "#351b0c", "#472712") }, { id: "muda", n: "Cokelat muda", f: alami("#2f1b0d", "#4b2e17", "#614023") }, { id: "madu", n: "Cokelat madu", f: alami("#3a2410", "#5e3b19", "#775429") },
    { id: "hazel", n: "Hazel", f: alami("#2b2b1a", "#4a3f24", "#5c3f1e") }, { id: "zaitun", n: "Hijau zaitun", f: alami("#25291c", "#3e432c", "#535034") }, { id: "abutua", n: "Abu-abu tua", f: alami("#1f2528", "#373f43", "#4c5355") }, { id: "abu", n: "Abu-abu muda", f: alami("#3c4549", "#626b6f", "#7b8182") },
    { id: "birutua", n: "Biru tua", f: alami("#121a28", "#212f43", "#374758") }, { id: "biru", n: "Biru keabuan", f: alami("#263a4a", "#456073", "#64798a") },
    { id: "langit", n: "Biru terang", k: 1, f: terang("#1f5fae", "#4b93d8", "#9ccbef") }, { id: "hijau", n: "Hijau terang", k: 1, f: terang("#1f7a45", "#4cab67", "#b3c86a") }, { id: "ungu", n: "Ungu", k: 1, f: terang("#5a2fa6", "#8f62d6", "#c9a5f2") }, { id: "emas", n: "Emas", k: 1, f: terang("#c07d0c", "#eab630", "#ffe58a") }, { id: "es", n: "Biru es", k: 1, f: function (x, r) { iris(x, r, ["#8fc3dd", "#cbe8f5", "#eefaff"], .24, "#234a66"); } },
    { id: "vampir", n: "Vampir", k: 1, f: function (x, r) { iris(x, r, ["#8f0410", "#e01a1f", "#ff6a3c"], .27, "#1c0003"); } },
    { id: "kucing", n: "Kucing", k: 1, f: function (x, r) { iris(x, r, ["#7f9c14", "#cfd62e", "#f6ee7c"], 0, "#1d2a05"); celah(x, r, .34); } },
    { id: "naga", n: "Naga", k: 1, f: function (x, r) { iris(x, r, ["#a5230a", "#f0781a", "#ffd34a"], 0, "#230500", 1.4); x.strokeStyle = "rgba(60,8,0,.5)"; x.lineWidth = r * .02; for (var j = 0; j < 4; j++) for (var i = 0; i < 26; i++) { var a = (i + j % 2 / 2) / 26 * PI2, d = r * (.5 + j * .13); x.beginPath(); x.arc(Math.cos(a) * d, Math.sin(a) * d, r * .07, a - 1.6, a + 1.6); x.stroke(); } celah(x, r, .22); } },
    { id: "zombi", n: "Zombi", k: 1, f: function (x, r) { iris(x, r, ["#aeb9ac", "#d5dcd0", "#e6eae0"], 0, "#7c8a80", .7); bulat(x, r * .3, "rgba(110,122,116,.55)"); } },
    { id: "arwah", n: "Arwah putih", k: 1, f: function (x, r) { bulat(x, r * 1.02, "#f1f1ec"); cincin(x, r, r * .04, "rgba(120,130,130,.45)"); manik(x, r * .11); } },
    { id: "buta", n: "Putih penuh", k: 1, f: function (x, r) { bulat(x, r * 2.55, "#f0eee8"); } },
    { id: "gelap", n: "Hitam penuh", k: 1, f: function (x, r) { bulat(x, r * 2.55, "#040405"); } },
    { id: "iblis", n: "Iblis", k: 1, f: function (x, r) { bulat(x, r * 2.55, "#080304"); iris(x, r, ["#c20a0a", "#ff3b1a", "#ffc23a"], 0, "#2a0000", 1.3); celah(x, r, .26); } },
    { id: "spiral", n: "Spiral", k: 1, f: function (x, r) { bulat(x, r, "#f4f0ea"); x.lineWidth = r * .1; x.strokeStyle = "#101014"; x.lineCap = "round"; x.beginPath(); for (var i = 0; i < 260; i++) { var a = i * .092, d = r * .036 * a; if (d > r * .93) break; x.lineTo(Math.cos(a) * d, Math.sin(a) * d); } x.stroke(); cincin(x, r * .95, r * .09, "#101014"); } },
    { id: "galaksi", n: "Galaksi", k: 1, f: function (x, r) { iris(x, r, ["#160a3c", "#5a2aa8", "#e06ad0"], .24, "#05020f", .8); x.save(); x.beginPath(); x.arc(0, 0, r * .95, 0, PI2); x.clip(); for (var i = 0; i < 70; i++) { var a = acak() * PI2, d = r * (.3 + acak() * .62), s = r * (.008 + acak() * acak() * .035); x.fillStyle = ["#ffffff", "#9fe0ff", "#ffc9f2"][i % 3]; x.beginPath(); x.arc(Math.cos(a) * d, Math.sin(a) * d, s, 0, PI2); x.fill(); } x.restore(); } },
    { id: "siborg", n: "Siborg", k: 1, f: function (x, r) { bulat(x, r, "#071219"); [[.92, .05, 0, 6.28], [.72, .1, .3, 2], [.72, .1, 2.4, 4.1], [.72, .1, 4.5, 6.1], [.5, .04, 0, 6.28]].forEach(function (q) { x.strokeStyle = "#38e4ff"; x.lineWidth = r * q[1]; x.beginPath(); x.arc(0, 0, r * q[0], q[2], q[3]); x.stroke(); }); for (var i = 0; i < 24; i++) { x.save(); x.rotate(i / 24 * PI2); x.fillStyle = "#1f8ea6"; x.fillRect(r * .8, -r * .012, r * .07, r * .024); x.restore(); } bulat(x, r * .2, "#c9fbff"); } },
    { id: "boneka", n: "Boneka", k: 1, f: function (x, r) { iris(x, r * 1.12, ["#d14a86", "#f58fb6", "#ffd9e6"], .36, "#4a1029"); x.fillStyle = "rgba(255,255,255,.92)"; [[-.36, -.38, .15], [.34, .36, .08]].forEach(function (q) { x.beginPath(); x.arc(r * q[0], r * q[1], r * q[2], 0, PI2); x.fill(); }); } }
  ];
  function cari(id) { return L.DAFTAR.filter(function (q) { return q.id === id; })[0]; } L.cari = cari;
  /* gambar kecil untuk tombol */
  L.contoh = function (id) { if (simpan[id]) return simpan[id]; var c = document.createElement("canvas"), x, q = cari(id); c.width = c.height = 128; x = c.getContext("2d"); x.translate(64, 64); x.beginPath(); x.arc(0, 0, 62, 0, PI2); x.clip(); x.fillStyle = "#e9e4de"; x.fillRect(-64, -64, 128, 128); sd = 91; if (q) q.f(x, 44); return simpan[id] = c; };
  /* s: { a: mata kiri layar, b: mata kanan layar, u: 1 = iris besar } */
  L.pasang = function (o, s) {
    var m = o.mm.material; if (o.tekLensa) { o.tekLensa.dispose(); o.tekLensa = null; } if (!s || !s.a && !s.b) { m.map = o.B.mata.tek; m.needsUpdate = true; return; }
    var c = document.createElement("canvas"), x, dasar = o.B.mata.tek; c.width = c.height = N; x = c.getContext("2d"); x.imageSmoothingQuality = "high"; x.drawImage(dasar.image, 0, 0, N, N);
    [[s.a, .705, .295], [s.b, .2925, .71]].forEach(function (q) { var l = cari(q[0]); if (!l) return; x.save(); x.beginPath(); x.arc(q[1] * N, q[2] * N, R0 * 2.35, 0, PI2); x.clip(); x.translate(q[1] * N, q[2] * N); sd = 91; l.f(x, R0 * (s.u ? 1.17 : 1.02)); x.restore(); });
    var t = new T.CanvasTexture(c); t.colorSpace = dasar.colorSpace; t.anisotropy = 4; o.tekLensa = t; m.map = t; m.needsUpdate = true;
  };
  L.kalimat = function (s) { if (!s || !s.a && !s.b) return ""; var n = function (i) { var q = cari(i); return q ? q.n.toLowerCase() : "tanpa"; }; return "Softlens " + (s.a === s.b ? n(s.a) : "kiri " + n(s.a) + ", kanan " + n(s.b)) + (s.u ? ", iris besar" : ""); };
  return L;
})();

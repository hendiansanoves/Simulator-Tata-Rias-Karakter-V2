/* Menyimpan permainan di perangkat supaya bisa dibuka lagi tanpa internet.
   Hanya berjalan saat dibuka lewat alamat web (https), tidak saat index.html diklik dua kali. */
(function () {
  if (!/^http/.test(location.protocol)) return;
  var m = document.createElement("link"); m.rel = "manifest"; m.href = "manifest.webmanifest"; document.head.append(m);
  if (!("serviceWorker" in navigator)) return;
  var baru = !navigator.serviceWorker.controller;
  window.addEventListener("load", function () {
    navigator.serviceWorker.register("sw.js").then(function () { return navigator.serviceWorker.ready; }).then(function () {
      if (!baru) return; var i = document.getElementById("info"); i.textContent = "Tersimpan. Permainan sudah bisa dibuka tanpa internet."; 
    }).catch(function () { /* tanpa penyimpanan, permainan tetap jalan selama ada internet */ });
  });
})();

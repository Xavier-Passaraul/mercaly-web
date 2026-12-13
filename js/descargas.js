// MerkalyGo · botón «Descargar para Windows»: lee la última versión publicada (latest.yml, el mismo archivo que usan
// las actualizaciones automáticas del programa) y arma el enlace al instalador. Sin versión publicada, avisa y no rompe.
(function () {
  var BASE = "https://wmhfdfvrrtnuamoglmpi.supabase.co/storage/v1/object/public/descargas/windows";
  var box = document.getElementById("descarga");
  if (!box) return;
  var link = box.querySelector("[data-descarga-link]");
  var info = box.querySelector("[data-descarga-info]");

  function parse(text) {
    var version = /^version:\s*['"]?([0-9][\w.-]*)['"]?\s*$/m.exec(text);
    var path = /^path:\s*['"]?([\w.-]+\.exe)['"]?\s*$/m.exec(text);
    var size = /^\s+size:\s*(\d+)\s*$/m.exec(text);
    if (!version || !path) return null;
    return { version: version[1], path: path[1], sizeMb: size ? Math.round(Number(size[1]) / 1048576) : null };
  }

  function sinVersion() {
    box.setAttribute("data-estado", "pronto");
    link.textContent = "Crear mi cuenta";
    link.setAttribute("href", "registro.html");
    info.textContent = "El instalador estará disponible muy pronto. Mientras tanto, ya podés crear tu cuenta.";
  }

  if (!window.fetch) return sinVersion();
  fetch(BASE + "/latest.yml", { credentials: "omit", cache: "no-store" })
    .then(function (r) { return r.ok ? r.text() : null; })
    .then(function (text) {
      var p = text && parse(text);
      if (!p) return sinVersion();
      box.setAttribute("data-estado", "listo");
      link.setAttribute("href", BASE + "/" + encodeURIComponent(p.path));
      link.setAttribute("download", "");
      link.textContent = "Descargar para Windows";
      info.textContent = "Versión " + p.version + (p.sizeMb ? " · " + p.sizeMb + " MB" : "") + " · Windows 10 u 11 de 64 bits";
    })
    .catch(sinVersion);
})();

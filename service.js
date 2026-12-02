/* TV Home – Lader für den Hintergrunddienst in TizenBrew.
   Holt den eigentlichen Dienst-Code vom TV-Home-Server im Heimnetz und führt ihn mit
   vm.runInContext aus – genau so, wie TizenBrew selbst Modul-Dienste startet
   (ein einfaches eval() ist im TizenBrew-Dienst auf dem TV nicht möglich).
   Erfolg und Fehler meldet er an den Server (GET /diag, steht im nginx-Log).
   ES5, weil TizenBrew alte Node-Versionen nutzt. */
var http = require('http');
var vm = require('vm');
var BASE = 'http://192.168.183.5:8097';
var LOADER = '1.3.0';
var tries = 0;

function report(what) {
  try {
    http.get(BASE + '/diag?loader=' + LOADER + '&m=' + encodeURIComponent(String(what).slice(0, 300)))
      .on('error', function () {});
  } catch (e) {}
}

function retry(why) {
  tries++;
  if (tries <= 3 || tries % 10 === 0) report('retry ' + tries + ': ' + why);
  setTimeout(load, Math.min(60000, 3000 * tries));
}

function run(code) {
  var sandbox = {
    require: require, tizen: tizen, console: console, Buffer: Buffer,
    setTimeout: setTimeout, clearTimeout: clearTimeout,
    setInterval: setInterval, clearInterval: clearInterval
  };
  vm.runInContext(code, vm.createContext(sandbox));
}

function load() {
  var req = http.get(BASE + '/service/tvhome-service.js?t=' + Date.now(), function (res) {
    var code = '';
    res.setEncoding('utf8');
    res.on('data', function (c) { code += c; });
    res.on('end', function () {
      if (res.statusCode !== 200) return retry('HTTP ' + res.statusCode);
      try { run(code); report('loaded'); }
      catch (e) { retry('run ' + (e && e.message ? e.message : e)); }
    });
  });
  req.on('error', function (e) { retry('fetch ' + (e && e.message ? e.message : e)); });
}

load();

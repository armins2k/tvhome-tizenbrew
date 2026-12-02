/* TV Home – Lader für den Hintergrunddienst in TizenBrew.
   Holt den eigentlichen Dienst-Code vom TV-Home-Server im Heimnetz und führt ihn aus.
   So brauchen Änderungen am Dienst keine Neuinstallation des Moduls am TV.
   ES5, weil TizenBrew alte Node-Versionen nutzt. */
var http = require('http');
var SRC = 'http://192.168.183.5:8097/service/tvhome-service.js';
var tries = 0;

function retry() {
  tries++;
  setTimeout(load, Math.min(60000, 3000 * tries));
}

function load() {
  http.get(SRC + '?t=' + Date.now(), function (res) {
    var code = '';
    res.setEncoding('utf8');
    res.on('data', function (c) { code += c; });
    res.on('end', function () {
      if (res.statusCode !== 200) return retry();
      try { eval(code); } catch (e) { retry(); }
    });
  }).on('error', retry);
}

load();

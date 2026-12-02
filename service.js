/* TV Home – Hintergrunddienst in TizenBrew.
   Die Startbildschirm-Seite selbst hat keinen Zugriff auf die Tizen-Schnittstelle.
   Dieser Dienst läuft im TizenBrew-Service (mit tizen-Objekt) und startet Apps auf Zuruf:
     GET http://127.0.0.1:8099/launch?app=<Tizen-App-ID>
     GET http://127.0.0.1:8099/ping
   Nur auf 127.0.0.1 erreichbar, also nur vom TV selbst. ES5, weil TizenBrew alte Node-Versionen nutzt. */
var http = require('http');
var url = require('url');

function reply(res, code, obj) {
  res.writeHead(code, { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' });
  res.end(JSON.stringify(obj));
}

var server = http.createServer(function (req, res) {
  var q = url.parse(req.url, true);
  if (q.pathname === '/ping') return reply(res, 200, { ok: true, service: 'tvhome', version: '1.1.0' });

  if (q.pathname === '/launch' && q.query.app) {
    var appId = String(q.query.app);
    if (!/^[A-Za-z0-9._-]{3,80}$/.test(appId)) return reply(res, 400, { ok: false, error: 'bad app id' });
    try {
      tizen.application.launch(appId,
        function () { reply(res, 200, { ok: true }); },
        function (e) { reply(res, 500, { ok: false, error: e && e.message ? e.message : String(e) }); });
    } catch (e) {
      reply(res, 500, { ok: false, error: String(e) });
    }
    return;
  }

  reply(res, 404, { ok: false });
});

server.on('error', function () { /* Port belegt: Dienst läuft schon */ });
server.listen(8099, '127.0.0.1');

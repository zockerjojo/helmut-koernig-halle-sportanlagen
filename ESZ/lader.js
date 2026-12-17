/* Lädt die normale Seite als Seite des Eissportzentrums.
   Die Seite selbst liegt eine Ebene höher. Mit <base href="../"> stimmen alle Pfade darin weiter,
   und mit window.HKH_HALLE = "esz" nimmt sie die Daten des Eissportzentrums. */
(async function () {
  var SEITEN = { Arbeitsplan: "Aufgaben und Arbeitsplan", Arbeitszeit: "Arbeitszeiterfassung", Nachrichten: "Nachrichten", Dienstplan: "Dienstplan", Adminpanel: "Benutzer Verwaltung", Website: "Website-Einstellungen" };
  var name = location.pathname.replace(/\.html$/, "").split("/").filter(Boolean).pop() || "";
  if (!SEITEN[name]) { location.replace("/ESZ/"); return; }
  try {
    var html = await (await fetch("../" + name + ".html", { cache: "no-cache" })).text();
    var kopf = '<base href="../"><script>window.HKH_HALLE="esz"<\/script>';
    html = html.replace(/<head>/i, "<head>" + kopf);
    html = html.replace(/<title>[^<]*<\/title>/i, "<title>Eissportzentrum/" + SEITEN[name] + "<\/title>");
    /* Kopfzeile der Seite: im Eissportzentrum steht dort nicht die Helmut-Körnig-Halle. */
    html = html.split('<span class="hkh-marke"><span>Helmut-Körnig-Halle</span>').join('<span class="hkh-marke"><span>Eissportzentrum</span>');
    document.open();
    document.write(html);
    document.close();
  } catch (err) {
    console.error(err);
    document.body.innerHTML = '<p style="font:18px system-ui;padding:24px">Keine Verbindung. Die Seite lädt gleich neu.</p>';
    setTimeout(function () { location.reload(); }, 8000);
  }
})();

/* Lädt die normale Seite unter /HKH/, damit die Adresse wie beim Eissportzentrum aussieht:
   dortmunder-sportstätten.de/HKH/Arbeitsplan. Die Seite selbst liegt eine Ebene höher.
   Mit <base href="../"> stimmen alle Pfade darin weiter. Die Daten sind die der Helmut-Körnig-Halle. */
(async function () {
  var SEITEN = { Arbeitsplan: 1, Arbeitszeit: 1, Nachrichten: 1, Dienstplan: 1, Adminpanel: 1, Website: 1, Veranstaltung: 1, Reinigungsplan: 1, Seminarraum: 1, Sportanlagen: 1, Pruefungen: 1 };
  var name = location.pathname.replace(/\.html$/, "").split("/").filter(Boolean).pop() || "";
  if (!SEITEN[name]) { location.replace("/"); return; }
  try {
    var html = await (await fetch("../" + name + ".html", { cache: "no-cache" })).text();
    html = html.replace(/<head>/i, '<head><base href="../">');
    document.open();
    document.write(html);
    document.close();
  } catch (err) {
    console.error(err);
    document.body.innerHTML = '<p style="font:18px system-ui;padding:24px">Keine Verbindung. Die Seite lädt gleich neu.</p>';
    setTimeout(function () { location.reload(); }, 8000);
  }
})();

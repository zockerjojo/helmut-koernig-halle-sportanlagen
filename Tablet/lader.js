/* Lädt die normale Seite (Dienstplan, Arbeitsplan oder Reinigungsplan) in die Tablet-Hülle.
   Ohne Anmeldung gibt es nur das Ansehen. Mit einer Anmeldung gelten die Rechte der Person.
   Ist das Tablet nicht freigeschaltet, geht es zur Freischaltung. */
(async function () {
  var SEITEN = { Dienstplan: 1, Arbeitsplan: 1, Veranstaltung: 1, Seminarraum: 1, Reinigungsplan: 1, Arbeitszeit: 1, Elmerhaus: 1 };
  var name = location.pathname.replace(/\.html$/, "").split("/").filter(Boolean).pop() || "";
  if (!SEITEN[name]) { location.replace("/Tablet/"); return; }
  /* „Aufgaben Elmerhaus“ ist die Arbeitsplan-Seite mit eigenen Daten, ohne Mitarbeiter und immer bearbeitbar */
  var ELMER = name === "Elmerhaus";
  /* Direkt aufgerufen: in die Tablet-Hülle, damit die Adresse gleich bleibt */
  if (window.top === window) { location.replace("/Tablet/#" + name); return; }
  try {
    var Z = await import("../js/zugang.js?v=1797832624");
    var s = await Z.sitzung();
    if (!s) { location.replace("/Tablet/"); return; }
    var html = await (await fetch("../" + (ELMER ? "Arbeitsplan" : name) + ".html", { cache: "no-cache" })).text();
    /* Die Hülle gilt für jede Seite. Ohne Anmeldung kommt der Nur-Ansehen-Schutz dazu, ebenso für jemanden
       aus dem anderen Bereich (ESZ): der ist hier Zuschauer, nur der Arbeitsplan gilt mit seinen eigenen Rechten. */
    var fremd = !s.tablett && !s.istAdmin && s.halle === "esz";
    var nurAnsehen = !ELMER && (s.tablett || (fremd && name !== "Arbeitsplan"));
    var kopf = '<base href="../"><script src="/Tablet/huelle.js?v=1797832624"><\/script>'
      + (ELMER ? '<script>window.HKH_ELMER=true<\/script>' : "")
      + (nurAnsehen ? '<script>window.HKH_ALS_TABLETT=true<\/script><script src="/Tablet/schutz.js?v=1797832624"><\/script>' : "");
    html = html.replace(/<head>/i, "<head>" + kopf);
    /* Raspberry Pi: der Hallenplan als fertiges Bild statt als SVG mit über 13.000 Linien. Das zeichnet sich viel schneller. */
    html = html.split("hallenplan-ebene-4.svg?v=3").join("hallenplan-ebene-4.webp?v=1");
    document.open();
    document.write(html);
    document.close();
  } catch (err) {
    console.error(err);
    document.body.innerHTML = '<p style="font:18px system-ui;padding:24px">Keine Verbindung. Die Seite lädt gleich neu.</p>';
    setTimeout(function () { location.reload(); }, 8000);
  }
})();

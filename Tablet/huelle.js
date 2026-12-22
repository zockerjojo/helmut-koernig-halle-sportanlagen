/* Tablet-Hülle: wird in jede Seite eingebunden, die in der Hülle (/Tablet/) läuft, mit oder ohne Anmeldung.
   Gibt Antippen und Tastendrücke an die Hülle weiter (Bildschirm wach, Zeit bis zur Abmeldung)
   und hält Links innerhalb der Seiten. Am Tablet wird nichts heruntergeladen und nichts gedruckt. */
(function () {
  var huelle = null;
  try { if (window.parent !== window && window.parent.hkhSeite) huelle = window.parent; } catch (x) {}
  if (!huelle) return;

  /* Das Logo steht schon oben in der Menüleiste der Hülle: auf den Seiten selbst nicht noch einmal. */
  var st = document.createElement("style");
  /* Raspberry Pi: keine Unschärfe-Effekte (backdrop-filter) und keine weichen Scroll-Animationen, das kostet dort viel Leistung */
  st.textContent = "*{-webkit-backdrop-filter:none !important; backdrop-filter:none !important; scroll-behavior:auto !important} html body .hkh-kopf{display:none !important} html body header.kopf:not(:has(.kopf-knoepfe)){display:none !important} html body .wrap{position:relative} html body header.kopf{position:absolute !important; top:12px; right:12px; padding:0 !important; margin:0 !important; z-index:5}";
  (document.head || document.documentElement).appendChild(st);

  /* Plan-Seiten (Arbeitsplan, Veranstaltung, Aufgaben Elmerhaus): der ganze Bildschirm wird genutzt,
     mit und ohne Anmeldung. Plan links über die ganze Höhe, rechts Werkzeug, Details und die Listen. */
  document.documentElement.classList.add("tg");
  var P = "html.tg #panel:has(#listen-tafel)";
  var lay = document.createElement("style");
  lay.textContent = [
    "html.tg body:has(#listen-tafel) { overflow:hidden; padding:0 !important }",
    "html.tg .wrap:has(#listen-tafel) { max-width:none !important; padding:12px !important }",
    "html.tg #live-text { display:none !important }",
    P + ":not([hidden]) { display:grid !important; grid-template-columns:minmax(0,1fr) minmax(360px,27%); --r3:auto; --r4:auto; --r5:auto; --r6:auto; --rf:minmax(0,1fr);"
      + " grid-template-rows:auto auto auto auto auto var(--r3) var(--r4) var(--r5) var(--r6) var(--rf); column-gap:12px; row-gap:0; height:calc(100vh - 24px - var(--hkh-tastatur, 0px)); padding-top:0 !important; margin:0 !important }",
    P + " > * { margin:0 !important }",
    /* Knöpfe oben rechts (Übersetzen, Verlauf, Filter): etwas kleiner und in der Höhe der Überschrift, damit sie nichts darunter überdecken */
    "html.tg .wrap:has(#listen-tafel) > header.kopf { top:12px !important; right:12px !important }",
    "html.tg .wrap:has(#listen-tafel) > header.kopf .rund-knopf { width:40px !important; height:40px !important }",
    "html.tg .wrap:has(#listen-tafel) > header.kopf .rund-knopf svg { width:20px !important; height:20px !important }",
    "html.tg .wrap:has(#listen-tafel) > header.kopf .kopf-knoepfe { gap:8px !important }",
    P + " > h1:not(.va-kopf) { display:flex; align-items:center }",
    P + " > h1 { grid-column:1 / -1; grid-row:1; min-height:40px; margin-bottom:10px !important; padding-right:110px; font-family:Barlow, system-ui, -apple-system, 'Segoe UI', sans-serif !important; font-weight:500 !important; font-size:calc(28px + var(--schrift-plus,0px)) !important; line-height:1.15 !important; text-transform:none !important; letter-spacing:0 !important }",
    P + " > .feld { grid-column:2; grid-row:2; margin-bottom:10px !important }",
    P + " > .leiste { grid-column:2; grid-row:3; margin-bottom:10px !important }",
    P + " > #karten-hinweis { grid-column:2; grid-row:4; margin-bottom:8px !important; min-height:0 }",
    P + " > #tafel, " + P + " > #vorlagen-tafel, " + P + " > #filter-tafel { grid-column:2; grid-row:5; max-height:min(48vh, calc(100vh - var(--hkh-tastatur, 0px) - 170px)); overflow:auto; margin-bottom:10px !important }",
    P + " > #map { grid-column:1; grid-row:2 / 11; position:relative !important; top:auto !important; height:100% !important; max-height:none !important; aspect-ratio:auto !important; min-height:0 }",
    P + " > #listen-tafel { grid-column:2; grid-row:6; max-height:none !important; height:100%; overflow:auto !important; margin-bottom:10px !important }",
    P + " > #erledigt-tafel { grid-column:2; grid-row:7; max-height:none !important; height:100%; overflow:auto !important; position:static !important; margin-bottom:10px !important }",
    /* Zukünftige Aufgaben zwischen erledigten und gelöschten */
    P + " > #zukunft-tafel { grid-column:2; grid-row:8; max-height:none !important; height:100%; overflow:auto !important; position:static !important; margin-bottom:10px !important }",
    P + " > #geloescht-tafel { grid-column:2; grid-row:9; max-height:none !important; height:100%; overflow:auto !important; position:static !important }",
    /* Zugeklappte Kästchen brauchen nur ihre Kopfzeile. Jedes aufgeklappte nimmt den Platz bis nach unten,
       mehrere aufgeklappte teilen ihn sich. Ist keins offen, bleibt der Rest unten leer. */
    P + ":has(> #listen-tafel:not(.zu)) { --r3:minmax(0,1.25fr); --rf:0px }",
    P + ":has(> #erledigt-tafel:not(.zu)) { --r4:minmax(0,1fr); --rf:0px }",
    P + ":has(> #zukunft-tafel:not(.zu)) { --r5:minmax(0,1fr); --rf:0px }",
    P + ":has(> #geloescht-tafel:not(.zu)) { --r6:minmax(0,1fr); --rf:0px }",
    /* Am Tablet keine Bilder oder Dateien anhängen oder öffnen */
    "html.tg #f-anhang-neu, html.tg input[type=file] { display:none !important }",
    "html.tg [data-datei] { pointer-events:none !important; opacity:.6 }",
    /* Ohne Anmeldung (nur ansehen) braucht es die Knöpfe oben rechts nicht, außer „Veranstaltungen“ zum Ansehen */
    "html.tablett .wrap:has(#listen-tafel) > .kopf .kopf-knoepfe > :not(#vorlagen-knopf) { display:none !important }",
    /* Am Tablet wird mit dem Finger gewischt, Scrollbalken braucht es nicht */
    "* { scrollbar-width:none !important }",
    "*::-webkit-scrollbar { display:none !important; width:0 !important; height:0 !important }",
  ].join("\n");
  (document.head || document.documentElement).appendChild(lay);

  /* Sicherheitshalber auch per Klick gesperrt: kein Dateifenster, kein Öffnen von Dateien */
  document.addEventListener("click", function (e) {
    var t = e.target && e.target.closest && e.target.closest('#f-anhang-neu, input[type="file"], [data-datei]');
    if (!t) return;
    e.preventDefault();
    e.stopImmediatePropagation();
  }, true);
  document.addEventListener("DOMContentLoaded", function () {
    var t = document.getElementById("f-zeilen-text"), l = document.getElementById("f-zeilen-leer");
    if (t) t.textContent = "Textzeilen (optional)";
    if (l) l.textContent = "Noch nichts dabei. Mit „+ Textzeile“ kommt etwas dazu.";
  });

  function sag(name) {
    try { if (huelle[name]) huelle[name](); } catch (x) {}
  }

  /* Bildschirmtastatur der Hülle an diese (neu aufgebaute) Seite anhängen */
  try { if (huelle.hkhTastaturAnhaengen) huelle.hkhTastaturAnhaengen(document); } catch (x) {}
  document.addEventListener("pointerdown", function () {
    sag("hkhWach");
    sag("hkhAktiv");
  }, true);
  document.addEventListener("keydown", function () { sag("hkhAktiv"); }, true);
  document.addEventListener("scroll", function () { sag("hkhAktiv"); }, true);


  /* Kein Drucken und kein Herunterladen am Tablet, mit und ohne Anmeldung */
  window.print = function () {};
  window.open = function () { return null; };
  var klick = HTMLAnchorElement.prototype.click;
  HTMLAnchorElement.prototype.click = function () {
    if (this.hasAttribute("download") || /^(blob:|data:)/.test(this.href || "")) return;
    return klick.apply(this, arguments);
  };
  document.addEventListener("keydown", function (e) {
    if ((e.ctrlKey || e.metaKey) && /^[ps]$/i.test(e.key)) { e.preventDefault(); e.stopPropagation(); }
  }, true);
  document.addEventListener("contextmenu", function (e) { e.preventDefault(); }, true);
  var weg = document.createElement("style");
  weg.textContent = "#drucken, #drucken-knopf, button.druck, [data-drucken], a[download] { display:none !important }";
  (document.head || document.documentElement).appendChild(weg);

  /* Links: nur die drei Seiten, und zwar innerhalb der Hülle. Fremde Adressen bleiben stehen. */
  var ERLAUBT = { "Dienstplan": 1, "Arbeitsplan": 1, "Veranstaltung": 1, "Seminarraum": 1, "Reinigungsplan": 1, "Arbeitszeit": 1, "Elmerhaus": 1 };
  document.addEventListener("click", function (e) {
    var a = e.target.closest && e.target.closest("a[href]");
    if (!a) return;
    e.preventDefault();
    if (a.hasAttribute("download") || /^(blob:|data:)/.test(a.href)) return;
    var u;
    try { u = new URL(a.href, location.href); } catch (x) { return; }
    if (u.origin !== location.origin) return;
    var name = u.pathname.replace(/\.html$/, "").split("/").filter(Boolean).pop() || "";
    if (ERLAUBT[name]) { try { huelle.hkhSeite(name); } catch (x) {} }
  }, true);
})();

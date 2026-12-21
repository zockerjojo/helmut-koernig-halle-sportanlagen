/* Nur lesen: zählt die Einträge je Datenbankbereich. Gibt keine Namen, Codes oder Inhalte aus.
   Aufruf in der Cloud Shell: NODE_PATH=functions/node_modules node wartung/bestand.cjs */
const admin = require("firebase-admin");
admin.initializeApp({
  credential: admin.credential.applicationDefault(),
  databaseURL: "https://koernig-halle-sportanlagen-default-rtdb.europe-west1.firebasedatabase.app",
});

const TAG = 864e5;
const anzahl = (v) => (v && typeof v === "object" ? Object.keys(v).length : v == null ? 0 : 1);
const kb = (v) => Math.round(JSON.stringify(v ?? null).length / 1024);
const alter = (ms) => (ms ? Math.floor((Date.now() - ms) / TAG) : null);

admin.database().ref().get().then((snap) => {
  const d = snap.val() || {};
  const zeilen = Object.keys(d).sort().map((k) => `${k.padEnd(24)} ${String(anzahl(d[k])).padStart(5)} Einträge ${String(kb(d[k])).padStart(6)} KB`);
  console.log(zeilen.join("\n"));
  console.log("Gesamt", kb(d), "KB\n");

  const benutzer = d.benutzer || {};
  const tabletts = d.tabletts || {};
  const geraete = Object.entries(d.geraete || {});
  const person = geraete.filter(([, g]) => g && g.benutzer);
  console.log("geraete: Personen", person.length, "| Admin oder sonstige", geraete.length - person.length);
  console.log("geraete: Benutzer gibt es nicht mehr", person.filter(([, g]) => !benutzer[g.benutzer]).length);
  console.log("geraete: älter als 90 Tage", geraete.filter(([, g]) => alter(g && g.seit) > 90).length);
  console.log("geraete: älter als 180 Tage", geraete.filter(([, g]) => alter(g && g.seit) > 180).length);
  console.log("geraete: zugleich als Tablet freigeschaltet", geraete.filter(([uid]) => tabletts[uid]).length);
  console.log("tabletts:", anzahl(tabletts));

  const anfragen = Object.values(d.anfragen || {});
  console.log("anfragen:", anfragen.length, "| älter als 1 Tag", anfragen.filter((a) => alter(a && (a.zeit || a.seit || a.t)) > 1).length);

  const push = d.push || {};
  for (const k of Object.keys(push)) console.log("push/" + k + ":", anzahl(push[k]));

  const sich = d.sicherungen || {};
  console.log("sicherungen:", anzahl(sich), Object.keys(sich).sort().slice(0, 3).join(" "), "…");

  const kennungen = Object.keys(d.kennungen || {});
  console.log("kennungen ohne Benutzer:", kennungen.filter((k) => !benutzer[k]).length);
  console.log("namen ohne Benutzer:", Object.keys(d.namen || {}).filter((k) => !benutzer[k]).length);
  console.log("passwoerter ohne Benutzer:", Object.values(d.passwoerter || {}).filter((b) => !benutzer[b]).length);
  process.exit(0);
}).catch((e) => { console.error("Fehler:", e.message); process.exit(1); });

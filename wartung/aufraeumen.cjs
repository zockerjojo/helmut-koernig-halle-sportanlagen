/* Räumt alte, nicht mehr benutzte Einträge in der Datenbank auf.
   Ohne --anwenden wird nur gezählt (Probelauf).
   - admins: altes Anmeldesystem, vom Code nicht mehr benutzt
   - arbeitsplanzugang: alter Extra-Code für den Arbeitsplan, vom Code nicht mehr benutzt
   - anfragen: QR-Anfragen von Tablets, die älter als 1 Tag sind
   Arbeitszeit und alle anderen Bereiche werden nicht angefasst.
   Aufruf in der Cloud Shell: NODE_PATH=functions/node_modules node wartung/aufraeumen.cjs [--anwenden] */
const admin = require("firebase-admin");
admin.initializeApp({
  credential: admin.credential.applicationDefault(),
  databaseURL: "https://koernig-halle-sportanlagen-default-rtdb.europe-west1.firebasedatabase.app",
});
const anwenden = process.argv.includes("--anwenden");
const db = admin.database();

(async () => {
  const [adm, apz, anf] = await Promise.all(["admins", "arbeitsplanzugang", "anfragen"].map((p) => db.ref(p).get()));
  const zahl = (s) => Object.keys(s.val() || {}).length;
  const u = {};
  if (adm.exists()) u.admins = null;
  if (apz.exists()) u.arbeitsplanzugang = null;
  let alt = 0;
  for (const [k, x] of Object.entries(anf.val() || {})) {
    if (!x || !x.ts || Date.now() - x.ts > 864e5) { u["anfragen/" + k] = null; alt++; }
  }
  console.log("admins:", zahl(adm), "| arbeitsplanzugang:", zahl(apz), "| anfragen alt:", alt, "von", zahl(anf));
  if (!anwenden) { console.log("Probelauf: nichts gelöscht. Zum Löschen --anwenden angeben."); process.exit(0); }
  if (Object.keys(u).length) await db.ref().update(u);
  const nach = await Promise.all(["admins", "arbeitsplanzugang", "anfragen"].map((p) => db.ref(p).get()));
  console.log("Gelöscht. Jetzt: admins", zahl(nach[0]), "| arbeitsplanzugang", zahl(nach[1]), "| anfragen", zahl(nach[2]));
  process.exit(0);
})().catch((e) => { console.error("Fehler:", e.message); process.exit(1); });

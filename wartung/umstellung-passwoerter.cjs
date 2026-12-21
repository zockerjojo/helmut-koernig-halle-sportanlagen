/* Einmalige Umstellung der Passwörter (Version 3).
   Bis jetzt stand jedes Passwort im Klartext in der Datenbank. Danach steht dort nur noch ein Prüfwert
   (PBKDF2-SHA256 mit festem Salz und 600.000 Durchläufen, wie pruefwert() in js/zugang.js).
   Dieses Skript rechnet die Prüfwerte aus, passt die Geräteeinträge an und baut passwoerter/ neu auf.

   Aufruf in der Cloud Shell, im Ordner mit dem Projekt (zuerst ohne --anwenden: das schreibt nichts):
     NODE_PATH=functions/node_modules node wartung/umstellung-passwoerter.cjs
     NODE_PATH=functions/node_modules node wartung/umstellung-passwoerter.cjs --anwenden

   Es gibt nur Zahlen aus, nie ein Passwort. Ein zweiter Lauf ist ungefährlich: Schon umgestellte Werte bleiben. */
const crypto = require("crypto");
const admin = require("firebase-admin");

const SALZ = "HKH-Passwort-v1";
const RUNDEN = 600000;
const DATENBANK = "https://koernig-halle-sportanlagen-default-rtdb.europe-west1.firebasedatabase.app";
const PRUEFWERT = /^[0-9a-f]{64}$/;

const pruefwert = (code) => crypto
  .pbkdf2Sync(Buffer.from(String(code).trim().toLowerCase(), "utf8"), Buffer.from(SALZ, "utf8"), RUNDEN, 32, "sha256")
  .toString("hex");

const anwenden = process.argv.includes("--anwenden");
const emulator = process.env.FIREBASE_DATABASE_EMULATOR_HOST;
admin.initializeApp(emulator
  ? { databaseURL: `http://${emulator}?ns=demo-hkh`, projectId: "demo-hkh" }
  : { credential: admin.credential.applicationDefault(), databaseURL: DATENBANK });
const db = admin.database();

async function main() {
  const wurzel = (await db.ref().get()).val() ?? {};
  const benutzer = wurzel.benutzer ?? {};
  const geraete = wurzel.geraete ?? {};
  const aenderungen = {};
  const passwoerter = {};
  const z = { benutzer: 0, schonUmgestellt: 0, umzustellen: 0, ohneCode: 0, doppelt: 0, geraete: 0, geraeteUmzustellen: 0 };

  for (const [bid, b] of Object.entries(benutzer)) {
    z.benutzer++;
    const code = b?.code == null ? "" : String(b.code);
    const start = b?.startcode == null ? "" : String(b.startcode);
    if (!code) { z.ohneCode++; continue; }
    const neuCode = PRUEFWERT.test(code) ? code : pruefwert(code);
    const neuStart = start ? (PRUEFWERT.test(start) ? start : pruefwert(start)) : null;
    if (neuCode !== code) aenderungen[`benutzer/${bid}/code`] = neuCode;
    if (neuStart && neuStart !== start) aenderungen[`benutzer/${bid}/startcode`] = neuStart;
    if (neuCode === code && (!start || neuStart === start)) z.schonUmgestellt++; else z.umzustellen++;
    for (const h of new Set([neuCode, neuStart].filter(Boolean))) {
      if (passwoerter[h] && passwoerter[h] !== bid) z.doppelt++;
      passwoerter[h] = bid;
    }
  }

  /* Geräte, die für einen Benutzer angemeldet sind: der Prüfwert muss zum neuen Benutzercode passen.
     Stimmt der gespeicherte Code noch mit dem Passwort überein, bleibt das Gerät angemeldet. */
  for (const [uid, g] of Object.entries(geraete)) {
    if (!g || !g.benutzer || typeof g.code !== "string") continue;
    z.geraete++;
    if (!PRUEFWERT.test(g.code)) {
      z.geraeteUmzustellen++;
      aenderungen[`geraete/${uid}/code`] = pruefwert(g.code);
    }
  }
  aenderungen["passwoerter"] = passwoerter;

  console.log(JSON.stringify({ modus: anwenden ? "anwenden" : "trockenlauf", ...z, passwoerterEintraege: Object.keys(passwoerter).length, schreibvorgaenge: Object.keys(aenderungen).length }, null, 1));

  if (z.doppelt > 0) {
    console.log("Abbruch: Zwei Benutzer haben dasselbe Passwort. Bitte zuerst im Admin Panel eines davon ändern. Es wurde nichts geschrieben.");
    process.exitCode = 1;
    return;
  }
  if (!anwenden) {
    console.log("Trockenlauf: nichts geschrieben. Zum Anwenden --anwenden angeben.");
    return;
  }

  await db.ref().update(aenderungen);

  const nach = (await db.ref("benutzer").get()).val() ?? {};
  const klartext = Object.values(nach).filter((b) => b?.code && !PRUEFWERT.test(b.code)).length
    + Object.values(nach).filter((b) => b?.startcode && !PRUEFWERT.test(b.startcode)).length;
  const pwNach = Object.keys((await db.ref("passwoerter").get()).val() ?? {}).length;
  console.log(JSON.stringify({ geschrieben: true, klartextWerteUebrig: klartext, passwoerterEintraegeNachher: pwNach }, null, 1));
}

main()
  .catch((err) => { console.error("Fehler:", err.message); process.exitCode = 1; })
  .finally(() => admin.app().delete());

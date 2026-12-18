// Firebase-Funktionen für die Push-Nachrichten der Startseite.
// Sie laufen bei Google, sobald jemand auf der Seite „Einstellungen Sportanlagen“ auf „Push senden“ drückt,
// und schicken dann eine Nachricht an alle Geräte, bei denen die Glocke an ist. Dazu Nachrichten ans Personal.
// Hochladen: im Ordner der Seite "firebase deploy --only functions" (siehe README.md).
const { onValueWritten, onValueCreated } = require("firebase-functions/v2/database");
const { onSchedule } = require("firebase-functions/v2/scheduler");
const { berlin, monatSchluessel, dienstAm, weiter } = require("./schicht.js");
const { initializeApp } = require("firebase-admin/app");
const { getDatabase } = require("firebase-admin/database");
const { getMessaging } = require("firebase-admin/messaging");

initializeApp();

const ORT = { region: "europe-west1", instance: "koernig-halle-sportanlagen-default-rtdb" };
const SEITE = "https://xn--dortmunder-sportsttten-i5b.de/";
/* Jede Nachricht sieht gleich aus, egal ob Aushang oder Anlage. Eine neue ersetzt die vorige auf dem Handy. */
const TITEL = "Helmut-Körnig-Halle";
const TEXT = "Es gibt Neuigkeiten";

/* Schickt eine Nachricht an alle angemeldeten Geräte. Ungültige Schlüssel werden aufgeräumt. */
async function senden(titel, text, tag) {
  const db = getDatabase();
  const abos = (await db.ref("push/abos").get()).val() ?? {};
  const tokens = Object.keys(abos);
  for (let i = 0; i < tokens.length; i += 500) {
    const teil = tokens.slice(i, i + 500);
    const antwort = await getMessaging().sendEachForMulticast({
      tokens: teil,
      webpush: {
        notification: { title: titel, body: text, icon: SEITE + "bilder/symbol-192.png", tag, renotify: true },
        fcmOptions: { link: SEITE },
      },
    });
    const weg = {};
    antwort.responses.forEach((r, j) => {
      const code = r.error?.code ?? "";
      if (!r.success && /registration-token-not-registered|invalid-registration-token|invalid-argument/.test(code)) weg[teil[j]] = null;
    });
    if (Object.keys(weg).length) await db.ref("push/abos").update(weg);
  }
}

/* Push an alle mit Glocke nur auf Knopfdruck auf der Seite „Einstellungen Sportanlagen“
   (zweimal tippen zum Bestätigen). Die Seite schreibt dafür push/anfrage.
   Speichern von Anlagen oder Aushang schickt nichts. */
exports.anfragePush = onValueWritten({ ref: "/push/anfrage/ts", ...ORT }, async (e) => {
  const vorher = e.data.before.val();
  const nachher = e.data.after.val();
  if (!nachher || nachher === vorher) return;
  await senden(TITEL, TEXT, "neuigkeiten");
});

/* Nachrichten ans Personal: Eine neue Nachricht für eine Person geht an alle Geräte, auf denen diese Person
   in den Einstellungen „Benachrichtigungen“ eingeschaltet hat (push/personen/<Person>/<Schlüssel>). */
exports.nachrichtPush = onValueCreated({ ref: "/nachrichten/{bid}/{nid}", ...ORT }, async (e) => {
  const n = e.data.val();
  if (!n || typeof n.text !== "string" || n.gelesen) return;
  const { bid, nid } = e.params;
  const db = getDatabase();
  const abos = (await db.ref(`push/personen/${bid}`).get()).val() ?? {};
  const tokens = Object.keys(abos);
  if (!tokens.length) return;
  const text = n.text.length > 180 ? n.text.slice(0, 177) + "…" : n.text;
  const antwort = await getMessaging().sendEachForMulticast({
    tokens,
    webpush: {
      notification: { title: `Neue Nachricht von ${n.von || "?"}`, body: text, icon: SEITE + "bilder/symbol-192.png", tag: `hkh-nachricht-${nid}` },
      fcmOptions: { link: SEITE + "Nachrichten" },
    },
  });
  const weg = {};
  antwort.responses.forEach((r, j) => {
    const code = r.error?.code ?? "";
    if (!r.success && /registration-token-not-registered|invalid-registration-token|invalid-argument/.test(code)) weg[tokens[j]] = null;
  });
  if (Object.keys(weg).length) await db.ref(`push/personen/${bid}`).update(weg);
});

/* An alle Geräte einer Person (push/personen/<bid>), wie bei den Nachrichten. */
async function anPerson(bid, titel, text, tag, ziel) {
  const db = getDatabase();
  const abos = (await db.ref(`push/personen/${bid}`).get()).val() ?? {};
  const tokens = Object.keys(abos);
  if (!tokens.length) return false;
  const antwort = await getMessaging().sendEachForMulticast({
    tokens,
    webpush: {
      notification: { title: titel, body: text, icon: SEITE + "bilder/symbol-192.png", tag, renotify: true },
      fcmOptions: { link: SEITE + ziel },
    },
  });
  const weg = {};
  antwort.responses.forEach((r, j) => {
    const code = r.error?.code ?? "";
    if (!r.success && /registration-token-not-registered|invalid-registration-token|invalid-argument/.test(code)) weg[tokens[j]] = null;
  });
  if (Object.keys(weg).length) await db.ref(`push/personen/${bid}`).update(weg);
  return antwort.successCount > 0;
}

/* Erinnerung Zeiterfassung: Wer in den Einstellungen „Erinnerung per Push-Nachricht“ an hat (arbeitszeit/erinnerung/<bid>),
   bekommt 5, 10 oder 15 Minuten nach Dienstbeginn laut Dienstplan eine Nachricht, wenn er noch nicht im Dienst ist,
   und ebenso lange nach Dienstschluss, wenn er noch im Dienst ist. Jede Erinnerung kommt nur einmal. */
const FENSTER = 30 * 60000;   // so lange nach dem Zeitpunkt wird noch erinnert (falls ein Lauf ausfällt)
async function erinnern(jetzt) {
  const db = getDatabase();
  const einst = (await db.ref("arbeitszeit/erinnerung").get()).val() ?? {};
  const wer = Object.entries(einst).filter(([, e]) => e && e.an === true && [5, 10, 15].includes(e.min));
  if (!wer.length) return;
  const heute = berlin(jetzt);
  const gestern = berlin(jetzt - 24 * 3600000);
  /* Ein eigener Cache je Halle (HKH, ESZ), weil jede Halle ihren eigenen Dienstplan hat. */
  const monate = { hkh: {}, esz: {} };
  const basisVon = (h) => (h === "esz" ? "esz_dienstplan" : "dienstplan");
  const monat = async (halle, j, m) => {
    const k = monatSchluessel(j, m);
    const cache = monate[halle] ?? (monate[halle] = {});
    if (!(k in cache)) cache[k] = (await db.ref(`${basisVon(halle)}/monate/${k}/daten`).get()).val();
    return cache[k];
  };
  const status = (await db.ref("arbeitszeit/status").get()).val() ?? {};
  const erinnert = (await db.ref("arbeitszeit/erinnert").get()).val() ?? {};
  const neu = {};
  for (const [bid, e] of wer) {
    const b = (await db.ref(`benutzer/${bid}`).get()).val() ?? {};
    const name = b.name;
    if (!name || b.gesperrt === true) continue;
    const halle = b.halle === "esz" ? "esz" : "hkh";
    const spalte = typeof b.dienstplanSpalte === "string" ? b.dienstplanSpalte : "";
    const imDienst = !!status[bid]?.seit;
    const nach = e.min * 60000;
    for (const t of [gestern, heute]) {
      const d = dienstAm(await monat(halle, t.j, t.m), name, t.j, t.m, t.d, spalte);
      if (!d) continue;
      const tag = `${t.j}-${String(t.m).padStart(2, "0")}-${String(t.d).padStart(2, "0")}`;
      const an = d.beginn + nach, ab = d.ende + nach;
      /* anmelden vergessen: zwischen Beginn+X und Dienstschluss, und nur im Fenster danach */
      if (!imDienst && jetzt >= an && jetzt < Math.min(an + FENSTER, d.ende) && !erinnert[bid]?.[`${tag}-an`]) {
        await anPerson(bid, "Zeiterfassung", "Hast du vergessen dich anzumelden?", `hkh-erinnerung-${tag}-an`, "Arbeitszeit");
        neu[`${bid}/${tag}-an`] = jetzt;
      }
      if (imDienst && jetzt >= ab && jetzt < ab + FENSTER && !erinnert[bid]?.[`${tag}-ab`]) {
        await anPerson(bid, "Zeiterfassung", "Hast du vergessen dich abzumelden?", `hkh-erinnerung-${tag}-ab`, "Arbeitszeit");
        neu[`${bid}/${tag}-ab`] = jetzt;
      }
    }
  }
  /* Alte Merker (älter als 3 Tage) aufräumen */
  for (const [bid, m] of Object.entries(erinnert)) {
    for (const [k, ts] of Object.entries(m ?? {})) if (typeof ts !== "number" || ts < jetzt - 3 * 24 * 3600000) neu[`${bid}/${k}`] = null;
  }
  if (Object.keys(neu).length) await db.ref("arbeitszeit/erinnert").update(neu);
}

/* Wiederholen: Aufgaben mit wdh { alle, uhr, naechste, … } (siehe js/takt.js). Ist die Zeit da und die Aufgabe erledigt,
   wird sie wieder geöffnet. Ist sie noch offen, bleibt sie, wie sie ist. Danach kommt der nächste Termin. */
async function wiederholen(jetzt) {
  const db = getDatabase();
  const takt = await import("./takt.mjs");
  for (const basis of ["arbeitsplan", "esz_arbeitsplan", "veranstaltung", "elmerhaus"]) {
    const alle = (await db.ref(`${basis}/eintraege`).orderByChild("wdh/naechste").startAt(1).endAt(jetzt).get()).val() ?? {};
    const werte = {};
    for (const [id, e] of Object.entries(alle)) {
      const w = e?.wdh;
      if (!w || typeof w.naechste !== "number" || w.naechste > jetzt) continue;
      let naechste = w.naechste;
      for (let i = 0; i < 1000 && naechste <= jetzt; i++) {
        const n = weiter(naechste, w, takt);
        if (!n || n <= naechste) { naechste = null; break; }
        naechste = n;
      }
      if (naechste === null) werte[`${id}/wdh`] = null;
      else werte[`${id}/wdh/naechste`] = naechste;
      if (e.status === "erledigt") {
        werte[`${id}/status`] = "offen";
        werte[`${id}/erledigtAm`] = null;
        werte[`${id}/bearbeitetAm`] = null;
        const vid = db.ref(`${basis}/verlauf`).push().key;
        await db.ref(`${basis}/verlauf/${vid}`).set({ wer: "Wiederholung", was: "geoeffnet", titel: String(e.text ?? "").slice(0, 200), person: e.person ?? null, ts: jetzt });
      }
    }
    if (Object.keys(werte).length) await db.ref(`${basis}/eintraege`).update(werte);
  }
}

exports.alleFuenfMinuten = onSchedule({ schedule: "every 5 minutes", timeZone: "Europe/Berlin", region: "europe-west1" }, async () => {
  const jetzt = Date.now();
  try { await wiederholen(jetzt); } catch (err) { console.error("wiederholen", err); }
  try { await erinnern(jetzt); } catch (err) { console.error("erinnern", err); }
});

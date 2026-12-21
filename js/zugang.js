// Zugang für das Personal. Angemeldet wird allein mit dem persönlichen Code.
// Name, Farbe und Rechte stehen beim Benutzer in der Datenbank und werden nach
// der Anmeldung von dort geholt. Die Codes selbst stehen nur in der Datenbank,
// nie in diesen Dateien.
//
// Warum das Durchprobieren: Das Gerät muss der Datenbank sagen, wessen Code es
// eingibt, denn die Datenbank kann nicht suchen. Öffentlich lesbar sind darum
// nur die nackten Kennungen der Benutzer, ohne Namen, Farben oder Codes. Das
// Gerät probiert sie durch; angenommen wird ein Eintrag nur, wenn der Code
// wirklich zu dieser Kennung gehört. Das entscheidet die Datenbank, nicht diese
// Datei.
import { initializeApp, getApp, getApps } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import { HALLEN_KURZ } from "./halle.js?v=1797861927";
import { getAuth, onAuthStateChanged, signInAnonymously, signOut } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import { getDatabase, ref, get, set, update, onValue, remove, serverTimestamp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-database.js";
import { firebaseConfig } from "./config.js";

// Die öffentliche Anzeige hat die Verbindung oft schon aufgebaut. Dann wird dieselbe weiterbenutzt.
export const app = getApps().length ? getApp() : initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getDatabase(app);
export { ref, get, set, update, onValue, remove, serverTimestamp };

export const istRechteFehler = (err) => /permission[_ ]denied/i.test(`${err?.code ?? ""} ${err?.message ?? ""}`);

/* Die Bereiche, für die es ein Recht gibt. Der Schlüssel steht so auch in der Datenbank. */
/* Breite der Bildlaufleiste als CSS-Wert --sb. Damit steht die Kopfzeile auf jeder Seite genau 12 px vom Rand. */
function bildlaufBreite() { document.documentElement.style.setProperty("--sb", Math.max(0, window.innerWidth - document.documentElement.clientWidth) + "px"); }
if (typeof window !== "undefined" && document?.documentElement) {
  bildlaufBreite();
  window.addEventListener("resize", bildlaufBreite);
  window.addEventListener("load", bildlaufBreite);
  try { new ResizeObserver(bildlaufBreite).observe(document.documentElement); } catch (e) {}
}

export const BEREICHE = [
  { id: "reinigung", name: "Hallenreinigung", seite: "./Reinigungsplan", zusatz: "Gereinigte Bereiche eintragen und einsehen" },
  { id: "sportanlagen", name: "Einstellungen Sportanlagen", seite: "./Sportanlagen", zusatz: "Status der Anlagen und der Tribüne einstellen" },
  { id: "arbeitsplan", name: "Aufgaben und Arbeitsplan", seite: "./Arbeitsplan", zusatz: "Aufgaben und Pfeile auf dem Plan der Helmut-Körnig-Halle" },
  /* Nur ein Recht, keine eigene Seite: der Arbeitsplan des Eissportzentrums (im selben Arbeitsplan über den Umschalter HKH | ESZ) */
  { id: "esz_arbeitsplan", name: "Arbeitsplan ESZ", seite: "./Arbeitsplan", zusatz: "Aufgaben und Pfeile auf dem Plan des Eissportzentrums", nurRecht: true },
  { id: "veranstaltung", name: "Veranstaltung", seite: "./Veranstaltung", zusatz: "Aufgaben und Pfeile nur für Veranstaltungen, mit Vorlagen" },
  { id: "nachrichten", name: "Nachrichten", seite: "./Nachrichten", zusatz: "Nachrichten an Mitarbeiter senden, auch an alle", fuerAlle: true },
  { id: "seminarraum", name: "Seminarraum", seite: "./Seminarraum", zusatz: "Tische und Stühle im Seminarraum planen" },
  { id: "dienstplan", name: "Dienstplan", seite: "./Dienstplan", zusatz: "Ansehen und drucken kann jeder mit Code.", fuerAlle: true },
  { id: "arbeitszeit", name: "Arbeitszeiterfassung", seite: "./Arbeitszeit", zusatz: "Wer im Dienst ist und der eigene Kalender. Mehr über die Häkchen.", fuerAlle: true },
  { id: "pruefungen", name: "Prüfungen", seite: "./Pruefungen", zusatz: "Prüfungs- und Verpflichtungstermine der Hallen" },
  { id: "admin", name: "Benutzer Verwaltung", seite: "./Adminpanel", zusatz: "Benutzer, Passwörter und Rechte" },
  { id: "website", name: "Website-Einstellungen", seite: "./Website", zusatz: "Besucher, Sicherungen, Tablets und Verlauf", nurAdmin: true },
];

/* Feinere Rechte innerhalb eines Bereichs. Sie stehen beim Benutzer unter
   rechte.<bereich>_tun und gelten nur, wenn der Bereich selbst erlaubt ist.
   "vertreten" ändert nie, was jemand darf, sondern nur, für wen eingetragen wird. */
export const ZUSATZRECHTE = {
  reinigung: [
    { id: "vertreten", name: "Für andere Mitarbeiter eintragen", zusatz: "Kann umstellen, für wen gewischt wird. Die eigenen Rechte bleiben gleich." },
    { id: "uebermalen", name: "Fremde Farben übermalen", zusatz: "Darf Flächen anderer übermalen und wegradieren, auch alles zurücksetzen." },
  ],
  sportanlagen: [
    { id: "aushang", name: "Aushang bearbeiten", zusatz: "Text „Aushang am Sportlereingang“ auf der Startseite" },
  ],
  dienstplan: [
    { id: "bearbeiten", name: "Dienstplan bearbeiten", zusatz: "Darf Namen, Schichten, Veranstaltungen, Zeilen und Spalten eintragen und ändern." },
  ],
  veranstaltung: [
    { id: "prio", name: "Priorität ändern", zusatz: "Darf die Reihenfolge in „Alle Aufgaben“ umstellen." },
    { id: "vertreten", name: "Für andere Mitarbeiter eintragen", zusatz: "Kann umstellen, für wen Aufgaben angelegt werden." },
    { id: "vorlageSpeichern", name: "Veranstaltung neu anlegen und kopieren", zusatz: "Neue Veranstaltung mit leerem Plan anlegen und die Aufgaben in die nächste Veranstaltung kopieren." },
    { id: "vorlageLaden", name: "Veranstaltung laden", zusatz: "Darf eine gespeicherte Veranstaltung laden. Das ersetzt die geöffnete." },
    { id: "vorlageBearbeiten", name: "Veranstaltung speichern", zusatz: "Darf den Stand der geöffneten Veranstaltung speichern." },
    { id: "vorlageLoeschen", name: "Veranstaltung löschen", zusatz: "Darf gespeicherte Veranstaltungen endgültig löschen." },
  ],
  arbeitsplan: [
    { id: "prio", name: "Priorität ändern", zusatz: "Darf die Reihenfolge in „Alle Aufgaben“ umstellen." },
    { id: "vertreten", name: "Für andere Mitarbeiter eintragen", zusatz: "Kann umstellen, für wen Aufgaben angelegt werden." },
  ],
  esz_arbeitsplan: [
    { id: "prio", name: "Priorität ändern", zusatz: "Darf die Reihenfolge in „Alle Aufgaben“ umstellen." },
    { id: "vertreten", name: "Für andere Mitarbeiter eintragen", zusatz: "Kann umstellen, für wen Aufgaben angelegt werden." },
  ],
  arbeitszeit: [
    { id: "alleSehen", name: "Kalender aller Mitarbeiter sehen", zusatz: "Sieht die Zeiten aller im Kalender und den Verlauf. Ohne das nur den eigenen Kalender." },
    { id: "austragen", name: "Andere aus dem Dienst austragen", zusatz: "Darf Mitarbeiter, die gerade im Dienst sind, austragen." },
    { id: "bearbeiten", name: "Zeiten ändern", zusatz: "Darf Beginn und Ende ändern, vergessene Dienste nachtragen, beenden und löschen. Enthält die beiden Rechte darüber." },
  ],
};

/* Die Rechte innerhalb des Arbeitsplans. Die eigenen Aufgaben darf jeder abhaken,
   dafür gibt es darum kein Recht. */
export const AP_RECHTE = [
  "erstellen",
  "bearbeitenEigene", "verschiebenEigene", "loeschenEigene",
  "bearbeitenFremde", "verschiebenFremde", "loeschenFremde", "erledigenFremde",
  "prio", "vertreten",
];

export const VA_RECHTE = [...AP_RECHTE, "vorlageSpeichern", "vorlageLaden", "vorlageBearbeiten", "vorlageLoeschen"];

const ALLES_ERLAUBT = {
  reinigung: true, sportanlagen: true, arbeitsplan: true, esz_arbeitsplan: true, veranstaltung: true, nachrichten: true, seminarraum: true, dienstplan: true, arbeitszeit: true, pruefungen: true, admin: true, bereichWechseln: true,
  veranstaltung_tun: Object.fromEntries(VA_RECHTE.map((r) => [r, true])),
  reinigung_tun: { vertreten: true, uebermalen: true },
  sportanlagen_tun: { aushang: true },
  dienstplan_tun: { bearbeiten: true },
  arbeitszeit_tun: { alleSehen: true, austragen: true, bearbeiten: true },
  arbeitsplan_tun: Object.fromEntries(AP_RECHTE.map((r) => [r, true])),
  esz_arbeitsplan_tun: Object.fromEntries(AP_RECHTE.map((r) => [r, true])),
};

/* Merkzeichen für die Startseite: Nur wenn es gesetzt ist, lädt sie die Anmeldung
   nach und blendet die Personal-Leiste ein. Für Sportler bleibt die Seite schlank. */
const MERKER = "hkh-personal";
const merken = (an) => { try { an ? localStorage.setItem(MERKER, "1") : localStorage.removeItem(MERKER); } catch (e) {} };
export const vielleichtAngemeldet = () => { try { return localStorage.getItem(MERKER) === "1"; } catch (e) { return false; } };

/* Wartet, bis feststeht, ob auf diesem Gerät schon jemand angemeldet ist */
function ersterNutzer() {
  return new Promise((fertig) => {
    let stopp = null;
    let erledigt = false;
    const melde = (user) => {
      if (erledigt) return;
      erledigt = true;
      if (stopp) stopp();
      fertig(user ?? null);
    };
    stopp = onAuthStateChanged(auth, melde, () => melde(null));
    if (erledigt) stopp();
  });
}

/* Pausenraum-Tablet: Seiten unter /Tablet/ laufen ohne Code und nur zum Ansehen.
   Ein Admin schaltet das Tablett einmal frei, dann steht es unter "tabletts". */
export const TABLETT = /^\/(?:(?:HKH|ESZ)\/)?Tablett?(\/|$)/i.test(location.pathname) || globalThis.HKH_TABLETT === true;
/* Ein Tablet sieht den Arbeitsplan seines eigenen Bereichs (HKH oder ESZ). */
const nurAnsehen = () => {
  const esz = globalThis.HKH_HALLE === "esz";
  return { reinigung: true, arbeitsplan: !esz, esz_arbeitsplan: esz, veranstaltung: true, seminarraum: true, dienstplan: true, reinigung_tun: {}, sportanlagen_tun: {}, arbeitsplan_tun: {}, esz_arbeitsplan_tun: {}, veranstaltung_tun: {}, dienstplan_tun: {}, arbeitszeit_tun: {} };
};
async function tablettSitzung(user) {
  let t = null;
  try {
    t = (await get(ref(db, `tabletts/${user.uid}`))).val();
  } catch (err) {
    if (istRechteFehler(err)) return null;
    throw err;
  }
  if (!t) return null;
  return { uid: user.uid, bid: "tablett", tablett: true, istAdmin: false, name: "Tablet", farbe: "#55635C", rechte: nurAnsehen() };
}
/* Schaltet dieses Gerät mit dem Admin-Code als Tablett frei. Der Admin-Code bleibt danach nicht auf dem Gerät. */
export async function tablettFreischalten(code) {
  const user = auth.currentUser ?? (await signInAnonymously(auth)).user;
  const jetzt = Date.now();
  await set(ref(db, `geraete/${user.uid}`), { code, seit: jetzt });   // wirft bei falschem Code
  try {
    await set(ref(db, `tabletts/${user.uid}`), { seit: jetzt, name: "Tablet" });
  } finally {
    await remove(ref(db, `geraete/${user.uid}`)).catch(() => {});
  }
  return tablettSitzung(user);
}

/* Die angemeldete Person auf diesem Gerät, oder null. Enthält Name, Farbe und Rechte. */
async function personSitzung(user) {
  let eintrag = null;
  try {
    eintrag = (await get(ref(db, `geraete/${user.uid}`))).val();
  } catch (err) {
    if (istRechteFehler(err)) return null;
    throw err;
  }
  if (!eintrag) return null;
  const bid = eintrag.benutzer || "";
  if (!bid) {
    // Mit dem Admin-Code angemeldet: kein eigener Benutzereintrag, alles erlaubt.
    merken(true);
    return { uid: user.uid, bid: "", istAdmin: true, name: "Admin", farbe: "#17694B", rechte: ALLES_ERLAUBT };
  }
  let b = null;
  try {
    b = (await get(ref(db, `benutzer/${bid}`))).val();
  } catch (err) {
    if (istRechteFehler(err)) return null;   // abgemeldet oder gesperrt
    throw err;
  }
  if (!b || b.gesperrt === true) return null;
  /* Passwort geändert, zurückgesetzt oder alle Geräte abgemeldet: Dieses Gerät gilt nicht mehr. */
  if (b.code !== eintrag.code || (typeof b.stand === "number" && typeof eintrag.seit === "number" && b.stand > eintrag.seit)) {
    await remove(ref(db, `geraete/${user.uid}`)).catch(() => {});
    return null;
  }
  /* „Zuletzt benutzt“ merken (höchstens alle paar Stunden). Daran erkennt das Admin Panel Geräte,
     die es nicht mehr gibt, z. B. weil der Browser seine Daten gelöscht hat. */
  if (!(eintrag.zuletzt > Date.now() - 6 * 3600e3)) set(ref(db, `geraete/${user.uid}/zuletzt`), Date.now()).catch(() => {});
  const rechte = b.rechte ?? {};
  merken(true);
  /* Umgeschaltet auf den Admin-Account (Recht „Zum Admin wechseln“): alles wie mit dem Admin-Code,
     mit dem Weg zurück zum eigenen Account. */
  if (eintrag.alsAdmin === true && rechte.adminwechsel === true) {
    return { uid: user.uid, bid: "", istAdmin: true, name: "Admin", farbe: "#17694B", rechte: ALLES_ERLAUBT, alsAdmin: true, eigen: { bid, name: b.name ?? "", farbe: b.farbe ?? "#55635C" } };
  }
  /* Wer die Zeiterfassung eingeschaltet hat, sieht auch die Seite dazu (nur den eigenen Kalender) */
  const zeitAn = await get(ref(db, `arbeitszeit/personen/${bid}`)).then((x) => x.val() === true, () => false);
  return {
    uid: user.uid,
    bid,
    zeitAn,
    istAdmin: rechte.admin === true,
    name: b.name ?? "",
    farbe: b.farbe ?? "#55635C",
    mussAendern: b.neu === true,
    darfAdminWechsel: rechte.adminwechsel === true,
    halle: b.halle === "esz" ? "esz" : "hkh",
    rechte: { ...rechte, arbeitsplan_tun: rechte.arbeitsplan_tun ?? {}, esz_arbeitsplan_tun: rechte.esz_arbeitsplan_tun ?? {}, veranstaltung_tun: rechte.veranstaltung_tun ?? {}, reinigung_tun: rechte.reinigung_tun ?? {}, sportanlagen_tun: rechte.sportanlagen_tun ?? {}, dienstplan_tun: rechte.dienstplan_tun ?? {}, arbeitszeit_tun: rechte.arbeitszeit_tun ?? {} },
  };
}

/* Die angemeldete Person, oder null. Auf einem Tablett geht eine Anmeldung mit Code oder
   Handy vor; ohne sie bleibt es beim Nur-Ansehen. */
export async function sitzung() {
  const user = await ersterNutzer();
  if (!user) return null;
  /* Am Tablet eines anderen Bereichs: dort ist die Person nur Zuschauer (außer im Arbeitsplan). */
  if (TABLETT && globalThis.HKH_ALS_TABLETT === true) return tablettSitzung(user);
  const person = await personSitzung(user);
  if (person) return person;
  return TABLETT ? tablettSitzung(user) : null;
}

/* Darf die angemeldete Person diesen Bereich sehen? */
const istFuerAlle = (bereich) => BEREICHE.some((f) => f.id === bereich && f.fuerAlle);   // sieht jeder mit Code
/* „Animation bearbeiten“ öffnet das Admin Panel auch ohne Admin-Rechte. Dort gibt es dann nur die Animation. */
export function darf(s, bereich) {
  /* Bereiche (HKH und ESZ): der eigene Bereich ist immer offen, der andere nur mit „Bereich wechseln“.
     Das gilt auch für Personen mit dem Admin-Recht. Nur der Admin-Account selbst (ohne Benutzer) darf immer wechseln. */
  if (bereich === "hkh" || bereich === "esz") return !!s && ((s.istAdmin && !s.bid) || !!s.tablett || (s.halle === "esz" ? "esz" : "hkh") === bereich || s.rechte?.bereichWechseln === true);
  /* Nur für Admins (Admin-Code, Recht „Admin“ oder umgeschaltet), es gibt dafür kein eigenes Recht */
  if (BEREICHE.find((f) => f.id === bereich)?.nurAdmin) return !!s?.istAdmin;
  if (bereich === "arbeitszeit" && s?.zeitAn === true) return true;
  return !!s && (s.istAdmin || istFuerAlle(bereich) || s.rechte?.[bereich] === true);
}

/* Ein feineres Recht innerhalb eines Bereichs, z. B. darfZusatz(s, "reinigung", "uebermalen"). */
export function darfZusatz(s, bereich, recht) {
  if (!s) return false;
  if (s.istAdmin) return true;
  return (istFuerAlle(bereich) || s.rechte?.[bereich] === true) && s.rechte?.[bereich + "_tun"]?.[recht] === true;
}

/* Darf sie in diesem Bereich einstellen, für wen eingetragen wird? Ändert keine Rechte. */
export function darfVertreten(s, bereich) {
  return darfZusatz(s, bereich, "vertreten");
}

/* Darf sie das im Arbeitsplan? eigen sagt, ob es die eigene Aufgabe ist. */
export function darfAufgabe(s, was, eigen, gemeinsam = false, bereich = "arbeitsplan") {
  if (!s) return false;
  if (s.istAdmin) return true;
  if (s.rechte?.[bereich] !== true) return false;
  const t = s.rechte?.[bereich + "_tun"] ?? {};
  if (was === "erstellen") return t.erstellen === true;
  if (was === "erledigen") return (eigen || gemeinsam === true) ? true : t.erledigenFremde === true;
  if (was === "prio") return t.prio === true;
  const schl = { bearbeiten: "bearbeiten", verschieben: "verschieben", loeschen: "loeschen" }[was];
  if (!schl) return false;
  return t[schl + (eigen ? "Eigene" : "Fremde")] === true;
}

/* Prüfwert eines Passworts. Gespeichert und gesendet wird nur dieser Wert, nie das Passwort selbst.
   PBKDF2 mit SHA-256, festem Salz und 600.000 Durchläufen. Groß- und Kleinschreibung sowie Leerzeichen
   am Rand zählen nicht. Die Umstellung in der Cloud Shell rechnet genauso (wartung/umstellung-passwoerter.cjs). */
export const PW_SALZ = "HKH-Passwort-v1";
export const PW_RUNDEN = 600000;
export async function pruefwert(code) {
  const schluessel = await crypto.subtle.importKey("raw", new TextEncoder().encode(String(code).trim().toLowerCase()), "PBKDF2", false, ["deriveBits"]);
  const bits = await crypto.subtle.deriveBits({ name: "PBKDF2", hash: "SHA-256", salt: new TextEncoder().encode(PW_SALZ), iterations: PW_RUNDEN }, schluessel, 256);
  return [...new Uint8Array(bits)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

/* Meldet dieses Gerät mit dem Code an. Wirft einen Fehler, wenn der Code nicht passt. */
export async function anmelden(code, { tablett = false } = {}) {
  // Ein Tablett behält seine Kennung, auch wenn eine Seite darin selbst anmeldet. Sonst wäre es nach
  // einem Fehlversuch nicht mehr freigeschaltet.
  const amTablett = tablett || TABLETT;
  const user = amTablett && auth.currentUser ? auth.currentUser : (await signInAnonymously(auth)).user;
  const jetzt = Date.now();

  // Erst der Admin-Code: dafür braucht es keine Kennung.
  try {
    await set(ref(db, `geraete/${user.uid}`), { code, seit: jetzt });
    return { bid: "", istAdmin: true };
  } catch (err) {
    if (!istRechteFehler(err)) throw err;
  }

  // Sonst die Kennungen durchprobieren. Angenommen wird höchstens eine. Gesendet wird nur der Prüfwert.
  const pw = await pruefwert(code);
  let kennungen = [];
  try {
    const snap = await get(ref(db, "kennungen"));
    snap.forEach((k) => { kennungen.push(k.key); });
  } catch (err) {
    if (!istRechteFehler(err)) throw err;
  }
  for (const bid of kennungen) {
    try {
      await set(ref(db, `geraete/${user.uid}`), { benutzer: bid, code: pw, seit: jetzt });
      const s = await personSitzung(user);
      return { bid, istAdmin: !!s?.istAdmin };
    } catch (err) {
      if (!istRechteFehler(err)) throw err;
    }
  }
  if (!amTablett) await signOut(auth).catch(() => {});
  const fehler = new Error("PERMISSION_DENIED");
  fehler.code = "PERMISSION_DENIED";
  throw fehler;
}

/* Ein Gerät, das selbst als Tablet freigeschaltet war (z. B. ein Handy, auf dem „/Tablet“ geöffnet wurde), darf kein
   anderes Tablet anmelden. Dann bekommt es eine neue Kennung und ist danach ein ganz normales Handy. */
export async function handyZuruecksetzen() {
  const alt = auth.currentUser;
  if (alt) await remove(ref(db, `geraete/${alt.uid}`)).catch(() => {});
  await signOut(auth);
  return (await signInAnonymously(auth)).user;
}
export async function istTablettGeraet() {
  const u = auth.currentUser;
  return !!u && (await istTablett(u.uid));
}

export async function abmelden() {
  merken(false);
  const user = auth.currentUser;
  if (user) {
    // Den Geräteeintrag mitnehmen, damit er nicht liegen bleibt.
    await remove(ref(db, `geraete/${user.uid}`)).catch(() => {});
    // Ein Tablett bleibt angemeldet: meldet es sich ab, bekäme es eine neue Kennung und wäre nicht mehr freigeschaltet.
    if (await istTablett(user.uid)) return;
  }
  return signOut(auth);
}
async function istTablett(uid) {
  try {
    return !!(await get(ref(db, `tabletts/${uid}`))).val();
  } catch (err) {
    return false;
  }
}

/* Anfrage für die Anmeldung am Tablett. Das Tablett legt sie an, solange der QR-Code offen ist.
   Das Handy prüft, ob sie frisch ist, und trägt dann die Anmeldung für das Tablett ein. */
export function anfrageSenden(uid) {
  return set(ref(db, `anfragen/${uid}`), { ts: serverTimestamp() });
}
export function anfrageLoeschen(uid) {
  return remove(ref(db, `anfragen/${uid}`)).catch(() => {});
}
/* Ruft „wenn“ auf, sobald auf diesem Gerät eine Anmeldung eingetragen wird. Gibt das Abbestellen zurück. */
export function aufAnmeldungWarten(uid, wenn) {
  // Der erste Stand zählt nicht: ein alter Eintrag soll den Anmelde-Bildschirm nicht sofort schließen.
  let erster = true;
  return onValue(ref(db, `geraete/${uid}`), (snap) => {
    if (erster) { erster = false; return; }
    if (snap.exists()) wenn();
  }, () => {});
}

/* Name und Farbe aller Benutzer. Setzt eine Anmeldung voraus; die vollen
   Benutzerdaten samt Codes bleiben den Admins vorbehalten. */
export async function namen() {
  try {
    return (await get(ref(db, "namen"))).val() ?? {};
  } catch (err) {
    if (istRechteFehler(err)) return {};
    throw err;
  }
}

/* Alte Schreibweise, die die bestehenden Seiten noch benutzen */
export async function istFreigeschaltet() {
  return (await sitzung()) !== null;
}

export function anmeldeFehler(err) {
  if (istRechteFehler(err)) return "Der Code stimmt nicht.";
  switch (err?.code) {
    case "auth/network-request-failed":
      return "Keine Verbindung zum Server.";
    case "auth/too-many-requests":
      return "Zu viele Versuche. Bitte warte einen Moment.";
    default:
      return "Anmeldung hat nicht geklappt. Bitte noch einmal versuchen.";
  }
}

/* Zwischen dem eigenen Account und dem Admin-Account wechseln (nur mit dem Recht „Zum Admin wechseln“).
   Es bleibt dieselbe Anmeldung; nur die Ansicht und die Rechte wechseln. */
export async function adminWechseln(an) {
  const user = await ersterNutzer();
  if (!user) throw new Error("Nicht angemeldet");
  await set(ref(db, `geraete/${user.uid}/alsAdmin`), an ? true : null);
}

/* ---- Personen-Auswahl nach Halle ----
   Für jede Halle ein eigenes Aufklappmenü „Für wen wird eingetragen?“: links HKH, rechts ESZ. */
export { HALLEN_KURZ as HALLEN } from "./halle.js?v=1797861927";
const HALLEN = HALLEN_KURZ;
/* namen: { bid: { name, farbe, halle?, reihe? } }. Gibt [{ halle, titel, leute: [{ bid, name, farbe }] }] zurück,
   leere Gruppen fallen weg. nurHalle: nur diese Halle; immer: bids, die auf jeden Fall drinbleiben. */
export function personenGruppen(namen, sitz, { immer = [], nurHalle = "" } = {}) {
  const halleVon = (n) => (n?.halle === "esz" ? "esz" : "hkh");
  const leute = Object.entries(namen ?? {}).filter(([, n]) => n && n.name)
    .map(([bid, n]) => ({ bid, name: n.name, farbe: n.farbe || "#55635C", halle: halleVon(n), reihe: typeof n.reihe === "number" ? n.reihe : 1e9 }))
    .filter((p) => !nurHalle || p.halle === nurHalle || immer.includes(p.bid))
    .sort((a, b) => a.reihe - b.reihe || a.name.localeCompare(b.name, "de", { numeric: true }));
  return HALLEN.filter(([h]) => !nurHalle || h === nurHalle)
    .map(([h, titel]) => ({ halle: h, titel, leute: leute.filter((p) => p.halle === h || (nurHalle && immer.includes(p.bid))) })).filter((g) => g.leute.length);
}

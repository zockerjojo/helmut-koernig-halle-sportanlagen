// Liest den Dienstplan so, wie es die Legende auf der Seite Dienstplan beschreibt,
// und rechnet mit deutscher Uhrzeit (Europe/Berlin, Sommer- und Winterzeit).

/* Nachname in der Spalte des Dienstplans → Name des Benutzers */
const LEGENDE = { walther: "Arno", "hülsmann": "Lukas", augustin: "Patrick", pap: "Joel" };
/* Freie Tage */
const FREI = new Set(["ÜF", "UF", "AU", "FTG", "TU"]);
/* Feste Schichten: Mo–Do und Fr. Am Wochenende nur mit eingetragener Uhrzeit. */
const SCHICHT = {
  F: { mo_do: ["07:00", "15:00"], fr: ["07:00", "14:00"] },
  M: { mo_do: ["14:00", "22:00"], fr: ["13:30", "20:30"] },
};

const ZONE = "Europe/Berlin";
const teileFmt = new Intl.DateTimeFormat("en-GB", {
  timeZone: ZONE, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23", weekday: "short",
});
const WT = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };

/* Zeitpunkt → Jahr, Monat, Tag, Stunde, Minute, Wochentag in Berlin */
function berlin(ts) {
  const t = {};
  for (const p of teileFmt.formatToParts(new Date(ts))) t[p.type] = p.value;
  return { j: +t.year, m: +t.month, d: +t.day, h: +t.hour % 24, min: +t.minute, wt: WT[t.weekday] };
}
/* Berliner Uhrzeit → Zeitpunkt */
function zeitpunkt(j, m, d, h, min) {
  let ts = Date.UTC(j, m - 1, d, h, min);
  for (let i = 0; i < 3; i++) {
    const b = berlin(ts);
    const diff = Date.UTC(b.j, b.m - 1, b.d, b.h, b.min) - Date.UTC(j, m - 1, d, h, min);
    if (!diff) break;
    ts -= diff;
  }
  return ts;
}
const monatSchluessel = (j, m) => `${j}-${String(m).padStart(2, "0")}`;

/* "7:00", "07.00", "7" → [7, 0] */
function uhr(text) {
  const t = String(text ?? "").trim().match(/^(\d{1,2})(?:[:.](\d{2}))?(?:\s*uhr)?$/i);
  if (!t) return null;
  const h = +t[1], min = +(t[2] ?? 0);
  return h <= 24 && min < 60 ? [h % 24, min] : null;
}
/* "12:00 - 19:00", "23:00-07:00" → [[12,0],[19,0]] */
function spanne(text) {
  const t = String(text ?? "").replace(/uhr/gi, "").split(/\s*[-–—]\s*|\s+bis\s+/i).filter(Boolean);
  if (t.length !== 2) return null;
  const a = uhr(t[0]), b = uhr(t[1]);
  return a && b ? [a, b] : null;
}

/* Spalte des Benutzers im Monatsplan. Wenn ein Spaltenname direkt übergeben wird, wird nach genau diesem gesucht;
   sonst wird über die alte Namens-Legende (Nachname → Vorname) gesucht, damit bestehende Benutzer ohne Zuordnung
   weiter funktionieren. */
function spalteVon(daten, name, spalte) {
  const sp = Array.isArray(daten?.spalten) ? daten.spalten : Object.values(daten?.spalten ?? {});
  if (spalte) {
    const g = String(spalte).trim().toLowerCase();
    return sp.findIndex((s) => String(s?.name ?? "").trim().toLowerCase() === g);
  }
  const gesucht = String(name ?? "").trim().toLowerCase();
  return sp.findIndex((s) => {
    const nach = String(s?.name ?? "").trim().toLowerCase();
    return nach && (LEGENDE[nach] ?? "").toLowerCase() === gesucht;
  });
}

/* Dienst eines Benutzers an einem Tag: { beginn, ende } als Zeitpunkte, oder null.
   daten: dienstplan/monate/<JJJJ-MM>/daten */
function dienstAm(daten, name, j, m, d, spalte) {
  /* Der Dienstplan wird als JSON-Text gespeichert */
  if (typeof daten === "string") { try { daten = JSON.parse(daten); } catch { return null; } }
  if (!daten || typeof daten !== "object") return null;
  const i = spalteVon(daten, name, spalte);
  if (i < 0) return null;
  const sp = (Array.isArray(daten.spalten) ? daten.spalten : Object.values(daten.spalten ?? {}))[i] ?? {};
  const zeilen = Array.isArray(daten.zeilen) ? daten.zeilen : Object.values(daten.zeilen ?? {});
  const zeile = zeilen.find((z) => parseInt(String(z?.nr ?? ""), 10) === d && /^\s*\d{1,2}\.?\s*$/.test(String(z?.nr ?? "")));
  if (!zeile) return null;
  const zelle = Array.isArray(zeile.z) ? zeile.z[i] : zeile.z?.[i];
  const a = String(zelle?.[0] ?? zelle?.["0"] ?? "").trim();
  const b = String(zelle?.[1] ?? zelle?.["1"] ?? "").trim();
  let von = null, bis = null;
  if (/^von$/i.test(String(sp.a ?? "").trim())) {
    /* Spalten mit „von“ und „bis“ (Pap): immer diese Zeiten */
    von = uhr(a); bis = uhr(b);
    if (!von || !bis) { const s = spanne(a) || spanne(b); if (s) [von, bis] = s; }
  } else {
    const k = a.toUpperCase();
    if (!k || FREI.has(k)) return null;
    const s = spanne(b) || spanne(a);
    if (s) [von, bis] = s;
    else if (SCHICHT[k]) {
      const wt = new Date(Date.UTC(j, m - 1, d)).getUTCDay();
      const z = wt >= 1 && wt <= 4 ? SCHICHT[k].mo_do : wt === 5 ? SCHICHT[k].fr : null;
      if (!z) return null;   // Wochenende ohne Uhrzeit
      von = uhr(z[0]); bis = uhr(z[1]);
    }
  }
  if (!von || !bis) return null;
  const beginn = zeitpunkt(j, m, d, von[0], von[1]);
  let ende = zeitpunkt(j, m, d, bis[0], bis[1]);
  if (ende <= beginn) ende = zeitpunkt(j, m, d + 1, bis[0], bis[1]);   // über Mitternacht
  return { beginn, ende };
}

/* Wiederholen: nächster Zeitpunkt nach „ab“ im Takt von wdh, immer zur Uhrzeit wdh.uhr.
   takt ist das Modul takt.mjs (dieselbe Datei wie js/takt.js auf der Website). */
function weiter(ab, w, takt) {
  const u = uhr(w?.uhr);
  if (!u) return null;
  const t = takt.naechsterTag(berlin(ab), w);
  return t ? zeitpunkt(t.j, t.m, t.d, u[0], u[1]) : null;
}

module.exports = { LEGENDE, berlin, zeitpunkt, monatSchluessel, dienstAm, weiter, uhr };

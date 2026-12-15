// Takt für „Aufgabe wiederholen“: rechnet nur mit Kalendertagen (Jahr, Monat, Tag), ohne Uhrzeit und Zeitzone.
// Dieselbe Datei liegt als functions/takt.mjs bei den Firebase-Funktionen. Beide müssen gleich bleiben.
//
// wdh.alle:
//   tag        jeden Tag
//   werktage   Mo–Fr, ohne gesetzliche Feiertage in NRW
//   wochentage nur an den Wochentagen in wdh.tage ("135" = Mo, Mi, Fr; 0 = Sonntag)
//   tage       alle wdh.n Tage (2 bis 365)
//   woche      jede Woche
//   monat      jeden Monat, halbjahr alle 6 Monate, jahr jedes Jahr (am Tag wdh.am, sonst am letzten Tag des Monats)

export const TAKTE = [
  ["tag", "Jeden Tag"],
  ["werktage", "Werktags (Mo–Fr, ohne Feiertage)"],
  ["wochentage", "An bestimmten Wochentagen"],
  ["tage", "Alle … Tage"],
  ["woche", "Jede Woche"],
  ["monat", "Jeden Monat"],
  ["halbjahr", "Alle 6 Monate"],
  ["jahr", "Jedes Jahr"],
];
export const WOCHENTAGE = [[1, "Mo"], [2, "Di"], [3, "Mi"], [4, "Do"], [5, "Fr"], [6, "Sa"], [0, "So"]];

const MONATE = { monat: 1, halbjahr: 6, jahr: 12 };

/* Hilfen für Kalendertage. Ein Tag ist { j, m, d } mit m = 1 bis 12. */
const utc = (t) => Date.UTC(t.j, t.m - 1, t.d);
const ausUtc = (ms) => { const x = new Date(ms); return { j: x.getUTCFullYear(), m: x.getUTCMonth() + 1, d: x.getUTCDate() }; };
export const plusTage = (t, n) => ausUtc(utc(t) + n * 86400000);
export const wochentag = (t) => new Date(utc(t)).getUTCDay();
const tageImMonat = (j, m) => new Date(Date.UTC(j, m, 0)).getUTCDate();
const gleich = (a, b) => a.j === b.j && a.m === b.m && a.d === b.d;

/* Ostersonntag (Gaußsche Osterformel, gregorianisch) */
function ostern(j) {
  const a = j % 19, b = Math.floor(j / 100), c = j % 100, d = Math.floor(b / 4), e = b % 4;
  const f = Math.floor((b + 8) / 25), g = Math.floor((b - f + 1) / 3), h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4), k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451);
  const monat = Math.floor((h + l - 7 * m + 114) / 31), tag = ((h + l - 7 * m + 114) % 31) + 1;
  return { j, m: monat, d: tag };
}
/* Gesetzliche Feiertage in Nordrhein-Westfalen */
export function feiertagNRW(t) {
  const fest = [[1, 1], [5, 1], [10, 3], [11, 1], [12, 25], [12, 26]];
  if (fest.some(([m, d]) => t.m === m && t.d === d)) return true;
  const o = ostern(t.j);
  /* Karfreitag, Ostermontag, Christi Himmelfahrt, Pfingstmontag, Fronleichnam */
  return [-2, 1, 39, 50, 60].some((n) => gleich(plusTage(o, n), t));
}
export const werktag = (t) => { const w = wochentag(t); return w >= 1 && w <= 5 && !feiertagNRW(t); };

/* Passt dieser Tag zum Takt? Nur für Takte, die an bestimmten Tagen liegen. */
export function passt(t, w) {
  if (w.alle === "werktage") return werktag(t);
  if (w.alle === "wochentage") return String(w.tage ?? "").includes(String(wochentag(t)));
  return true;
}

/* Nächster Tag im Takt nach dem Tag t */
export function naechsterTag(t, w) {
  if (w.alle === "tag") return plusTage(t, 1);
  if (w.alle === "woche") return plusTage(t, 7);
  if (w.alle === "tage") return plusTage(t, Math.max(1, Math.min(365, Math.round(w.n) || 1)));
  if (w.alle === "werktage" || w.alle === "wochentage") {
    if (w.alle === "wochentage" && !/[0-6]/.test(String(w.tage ?? ""))) return null;
    let x = t;
    for (let i = 0; i < 400; i++) { x = plusTage(x, 1); if (passt(x, w)) return x; }
    return null;
  }
  const mon = MONATE[w.alle];
  if (!mon) return null;
  let j = t.j, m = t.m + mon;
  while (m > 12) { m -= 12; j++; }
  const am = Number.isInteger(w.am) && w.am >= 1 && w.am <= 31 ? w.am : t.d;
  return { j, m, d: Math.min(am, tageImMonat(j, m)) };
}

/* Erster Tag ab dem Tag t (t selbst zählt mit, wenn er passt) */
export function ersterTagAb(t, w) {
  return passt(t, w) ? t : naechsterTag(t, w);
}

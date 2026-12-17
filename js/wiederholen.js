// Aufgaben wiederholen und für später planen: zwei Knöpfe mit Symbol neben „Speichern“.
//
// Wiederholen: gespeichert wird an der Aufgabe wdh = { alle, uhr, naechste, n, tage, am, start } (siehe js/takt.js).
// Die Firebase-Funktion alleFuenfMinuten (functions/index.js) öffnet eine erledigte Aufgabe zum Termin wieder
// und rechnet den nächsten Termin aus.
//
// Für später: gespeichert wird ab = Zeitpunkt. Bis dahin steht die Aufgabe unter „Zukünftige Aufgaben“
// und nicht auf der Karte. Danach ist sie eine ganz normale offene Aufgabe.

import { TAKTE, WOCHENTAGE, naechsterTag, ersterTagAb } from "./takt.js?v=1797547520";

export { TAKTE };

export const WDH_SVG = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M4 12v-3a3 3 0 0 1 3 -3h13m-3 -3l3 3l-3 3" /><path d="M20 12v3a3 3 0 0 1 -3 3h-13m3 3l-3 -3l3 -3" /></svg>';
export const KAL_SVG = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M4 7a2 2 0 0 1 2 -2h12a2 2 0 0 1 2 2v12a2 2 0 0 1 -2 2h-12a2 2 0 0 1 -2 -2z" /><path d="M16 3v4" /><path d="M8 3v4" /><path d="M4 11h16" /><path d="M11 15h1v3" /></svg>';

const UHR = /^([01]\d|2[0-3]):[0-5]\d$/;
const DATUM = /^\d{4}-\d{2}-\d{2}$/;
const ALLE = new Set(TAKTE.map(([k]) => k));

/* Liest wdh aus der Datenbank, nur wenn alles stimmt */
export function wdhLesen(w) {
  if (!w || typeof w !== "object" || !ALLE.has(w.alle)) return null;
  if (typeof w.uhr !== "string" || !UHR.test(w.uhr)) return null;
  const r = { alle: w.alle, uhr: w.uhr, naechste: typeof w.naechste === "number" ? w.naechste : null };
  if (w.alle === "tage") {
    if (!Number.isInteger(w.n) || w.n < 2 || w.n > 365) return null;
    r.n = w.n;
  }
  if (w.alle === "wochentage") {
    if (typeof w.tage !== "string" || !/^[0-6]{1,7}$/.test(w.tage)) return null;
    r.tage = w.tage;
  }
  if (Number.isInteger(w.am) && w.am >= 1 && w.am <= 31) r.am = w.am;
  if (typeof w.start === "string" && DATUM.test(w.start)) r.start = w.start;
  return r;
}

/* Kalendertag ↔ Zeitpunkt in der Zeit des Geräts (in der Halle: deutsche Zeit) */
const tagVon = (ts) => { const d = new Date(ts); return { j: d.getFullYear(), m: d.getMonth() + 1, d: d.getDate() }; };
const zeitVon = (t, uhr) => { const [h, min] = uhr.split(":").map(Number); return new Date(t.j, t.m - 1, t.d, h, min).getTime(); };
const tagAusText = (s) => { const [j, m, d] = s.split("-").map(Number); return { j, m, d }; };
const textAusTag = (t) => `${t.j}-${String(t.m).padStart(2, "0")}-${String(t.d).padStart(2, "0")}`;

/* Erster Termin. Mit Starttermin in der Zukunft: der erste passende Tag ab dem Starttermin.
   Sonst: der nächste Termin nach heute (die Aufgabe ist ja gerade offen). */
export function ersterTermin(w, jetzt = Date.now()) {
  if (w.start) {
    const t = ersterTagAb(tagAusText(w.start), w);
    if (t && zeitVon(t, w.uhr) > jetzt) return zeitVon(t, w.uhr);
  }
  const t = naechsterTag(tagVon(jetzt), w);
  return t ? zeitVon(t, w.uhr) : null;
}

const TAG_NAME = Object.fromEntries(WOCHENTAGE);
const aufzaehlen = (liste) => (liste.length > 1 ? `${liste.slice(0, -1).join(", ")} und ${liste[liste.length - 1]}` : liste[0] ?? "");
const datumKurz = (ts) => new Date(ts).toLocaleDateString("de-DE", { weekday: "short", day: "numeric", month: "numeric", year: "numeric" });

export function wdhText(w) {
  if (!w) return "";
  const wie = {
    tag: "jeden Tag",
    werktage: "werktags (Mo–Fr, ohne Feiertage)",
    wochentage: "jeden " + aufzaehlen(WOCHENTAGE.filter(([k]) => String(w.tage ?? "").includes(String(k))).map(([, t]) => t)),
    tage: `alle ${w.n} Tage`,
    woche: "jede Woche",
    monat: "jeden Monat",
    halbjahr: "alle 6 Monate",
    jahr: "jedes Jahr",
  }[w.alle];
  let s = `Wiederholt sich ${wie} um ${w.uhr} Uhr`;
  if (w.naechste) s += ` · nächstes Mal ${datumKurz(w.naechste)}`;
  return s;
}

/* Kleines Symbol für Liste und Anzeige */
const attr = (s) => String(s).replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
export const wdhMarke = (w) => w ? `<span class="wdh-marke" title="${attr(wdhText(w))}" aria-label="Wiederholt sich">${WDH_SVG}</span>` : "";

/* Für später geplant? */
export const istZukunft = (e, jetzt = Date.now()) => typeof e?.ab === "number" && e.ab > jetzt;
export const abLesen = (v) => (typeof v === "number" && v > 0 ? v : null);
export const abText = (ab) => `ab ${new Date(ab).toLocaleDateString("de-DE", { weekday: "short", day: "numeric", month: "numeric", year: "numeric" })}, ${new Date(ab).toLocaleTimeString("de-DE", { hour: "2-digit", minute: "2-digit" })} Uhr`;

export const WDH_CSS = `
.wdh-knopf{flex:none; display:inline-flex; align-items:center; justify-content:center; width:48px; min-width:48px; padding:0}
.wdh-knopf svg{width:22px; height:22px; fill:none; stroke:currentColor; stroke-width:2; stroke-linecap:round; stroke-linejoin:round}
.wdh-knopf[aria-pressed="true"]{background:color-mix(in srgb, var(--accent) 16%, transparent); border-color:var(--accent); color:var(--accent)}
.wdh-box{display:flex; flex-wrap:wrap; align-items:center; gap:8px 10px}
.wdh-box[hidden]{display:none}
.wdh-box .wdh-titel{flex-basis:100%; margin:0; font-weight:600}
.wdh-box select{min-height:44px; font:inherit; padding:0 10px; border-radius:10px; border:1px solid var(--line); background:var(--panel); color:var(--ink)}
.wdh-box .wdh-reihe{display:inline-flex; flex-wrap:wrap; align-items:center; gap:8px}
.wdh-box .wdh-reihe[hidden]{display:none}
.wdh-box input[type="time"], .wdh-box input[type="date"], .wdh-box input[type="number"]{font:inherit; font-size:16px; color:var(--ink); background:var(--panel); min-height:44px; padding:8px 12px; border:1px solid var(--line); border-radius:10px; width:auto}
.wdh-box input[type="number"]{width:5.5em}
.wdh-box .wdh-tage{display:inline-flex; flex-wrap:wrap; gap:6px}
.wdh-box .wdh-tage button{min-width:44px; min-height:44px; padding:0 8px; border-radius:10px; border:1px solid var(--line); background:var(--panel); color:var(--ink); font:inherit; font-weight:600; cursor:pointer}
.wdh-box .wdh-tage button[aria-pressed="true"]{background:var(--accent); border-color:var(--accent); color:#fff}
.wdh-box .wdh-hinweis{flex-basis:100%; margin:0; font-size:14px; color:var(--ink-2)}
.wdh-box .wdh-fehler{flex-basis:100%; margin:0; font-size:14px; color:var(--fehler)}
.wdh-box .wdh-fehler:empty{display:none}
.wdh-marke{display:inline-flex; vertical-align:-3px; margin-left:6px; color:var(--accent)}
.wdh-marke svg{width:16px; height:16px; fill:none; stroke:currentColor; stroke-width:2.2; stroke-linecap:round; stroke-linejoin:round}
`;

function stilEinmal() {
  if (document.getElementById("wdh-stil")) return;
  const st = document.createElement("style"); st.id = "wdh-stil"; st.textContent = WDH_CSS; document.head.appendChild(st);
}

/* Feld im Formular: knopf (Symbol), box (Auswahl). Gibt { setzen(wdh), lesen(alt), fehler() } zurück. */
export function wdhFeld(knopf, box) {
  stilEinmal();
  knopf.classList.add("wdh-knopf");
  knopf.innerHTML = WDH_SVG;
  box.classList.add("wdh-box");
  box.innerHTML = `
    <p class="wdh-titel">Aufgabe wiederholen</p>
    <select data-alle aria-label="Wie oft">
      <option value="">Nicht wiederholen</option>
      ${TAKTE.map(([k, t]) => `<option value="${k}">${t}</option>`).join("")}
    </select>
    <span class="wdh-reihe" data-n-reihe hidden>alle <input data-n type="number" min="2" max="365" step="1" value="2" inputmode="numeric" aria-label="Anzahl Tage"> Tage</span>
    <span class="wdh-tage" data-tage hidden role="group" aria-label="Wochentage">
      ${WOCHENTAGE.map(([k, t]) => `<button type="button" data-tag="${k}" aria-pressed="false">${t}</button>`).join("")}
    </span>
    <span class="wdh-reihe" data-zeit hidden>um <input data-uhr type="time" value="06:00" required aria-label="Uhrzeit"> Uhr</span>
    <span class="wdh-reihe" data-start-reihe hidden>Beginnt am <input data-start type="date" aria-label="Starttermin"></span>
    <p class="wdh-hinweis" data-start-hinweis hidden>Ohne Starttermin beginnt die Wiederholung sofort.</p>
    <p class="wdh-fehler" data-fehler aria-live="polite"></p>`;
  const $ = (s) => box.querySelector(s);
  const alle = $("[data-alle]"), uhrFeld = $("[data-uhr]"), nFeld = $("[data-n]"), startFeld = $("[data-start]");
  const tagKnoepfe = [...box.querySelectorAll("[data-tag]")];
  const uhrWert = () => (UHR.test(uhrFeld.value.slice(0, 5)) ? uhrFeld.value.slice(0, 5) : "06:00");
  const nWert = () => Math.round(Number(nFeld.value));
  const tageWert = () => tagKnoepfe.filter((b) => b.getAttribute("aria-pressed") === "true").map((b) => b.dataset.tag).sort().join("");

  /* Ist die Auswahl vollständig? Sonst ein Satz, was fehlt. */
  const fehlerText = () => {
    if (alle.value === "tage" && !(nWert() >= 2 && nWert() <= 365)) return "Bitte eine Zahl von 2 bis 365 Tagen eingeben.";
    if (alle.value === "wochentage" && !tageWert()) return "Bitte mindestens einen Wochentag wählen.";
    return "";
  };
  const zeigen = () => {
    const an = !!alle.value;
    knopf.setAttribute("aria-pressed", String(an));
    knopf.title = an ? wdhText({ alle: alle.value, uhr: uhrWert(), n: nWert(), tage: tageWert() }) : "Wiederholen";
    knopf.setAttribute("aria-label", knopf.title);
    $("[data-n-reihe]").hidden = alle.value !== "tage";
    $("[data-tage]").hidden = alle.value !== "wochentage";
    $("[data-zeit]").hidden = !an;
    $("[data-start-reihe]").hidden = !an;
    $("[data-start-hinweis]").hidden = !an || !!startFeld.value;
    $("[data-fehler]").textContent = an ? fehlerText() : "";
  };
  alle.addEventListener("change", zeigen);
  [uhrFeld, nFeld, startFeld].forEach((f) => { f.addEventListener("change", zeigen); f.addEventListener("input", zeigen); });
  tagKnoepfe.forEach((b) => b.addEventListener("click", () => {
    b.setAttribute("aria-pressed", String(b.getAttribute("aria-pressed") !== "true"));
    zeigen();
  }));
  knopf.addEventListener("click", () => {
    box.hidden = !box.hidden;
    if (!box.hidden) alle.focus();
  });
  return {
    setzen(w) {
      alle.value = w?.alle ?? "";
      uhrFeld.value = w?.uhr ?? "06:00";
      nFeld.value = String(w?.n ?? 2);
      tagKnoepfe.forEach((b) => b.setAttribute("aria-pressed", String(String(w?.tage ?? "").includes(b.dataset.tag))));
      startFeld.value = w?.start ?? "";
      box.hidden = true;
      zeigen();
    },
    /* Fehlt etwas, steht hier der Satz dazu (und die Auswahl öffnet sich), sonst "" */
    fehler() {
      const f = alle.value ? fehlerText() : "";
      if (f) { box.hidden = false; zeigen(); }
      return f;
    },
    /* Wert zum Speichern. Der Termin bleibt, wenn sich an der Wiederholung nichts geändert hat. */
    lesen(alt) {
      if (!alle.value || fehlerText()) return null;
      const w = { alle: alle.value, uhr: uhrWert() };
      if (w.alle === "tage") w.n = nWert();
      if (w.alle === "wochentage") w.tage = tageWert();
      if (startFeld.value && DATUM.test(startFeld.value)) w.start = startFeld.value;
      const gleich = alt && ["alle", "uhr", "n", "tage", "start"].every((k) => (alt[k] ?? null) === (w[k] ?? null));
      if (gleich && alt.naechste) { if (alt.am) w.am = alt.am; return { ...w, naechste: alt.naechste }; }
      w.naechste = ersterTermin(w);
      if (!w.naechste) return null;
      /* Monatlich und seltener: immer am selben Tag im Monat, auch nach einem kürzeren Monat */
      if (["monat", "halbjahr", "jahr"].includes(w.alle)) w.am = new Date(w.naechste).getDate();
      return w;
    },
  };
}

/* Kalender-Knopf: Aufgabe erst ab einem Zeitpunkt anzeigen. Gibt { setzen(ab), lesen(), fehler() } zurück. */
export function abFeld(knopf, box) {
  stilEinmal();
  knopf.classList.add("wdh-knopf");
  knopf.innerHTML = KAL_SVG;
  box.classList.add("wdh-box");
  box.innerHTML = `
    <p class="wdh-titel">Aufgabe für später</p>
    <span class="wdh-reihe">Ab <input data-tag type="date" aria-label="Datum"></span>
    <span class="wdh-reihe">um <input data-uhr type="time" value="06:00" aria-label="Uhrzeit"> Uhr</span>
    <button class="knopf klein" type="button" data-leeren>Sofort anzeigen</button>
    <p class="wdh-hinweis">Bis dahin steht die Aufgabe unter „Zukünftige Aufgaben“ und noch nicht auf der Karte.</p>
    <p class="wdh-fehler" data-fehler aria-live="polite"></p>`;
  const tagFeld = box.querySelector("[data-tag]"), uhrFeld = box.querySelector("[data-uhr]");
  const wert = () => {
    if (!DATUM.test(tagFeld.value)) return null;
    const uhr = UHR.test(uhrFeld.value.slice(0, 5)) ? uhrFeld.value.slice(0, 5) : "06:00";
    return zeitVon(tagAusText(tagFeld.value), uhr);
  };
  const zeigen = () => {
    const ab = wert();
    const an = !!ab && ab > Date.now();
    knopf.setAttribute("aria-pressed", String(an));
    knopf.title = an ? "Für später: " + abText(ab) : "Für später planen";
    knopf.setAttribute("aria-label", knopf.title);
    box.querySelector("[data-fehler]").textContent = ab && !an ? "Dieser Zeitpunkt ist schon vorbei. Die Aufgabe wird sofort angezeigt." : "";
  };
  [tagFeld, uhrFeld].forEach((f) => { f.addEventListener("change", zeigen); f.addEventListener("input", zeigen); });
  box.querySelector("[data-leeren]").addEventListener("click", () => { tagFeld.value = ""; zeigen(); });
  knopf.addEventListener("click", () => {
    box.hidden = !box.hidden;
    if (!box.hidden) tagFeld.focus();
  });
  return {
    setzen(ab) {
      if (typeof ab === "number" && ab > Date.now()) {
        const d = new Date(ab);
        tagFeld.value = textAusTag(tagVon(ab));
        uhrFeld.value = `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
      } else {
        tagFeld.value = "";
        uhrFeld.value = "06:00";
      }
      box.hidden = true;
      zeigen();
    },
    /* Zeitpunkt zum Speichern oder null (sofort) */
    lesen() {
      const ab = wert();
      return ab && ab > Date.now() ? ab : null;
    },
  };
}

// Arbeitszeiterfassung: der Knopf „Dienst beginnen“ / „Dienst beenden“ rechts neben dem Logo,
// das Bestätigungsfenster danach und die Prüfung, ob man in der Halle ist.
// Am Tablet in der Halle wird der Standort nicht geprüft. Auf Handy und PC (auch über den QR-Code
// oder den NFC-Aufkleber an der Wand) geht es nur, wenn der Standort in der Halle liegt.
// Beginn und Ende setzt immer die Uhr des Servers, nie die des Geräts; das prüft auch die Datenbank.
import { db, ref, get, onValue, update, TABLETT } from "./zugang.js?v=1796818726";
import { push, serverTimestamp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-database.js";

/* Die Hallen. Jeder Mitarbeiter wird an der Halle geprüft, zu der er gehört (HKH oder ESZ). */
export const ORTE = {
  hkh: { lat: 51.49422, lng: 7.45684, name: "Helmut-Körnig-Halle", von: "von der Helmut-Körnig-Halle" },   // Strobelallee 40
  esz: { lat: 51.4952, lng: 7.4583, name: "Eissportzentrum", von: "vom Eissportzentrum" },         // Strobelallee 33
};
export const HALLE = ORTE.hkh;
export const RADIUS_M = 200;      // erlaubter Abstand zur Mitte der Halle
const TOLERANZ_MAX = 100;         // so viel Messungenauigkeit wird höchstens dazugerechnet
const GENAU_MAX = 400;            // ungenauer als das lässt sich nichts sagen

const esc = (t) => String(t ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
export const uhrzeit = (ts) => new Date(ts).toLocaleTimeString("de-DE", { hour: "2-digit", minute: "2-digit" });
export function dauerText(ms) {
  const min = Math.max(0, Math.round(ms / 60000));
  const h = Math.floor(min / 60), m = min % 60;
  return h ? `${h} Std. ${m} Min.` : `${m} Min.`;
}

/* ---- Standort ---- */
export function abstandM(a, b) {
  const R = 6371000, rad = (g) => (g * Math.PI) / 180;
  const dLat = rad(b.lat - a.lat), dLng = rad(b.lng - a.lng);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.min(1, Math.sqrt(h)));
}
/* Ergebnis: { ok: true } oder { ok: false, grund, abstand?, genau? } */
export function standortPruefen(halle = "hkh") {
  const ziel = ORTE[halle] ?? ORTE.hkh;
  return new Promise((fertig) => {
    if (!window.isSecureContext || !("geolocation" in navigator)) { fertig({ ok: false, grund: "kein-standort" }); return; }
    navigator.geolocation.getCurrentPosition((pos) => {
      const genau = Math.round(pos.coords.accuracy || 0);
      const abstand = Math.round(abstandM({ lat: pos.coords.latitude, lng: pos.coords.longitude }, ziel));
      if (abstand <= RADIUS_M + Math.min(genau, TOLERANZ_MAX)) fertig({ ok: true, abstand, genau });
      else if (genau > GENAU_MAX) fertig({ ok: false, grund: "ungenau", abstand, genau });
      else fertig({ ok: false, grund: "weg", abstand, genau, ort: ziel.von });
    }, (err) => {
      fertig({ ok: false, grund: err?.code === 1 ? "verweigert" : err?.code === 3 ? "zeit" : "nicht-da" });
    }, { enableHighAccuracy: true, timeout: 15000, maximumAge: 15000 });
  });
}
export function standortText(e) {
  switch (e.grund) {
    case "verweigert": return "Bitte erlaube dieser Seite den Standort. Nur so lässt sich prüfen, ob du in der Halle bist. Am Tablet in der Halle geht es auch ohne.";
    case "ungenau": return `Der Standort ist zu ungenau (± ${e.genau} m). Bitte GPS oder WLAN einschalten und noch einmal versuchen. Am Tablet geht es immer.`;
    case "weg": return `Du bist nicht in der Halle (etwa ${e.abstand >= 1000 ? (e.abstand / 1000).toFixed(1).replace(".", ",") + " km" : e.abstand + " m"} ${e.ort || "von der Halle"} entfernt). Den Dienst beginnen und beenden geht nur dort.`;
    case "zeit": return "Der Standort hat zu lange gedauert. Bitte noch einmal versuchen, am besten mit eingeschaltetem GPS.";
    default: return "Der Standort ließ sich nicht bestimmen. Bitte GPS einschalten und noch einmal versuchen. Am Tablet geht es immer.";
  }
}

/* ---- Daten ---- */
export function aktivHoeren(bid, wenn) {
  return onValue(ref(db, `arbeitszeit/personen/${bid}`), (s) => wenn(s.val() === true), () => wenn(false));
}
export function statusHoeren(bid, wenn) {
  return onValue(ref(db, `arbeitszeit/status/${bid}`), (s) => wenn(s.val()), () => wenn(null));
}
/* Verlauf: wer hat wann was getan. Einträge kommen nur dazu, nichts wird geändert. */
export const QUELLE_TEXT = { tablett: "am Tablet", qr: "per QR-Code", nfc: "per NFC", seite: "auf der Website", nachgetragen: "nachgetragen" };
export function verlaufPaar(wer, was, person, titel = "") {
  const id = push(ref(db, "arbeitszeit/verlauf")).key;
  const e = { wer: String(wer || "Admin").slice(0, 60), was, person, ts: serverTimestamp() };
  if (titel) e.titel = String(titel).slice(0, 200);
  return { [`arbeitszeit/verlauf/${id}`]: e };
}
export async function dienstBeginnen(bid, quelle, wer) {
  const id = push(ref(db, `arbeitszeit/eintraege/${bid}`)).key;
  await update(ref(db), {
    [`arbeitszeit/eintraege/${bid}/${id}`]: { beginn: serverTimestamp(), quelle },
    [`arbeitszeit/status/${bid}`]: { seit: serverTimestamp(), eintrag: id, quelle },
    ...verlaufPaar(wer, "begonnen", bid, QUELLE_TEXT[quelle] || ""),
  });
  return (await get(ref(db, `arbeitszeit/eintraege/${bid}/${id}`))).val();
}
export async function dienstBeenden(bid, status, quelle, wer) {
  const id = status.eintrag;
  await update(ref(db), {
    [`arbeitszeit/eintraege/${bid}/${id}/ende`]: serverTimestamp(),
    [`arbeitszeit/eintraege/${bid}/${id}/quelleEnde`]: quelle,
    [`arbeitszeit/status/${bid}`]: null,
    ...verlaufPaar(wer, "beendet", bid, QUELLE_TEXT[quelle] || ""),
  });
  return (await get(ref(db, `arbeitszeit/eintraege/${bid}/${id}`))).val();
}

/* ---- Aussehen ---- */
const CSS = `
.hkh-dienst{--d-gruen:#1E7E45; --d-rot:#C62828; display:inline-flex; align-items:center; gap:8px; flex:none; margin:0 auto 0 18px; min-height:40px; padding:6px 16px 6px 12px; border-radius:999px; border:0; background:var(--d-gruen); color:#FFFFFF; font:600 15px/1.1 Barlow, system-ui, -apple-system, "Segoe UI", sans-serif; white-space:nowrap; cursor:pointer; box-shadow:0 2px 8px rgba(0,0,0,.18); -webkit-tap-highlight-color:transparent}
:root[data-theme="dark"] .hkh-dienst{--d-gruen:#24924F; --d-rot:#D64541}
.hkh-dienst[data-zustand="an"]{background:var(--d-rot)}
.hkh-dienst[data-zustand="pruefen"]{background:#55635C; cursor:progress}
.hkh-dienst svg{flex:none; width:20px; height:20px; fill:none; stroke:currentColor; stroke-width:2; stroke-linecap:round; stroke-linejoin:round}
.hkh-dienst:focus-visible{outline:3px solid #17694B; outline-offset:3px}
.hkh-dienst[hidden]{display:none}
.hkh-dienst.gross{min-height:56px; padding:8px 24px 8px 18px; font-size:20px; margin:4px auto 0}
.hkh-dienst.gross svg{width:26px; height:26px}
@media (max-width:560px){
  .hkh-dienst:not(.gross){margin-left:12px; padding:6px 12px 6px 10px; font-size:14px; gap:6px} .hkh-dienst:not(.gross) svg{width:18px; height:18px}
  /* Auf dem Handy ist neben dem Logo nur Platz für den Knopf: der Schriftzug daneben geht so lange weg */
  body.hkh-dienst-da .hkh-marke, body.hkh-dienst-da .logo-link .marke{display:none}
}
.hkh-dienst-tafel{position:fixed; inset:0; z-index:210; display:flex; align-items:center; justify-content:center; padding:20px; background:rgba(8,14,11,.55); -webkit-backdrop-filter:blur(10px); backdrop-filter:blur(10px)}
.hkh-dienst-tafel[hidden]{display:none}
.hkh-dienst-karte{--k-panel:#F7F9F7; --k-ink:#14201B; --k-ink2:#55635C; --k-line:#C3CCC6; width:min(620px, 100%); max-height:100%; overflow:auto; padding:30px 26px 26px; border-radius:24px; border:1px solid var(--k-line); background:var(--k-panel); color:var(--k-ink); text-align:center; font-family:Barlow, system-ui, -apple-system, "Segoe UI", sans-serif; box-shadow:0 10px 40px rgba(0,0,0,.25)}
:root[data-theme="dark"] .hkh-dienst-karte{--k-panel:#18211C; --k-ink:#E7EEE9; --k-ink2:#9BAAA1; --k-line:#33413A}
.hkh-dienst-zeichen{display:inline-flex; align-items:center; justify-content:center; width:72px; height:72px; border-radius:50%; color:#FFFFFF; margin:0 0 12px}
.hkh-dienst-zeichen svg{width:40px; height:40px; fill:none; stroke:currentColor; stroke-width:2.4; stroke-linecap:round; stroke-linejoin:round}
.hkh-dienst-karte[data-art="start"] .hkh-dienst-zeichen{background:#1E7E45}
.hkh-dienst-karte[data-art="ende"] .hkh-dienst-zeichen{background:#C62828}
.hkh-dienst-karte[data-art="fehler"] .hkh-dienst-zeichen{background:#55635C}
.hkh-dienst-karte h2{margin:0 0 8px; font-family:"Barlow Condensed","Arial Narrow",sans-serif; font-weight:600; font-size:clamp(30px, 6vw, 46px); line-height:1.05; text-wrap:balance}
.hkh-dienst-karte p{margin:8px 0 0; font-size:clamp(18px, 3.6vw, 24px); line-height:1.3; color:var(--k-ink)}
.hkh-dienst-karte p.klein{font-size:16px; color:var(--k-ink2)}
.hkh-dienst-ok{display:block; margin:22px auto 0; min-width:200px; min-height:48px; padding:8px 24px; border-radius:999px; border:1px solid #17694B; background:#17694B; color:#FFFFFF; font:600 17px Barlow, system-ui, sans-serif; cursor:pointer}
:root[data-theme="dark"] .hkh-dienst-ok{border-color:#4CC38A; background:#4CC38A; color:#06150E}
`;
const ZEICHEN = {
  start: '<path d="M7 4v16l13 -8z"/>',
  ende: '<path d="M6 6h12v12h-12z"/>',
  fehler: '<path d="M12 9v4"/><path d="M12 16v.01"/><path d="M10.4 3.9l-8 13.8a1.9 1.9 0 0 0 1.6 2.8h16a1.9 1.9 0 0 0 1.6 -2.8l-8 -13.8a1.9 1.9 0 0 0 -3.2 0z"/>',
  ort: '<path d="M12 11m-3 0a3 3 0 1 0 6 0a3 3 0 1 0 -6 0"/><path d="M17.66 16.66l-4.24 4.24a2 2 0 0 1 -2.83 0l-4.25 -4.24a8 8 0 1 1 11.32 0z"/>',
};
const knopfSvg = (art) => `<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">${ZEICHEN[art]}</svg>`;
function stilEinbauen() {
  if (document.getElementById("hkh-dienst-stil")) return;
  const st = document.createElement("style");
  st.id = "hkh-dienst-stil"; st.textContent = CSS;
  document.head.appendChild(st);
}

/* Das Fenster nach dem Beginnen oder Beenden, wie beim Anmelden am Tablet. Schließt sich von selbst. */
let tafel = null, tafelZeit = null;
export function fensterZeigen({ art, titel, zeilen = [], klein = "", dauer = 3500 }) {
  stilEinbauen();
  if (!tafel) {
    tafel = document.createElement("div");
    tafel.className = "hkh-dienst-tafel";
    tafel.setAttribute("role", "dialog");
    tafel.setAttribute("aria-modal", "true");
    tafel.setAttribute("aria-labelledby", "hkh-dienst-titel");
    tafel.addEventListener("click", (e) => { if (e.target === tafel || e.target.closest(".hkh-dienst-ok")) fensterZu(); });
    document.addEventListener("keydown", (e) => { if (e.key === "Escape" && tafel && !tafel.hidden) fensterZu(); });
    document.body.appendChild(tafel);
  }
  tafel.innerHTML = `<div class="hkh-dienst-karte" data-art="${esc(art)}">
      <div class="hkh-dienst-zeichen">${knopfSvg(art === "fehler" ? "fehler" : art)}</div>
      <h2 id="hkh-dienst-titel">${esc(titel)}</h2>
      ${zeilen.map((z) => `<p>${esc(z)}</p>`).join("")}
      ${klein ? `<p class="klein">${esc(klein)}</p>` : ""}
      <button type="button" class="hkh-dienst-ok">OK</button>
    </div>`;
  tafel.hidden = false;
  tafel.querySelector(".hkh-dienst-ok").focus();
  clearTimeout(tafelZeit);
  if (dauer) tafelZeit = setTimeout(fensterZu, dauer);
}
export function fensterZu() {
  clearTimeout(tafelZeit);
  if (tafel) tafel.hidden = true;
}

/* Ein Schritt für den Knopf und die Seite „Dienst“: prüft den Standort (außer am Tablet),
   beginnt oder beendet den Dienst und zeigt danach das Fenster. Gibt true zurück, wenn es geklappt hat. */
export async function dienstWechseln(sitz, status, { tablett = TABLETT, quelle = tablett ? "tablett" : "web", vorher = () => {} } = {}) {
  const vorname = sitz.name || "";
  if (!tablett) {
    vorher("pruefen");
    const ort = await standortPruefen(sitz.halle);
    if (!ort.ok) {
      fensterZeigen({ art: "fehler", titel: status ? "Dienst nicht beendet" : "Dienst nicht begonnen", zeilen: [standortText(ort)], dauer: 0 });
      return false;
    }
  }
  try {
    if (!status) {
      const e = await dienstBeginnen(sitz.bid, quelle, sitz.name);
      fensterZeigen({ art: "start", titel: vorname ? `${vorname}, dein Dienst hat begonnen.` : "Dein Dienst hat begonnen.", zeilen: [`Beginn: ${uhrzeit(e?.beginn ?? Date.now())} Uhr`] });
    } else {
      const e = await dienstBeenden(sitz.bid, status, quelle, sitz.name);
      const b = e?.beginn ?? status.seit, en = e?.ende ?? Date.now();
      fensterZeigen({ art: "ende", titel: vorname ? `${vorname}, dein Dienst ist beendet.` : "Dein Dienst ist beendet.", zeilen: [`${uhrzeit(b)} – ${uhrzeit(en)} Uhr`, dauerText(en - b)], dauer: 4500 });
    }
    return true;
  } catch (err) {
    console.error(err);
    fensterZeigen({ art: "fehler", titel: "Das hat nicht geklappt", zeilen: ["Bitte noch einmal versuchen. Hilft das nicht, kann ein Admin die Zeit im Bereich Arbeitszeiterfassung eintragen."], dauer: 0 });
    return false;
  }
}

/* Der Knopf neben dem Logo. Erscheint nur, wenn für diese Person die Arbeitszeiterfassung an ist.
   Gibt eine Funktion zurück, die ihn wieder entfernt. */
let aufraeumen = null;
export function dienstKnopf(sitz, { ziel = null, tablett = TABLETT, gross = false, quelle } = {}) {
  if (aufraeumen) { aufraeumen(); aufraeumen = null; }
  if (!sitz?.bid) return () => {};
  const anker = ziel ?? document.querySelector("a.logo-link");
  if (!anker) return () => {};
  stilEinbauen();
  const knopf = document.createElement("button");
  knopf.type = "button";
  knopf.className = "hkh-dienst" + (gross ? " gross" : "");
  knopf.hidden = true;
  /* Steht das Logo in einer Spalte (Reinigungsplan), kommen Logo und Knopf in eine eigene Zeile */
  let zeile = null;
  const eltern = anker.parentElement;
  if (!gross && eltern && getComputedStyle(eltern).display.includes("flex") && getComputedStyle(eltern).flexDirection.startsWith("column")) {
    zeile = document.createElement("div");
    zeile.className = "hkh-dienst-zeile";
    zeile.style.cssText = "display:flex; align-items:center; min-width:0; max-width:100%";
    eltern.insertBefore(zeile, anker);
    zeile.appendChild(anker);
  }
  anker.insertAdjacentElement("afterend", knopf);
  let status = null, aktiv = false, laeuft = false;
  const zeigen = (zustand) => {
    knopf.hidden = !(aktiv || status);   // ein laufender Dienst lässt sich immer beenden
    if (!gross) document.body.classList.toggle("hkh-dienst-da", !knopf.hidden);
    const z = zustand ?? (status ? "an" : "aus");
    knopf.dataset.zustand = z;
    knopf.disabled = z === "pruefen";
    const text = z === "pruefen" ? "Standort wird geprüft …" : status ? "Dienst beenden" : "Dienst beginnen";
    knopf.innerHTML = `${knopfSvg(z === "pruefen" ? "ort" : status ? "ende" : "start")}<span>${text}</span>`;
    knopf.title = status ? `Im Dienst seit ${uhrzeit(status.seit)} Uhr` : "Nicht im Dienst";
    knopf.setAttribute("aria-label", status ? `Dienst beenden. Im Dienst seit ${uhrzeit(status.seit)} Uhr.` : "Dienst beginnen");
  };
  const ab1 = aktivHoeren(sitz.bid, (an) => { aktiv = an; zeigen(); });
  const ab2 = statusHoeren(sitz.bid, (st) => { status = st && st.eintrag ? st : null; if (!laeuft) zeigen(); });
  knopf.addEventListener("click", async () => {
    if (laeuft) return;
    laeuft = true;
    try { await dienstWechseln(sitz, status, { tablett, quelle, vorher: (z) => zeigen(z) }); }
    finally { laeuft = false; zeigen(); }
  });
  zeigen();
  aufraeumen = () => {
    ab1(); ab2(); knopf.remove(); document.body.classList.remove("hkh-dienst-da");
    if (zeile && zeile.isConnected) { zeile.replaceWith(anker); }
  };
  return aufraeumen;
}

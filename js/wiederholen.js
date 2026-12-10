// Aufgaben wiederholen: Knopf mit Symbol neben „Speichern“, Takt und Uhrzeit.
// Gespeichert wird an der Aufgabe wdh = { alle, uhr, naechste }. Die Firebase-Funktion alleFuenfMinuten
// (functions/index.js) öffnet eine erledigte Aufgabe zum Termin wieder und rechnet den nächsten Termin aus.

export const TAKTE = [
  ["tag", "Jeden Tag"],
  ["woche", "Jede Woche"],
  ["monat", "Jeden Monat"],
  ["halbjahr", "Alle 6 Monate"],
  ["jahr", "Jedes Jahr"],
];
const MONATE = { monat: 1, halbjahr: 6, jahr: 12 };

export const WDH_SVG = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M4 12v-3a3 3 0 0 1 3 -3h13m-3 -3l3 3l-3 3" /><path d="M20 12v3a3 3 0 0 1 -3 3h-13m3 3l-3 -3l3 -3" /></svg>';

/* Liest wdh aus der Datenbank, nur wenn alles stimmt */
export function wdhLesen(w) {
  if (!w || typeof w !== "object") return null;
  if (!TAKTE.some(([k]) => k === w.alle)) return null;
  if (typeof w.uhr !== "string" || !/^([01]\d|2[0-3]):[0-5]\d$/.test(w.uhr)) return null;
  return { alle: w.alle, uhr: w.uhr, naechste: typeof w.naechste === "number" ? w.naechste : null };
}

/* Erster Termin: heute zur Uhrzeit, plus ein Takt */
export function ersterTermin(alle, uhr, ab = Date.now()) {
  const [h, m] = uhr.split(":").map(Number);
  const d = new Date(ab);
  d.setHours(h, m, 0, 0);
  if (alle === "tag") d.setDate(d.getDate() + 1);
  else if (alle === "woche") d.setDate(d.getDate() + 7);
  else {
    const tag = d.getDate();
    d.setDate(1);
    d.setMonth(d.getMonth() + MONATE[alle]);
    const letzter = new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate();
    d.setDate(Math.min(tag, letzter));
  }
  return d.getTime();
}

export function wdhText(w) {
  if (!w) return "";
  const t = { tag: "jeden Tag", woche: "jede Woche", monat: "jeden Monat", halbjahr: "alle 6 Monate", jahr: "jedes Jahr" }[w.alle];
  let s = `Wiederholt sich ${t} um ${w.uhr} Uhr`;
  if (w.naechste) {
    const d = new Date(w.naechste);
    s += ` · nächstes Mal ${d.toLocaleDateString("de-DE", { weekday: "short", day: "numeric", month: "numeric", year: "numeric" })}`;
  }
  return s;
}

/* Kleines Symbol für Liste und Anzeige */
export const wdhMarke = (w) => w ? `<span class="wdh-marke" title="${wdhText(w).replace(/"/g, "&quot;")}" aria-label="Wiederholt sich">${WDH_SVG}</span>` : "";

export const WDH_CSS = `
.wdh-knopf{flex:none; display:inline-flex; align-items:center; justify-content:center; width:48px; min-width:48px; padding:0}
.wdh-knopf svg{width:22px; height:22px; fill:none; stroke:currentColor; stroke-width:2; stroke-linecap:round; stroke-linejoin:round}
.wdh-knopf[aria-pressed="true"]{background:color-mix(in srgb, var(--accent) 16%, transparent); border-color:var(--accent); color:var(--accent)}
.wdh-box{display:flex; flex-wrap:wrap; align-items:center; gap:8px 10px}
.wdh-box[hidden]{display:none}
.wdh-box .wdh-titel{flex-basis:100%; margin:0; font-weight:600}
.wdh-box select{min-height:44px; font:inherit; padding:0 10px; border-radius:10px; border:1px solid var(--line); background:var(--panel); color:var(--ink)}
.wdh-box .wdh-zeit{display:inline-flex; align-items:center; gap:6px}
.wdh-box .wdh-zeit[hidden]{display:none}
.wdh-marke{display:inline-flex; vertical-align:-3px; margin-left:6px; color:var(--accent)}
.wdh-marke svg{width:16px; height:16px; fill:none; stroke:currentColor; stroke-width:2.2; stroke-linecap:round; stroke-linejoin:round}
`;

/* Feld im Formular: knopf (Symbol), box (Auswahl). Gibt { setzen(wdh), lesen(alt) } zurück. */
export function wdhFeld(knopf, box) {
  if (!document.getElementById("wdh-stil")) {
    const st = document.createElement("style"); st.id = "wdh-stil"; st.textContent = WDH_CSS; document.head.appendChild(st);
  }
  knopf.classList.add("wdh-knopf");
  knopf.innerHTML = WDH_SVG;
  box.classList.add("wdh-box");
  box.innerHTML = `
    <p class="wdh-titel">Aufgabe wiederholen</p>
    <select data-alle aria-label="Wie oft">
      <option value="">Nicht wiederholen</option>
      ${TAKTE.map(([k, t]) => `<option value="${k}">${t}</option>`).join("")}
    </select>
    <span class="wdh-zeit">um
      <select data-std aria-label="Stunde">${Array.from({ length: 24 }, (_, h) => `<option>${String(h).padStart(2, "0")}</option>`).join("")}</select>
      :
      <select data-min aria-label="Minute">${["00", "15", "30", "45"].map((m) => `<option>${m}</option>`).join("")}</select>
      Uhr</span>`;
  const alle = box.querySelector("[data-alle]"), std = box.querySelector("[data-std]"), min = box.querySelector("[data-min]");
  const zeit = box.querySelector(".wdh-zeit");
  const zeigen = () => {
    const an = !!alle.value;
    knopf.setAttribute("aria-pressed", String(an));
    knopf.title = an ? "Wiederholen: " + alle.selectedOptions[0].textContent + " um " + std.value + ":" + min.value + " Uhr" : "Wiederholen";
    knopf.setAttribute("aria-label", knopf.title);
    zeit.hidden = !an;
  };
  alle.addEventListener("change", zeigen);
  std.addEventListener("change", zeigen);
  min.addEventListener("change", zeigen);
  knopf.addEventListener("click", () => {
    box.hidden = !box.hidden;
    if (!box.hidden) alle.focus();
  });
  return {
    setzen(w) {
      alle.value = w?.alle ?? "";
      const [h, m] = (w?.uhr ?? "06:00").split(":");
      std.value = h;
      min.value = ["00", "15", "30", "45"].includes(m) ? m : "00";
      box.hidden = true;
      zeigen();
    },
    /* Wert zum Speichern; der Termin bleibt, wenn Takt und Uhrzeit gleich sind */
    lesen(alt) {
      if (!alle.value) return null;
      const uhr = `${std.value}:${min.value}`;
      if (alt && alt.alle === alle.value && alt.uhr === uhr && alt.naechste) return { alle: alt.alle, uhr, naechste: alt.naechste };
      return { alle: alle.value, uhr, naechste: ersterTermin(alle.value, uhr) };
    },
  };
}

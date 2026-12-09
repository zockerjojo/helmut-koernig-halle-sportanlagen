/* Bildschirmtastatur für das Kaffebuden-Tablet (Raspberry im Kiosk-Chromium ohne eigene Tastatur).
   Wird nur von der Tablet-Hülle geladen. Über anhängen(doc) reicht sie auch in die
   eingebetteten Seiten (gleiche Herkunft) hinein, ohne dass diese geändert werden müssen.

   tastaturEinrichten() -> { anhaengen(doc), zeigen(), verbergen() } */

const FELD_TYPEN = new Set(["text", "search", "password", "email", "tel", "url", "number", ""]);
function istFeld(el) {
  if (!el || el.nodeType !== 1) return false;
  if (el.isContentEditable) return true;
  const tag = el.tagName;
  if (tag === "TEXTAREA") return !el.readOnly && !el.disabled;
  if (tag !== "INPUT") return false;
  const t = (el.getAttribute("type") || "text").toLowerCase();
  return FELD_TYPEN.has(t) && !el.readOnly && !el.disabled;
}

const BUCHSTABEN = [
  ["1", "2", "3", "4", "5", "6", "7", "8", "9", "0"],
  ["q", "w", "e", "r", "t", "z", "u", "i", "o", "p", "ü"],
  ["a", "s", "d", "f", "g", "h", "j", "k", "l", "ö", "ä"],
  [{ a: "shift" }, "y", "x", "c", "v", "b", "n", "m", "ß", { a: "back" }],
  [{ a: "sym", l: "?123" }, { a: "komma", l: "," }, { a: "space" }, { a: "punkt", l: "." }, { a: "enter" }],
];
const ZEICHEN = [
  ["1", "2", "3", "4", "5", "6", "7", "8", "9", "0"],
  ["@", "#", "€", "_", "&", "-", "+", "(", ")", "/"],
  ["*", "\"", "'", ":", ";", "!", "?", "=", "%"],
  [",", ".", "<", ">", "[", "]", "{", "}", { a: "back" }],
  [{ a: "abc", l: "ABC" }, { a: "space" }, { a: "enter" }],
];

const STIL = `
.hkh-tastatur{--k:min(58px, calc((100vw - 96px) / 11.8)); position:fixed; left:0; right:0; bottom:0; z-index:2147483000;
  background:var(--panel,#f7f9f7); border-top:1px solid var(--line,#c3ccc6);
  box-shadow:0 -10px 30px rgba(0,0,0,.22); padding:6px 8px calc(6px + env(safe-area-inset-bottom));
  display:none; user-select:none; -webkit-user-select:none; touch-action:manipulation;
  font-family:Barlow,system-ui,-apple-system,"Segoe UI",sans-serif}
.hkh-tastatur.an{display:block}
.hkh-tastatur .reihe{display:flex; gap:6px; justify-content:center; margin:6px 0}
.hkh-tastatur button{flex:0 0 var(--k); width:var(--k); min-width:0; height:var(--k); border-radius:10px;
  border:1px solid var(--line,#c3ccc6); background:var(--bg,#e9edea); color:var(--ink,#14201b);
  font:600 calc(var(--k) * .38) inherit; cursor:pointer; display:inline-flex; align-items:center; justify-content:center;
  padding:0 4px; -webkit-tap-highlight-color:transparent}
.hkh-tastatur button:active{background:var(--accent,#17694b); border-color:var(--accent,#17694b); color:var(--on-accent,#fff)}
.hkh-tastatur button.breit{flex-basis:calc(var(--k) * 1.5); width:calc(var(--k) * 1.5)}
.hkh-tastatur button.space{flex-basis:calc(var(--k) * 5); width:calc(var(--k) * 5)}
.hkh-tastatur button.tat{background:var(--panel,#f7f9f7)}
.hkh-tastatur button.aktiv{background:var(--accent,#17694b); border-color:var(--accent,#17694b); color:var(--on-accent,#fff)}
.hkh-tastatur button.enter{background:var(--accent,#17694b); border-color:var(--accent,#17694b); color:var(--on-accent,#fff); flex-basis:calc(var(--k) * 1.8); width:calc(var(--k) * 1.8)}
.hkh-tastatur button svg{width:calc(var(--k) * .42); height:calc(var(--k) * .42); fill:none; stroke:currentColor; stroke-width:2; stroke-linecap:round; stroke-linejoin:round}
.hkh-tastatur .kopf{display:flex; justify-content:flex-end; margin:-2px 2px 2px}
.hkh-tastatur .zu{flex:0 0 auto; width:auto; height:32px; padding:0 14px; gap:7px; font-size:15px; font-weight:600; border-radius:999px}
@media (prefers-reduced-motion:reduce){.hkh-tastatur *{transition:none!important}}
`;

const SVG = {
  shift: '<svg viewBox="0 0 24 24"><path d="M12 4l8 9h-5v7h-6v-7h-5z"/></svg>',
  back: '<svg viewBox="0 0 24 24"><path d="M20 6a1 1 0 0 1 1 1v10a1 1 0 0 1 -1 1h-11l-5 -6l5 -6z"/><path d="M12 10l4 4m0 -4l-4 4"/></svg>',
  enter: '<svg viewBox="0 0 24 24"><path d="M9 7l-4 4l4 4"/><path d="M5 11h11a4 4 0 0 0 4 -4v-2"/></svg>',
  zu: '<svg viewBox="0 0 24 24"><path d="M6 9l6 6l6 -6"/></svg>',
};

export function tastaturEinrichten() {
  const wirt = document.body;
  let el = wirt.querySelector(".hkh-tastatur");
  if (!el) {
    const stil = document.createElement("style");
    stil.textContent = STIL;
    document.head.appendChild(stil);
    el = document.createElement("div");
    el.className = "hkh-tastatur";
    el.setAttribute("role", "group");
    el.setAttribute("aria-label", "Bildschirmtastatur");
    wirt.appendChild(el);
  }

  let zielFeld = null;
  let lage = "abc";       // "abc" oder "sym"
  let shift = false;      // Großschreibung für den nächsten Buchstaben
  let shiftLock = false;  // Dauer-Großschreibung
  let letztesShift = 0;

  /* Tastatur soll den Fokus des Feldes nicht stehlen */
  el.addEventListener("pointerdown", (e) => { e.preventDefault(); });

  function zeichnen() {
    const plan = lage === "sym" ? ZEICHEN : BUCHSTABEN;
    const gross = shift || shiftLock;
    let html = `<div class="kopf"><button class="zu" data-a="zu" type="button">Tastatur ausblenden ${SVG.zu}</button></div>`;
    for (const reihe of plan) {
      html += `<div class="reihe">`;
      for (const taste of reihe) {
        if (typeof taste === "string") {
          const z = gross ? taste.toUpperCase() : taste;
          html += `<button type="button" data-z="${z}">${z}</button>`;
        } else {
          const a = taste.a;
          if (a === "space") html += `<button type="button" class="space" data-a="space">Leer</button>`;
          else if (a === "shift") html += `<button type="button" class="tat ${gross ? "aktiv" : ""}" data-a="shift" aria-label="Umschalten">${SVG.shift}</button>`;
          else if (a === "back") html += `<button type="button" class="tat breit" data-a="back" aria-label="Löschen">${SVG.back}</button>`;
          else if (a === "enter") html += `<button type="button" class="enter" data-a="enter" aria-label="Eingabe">${SVG.enter}</button>`;
          else if (a === "sym") html += `<button type="button" class="tat breit" data-a="sym">${taste.l}</button>`;
          else if (a === "abc") html += `<button type="button" class="tat breit" data-a="abc">${taste.l}</button>`;
          else if (a === "komma") html += `<button type="button" data-z=",">,</button>`;
          else if (a === "punkt") html += `<button type="button" data-z=".">.</button>`;
          else html += `<button type="button" data-z="${taste.l}">${taste.l}</button>`;
        }
      }
      html += `</div>`;
    }
    el.innerHTML = html;
  }

  function feuern(f) {
    f.dispatchEvent(new Event("input", { bubbles: true }));
  }
  function einfuegen(text) {
    const f = zielFeld;
    if (!f) return;
    try { f.focus({ preventScroll: true }); } catch (e) {}
    if (f.isContentEditable) { document.execCommand && document.execCommand("insertText", false, text); return; }
    const s = f.selectionStart, e = f.selectionEnd;
    if (typeof f.setRangeText === "function" && s != null) {
      f.setRangeText(text, s, e, "end");
    } else {
      f.value = (f.value || "") + text;
    }
    feuern(f);
  }
  function ruecktaste() {
    const f = zielFeld;
    if (!f) return;
    try { f.focus({ preventScroll: true }); } catch (e) {}
    if (f.isContentEditable) { document.execCommand && document.execCommand("delete", false); return; }
    const s = f.selectionStart, e = f.selectionEnd;
    if (s == null) { f.value = (f.value || "").slice(0, -1); feuern(f); return; }
    if (s !== e) f.setRangeText("", s, e, "end");
    else if (s > 0) f.setRangeText("", s - 1, s, "end");
    feuern(f);
  }
  function enter() {
    const f = zielFeld;
    if (!f) return;
    if (f.tagName === "TEXTAREA") { einfuegen("\n"); return; }
    try { f.focus({ preventScroll: true }); } catch (e) {}
    const opt = { key: "Enter", code: "Enter", keyCode: 13, which: 13, bubbles: true, cancelable: true };
    f.dispatchEvent(new KeyboardEvent("keydown", opt));
    f.dispatchEvent(new KeyboardEvent("keyup", opt));
    const form = f.form;
    if (form) { try { form.requestSubmit ? form.requestSubmit() : form.dispatchEvent(new Event("submit", { bubbles: true, cancelable: true })); } catch (e) {} }
    verbergen();
  }

  el.addEventListener("click", (e) => {
    const b = e.target.closest("button");
    if (!b) return;
    if (b.dataset.z != null) {
      let z = b.dataset.z;
      if ((shift || shiftLock) && z.length === 1) z = z.toUpperCase();
      einfuegen(z);
      if (shift && !shiftLock) { shift = false; zeichnen(); }
      return;
    }
    const a = b.dataset.a;
    if (a === "space") einfuegen(" ");
    else if (a === "back") ruecktaste();
    else if (a === "enter") enter();
    else if (a === "sym") { lage = "sym"; zeichnen(); }
    else if (a === "abc") { lage = "abc"; zeichnen(); }
    else if (a === "zu") verbergen();
    else if (a === "shift") {
      const jetzt = Date.now();
      if (jetzt - letztesShift < 400) { shiftLock = true; shift = false; }
      else { shiftLock = false; shift = !shift; }
      letztesShift = jetzt;
      zeichnen();
    }
  });

  let platzZeit = null, platzDoc = null;
  function zeigen(feld) {
    zielFeld = feld;
    if (!el.classList.contains("an")) { lage = "abc"; shift = false; shiftLock = false; zeichnen(); }
    el.classList.add("an");
    /* Fenster der Hülle (z. B. Anmelden) rutschen nach oben, damit die Tastatur nichts verdeckt */
    platzDoc = feld.ownerDocument && feld.ownerDocument !== document ? feld.ownerDocument : null;
    requestAnimationFrame(() => {
      const h = el.offsetHeight + "px";
      document.documentElement.style.setProperty("--hkh-tastatur", h);
      /* Auch die Seite im Rahmen weiß, wie hoch die Tastatur ist, und rückt ihr Formular darüber */
      try { if (platzDoc) platzDoc.documentElement.style.setProperty("--hkh-tastatur", h); } catch (e) {}
    });
    /* Feld in den sichtbaren Bereich oberhalb der Tastatur holen */
    setTimeout(() => {
      try { feld.scrollIntoView({ block: "center", behavior: "smooth" }); } catch (e) {}
    }, 50);
  }
  function verbergen() {
    el.classList.remove("an");
    /* Erst nach dem Antippen zurücksetzen: sonst rutscht der angetippte Knopf weg, bevor der Klick ankommt */
    clearTimeout(platzZeit);
    const d = platzDoc;
    platzZeit = setTimeout(() => {
      if (el.classList.contains("an")) return;
      document.documentElement.style.removeProperty("--hkh-tastatur");
      try { if (d) d.documentElement.style.removeProperty("--hkh-tastatur"); } catch (e) {}
    }, 400);
    zielFeld = null;
  }

  /* Feste Handler, damit anhaengen() mehrfach aufgerufen werden kann, ohne doppelt
     zu lauschen – und damit es nach document.write (das alle Listener entfernt, aber
     dasselbe document-Objekt behält) zuverlässig neu greift. */
  /* Die eigene Bildschirmtastatur des Raspberry (Chromium) soll nicht zusätzlich aufgehen:
     inputmode="none" sagt dem Browser, dass die Seite selbst eine Tastatur mitbringt. */
  function systemTastaturAus(f) {
    try { if (f && !f.isContentEditable && f.getAttribute("inputmode") !== "none") f.setAttribute("inputmode", "none"); } catch (e) {}
  }
  function beiFokus(e) { if (istFeld(e.target)) { systemTastaturAus(e.target); zeigen(e.target); } }
  function beiTipp(e) {
    const t = e.target;
    if (el.contains(t)) return;
    if (istFeld(t)) { systemTastaturAus(t); return; }
    verbergen();
  }
  function anhaengen(doc) {
    if (!doc) return;
    doc.removeEventListener("focusin", beiFokus);
    doc.addEventListener("focusin", beiFokus);
    doc.removeEventListener("pointerdown", beiTipp, true);
    doc.addEventListener("pointerdown", beiTipp, true);
  }

  return { anhaengen, zeigen, verbergen };
}

// Kurze Begrüßungs-Animation nach dem Anmelden am Tablet (QR-Code, NFC oder Code).
// Welche Animation und welcher Text, legt der Admin pro Person fest (begruessung/<Person>).
// Hat die Person „Animation zeigen“ ausgeschaltet, kommt nichts (begruessung/<Person>/aus).
// Antippen beendet die Animation sofort.

export const ARTEN = [
  { id: "start", name: "Startschuss", text: "Los geht's, {name}!" },
  { id: "logo", name: "Logo-Puzzle", text: "Hallo {name}!" },
  { id: "ziel", name: "Zielband", text: "Im Ziel: {name}" },
  { id: "tafel", name: "Anzeigetafel", text: "Hallo {name}" },
  { id: "licht", name: "Flutlicht", text: "Willkommen, {name}" },
  { id: "stab", name: "Stabhochsprung", text: "Drüber, {name}!" },
];
export const MAX_TEXT = 80;

const CSS = `
.hkh-gruss{position:fixed; inset:0; z-index:9999; display:flex; align-items:center; justify-content:center; background:rgba(8,14,11,.55); -webkit-backdrop-filter:blur(10px); backdrop-filter:blur(10px); cursor:pointer; -webkit-tap-highlight-color:transparent; animation:hkhGrussAuf .25s ease both}
.hkh-gruss.raus{animation:hkhGrussAus .4s ease forwards}
@keyframes hkhGrussAuf{from{opacity:0}to{opacity:1}}
@keyframes hkhGrussAus{to{opacity:0}}
.hkh-gruss-buehne{--g-flaeche:#F7F9F7; --g-ink:#14201B; --g-ink2:#55635C; --g-linie:#C3CCC6; position:relative; width:380px; height:260px; flex:none; border-radius:18px; overflow:hidden; background:var(--g-flaeche); color:var(--g-ink); font-family:Barlow, system-ui, -apple-system, "Segoe UI", sans-serif; transform-origin:center}
:root[data-theme="dark"] .hkh-gruss-buehne{--g-flaeche:#18211C; --g-ink:#E7EEE9; --g-ink2:#9BAAA1; --g-linie:#33413A}
.hkh-gruss-name{position:absolute; left:8px; right:8px; text-align:center; font-family:"Barlow Condensed","Arial Narrow",sans-serif; font-weight:600; font-size:30px; line-height:1.05; color:var(--g-ink); opacity:0; overflow-wrap:anywhere}
.hkh-gruss-klein{position:absolute; left:8px; right:8px; text-align:center; font-size:14px; color:var(--g-ink2); opacity:0}
.hkh-gruss-flaps{position:absolute; left:6px; right:6px; text-align:center; line-height:0}
.hkh-gruss-flap{display:inline-block; width:22px; height:32px; margin:2px 1px; border-radius:4px; background:#14201B; color:#F7F9F7; font:600 21px/32px "Barlow Condensed","Arial Narrow",monospace; text-align:center; vertical-align:top}
.hkh-gruss-flap.leer{background:transparent}
`;

const zufall = () => ARTEN[Math.floor(Math.random() * ARTEN.length)].id;
export function textFuer(art, text, name) {
  const vorlage = (text || "").trim() || (ARTEN.find((a) => a.id === art)?.text ?? "Hallo {name}!");
  return vorlage.replace(/\{name\}/gi, name || "").slice(0, MAX_TEXT);
}

/* Spielt die Animation. Gibt ein Promise zurück, das fertig ist, wenn sie weg ist. */
export function begruessungZeigen({ name = "", art = "zufall", text = "" } = {}) {
  if (art === "keine") return Promise.resolve();
  if (!ARTEN.some((a) => a.id === art)) art = zufall();
  try { if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return Promise.resolve(); } catch (e) {}
  if (!document.getElementById("hkh-gruss-stil")) {
    const st = document.createElement("style");
    st.id = "hkh-gruss-stil"; st.textContent = CSS;
    document.head.appendChild(st);
  }
  const satz = textFuer(art, text, name);
  const huelle = document.createElement("div");
  huelle.className = "hkh-gruss";
  huelle.setAttribute("role", "status");
  huelle.setAttribute("aria-label", satz);
  const B = document.createElement("div");
  B.className = "hkh-gruss-buehne";
  huelle.appendChild(B);
  document.body.appendChild(huelle);
  const groesse = () => { B.style.transform = `scale(${Math.max(0.6, Math.min((innerWidth * 0.92) / 380, (innerHeight * 0.72) / 260))})`; };
  groesse();
  addEventListener("resize", groesse);

  const uhren = [];
  const an = (el, k, o) => (el.animate ? el.animate(k, Object.assign({ fill: "forwards", easing: "cubic-bezier(.2,.8,.2,1)" }, o)) : null);
  const html = (h) => { B.insertAdjacentHTML("beforeend", h); return B.lastElementChild; };
  const zeile = (t, top, cls = "hkh-gruss-name", d = 0) => {
    const e = document.createElement("div");
    e.className = cls; e.style.top = top + "px"; e.textContent = t;
    if (cls === "hkh-gruss-name" && t.length > 22) e.style.fontSize = t.length > 40 ? "20px" : "24px";
    B.appendChild(e);
    if (!an(e, [{ opacity: 0, transform: "translateY(10px)" }, { opacity: 1, transform: "none" }], { duration: 400, delay: d })) e.style.opacity = 1;
    return e;
  };

  const ANIM = {
    start() {
      html(`<svg width="380" height="260" viewBox="0 0 380 260" style="position:absolute;inset:0"><rect x="0" y="150" width="380" height="60" fill="#C8553D"/><line x1="0" y1="180" x2="380" y2="180" stroke="#fff" stroke-width="2" stroke-dasharray="14 10"/><line x1="40" y1="150" x2="40" y2="210" stroke="#fff" stroke-width="3"/></svg>`);
      const l = html(`<svg width="56" height="56" viewBox="0 0 24 24" fill="none" stroke="#17694B" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" style="position:absolute;left:20px;top:110px"><circle cx="13" cy="4" r="1"/><path d="M4 17l5 1l.75 -1.5"/><path d="M15 21l0 -4l-4 -3l1 -6"/><path d="M7 12l0 -3l5 -1l3 3l3 1"/></svg>`);
      zeile("Auf die Plätze … Los!", 40, "hkh-gruss-klein");
      an(l, [{ transform: "translateX(0)" }, { transform: "translateX(0)", offset: 0.3 }, { transform: "translateX(340px)" }], { duration: 1300, easing: "ease-in" });
      zeile(satz, 66, "hkh-gruss-name", 1200);
    },
    logo() {
      const box = html(`<div style="position:absolute;left:105px;top:40px;width:170px;height:110px"></div>`);
      const teile = [["#9BC53D", -200, -120, 0, 0, 86, 56, "4px"], ["#E1523D", -200, 200, 0, 60, 86, 50, "0 0 0 28px"], ["#7FC6E8", 220, -140, 90, 0, 80, 56, "4px"], ["#2F7FB5", 240, 200, 90, 60, 80, 50, "0 0 18px 0"]];
      teile.forEach(([c, x, y, l, t, w, h, r], i) => {
        const d = document.createElement("div");
        d.style.cssText = `position:absolute;left:${l}px;top:${t}px;width:${w}px;height:${h}px;background:${c};border-radius:${r}`;
        box.appendChild(d);
        an(d, [{ transform: `translate(${x}px,${y}px) rotate(${x > 0 ? 90 : -90}deg)`, opacity: 0 }, { transform: "none", opacity: 1 }], { duration: 700, delay: i * 120 });
      });
      const fenster = document.createElement("div");
      fenster.style.cssText = "position:absolute;left:100px;top:14px;width:56px;height:36px;border-radius:10px;background:#D6EEF9;opacity:0";
      box.appendChild(fenster);
      if (!an(fenster, [{ opacity: 0, transform: "scale(.3)" }, { opacity: 1, transform: "none" }], { duration: 350, delay: 900 })) fenster.style.opacity = 1;
      zeile(satz, 172, "hkh-gruss-name", 1100);
    },
    ziel() {
      const L = html(`<div style="position:absolute;left:0;top:120px;width:50%;height:6px;background:#E1523D;transform-origin:left"></div>`);
      const R = html(`<div style="position:absolute;right:0;top:120px;width:50%;height:6px;background:#E1523D;transform-origin:right"></div>`);
      html(`<div style="position:absolute;left:30px;top:90px;width:4px;height:120px;background:var(--g-ink2)"></div>`);
      html(`<div style="position:absolute;right:30px;top:90px;width:4px;height:120px;background:var(--g-ink2)"></div>`);
      const u = zeile("00.00", 36, "hkh-gruss-klein");
      u.style.cssText += ";font-size:24px;font-variant-numeric:tabular-nums;color:var(--g-ink)";
      const t0 = performance.now();
      const tick = () => { const s = Math.min((performance.now() - t0) / 1000, 1); u.textContent = (s * 9.58).toFixed(2).padStart(5, "0"); if (s < 1 && huelle.isConnected) requestAnimationFrame(tick); };
      tick();
      an(L, [{ transform: "rotate(0)" }, { transform: "rotate(0)", offset: 0.55 }, { transform: "rotate(16deg) scaleX(.6)" }], { duration: 1600 });
      an(R, [{ transform: "rotate(0)" }, { transform: "rotate(0)", offset: 0.55 }, { transform: "rotate(-16deg) scaleX(.6)" }], { duration: 1600 });
      zeile(satz, 186, "hkh-gruss-name", 1000);
    },
    tafel() {
      const ZEICHEN = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
      const wort = satz.toUpperCase();
      const z = html(`<div class="hkh-gruss-flaps"></div>`);
      z.style.top = wort.length > 30 ? "40px" : wort.length > 15 ? "70px" : "95px";
      [...wort].forEach((c, i) => {
        const s = document.createElement("span");
        s.className = "hkh-gruss-flap" + (c === " " ? " leer" : "");
        s.textContent = c === " " ? "" : ZEICHEN[i % 26];
        z.appendChild(s);
        if (c === " ") return;
        let n = 0;
        const bis = 5 + Math.min(i, 14) * 2;
        const iv = setInterval(() => {
          n++;
          s.textContent = n > bis ? c : ZEICHEN[Math.floor(Math.random() * 26)];
          an(s, [{ transform: "rotateX(80deg)" }, { transform: "none" }], { duration: 90 });
          if (n > bis) clearInterval(iv);
        }, 70);
        uhren.push(() => clearInterval(iv));
      });
      zeile("Schön, dass du da bist", 205, "hkh-gruss-klein", 1500);
    },
    licht() {
      const d = html(`<div style="position:absolute;inset:0;background:#0B120E"></div>`);
      const lampe = (x) => html(`<svg width="120" height="260" viewBox="0 0 120 260" style="position:absolute;left:${x}px;top:0"><polygon points="60,20 0,260 120,260" fill="#FFF6C8" opacity="0"/><rect x="40" y="8" width="40" height="16" rx="3" fill="#C3CCC6"/></svg>`);
      [lampe(10), lampe(250)].forEach((s, i) => an(s.querySelector("polygon"), [{ opacity: 0 }, { opacity: 0.08, offset: 0.3 }, { opacity: 0, offset: 0.4 }, { opacity: 0.22 }], { duration: 900, delay: 200 + i * 350 }));
      an(d, [{ background: "#0B120E" }, { background: "#13261C" }], { duration: 600, delay: 1100 });
      zeile(satz, 96, "hkh-gruss-name", 1200).style.color = "#F7F9F7";
      zeile("Die Halle gehört dir", 168, "hkh-gruss-klein", 1450).style.color = "#C3CCC6";
    },
    stab() {
      html(`<svg width="380" height="260" viewBox="0 0 380 260" style="position:absolute;inset:0"><line x1="230" y1="70" x2="230" y2="215" stroke="#8a948e" stroke-width="3"/><line x1="290" y1="70" x2="290" y2="215" stroke="#8a948e" stroke-width="3"/><line x1="226" y1="80" x2="294" y2="80" stroke="#E1523D" stroke-width="4"/><rect x="250" y="200" width="110" height="18" rx="3" fill="#2F7FB5"/><line x1="0" y1="218" x2="380" y2="218" stroke="#8a948e"/></svg>`);
      const p = html(`<div style="position:absolute;left:0;top:0;width:14px;height:14px;border-radius:50%;background:#17694B"></div>`);
      an(p, [{ transform: "translate(20px,196px)" }, { transform: "translate(170px,196px)", offset: 0.35 }, { transform: "translate(220px,70px)", offset: 0.62, easing: "ease-out" }, { transform: "translate(262px,50px)", offset: 0.75 }, { transform: "translate(300px,190px)", easing: "ease-in" }], { duration: 1700, easing: "linear" });
      zeile(satz, 14, "hkh-gruss-name", 1500);
    },
  };
  try { ANIM[art](); } catch (err) { console.error(err); }

  return new Promise((fertig) => {
    let weg = false;
    const ende = () => {
      if (weg) return;
      weg = true;
      clearTimeout(zeit);
      uhren.forEach((f) => f());
      removeEventListener("resize", groesse);
      huelle.classList.add("raus");
      setTimeout(() => { huelle.remove(); fertig(); }, 380);
    };
    const zeit = setTimeout(ende, art === "tafel" ? 3600 : 3200);
    huelle.addEventListener("click", ende);
  });
}

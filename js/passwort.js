/* Eigenes Passwort.
   Der Admin legt beim Anlegen ein Startpasswort fest. Beim ersten Anmelden muss der Mitarbeiter
   ein eigenes Passwort festlegen; danach gilt nur noch dieses. Der Admin kann es jederzeit auf
   das Startpasswort zurücksetzen, dann muss beim nächsten Anmelden wieder ein neues her.

   Damit zwei Leute nie dasselbe Passwort haben (die Anmeldung sucht nur nach dem Passwort),
   gibt es unter passwoerter/<Prüfwert> einen Eintrag pro vergebenem Passwort. Der Prüfwert kommt aus
   pruefwert in zugang.js; das Passwort selbst wird nirgends gespeichert. */
import { db, ref, get, update, anmelden, abmelden, pruefwert } from "./zugang.js?v=1797610758";
export { pruefwert };

/* Ein neues Startpasswort aus 8 Ziffern, das es unter den vorhandenen noch nicht gibt. */
export async function neuesStartpasswort(benutzer = {}) {
  const belegt = new Set(Object.values(benutzer).flatMap((b) => [b?.code, b?.startcode]).filter(Boolean));
  for (;;) {
    let x;
    do { x = crypto.getRandomValues(new Uint32Array(1))[0]; } while (x >= 4200000000);
    const code = String(x % 100000000).padStart(8, "0");
    if (!belegt.has(await pruefwert(code))) return code;
  }
}

const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const CSS = `
.hkh-pw-schleier{position:fixed; inset:0; z-index:2147482000; display:flex; align-items:flex-start; justify-content:center; padding:max(48px, 8vh) 16px calc(16px + var(--hkh-tastatur, 0px)); overflow:auto;
  background:rgba(10,16,14,.72); -webkit-backdrop-filter:blur(6px); backdrop-filter:blur(6px); font-family:var(--body, "Barlow", system-ui, sans-serif)}
.hkh-pw-fenster{width:100%; max-width:420px; display:flex; flex-direction:column; gap:14px; padding:22px 20px; border-radius:18px;
  background:var(--panel, #FFFFFF); color:var(--ink, #12201A); border:1px solid var(--line, #C9D3CE); box-shadow:0 18px 48px rgba(0,0,0,.35)}
.hkh-pw-fenster h2{margin:0; font-family:var(--display, inherit); font-weight:600; font-size:28px; line-height:1.1}
.hkh-pw-fenster p{margin:0; font-size:15px; line-height:1.45; color:var(--ink-2, #44524B)}
.hkh-pw-feld{display:flex; flex-direction:column; gap:6px; font-size:15px; font-weight:600}
.hkh-pw-eingabe{display:flex; align-items:center; gap:6px; border:1px solid var(--line, #C9D3CE); border-radius:12px; background:var(--bg, #F3F6F4); padding:0 6px 0 12px}
.hkh-pw-eingabe:focus-within{outline:3px solid var(--accent, #17694B); outline-offset:1px}
.hkh-pw-eingabe input{flex:1; min-width:0; min-height:46px; border:0; background:none; color:inherit; font:inherit; font-size:17px; font-weight:400; letter-spacing:.06em; outline:none}
.hkh-pw-auge{flex:none; width:38px; height:38px; display:grid; place-items:center; border:0; border-radius:50%; background:none; color:inherit; cursor:pointer}
.hkh-pw-auge svg{width:20px; height:20px; fill:none; stroke:currentColor; stroke-width:2; stroke-linecap:round; stroke-linejoin:round}
.hkh-pw-fehler{min-height:20px; font-size:14px; font-weight:600; color:var(--fehler, #B3261E)}
.hkh-pw-knoepfe{display:flex; gap:10px; flex-wrap:wrap}
.hkh-pw-knoepfe button{flex:1; min-height:46px; padding:8px 16px; border-radius:999px; font:inherit; font-size:16px; font-weight:600; cursor:pointer;
  border:1px solid var(--line, #C9D3CE); background:var(--panel, #FFFFFF); color:var(--ink, #12201A)}
.hkh-pw-knoepfe .primaer{background:var(--accent, #17694B); border-color:var(--accent, #17694B); color:var(--on-accent, #FFFFFF)}
.hkh-pw-knoepfe button:disabled{opacity:.6; cursor:progress}
`;
const AUGE = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M1 12s4-7 11-7 11 7 11 7-4 7-11 7-11-7-11-7z"/><circle cx="12" cy="12" r="3"/></svg>';

let offen = false;
/* Zeigt das Fenster, wenn die angemeldete Person ihr Passwort noch ändern muss. Es lässt sich
   nur mit einem neuen Passwort oder durch Abmelden schließen. */
export function passwortPflicht(sitz, { tablett = false } = {}) {
  if (!sitz?.bid || sitz.mussAendern !== true || offen) return;
  offen = true;
  if (!document.getElementById("hkh-pw-stil")) {
    const st = document.createElement("style"); st.id = "hkh-pw-stil"; st.textContent = CSS; document.head.appendChild(st);
  }
  const s = document.createElement("div");
  s.className = "hkh-pw-schleier";
  s.innerHTML = `
    <form class="hkh-pw-fenster" role="dialog" aria-modal="true" aria-labelledby="hkh-pw-titel" novalidate>
      <h2 id="hkh-pw-titel" tabindex="-1">Eigenes Passwort festlegen</h2>
      <p>Hallo ${esc(sitz.name)}, du bist mit deinem Startpasswort angemeldet. Lege jetzt dein eigenes Passwort fest. Danach meldest du dich nur noch damit an.</p>
      <label class="hkh-pw-feld">Neues Passwort
        <span class="hkh-pw-eingabe"><input id="hkh-pw-1" type="password" minlength="8" maxlength="60" autocomplete="new-password" autocapitalize="off" autocorrect="off" spellcheck="false" required>
        <button class="hkh-pw-auge" type="button" data-auge aria-pressed="false" aria-label="Passwort anzeigen" title="Passwort anzeigen">${AUGE}</button></span>
      </label>
      <label class="hkh-pw-feld">Passwort wiederholen
        <span class="hkh-pw-eingabe"><input id="hkh-pw-2" type="password" minlength="8" maxlength="60" autocomplete="new-password" autocapitalize="off" autocorrect="off" spellcheck="false" required></span>
      </label>
      <p class="hkh-pw-fehler" id="hkh-pw-fehler" role="alert"></p>
      <div class="hkh-pw-knoepfe">
        <button type="button" id="hkh-pw-ab">Abmelden</button>
        <button type="submit" class="primaer" id="hkh-pw-los">Passwort speichern</button>
      </div>
    </form>`;
  document.body.appendChild(s);
  const $ = (id) => s.querySelector("#" + id);
  setTimeout(() => $("hkh-pw-1").focus(), 50);
  s.querySelector("[data-auge]").addEventListener("click", (e) => {
    const k = e.currentTarget, an = k.getAttribute("aria-pressed") !== "true";
    k.setAttribute("aria-pressed", String(an));
    k.setAttribute("aria-label", an ? "Passwort verbergen" : "Passwort anzeigen");
    $("hkh-pw-1").type = $("hkh-pw-2").type = an ? "text" : "password";
  });
  $("hkh-pw-ab").addEventListener("click", async () => {
    await abmelden().catch(() => {});
    location.reload();
  });
  s.querySelector("form").addEventListener("submit", async (e) => {
    e.preventDefault();
    const neu = $("hkh-pw-1").value.trim(), wdh = $("hkh-pw-2").value.trim();
    const fehler = (t) => { $("hkh-pw-fehler").textContent = t; };
    if (neu.length < 8) return fehler("Das Passwort braucht mindestens 8 Zeichen.");
    if (neu !== wdh) return fehler("Die beiden Passwörter sind nicht gleich.");
    $("hkh-pw-los").disabled = true;
    fehler("");
    try {
      const b = (await get(ref(db, `benutzer/${sitz.bid}`))).val() ?? {};
      const alt = String(b.code || ""), start = String(b.startcode || "");
      const neuPruef = await pruefwert(neu);
      if (neuPruef === start || neuPruef === alt) {
        $("hkh-pw-los").disabled = false;
        return fehler("Bitte ein anderes Passwort als das Startpasswort nehmen.");
      }
      const werte = {
        [`benutzer/${sitz.bid}/code`]: neuPruef,
        [`benutzer/${sitz.bid}/neu`]: null,
        [`passwoerter/${neuPruef}`]: sitz.bid,
      };
      if (alt && alt !== start) werte[`passwoerter/${alt}`] = null;
      await update(ref(db), werte);
    } catch (err) {
      console.error(err);
      $("hkh-pw-los").disabled = false;
      return fehler(/PERMISSION_DENIED/.test(`${err?.code ?? ""} ${err?.message ?? ""}`)
        ? "Dieses Passwort geht nicht. Bitte ein anderes nehmen."
        : "Speichern hat nicht geklappt. Bitte noch einmal versuchen.");
    }
    /* Mit dem neuen Passwort gleich wieder anmelden, damit dieses Gerät angemeldet bleibt. */
    try { await anmelden(neu, { tablett }); } catch (err) { console.error(err); }
    location.reload();
  });
}

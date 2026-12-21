// Personal-Leiste: unten rechts ein Symbol, darüber klappt eine Leiste mit den
// Bereichen auf, die der angemeldete Mitarbeiter sehen darf. Nur Symbole; als
// einziger Text stehen Farbe und Name. Rechts außen die Einstellungen mit
// Hell/Dunkel und Abmelden. Wird auf jeder Personalseite und, sobald ein Gerät
// angemeldet ist, auch auf der Startseite eingeblendet.
import { abmelden, adminWechseln, BEREICHE, darf, db, ref, onValue, update, set, remove } from "./zugang.js?v=1797861927";
import { passwortPflicht } from "./passwort.js?v=1797861927";
import { HALLE, HALLEN as HALLEN_INFO, ESZ, ESZ_BEREICHE, seite as hallenSeite } from "./halle.js?v=1797861927";

const SYM = {"pruef-haken": "<path d=\"M9 5h-2a2 2 0 0 0 -2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2 -2v-12a2 2 0 0 0 -2 -2h-2\" /> <path d=\"M9 5a2 2 0 0 1 2 -2h2a2 2 0 0 1 2 2a2 2 0 0 1 -2 2h-2a2 2 0 0 1 -2 -2\" /> <path d=\"M9 14l2 2l4 -4\" />", "person-zahnrad": "<path d=\"M9 5.2a3 3 0 1 0 6 0a3 3 0 0 0 -6 0\"/><path d=\"M3 21.5v-3a7.3 7.3 0 0 1 7.3 -7.3h3.4a7.3 7.3 0 0 1 7.3 7.3v3z\"/><circle cx=\"12\" cy=\"16.6\" r=\"2.3\"/><path d=\"M14.30 16.60L15.30 16.60 M13.15 18.59L13.65 19.46 M10.85 18.59L10.35 19.46 M9.70 16.60L8.70 16.60 M10.85 14.61L10.35 13.74 M13.15 14.61L13.65 13.74\"/>", "fernseher-zahnrad": "<path d=\"M3 5a2 2 0 0 1 2 -2h14a2 2 0 0 1 2 2v10a2 2 0 0 1 -2 2h-14a2 2 0 0 1 -2 -2z\"/><path d=\"M8 21h8\"/><path d=\"M12 17v4\"/><path d=\"M12 7.5v-1\"/><path d=\"M12 13.5v-1\"/><path d=\"M9.4 8.5l-.87 -.5\"/><path d=\"M15.47 12l-.87 -.5\"/><path d=\"M9.4 11.5l-.87 .5\"/><path d=\"M15.47 8l-.87 .5\"/><circle cx=\"12\" cy=\"10\" r=\"1.6\"/>", "user": "<path d=\"M8 7a4 4 0 1 0 8 0a4 4 0 0 0 -8 0\"/><path d=\"M6 21v-2a4 4 0 0 1 4 -4h4a4 4 0 0 1 4 4v2\"/>", "uhr": "<path d=\"M3 12a9 9 0 1 0 18 0a9 9 0 0 0 -18 0\"/><path d=\"M12 7v5l3 3\"/>", "sitzreihen": "<path d=\"M5 4h14\"/><rect x=\"3.5\" y=\"9\" width=\"3\" height=\"3\" rx=\".7\"/><rect x=\"8\" y=\"9\" width=\"3\" height=\"3\" rx=\".7\"/><rect x=\"13\" y=\"9\" width=\"3\" height=\"3\" rx=\".7\"/><rect x=\"17.5\" y=\"9\" width=\"3\" height=\"3\" rx=\".7\"/><rect x=\"3.5\" y=\"15\" width=\"3\" height=\"3\" rx=\".7\"/><rect x=\"8\" y=\"15\" width=\"3\" height=\"3\" rx=\".7\"/><rect x=\"13\" y=\"15\" width=\"3\" height=\"3\" rx=\".7\"/><rect x=\"17.5\" y=\"15\" width=\"3\" height=\"3\" rx=\".7\"/>", "stuhl": "<path d=\"M5 11a2 2 0 0 1 2 2v2h10v-2a2 2 0 1 1 4 0v4a2 2 0 0 1 -2 2h-14a2 2 0 0 1 -2 -2v-4a2 2 0 0 1 2 -2z\" /> <path d=\"M5 11v-5a3 3 0 0 1 3 -3h8a3 3 0 0 1 3 3v5\" /> <path d=\"M6 19v2\" /> <path d=\"M18 19v2\" />", "sprechblase": "<path d=\"M8 9h8\" /> <path d=\"M8 13h6\" /> <path d=\"M18 4a3 3 0 0 1 3 3v8a3 3 0 0 1 -3 3h-5l-5 3v-3h-2a3 3 0 0 1 -3 -3v-8a3 3 0 0 1 3 -3h12z\" />", "gruppe": "<path d=\"M10 13a2 2 0 1 0 4 0a2 2 0 0 0 -4 0\" /> <path d=\"M8 21v-1a2 2 0 0 1 2 -2h4a2 2 0 0 1 2 2v1\" /> <path d=\"M15 5a2 2 0 1 0 4 0a2 2 0 0 0 -4 0\" /> <path d=\"M17 10h2a2 2 0 0 1 2 2v1\" /> <path d=\"M5 5a2 2 0 1 0 4 0a2 2 0 0 0 -4 0\" /> <path d=\"M3 13v-1a2 2 0 0 1 2 -2h2\" />", "clipboard-list": "<path d=\"M9 5h-2a2 2 0 0 0 -2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2 -2v-12a2 2 0 0 0 -2 -2h-2\" /> <path d=\"M9 5a2 2 0 0 1 2 -2h2a2 2 0 0 1 2 2a2 2 0 0 1 -2 2h-2a2 2 0 0 1 -2 -2\" /> <path d=\"M9 12l.01 0\" /> <path d=\"M13 12l2 0\" /> <path d=\"M9 16l.01 0\" /> <path d=\"M13 16l2 0\" />", "shield-lock": "<path d=\"M12 3a12 12 0 0 0 8.5 3a12 12 0 0 1 -8.5 15a12 12 0 0 1 -8.5 -15a12 12 0 0 0 8.5 -3\" /> <path d=\"M11 11a1 1 0 1 0 2 0a1 1 0 1 0 -2 0\" /> <path d=\"M12 12l0 2.5\" />", "apps": "<path d=\"M4 5a1 1 0 0 1 1 -1h4a1 1 0 0 1 1 1v4a1 1 0 0 1 -1 1h-4a1 1 0 0 1 -1 -1l0 -4\" /> <path d=\"M4 15a1 1 0 0 1 1 -1h4a1 1 0 0 1 1 1v4a1 1 0 0 1 -1 1h-4a1 1 0 0 1 -1 -1l0 -4\" /> <path d=\"M14 15a1 1 0 0 1 1 -1h4a1 1 0 0 1 1 1v4a1 1 0 0 1 -1 1h-4a1 1 0 0 1 -1 -1l0 -4\" /> <path d=\"M14 7l6 0\" /> <path d=\"M17 4l0 6\" />", "settings": "<path d=\"M10.325 4.317c.426 -1.756 2.924 -1.756 3.35 0a1.724 1.724 0 0 0 2.573 1.066c1.543 -.94 3.31 .826 2.37 2.37a1.724 1.724 0 0 0 1.065 2.572c1.756 .426 1.756 2.924 0 3.35a1.724 1.724 0 0 0 -1.066 2.573c.94 1.543 -.826 3.31 -2.37 2.37a1.724 1.724 0 0 0 -2.572 1.065c-.426 1.756 -2.924 1.756 -3.35 0a1.724 1.724 0 0 0 -2.573 -1.066c-1.543 .94 -3.31 -.826 -2.37 -2.37a1.724 1.724 0 0 0 -1.065 -2.572c-1.756 -.426 -1.756 -2.924 0 -3.35a1.724 1.724 0 0 0 1.066 -2.573c-.94 -1.543 .826 -3.31 2.37 -2.37c1 .608 2.296 .07 2.572 -1.065\" /> <path d=\"M9 12a3 3 0 1 0 6 0a3 3 0 0 0 -6 0\" />", "sun": "<path d=\"M8 12a4 4 0 1 0 8 0a4 4 0 1 0 -8 0\" /> <path d=\"M3 12h1m8 -9v1m8 8h1m-9 8v1m-6.4 -15.4l.7 .7m12.1 -.7l-.7 .7m0 11.4l.7 .7m-12.1 -.7l-.7 .7\" />", "moon": "<path d=\"M12 3c.132 0 .263 0 .393 0a7.5 7.5 0 0 0 7.92 12.446a9 9 0 1 1 -8.313 -12.454l0 .008\" />", "logout": "<path d=\"M14 8v-2a2 2 0 0 0 -2 -2h-7a2 2 0 0 0 -2 2v12a2 2 0 0 0 2 2h7a2 2 0 0 0 2 -2v-2\" /> <path d=\"M9 12h12l-3 -3\" /> <path d=\"M18 15l3 -3\" />", "tafel-zahnrad": "<path d=\"M8 4h-1.5a2 2 0 0 0 -2 2v13a2 2 0 0 0 2 2h5.5\" /> <path d=\"M8 4a1.5 1.5 0 0 1 1.5 -1.5h1a1.5 1.5 0 0 1 1.5 1.5a1.5 1.5 0 0 1 -1.5 1.5h-1a1.5 1.5 0 0 1 -1.5 -1.5\" /> <path d=\"M12 4h1.5a2 2 0 0 1 2 2v3\" /> <path d=\"M7.5 10l1 1l1.5 -2\" /> <path d=\"M7.5 15l1 1l1.5 -2\" /> <path d=\"M15 14.2a2.2 2.2 0 1 0 4.4 0a2.2 2.2 0 1 0 -4.4 0\" /> <path d=\"M17.2 10.2v1.4m0 5.2v1.4m4 -4h-1.4m-5.2 0h-1.4m6.83 -2.83l-1 1m-3.66 3.66l-1 1m5.66 0l-1 -1m-3.66 -3.66l-1 -1\" />", "wischmaschine": "<path d=\"M3 16.5v-3.5a2 2 0 0 1 2 -2h10.5l3.8 2.6a2 2 0 0 1 .7 1.5v1.4z\" /> <path d=\"M5 18.5a1.8 1.8 0 1 0 3.6 0a1.8 1.8 0 1 0 -3.6 0\" /> <path d=\"M16 18.5a1.5 1.5 0 1 0 3 0a1.5 1.5 0 1 0 -3 0\" /> <path d=\"M10.5 20h4\" /> <path d=\"M7.5 3.3a1.3 1.3 0 1 0 2.6 0a1.3 1.3 0 1 0 -2.6 0\" /> <path d=\"M8.8 5.5v3.5h3\" /> <path d=\"M8.8 6.5l3.7 1.2\" /> <path d=\"M13 11l1.6 -4.5\" /> <path d=\"M13.4 6.2h2.6\" /> <path d=\"M6 11v-3.5\" />", "schluessel-schrauber": "<path d=\"M3 5l2 -2\" /> <path d=\"M4 4l7 7\" /> <path d=\"M10.5 12.5l2 -2\" /> <path d=\"M13.77 11.23l6.5 6.5a1.8 1.8 0 0 1 -2.54 2.54l-6.5 -6.5a1.8 1.8 0 0 1 2.54 -2.54z\" /> <path d=\"M7.4 16.6l9.2 -9.2\" /> <path d=\"M15.2 14.8l2.4 2.4\" /> <path d=\"M18.99 2.74l.21 2.06l2.06 .21a2.8 2.8 0 1 1 -2.27 -2.27z\" /> <path d=\"M5.01 21.26l-.21 -2.06l-2.06 -.21a2.8 2.8 0 1 1 2.27 2.27z\" />", "tabelle": "<path d=\"M3 5a2 2 0 0 1 2 -2h14a2 2 0 0 1 2 2v14a2 2 0 0 1 -2 2h-14a2 2 0 0 1 -2 -2v-14z\" /> <path d=\"M3 10h18\" /> <path d=\"M10 3v18\" />", "maximize": "<path d=\"M4 8v-2a2 2 0 0 1 2 -2h2\" /> <path d=\"M4 16v2a2 2 0 0 0 2 2h2\" /> <path d=\"M16 4h2a2 2 0 0 1 2 2v2\" /> <path d=\"M16 20h2a2 2 0 0 0 2 -2v-2\" />", "haus": "<path d=\"M5 12l-2 0l9 -9l9 9l-2 0\" /><path d=\"M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2 -2v-7\" /><path d=\"M9 21v-6a2 2 0 0 1 2 -2h2a2 2 0 0 1 2 2v6\" />", "schneeflocke": "<path d=\"M12.00 21.00L12.00 3.00\" /><path d=\"M13.54 4.16L12.00 6.00L10.46 4.16\" /><path d=\"M10.46 19.84L12.00 18.00L13.54 19.84\" /><path d=\"M4.21 16.50L19.79 7.50\" /><path d=\"M19.56 9.42L17.20 9.00L18.02 6.74\" /><path d=\"M4.44 14.58L6.80 15.00L5.98 17.26\" /><path d=\"M4.21 7.50L19.79 16.50\" /><path d=\"M18.02 17.26L17.20 15.00L19.56 14.58\" /><path d=\"M5.98 6.74L6.80 9.00L4.44 9.42\" />", "minimize": "<path d=\"M15 19v-2a2 2 0 0 1 2 -2h2\" /> <path d=\"M15 5v2a2 2 0 0 0 2 2h2\" /> <path d=\"M5 15h2a2 2 0 0 1 2 2v2\" /> <path d=\"M5 9h2a2 2 0 0 0 2 -2v-2\" />"};
const HALLEN_SYM = { hkh: "haus", esz: "schneeflocke" };
const BEREICH_SYMBOL = { reinigung: "wischmaschine", sportanlagen: "tafel-zahnrad", arbeitsplan: "schluessel-schrauber", veranstaltung: "gruppe", nachrichten: "sprechblase", seminarraum: "sitzreihen", dienstplan: "tabelle", arbeitszeit: "uhr", pruefungen: "pruef-haken", website: "fernseher-zahnrad", admin: "person-zahnrad" };
const svg = (name) => `<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">${SYM[name]}</svg>`;
const esc = (t) => String(t ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

const CSS = `
.hkh-leiste{--l-panel:#F7F9F7; --l-ink:#14201B; --l-ink2:#55635C; --l-line:#C3CCC6; --l-akzent:#17694B; --l-auf-akzent:#fff; --l-schatten:0 6px 24px rgba(20,32,27,.18)}
:root[data-theme="dark"] .hkh-leiste{--l-panel:#18211C; --l-ink:#E7EEE9; --l-ink2:#9BAAA1; --l-line:#33413A; --l-akzent:#4CC38A; --l-auf-akzent:#06150E; --l-schatten:0 6px 24px rgba(0,0,0,.5)}
.hkh-leiste *{box-sizing:border-box}
.hkh-leiste svg{flex:none; width:22px; height:22px; fill:none; stroke:currentColor; stroke-width:1.9; stroke-linecap:round; stroke-linejoin:round}
.hkh-schalter{position:fixed; z-index:60; right:max(12px, env(safe-area-inset-right)); bottom:max(12px, env(safe-area-inset-bottom)); width:52px; height:52px; border-radius:16px; border:1px solid var(--l-line); background:var(--l-panel); color:var(--l-ink); display:flex; align-items:center; justify-content:center; padding:0; cursor:pointer; box-shadow:var(--l-schatten); -webkit-tap-highlight-color:transparent; transition:background .15s, color .15s}
.hkh-schalter[aria-expanded="true"]{background:var(--l-akzent); border-color:var(--l-akzent); color:var(--l-auf-akzent)}
.hkh-band{position:fixed; z-index:59; left:max(12px, env(safe-area-inset-left)); right:calc(max(12px, env(safe-area-inset-right)) + 60px); bottom:max(12px, env(safe-area-inset-bottom)); height:52px; display:flex; align-items:center; gap:4px; padding:4px; border-radius:16px; border:1px solid var(--l-line); background:var(--l-panel); color:var(--l-ink); box-shadow:var(--l-schatten); transform:translateY(calc(100% + 24px)); opacity:0; pointer-events:none; transition:transform .2s ease, opacity .2s ease}
.hkh-leiste[data-offen="true"] .hkh-band{transform:none; opacity:1; pointer-events:auto}
@media (min-width:900px){ .hkh-band{left:auto; width:auto; max-width:calc(100vw - 96px)} .hkh-wer{flex:0 1 auto} }   /* so breit wie nötig: der Name bleibt ganz sichtbar */
.hkh-sym{flex:none; width:44px; height:42px; border-radius:12px; border:0; background:none; color:var(--l-ink); display:inline-flex; align-items:center; justify-content:center; padding:0; cursor:pointer; text-decoration:none; -webkit-tap-highlight-color:transparent}
.hkh-sym:hover{background:color-mix(in srgb, var(--l-ink) 8%, transparent)}
.hkh-sym[aria-current="page"]{background:var(--l-akzent); color:var(--l-auf-akzent)}
.hkh-trenn{flex:none; width:1px; height:28px; background:var(--l-line); margin:0 4px}
/* Trennt die Verwaltung von den übrigen Bereichen */
.hkh-trenn-admin{flex:none; width:1px; height:24px; background:var(--l-line); margin:0 6px; opacity:.85}
.hkh-wer{flex:1 1 auto; min-width:0; display:flex; align-items:center; gap:8px; padding:0 6px; font:600 15px/1.1 Barlow, system-ui, -apple-system, "Segoe UI", sans-serif; color:var(--l-ink)}
.hkh-wer span:last-child{overflow:hidden; text-overflow:ellipsis; white-space:nowrap}
.hkh-punkt{flex:none; width:14px; height:14px; border-radius:50%; border:1px solid var(--l-ink)}
.hkh-einst{position:fixed; z-index:61; right:calc(max(12px, env(safe-area-inset-right)) + 60px); bottom:calc(max(12px, env(safe-area-inset-bottom)) + var(--hkh-leiste-h, 62px)); min-width:200px; padding:6px; border-radius:14px; border:1px solid var(--l-line); background:var(--l-panel); color:var(--l-ink); box-shadow:var(--l-schatten); display:flex; flex-direction:column; gap:2px}
.hkh-einst[hidden]{display:none}
.hkh-einst button{display:flex; align-items:center; gap:10px; min-height:44px; padding:0 12px; border:0; border-radius:10px; background:none; color:var(--l-ink); font:500 15px Barlow, system-ui, -apple-system, "Segoe UI", sans-serif; text-align:left; cursor:pointer}
.hkh-einst button[hidden]{display:none}
.hkh-einst button:hover{background:color-mix(in srgb, var(--l-ink) 8%, transparent)}
.hkh-haken{flex:none; display:inline-flex; align-items:center; justify-content:center; width:20px; height:20px; border:2px solid var(--l-ink); border-radius:5px; font-size:14px; font-weight:700; line-height:1}
.hkh-haken::after{content:"✓"}
.hkh-einst button[aria-checked="false"] .hkh-haken::after{content:""}
.hkh-melden-hinweis{max-width:260px; margin:2px 8px 6px; font:500 13px/1.3 Barlow, system-ui, -apple-system, "Segoe UI", sans-serif; color:var(--l-ink2)}
.hkh-melden-hinweis[hidden]{display:none}
.hkh-erinn{margin:4px 0 0; padding:6px 0 0; border-top:1px solid var(--l-line)}
.hkh-erinn[hidden]{display:none}
.hkh-erinn-titel{margin:2px 12px 2px; font:600 13px Barlow, system-ui, -apple-system, "Segoe UI", sans-serif; color:var(--l-ink2)}
.hkh-erinn-min{display:flex; align-items:center; gap:6px; margin:2px 12px 6px 42px; font:500 14px Barlow, system-ui, -apple-system, "Segoe UI", sans-serif; color:var(--l-ink2)}
.hkh-erinn-min[hidden]{display:none}
.hkh-einst .hkh-erinn-min button{min-height:36px; min-width:52px; padding:0 10px; justify-content:center; border:1px solid var(--l-line); border-radius:999px; font-weight:600}
.hkh-einst .hkh-erinn-min button[aria-pressed="true"]{background:var(--l-akzent); border-color:var(--l-akzent); color:var(--l-auf-akzent)}
.hkh-leiste :focus-visible{outline:3px solid var(--l-akzent); outline-offset:2px}
body.hkh-mit-leiste{padding-bottom:calc(var(--hkh-leiste-h, 62px) + 14px + env(safe-area-inset-bottom))}
/* Wird ein Feld angesprungen (z. B. mit der Tastatur), bleibt es über der Leiste und dem Knopf sichtbar. */
html{scroll-padding-bottom:calc(var(--hkh-leiste-h, 62px) + 14px + env(safe-area-inset-bottom))}
/* Schmale Bildschirme: die Leiste wird zweizeilig, damit nichts abgeschnitten ist und nichts gescrollt werden muss. */
@media (max-width:899px){
  /* zwei Ebenen: oben Name mit Farbe und Einstellungen, unten nur die Symbole */
  .hkh-band{height:auto; min-height:52px; flex-wrap:wrap; row-gap:2px}
  .hkh-trenn{display:block; order:-1; flex:1 0 100%; width:auto; height:1px; margin:2px 4px}
  .hkh-trenn-admin{height:20px; margin:0 4px}
  .hkh-wer{order:-3; flex:1 1 0; min-height:42px}
  .hkh-sym[data-einst]{order:-2}
}
/* Neue Nachricht: dasselbe Fenster wie auf dem Tablet. Hintergrund dunkler und unscharf. */
.hkh-post{position:fixed; inset:0; z-index:200; display:flex; align-items:center; justify-content:center; padding:20px; background:rgba(8,14,11,.55); -webkit-backdrop-filter:blur(10px); backdrop-filter:blur(10px); font-family:Barlow, system-ui, -apple-system, "Segoe UI", sans-serif}
.hkh-post[hidden]{display:none}
.hkh-post-karte{width:min(640px, 100%); max-height:100%; overflow:auto; padding:28px 24px 24px; border-radius:24px; border:1px solid var(--l-line); background:var(--l-panel); color:var(--l-ink); text-align:center; box-shadow:var(--l-schatten)}
.hkh-post h2{margin:0 0 6px; font-family:"Barlow Condensed","Arial Narrow",sans-serif; font-weight:600; font-size:clamp(30px, 6vw, 42px); line-height:1.05}
.hkh-post-box{margin:18px 0 0; text-align:left; border:2px solid var(--l-akzent); border-radius:18px; padding:14px 16px; background:color-mix(in srgb, var(--l-ink) 4%, transparent)}
.hkh-post-box h3{margin:0 0 8px; font-family:"Barlow Condensed","Arial Narrow",sans-serif; font-weight:600; font-size:clamp(22px, 4.5vw, 28px); line-height:1.1}
.hkh-post-eine{padding:8px 0; border-top:1px solid var(--l-line)}
.hkh-post-eine:first-child{border-top:0; padding-top:0}
.hkh-post-von{font-size:15px; color:var(--l-ink2)}
.hkh-post-eine p{margin:2px 0 0; font-size:clamp(18px, 3.6vw, 22px); line-height:1.3; white-space:pre-wrap; overflow-wrap:anywhere}
.hkh-post-ok{display:block; margin:20px auto 0; min-width:220px; min-height:48px; padding:8px 24px; border-radius:999px; border:1px solid var(--l-akzent); background:var(--l-akzent); color:var(--l-auf-akzent); font:600 18px Barlow, system-ui, -apple-system, "Segoe UI", sans-serif; cursor:pointer}
`;

const istDunkel = () => {
  const t = document.documentElement.dataset.theme;
  return t ? t === "dark" : !!window.matchMedia?.("(prefers-color-scheme: dark)").matches;
};
function themaSetzen(dunkel) {
  document.documentElement.dataset.theme = dunkel ? "dark" : "light";
  try { localStorage.setItem("hkh-thema", dunkel ? "dark" : "light"); } catch (e) {}
  window.dispatchEvent(new CustomEvent("hkh-thema", { detail: { dunkel } }));
}

let leiste = null;
/* Läuft die Seite in der Tablet-Hülle (/Tablet/), gilt dort die Hülle. */
const inTabletHuelle = () => {
  try { return window.parent !== window && typeof window.parent.hkhSeite === "function"; } catch (e) { return false; }
};
/* sitz: die Sitzung aus zugang.js. aktiv: Bereich der aktuellen Seite ("" = Startseite). */
export function leisteStarten(sitz, aktiv = "") {
  if (!sitz) return;
  if (leiste) leiste.remove();
  if (!document.getElementById("hkh-leiste-stil")) {
    const st = document.createElement("style");
    st.id = "hkh-leiste-stil"; st.textContent = CSS;
    document.head.appendChild(st);
  }
  /* Reihenfolge in der Leiste: Sportanlagen vor Hallenreinigung */
  const REIHENFOLGE = ["sportanlagen", "reinigung", "arbeitsplan", "veranstaltung", "seminarraum", "dienstplan", "arbeitszeit", "nachrichten", "pruefungen", "admin", "website"];
  const rang = (id) => { const i = REIHENFOLGE.indexOf(id); return i < 0 ? 99 : i; };
  /* Im Eissportzentrum gibt es nur die eigenen Bereiche. Die Seiten der Helmut-Körnig-Halle sind dort nicht zu sehen.
     Der Hallenwechsel selbst steht nicht im Band, sondern unten in den Einstellungen. */
  const bereiche = BEREICHE
    .filter((f) => !f.nurWechsel && !f.nurRecht
      /* Der Arbeitsplan zeigt beide Bereiche: er steht im Band, wenn man einen davon sehen darf. */
      && (f.id === "arbeitsplan" ? darf(sitz, "arbeitsplan") || darf(sitz, "esz_arbeitsplan") : darf(sitz, f.id))
      && (ESZ ? ESZ_BEREICHE.includes(f.id) : darf(sitz, "hkh")))
    .sort((x, y) => rang(x.id) - rang(y.id));
  const bezeichnung = (f) => (f.id === "admin" && !sitz.istAdmin ? "Animation beim Erledigen" : f.name);
  leiste = document.createElement("div");
  leiste.className = "hkh-leiste";
  /* Mit dem Startpasswort angemeldet: erst ein eigenes Passwort festlegen. In der Tablet-Hülle macht das die Hülle. */
  if (!inTabletHuelle()) passwortPflicht(sitz);
  /* In der Tablet-Hülle gibt es keine Leiste: Knöpfe und Anmeldung stehen oben in der Hülle. */
  if (sitz?.tablett || inTabletHuelle()) return;
  /* Wer diese Halle nicht sehen darf, landet in seiner eigenen. */
  if (!darf(sitz, HALLE)) {
    const andere = Object.values(HALLEN_INFO).find((h) => h.id !== HALLE && darf(sitz, h.id));
    if (andere) { location.replace("./" + andere.ordner + "Arbeitszeit"); return; }
  }
  linksAn();
  const tab = false;
  const ziel = (s2) => (tab ? s2.replace(/^\.\//, "./Tablet/") : hallenSeite(s2));
  let offen = tab;
  if (!tab) try { offen = localStorage.getItem("hkh-leiste") === "auf"; } catch (e) {}
  leiste.dataset.offen = String(offen);
  leiste.innerHTML = `
    <nav class="hkh-band" id="hkh-band" aria-label="Personalbereiche">
      ${ESZ ? "" : `<a class="hkh-sym" href="${tab ? "./Tablet/" : "./"}" aria-label="Startseite" title="Startseite"${aktiv === "" ? ' aria-current="page"' : ""}>${svg("clipboard-list")}</a>`}
      ${bereiche.map((f, i) => `${f.nurAdmin || f.id === "admin" ? (bereiche[i - 1] && !(bereiche[i - 1].nurAdmin || bereiche[i - 1].id === "admin") ? '<span class="hkh-trenn-admin" aria-hidden="true"></span>' : "") : ""}<a class="hkh-sym" href="${esc(ziel(f.seite))}" aria-label="${esc(bezeichnung(f))}" title="${esc(bezeichnung(f))}"${aktiv === f.id ? ' aria-current="page"' : ""}>${svg(BEREICH_SYMBOL[f.id])}</a>`).join("")}
      <span class="hkh-trenn" aria-hidden="true"></span>
      <span class="hkh-wer" title="Angemeldet"><span class="hkh-punkt" style="background:${esc(sitz.farbe)}"></span><span>${esc(sitz.name)}</span></span>
      <button class="hkh-sym" type="button" data-einst aria-label="Einstellungen" title="Einstellungen" aria-haspopup="true" aria-expanded="false">${svg("settings")}</button>
    </nav>
    <div class="hkh-einst" role="menu" aria-label="Einstellungen" hidden>
      <button type="button" role="menuitem" data-thema></button>
      <button type="button" role="menuitemcheckbox" data-animation aria-checked="true"><span class="hkh-haken" aria-hidden="true"></span><span>Animation zeigen</span></button>
      <button type="button" role="menuitemcheckbox" data-melden aria-checked="false"><span class="hkh-haken" aria-hidden="true"></span><span>Benachrichtigungen</span></button>
      <p class="hkh-melden-hinweis" hidden></p>
      ${darf(sitz, "arbeitszeit") && sitz.bid && !sitz.alsAdmin ? `<div class="hkh-erinn" data-erinn>
        <p class="hkh-erinn-titel">Zeiterfassung</p>
        <button type="button" role="menuitemcheckbox" data-erinnerung aria-checked="false"><span class="hkh-haken" aria-hidden="true"></span><span>Erinnerung per Push-Nachricht</span></button>
        <div class="hkh-erinn-min" role="group" aria-label="Minuten nach Dienstbeginn und Dienstschluss" hidden>
          <span>nach</span>${[5, 10, 15].map((m) => `<button type="button" data-min="${m}" aria-pressed="false">${m} Min</button>`).join("")}
        </div>
        <p class="hkh-melden-hinweis" data-erinn-hinweis hidden></p>
      </div>` : ""}
      ${(() => {
        /* Ein Knopf, der in die andere Halle führt. Nur für Leute, die beide Hallen dürfen. */
        const andere = Object.values(HALLEN_INFO).find((h) => h.id !== HALLE && darf(sitz, h.id));
        if (!andere || !darf(sitz, HALLE)) return "";
        return `<button type="button" role="menuitem" data-halle="${andere.id}">${svg(HALLEN_SYM[andere.id])}<span>Zu${andere.id === "esz" ? "m ESZ" : "r HKH"}</span></button>`;
      })()}
      ${sitz.alsAdmin ? `<button type="button" role="menuitem" data-wechsel="aus">${svg("user")}<span>Zurück zu ${esc(sitz.eigen?.name || "meinem Account")}</span></button>`
        : sitz.darfAdminWechsel ? `<button type="button" role="menuitem" data-wechsel="an">${svg("shield-lock")}<span>Zum Admin wechseln</span></button>` : ""}
      <button type="button" role="menuitem" data-ab${tab ? " hidden" : ""}>${svg("logout")}<span>Abmelden</span></button>
    </div>
    <button class="hkh-schalter" type="button" aria-controls="hkh-band" aria-expanded="${offen}" aria-label="Personal-Leiste ein- oder ausklappen" title="Bereiche">${svg("apps")}</button>`;
  document.body.appendChild(leiste);
  document.body.classList.add("hkh-mit-leiste");
  postStarten(sitz);
  if (meldenAn()) schluesselAnmelden(sitz);
  /* Wenn der Browser Zeit hat, werden die anderen Bereiche und ihre großen Bilder im Voraus geladen.
     Beim Wechsel ist dann fast alles schon da. */
  const vorladen = () => {
    if (navigator.connection?.saveData) return;
    const ziele = bereiche.filter((f) => f.id !== aktiv && f.id !== "admin").map((f) => f.seite);
    if (bereiche.some((f) => f.id === "arbeitsplan" || f.id === "veranstaltung")) ziele.push("./bilder/ug-gelaende.svg?v=1", "./bilder/hallenplan-ebene-4.svg?v=3", "./bilder/ug-innenraum.svg?v=1", "./bilder/eg-karte.svg?v=3");
    ziele.forEach((z) => { const l = document.createElement("link"); l.rel = "prefetch"; l.href = z; document.head.appendChild(l); });
  };
  (window.requestIdleCallback || ((f) => setTimeout(f, 2500)))(vorladen, { timeout: 6000 });

  /* Hallenwechsel: zur Startseite der anderen Halle. Die Anmeldung bleibt, es sind dieselben Daten. */
  leiste.querySelectorAll("[data-halle]").forEach((k) => k.addEventListener("click", () => {
    const h = k.dataset.halle;
    if (h === HALLE) return;
    /* Beim Wechsel landet man immer in der Zeiterfassung der anderen Halle. */
    location.href = "./" + (HALLEN_INFO[h]?.ordner ?? "") + "Arbeitszeit";
  }));

  const schalter = leiste.querySelector(".hkh-schalter");
  const einst = leiste.querySelector(".hkh-einst");
  const einstKnopf = leiste.querySelector("[data-einst]");
  const themaKnopf = leiste.querySelector("[data-thema]");
  const themaZeigen = () => { themaKnopf.innerHTML = istDunkel() ? `${svg("sun")}<span>Hell</span>` : `${svg("moon")}<span>Dunkel</span>`; };
  themaZeigen();
  /* Animation zeigen: jede Person kann die Feier auf diesem Gerät ausschalten (siehe feierAnzeigen in feier.js). */
  const animKnopf = leiste.querySelector("[data-animation]");
  if (animKnopf) {
    const animAn = () => { try { return localStorage.getItem("hkh-animation-aus") !== "1"; } catch (e) { return true; } };
    animKnopf.setAttribute("aria-checked", String(animAn()));
    animKnopf.addEventListener("click", () => {
      const an = !animAn();
      try { localStorage.setItem("hkh-animation-aus", an ? "0" : "1"); } catch (e) {}
      animKnopf.setAttribute("aria-checked", String(an));
    });
  }
  /* Benachrichtigungen: bei einer neuen Nachricht zusätzlich ein Hinweis vom Handy oder PC,
     auch wenn die Seite gerade im Hintergrund ist. Gemerkt pro Gerät. */
  const meldKnopf = leiste.querySelector("[data-melden]");
  const meldHinweis = leiste.querySelector(".hkh-melden-hinweis");
  const meldZeigen = (text = "") => {
    meldKnopf.setAttribute("aria-checked", String(meldenAn()));
    meldHinweis.textContent = text;
    meldHinweis.hidden = !text;
  };
  if (!("Notification" in window)) {
    meldZeigen(apple() ? "Auf dem iPhone geht das nur, wenn die Seite als App auf dem Home-Bildschirm liegt: Teilen → „Zum Home-Bildschirm“." : "Dieser Browser kann keine Benachrichtigungen zeigen.");
    meldKnopf.disabled = true;
  } else {
    meldZeigen(meldenGemerkt() && Notification.permission === "denied" ? "Benachrichtigungen sind im Browser blockiert. Bitte in den Browser-Einstellungen erlauben." : "");
    meldKnopf.addEventListener("click", async (e) => {
      e.stopPropagation();
      if (meldenAn()) { meldenMerken(false); schluesselAbmelden(sitz); meldZeigen(); return; }
      let erlaubnis = Notification.permission;
      if (erlaubnis === "default") { try { erlaubnis = await Notification.requestPermission(); } catch (err) { erlaubnis = "denied"; } }
      if (erlaubnis !== "granted") { meldenMerken(false); meldZeigen("Benachrichtigungen sind im Browser blockiert. Bitte in den Browser-Einstellungen erlauben."); return; }
      meldenMerken(true);
      helferHolen();
      schluesselAnmelden(sitz);
      meldZeigen("An. Neue Nachrichten melden sich auch, wenn die Seite im Hintergrund offen ist.");
    });
  }
  /* Erinnerung Zeiterfassung: gilt für die Person, nicht nur für dieses Gerät (arbeitszeit/erinnerung/<Person>).
     Die Firebase-Funktion alleFuenfMinuten schickt sie an alle Geräte, auf denen „Benachrichtigungen“ an ist. */
  const erinn = leiste.querySelector("[data-erinn]");
  if (erinn) {
    const knopf = erinn.querySelector("[data-erinnerung]");
    const minuten = erinn.querySelector(".hkh-erinn-min");
    const hinweis = erinn.querySelector("[data-erinn-hinweis]");
    const pfad = ref(db, `arbeitszeit/erinnerung/${sitz.bid}`);
    let stand = { an: false, min: 10 };
    const zeigen = (text = "") => {
      knopf.setAttribute("aria-checked", String(stand.an));
      minuten.hidden = !stand.an;
      minuten.querySelectorAll("[data-min]").forEach((b) => b.setAttribute("aria-pressed", String(+b.dataset.min === stand.min)));
      hinweis.textContent = text; hinweis.hidden = !text;
    };
    onValue(pfad, (sn) => {
      const v = sn.val();
      stand = { an: v?.an === true, min: [5, 10, 15].includes(v?.min) ? v.min : 10 };
      zeigen(hinweis.hidden ? "" : hinweis.textContent);
    }, (err) => console.error(err));
    const speichern = async (neu, text) => {
      const vorher = stand;
      stand = neu; zeigen(text);
      try { await set(pfad, neu); }
      catch (err) { console.error(err); stand = vorher; zeigen("Speichern hat nicht geklappt. Sind die neuen Regeln schon veröffentlicht?"); }
    };
    knopf.addEventListener("click", async (e) => {
      e.stopPropagation();
      if (stand.an) { speichern({ an: false, min: stand.min }); return; }
      /* Ohne Benachrichtigungen auf diesem Gerät käme die Erinnerung nicht an: die gleich mit einschalten. */
      if (!("Notification" in window)) { zeigen(apple() ? "Auf dem iPhone geht das nur, wenn die Seite als App auf dem Home-Bildschirm liegt: Teilen → „Zum Home-Bildschirm“." : "Dieser Browser kann keine Benachrichtigungen zeigen."); return; }
      let erlaubnis = Notification.permission;
      if (erlaubnis === "default") { try { erlaubnis = await Notification.requestPermission(); } catch (err) { erlaubnis = "denied"; } }
      if (erlaubnis !== "granted") { zeigen("Benachrichtigungen sind im Browser blockiert. Bitte in den Browser-Einstellungen erlauben."); return; }
      if (!meldenAn()) { meldenMerken(true); helferHolen(); meldZeigen(); }
      schluesselAnmelden(sitz);
      speichern({ an: true, min: stand.min }, "An. Du bekommst eine Push-Nachricht, wenn du dich laut Dienstplan nicht an- oder abgemeldet hast.");
    });
    minuten.querySelectorAll("[data-min]").forEach((b) => b.addEventListener("click", (e) => {
      e.stopPropagation();
      speichern({ an: true, min: +b.dataset.min });
    }));
  }
  const einstZu = () => { einst.hidden = true; einstKnopf.setAttribute("aria-expanded", "false"); };
  const setzeOffen = (auf) => {
    leiste.dataset.offen = String(auf);
    schalter.setAttribute("aria-expanded", String(auf));
    try { localStorage.setItem("hkh-leiste", auf ? "auf" : "zu"); } catch (e) {}
    if (!auf) einstZu();
    hoeheMelden();
  };
  /* Wie hoch die Leiste gerade ist: danach richten sich Speichern-Leiste und Seitenabstand. */
  const band = leiste.querySelector(".hkh-band");
  const hoeheMelden = () => {
    const h = leiste.dataset.offen === "true" ? Math.max(band.offsetHeight, 52) : 52;
    document.documentElement.style.setProperty("--hkh-leiste-h", `${h + 10}px`);
  };
  hoeheMelden();
  try { new ResizeObserver(hoeheMelden).observe(band); } catch (e) { window.addEventListener("resize", hoeheMelden); }
  schalter.addEventListener("click", () => setzeOffen(leiste.dataset.offen !== "true"));
  einstKnopf.addEventListener("click", (e) => {
    e.stopPropagation();
    const auf = einst.hidden;
    einst.hidden = !auf;
    einstKnopf.setAttribute("aria-expanded", String(auf));
    if (auf) themaKnopf.focus();
  });
  themaKnopf.addEventListener("click", () => { themaSetzen(!istDunkel()); themaZeigen(); });
  leiste.querySelector("[data-wechsel]")?.addEventListener("click", async (e) => {
    const k = e.currentTarget;
    k.disabled = true;
    try { await adminWechseln(k.dataset.wechsel === "an"); location.reload(); }
    catch (err) { console.error(err); k.disabled = false; k.querySelector("span").textContent = "Wechseln hat nicht geklappt"; }
  });
  leiste.querySelector("[data-ab]").addEventListener("click", async () => {
    await schluesselAbmelden(sitz);
    try { await abmelden(); } catch (e) { console.error(e); }
    location.href = "./";
  });
  document.addEventListener("click", (e) => { if (!einst.hidden && !einst.contains(e.target)) einstZu(); });
  document.addEventListener("keydown", (e) => {
    if (e.key !== "Escape") return;
    if (!einst.hidden) { einstZu(); einstKnopf.focus(); }
    else if (leiste.dataset.offen === "true") { setzeOffen(false); schalter.focus(); }
  });
  window.addEventListener("hkh-thema", themaZeigen);
}

/* Neue Nachrichten erscheinen sofort, auf jeder Seite mit Leiste, im selben Fenster wie auf dem Tablet.
   „Gelesen“ markiert sie als gelesen. Kommt eine weitere dazu, während das Fenster offen ist, wird sie ergänzt. */
let postAus = null;
const postWeg = new Set();   // schon bestätigt; falls das Speichern scheitert, nicht gleich wieder zeigen
function postStarten(sitz) {
  if (postAus) { postAus(); postAus = null; }
  if (!sitz?.bid || !leiste) return;
  const el = document.createElement("div");
  el.className = "hkh-post";
  el.hidden = true;
  el.setAttribute("role", "dialog");
  el.setAttribute("aria-modal", "true");
  el.setAttribute("aria-labelledby", "hkh-post-titel");
  el.innerHTML = `<div class="hkh-post-karte"><h2 id="hkh-post-titel"></h2><div class="hkh-post-box"><h3></h3><div class="hkh-post-liste"></div></div><button type="button" class="hkh-post-ok">Gelesen</button></div>`;
  leiste.appendChild(el);
  const zeit = (ts) => ts ? `${new Date(ts).toLocaleDateString("de-DE")} um ${new Date(ts).toLocaleTimeString("de-DE", { hour: "2-digit", minute: "2-digit" })}` : "";
  let offen = [];
  const ok = el.querySelector(".hkh-post-ok");
  ok.addEventListener("click", () => {
    const ids = offen.map(([id]) => id);
    ids.forEach((id) => postWeg.add(id));
    el.hidden = true;
    offen = [];
    if (ids.length) update(ref(db), Object.fromEntries(ids.map((id) => [`nachrichten/${sitz.bid}/${id}/gelesen`, Date.now()]))).catch((err) => console.error(err));
  });
  const gesehen = new Set();
  let erstes = true;
  const aus = onValue(ref(db, `nachrichten/${sitz.bid}`), (snap) => {
    const v = snap.val() ?? {};
    /* Nur wirklich neu eingetroffene melden, und nur wenn die Seite nicht vorne ist (sonst reicht das Fenster). */
    Object.entries(v).forEach(([id, n]) => {
      if (gesehen.has(id)) return;
      gesehen.add(id);
      if (!erstes && n && typeof n.text === "string" && !n.gelesen && (document.hidden || !document.hasFocus())) melden(id, n);
    });
    erstes = false;
    offen = Object.entries(v).filter(([id, n]) => n && typeof n.text === "string" && !n.gelesen && !postWeg.has(id)).sort((a, b) => (a[1].ts || 0) - (b[1].ts || 0));
    if (!offen.length) { el.hidden = true; return; }
    const war = !el.hidden;
    el.querySelector("h2").textContent = sitz.name ? `Hallo ${sitz.name}!` : "Hallo!";
    el.querySelector("h3").textContent = offen.length === 1 ? "Du hast eine neue Nachricht:" : "Du hast neue Nachrichten:";
    el.querySelector(".hkh-post-liste").innerHTML = offen.map(([, n]) => `<div class="hkh-post-eine"><div class="hkh-post-von">${esc(n.von)} · ${esc(zeit(n.ts))}</div><p>${esc(n.text)}</p></div>`).join("");
    el.hidden = false;
    if (!war) ok.focus();
  }, (err) => console.error(err));
  postAus = aus;
}

/* ---- Benachrichtigungen vom Gerät ---- */
const apple = () => /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
const meldenGemerkt = () => { try { return localStorage.getItem("hkh-melden") === "1"; } catch (e) { return false; } };
const meldenAn = () => meldenGemerkt() && "Notification" in window && Notification.permission === "granted";
function meldenMerken(an) { try { localStorage.setItem("hkh-melden", an ? "1" : "0"); } catch (e) {} }
/* Android zeigt Hinweise nur über einen Service Worker. Es ist derselbe wie für die Glocke der Startseite. */
function helferHolen() {
  if (!("serviceWorker" in navigator)) return Promise.resolve(null);
  const warten = (ms) => new Promise((ok) => setTimeout(() => ok(null), ms));
  return navigator.serviceWorker.getRegistration("./")
    .then((r) => r || navigator.serviceWorker.register("./firebase-messaging-sw.js"))
    .then((r) => (r && r.active ? r : Promise.race([navigator.serviceWorker.ready, warten(4000)])))
    .catch(() => null);
}
async function melden(id, n) {
  if (!meldenAn()) return;
  const titel = `Neue Nachricht von ${n.von || "?"}`;
  const opt = { body: String(n.text || ""), tag: `hkh-nachricht-${id}`, icon: "./bilder/symbol-192.png", badge: "./bilder/symbol-192.png", data: { ziel: "./Nachrichten" } };
  try {
    const reg = await helferHolen();
    if (reg && reg.showNotification) { await reg.showNotification(titel, opt); return; }
  } catch (e) { /* weiter mit dem einfachen Weg */ }
  try {
    const h = new Notification(titel, opt);
    h.onclick = () => { window.focus(); h.close(); };
  } catch (e) { console.error(e); }
}

/* Benachrichtigungen auch bei geschlossenem Browser: Der Empfangsschlüssel dieses Geräts wird unter
   push/personen/<Person> gespeichert. Die Firebase-Funktion nachrichtPush (functions/index.js) schickt
   dorthin, sobald eine Nachricht für die Person eingeht. Beim Ausschalten und Abmelden wird er entfernt. */
const SCHLUESSEL = "hkh-melden-schluessel";
async function schluesselAnmelden(sitz) {
  if (!sitz?.bid) return;
  try {
    const push = await import("./push.js?v=1797861927");
    if (!(await push.unterstuetzt())) return;
    const token = await push.schluesselHolen();
    if (!token) return;
    let alt = "";
    try { alt = localStorage.getItem(SCHLUESSEL) || ""; } catch (e) {}
    await set(ref(db, `push/personen/${sitz.bid}/${token}`), { ts: Date.now() });
    if (alt && alt !== token) remove(ref(db, `push/personen/${sitz.bid}/${alt}`)).catch(() => {});
    try { localStorage.setItem(SCHLUESSEL, token); } catch (e) {}
  } catch (err) { console.error(err); }
}
async function schluesselAbmelden(sitz) {
  let token = "";
  try { token = localStorage.getItem(SCHLUESSEL) || ""; localStorage.removeItem(SCHLUESSEL); } catch (e) {}
  if (!token || !sitz?.bid) return;
  try { await remove(ref(db, `push/personen/${sitz.bid}/${token}`)); } catch (err) { console.error(err); }
}

/* ---- Links im Text ----
   Steht irgendwo auf einer Personalseite eine Internetadresse im Text (Notizen, Aufgaben, Nachrichten …),
   wird sie blau und anklickbar und öffnet sich in einem neuen Tab. In der Tablet-Version nicht:
   dort soll niemand die Seite verlassen (darum wird das erst nach der Tablet-Prüfung eingeschaltet). */
/* Erkannt werden Adressen mit http(s):// oder www. und auch nackte Adressen wie „beispiel.de/seite“ (nicht in E-Mail-Adressen) */
const LINK = /(?:\b(?:https?:\/\/|www\.)[^\s<>"']+|(?<![@\w.\/-])[a-z0-9][a-z0-9-]*(?:\.[a-z0-9-]+)*\.(?:de|com|org|net|eu|info|io|app|at|ch|nrw|online|shop|me|tv|dev|page|site)\b(?:\/[^\s<>"']*)?)/gi;
const NICHT_IN = "a, .hkh-link, script, style, textarea, input, select, option, svg, [contenteditable], .hkh-leiste, noscript, code";
let linkBeobachter = null;
function linksIn(wurzel) {
  if (!wurzel) return;
  if (wurzel.nodeType === 3) { textVerlinken(wurzel); return; }
  if (wurzel.nodeType !== 1 || wurzel.closest?.(NICHT_IN)) return;
  const gang = document.createTreeWalker(wurzel, NodeFilter.SHOW_TEXT, {
    acceptNode: (n) => (LINK.test(n.nodeValue) ? (LINK.lastIndex = 0, NodeFilter.FILTER_ACCEPT) : (LINK.lastIndex = 0, NodeFilter.FILTER_REJECT)),
  });
  const treffer = [];
  while (gang.nextNode()) treffer.push(gang.currentNode);
  treffer.forEach(textVerlinken);
}
function textVerlinken(knoten) {
  const el = knoten.parentElement;
  if (!el || el.closest(NICHT_IN)) return;
  const text = knoten.nodeValue;
  LINK.lastIndex = 0;
  if (!LINK.test(text)) return;
  LINK.lastIndex = 0;
  const stueck = document.createDocumentFragment();
  let rest = 0, m;
  while ((m = LINK.exec(text))) {
    let url = m[0];
    const ende = url.match(/[.,;:!?)\]]+$/);   /* Satzzeichen am Ende gehören nicht zum Link */
    if (ende && !(ende[0].startsWith(")") && url.includes("("))) url = url.slice(0, -ende[0].length);
    if (!url) continue;
    stueck.append(text.slice(rest, m.index));
    const ziel = /^https?:\/\//i.test(url) ? url : "https://" + url;
    /* In einem Knopf (z. B. Aufgabentext, der beim Antippen den Bearbeiten-Dialog öffnet) darf kein echter
       Link stehen. Dort öffnet ein markierter Text den Link selbst, und der Knopf reagiert nicht. */
    const imKnopf = !!el.closest("button");
    const a = document.createElement(imKnopf ? "span" : "a");
    if (imKnopf) { a.setAttribute("role", "link"); a.dataset.url = ziel; a.title = ziel; }
    else { a.href = ziel; a.target = "_blank"; a.rel = "noopener noreferrer"; }
    a.className = "hkh-link";
    a.textContent = url;
    a.addEventListener("pointerdown", (e) => e.stopPropagation());
    a.addEventListener("click", (e) => {
      e.stopPropagation();
      if (imKnopf) { e.preventDefault(); window.open(ziel, "_blank", "noopener"); }
    });
    stueck.append(a);
    rest = m.index + url.length;
    LINK.lastIndex = rest;
  }
  stueck.append(text.slice(rest));
  knoten.replaceWith(stueck);
}
function linksAn() {
  if (linkBeobachter) return;
  if (!document.getElementById("hkh-link-stil")) {
    const st = document.createElement("style");
    st.id = "hkh-link-stil";
    st.textContent = `.hkh-link{color:#1a5fd0; text-decoration:underline; text-underline-offset:2px; overflow-wrap:anywhere; word-break:break-word; cursor:pointer}
:root[data-theme="dark"] .hkh-link{color:#8ab4f8}
.hkh-link:hover{text-decoration-thickness:2px}`;
    document.head.appendChild(st);
  }
  linksIn(document.body);
  linkBeobachter = new MutationObserver((liste) => {
    for (const m of liste) {
      if (m.type === "characterData") textVerlinken(m.target);
      else m.addedNodes.forEach(linksIn);
    }
  });
  linkBeobachter.observe(document.body, { childList: true, subtree: true, characterData: true });
}

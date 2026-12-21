/* Übersetzung Deutsch → Ukrainisch für „Aufgaben Elmerhaus“ am Tablet.
   Übersetzt werden nur die festen Texte der Seite (Knöpfe, Überschriften, Hinweise, Zeitangaben).
   Was jemand selbst eingetippt hat (Titel und Text einer Aufgabe), bleibt wie es ist.
   Die Wahl bleibt am Tablet gespeichert, bis jemand wieder auf Deutsch umschaltet. */

const MERKER = "hkh-elmer-sprache";

const WOERTER = {
  "Nach dem Erledigen löschen": "Видалити після виконання",
  "Wird nach dem Erledigen gelöscht": "Буде видалено після виконання",
  "Erledigt und gelöscht.": "Виконано й видалено.",
  "+ Bild oder Datei": "+ Фото або файл",
  "+ Textzeile": "+ Рядок тексту",
  "Abbrechen": "Скасувати",
  "Alle": "Усі",
  "Alle anzeigen": "Показати всі",
  "Alle zeigen": "Показати всі",
  "Als erledigt markieren": "Позначити як виконане",
  "Anhänge werden noch hochgeladen …": "Вкладення ще завантажуються …",
  "Ansehen": "Перегляд",
  "Anzeigen": "Показати",
  "Aufgabe": "Завдання",
  "Aufgabe an dieser Stelle": "Завдання в цьому місці",
  "Aufgabe bearbeiten": "Редагувати завдання",
  "Aufgabe setzen": "Додати завдання",
  "Aufgabe ziehen und loslassen.": "Перетягніть завдання і відпустіть.",
  "Aufgaben Elmerhaus": "Завдання Elmerhaus",
  "Aufgaben-Archiv": "Архів завдань",
  "Bearbeiten": "Редагувати",
  "Bild": "Фото",
  "Bild wird geladen …": "Фото завантажується …",
  "Bitte den Titel eintragen.": "Будь ласка, введіть назву.",
  "Das Archiv konnte nicht geladen werden. Bitte noch einmal öffnen.": "Не вдалося завантажити архів. Відкрийте ще раз.",
  "Das Bild konnte nicht geladen werden.": "Не вдалося завантажити фото.",
  "Das konnte nicht gespeichert werden. Bitte noch einmal versuchen.": "Не вдалося зберегти. Спробуйте ще раз.",
  "Der Eintrag wurde inzwischen gelöscht.": "Цей запис тим часом видалено.",
  "Die Aufgabe steht im Kasten „Gelöschte Aufgaben“, ist aber noch nicht ganz weg. Bitte noch einmal löschen.": "Завдання вже в розділі «Видалені завдання», але ще не зникло повністю. Видаліть ще раз.",
  "Ebene EG": "Перший поверх (EG)",
  "Ebene UG": "Підвал (UG)",
  "Ebene": "Поверх",
  "Ein Anhang konnte nicht hochgeladen werden. Bitte entfernen oder noch einmal hinzufügen.": "Не вдалося завантажити вкладення. Видаліть його або додайте ще раз.",
  "Einen Moment …": "Хвилинку …",
  "Einklappen": "Згорнути",
  "Erledigte Aufgaben": "Виконані завдання",
  "Erledigte Aufgaben anzeigen": "Показати виконані завдання",
  "Für diese Auswahl gibt es keine offenen Aufgaben.": "Немає відкритих завдань.",
  "Für diese Auswahl ist in diesem Monat nichts archiviert.": "За цей місяць в архіві нічого немає.",
  "Für diese Auswahl ist nichts archiviert.": "В архіві нічого немає.",
  "Für diese Auswahl ist nichts erledigt.": "Нічого не виконано.",
  "Für diese Auswahl ist nichts gelöscht.": "Нічого не видалено.",
  "Ganzen Plan zeigen": "Показати весь план",
  "Gelöscht. Die Aufgabe steht 30 Tage im Kasten „Gelöschte Aufgaben“.": "Видалено. Завдання 30 днів лежить у розділі «Видалені завдання».",
  "Gelöschte Aufgaben": "Видалені завдання",
  "Gelöschte Aufgaben werden nach 30 Tagen endgültig entfernt.": "Видалені завдання остаточно зникають через 30 днів.",
  "Gespeichert. Die Karte zeigt es jetzt.": "Збережено. Тепер це видно на плані.",
  "Hochladen hat nicht geklappt.": "Завантаження не вдалося.",
  "In Bearbeitung": "В роботі",
  "In Bearbeitung setzen": "Позначити «в роботі»",
  "Ja, löschen": "Так, видалити",
  "Jahr im Archiv": "Рік в архіві",
  "Keine Einträge in dieser Auswahl.": "Записів немає.",
  "Keine Verbindung. Die Anzeige kann veraltet sein.": "Немає з’єднання. Дані можуть бути застарілими.",
  "Keine Verbindung zum Server.": "Немає з’єднання з сервером.",
  "Keine offenen Aufgaben.": "Немає відкритих завдань.",
  "Konnte nicht geladen werden.": "Не вдалося завантажити.",
  "Löschen": "Видалити",
  "Mit Anhang": "З вкладенням",
  "Monat im Archiv": "Місяць в архіві",
  "Nein": "Ні",
  "Nichts gelöscht.": "Нічого не видалено.",
  "Noch nichts archiviert. Erledigte Aufgaben kommen nach 30 Tagen hierher.": "В архіві ще нічого немає. Виконані завдання потрапляють сюди через 30 днів.",
  "Noch nichts dabei. Mit „+ Textzeile“ oder „+ Bild oder Datei“ kommt etwas dazu.": "Ще нічого не додано. Натисніть «+ Рядок тексту» або «+ Фото або файл».",
  "Noch nichts eingetragen. Tippe oben auf das Plus im Kreis und dann auf den Plan.": "Ще нічого немає. Натисніть угорі на «плюс» у колі, а потім на план.",
  "Noch nichts erledigt.": "Ще нічого не виконано.",
  "Näher heran": "Ближче",
  "Näher heranzoomen": "Збільшити",
  "Offene Aufgaben": "Відкриті завдання",
  "Offene Aufgaben für alle": "Відкриті завдання",
  "Pfeil": "Стрілка",
  "Pfeil bearbeiten": "Редагувати стрілку",
  "Pfeil setzen": "Додати стрілку",
  "Pfeil ziehen und loslassen.": "Перетягніть стрілку і відпустіть.",
  "Pfeil: dorthin bringen": "Стрілка: віднести туди",
  "Pfeilende ziehen und loslassen.": "Перетягніть кінець стрілки і відпустіть.",
  "Plan der Halle, Ebene -4, mit Aufgaben und Pfeilen": "План із завданнями та стрілками",
  "Priorität ändern: nach oben oder unten ziehen": "Змінити пріоритет: перетягніть вгору або вниз",
  "Schließen": "Закрити",
  "Speichern": "Зберегти",
  "Start gesetzt. Jetzt das Ziel antippen.": "Початок встановлено. Тепер торкніться місця призначення.",
  "Textzeilen, Bilder und Dateien (optional)": "Рядки тексту, фото та файли (необов’язково)",
  "Tippe auf den Plan, auch draußen. Dort entsteht eine neue Aufgabe.": "Торкніться плану (можна й зовні). Там з’явиться нове завдання.",
  "Tippe auf einen Punkt oder Pfeil, um Details zu sehen.": "Торкніться точки або стрілки, щоб побачити деталі.",
  "Tippe erst auf den Start, dann auf das Ziel.": "Спочатку торкніться початку, потім місця призначення.",
  "Trage den Titel ein. Mit „+ Textzeile“ kommen weitere Zeilen dazu.": "Введіть назву. Кнопкою «+ Рядок тексту» можна додати ще рядки.",
  "Verlauf": "Історія",
  "Verlauf anzeigen": "Показати історію",
  "Verlauf filtern": "Фільтр історії",
  "Was muss getan werden?": "Що потрібно зробити?",
  "Was soll dorthin gebracht werden?": "Що потрібно туди віднести?",
  "Weiter weg": "Далі",
  "Weiter weg zoomen": "Зменшити",
  "Wer hat was erstellt, bearbeitet, verschoben, erledigt oder gelöscht?": "Хто що створив, змінив, перемістив, виконав або видалив?",
  "Werkzeug": "Інструмент",
  "Wieder öffnen": "Відкрити знову",
  "Wird geladen …": "Завантаження …",
  "Wird hochgeladen …": "Завантажується …",
  "Wirklich löschen? Das lässt sich nicht rückgängig machen.": "Дійсно видалити? Це не можна скасувати.",
  "Wirklich?": "Дійсно?",
  "Zum Beispiel: Matten": "Наприклад: мати",
  "Zum Beispiel: Netz am Ballfang prüfen": "Наприклад: перевірити сітку",
  "Zum Ändern der Priorität ziehen": "Перетягніть, щоб змінити пріоритет",
  "Zurück auf offen": "Повернути у відкриті",
  "Zurück zur Karte": "Назад до плану",
  "Original:": "Оригінал:",
  "Automatisch übersetzt": "Перекладено автоматично",
  "Ändere den Titel, die Textzeilen oder die Person.": "Змініть назву або рядки тексту.",
  "Bild oder Datei": "Фото або файл",
  "Textzeilen (optional)": "Рядки тексту (необов’язково)",
  "Noch nichts dabei. Mit „+ Textzeile“ kommt etwas dazu.": "Ще нічого не додано. Натисніть «+ Рядок тексту».",
  /* Verlauf */
  "erstellt": "створено",
  "bearbeitet": "змінено",
  "erledigt": "виконано",
  "gelöscht": "видалено",
  "offen": "відкрите",
  "in Bearbeitung": "в роботі",
  "wieder geöffnet": "знову відкрито",
  "in Bearbeitung gesetzt": "позначено «в роботі»",
  "verschoben": "переміщено",
  "auf der Karte versetzt": "переміщено на плані",
  /* Monate im Archiv */
  "Januar": "Січень", "Februar": "Лютий", "März": "Березень", "April": "Квітень", "Mai": "Травень", "Juni": "Червень",
  "Juli": "Липень", "August": "Серпень", "September": "Вересень", "Oktober": "Жовтень", "November": "Листопад", "Dezember": "Грудень",
};

/* Zusammengesetzte Texte: Zeitangaben, Prio, Verlauf */
const MUSTER = [
  [/^Heute, (.+)$/, (m) => `Сьогодні, ${m[1]}`],
  [/^Gestern, (.+)$/, (m) => `Вчора, ${m[1]}`],
  [/^in Bearbeitung seit (.+)$/, (m) => `в роботі з ${tr(m[1])}`],
  [/^erledigt am (.+)$/, (m) => `виконано ${tr(m[1])}`],
  [/^erledigt (.+)$/, (m) => `виконано ${tr(m[1])}`],
  [/^gelöscht (.+)$/, (m) => `видалено ${tr(m[1])}`],
  [/^endgültig am (.+)$/, (m) => `остаточно зникне ${m[1]}`],
  [/^Prio (\d+)$/, (m) => `Пріоритет ${m[1]}`],
  [/^✓ (.+)$/, (m) => `✓ ${tr(m[1])}`],
  [/^Ebene (\S+)$/, (m) => `Поверх ${m[1]}`],
  [/^Der Anfang liegt auf Ebene (\S+)\. Tippe das Ziel an, der Pfeil geht dann über beide Ebenen\.$/, (m) => `Початок на поверсі ${m[1]}. Торкніться місця призначення — стрілка пройде через обидва поверхи.`],
  /* Verlauf: „<b>Elmerhaus</b> hat erstellt: Titel“ – der Titel bleibt */
  [/^ hat (.+?): ([\s\S]*)$/, (m) => (WOERTER[m[1]] ? ` ${WOERTER[m[1]]}: ${m[2]}` : null)],
];

function tr(text) {
  if (WOERTER[text]) return WOERTER[text];
  for (const [re, f] of MUSTER) {
    const m = text.match(re);
    if (m) { const r = f(m); if (r != null) return r; }
  }
  if (text.includes(" · ")) {
    const teile = text.split(" · ");
    const neu = teile.map(tr);
    if (neu.some((t, i) => t !== teile[i])) return neu.join(" · ");
  }
  return text;
}
/* Leerzeichen am Rand bleiben, wie sie sind */
function trRand(roh) {
  const m = roh.match(/^(\s*)([\s\S]*?)(\s*)$/);
  if (!m[2]) return roh;
  const t = /^ hat /.test(roh) ? tr(roh) : m[1] + tr(m[2]) + m[3];
  return t;
}

const ATTRIBUTE = ["title", "aria-label", "placeholder"];
const STAND = new Map();   /* Knoten → { attr: { orig, neu } } */
let an = false, beobachter = null;

function merke(knoten, schluessel, jetzt, neu) {
  let e = STAND.get(knoten);
  if (!e) { e = {}; STAND.set(knoten, e); }
  e[schluessel] = { orig: jetzt, neu };
}
function textKnoten(k) {
  const p = k.parentElement;
  if (!p || p.closest("[data-nicht-uebersetzen], script, style, textarea, .hkh-tastatur")) return;
  const jetzt = k.nodeValue;
  const alt = STAND.get(k)?.["#"];
  if (alt && alt.neu === jetzt) return;   /* schon übersetzt */
  const neu = trRand(jetzt);
  if (neu !== jetzt) { merke(k, "#", jetzt, neu); k.nodeValue = neu; }
}
function element(el) {
  if (el.closest("[data-nicht-uebersetzen], .hkh-tastatur")) return;
  for (const a of ATTRIBUTE) {
    if (!el.hasAttribute(a)) continue;
    const jetzt = el.getAttribute(a);
    const alt = STAND.get(el)?.[a];
    if (alt && alt.neu === jetzt) continue;
    const neu = tr(jetzt.trim());
    if (neu !== jetzt.trim()) { merke(el, a, jetzt, neu); el.setAttribute(a, neu); }
  }
}
function durchgehen(wurzel) {
  if (wurzel.nodeType === 3) { textKnoten(wurzel); return; }
  if (wurzel.nodeType !== 1 && wurzel.nodeType !== 9) return;
  if (wurzel.nodeType === 1) element(wurzel);
  const w = document.createTreeWalker(wurzel, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT);
  let k;
  while ((k = w.nextNode())) k.nodeType === 3 ? textKnoten(k) : element(k);
}

function einschalten() {
  an = true;
  document.documentElement.lang = "uk";
  durchgehen(document.body);
  if (document.title === "Aufgaben Elmerhaus") document.title = WOERTER["Aufgaben Elmerhaus"];
  beobachter = new MutationObserver((liste) => {
    for (const m of liste) {
      if (m.type === "characterData") textKnoten(m.target);
      else if (m.type === "attributes") element(m.target);
      else m.addedNodes.forEach(durchgehen);
    }
  });
  beobachter.observe(document.body, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ATTRIBUTE });
}
function ausschalten() {
  an = false;
  if (beobachter) { beobachter.disconnect(); beobachter = null; }
  for (const [k, e] of STAND) {
    if (!k.isConnected) continue;
    for (const [s, w] of Object.entries(e)) {
      if (s === "#") { if (k.nodeValue === w.neu) k.nodeValue = w.orig; }
      else if (k.getAttribute(s) === w.neu) k.setAttribute(s, w.orig);
    }
  }
  STAND.clear();
  document.documentElement.lang = "de";
  if (document.title === WOERTER["Aufgaben Elmerhaus"]) document.title = "Aufgaben Elmerhaus";
}

/* ---- Eingetippte Texte (Titel und Zeilen der Aufgaben) maschinell übersetzen ----
   Ukrainisch an: deutsche Texte werden ukrainisch. Ukrainisch aus: ukrainische Texte werden deutsch,
   so versteht das Personal auch, was die Reinigungsfirma geschrieben hat. Gespeichert wird immer das Original.
   Übersetzt wird über Google Übersetzer (Ersatz: MyMemory). Ergebnisse bleiben am Tablet zwischengespeichert. */
const KYRILLISCH = /[\u0400-\u04FF]/;
const SPEICHER = "hkh-elmer-uebersetzt";
let zwischen = {};
try { zwischen = JSON.parse(localStorage.getItem(SPEICHER) || "{}") || {}; } catch (e) { zwischen = {}; }
let speichernZeit = null;
function zwischenSpeichern() {
  clearTimeout(speichernZeit);
  speichernZeit = setTimeout(() => {
    const k = Object.keys(zwischen);
    if (k.length > 600) k.slice(0, k.length - 600).forEach((x) => delete zwischen[x]);
    try { localStorage.setItem(SPEICHER, JSON.stringify(zwischen)); } catch (e) {}
  }, 1000);
}
const laeuft = new Map();
let warteschlange = [], aktiv = 0, neuZeichnen = null, neuZeit = null;
const zielSprache = (text) => (an ? (KYRILLISCH.test(text) ? null : "uk") : (KYRILLISCH.test(text) ? "de" : null));

async function holen(text, ziel) {
  try {
    const u = "https://translate.googleapis.com/translate_a/single?client=gtx&sl=auto&tl=" + ziel + "&dt=t&q=" + encodeURIComponent(text);
    const r = await fetch(u);
    if (r.ok) {
      const j = await r.json();
      const t = (j?.[0] ?? []).map((x) => x?.[0] ?? "").join("");
      if (t) return t;
    }
  } catch (e) {}
  try {
    const von = ziel === "uk" ? "de" : "uk";
    const r = await fetch("https://api.mymemory.translated.net/get?q=" + encodeURIComponent(text.slice(0, 450)) + "&langpair=" + von + "|" + ziel);
    if (r.ok) {
      const j = await r.json();
      const t = j?.responseData?.translatedText;
      if (typeof t === "string" && t && j.responseStatus == 200) return t;
    }
  } catch (e) {}
  return null;
}
function weiter() {
  while (aktiv < 3 && warteschlange.length) {
    const [schluessel, text, ziel] = warteschlange.shift();
    aktiv++;
    holen(text, ziel).then((t) => {
      if (t) { zwischen[schluessel] = t; zwischenSpeichern(); }
      else zwischen[schluessel] = zwischen[schluessel] ?? null;
    }).finally(() => {
      aktiv--; laeuft.delete(schluessel);
      clearTimeout(neuZeit);
      neuZeit = setTimeout(() => { if (neuZeichnen) neuZeichnen(); }, 120);
      weiter();
    });
  }
}
/* Gibt die Übersetzung zurück, wenn sie schon da ist, sonst das Original (und holt sie im Hintergrund). */
export function eingabeText(text) {
  if (typeof text !== "string" || !text.trim()) return text;
  const ziel = zielSprache(text);
  if (!ziel) return text;
  const schluessel = ziel + "|" + text;
  if (typeof zwischen[schluessel] === "string") return zwischen[schluessel];
  if (!(schluessel in zwischen) && !laeuft.has(schluessel)) {
    laeuft.set(schluessel, true);
    warteschlange.push([schluessel, text, ziel]);
    weiter();
  }
  return text;
}
/* Ist dieser Text gerade übersetzt dargestellt? */
export const istUebersetzt = (text) => eingabeText(text) !== text;

/* Der Knopf schaltet zwischen Deutsch und Ukrainisch um. nachher() zeichnet die Seite neu. */
export function spracheEinrichten(knopf, nachher) {
  neuZeichnen = nachher || null;
  const zeigen = () => {
    knopf.setAttribute("aria-pressed", String(an));
    const t = an ? "Deutsch / Німецькою" : "Українською / Auf Ukrainisch";
    knopf.title = t; knopf.setAttribute("aria-label", t);
  };
  knopf.addEventListener("click", () => {
    an ? ausschalten() : einschalten();
    try { an ? localStorage.setItem(MERKER, "uk") : localStorage.removeItem(MERKER); } catch (e) {}
    zeigen();
    if (neuZeichnen) neuZeichnen();
  });
  let gemerkt = null;
  try { gemerkt = localStorage.getItem(MERKER); } catch (e) {}
  if (gemerkt === "uk") einschalten();
  zeigen();
  if (neuZeichnen) neuZeichnen();
}

export const _test = { tr };

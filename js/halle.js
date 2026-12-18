// Die Website gibt es für zwei Hallen: die Helmut-Körnig-Halle (HKH) und das Eissportzentrum (ESZ).
// Beide benutzen dieselben Seiten, aber eigene Daten. Welche Halle gerade offen ist, sagt die Adresse:
// "/HKH/Arbeitsplan" ist die HKH, "/ESZ/Arbeitsplan" ist das ESZ.
// Der Lader unter /ESZ/ setzt dafür vor dem Laden der Seite globalThis.HKH_HALLE = "esz".

export const HALLEN = {
  hkh: { id: "hkh", kurz: "HKH", name: "Helmut-Körnig-Halle", ordner: "HKH/" },
  esz: { id: "esz", kurz: "ESZ", name: "Eissportzentrum", ordner: "ESZ/" },
};

export const HALLE = globalThis.HKH_HALLE === "esz" ? "esz" : "hkh";
export const ESZ = HALLE === "esz";
export const HALLE_INFO = HALLEN[HALLE];

/* Diese Bereiche gibt es im Eissportzentrum. Alles andere bleibt in der Helmut-Körnig-Halle. */
/* Spalten und Listen zeigen immer die Halle zuerst, in der man gerade ist. */
export const HALLEN_KURZ = ESZ ? [["esz", "ESZ"], ["hkh", "HKH"]] : [["hkh", "HKH"], ["esz", "ESZ"]];

export const ESZ_BEREICHE = ["arbeitsplan", "arbeitszeit", "nachrichten", "dienstplan", "admin", "website"];

/* Wo die Daten dieser Halle liegen. Arbeitszeit und Nachrichten teilen sich beide Hallen,
   weil dieselben Leute in beiden arbeiten. */
export const GETEILT = ["arbeitszeit", "nachrichten", "benutzer", "geraete", "zugang"];
export const daten = (pfad) => (ESZ && !GETEILT.includes(String(pfad).split("/")[0]) ? "esz_" + pfad : pfad);

/* Link auf eine Seite derselben Halle. "./Arbeitsplan" wird zu "./HKH/Arbeitsplan" bzw. "./ESZ/Arbeitsplan". */
export const seite = (ziel, halle = HALLE) => {
  const o = HALLEN[halle]?.ordner ?? "";
  return String(ziel).replace(/^\.\//, "./" + o);
};

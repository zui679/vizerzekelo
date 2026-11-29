// =====================================================================
//  Az ENERGIA-KALKULÁTOR JavaScriptben – 1:1-ben a
//  tools/energia_kalkulator.py alapján (ciklus, napi fogyasztás, napelem).
//  HA A PYTHON KALKULÁTOR VÁLTOZIK, EZT IS FRISSÍTENI KELL!
//  Ellenőrzés: weboldal/tesztek/kepletek.test.html
//
//  Ami NINCS a kalkulátorban, csak a weboldal szemléltetéséhez:
//  az akku töltöttségének óránkénti szimulációja (nappal tölt, éjjel merül),
//  a nappalok hossza, a Li-ion feszültség–töltöttség táblázat és a
//  „TPL5110 nélkül” összevetés. Ezek közelítő értékek.
// =====================================================================
window.VE = window.VE || {};

VE.energiaKalk = (function () {
  // ---- energia_kalkulator.py konstansai ----
  const P = Object.freeze({
    ARDUINO_V: 5.0, ARDUINO_MA: 90, ARDUINO_AKTIV_S: 75, WIFI_ARDUINO_S: 45,
    SZENZOR_MA: 30, SZENZOR_AKTIV_S: 15,
    MODEM_V: 3.8, MODEM_MA: 150, MODEM_AKTIV_S: 60,
    WIFI_MA: 80, WIFI_AKTIV_S: 20,
    ALVO_MA: 0.3, AKKU_V: 3.7, HATASFOK_5V: 0.85,
    NAPELEM_RENDSZER_HATASFOK: 0.6, HASZNALHATO: 0.8,
    CELLA_MAH: 3400,
  });
  // CSUCSNAPORAK (kWh/m²/nap, 35°-os dőlés, déli tájolás)
  const HONAPOK = ["január", "február", "március", "április", "május", "június",
    "július", "augusztus", "szeptember", "október", "november", "december"];
  const CSUCSNAPORAK = [1.6, 2.6, 3.7, 4.6, 5.3, 5.6, 5.8, 5.3, 4.3, 3.0, 1.7, 1.3];

  // ciklus_energia_wh(gsm) – Wh, összetevőnként
  function ciklus(gsm) {
    const arduinoS = gsm ? P.ARDUINO_AKTIV_S : P.WIFI_ARDUINO_S;
    const arduino = P.ARDUINO_V * P.ARDUINO_MA / 1000 * arduinoS / P.HATASFOK_5V / 3600;
    const szenzor = P.ARDUINO_V * P.SZENZOR_MA / 1000 * P.SZENZOR_AKTIV_S / P.HATASFOK_5V / 3600;
    const radio = gsm
      ? P.MODEM_V * P.MODEM_MA / 1000 * P.MODEM_AKTIV_S / 3600
      : P.ARDUINO_V * P.WIFI_MA / 1000 * P.WIFI_AKTIV_S / P.HATASFOK_5V / 3600;
    return { arduino, szenzor, radio, ossz: arduino + szenzor + radio };
  }

  const alvoWh = () => P.AKKU_V * P.ALVO_MA / 1000 * 24;

  // Szemléltetés: ha nincs TPL5110, az Arduino a mérések között „csak alszik”.
  // A docs/02 szerint ez is „több tíz mA” – itt 30 mA-rel számolunk az 5 V-on.
  const ARDUINO_ALVAS_MA = 30;
  const tplNelkulWh = () => P.ARDUINO_V * ARDUINO_ALVAS_MA / 1000 * 24 / P.HATASFOK_5V;

  // napi fogyasztás (Wh): o = { intervallum (perc), gsm, tpl (van-e TPL5110) }
  function napi(o) {
    return ciklus(o.gsm).ossz * (24 * 60 / o.intervallum) + alvoWh() + (o.tpl === false ? tplNelkulWh() : 0);
  }
  const termeles = (napelemW, honap) => napelemW * CSUCSNAPORAK[honap] * P.NAPELEM_RENDSZER_HATASFOK;
  const akkuWh = (cellak) => P.AKKU_V * cellak * P.CELLA_MAH / 1000;          // teljes
  const hasznalhatoWh = (cellak) => akkuWh(cellak) * P.HASZNALHATO;              // mint a kalkulátorban
  const kibirja = (o) => hasznalhatoWh(o.cellak) / napi(o);
  // a kalkulátor értékelése
  function ertekeles(termelesWh, napiWh) {
    if (termelesWh >= 1.5 * napiWh) return "bőven elég";
    if (termelesWh >= napiWh) return "elég (kevés tartalék)";
    return "KEVÉS – az akku fogy";
  }

  // ---------------- a weboldal szemléltetése ----------------
  // nappalok hossza Magyarországon (óra, közelítő havi átlag)
  const NAPPAL_ORA = [8.9, 10.3, 11.9, 13.6, 15.0, 15.8, 15.4, 14.1, 12.5, 10.8, 9.3, 8.4];
  // Li-ion cella nyugalmi feszültsége a töltöttség (%) függvényében – közelítő
  const FESZ = [[0, 3.0], [5, 3.3], [10, 3.5], [20, 3.65], [30, 3.72], [40, 3.77], [50, 3.82],
    [60, 3.87], [70, 3.93], [80, 4.0], [90, 4.08], [100, 4.2]];
  function feszultseg(soc) {
    soc = Math.max(0, Math.min(100, soc));
    for (let i = 1; i < FESZ.length; i++) {
      if (soc <= FESZ[i][0]) {
        const [s0, v0] = FESZ[i - 1], [s1, v1] = FESZ[i];
        return v0 + (v1 - v0) * (soc - s0) / (s1 - s0);
      }
    }
    return 4.2;
  }
  function socFeszhez(v) {   // a fordítottja
    for (let i = 1; i < FESZ.length; i++) {
      if (v <= FESZ[i][1]) {
        const [s0, v0] = FESZ[i - 1], [s1, v1] = FESZ[i];
        return s0 + (s1 - s0) * (v - v0) / (v1 - v0);
      }
    }
    return 100;
  }
  // a nap óránkénti termelésének aránya: szinusz a napkelte és a napnyugta között
  function napProfil(honap) {
    const H = NAPPAL_ORA[honap], kel = 12 - H / 2;
    const p = [];
    for (let o = 0; o < 24; o++) {
      const x = (o + 0.5 - kel) / H;
      p.push(x > 0 && x < 1 ? Math.sin(Math.PI * x) : 0);
    }
    const s = p.reduce((a, b) => a + b, 0);
    return p.map((v) => v / s);
  }

  // Óránkénti akku-szimuláció.
  // o = { intervallum, gsm, tpl, cellak, napelemW, honap, kodosNapok, kodElott (nap), napok, kodTermeles (0–1), indulo (%) }
  // A kritikus küszöb alatt a doboz nem mér és nem küld: csak az alvás és a
  // 15 percenkénti rövid akku-ellenőrzés fogyaszt (vizerzekelo.ino: runCycle).
  function szimulal(o) {
    const K = VE.konstansok;
    const kusz = o.gsm
      ? { gyenge: K.BATTERY_LOW_V_GSM, krit: K.BATTERY_CRITICAL_V_GSM }
      : { gyenge: K.BATTERY_LOW_V_WIFI, krit: K.BATTERY_CRITICAL_V_WIFI };
    const kap = akkuWh(o.cellak);
    const profil = napProfil(o.honap);
    const napiTerm = termeles(o.napelemW, o.honap);
    const normalOrankent = napi(o) / 24;
    // kritikus állapotban: alvás + ébredés, akkumérés, X 1,5 s-ig (kb. 2,2 s × az Arduino árama)
    const ellenorzesWh = P.ARDUINO_V * P.ARDUINO_MA / 1000 * 2.2 / P.HATASFOK_5V / 3600;
    const kritOrankent = (alvoWh() + (o.tpl === false ? tplNelkulWh() : 0)) / 24 + ellenorzesWh * 60 / o.intervallum;
    let soc = o.indulo != null ? o.indulo : 80;
    const pontok = [];
    let elsoGyenge = null, elsoKrit = null, elvesztett = 0;
    for (let h = 0; h < o.napok * 24; h++) {
      const nap = Math.floor(h / 24);
      const kodos = nap >= o.kodElott && nap < o.kodElott + o.kodosNapok;
      const be = napiTerm * profil[h % 24] * (kodos ? o.kodTermeles : 1);
      const v = feszultseg(soc);
      const allapot = v < kusz.krit ? "kritikus" : v < kusz.gyenge ? "gyenge" : "ok";
      if (allapot !== "ok" && elsoGyenge === null) elsoGyenge = h;
      if (allapot === "kritikus" && elsoKrit === null) elsoKrit = h;
      if (allapot === "kritikus") elvesztett += 60 / o.intervallum;
      const ki = allapot === "kritikus" ? kritOrankent : normalOrankent;
      pontok.push({ h, nap, kodos, soc, v, allapot });
      soc = Math.max(0, Math.min(100, soc + (be - ki) / kap * 100));
    }
    return {
      pontok, elsoGyenge, elsoKrit, elvesztett: Math.round(elvesztett),
      gyengeSoc: socFeszhez(kusz.gyenge), kritSoc: socFeszhez(kusz.krit), kusz,
    };
  }

  // A napelem és a töltésvezérlő párosítása (docs/04 4.1.1)
  const PANELEK = [
    { id: "5v", nev: "5 V-os panel", nevleges: 5 },
    { id: "6v", nev: "6 V-os panel", nevleges: 6 },
    { id: "12v", nev: "12 V-os panel", nevleges: 12 },
  ];
  const TOLTOK = [
    { id: "dfr", nev: "DFRobot Solar Power Manager 5V (DFR0559)", min: 4.5, max: 6.5, maxSzoveg: "6,5 V fölött károsodhat" },
    { id: "ws", nev: "Waveshare Solar Power Manager (C)", min: 6, max: 24, maxSzoveg: "6–24 V" },
  ];
  // az üresjárási feszültség kb. 20%-kal nagyobb a névlegesnél (docs/04)
  function parositas(panelId, toltoId) {
    const p = PANELEK.find((x) => x.id === panelId), t = TOLTOK.find((x) => x.id === toltoId);
    const voc = p.nevleges * 1.2;
    if (voc > t.max) return { jo: false, voc, szoveg: "Tönkreteheti a töltőt! A panel üresjárási feszültsége napon kb. " + VE.szam(voc, 1) + " V, a töltő legfeljebb " + VE.szam(t.max, 1) + " V-ot bír." };
    if (p.nevleges < t.min) return { jo: false, voc, szoveg: "Nem tölt rendesen: a panel feszültsége (" + p.nevleges + " V) a töltő " + VE.szam(t.min, 1) + " V-os alsó határa alatt van." };
    return { jo: true, voc, szoveg: "Jó pár: a panel üresjárási feszültsége (kb. " + VE.szam(voc, 1) + " V) a töltő tartományán belül van." };
  }

  return {
    P, HONAPOK, CSUCSNAPORAK, NAPPAL_ORA, ARDUINO_ALVAS_MA,
    ciklus, alvoWh, tplNelkulWh, napi, termeles, akkuWh, hasznalhatoWh, kibirja, ertekeles,
    feszultseg, socFeszhez, napProfil, szimulal, PANELEK, TOLTOK, parositas,
  };
})();

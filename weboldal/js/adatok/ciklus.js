// =====================================================================
//  A MÉRÉSI CIKLUS lépései és FORGATÓKÖNYVEI
//  (docs/02_rendszerterv.md 2.2; vizerzekelo.ino runCycle(), modem.cpp,
//   transport.cpp, service.cpp, sensors.cpp, measurement.cpp)
//
//  VE.ciklus(useDO, forgatokonyv) →
//    { lepesek, mezok, url, statusz, kimenet, zaro }
//      kimenet: "elkuldve" | "nem-mer" (kritikus akku) | "sikertelen" (nincs hálózat)
//      zaro:    magyarázat, ha nem ment el semmi
//
//  Egy lépés:
//    ido_s     – kb. ennyi ideig tart a valóságban (másodperc)
//    max_ms    – a lejátszás legfeljebb ennyi ideig tart (pl. 2 perc keresés)
//    tap       – mely alkatrészek kapnak áramot (kártya-azonosítók)
//    dolgozik  – melyik alkatrész „dolgozik” éppen (erősebb kiemelés)
//    hibas     – melyik alkatrésszel van baj (piros kiemelés)
//    aram      – mely vezetékeken folyik áram / jel
//    ikon      – a LED mátrix ikonja (status.h: ICON_…)
//    soros     – a soros monitorra kerülő sorok [szöveg, osztály]
//    mezok     – mely ThingSpeak mezők értéke ismert a lépés végére
//    uzenet    – ez a küldés lépése;  zaro – ennél a lépésnél dől el a kudarc
//
//  Az ido_s értékek a config.h időzítéseiből és becslésből jönnek –
//  a valódi doboznál a hálózatkeresés 10–60 s is lehet.
// =====================================================================
window.VE = window.VE || {};

(function () {
  const K = VE.konstansok;

  // A szimulált mérés értékei (példa – egy őszi nap egy dombvidéki folyón)
  VE.mintaMeres = {
    vizHo: 11.94, ph: 7.86, phFesz: 1.3542, ec: 412, zav: 37, do: 9.8,
    akku: 3.98, dobozHo: 18.3, dobozPara: 41, csq: 17, rssi: -62,
  };

  VE.forgatokonyvek = [
    { id: "ok", nev: "Minden rendben", ikon: "✔", leiras: "Egy átlagos negyedóra: felébred, mér, küld, visszaalszik." },
    { id: "akku-gyenge", nev: "Gyenge akku", ikon: "🪫", leiras: "Napok óta borult az ég, az akku 3,58 V. A doboz mér és küld, de figyelmeztet." },
    { id: "akku-kritikus", nev: "Kritikus akku", ikon: "⛔", leiras: "Az akku 3,42 V: a doboz nem mér és nem küld, hogy az akku ne károsodjon." },
    { id: "szivargas", nev: "Beázás", ikon: "💦", leiras: "86% a páratartalom a dobozban: valahol befolyik a víz." },
    { id: "vizhomero", nev: "Elszakadt a vízhőmérő", ikon: "🌡", leiras: "Nincs vízhőmérséklet – és figyeld, mi lesz a pH-val, az EC-vel és az oxigénnel!" },
    { id: "terero", nev: "Nincs térerő", ikon: "📵", leiras: "A modem 2 percig keresi a hálózatot, aztán feladja. Ez a mérés elveszik." },
    { id: "jumper", nev: "Bent maradt a jumper", ikon: "🔧", leiras: "Valaki a szerviz után elfelejtette kivenni a szerviz jumpert." },
    { id: "wifi", nev: "WiFi mód (iskola)", ikon: "📶", leiras: "Iskolai teszt: a modem helyett az Arduino saját WiFi-je küld (TRANSPORT_WIFI)." },
  ];

  // Energia + időzítő: mindig van áramuk, amíg süt a nap / van akku
  const ALAP = ["napelem", "tolto", "akku", "tpl", "oszto"];
  const ALAP_ARAM = ["v-napelem", "v-tolto-akku", "v-5v-tpl", "v-oszto"];
  const MODEM = ["kapcsolo", "modem", "szint", "antenna"];
  const MODEM_ARAM = ["v-vbat", "v-kapcs-modem"];

  const f = (x, t) => x.toFixed(t);                 // ahogy a soros monitor írja (pont)
  const h = (x, t) => x.toFixed(t).replace(".", ",");   // magyarul (vessző)

  VE.ciklus = function (useDO, fkId) {
    const F = VE.kepletek;
    const fk = fkId || "ok";
    const gsm = fk !== "wifi";
    const kuszob = gsm
      ? { gyenge: K.BATTERY_LOW_V_GSM, krit: K.BATTERY_CRITICAL_V_GSM }
      : { gyenge: K.BATTERY_LOW_V_WIFI, krit: K.BATTERY_CRITICAL_V_WIFI };

    // ---------- a mérés értékei ebben a forgatókönyvben ----------
    const M = Object.assign({}, VE.mintaMeres);
    if (fk === "akku-gyenge") M.akku = 3.58;
    if (fk === "akku-kritikus") M.akku = 3.42;
    if (fk === "szivargas") M.dobozPara = 86;
    const vizhoHiba = fk === "vizhomero";
    const kritikus = M.akku < kuszob.krit;
    // sensors.cpp: ha nincs vízhőmérséklet, 25 °C-kal számol (tComp)
    const tComp = vizhoHiba ? 25 : M.vizHo;
    const ph = vizhoHiba ? F.phFromVoltage(M.phFesz, tComp) : M.ph;
    const ec = vizhoHiba ? F.ecFromVoltage(F.ecFesz(M.ec, M.vizHo), tComp) : M.ec;
    const doMg = vizhoHiba ? F.doFromVoltage(F.doFesz(M.do, M.vizHo), tComp) : M.do;
    const dbm = gsm ? -113 + 2 * M.csq : M.rssi;   // modem.cpp: modemSignalDbm() / WiFi.RSSI()

    // measurement.cpp: FLAG_NAMES sorrendje
    const flags = [];
    if (M.dobozPara > K.BOX_HUMIDITY_ALARM) flags.push("SZIVARGAS");
    if (!kritikus && M.akku < kuszob.gyenge) flags.push("AKKU_GYENGE");
    if (vizhoHiba) flags.push("VIZHOMERO_HIBA");
    if (fk === "jumper") flags.push("SZERVIZ_JUMPER");
    const statusz = flags.length ? flags.join(" ") : "OK";
    const kimenet = kritikus ? "nem-mer" : fk === "terero" ? "sikertelen" : "elkuldve";

    // ---------- a ThingSpeak mezők (transport.cpp: buildThingSpeakPath) ----------
    const mezok = [
      { mezo: 1, nev: "Vízhőmérséklet", ertek: vizhoHiba ? null : f(M.vizHo, 2), egyseg: "°C", hianyMiert: "a vízhőmérő nem válaszolt – a hiányzó mező kimarad" },
      { mezo: 2, nev: "pH", ertek: f(ph, 2), egyseg: "" },
      { mezo: 3, nev: "Vezetőképesség", ertek: f(ec, 0), egyseg: "µS/cm" },
      { mezo: 4, nev: "Zavarosság", ertek: String(M.zav), egyseg: "NTU" },
      { mezo: 5, nev: "Oldott oxigén", ertek: useDO ? f(doMg, 2) : null, egyseg: "mg/l", hianyMiert: "nincs beépítve – a hiányzó mező egyszerűen kimarad" },
      { mezo: 6, nev: "Akkufeszültség", ertek: f(M.akku, 2), egyseg: "V" },
      { mezo: 7, nev: "Doboz páratartalom", ertek: String(M.dobozPara), egyseg: "%" },
      { mezo: 8, nev: gsm ? "Jelerősség" : "WiFi jelerősség", ertek: String(dbm), egyseg: "dBm" },
    ];
    let url = "http://api.thingspeak.com/update?api_key=ÍRÁSI_KULCS";
    mezok.forEach((m) => { if (m.ertek !== null) url += "&field" + m.mezo + "=" + m.ertek; });
    url += "&status=" + flags.join("%20") + (flags.length ? "" : "OK");

    // ---------- áram: mi van bekapcsolva? ----------
    const ARDUINO = ALAP.concat(["arduino", "bme280"], vizhoHiba ? [] : ["ds18b20"]);
    const ARDUINO_ARAM = ALAP_ARAM.concat(["v-usb"]);
    // a mérés alatt GSM módban a modem már a háttérben keresi a hálózatot
    const tapM = (extra) => ARDUINO.concat(gsm ? MODEM : [], extra || []);
    const aramM = (extra) => ARDUINO_ARAM.concat(gsm ? MODEM_ARAM.concat(["v-antenna"]) : [], extra || []);
    const MERES = { fazis: "Mérés", ikon: "MEASURE" };
    const L = [];

    // 1. alvás
    L.push({
      id: "alvas", fazis: "Alvás", rovid: "Alvás", ido_s: K.MERESI_IDOKOZ_PERC * 60, gyorsitott: true,
      cim: "Alvás – csak a TPL5110 ketyeg",
      leiras: "Az Arduino teljesen ki van kapcsolva, nincs rajta áram. Csak a TPL5110 időzítő számolja a perceket, kb. 35 nA fogyasztással. Nappal közben a napelem tölti az akkut.",
      miert: "Az Arduino „alvó” módban is több tíz mA-t fogyasztana. Így a 15 percből kb. 14 percen át gyakorlatilag nulla a fogyasztás. (A lejátszás ezt a részt felgyorsítja.)",
      tap: ALAP, dolgozik: ["tpl"], aram: ALAP_ARAM, ikon: "NONE",
      soros: [["— az Arduino ki van kapcsolva, a soros monitor néma —", "valasz"]],
    });

    // 2. ébredés (+ beragadt szerviz jumper)
    const banner = [
      ["", ""],
      ["=============================================", ""],
      ["  VÍZÉRZÉKELŐ DOBOZ  v" + K.FIRMWARE_VERSION, ""],
      ["  Adatküldés: " + (gsm ? "mobilhálózat (GSM/LTE)" : "WiFi"), ""],
      ["=============================================", ""],
    ];
    if (fk === "jumper") {
      banner.push(["FIGYELEM: a szerviz jumper bent maradt, a szerviz mód le van tiltva.", "hiba"],
        ["Vedd ki a jumpert, indítsd újra a dobozt, és utána tedd vissza.", "hiba"]);
    }
    L.push({
      id: "ebredes", fazis: "Indulás", rovid: "Ébredés", ido_s: 1.5,
      cim: fk === "jumper" ? "Ébredés – bent maradt a jumper!" : "Ébredés",
      leiras: fk === "jumper"
        ? "Letelt a 15 perc, az Arduino elindul. A D2 lábon a szerviz jumper be van dugva – de egy korábbi szerviz alkalom óta „zárolva” van: a doboz nem lép szerviz módba, csak figyelmeztet, és normálisan mér tovább."
        : "Letelt a 15 perc: a TPL5110 rákapcsolja az 5 V-ot az USB-kábelre. Az Arduino elindul, először minden kapcsolót KI állásba tesz, betölti a kalibrációt az EEPROM-ból, és megnézi a szerviz jumpert (D2).",
      miert: fk === "jumper"
        ? "Akkuvédelem: a szerviz menü 10 perc tétlenség után kilép. Ha a jumper bent felejtődik, zárolás nélkül a doboz minden ébredéskor 10 percre szerviz módba lépne, és lemerülne. Távolról a SZERVIZ_JUMPER jelzésből derül ki."
        : "Az Arduino minden ébredéskor „tiszta lappal” indul – semmire sem emlékszik az előző mérésből.",
      tap: ARDUINO.concat(["jumper"]), dolgozik: ["arduino"], hibas: fk === "jumper" ? ["jumper"] : [],
      aram: ARDUINO_ARAM.concat(["v-d2"]), ikon: "NONE", soros: banner,
    });

    // 3. akku ellenőrzés
    const kuszobSzoveg = h(kuszob.gyenge, 2) + " V / " + h(kuszob.krit, 2) + " V";
    if (kritikus) {
      L.push({
        id: "akku", fazis: "Indulás", rovid: "Akku", ido_s: 0.7 + K.STATUS_SHOW_MS / 1000, zaro: true,
        cim: "Akku ellenőrzés – kritikus!",
        leiras: "Az A3 lábon " + h(M.akku, 2) + " V-ot mér: a " + h(kuszob.krit, 2) + " V-os kritikus küszöb alatt. Az Arduino azonnal feladja: nem kapcsolja be a modemet, nem mér, nem küld. " + (K.STATUS_SHOW_MS / 1000).toString().replace(".", ",") + " másodpercig X-et mutat a LED mátrixon, aztán lekapcsol.",
        miert: "A Li-ion akkut károsítja a túl mély lemerülés. Ha a modem most adna (akár 2 A-es csúcsokkal), a feszültség tovább esne. Jobb kihagyni egy mérést, mint tönkretenni az akkut.",
        tap: ARDUINO, dolgozik: ["oszto", "arduino"], hibas: ["akku"], aram: ARDUINO_ARAM.concat(["v-a3"]), ikon: "ERROR", mezok: [],
        soros: [["AKKU KRITIKUS (" + f(M.akku, 2) + " V) – kihagyjuk a mérést, hogy az akku ne károsodjon.", "hiba"]],
      });
    } else {
      const gyenge = M.akku < kuszob.gyenge;
      L.push({
        id: "akku", fazis: "Indulás", rovid: "Akku", ido_s: 0.7,
        cim: gyenge ? "Akku ellenőrzés – gyenge" : "Akku ellenőrzés",
        leiras: gyenge
          ? "Az A3 lábon " + h(M.akku, 2) + " V-ot mér: a " + h(kuszob.gyenge, 2) + " V-os figyelmeztető küszöb alatt, de a " + h(kuszob.krit, 2) + " V-os kritikus felett. A doboz mér és küld, de az üzenetbe beteszi: AKKU_GYENGE."
          : "Az A3 lábon, a feszültségosztón át megméri az akku feszültségét: " + h(M.akku, 2) + " V – rendben van.",
        miert: gyenge
          ? "Távolról ebből látszik, hogy baj lesz: meg kell tisztítani a napelemet, vagy ritkábban kell mérni. Ha tovább merül, a következő lépcső a „nem mér, nem küld”."
          : "Ha " + h(kuszob.krit, 2) + " V alatt lenne, a doboz itt azonnal leállna – mérés és küldés nélkül –, hogy az akku ne merüljön le túlságosan. " + h(kuszob.gyenge, 2) + " V alatt mérne, de AKKU_GYENGE figyelmeztetést küldene." +
            (gsm ? "" : " (WiFi módban alacsonyabbak a küszöbök – " + kuszobSzoveg + " –, mert nincs modem, aminek legalább 3,4 V kell.)"),
        tap: ARDUINO, dolgozik: ["oszto", "arduino"], hibas: gyenge ? ["akku"] : [], aram: ARDUINO_ARAM.concat(["v-a3"]), ikon: "NONE",
        mezok: [6], soros: [],
      });
    }

    if (!kritikus) {
      // 4. a modem korai indítása (csak GSM)
      if (gsm) {
        L.push({
          id: "modem-be", fazis: "Indulás", rovid: "Modem be", ido_s: 5,
          cim: "A modem korai indítása",
          leiras: "Még mérés előtt az Arduino a D8 lábbal áramot ad a modemnek (közvetlenül az akkuról), majd a D9-cel „megnyomja” a bekapcsoló gombját (PWRKEY). Az „AT” kérdésre a modem „OK”-val jelzi, hogy él.",
          miert: "Korai indítás: amíg az Arduino mér, a modem a háttérben már keresi a hálózatot. Így rövidebb ideig van minden bekapcsolva.",
          tap: ARDUINO.concat(MODEM), dolgozik: ["kapcsolo", "modem"],
          aram: ARDUINO_ARAM.concat(MODEM_ARAM, ["v-d8", "v-d9", "v-d0", "v-d1", "v-uart-modem"]), ikon: "NONE",
          soros: [
            ["[modem] Táp bekapcsolása...", ""],
            [">> AT", "at"], [">> AT", "at"], [">> AT", "at"],
            ["[modem] PWRKEY megnyomása...", ""],
            [">> AT", "at"], ["OK", "valasz"],
            [">> ATE0", "at"], ["OK", "valasz"],
            [">> AT+CMEE=2", "at"], ["OK", "valasz"],
          ],
        });
      }

      // 5. vízhőmérséklet
      L.push(Object.assign({}, MERES, vizhoHiba ? {
        id: "vizho", rovid: "Vízhő", ido_s: 0.8,
        cim: "Vízhőmérséklet – nincs válasz!",
        leiras: "A D4 lábon nem jön válasz: elszakadt vagy kihúzódott a kábel. A könyvtár ilyenkor −127 °C-ot ad, amit a program nem fogad el (csak −10 és 50 °C között): VIZHOMERO_HIBA.",
        miert: "A vízhőmérséklet a pH, az EC és az oxigén kiszámolásához is kell. Ha hiányzik, a program 25 °C-kal számol – figyeld, mennyire elcsúsznak a következő értékek!",
        tap: tapM(), dolgozik: [], hibas: ["ds18b20"], aram: aramM(["v-d4"]), mezok: [1], soros: [],
      } : {
        id: "vizho", rovid: "Vízhő", ido_s: 0.8,
        cim: "Vízhőmérséklet",
        leiras: "Elsőként a vízhőmérő: a D4 lábon, egyetlen vezetéken (1-Wire) érkezik a digitális érték: " + h(M.vizHo, 2) + " °C.",
        miert: "Azért ez az első, mert a pH és a vezetőképesség kiszámolásához is kell: mindkettő függ a hőmérséklettől.",
        tap: tapM(), dolgozik: ["ds18b20"], aram: aramM(["v-d4"]), mezok: [1], soros: [],
      }));

      // 6. a doboz belseje
      const szivarog = M.dobozPara > K.BOX_HUMIDITY_ALARM;
      L.push(Object.assign({}, MERES, {
        id: "doboz", rovid: "Doboz", ido_s: 0.3,
        cim: szivarog ? "A doboz belseje – beázás!" : "A doboz belseje",
        leiras: szivarog
          ? "A BME280 " + M.dobozPara + "% páratartalmat mér – " + K.BOX_HUMIDITY_ALARM + "% fölött: valahol beázik! A doboz SZIVARGAS jelzést tesz az üzenetbe, és ugyanúgy mér tovább."
          : "A BME280 a Qwiic (I2C) kábelen megméri a doboz belsejét: " + h(M.dobozHo, 1) + " °C, " + M.dobozPara + "% páratartalom – nincs beázás.",
        miert: szivarog
          ? "Így távolról, még az elektronika tönkremenetele előtt kiderül a baj. Teendő: a tömítés és a tömszelencék ellenőrzése, szilikagél csere."
          : K.BOX_HUMIDITY_ALARM + "% fölött SZIVARGAS üzenet menne, még mielőtt a víz kárt tenne az elektronikában.",
        tap: tapM(), dolgozik: ["bme280"], hibas: szivarog ? ["bme280"] : [], aram: aramM(["v-qwiic"]), mezok: [7], soros: [],
      }));

      // 7. pH
      const hoMegj = (valodi, egyseg) => " (25 °C-kal számolva – valójában " + valodi + (egyseg ? " " + egyseg : "") + ")";
      L.push(Object.assign({}, MERES, {
        id: "ph", rovid: "pH", ido_s: (K.WARMUP_PH_MS + K.ADC_SAMPLES * K.ADC_SAMPLE_DELAY_MS) / 1000,
        cim: "pH mérés",
        leiras: "A D5 lábbal bekapcsolja a pH szenzor tápját, vár " + K.WARMUP_PH_MS / 1000 + " másodpercet (bemelegedés), majd " + K.ADC_SAMPLES + " mintát vesz az A0 lábon, és kikapcsolja. " + h(M.phFesz, 4) + " V → pH " + h(ph, 2) + (vizhoHiba ? hoMegj(h(M.ph, 2), "") : "") + ".",
        miert: vizhoHiba
          ? "A pH szonda érzékenysége az abszolút hőmérséklettel arányos. A program most 25 °C-ot feltételez a valódi " + h(M.vizHo, 1) + " °C helyett, ezért az érték kicsit elcsúszik – a pH-nál ez még kevés."
          : "Figyeld: az analóg szondák közül most CSAK a pH kap áramot. A víz vezeti az áramot, és a többi analóg szonda megzavarná ezt a nagyon érzékeny mérést. (A digitális vízhőmérő mindig kap áramot, de nem zavar.)",
        tap: tapM(["ph"]), dolgozik: ["ph"], aram: aramM(["v-d5", "v-a0", "v-k-ph"]), mezok: [2], soros: [],
      }));

      // 8. EC
      L.push(Object.assign({}, MERES, {
        id: "ec", rovid: "EC", ido_s: (K.WARMUP_EC_MS + K.ADC_SAMPLES * K.ADC_SAMPLE_DELAY_MS) / 1000,
        cim: "Vezetőképesség (EC)",
        leiras: "Most a D6-tal az EC szenzor kap áramot, a leválasztó modulon át. " + K.WARMUP_EC_MS / 1000 + " s bemelegedés, " + K.ADC_SAMPLES + " minta az A1-en → " + f(ec, 0) + " µS/cm (TDS ≈ " + f(ec * 0.5, 0) + " mg/l)" + (vizhoHiba ? hoMegj(M.ec, "µS/cm") : "") + ".",
        miert: vizhoHiba
          ? "A hideg víz rosszabbul vezet (kb. 2%-kal fokonként). A program ezt 25 °C-ra számolja át – de most nem tudja, hogy a víz " + h(M.vizHo, 1) + " °C-os, ezért nem javítja ki: " + f(ec, 0) + " µS/cm lesz " + M.ec + " helyett. Ez már nagy hiba!"
          : "Az EC szenzor váltakozó feszültséget ad a vízre. Ezért van leválasztva, és ezért kapcsoltuk már ki a pH szenzort.",
        tap: tapM(["levalaszto", "ec"]), dolgozik: ["ec", "levalaszto"],
        aram: aramM(["v-d6", "v-a1", "v-lev-tap", "v-lev-jel", "v-k-ec"]), mezok: [3], soros: [],
      }));

      // 9. zavarosság
      L.push(Object.assign({}, MERES, {
        id: "zavarossag", rovid: "Zavaros.", ido_s: (K.WARMUP_TURBIDITY_MS + K.ADC_SAMPLES * K.ADC_SAMPLE_DELAY_MS) / 1000,
        cim: "Zavarosság",
        leiras: "D7: bekapcsol a szenzor infravörös LED-je, " + K.WARMUP_TURBIDITY_MS / 1000 + " s múlva " + K.ADC_SAMPLES + " minta az A2-n → " + M.zav + " NTU.",
        miert: "Tiszta vízben kb. 4,2 V jön a szenzorból. Minél zavarosabb a víz, annál kevesebb fény jut át, annál kisebb a feszültség." + (vizhoHiba ? " (A zavarosság nem függ a hőmérséklettől – ez az érték most is jó.)" : ""),
        tap: tapM(["zavarossag"]), dolgozik: ["zavarossag"], aram: aramM(["v-d7", "v-a2", "v-k-zavarossag"]), mezok: [4], soros: [],
      }));

      // 10. oldott oxigén (opcionális)
      if (useDO) {
        L.push(Object.assign({}, MERES, {
          id: "do", rovid: "O₂", ido_s: (K.WARMUP_DO_MS + K.ADC_SAMPLES * K.ADC_SAMPLE_DELAY_MS) / 1000,
          cim: "Oldott oxigén",
          leiras: "D10: az oldott oxigén szonda " + K.WARMUP_DO_MS / 1000 + " s bemelegedés után " + K.ADC_SAMPLES + " mintát ad az A4-en → " + h(doMg, 1) + " mg/l" + (vizhoHiba ? hoMegj(h(M.do, 1), "mg/l") : "") + ".",
          miert: vizhoHiba
            ? "Az oxigén számolásához a program a telítési táblázatot a hőmérséklet szerint választja ki. 25 °C-on sokkal kevesebb oxigén fér el a vízben, mint " + h(M.vizHo, 0) + " °C-on – ezért most nagyon téved."
            : "A program a vízhőmérséklettel együtt számol: hideg vízben több oxigén oldódhat (0 °C-on 14,5 mg/l, 20 °C-on csak 9,1 mg/l).",
          tap: tapM(["do"]), dolgozik: ["do"], aram: aramM(["v-d10", "v-a4", "v-k-do"]), mezok: [5], soros: [],
        }));
      }

      // 11. eredmények (measurement.cpp: printMeasurement)
      const sor = (cimke, ertek) => [cimke + ertek, ""];
      L.push(Object.assign({}, MERES, {
        id: "eredmeny", rovid: "Számol", ido_s: 0.3,
        cim: "Eredmények",
        leiras: flags.length
          ? "Az Arduino kiírja a végleges értékeket, és összerakja az állapotot: " + statusz + ". A hibás vagy hiányzó érték nem megy el, minden más igen."
          : "Az Arduino kiírja a végleges értékeket, és összerakja az állapotot. Minden rendben, ezért az állapot: „OK”.",
        miert: flags.length
          ? "Az állapot szövegként utazik a ThingSpeak status mezőjében – a csatorna oldalán bárki elolvashatja, és így távolról is kiderül, mi a baj."
          : "Ha valamelyik szenzor értelmetlen jelet adna (pl. leesett a kábel), itt kerülne be egy hibaüzenet, például PH_HIBA – és a hibás érték nem menne el.",
        tap: tapM(), dolgozik: ["arduino"], hibas: vizhoHiba ? ["ds18b20"] : [], aram: aramM(),
        soros: [
          ["------------- MÉRÉSI EREDMÉNYEK -------------", ""],
          sor("Vízhőmérséklet:     ", vizhoHiba ? "--- (nincs adat)" : f(M.vizHo, 2) + " °C"),
          sor("pH:                 ", f(ph, 2) + " "),
          sor("  pH nyers feszültség:", f(M.phFesz, 4) + " V"),
          sor("Vezetőképesség (EC):", f(ec, 0) + " µS/cm"),
          sor("TDS (oldott anyag): ", f(ec * 0.5, 0) + " mg/l"),
          sor("Zavarosság:         ", M.zav + " NTU"),
          sor("Oldott oxigén:      ", useDO ? f(doMg, 2) + " mg/l" : "--- (nincs adat)"),
          sor("Akkufeszültség:     ", f(M.akku, 2) + " V"),
          sor("Doboz hőmérséklet:  ", f(M.dobozHo, 1) + " °C"),
          sor("Doboz páratartalom: ", M.dobozPara + " %"),
          ["Állapot:             " + statusz, flags.length ? "hiba" : "ok"],
          ["---------------------------------------------", ""],
        ],
      }));

      // 12–14. hálózat és küldés
      const KULDES = { fazis: "Küldés", ikon: "SEND" };
      if (gsm) {
        const kozos = [
          [">> AT+CPIN?", "at"], ["+CPIN: READY", "valasz"], ["OK", "valasz"],
          [">> AT+CGDCONT=1,\"IP\",\"internet\"", "at"], ["OK", "valasz"],
          ["[modem] Hálózat keresése...", ""],
          [">> AT+CEREG?", "at"], ["+CEREG: 0,2", "valasz"], ["OK", "valasz"],
          [">> AT+CREG?", "at"], ["+CREG: 0,2", "valasz"], ["OK", "valasz"],
        ];
        if (fk === "terero") {
          L.push(Object.assign({}, KULDES, {
            id: "halozat", rovid: "Hálózat", ido_s: K.MODEM_REG_TIMEOUT_MS / 1000, max_ms: 9000,
            cim: "Csatlakozás a mobilhálózatra – nincs hálózat!",
            leiras: "A SIM kártya rendben van, de a modem nem talál hálózatot: a válasz mindig „0,2” (keresi). Két másodpercenként újra megkérdezi, " + K.MODEM_REG_TIMEOUT_MS / 60000 + " percen át – aztán feladja.",
            miert: "Lehet, hogy elfordult vagy megsérült az antenna, vagy rossz a lefedettség. A 2 perces keresés sok energia: ha tartósan nincs térerő, az akku is fogyni kezd.",
            tap: tapM(), dolgozik: ["modem"], hibas: ["antenna"],
            aram: aramM(["v-d0", "v-d1", "v-uart-modem"]),
            soros: kozos.concat([
              [">> AT+CEREG?", "at"], ["+CEREG: 0,2", "valasz"], ["OK", "valasz"],
              [">> AT+CREG?", "at"], ["+CREG: 0,2", "valasz"], ["OK", "valasz"],
              ["… (2 másodpercenként újra, 2 percen át) …", "valasz"],
              ["[modem] HIBA: nem sikerült hálózatra csatlakozni (antenna? lefedettség?)", "hiba"],
            ]),
          }));
        } else {
          L.push(Object.assign({}, KULDES, {
            id: "halozat", rovid: "Hálózat", ido_s: 22,
            cim: "Csatlakozás a mobilhálózatra",
            leiras: "A modem ellenőrzi a SIM kártyát, beállítja a szolgáltató „internet-kapuját” (APN), és megvárja, hogy felcsatlakozzon az LTE hálózatra. Végül bekapcsolja az adatkapcsolatot.",
            miert: "Ez a ciklus leghosszabb része: a térerőtől függően 10–60 másodperc is lehet. A doboz legfeljebb " + K.MODEM_REG_TIMEOUT_MS / 60000 + " percig próbálkozik, utána feladja, és a következő ébredéskor újra próbálja.",
            tap: tapM(), dolgozik: ["modem", "antenna"], aram: aramM(["v-d0", "v-d1", "v-uart-modem"]),
            soros: kozos.concat([
              [">> AT+CEREG?", "at"], ["+CEREG: 0,1", "valasz"], ["OK", "valasz"],
              ["[modem] Hálózaton vagyunk, 14 mp alatt.", "ok"],
              [">> AT+CGACT=1,1", "at"], ["OK", "valasz"],
            ]),
          }));
          L.push(Object.assign({}, KULDES, {
            id: "jel", rovid: "Térerő", ido_s: 0.5,
            cim: "Térerő lekérdezése",
            leiras: "AT+CSQ: a modem " + M.csq + "-es értéket ad. Átszámolva: −113 + 2 × " + M.csq + " = " + dbm + " dBm. Ez is elmegy, a 8. mezőben.",
            miert: "Ebből távolról is látszik, ha romlik a vétel – például elfordult az antenna, vagy kinőtt egy lombos ág.",
            tap: tapM(), dolgozik: ["modem"], aram: aramM(["v-d0", "v-d1", "v-uart-modem"]), mezok: [8],
            soros: [[">> AT+CSQ", "at"], ["+CSQ: " + M.csq + ",99", "valasz"], ["OK", "valasz"]],
          }));
          L.push(Object.assign({}, KULDES, {
            id: "kuldes", rovid: "Küldés", ido_s: 4, uzenet: true,
            cim: "Az adatok elküldése",
            leiras: "A modem beépített HTTP kliensével egyetlen GET kérést küld a ThingSpeak szerverre – a mért értékek az URL-ben utaznak (lent látod). A szerver 200-as kóddal válaszol: megérkezett!",
            miert: "Titkosítatlan HTTP: egyszerűbb, és kevesebb energiát fogyaszt. Az adatok amúgy is nyilvánosak; az írási kulcsot viszont titokban tartjuk.",
            tap: tapM(["felho"]), dolgozik: ["modem", "felho"], aram: aramM(["v-d0", "v-d1", "v-uart-modem", "v-radio"]),
            soros: [
              [">> AT+HTTPTERM", "at"], ["ERROR", "valasz"],
              [">> AT+HTTPINIT", "at"], ["OK", "valasz"],
              [">> AT+HTTPPARA=\"URL\",\"" + url + "\"", "at"], ["OK", "valasz"],
              [">> AT+HTTPACTION=0", "at"], ["OK", "valasz"],
              ["+HTTPACTION: 0,200,2", "valasz"],
              [">> AT+HTTPTERM", "at"], ["OK", "valasz"],
              ["[GSM] HTTP válasz: 200", "ok"],
            ],
          }));
        }
        L.push({
          id: "modem-ki", fazis: "Befejezés", rovid: "Modem ki", ido_s: 3.5,
          cim: "A modem leállítása",
          leiras: "Szabályos leállítás: az AT+CPOF paranccsal a modem kijelentkezik a hálózatról. 3 másodperc múlva a D8 elveszi az áramát.",
          miert: "A modem a doboz egyik legnagyobb fogyasztója (átlagosan kb. 150 mA, becslés), ezért csak addig kap áramot, amíg tényleg szükség van rá.",
          tap: ARDUINO.concat(MODEM), dolgozik: ["modem", "kapcsolo"], hibas: fk === "terero" ? ["antenna"] : [],
          aram: ARDUINO_ARAM.concat(MODEM_ARAM, ["v-d0", "v-d1", "v-uart-modem", "v-d8"]), ikon: "SEND",
          soros: [["[modem] Leállítás...", ""], [">> AT+CPOF", "at"], ["OK", "valasz"]],
        });
      } else {
        // WiFi mód (transport.cpp, TRANSPORT_WIFI)
        L.push(Object.assign({}, KULDES, {
          id: "wifi", rovid: "WiFi", ido_s: 4,
          cim: "Csatlakozás az iskolai WiFi-hez",
          leiras: "Nincs modem és SIM: az Arduino saját WiFi chipje (ESP32-S3) csatlakozik a hálózathoz – a hálózat neve és jelszava a secrets.h-ban van. A térerőt (RSSI) is lekérdezi: " + dbm + " dBm, ez megy a 8. mezőbe.",
          miert: "Iskolai teszteléshez ideális: gyors, ingyenes, és nem kell hozzá SIM. Terepen viszont csak akkor jó, ha a folyóparton is van WiFi – a hatótáv kb. 50 m.",
          tap: ARDUINO, dolgozik: ["arduino"], aram: ARDUINO_ARAM.concat(["v-wifi"]), mezok: [8],
          soros: [["[WiFi] Csatlakozás: ISKOLA_WIFI", ""]],
        }));
        L.push(Object.assign({}, KULDES, {
          id: "kuldes", rovid: "Küldés", ido_s: 1.5, uzenet: true,
          cim: "Az adatok elküldése WiFi-n",
          leiras: "Az Arduino közvetlenül a szerverhez csatlakozik, és elküldi ugyanazt a GET kérést, mint a modem. A szerver válaszának első sora: „HTTP/1.1 200 OK” – megérkezett!",
          miert: "Ugyanaz az URL, mint mobilhálózaton – csak az út más. A küldés után a WiFi-t is lekapcsolja (WiFi.end), hogy ne fogyasszon.",
          tap: ARDUINO.concat(["felho"]), dolgozik: ["arduino", "felho"], aram: ARDUINO_ARAM.concat(["v-wifi"]),
          soros: [["[WiFi] Válasz: HTTP/1.1 200 OK", "ok"]],
        }));
      }

      // 15. siker vagy kudarc
      if (kimenet === "sikertelen") {
        L.push({
          id: "kesz", fazis: "Befejezés", rovid: "Hiba", ido_s: K.STATUS_SHOW_MS / 1000, zaro: true,
          cim: "Sikertelen küldés",
          leiras: "A LED mátrixon " + (K.STATUS_SHOW_MS / 1000).toString().replace(".", ",") + " másodpercig X látszik. A mérés elveszett: a doboz nem tárolja el, a következő ébredéskor egy új mérést próbál elküldeni.",
          miert: "Ezért ritkán hiányzó pontok lehetnek a grafikonon – ez nem baj. Ha sok hiányzik egymás után, ki kell menni ellenőrizni az antennát.",
          tap: ARDUINO, dolgozik: ["arduino"], hibas: ["antenna"], aram: ARDUINO_ARAM, ikon: "ERROR",
          soros: [[">>> Adatküldés SIKERTELEN", "hiba"]],
        });
      } else {
        L.push({
          id: "kesz", fazis: "Befejezés", rovid: "Siker", ido_s: K.STATUS_SHOW_MS / 1000,
          cim: "Siker!",
          leiras: "Az adatok megérkeztek" + (flags.length ? " – a status mezőben: " + statusz : "") + ". A LED mátrixon " + (K.STATUS_SHOW_MS / 1000).toString().replace(".", ",") + " másodpercig pipa látszik – ha valaki épp a doboznál áll, láthatja.",
          miert: flags.length
            ? "A pipa csak annyit jelent, hogy a küldés sikerült. Hogy a dobozzal minden rendben van-e, azt a status mező mondja meg."
            : "Hiba esetén itt X jelenne meg, és a soros monitoron „Adatküldés SIKERTELEN”. A következő ébredéskor a doboz újra próbálkozik.",
          tap: ARDUINO, dolgozik: ["arduino"], aram: ARDUINO_ARAM, ikon: "OK",
          soros: [[">>> Adatküldés SIKERES", "ok"]],
        });
      }
    }

    // 16. lekapcsolás
    L.push({
      id: "done", fazis: "Befejezés", rovid: "DONE", ido_s: 0.2,
      cim: "Lekapcsolás",
      leiras: "Az Arduino a D3 lábon jelez a TPL5110-nek („DONE”), ami azonnal elveszi az áramát. Kezdődik a következő " + K.MERESI_IDOKOZ_PERC + " perc alvás.",
      miert: kritikus
        ? "15 perc múlva újra próbálkozik. Ha közben süt a nap és feltöltődik az akku, újra mérni fog."
        : "Egy teljes ciklus tipikusan 40–90 másodperc – ebből a leghosszabb a hálózatra csatlakozás.",
      tap: ARDUINO, dolgozik: ["tpl", "arduino"], aram: ARDUINO_ARAM.concat(["v-d3"]), ikon: "NONE",
      soros: [],
    });

    const zaro = kimenet === "nem-mer"
      ? "✖ Nem ment el semmi: kritikus akkunál a doboz nem mér és nem küld. Ezért ez az állapot a ThingSpeaken nem is látszik – távolról csak annyi derül ki, hogy az AKKU_GYENGE üzenetek után elmaradnak az adatok."
      : kimenet === "sikertelen"
        ? "✖ Nem ment el: nem volt hálózat. A doboz nem tárolja el a mérést – a grafikonon ez a pont hiányozni fog."
        : "";
    return { lepesek: L, mezok, url, statusz, kimenet, zaro, gsm };
  };
})();

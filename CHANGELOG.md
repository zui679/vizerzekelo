# Változásnapló

A formátum: minden verziónál röviden, mi változott. Dátum: ÉÉÉÉ-HH-NN.

## [Nem kiadott]
### Interaktív bemutató weboldal (első változat)
- Új [weboldal/](weboldal/) mappa: böngészőben futó, build nélküli oldal
  ([terv](weboldal/TERV.md)). Fájlból megnyitva is működik, világos/sötét témával, mobilon is.
- **Felépítés:** kattintható belső ábra (alkatrészek, színkódolt vezetékek, Arduino lábak) és
  külső nézet (parti állomás, vízszint-csúszkával). Alkatrész-kártyák, rétegszűrő,
  lábkiosztás-táblázat, `USE_DO` kapcsoló.
- **Működés:** a mérési ciklus lejátszása lépésenként – mi kap éppen áramot, LED mátrix,
  soros monitor (a firmware kiírásaival), AT parancsok, az összeálló ThingSpeak üzenet.
- **Szenzorok:** 7 szimulátor (vízhő, pH, vezetőképesség, zavarosság, oldott oxigén, doboz
  páratartalma, akku) csúszkákkal és animált ábrával. Mindegyiknél végigkövethető a jel útja:
  víz → szenzor → feszültség → ADC (31 minta, nyesett átlag) → képlet → elküldött érték.
  pH kalibráló mini-játék (a 6,86-os puffer hibájával), és bemutató arról, miért kap egyszerre
  csak egy szenzor áramot.
- **Adatút szakasz (5. rész):** a doboztól a grafikonig – az út 6 állomása kattintható magyarázattal
  és „Küldj egy üzenetet!” animációval; adatküldési technológiák összevetése (hatótáv × fogyasztás);
  adatgrafikon mezőválasztóval, statisztikával és CSV letöltéssel (a `thingspeak_letoltes.py`
  formájában); a 11.6 adatelemzési feladatai. Amíg nincs ThingSpeak csatorna, szemléltető
  mintaadatokat mutat (és ezt kiírja); a csatorna számát a `weboldal/js/adatok/konstansok.js`-ben
  kell megadni (`VE.THINGSPEAK.csatorna`, csak olvasás).
- **Energia szakasz (4. rész):** „Elég-e a napelem?” – mérési időköz, GSM / WiFi, napelem (5/6/10 W),
  akku (1–4 cella), hónap és ködös napok beállítása; mutatók (egy mérés, napi fogyasztás, termelés,
  mérleg, tartalék napokban), a ciklus energiájának összetevői, a havi termelés és a fogyasztás
  grafikonja (táblázatos nézettel), az akku töltöttsége napokra lebontva egy ködös időszakban
  (AKKU_GYENGE és leállás jelölve), „Miért kell a TPL5110?” összevetés, napelem–töltő kvíz.
  A `tools/energia_kalkulator.py` 1:1-ben JavaScriptben (`weboldal/js/fizika/energia.js`), 14 új
  teszttel (összesen 58). A kalkulátor változásakor ezt is frissíteni kell.
- **Működés – áramfelvétel-grafikon:** a lejátszó alatt az akkuból felvett áram lépésenként
  (Arduino, szenzorok, modem / WiFi), mozgó kurzorral, „most” és „eddig” (mWh) kijelzéssel, a
  ciklus és a nap becsült energiájával. Kiderül például, hogy térerő nélkül a 2 perces keresés
  miatt kb. háromszor annyit fogyaszt a doboz. A számok a `tools/energia_kalkulator.py`
  becslései (`weboldal/js/adatok/konstansok.js`, `VE.energia`) – a kalkulátorral együtt frissítendők.
- **Működés – forgatókönyvek:** „Mi történjen ebben a negyedórában?” választó 8 esettel a firmware
  kódja alapján: minden rendben, gyenge akku, kritikus akku (nem mér, nem küld), beázás,
  elszakadt vízhőmérő (a pH / EC / O₂ 25 °C-kal számolva elcsúszik), nincs térerő (2 perc keresés,
  sikertelen küldés, a mérés elveszik), bent maradt szerviz jumper, WiFi mód. A hibás alkatrész az
  ábrán pirosan világít; az üzenet-panel mutatja, ha semmi sem ment el.
- **Drága vagy olcsó?** fül: terepi és oktatási szenzorok ugyanabban a vízben (DS18B20 ↔ NTC,
  ipari pH ↔ vöröskáposzta ↔ tesztcsík, DFRobot TDS ↔ két csavar, SEN0189 ↔ LED + LDR), a
  `firmware/tesztek/07–10` képleteivel, árakkal, és a pontosság–precizitás különbségével.
- A `sensors.cpp` és a `firmware/tesztek/07–10` képletei JavaScriptben
  (`weboldal/js/fizika/kepletek.js`), böngészőben futó tesztekkel
  (`weboldal/tesztek/kepletek.test.html`, 44 teszt).
- **Publikálás:** GitHub Pages a `main` ágról: <https://zui679.github.io/vizerzekelo/>. A gyökérben
  `.nojekyll` (a GitHub nem dolgozza fel Jekyll-lel a repót) és egy `index.html`, ami a
  gyökércímről a `weboldal/`-ra irányít.
- A számok a `config.h`-ból és a dokumentációból származnak (`weboldal/js/adatok/`); a
  `config.h`, a `sensors.cpp` vagy a 07–10 tesztprogramok változásakor a `konstansok.js`-t,
  illetve a `kepletek.js`-t is frissíteni kell.

### Tesztprogramok három lapra
- A 11 tesztprogram mostantól az **UNO R4 WiFi**, a **Nano 33 IoT** és a **Nano RP2040 Connect**
  lapon is fut: a program felismeri a lapot, és beállítja az ADC-t (14 bit / 5 V vagy
  12 bit / 3,3 V), az I2C buszt (Qwiic `Wire1` vagy `Wire`) és a WiFi könyvtárat (WiFiS3 / WiFiNINA).
- 01: a LED mátrix nélküli lapokon Morse-kódot villog a beépített LED.
- 08: a mérőbemenet A5 helyett A3 (a Nano RP2040 Connecten az A5 nem analóg bemenet).
- Bekötési figyelmeztetések a 3,3 V-os lapokhoz minden érintett programban.
- Lefordítva mind a négy célra (Nano RP2040 Connect: két fejlesztőkörnyezet); valódi lapon nem tesztelt.

### Dokumentáció
- Új [docs/13_vezerlok_osszehasonlitasa.md](docs/13_vezerlok_osszehasonlitasa.md): az UNO R4 WiFi,
  a Nano 33 IoT és a Nano RP2040 Connect összehasonlítása, fordítási próbával.
- Új [hardware/beszerzes.md](hardware/beszerzes.md): magyarországi beszerzési források az
  oktatási készlethez (HESTORE, Hanna Instruments, mindenitt.hu), termékkódokkal, árakkal
  (≈ 81 500 Ft, 4 csoport + tartalék). Megjegyzés a pH pufferről: a HESTORE 6,86-os pora
  ~0,15 pH eltérést okoz, mert a program 7,00-ra kalibrál.
- [hardware/beszerzes.md](hardware/beszerzes.md): a **terepi doboz** forrásai is (HESTORE,
  DigiKey HU, Hanna; mechanika villanyszerelési boltból), ≈ 146–171 ezer Ft DO szenzor nélkül.
  Az A7670E modem és megfelelő 5 V-os napelem nem kapható magyar boltban: a modem külföldről
  jön, a DFR0559 töltőhöz két 2,5 W-os, 5 V-os panel kerül párhuzamosan (az
  energiakalkulátor szerint 5 W egész évben elég).
- [hardware/beszerzes.md](hardware/beszerzes.md): itthon kapható modem az A7670E helyett: Waveshare
  SIM7600G-H 4G HAT (HESTORE, ≈ 46 700 Ft). A firmware átírás nélkül kezeli, de 5 V-os tápot kér
  (step-up modul az akkuról), és többet fogyaszt. Még nem próbáltuk ki; a nem ajánlott jelöltek
  (DFRobot TEL0124, LilyGO, csupasz modulok, SIM800L) indoklással.
- Új [hardware/beszerzes.xlsx](hardware/beszerzes.xlsx): a beszerzendő tételek táblázatban
  (oktatási készlet, terepi doboz, boltonkénti összesítő), linkekkel, kötelező / opcionális /
  alternatíva jelöléssel és a rendelés követésére szolgáló oszlopokkal.
- [hardware/beszerzes.md](hardware/beszerzes.md) T8: gyorsabb, itthoni beszerzés a DigiKey
  helyett (TDS-M és AS21-5V töltő a HESTORE-ból, Adafruit BME280 a MálnaPC-ből, SEN0189 az
  RS-ről, Hanna HI1230B terepi pH elektróda). A DFR0504 leválasztó a zavarás-próbáig
  elhalasztható; a TPL5110 itthon nem kapható. Az Excelben „A” típusú sorokként.

## [0.2.2] – 2026-11-15
### Javítások (átnézés alapján, 2. kör)
- **Akkuküszöbök:** GSM módban magasabbak (figyelmeztetés 3,65 V, kritikus 3,50 V), mert a
  modemnek legalább 3,4 V kell, és adás közben a feszültség beesik. Kiinduló értékek, hardveren hangolandók.
- **Modem kapcsoló:** lágy indítás (1 µF gate–source, 100 kΩ felhúzó, 10 kΩ soros), az
  1000 µF puffer az akku oldalára került – a bekapcsolási áramlökés ne indítsa újra az Arduinót.
  Számított értékek, hardveren még nem próbáltuk ki.
- **PWRKEY:** az Arduino 5 V-os lába nem mehet közvetlenül a modemre; NPN tranzisztoros meghajtás.
- **pH ↔ EC zavarás:** a terepi dobozba leválasztó modul (DFR0504) került a TDS/EC szenzorhoz;
  új „Zavarás-próba” lépés az összeszerelési útmutatóban.
- **Biztonság:** cellákat párhuzamosan kötni csak azonos feszültségen szabad.
- **Apróságok:** elavult verziószámok a README-kben, elírás a 10. fejezetben; az `AKKU_KRITIKUS`
  állapot leírása pontosítva (a doboz ilyenkor nem küld, ezért a ThingSpeaken nem jelenik meg).
- Alkatrészlista és költségbecslés frissítve (≈ 140–200 ezer Ft).

## [0.2.1] – 2026-11-15
### Javítások (átnézés alapján)
- **Napelem–töltő párosítás:** a dokumentáció 6 V-os panelt írt a DFRobot DFR0559 töltő mellé,
  ami 6,5 V fölött károsodhat. Új 4.1.1 pont a párosítás szabályával (a panel üresjárási
  feszültsége a töltő max. bemenete alatt), két ellenőrzött példapárral; alkatrészlista és
  bekötési terv javítva.
- **Szerviz mód felismerése:** az UNO R4 WiFi-n az `if (Serial)` mindig igaz, ezért az Enter-várakozás
  minden ébredéskor lefutott. A hamis feltétel törölve; `SERVICE_PROMPT_MS 0` = terepi beállítás
  (csak jumper). Telepítési ellenőrzőlista kiegészítve.
- **Szerviz menü időtúllépés:** `SERVICE_TIMEOUT_S` (10 perc) tétlenség után a menü kilép. A bent
  felejtett jumpert a doboz megjegyzi (EEPROM), nem lép újra szerviz módba, és új
  `SZERVIZ_JUMPER` állapotot küld. Időtúllépéskor félbehagyott kalibráció nem mentődik.
- **Kábelterv:** a TDS szonda gyári hossza 83 cm, a zavarosság szenzoré is rövid – a terv most
  hosszabbítással számol (módja leírva), a DS18B20-ból ≥ 3 m-es kell, a pH szonda nem toldható.

## [0.2.0] – 2026-11-15
### Oktatási szenzorok
- Új fejezet: `docs/12_oktatasi_szenzorok.md` – olcsó alternatívák tanuláshoz, kísérletezéshez,
  bemutatáshoz (NTC, PH-4502C, vöröskáposzta + színérzékelő, TDS klón, barkács EC elektróda,
  LED+LDR zavarosság, Secchi-korong, HC-SR04 vízszint, összehasonlító kísérlet).
- 5 új tesztprogram (07–11) a barkács / olcsó szenzorokhoz.
- Firmware: `PH_BOARD` beállítás (DFRobot V2 / PH-4502C gyári alapértékek); a pH kalibráció
  ellenőrzése panelfüggetlen lett (a pH 7 és 4 közti feszültségkülönbséget vizsgálja).
- Alkatrészlista: pH készletek szétválasztva (terepi Pro Kit / tanuló készlet), új
  „Oktatási / bemutató szenzorok” szakasz, frissített költségbecslés.

## [0.1.0] – 2026-11-15
### Első terv
- Projekt mappaszerkezet, teljes dokumentáció (`docs/`).
- Alkatrészlista és bekötési terv (`hardware/`).
- Fő firmware (`firmware/vizerzekelo/`): mérés, kalibráció EEPROM-ban,
  WiFi / GSM (SIMCom A76xx, SIM7600) adatküldés ThingSpeakre, szerviz menü,
  TPL5110 alapú energiatakarékos működés, LED mátrix állapotjelzés.
- 6 tesztprogram az alkatrészek egyenkénti kipróbálásához.
- Segédeszközök: energia kalkulátor, ThingSpeak adatletöltő.
- A firmware lefordul (arduino-cli, arduino:renesas_uno 1.6.0), **hardveren még nem tesztelt.**

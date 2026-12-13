# Beszerzési források

> **Állapot:** az oktatási készletet 2026. november 15-én, a terepi dobozt 2026. november 29-én
> ellenőriztük. Az árak és a készlet gyorsan változnak, ezért rendelés előtt mindig nézd meg a
> termékoldalt!
>
> A HESTORE **nettó** árakat mutat, ezeket 27 % áfával számoltuk át bruttóra (kerekítve).
> A szállítási díj sehol sincs benne.

> 📊 **Táblázatban is:** [beszerzes.xlsx](beszerzes.xlsx). Minden tétel benne van linkkel,
> darabszámmal és árral, boltonkénti összesítővel. A „Megrendelve” és a „Megérkezett” oszlopban
> követhető a rendelés.

A fájl két részből áll:

- **Iskolai (oktatási) készlet** (alább, 1–5. pont): az
  [alkatrészlista 8. pontja](alkatreszlista.md#8-oktatási--bemutató-szenzorok-opcionális) és a
  [12.8 fejezet](../docs/12_oktatasi_szenzorok.md#128-ajánlott-oktatási-készlet-csoportonként)
  tételei.
- **[Terepi doboz](#terepi-doboz)** (T1–T7. pont): az alkatrészlista 1–7. pontja.

## Összefoglaló: honnan mit?

| Bolt | Mit veszünk ott? | Kb. bruttó összeg |
|---|---|---|
| **[HESTORE](https://www.hestore.hu)** (magyar elektronikai webshop) | **minden elektronikai alkatrész**, pH panel és szonda, pH kalibráló porok, kézi TDS mérő | **≈ 65 500 Ft** (4 csoport + 1 tartalék készlet + közös eszközök) |
| **[Hanna Instruments Magyarország](https://hannainst.hu)** | pH szonda tárolóoldat; ajánlottan a 7,01 / 4,01 pH puffer is (lásd lent) | 4 300 – 13 000 Ft |
| **[mindenitt.hu](https://www.mindenitt.hu)** (Baja) | univerzális pH indikátorpapír 1–14 | ≈ 1 900 Ft |
| bármelyik bolt / drogéria | desztillált víz (5 l), vöröskáposzta 🙂 | ≈ 1 000 Ft |

A teljes készlet tehát **legfeljebb 3 webshopból** megvehető, és ebből a HESTORE adja a
tételek 90 %-át.

> **Tipp:** a HESTORE-ban az **5 db feletti ár** sokszor 20–40 %-kal olcsóbb. Ezért 4 csoport
> esetén is érdemes **5 készletet** venni: alig drágább, és lesz egy tartalék.

---

## 1. HESTORE: csoportonkénti készlet

Egy csoportnak egy-egy darab kell. Az ár az **5 db-os** egységár (bruttó).

| Alkatrész a listában | HESTORE termék | Ár / db | Megjegyzés |
|---|---|---|---|
| NTC vízálló szonda 10 kΩ, B3950 | [B3950-XH2.54-1M](https://www.hestore.hu/prod_10043571.html) | ≈ 350 Ft | 1 m kábel, XH2.54 csatlakozó: a végét le kell vágni, vagy jumper kábellel csatlakoztatni |
| DS18B20 vízálló hőmérő (összehasonlításhoz) | [DS18B20-1M](https://www.hestore.hu/prod_10035575.html) | ≈ 990 Ft | rozsdamentes hüvely, 1 m kábel. A terepi dobozhoz a [3 m-es változat](https://www.hestore.hu/prod_10051825.html) kell |
| TDS szenzor klón | [TDS-M](https://www.hestore.hu/prod_10041588.html) | ≈ 1 960 Ft | adatai (3,3–5,5 V, 0–2,3 V kimenet, 0–1000 ppm) megegyeznek a DFRobot SEN0244-ével. **A leírás nem írja, hogy a szonda benne van-e**, ezt rendelés előtt kérdezd meg! |
| TCS34725 színérzékelő | [TCS34725-RGB](https://www.hestore.hu/prod_10042169.html) | ≈ 1 950 Ft | I2C, 3,3–5 V. A leírás nem említ fehér LED-et, a fotón ellenőrizd (a káposztás méréshez kell megvilágítás) |
| HC-SR04 ultrahangos távolságmérő | [HC-SR04+](https://www.hestore.hu/prod_10048000.html) | ≈ 600 Ft | 3,3–5 V-os változat |
| „Water level sensor” panel | [WLD-75](https://www.hestore.hu/prod_10035547.html) | ≈ 200 Ft | analóg kimenet, 3–5 V |
| LDR (zavarosság barkácsváltozat) | [DS5-5528-LDR](https://www.hestore.hu/prod_10036399.html) (GL5528) | ≈ 55–90 Ft | 10 db felett olcsóbb; csoportonként 2 db |
| Próbapanel | [BB-102 (630/200)](https://www.hestore.hu/prod_10028527.html) | ≈ 1 630 Ft | a szokásos „830 pólusú” méret |
| Jumper kábel, apa–anya | [RC-40-20/MF](https://www.hestore.hu/prod_10035720.html) | ≈ 960 Ft | 40 eres szalag, a vezetékek széthúzhatók |
| Jumper kábel, apa–apa | [RC-40-20/MM](https://www.hestore.hu/prod_10035721.html) | ≈ 960 Ft | |
| | **Összesen / csoport** | **≈ 9 700 Ft** | |

## 2. HESTORE: osztályonként közös eszközök (1 db)

| Alkatrész a listában | HESTORE termék | Bruttó ár | Megjegyzés |
|---|---|---|---|
| PH-4502C panel | [EQV-PH-BRD](https://www.hestore.hu/prod_10047969.html) | ≈ 3 340 Ft | más néven árulják, de ugyanaz a panel: 5 V, analóg pH + hőmérséklet + digitális kimenet, offset és határérték trimmer |
| E-201-C pH szonda | [EQV-PH-E-201](https://www.hestore.hu/prod_10047971.html) | ≈ 4 630 Ft | BNC csatlakozó, külön kell megvenni a panelhez |
| pH 4,01 puffer (por) | [PH-TEST-401](https://www.hestore.hu/prod_10042230.html) | ≈ 320 Ft / tasak | 2 tasak |
| pH 6,86 puffer (por) | [PH-TEST-686](https://www.hestore.hu/prod_10042231.html) | ≈ 300 Ft / tasak | 2 tasak. **Figyelem: 6,86 és nem 7,00!** Lásd lent |
| Kézi TDS mérő „toll” | [TDS-3](https://www.hestore.hu/prod_10041853.html) | ≈ 2 550 Ft | TDS + hőmérséklet, 0–9990 ppm; jó referencia a TDS szenzor kalibrálásához is |
| Ellenállás-készlet | [RESISTOR-KIT-600](https://www.hestore.hu/prod_10052057.html) | ≈ 2 920 Ft | 30 érték × 20 db; benne van a 220 Ω, 1 kΩ, 4,7 kΩ, 10 kΩ, 470 kΩ is (a terepi dobozhoz is jó) |
| LED-ek | [RL-SET-LPSW](https://www.hestore.hu/prod_10036695.html) | ≈ 2 230 Ft | 15 LED (fehér, piros, sárga, zöld, kék), potméterek, nyomógombok. A színes LED-ekkel a zavarossági kísérlet is elvégezhető |
| | **Összesen** | **≈ 16 900 Ft** | |

## 3. Hanna Instruments Magyarország

| Tétel | Termék | Bruttó ár | Kell? |
|---|---|---|---|
| pH szonda tárolóoldat | [HI70300-012 GroLine, 120 ml](https://hannainst.hu/hu/product/elektrod-tarolooldat-groline-hi70300-012/termekek/oldatok-es-reagensek/elektrod-tarolo-oldatok) | 4 318 Ft | **igen**: az E-201-C szonda nem száradhat ki (a HESTORE-ban nincs ilyen) |
| pH 7,01 puffer | [HI7007-012 GroLine, 120 ml](https://hannainst.hu/hu/product/ph-kalibralo-oldat-groline-hi7007-012/termekek/oldatok-es-reagensek/kalibralo-oldatok) | 4 318 Ft | ajánlott (lásd lent) |
| pH 4,01 puffer | [HI7004-012 GroLine, 120 ml](https://hannainst.hu/hu/product/ph-kalibralo-oldat-groline-hi7004-012/termekek/oldatok-es-reagensek/kalibralo-oldatok) | 4 318 Ft | ajánlott (lásd lent) |
| EC kalibráló oldat 1413 µS/cm | [HI7031M, 230 ml](https://hannainst.hu/hu/product/termekek/oldatok-es-reagensek/kalibralo-oldatok/ec-kalibralo-oldat-hi7031m) | 9 176 Ft | nem kell: az oktatási készletnél a TDS-3 tollal is lehet kalibrálni. A terepi doboznál viszont kell |

### Melyik pH puffert vegyük?

A program (`firmware/vizerzekelo/sensors.cpp`) a kalibrálásnál **pH 7,00 és 4,00** pufferrel
számol. A HESTORE-ban csak **6,86-os** por van, és ha ezt „7-esnek” használjuk, a mért pH kb.
**0,15-tel eltér** (a szenzor meredeksége is kb. 5 %-kal hibás lesz).

- **A) Hanna 7,01 + 4,01 puffer** (≈ 8 600 Ft): pontosan illik a programhoz (0,01 eltérés). **Ezt ajánljuk.**
- **B) HESTORE 6,86 + 4,01 por** (≈ 1 200 Ft): sokkal olcsóbb, de vagy elfogadjuk a ~0,15 pH
  hibát (oktatási célra ez elég), vagy a programba be kell építeni, hogy a pufferek értéke
  beállítható legyen.

## 4. Egyéb

| Tétel | Forrás | Ár | Megjegyzés |
|---|---|---|---|
| Univerzális pH indikátorpapír 1–14 | [mindenitt.hu, 5 m tekercs](https://www.mindenitt.hu/ph-tesztcsik-5-meteres-tekercsben-ph-1-14-1265) | 1 890 Ft | más magyar forrásban 3 000–7 000 Ft (pl. vegyszerboltok, labor-webshopok) |
| Desztillált víz, 5 l | bármelyik szupermarket, drogéria, barkácsáruház | ≈ 500–1 000 Ft | |
| Rozsdamentes M3 / M4 csavarok (barkács EC elektróda) | barkácsáruház | ≈ 100 Ft / csoport | „A2” vagy „rozsdamentes” jelölésű, **nem horganyzott** |

## 5. Opcionális tételek

| Tétel | Forrás | Bruttó ár | Megjegyzés |
|---|---|---|---|
| DFRobot SEN0189 zavarosság szenzor (eredeti) | [RS Components Magyarország](https://hu.rs-online.com/web/p/arduino-kompatibilis-kartyak-es-keszletek/2163780) | ≈ 4 540 Ft | **SEN0189 klónt nem találtunk magyar boltban.** Csoportonként az LDR-es barkácsváltozat elég, ebből legfeljebb 1 db kell osztályonként. Az RS 15 000 Ft felett ingyen szállít. Az árat csak keresőből láttuk, a termékoldal nem volt elérhető |
| BME280 panel (doboz klíma) | [BME280-M](https://www.hestore.hu/prod_10039068.html) / [GY-BME280-3.3V](https://www.hestore.hu/prod_10047994.html) | ≈ 2 360 / 2 930 Ft | 3,3 V-os változatnál figyelj a bekötésre, lásd [12.7](../docs/12_oktatasi_szenzorok.md#127-doboz-klíma-és-bónusz-szenzorok) |
| DHT22 / DHT11 | [DHT22-M](https://www.hestore.hu/prod_10036812.html) / [DHT11](https://www.hestore.hu/prod_10035544.html) | ≈ 910 / 610 Ft | |
| Talajnedvesség-mérő modul | [SA-27](https://www.hestore.hu/prod_10035554.html) | ≈ 1 300 Ft | a leírásból nem derül ki, hogy rezisztív villa-e (a 08-as programhoz az kell); a két csavaros barkácsváltozat ingyen is megoldja |
| DS18B20, 3 m (terepi dobozhoz) | [DS18B20-3M](https://www.hestore.hu/prod_10051825.html) | ≈ 2 060 Ft | |
| Akvarisztikai O₂ csepp-teszt | akvarisztikai szaküzlet (pl. JBL ProAquaTest O2) | ≈ 5 000–8 000 Ft | magyar árat nem ellenőriztünk |

## Költségösszesítő (oktatási készlet)

| Tétel | Bruttó ár |
|---|---|
| 5 csoportos készlet (4 + 1 tartalék), HESTORE | ≈ 48 600 Ft |
| Közös eszközök, HESTORE | ≈ 16 900 Ft |
| Hanna: tárolóoldat + 7,01 és 4,01 puffer | ≈ 13 000 Ft |
| Indikátorpapír, desztillált víz | ≈ 3 000 Ft |
| **Összesen (szállítás nélkül)** | **≈ 81 500 Ft** |

*(Az Arduino UNO R4 WiFi lapok nincsenek benne, mert ezek az iskolában megvannak.)*

---

# Terepi doboz

## Összefoglaló: honnan mit?

| Bolt | Mit veszünk ott? | Kb. bruttó összeg |
|---|---|---|
| **[HESTORE](https://www.hestore.hu)** | akkuk, napelemek, apró alkatrészek, tömszelencék, kábel, antenna, szintillesztő, próbapanel | **≈ 50 500 Ft** |
| **[DigiKey Magyarország](https://www.digikey.hu)** | a DFRobot szenzorok, leválasztó, napelemes töltő, TPL5110 időzítő, Qwiic BME280, nyomáskiegyenlítő szelep | **≈ 58 000 Ft** (DO szenzor nélkül) |
| **[Hanna Instruments Magyarország](https://hannainst.hu)** | EC kalibráló oldat; pH puffer és tárolóoldat (ha az oktatási készlethez még nem vettétek) | 9 200 – 22 100 Ft |
| **külföldi webshop** (pl. a Waveshare saját boltja vagy AliExpress) | **A7670E LTE modem panel**: magyar boltban nem találtuk | ≈ 8 000 – 15 000 Ft (a [BOM](alkatreszlista.md) becslése) |
| villanyszerelési bolt, barkácsáruház | doboz, PVC cső, bilincsek, gégecső, szögvas, műgyanta, szilikon, szilikagél | ≈ 20 000 – 25 000 Ft |

**Mi hiányzik a magyar boltokból?**

- **A7670E modem:** sem a HESTORE, sem a DigiKey, sem a MálnaPC, sem a RPiBolt nem árul ilyet.
  Itthon kapható helyettesítő a HESTORE **Waveshare SIM7600G-H 4G HAT** panelje: a firmware
  átírás nélkül kezeli, de drágább, és 5 V-os tápot kér (lásd [T7](#t7-kommunikáció-modem-és-sim)).
  Ha a doboz **iskolai WiFi** hatótávolságán belül lesz, a modem el is hagyható (a firmware WiFi
  módban is küld).
- **Waveshare Solar Power Manager (C):** nem kapható Magyarországon, ezért a DFRobot DFR0559
  töltőt választottuk (lásd T3).
- **DFRobot pH Pro Kit (SEN0169-V2):** a DigiKey-nél most **nincs raktáron** (gyártói átfutás
  kb. 9 hét). Érdemes az RS Components magyar oldalán is megnézni (RS cikkszám: 216-3779), ezt
  automatikusan nem tudtuk ellenőrizni.

> **Sietős?** A DigiKey-tételek nagy része itthoni raktárból vagy helyettesítővel is megoldható,
> lásd [T8](#t8-gyorsabb-beszerzés-digikey-helyett).

> **Tipp:** a DigiKey **28 000 Ft felett ingyen szállít**, alatta 6 000 Ft a díj. UPS-szel a
> vámot és az áfát a DigiKey intézi, más futárnál átvételkor kell fizetni. A DigiKey nettó és
> bruttó árat is kiír, az alábbi táblázatokban a bruttó szerepel.

## T1. DigiKey: szenzorok

| BOM # | Alkatrész | DigiKey | Bruttó ár | Megjegyzés |
|---|---|---|---|---|
| 2.3 | pH Pro Kit V2 (ipari szonda + panel) | [SEN0169-V2](https://www.digikey.hu/hu/products/detail/dfrobot/SEN0169-V2/13166302) | ≈ 26 700 Ft | **most nincs raktáron**, lásd fent |
| 2.5 | TDS szenzor | [SEN0244](https://www.digikey.hu/hu/products/result?keywords=SEN0244) | ≈ 4 860 Ft | |
| 2.6 | Zavarosság szenzor | [SEN0189](https://www.digikey.hu/hu/products/result?keywords=SEN0189) | ≈ 4 080 Ft | |
| 2.7 | Oldott oxigén szenzor *(opcionális)* | [SEN0237-A](https://www.digikey.hu/hu/products/result?keywords=SEN0237) | ≈ 69 600 Ft | gyártói átfutás kb. 9 hét |
| 2.8 | BME280, Qwiic csatlakozóval | [SparkFun SEN-15440](https://www.digikey.hu/hu/products/result?keywords=SEN-15440) | ≈ 6 980 Ft | |
| 2.8 | Qwiic kábel | [Adafruit 4210](https://www.digikey.hu/hu/products/detail/adafruit-industries-llc/4210/10230021) | ≈ 310–390 Ft | 100 mm, JST SH 4 pólusú, Qwiic-kompatibilis |
| 2.9 | Leválasztó modul | [DFR0504](https://www.digikey.hu/hu/products/result?keywords=DFR0504) | ≈ 8 200 Ft | olcsóbb a BOM becslésénél |

## T2. HESTORE: szenzorok és vezérlés

| BOM # | Alkatrész | HESTORE | Bruttó ár | Megjegyzés |
|---|---|---|---|---|
| 2.1 | DS18B20, vízálló, 3 m | [DS18B20-3M](https://www.hestore.hu/prod_10051825.html) | ≈ 2 060 Ft / db | 2 db (1 tartalék) |
| 1.2, 4.8 | USB-A – USB-C kábel | [AK-300340-005-S](https://www.hestore.hu/prod_10049554.html) | ≈ 2 630 Ft / db | 0,5 m. 20–30 cm-es nincs, a fél méteres is elfér a dobozban. 2 db: programozáshoz és a TPL5110 → Arduino táphoz |
| 1.4 | Proto Shield UNO-hoz | [UNO-PROTO-BRD](https://www.hestore.hu/prod_10048105.html) | ≈ 670 Ft | |
| 3.2 | LTE antenna | [5G-ANT-CP01B](https://www.hestore.hu/prod_10048289.html) | ≈ 5 050 Ft | SMA apa, 2 m kábel, mágneses talp, 6 dBi. IP védettséget nem adnak meg. Ha a modem panelen IPEX (u.FL) aljzat van, kell egy [u.FL – SMA átalakító](https://www.hestore.hu/prod_10028776.html) is. Sok modem panelhez jár antenna, rendeléskor nézd meg! |
| 3.3 | Szintillesztő, 4 csatornás | [LS-BIDI-4](https://www.hestore.hu/prod_10036498.html) | ≈ 310 Ft / db | 2 db (1 tartalék) |

## T3. Energiaellátás

A [4.1.1 pont](../docs/04_energiaellatas.md#411-a-napelem-és-a-töltésvezérlő-párosítása--ezt-nem-szabad-elrontani)
szerint a DFR0559 töltőhöz **5 V-os** napelem kell. 5–10 W-os, 5 V-os panelt nem találtunk
magyar boltban, ezért **két 2,5 W-os panelt kötünk párhuzamosan** (5 W). Az
[energiakalkulátor](../tools/energia_kalkulator.py) szerint 5 W-tal és 2 × 3000 mAh-s akkuval
decemberben is marad többlet (+1,8 Wh/nap):

```bash
python3 tools/energia_kalkulator.py --napelem 5 --akku 6000
```

> ⚠️ **Mielőtt a panelt a töltőre kötöd,** napsütésben mérd meg multiméterrel az üresjárási
> feszültségét (Voc)! **6,5 V fölött a DFR0559 tönkremegy.** A boltban nem adják meg a Voc-ot.

| BOM # | Alkatrész | Bolt | Bruttó ár | Megjegyzés |
|---|---|---|---|---|
| 4.1 | Napelem 5 V, 2,5 W | HESTORE [PV150x130-5V/2.5W](https://www.hestore.hu/prod_10041679.html) | ≈ 4 520 Ft / db | **2 db**, párhuzamosan. Csak azonos típust köss párhuzamosan! |
| 4.2 | Napelemes töltő (DFR0559) | DigiKey [DFR0559](https://www.digikey.hu/hu/products/result?keywords=DFR0559) | ≈ 3 250 Ft | a DigiKey „EVAL BOARD FOR CN3065” néven listázza: a DFR0559 a CN3065 chipre épül |
| 4.3 | Li-ion cella 18650, **védett** | HESTORE [ICR18650-3000P](https://www.hestore.hu/prod_10044296.html) (Keeppower) | ≈ 5 960 Ft / db | **2 db**, 3000 mAh. Raktáron nem volt, 3 munkanapos szállítással rendelhető. A 3500 mAh-s Keeppower **nem védett**, az nem jó! |
| 4.4 | Akkutartó | HESTORE [1 X 18650 W](https://www.hestore.hu/prod_10037457.html) | ≈ 400 Ft / db | **2 db**, és a két tartót párhuzamosan kötjük. Párhuzamos bekötésű dupla tartót nem találtunk (a HESTORE dupla tartója soros!). **A védett cella kb. 2–3 mm-rel hosszabb**, előbb próbáld ki, hogy belefér-e |
| 4.5 | Biztosítéktartó | HESTORE [SI-HA127555](https://www.hestore.hu/prod_10023839.html) | ≈ 280 Ft | vezetékbe köthető, 5×20 mm-es üvegcsöves biztosítékhoz |
| 4.5 | Biztosíték 3 A, lomha | HESTORE [5X20-T-3A](https://www.hestore.hu/prod_10044388.html) | ≈ 120 Ft / db | 3 db (2 tartalék). Lomha („T”), hogy a modem bekapcsolási áramlökése ne égesse ki |
| 4.6 | TPL5110 időzítő | DigiKey [Adafruit 3435](https://www.digikey.hu/hu/products/detail/adafruit-industries-llc/3435/6817229) | ≈ 2 040 Ft | |
| 4.7 | USB-A aljzat panel | HESTORE [USB-A-EXP-F](https://www.hestore.hu/prod_10048083.html) | ≈ 240 Ft | |
| 4.9 | 470 kΩ ellenállás | HESTORE [RESISTOR-KIT-600](https://www.hestore.hu/prod_10052057.html) | – | az oktatási készlet ellenállás-készletéből (ebben van 1 kΩ, 4,7 kΩ, 10 kΩ, 100 kΩ, 470 kΩ is) |
| 4.10 | 100 nF kerámia kondenzátor | HESTORE [100nF/50V RM5](https://www.hestore.hu/prod_10044815.html) | ≈ 30–65 Ft / db | 5 db |
| 4.11 | 1000 µF / 10 V low-ESR | HESTORE [1000uF/10V LOW ESR](https://www.hestore.hu/prod_10028494.html) | ≈ 160 Ft / db | 2 db |

## T4. HESTORE: tápkapcsolók

| BOM # | Alkatrész | HESTORE | Bruttó ár | Megjegyzés |
|---|---|---|---|---|
| 5.1 | P-csatornás MOSFET | [AO3401](https://www.hestore.hu/prod_10038127.html) | ≈ 35 Ft / db (5+) | 8 db; −30 V, −4 A, 50 mΩ, SOT-23. **SOT-23 → DIP átalakító panelt a HESTORE-ban nem találtunk:** vagy közvetlenül a próbapanelre forrasztjuk (felnőtt), vagy máshol kell átalakítót venni |
| 5.2 | NPN tranzisztor | [BC547B](https://www.hestore.hu/prod_10041581.html) | ≈ 20 Ft / db (5+) | 9 db |
| 5.3 | Ellenállások (1 kΩ, 10 kΩ, 100 kΩ) | [RESISTOR-KIT-600](https://www.hestore.hu/prod_10052057.html) | – | az oktatási készletből |
| 5.3b | 1 µF kerámia kondenzátor | [1uF/50V RM2.5](https://www.hestore.hu/prod_10039904.html) | ≈ 180 Ft / db (5+) | 3 db |

## T5. Mechanika

| BOM # | Alkatrész | Bolt | Bruttó ár | Megjegyzés |
|---|---|---|---|---|
| 6.1 | Vízálló doboz | villanyszerelési bolt, pl. **Tracon MED25209T** (250 × 200 × 90 mm, ABS, IP67) | ≈ 6 100 Ft | árösszehasonlító oldalon láttuk. 200 × 150 × 100 mm-es IP67 dobozt webshopban nem találtunk; a kicsit nagyobb doboz jó, több hely jut az akkuknak |
| 6.2 | Tömszelence PG7 / PG9, IP67 | HESTORE [PG7-BK](https://www.hestore.hu/prod_10042103.html), [PG9-BK](https://www.hestore.hu/prod_10042105.html) | ≈ 135 / 205 Ft / db (5+) | 4 + 4 db. IP68-as PG7: [EG-7GY1](https://www.hestore.hu/prod_10031203.html) (≈ 340 Ft, 5+) |
| 6.3 | Nyomáskiegyenlítő szelep | DigiKey [Amphenol VENT-PS1YBK-N8001](https://www.digikey.hu/hu/products/result?keywords=VENT-PS1YBK-N8001) | ≈ 1 400 Ft | anyával. A menetméretet (M12) rendelés előtt az adatlapon ellenőrizd |
| 6.4 | Nedvességelnyelő | HESTORE [20-053-0012](https://www.hestore.hu/prod_10043336.html) | ≈ 170 Ft / db | agyag alapú, nem szilikagél, de ugyanúgy jó. „Utolsó darabok”, ha elfogy: színváltós szilikagél tasak barkácsáruházban vagy akvarisztikában |
| 6.6 | Távtartó-készlet M3 | HESTORE [DZ-M3-SET120](https://www.hestore.hu/prod_10041108.html) | ≈ 4 190 Ft | 120 db, dobozban |
| 6.10b | Árnyékolt kábel, 3 eres | HESTORE [LIYCY-3x0.25](https://www.hestore.hu/prod_10044262.html) | ≈ 720 Ft / m | méterre vágva, 3 m. Két erű bekötéshez is jó |
| 6.10b | Ragasztós zsugorcső | HESTORE [WRDCC120130001003KC1](https://www.hestore.hu/prod_10044458.html) | ≈ 1 040 Ft | 12/3 mm, 4:1 zsugorodás |
| 6.11 | GX12 csatlakozók *(opcionális)* | HESTORE [GX12-4P-M](https://www.hestore.hu/prod_10036815.html) + [GX12-4P-F](https://www.hestore.hu/prod_10041007.html) | ≈ 1 050 Ft / pár | 4 pár; 3 pólusú is van ([apa](https://www.hestore.hu/prod_10036814.html), [anya](https://www.hestore.hu/prod_10041006.html)) |
| 6.5, 6.7–6.10, 6.12–6.13 | szerelőlap, PVC cső, rozsdamentes bilincsek, szögvas, gégecső, lakat, tábla | barkácsáruház, villanyszerelési bolt | ≈ 15 000 Ft | a BOM becslése alapján |

## T6. Fogyóeszközök, vegyszerek

| BOM # | Tétel | Bolt | Bruttó ár | Megjegyzés |
|---|---|---|---|---|
| 7.1 | pH 7,01 és 4,01 puffer | Hanna [HI7007-012](https://hannainst.hu/hu/product/ph-kalibralo-oldat-groline-hi7007-012/termekek/oldatok-es-reagensek/kalibralo-oldatok) + [HI7004-012](https://hannainst.hu/hu/product/ph-kalibralo-oldat-groline-hi7004-012/termekek/oldatok-es-reagensek/kalibralo-oldatok) | 2 × 4 318 Ft | ugyanaz, mint az oktatási készletnél; ha már megvan, nem kell újra |
| 7.2 | EC kalibráló oldat 1413 µS/cm | Hanna [HI7031M, 230 ml](https://hannainst.hu/hu/product/termekek/oldatok-es-reagensek/kalibralo-oldatok/ec-kalibralo-oldat-hi7031m) | 9 176 Ft | a terepi TDS/EC szenzorhoz **kell** |
| 7.3 | Desztillált víz | szupermarket, drogéria | ≈ 500–1 000 Ft | |
| 7.4 | pH szonda tárolóoldat | Hanna [HI70300-012](https://hannainst.hu/hu/product/elektrod-tarolooldat-groline-hi70300-012/termekek/oldatok-es-reagensek/elektrod-tarolo-oldatok) | 4 318 Ft | a 3 mol/l KCl oldat helyett; ha az oktatási készlethez már megvan, közös lehet |
| 7.5 | Ólommentes forrasztóón | HESTORE [SN99C-1.0/0.014](https://www.hestore.hu/prod_10045020.html) | ≈ 1 120 Ft | 1 mm, 14 g |
| 7.6–7.7 | Kétkomponensű műgyanta, kültéri szilikon | barkácsáruház | ≈ 5 000 Ft | |

## T7. Kommunikáció: modem és SIM

| BOM # | Tétel | Hol? | Megjegyzés |
|---|---|---|---|
| 3.1 | A7670E alapú modem panel | külföldi webshop | **magyar boltban nincs.** Rendeléskor ellenőrizd: legyen VBAT bemenete és PWRKEY kivezetése ([bekotes.md](bekotes.md)), és nézd meg, milyen antennacsatlakozója van (IPEX vagy SMA), és jár-e hozzá antenna |
| 3.1 | *vagy:* Waveshare SIM7600G-H 4G HAT | HESTORE [SIM7600G-H-4G-HAT](https://www.hestore.hu/prod_10049483.html) | **≈ 46 700 Ft** (36 752 Ft nettó), raktáron. Magyarországon kapható helyettesítő, a feltételeit lásd lent |
| 3.4 | SIM kártya adatcsomaggal | bármelyik magyar mobilszolgáltató | kb. 10 MB/hó elég; a PIN kérést ki kell kapcsolni |

### Itthon kapható modem: Waveshare SIM7600G-H 4G HAT

Magyar boltban csak **SIM7600** alapú modem panelt találtunk, amelyet a firmware átírás nélkül
kezel. A program ugyanis a SIMCom A76xx / SIM7600 család HTTP parancsait használja (`AT+HTTPINIT`,
`AT+HTTPACTION`). A HESTORE-ban (2026. november 29.) ez kapható:

- **[SIM7600G-H-4G-HAT](https://www.hestore.hu/prod_10049483.html)** (Waveshare), ≈ 46 700 Ft,
  raktáron. LTE Cat-4, „globális” változat. A sávjai között ott vannak a magyar hálózatok
  sávjai is: B1, B3, B7, B8, B20, B28. Tartozékok: LTE antenna (150 mm), GNSS antenna és két
  U.FL → SMA átalakító, így a [T2](#t2-hestore-szenzorok-és-vezérlés) külső SMA antennája
  közvetlenül ráköthető.

Raspberry Pi-hez készült, de a Waveshare leírása Arduino UNO bekötést is ad: a panel TXD lába
a D0-ra, az RXD lába a D1-re megy (ez a firmware `Serial1` portja), és van egy PWR (bekapcsoló)
lába is. **Az A7670E-hez képest ezek a különbségek:**

| | A7670E panel (eredeti terv) | Waveshare SIM7600G-H 4G HAT |
|---|---|---|
| Ár | ≈ 8 000 – 15 000 Ft (külföldről) | ≈ 46 700 Ft (itthonról) |
| Táp | VBAT, közvetlenül az akkuról (3,4–4,2 V) | **5 V**, a panelen saját feszültségszabályzó. Az akkuról egy **5 V / 2 A-es feszültségnövelő** (step-up) modul kell, pl. HESTORE [XL3608-5V-M](https://www.hestore.hu/prod_10051659.html) (≈ 540 Ft). Ennek a **bemenetét** kapcsolja a meglévő P-FET-es modem kapcsoló. A DFR0559 töltő 5 V-os kimenete (1 A) **nem elég** a modemnek |
| Logikai szint | 1,8 V vagy 3,3 V, szintillesztő kell | a panelen 3,3 V / 5 V választható (jumper vagy forrasztható „VCCIO” pont, változattól függően). 5 V-ra állítva a szintillesztő elhagyható; **ellenőrizd a kapott panelen!** |
| Bekapcsolás | PWRKEY impulzus (D9 → NPN) | Az új változat **magától bekapcsol**, amikor tápot kap (a PWR és a 3V3 gyárilag össze van kötve). Mivel a tápját úgyis kapcsoljuk, a PWRKEY vezetéket nem kell bekötni |
| Indulási idő | néhány másodperc | **kb. 10–20 s.** Lehet, hogy a `config.h`-ban a `MODEM_BOOT_TIMEOUT_MS` értékét (20 s) növelni kell, ezt az első próbán derítsd ki |
| Energia | kisebb | a step-up és a panel szabályzója miatt több vész el, és a Cat-4 modem is többet fogyaszt. Becslésünk szerint a napi fogyasztás kb. 2 Wh-ról 3 Wh körülire nő: 5 W-os napelemmel decemberben a többlet kicsi (kb. +1 Wh/nap), és az akku kb. 6 napot bír ki napfény nélkül. **Mérd meg a valódi fogyasztást!** Ha kevés, a DFR0559-re legfeljebb 10 W (4 × 2,5 W) panel köthető |
| Méret | kicsi | 56 × 65 mm, elfér a dobozban |

> **Ezt a cserét még nem próbáltuk ki.** A firmware parancsai a SIM7600-zal is működnek, de a
> fenti bekötést (step-up, PWRKEY elhagyása, logikai szint) az első összeszereléskor
> próbapanelen ellenőrizni kell, és utána a [bekotes.md](bekotes.md)-be is be kell írni.

**Amit megnéztünk, de nem ajánlunk:**

| Modem | Hol? | Miért nem? |
|---|---|---|
| DFRobot TEL0124 (SIM7600 4G Arduino shield) | DigiKey HU, ≈ 28 400 Ft, 3 db | A DigiKey SIM7600CE-T-nek (kínai sávok) nevezi, a gyártói leírás SIM7600G-H-nak, ezért nem biztos, hogy a magyar sávokat tudja. Shieldként a D7/D8 lábakat is foglalja, a D8 pedig nálunk a modem kapcsolója |
| LilyGO T-SIM7600E-H | HESTORE, ≈ 55 500 Ft | ESP32 alapú panel modemmel, akkutartóval és napelemes töltővel. Az Arduinót is kiváltaná, de ehhez a firmware-t át kellene írni ESP32-re |
| SIMCom A7682E, A7602E-H, SIM7600E csupasz modulok | DigiKey HU, HESTORE | felületszerelt (SMD) modulok, saját nyomtatott áramkör kellene hozzájuk |
| SIM800L (2G) | HESTORE | más HTTP parancsokat használ (a firmware-t át kellene írni), és a 2G hálózat jövője bizonytalan |

## T8. Gyorsabb beszerzés: DigiKey helyett

A DigiKey tengerentúlról szállít. Ha gyorsabban kell, a DigiKey-tételek nagy része
**itthoni raktárból vagy itthon kapható helyettesítővel** is megoldható (2026. december 6-i
állapot). Az EU-s Botland is szóba jött, de ott a legtöbb DFRobot tétel épp nem kapható.

| DigiKey-tétel | Gyorsabb megoldás | Bolt | Bruttó ár | Mire figyelj? |
|---|---|---|---|---|
| TDS szenzor (SEN0244) | **TDS-M** (SEN0244-klón) | [HESTORE](https://www.hestore.hu/prod_10041588.html) | ≈ 2 270 Ft | ugyanaz a kapcsolás és képlet, a fő program kezeli. Kérdezd meg, hogy a szonda benne van-e! |
| Napelemes töltő (DFR0559) | **AS21-5V** | [HESTORE](https://www.hestore.hu/prod_10049002.html), > 150 db raktáron | ≈ 830 Ft | bemenet 4,5–8 V (az 5 V-os panelhez **nagyobb a tartalék**, mint a DFR0559 6,5 V-ja), töltés max. 1 A, 5 V / 1,2 A kimenet. **Nincs** benne MPPT és akku-hőmérsékletfigyelés, mélykisütés-védelmet nem írnak, ezért a **védett** cellák itt különösen fontosak |
| BME280 Qwiic (SparkFun SEN-15440) + kábel | **Adafruit 2652** (STEMMA QT, Qwiic-kompatibilis) + **A4399** kábel (50 mm) | [MálnaPC](https://malnapc.hu/a2652-bme280-i2c-or-spi-temperature-humidity-pressure-sensor) (4 db), [kábel](https://malnapc.hu/a4399-stemma-qt-qwiic-jst-sh-4-pin-cable-50mm) | ≈ 7 980 Ft | forrasztás nélkül a Qwiic aljzatba dugható. A bolti leírás nem említi a STEMMA QT aljzatot, a fotón nézd meg |
| | *vagy olcsóbban:* **BME280-M** + **SHR-4-CABLE** (JST SH 4 pólusú kábel) | HESTORE: [modul](https://www.hestore.hu/prod_10039068.html), [kábel](https://www.hestore.hu/prod_10049136.html) | ≈ 3 580 Ft | a kábel másik végét a modulra kell **forrasztani**, Qwiic sorrendben: GND, 3,3 V, SDA, SCL (fekete, piros, kék, sárga). A firmware a Qwiic buszt (`Wire1`, 3,3 V) használja |
| Zavarosság szenzor (SEN0189) | ugyanez | [RS Components HU](https://hu.rs-online.com/web/p/arduino-kompatibilis-kartyak-es-keszletek/2163780) | ≈ 4 540 Ft | itthon csak itt találtuk. Az RS 15 000 Ft felett ingyen szállít. A készletet automatikusan nem tudtuk ellenőrizni |
| Leválasztó modul (DFR0504) | **egyelőre elhagyható** | – | – | a program egyszerre csak egy szenzort kapcsol be. Először végezd el a [zavarás-próbát](../docs/07_osszeszereles.md) leválasztó nélkül, és csak akkor rendeld meg (DigiKey, RS), ha a pH érték az EC mérés közben elmászik |
| pH Pro Kit (SEN0169-V2) | **Hanna HI1230B** gélelektrolitos, PEI házas terepi elektróda (BNC) + a **PH-4502C** panel | [Hanna HU](https://hannainst.hu/hu/product/termekek/elektrodok/ph-elektrod-altalanos-hi1230b) + [HESTORE EQV-PH-BRD](https://www.hestore.hu/prod_10047969.html) | ≈ 63 150 + 3 420 Ft | a DigiKey-nél egyébként sincs raktáron. **Kétszer annyiba kerül**, de itthonról jön, és a Hanna terepi használatra ajánlja. A Hanna oldala készletet nem mutat, rendelés előtt kérdezz rá! A firmware-ben: `#define PH_BOARD PH_BOARD_PH4502C` |
| TPL5110 időzítő | **itthon nem találtuk** | – | – | Lehetőségek: (1) csak ezt rendeld a DigiKey-ről vagy az RS-től; a DigiKey-nél 28 000 Ft alatt 6 000 Ft a szállítás. (2) A HESTORE DS3231 óramodulja ([DS3231+AT24C32](https://www.hestore.hu/prod_10038042.html), ≈ 1 580 Ft) riasztásával is be lehet kapcsolni az Arduinót egy P-FET-en át, de ehhez **a kapcsolást és a firmware-t át kell tervezni**. (3) A teszteléshez nem kell: az első próbák USB-tápról mennek |
| Nyomáskiegyenlítő szelep | elhagyható (opcionális) | villanyszerelési bolt | – | kérdezz M12-es „légző szelepet” (membrános páraszellőzőt) |
| Oldott oxigén szenzor (SEN0237-A) | – | – | – | opcionális; itthoni forrást nem találtunk |

**Javasolt sorrend:** a HESTORE- és a MálnaPC-rendeléssel (és a zavarosság-szenzorral az
RS-ről) a doboz szinte teljesen megépíthető és USB-tápról kipróbálható. Közben jöhet a TPL5110,
és ha a zavarás-próba szerint kell, a leválasztó modul.

## Költségösszesítő (terepi doboz)

| Tétel | Bruttó ár |
|---|---|
| HESTORE | ≈ 50 500 Ft |
| DigiKey (DO szenzor nélkül) | ≈ 58 000 Ft |
| Hanna: EC oldat (+ pufferek és tárolóoldat, ha még nincsenek meg) | ≈ 9 200 – 22 100 Ft |
| Modem panel (külföldről, becslés) | ≈ 8 000 – 15 000 Ft |
| *vagy:* Waveshare SIM7600G-H 4G HAT + step-up (itthonról) | *≈ 47 200 Ft (a végösszeg kb. 32 000 – 39 000 Ft-tal nő)* |
| Doboz, mechanika és fogyóeszközök (villanyszerelési bolt, barkácsáruház) | ≈ 20 000 – 25 000 Ft |
| **Összesen (DO szenzor és Arduino nélkül, szállítás nélkül)** | **≈ 146 000 – 171 000 Ft** |
| + oldott oxigén szenzor (DigiKey) | + 69 600 Ft |
| Havi üzemeltetés (SIM) | 500 – 2 000 Ft/hó |

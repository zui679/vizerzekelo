// =====================================================================
//  A firmware beállításaiból (firmware/vizerzekelo/config.h) átvett számok.
//  HA A config.h VÁLTOZIK, EZT IS FRISSÍTENI KELL!
//  (A forrás sorát mindenhol megjegyzésben jelöljük.)
// =====================================================================
window.VE = window.VE || {};

VE.konstansok = {
  FIRMWARE_VERSION: "0.2.2",           // config.h: FIRMWARE_VERSION

  // 4. Mérési beállítások
  WARMUP_PH_MS: 5000,                  // config.h: WARMUP_PH_MS
  WARMUP_EC_MS: 2000,                  // config.h: WARMUP_EC_MS
  WARMUP_TURBIDITY_MS: 1000,           // config.h: WARMUP_TURBIDITY_MS
  WARMUP_DO_MS: 3000,                  // config.h: WARMUP_DO_MS
  ADC_SAMPLES: 31,                     // config.h: ADC_SAMPLES
  ADC_SAMPLE_DELAY_MS: 20,             // config.h: ADC_SAMPLE_DELAY_MS
  ADC_RESOLUTION_BITS: 14,             // config.h: ADC_RESOLUTION_BITS
  ADC_VREF: 5.0,                       // config.h: ADC_VREF

  // 5. Akku és doboz (GSM mód)
  BATTERY_DIVIDER_RATIO: 2.0,          // config.h: BATTERY_DIVIDER_RATIO
  BATTERY_LOW_V_GSM: 3.65,             // config.h: BATTERY_LOW_V (GSM)
  BATTERY_CRITICAL_V_GSM: 3.50,        // config.h: BATTERY_CRITICAL_V (GSM)
  BATTERY_LOW_V_WIFI: 3.50,            // config.h: BATTERY_LOW_V (WiFi)
  BATTERY_CRITICAL_V_WIFI: 3.30,       // config.h: BATTERY_CRITICAL_V (WiFi)
  BOX_HUMIDITY_ALARM: 80,              // config.h: BOX_HUMIDITY_ALARM

  // 6. Időzítés
  MERESI_IDOKOZ_PERC: 15,              // TPL5110 trimmer (FALLBACK_INTERVAL_S = 900)
  STATUS_SHOW_MS: 1500,                // config.h: STATUS_SHOW_MS

  // 7. Modem
  MODEM_PWRKEY_PULSE_MS: 1200,         // config.h: MODEM_PWRKEY_PULSE_MS
  MODEM_REG_TIMEOUT_MS: 120000,        // config.h: MODEM_REG_TIMEOUT_MS
  MODEM_EARLY_START: true,             // config.h: MODEM_EARLY_START
};

// Becsült áramfelvételek – tools/energia_kalkulator.py és hardware/bekotes.md 3. pont.
// HA A KALKULÁTOR VÁLTOZIK, EZT IS FRISSÍTENI KELL!  (Mind becslés: a dobozt még nem mértük meg.)
VE.energia = {
  ARDUINO_V: 5.0, ARDUINO_MA: 90,      // energia_kalkulator.py: ARDUINO_V, ARDUINO_MA (WiFi rádió nélkül)
  HATASFOK_5V: 0.85,                   // HATASFOK_5V: akku → 5 V átalakítás
  AKKU_V: 3.7,                         // AKKU_V
  MODEM_MA: 150,                       // MODEM_MA: átlag csatlakozás + küldés alatt (csúcsban 2 A!)
  WIFI_MA: 80,                         // WiFi módban a rádió kb. +80 mA az 5 V-on
  ALVO_MA: 0.3,                        // ALVO_MA: töltésvezérlő, osztó, TPL5110
  // szenzorok az 5 V-os ágon (bekotes.md, „Terhelés” oszlop)
  SZENZOR_MA: { ph: 10, ec: 5, zavarossag: 40, do: 5 },
  MERES_NAPONTA: 96,                   // 15 percenként
};

// A ThingSpeak csatorna (csak OLVASÁSRA). Ha elkészült, ide kell írni a számát, pl. csatorna: 1234567.
// Nyilvános csatornához olvasó kulcs nem kell. Az ÍRÁSI kulcs SOHA nem kerülhet ide!
VE.THINGSPEAK = { csatorna: null, olvasoKulcs: null };

// A projekt tárhelye – a kártyák és a „Tovább” rész linkjei ide mutatnak.
VE.REPO_URL = "https://github.com/zui679/vizerzekelo/blob/main/";
VE.repoLink = function (utvonal) { return VE.REPO_URL + utvonal; };

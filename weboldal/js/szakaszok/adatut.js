// =====================================================================
//  5. rész: ADATÚT – a folyóparttól a grafikonig
//  Forrás: docs/05_kommunikacio.md, docs/11_oktatasi_segedlet.md (11.6)
//  Élő adatok: ha a konstansok.js-ben (VE.THINGSPEAK.csatorna) meg van adva
//  egy NYILVÁNOS csatorna száma, onnan olvas (csak olvasás!); különben, vagy
//  hálózati hiba esetén szemléltető mintaadatokat mutat – és ezt ki is írja.
// =====================================================================
window.VE = window.VE || {};

(function () {
  const el = (t, a, g) => VE.el(t, a, g);
  const S = (t, a, g) => VE.svg(t, a, g);
  const sz = (x, t) => VE.szam(x, t);
  const dom = {};

  // ---------- tooltip (közös stílus az Energia szakasszal: .e-tipp) ----------
  let tipp = null;
  function tippMutat(ev, sorok) {
    if (!tipp) { tipp = el("div", { class: "e-tipp", role: "tooltip" }); document.body.appendChild(tipp); }
    tipp.replaceChildren(...sorok.map((s, i) => el(i === 0 ? "strong" : "div", { text: s })));
    tipp.hidden = false;
    const x = Math.min(window.innerWidth - tipp.offsetWidth - 8, ev.clientX + 14);
    const y = ev.clientY - tipp.offsetHeight - 12;
    tipp.style.left = Math.max(8, x) + "px";
    tipp.style.top = (y < 8 ? ev.clientY + 18 : y) + "px";
  }
  const tippEl = () => { if (tipp) tipp.hidden = true; };

  // =====================================================================
  //  1. AZ ÚT: doboz → modem → bázisállomás → internet → ThingSpeak → böngésző
  // =====================================================================
  const URL_MINTA = "http://api.thingspeak.com/update?api_key=ÍRÁSI_KULCS&field1=11.94&field2=7.86&field3=412&field4=37&field6=3.98&field7=41&field8=-79&status=OK";
  const ALLOMASOK = [
    {
      id: "doboz", ikon: "📦", nev: "A doboz", al: "összerakja az üzenetet",
      szoveg: [
        "Az Arduino egyetlen HTTP GET kérést készít: a mért értékek az URL-ben utaznak (field1–field8), az állapot a status mezőben.",
        "A hiányzó vagy hibás érték mezője egyszerűen kimarad – pl. itt a field5, mert nincs oxigénszenzor.",
      ],
      kod: URL_MINTA,
    },
    {
      id: "modem", ikon: "📡", nev: "LTE modem", al: "AT parancsokkal",
      szoveg: [
        "Az Arduino szöveges „AT parancsokkal” beszélget a modemmel: AT+CPIN? (rendben a SIM?), AT+CEREG? (fent vagyunk a hálózaton?), AT+CSQ (milyen erős a jel?), AT+HTTPACTION=0 (küldd el!).",
        "Jelerősség: dBm = −113 + 2 × CSQ. 10 alatt gyenge (antennát magasabbra!), 15–19 jó, 20 fölött kiváló.",
      ],
      tabla: [["CSQ", "dBm", "Minőség"], ["< 10", "< −93", "gyenge"], ["10–14", "−93…−85", "elfogadható"], ["15–19", "−83…−75", "jó"], ["≥ 20", "> −73", "kiváló"]],
    },
    {
      id: "torony", ikon: "🗼", nev: "Bázisállomás", al: "a mobilszolgáltató",
      szoveg: [
        "A SIM kártya és az APN (a szolgáltató „internet-kapuja”) engedi be a modemet a mobilhálózatba.",
        "Egy üzenet a kapcsolatfelépítéssel együtt kb. 1–2 kB. Napi 96 üzenet × 30 nap ≈ 3–6 MB havonta – a legkisebb adatcsomag is bőven elég.",
        "Feltöltőkártyánál figyelni kell, hogy ne járjon le – egy naptári emlékeztető sokat segít.",
      ],
    },
    {
      id: "internet", ikon: "🌐", nev: "Internet", al: "titkosítás nélkül",
      szoveg: [
        "Sima HTTP, nem HTTPS: egyszerűbb, egy AT paranccsal megoldható, és kevesebb energiát fogyaszt.",
        "Az adatok amúgy is nyilvánosak. Az írási (Write API) kulcs legrosszabb esetben hamis adatok beírására jó – ezért titokban tartjuk, és ha kiszivárogna, egy kattintással újragenerálható.",
      ],
    },
    {
      id: "felho", ikon: "☁", nev: "ThingSpeak", al: "tárol és rajzol",
      szoveg: [
        "Ingyenes adatgyűjtő szolgáltatás: tárolja a méréseket, és nyilvános grafikonokat rajzol belőlük. 8 adatmező + 1 állapotmező csatornánként.",
        "Időbélyeget a doboz nem küld: a ThingSpeak a beérkezés idejét rögzíti, UTC-ben – nyáron 2, télen 1 órával kevesebbet mutat, mint a magyar óra.",
        "Korlát: legfeljebb 15 másodpercenként egy üzenet, évi kb. 3 millió – nekünk kb. 35 000 kell.",
      ],
    },
    {
      id: "bongeszo", ikon: "💻", nev: "Te", al: "grafikon, CSV",
      szoveg: [
        "A nyilvános csatorna oldalán bárki láthatja a grafikonokat – diákok, szülők, a falu lakói.",
        "Az adatok CSV-ben letölthetők (a csatorna oldaláról, vagy a tools/thingspeak_letoltes.py programmal), és táblázatkezelőben elemezhetők – lent ki is próbálhatod.",
      ],
    },
  ];

  function utRajz() {
    const W = 760, H = 150, Y = 62;
    const lepes = (W - 160) / (ALLOMASOK.length - 1);
    const X = (i) => 80 + i * lepes;
    const svg = S("svg", { viewBox: "0 0 " + W + " " + H, class: "e-svg szeles ut-svg", role: "group", "aria-label": "Az adatok útja a doboztól a grafikonig" });
    // a vonalak: drót, rádió, internet
    svg.appendChild(S("path", { d: "M" + X(0) + " " + Y + " H" + X(1), class: "ut-vonal" }));
    svg.appendChild(S("path", { d: "M" + X(1) + " " + Y + " H" + X(2), class: "ut-vonal radio" }));
    svg.appendChild(S("path", { d: "M" + X(2) + " " + Y + " H" + X(5), class: "ut-vonal" }));
    svg.appendChild(S("text", { x: (X(1) + X(2)) / 2, y: Y - 14, "text-anchor": "middle", class: "e-felirat", text: "rádió (LTE)" }));
    const csomag = S("g", { class: "ut-csomag", visibility: "hidden" }, [
      S("rect", { x: -16, y: -10, width: 32, height: 20, rx: 5 }),
      S("text", { x: 0, y: 4, "text-anchor": "middle", text: "1 kB" }),
    ]);
    const gombok = [];
    ALLOMASOK.forEach((a, i) => {
      const g = S("g", { class: "ut-allomas", tabindex: 0, role: "button", "aria-label": a.nev + ": " + a.al, transform: "translate(" + X(i) + " " + Y + ")" }, [
        S("circle", { r: 26, class: "ut-kor" }),
        S("text", { y: 9, "text-anchor": "middle", class: "ut-ikon", text: a.ikon }),
        S("text", { y: 48, "text-anchor": "middle", class: "e-felirat vastag", text: a.nev }),
        S("text", { y: 63, "text-anchor": "middle", class: "e-felirat", text: a.al }),
      ]);
      g.addEventListener("click", () => valaszt(i));
      g.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); valaszt(i); } });
      gombok.push(g);
      svg.appendChild(g);
    });
    svg.appendChild(csomag);

    const info = el("div", { class: "ut-info", "aria-live": "polite" });
    function valaszt(i) {
      gombok.forEach((g, j) => g.classList.toggle("kivalasztott", i === j));
      const a = ALLOMASOK[i];
      info.replaceChildren(...[
        el("h4", { text: (i + 1) + ". " + a.nev }),
        ...a.szoveg.map((s) => el("p", { text: s })),
        a.kod ? el("code", { class: "url ut-kod", text: a.kod }) : null,
        a.tabla ? el("table", { class: "kis-tabla" }, [
          el("thead", null, el("tr", null, a.tabla[0].map((s) => el("th", { text: s })))),
          el("tbody", null, a.tabla.slice(1).map((r) => el("tr", null, r.map((s) => el("td", { text: s }))))),
        ]) : null,
      ].filter(Boolean));
    }

    // „Küldj egy üzenetet!” – a csomag végigmegy az úton, közben minden állomás kigyullad
    let fut = false;
    function kuld() {
      if (fut) return;
      if (VE.kevesMozgas()) { valaszt(ALLOMASOK.length - 1); return; }
      fut = true;
      csomag.setAttribute("visibility", "visible");
      const hossz = 4200, kezdet = performance.now();
      function lep(most) {
        const t = Math.min(1, (most - kezdet) / hossz);
        const x = X(0) + t * (X(ALLOMASOK.length - 1) - X(0));
        csomag.setAttribute("transform", "translate(" + x + " " + (Y - 40) + ")");
        const i = Math.min(ALLOMASOK.length - 1, Math.round((x - X(0)) / lepes));
        if (!gombok[i].classList.contains("kivalasztott")) valaszt(i);
        if (t < 1) requestAnimationFrame(lep);
        else { fut = false; setTimeout(() => csomag.setAttribute("visibility", "hidden"), 600); }
      }
      requestAnimationFrame(lep);
    }

    dom.ut.replaceChildren(
      el("div", { class: "ut-fej" }, [
        el("h3", { text: "Az út – kattints egy állomásra!" }),
        el("button", { type: "button", class: "gomb elsodleges", text: "✉ Küldj egy üzenetet!", onclick: kuld }),
      ]),
      el("div", { class: "e-gorget" }, svg),
      info
    );
    valaszt(0);
  }

  // =====================================================================
  //  2. TECHNOLÓGIÁK – hatótáv × fogyasztás (docs/05 5.1 táblázata)
  // =====================================================================
  const TECH = [
    { id: "wifi", nev: "WiFi", x: 0, y: 1, hatotav: "~50 m", fogy: "közepes", koltseg: "ingyenes", megj: "csak ha van WiFi a közelben – iskolai teszteléshez ideális" },
    { id: "2g", nev: "2G GSM (SIM800L)", x: 1, y: 2, hatotav: "km-ek", fogy: "nagy csúcsáram (2 A)", koltseg: "olcsó modul", megj: "a 2G hálózatokat fokozatosan lekapcsolják – hosszú távra kockázatos", kivezetes: true },
    { id: "lte", nev: "LTE Cat-1 (A7670E)", x: 1, y: 1, hatotav: "km-ek", fogy: "közepes", koltseg: "modul ~8–15 e Ft + SIM", megj: "a választott megoldás – sima adatos SIM-mel működik", valasztott: true },
    { id: "ltem", nev: "LTE-M / NB-IoT", x: 1, y: 0, hatotav: "km-ek", fogy: "nagyon kicsi", koltseg: "olcsó modul, de IoT SIM kell", megj: "jó továbbfejlesztési irány, ha elérhető IoT SIM" },
    { id: "lora", nev: "LoRaWAN", x: 2, y: 0, hatotav: "2–15 km", fogy: "nagyon kicsi", koltseg: "olcsó, nincs havidíj", megj: "csak ha van a közelben átjáró (pl. The Things Network)" },
  ];
  function techRajz() {
    const W = 760, H = 300, B = 120, J = 30, F = 20, A = 50;
    const X = (i) => B + (i + 0.5) * (W - B - J) / 3;
    const Y = (j) => F + (2 - j + 0.5) * (H - A - F) / 3;
    const svg = S("svg", { viewBox: "0 0 " + W + " " + H, class: "e-svg szeles", role: "group", "aria-label": "Adatküldési technológiák hatótáv és fogyasztás szerint" });
    ["~50 m", "km-ek", "2–15 km"].forEach((s, i) => svg.appendChild(S("text", { x: X(i), y: H - A + 20, "text-anchor": "middle", class: "e-felirat vastag", text: s })));
    svg.appendChild(S("text", { x: (B + W - J) / 2, y: H - 8, "text-anchor": "middle", class: "e-felirat", text: "hatótáv →" }));
    ["nagyon kicsi", "közepes", "nagy"].forEach((s, j) => svg.appendChild(S("text", { x: B - 12, y: Y(j) + 4, "text-anchor": "end", class: "e-felirat vastag", text: s })));
    svg.appendChild(S("text", { x: 8, y: 14, class: "e-felirat", text: "fogyasztás ↑" }));
    for (let i = 0; i <= 3; i++) svg.appendChild(S("line", { x1: B + i * (W - B - J) / 3, y1: F, x2: B + i * (W - B - J) / 3, y2: H - A, class: "e-racs" }));
    for (let j = 0; j <= 3; j++) svg.appendChild(S("line", { x1: B, y1: F + j * (H - A - F) / 3, x2: W - J, y2: F + j * (H - A - F) / 3, class: "e-racs" }));
    // a „jó sarok”: nagy hatótáv, kicsi fogyasztás
    svg.appendChild(S("text", { x: W - J - 8, y: H - A - 8, "text-anchor": "end", class: "e-felirat", text: "↘ itt a legjobb: messzire ér, keveset fogyaszt" }));
    const kartyak = el("div", { class: "tech-kartyak" });
    const kartyaEl = {};
    TECH.forEach((t) => {
      const g = S("g", { class: "tech-pont" + (t.valasztott ? " valasztott" : "") + (t.kivezetes ? " kivezetes" : ""), tabindex: 0, role: "button", "aria-label": t.nev + ": hatótáv " + t.hatotav + ", fogyasztás " + t.fogy });
      g.appendChild(S("circle", { cx: X(t.x), cy: Y(t.y), r: t.valasztott ? 11 : 8 }));
      g.appendChild(S("text", { x: X(t.x) + 16, y: Y(t.y) + 4, class: "tech-nev", text: t.nev + (t.valasztott ? " ✔" : "") + (t.kivezetes ? " (lekapcsolás alatt)" : "") }));
      const kiemel = () => {
        Object.values(kartyaEl).forEach((k) => k.classList.remove("kiemelt"));
        kartyaEl[t.id].classList.add("kiemelt");
      };
      g.addEventListener("mouseenter", kiemel); g.addEventListener("focus", kiemel); g.addEventListener("click", kiemel);
      svg.appendChild(g);
      kartyaEl[t.id] = el("div", { class: "tech-kartya" + (t.valasztott ? " valasztott" : "") }, [
        el("strong", { text: t.nev + (t.valasztott ? " – a választott" : "") }),
        el("span", { text: "Hatótáv: " + t.hatotav + " · fogyasztás: " + t.fogy }),
        el("span", { text: "Költség: " + t.koltseg }),
        el("span", { class: "halvany", text: t.megj }),
      ]);
      kartyak.appendChild(kartyaEl[t.id]);
    });
    dom.tech.replaceChildren(
      el("h3", { text: "Miért mobilhálózat? – a lehetőségek" }),
      el("p", { class: "halvany", text: "Terepen az LTE Cat-1 modem a választás, iskolai teszteléshez az Arduino saját WiFi-je. A config.h-ban egy sorral lehet váltani (TRANSPORT_MODE)." }),
      el("div", { class: "e-gorget" }, svg),
      kartyak
    );
  }

  // =====================================================================
  //  3. ADATOK – élő (ha van csatorna) vagy szemléltető mintaadatok
  // =====================================================================
  const MEZOK = [
    { f: 1, nev: "Vízhőmérséklet", egyseg: "°C", tiz: 1 },
    { f: 2, nev: "pH", egyseg: "", tiz: 2 },
    { f: 3, nev: "Vezetőképesség", egyseg: "µS/cm", tiz: 0 },
    { f: 4, nev: "Zavarosság", egyseg: "NTU", tiz: 0 },
    { f: 6, nev: "Akkufeszültség", egyseg: "V", tiz: 2 },
    { f: 7, nev: "Doboz pára", egyseg: "%", tiz: 0 },
    { f: 8, nev: "Jelerősség", egyseg: "dBm", tiz: 0 },
  ];

  // Szemléltető mintaadatok: 3 nap, 15 percenként, rögzített „véletlennel”,
  // hogy mindig ugyanaz legyen. Benne: napi ritmus (fotoszintézis), egy eső
  // a 2. nap délutánján, éjszakai akku-merülés, és két hiányzó pont.
  function mintaadatok() {
    let mag = 12345;
    const rnd = () => { mag = (mag * 1103515245 + 12345) % 2147483648; return mag / 2147483648 - 0.5; };
    const kezdet = new Date(2026, 9, 13, 0, 0).getTime();   // 2026. okt. 13., helyi idő
    const sorok = [];
    for (let k = 0; k < 3 * 96; k++) {
      if (k === 150 || k === 151) continue;   // két mérés elveszett (nem volt térerő)
      const t = kezdet + k * 15 * 60000;
      const ora = (k % 96) / 4, nap = Math.floor(k / 96);
      const nappal = Math.sin(((ora - 9) / 24) * 2 * Math.PI);                 // csúcs kb. 15 órakor
      const eso = k >= 96 + 56 ? Math.exp(-(k - (96 + 56)) / 18) : 0;           // eső a 2. nap 14:00-kor
      const napos = ora > 7 && ora < 17 ? Math.sin(((ora - 7) / 10) * Math.PI) : 0;
      sorok.push({
        t,
        1: 11.6 + 0.7 * nappal - 0.4 * eso + rnd() * 0.06 - nap * 0.15,
        2: 7.78 + 0.14 * nappal - 0.05 * eso + rnd() * 0.02,
        3: 418 - 115 * eso + rnd() * 4,
        4: 34 + 380 * eso * (k - (96 + 56) < 4 ? (k - (96 + 56) + 1) / 4 : 1) + rnd() * 3,
        6: Math.min(4.15, 3.86 + 0.26 * napos + 0.04 * Math.min(1, napos * 3)) + rnd() * 0.005 - (napos ? 0 : 0.0006 * ((ora + 7) % 24)),
        7: 41 + 3 * nappal + rnd() * 1.5,
        8: Math.round(-79 + rnd() * 6),
        status: "OK",
      });
    }
    return sorok;
  }

  async function eloAdatok(cs) {
    const url = "https://api.thingspeak.com/channels/" + encodeURIComponent(cs.csatorna) + "/feeds.json?results=288" +
      (cs.olvasoKulcs ? "&api_key=" + encodeURIComponent(cs.olvasoKulcs) : "");
    const valasz = await fetch(url);
    if (!valasz.ok) throw new Error("HTTP " + valasz.status);
    const adat = await valasz.json();
    const sorok = (adat.feeds || []).map((f) => {
      const s = { t: Date.parse(f.created_at), status: f.status || "" };   // a ThingSpeak UTC-ben ad időt
      for (let n = 1; n <= 8; n++) { const v = parseFloat(f["field" + n]); s[n] = isNaN(v) ? null : v; }
      return s;
    });
    if (!sorok.length) throw new Error("üres csatorna");
    return sorok;
  }

  let sorok = [], mezo = MEZOK[0], forras = "minta";
  const idoFormat = new Intl.DateTimeFormat("hu-HU", { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" });
  const napFormat = new Intl.DateTimeFormat("hu-HU", { month: "short", day: "numeric" });

  function adatRajz() {
    const W = 760, H = 250, B = 54, J = 16, F = 16, A = 30;
    const pontok = sorok.filter((s) => s[mezo.f] !== null && s[mezo.f] !== undefined);
    const t0 = sorok[0].t, t1 = sorok[sorok.length - 1].t;
    // a szokásos mérési időköz: a szomszédos mérések közti idő mediánja (pl. 15 perc)
    const kozok = sorok.slice(1).map((s, i) => s.t - sorok[i].t).sort((a, b) => a - b);
    const kozep = kozok.length ? kozok[Math.floor(kozok.length / 2)] : 15 * 60000;
    let lo = Math.min(...pontok.map((p) => p[mezo.f])), hi = Math.max(...pontok.map((p) => p[mezo.f]));
    const tart = (hi - lo) || 1; lo -= tart * 0.08; hi += tart * 0.08;
    const X = (t) => B + (t - t0) / (t1 - t0) * (W - B - J);
    const Y = (v) => H - A - (v - lo) / (hi - lo) * (H - A - F);
    const svg = S("svg", { viewBox: "0 0 " + W + " " + H, class: "e-svg szeles", role: "img", "aria-label": mezo.nev + " az idő függvényében" });
    // kerek osztás: 1, 2, 2,5 vagy 5 × 10^n
    const nyers = (hi - lo) / 4, hatv = Math.pow(10, Math.floor(Math.log10(nyers)));
    const oszt = [1, 2, 2.5, 5, 10].map((m) => m * hatv).find((x) => x >= nyers);
    const tiz = Math.max(0, -Math.floor(Math.log10(oszt) + 1e-9) + (oszt / hatv === 2.5 ? 1 : 0));
    for (let v = Math.ceil(lo / oszt) * oszt; v <= hi + 1e-9; v += oszt) {
      svg.appendChild(S("line", { x1: B, y1: Y(v), x2: W - J, y2: Y(v), class: "e-racs" }));
      svg.appendChild(S("text", { x: B - 6, y: Y(v) + 4, "text-anchor": "end", class: "e-felirat", text: sz(v, tiz) }));
    }
    svg.appendChild(S("text", { x: 4, y: 12, class: "e-felirat", text: mezo.egyseg }));
    // napok határa (helyi éjfél)
    const ej = new Date(t0); ej.setHours(24, 0, 0, 0);
    for (let t = ej.getTime(); t < t1; t += 86400000) {
      svg.appendChild(S("line", { x1: X(t), y1: F, x2: X(t), y2: H - A, class: "e-racs" }));
      svg.appendChild(S("text", { x: X(t) + 4, y: H - A + 16, class: "e-felirat", text: napFormat.format(t) }));
    }
    // a vonal – ahol 20 percnél nagyobb a szünet, ott megszakad (hiányzó mérés)
    let d = "", elozo = null;
    pontok.forEach((p) => {
      d += (elozo && p.t - elozo.t <= 1.5 * kozep ? " L" : " M") + X(p.t).toFixed(1) + " " + Y(p[mezo.f]).toFixed(1);
      elozo = p;
    });
    svg.appendChild(S("path", { d, class: "adat-vonal" }));
    svg.appendChild(S("line", { x1: B, y1: H - A, x2: W - J, y2: H - A, class: "e-tengely" }));
    const kereszt = S("line", { y1: F, y2: H - A, class: "e-kereszt", visibility: "hidden" });
    const pont = S("circle", { r: 5, class: "adat-pont", visibility: "hidden" });
    const fogo = S("rect", { x: B, y: F, width: W - B - J, height: H - A - F, class: "e-talalat" });
    svg.append(kereszt, pont, fogo);
    fogo.addEventListener("mousemove", (ev) => {
      const bx = svg.getBoundingClientRect();
      const t = t0 + ((ev.clientX - bx.left) / bx.width * W - B) / (W - B - J) * (t1 - t0);
      let p = pontok[0];
      pontok.forEach((q) => { if (Math.abs(q.t - t) < Math.abs(p.t - t)) p = q; });
      kereszt.setAttribute("x1", X(p.t)); kereszt.setAttribute("x2", X(p.t)); kereszt.setAttribute("visibility", "visible");
      pont.setAttribute("cx", X(p.t)); pont.setAttribute("cy", Y(p[mezo.f])); pont.setAttribute("visibility", "visible");
      tippMutat(ev, [idoFormat.format(p.t), mezo.nev + ": " + sz(p[mezo.f], mezo.tiz) + (mezo.egyseg ? " " + mezo.egyseg : ""), "állapot: " + (p.status || "–")]);
    });
    fogo.addEventListener("mouseleave", () => { kereszt.setAttribute("visibility", "hidden"); pont.setAttribute("visibility", "hidden"); tippEl(); });

    const ertekek = pontok.map((p) => p[mezo.f]);
    const min = Math.min(...ertekek), max = Math.max(...ertekek), atl = ertekek.reduce((a, b) => a + b, 0) / ertekek.length;
    // hiányzó mérések: ahol a szünet a szokásos időköz másfélszeresénél hosszabb
    const hiany = kozok.reduce((n, k) => n + (k > 1.5 * kozep ? Math.round(k / kozep) - 1 : 0), 0);
    dom.grafikon.replaceChildren(
      el("div", { class: "e-gorget" }, svg),
      el("p", { class: "adat-stat" }, [
        "Legkisebb: ", el("strong", { text: sz(min, mezo.tiz) }), " · átlag: ", el("strong", { text: sz(atl, mezo.tiz) }),
        " · legnagyobb: ", el("strong", { text: sz(max, mezo.tiz) }), " " + mezo.egyseg + " · ", sorok.length + " mérés",
        hiany > 0 ? " · " + hiany + " hiányzik (a vonal ott megszakad)" : "",
      ])
    );
  }

  function mezoGombok() {
    const g = el("div", { class: "valto kicsi mezo-valto", role: "group", "aria-label": "Melyik mezőt mutassa?" });
    MEZOK.forEach((m) => {
      const b = el("button", { type: "button", class: "valto-gomb", "aria-pressed": String(m === mezo), text: m.nev });
      b.addEventListener("click", () => { mezo = m; g.querySelectorAll("button").forEach((x) => x.setAttribute("aria-pressed", String(x === b))); adatRajz(); });
      g.appendChild(b);
    });
    return g;
  }

  // CSV a látható adatokból – ugyanaz a forma, mint a tools/thingspeak_letoltes.py-é:
  // pontosvessző, tizedesvessző, helyi idő, UTF-8 BOM (a magyar Excel így jól nyitja meg)
  const CSV_OSZLOPOK = [[1, "vizhomerseklet_C", 2], [2, "pH", 2], [3, "EC_uS_cm", 0], [4, "zavarossag_NTU", 0],
    [5, "oldott_oxigen_mg_l", 2], [6, "akku_V", 2], [7, "doboz_para_szazalek", 0], [8, "jelerosseg_dBm", 0]];
  const ketJegy = (n) => String(n).padStart(2, "0");
  const helyiIdo = (t) => { const d = new Date(t); return d.getFullYear() + "-" + ketJegy(d.getMonth() + 1) + "-" + ketJegy(d.getDate()) + " " + ketJegy(d.getHours()) + ":" + ketJegy(d.getMinutes()) + ":" + ketJegy(d.getSeconds()); };
  function csvLetolt() {
    const fej = ["ido"].concat(CSV_OSZLOPOK.map((o) => o[1]), ["allapot"]);
    const sor = (s) => [helyiIdo(s.t)].concat(CSV_OSZLOPOK.map(([f, , tiz]) => (s[f] == null ? "" : String(+s[f].toFixed(tiz)).replace(".", ","))), [s.status || ""]).join(";");
    const szoveg = "﻿" + fej.join(";") + "\n" + sorok.map(sor).join("\n") + "\n";
    const a = el("a", { href: URL.createObjectURL(new Blob([szoveg], { type: "text/csv;charset=utf-8" })), download: forras === "minta" ? "vizerzekelo-mintaadatok.csv" : "vizerzekelo-meresek.csv" });
    document.body.appendChild(a); a.click(); a.remove();
  }

  async function adatokBetolt() {
    const cs = VE.THINGSPEAK || {};
    let megj;
    if (cs.csatorna) {
      try {
        sorok = await eloAdatok(cs);
        forras = "elo";
        megj = el("p", { class: "adat-forras elo", text: "● Élő adatok – ThingSpeak csatorna: " + cs.csatorna + " (az idők helyi időben; a ThingSpeak UTC-ben tárol)" });
      } catch (e) {
        sorok = mintaadatok(); forras = "minta";
        megj = el("p", { class: "adat-forras minta", text: "A ThingSpeak csatorna most nem érhető el (" + e.message + ") – szemléltető mintaadatokat mutatunk." });
      }
    } else {
      sorok = mintaadatok(); forras = "minta";
      megj = el("p", { class: "adat-forras minta", text: "Szemléltető mintaadatok – a doboz még nem küld adatot. Ha elkészül a ThingSpeak csatorna, a számát a weboldal/js/adatok/konstansok.js-be kell írni (VE.THINGSPEAK.csatorna), és itt az élő adatok jelennek meg." });
    }
    dom.adatok.replaceChildren(
      el("div", { class: "ut-fej" }, [
        el("h3", { text: "Az adatok – mit mutat a grafikon?" }),
        el("button", { type: "button", class: "gomb", text: "⬇ Letöltés CSV-ben", onclick: csvLetolt }),
      ]),
      megj, mezoGombok(), dom.grafikon,
      el("h4", { class: "szim-alcim", text: "Feladatok (oktatási segédlet 11.6)" }),
      el("ol", { class: "adat-feladatok" }, [
        el("li", null, [el("strong", { text: "Napi ritmus: " }), "mikor a legmagasabb a vízhőmérséklet és a pH egy napon? Miért? (Tipp: fotoszintézis!)"]),
        el("li", null, [el("strong", { text: "Eső után: " }), "mi történt a zavarossággal és a vezetőképességgel? Mennyi idő múlva tértek vissza?"]),
        el("li", null, [el("strong", { text: "Rendellenesség-vadászat: " }), "keress „furcsa” pontokat vagy hiányzó részeket. Valódi esemény vagy mérési hiba? Hogyan lehet eldönteni?"]),
        el("li", null, [el("strong", { text: "Akku: " }), "mikor töltődik és mikor merül? Hány órakor a legalacsonyabb?"]),
      ]),
      el("p", { class: "megjegyzes" }, ["Az összes feladat: ", el("a", { href: VE.repoLink("docs/11_oktatasi_segedlet.md"), target: "_blank", rel: "noopener", text: "11_oktatasi_segedlet.md, 11.6" }),
        " · letöltő program: ", el("a", { href: VE.repoLink("tools/thingspeak_letoltes.py"), target: "_blank", rel: "noopener", text: "tools/thingspeak_letoltes.py" })])
    );
    adatRajz();
  }

  VE.adatutSzakasz = {
    init() {
      ["ut", "tech", "adatok"].forEach((id) => { dom[id] = document.getElementById("adatut-" + id); });
      dom.grafikon = el("div", { class: "adat-grafikon" });
      utRajz();
      techRajz();
      adatokBetolt();
    },
    _mintaadatok: mintaadatok,   // tesztekhez
  };
})();

// =====================================================================
//  „DRÁGA VAGY OLCSÓ?” – terepi és barkács (oktatási) szenzorok
//  összevetése ugyanabban a vízben.  Forrás: docs/12_oktatasi_szenzorok.md
//  A barkács szenzorok képletei a firmware/tesztek/07–10 programokból
//  vannak (js/fizika/kepletek.js, OKTATASI rész).
//
//  A „valódi” alkatrészek eltérései (tűrés, káposzta, cellaállandó,
//  LED szín) SZEMLÉLTETŐ értékek – ezt az oldal is jelzi.
// =====================================================================
(function () {
  const el = (t, a, g) => VE.el(t, a, g);
  const S = (t, a, g) => VE.svg(t, a, g);
  const F = VE.kepletek;
  const O = F.OKTATASI;
  const VREF = 5.0;   // UNO R4 WiFi
  const sz = (x, t) => VE.szam(x, t);
  const ezres = (x) => Math.round(x).toLocaleString("hu-HU");
  function gauss() { return Math.sqrt(-2 * Math.log(1 - Math.random())) * Math.cos(2 * Math.PI * Math.random()); }
  const elojel = (x, t) => (Math.abs(x) < Math.pow(10, -t) / 2 ? "±" + sz(0, t) : (x > 0 ? "+" : "−") + sz(Math.abs(x), t));

  const TIPUSOK = {
    terepi:  { cimke: "🔌 terepi szenzor", osztaly: "terepi" },
    barkacs: { cimke: "🧪 barkács / oktatási", osztaly: "barkacs" },
    kezi:    { cimke: "✋ kézi módszer", osztaly: "kezi" },
  };

  // ---------- közös: egy módszer kártyája ----------
  // o: { tipus, nev, ar, elv, pontossag }
  function modszerKartya(o) {
    const t = TIPUSOK[o.tipus];
    const ertek = el("div", { class: "mk-ertek" });
    const elteres = el("div", { class: "mk-elteres" });
    const keplet = el("code", { class: "mk-keplet" });
    const megj = el("p", { class: "mk-megj" });
    const doboz = el("div", { class: "modszer-kartya " + t.osztaly }, [
      el("div", { class: "mk-fej" }, [el("span", { class: "mk-tipus", text: t.cimke }), el("span", { class: "mk-ar", text: o.ar })]),
      el("h4", { text: o.nev }),
      el("p", { class: "mk-elv", text: o.elv }),
      ertek, elteres, keplet, megj,
      el("p", { class: "mk-pontossag" }, [el("strong", { text: "Pontosság: " }), o.pontossag]),
    ]);
    return {
      el: doboz,
      // a: { ertek, elteres (szöveg), jo (bool|null), keplet: [sorok], megj }
      frissit(a) {
        ertek.textContent = a.ertek;
        elteres.textContent = a.elteres || "";
        elteres.className = "mk-elteres" + (a.jo === true ? " jo" : a.jo === false ? " rossz" : "");
        keplet.textContent = (a.keplet || []).join("\n");
        keplet.hidden = !a.keplet || !a.keplet.length;
        megj.textContent = a.megj || "";
        megj.hidden = !a.megj;
      },
    };
  }

  // ---------- közös: „Mérd meg ötször!” ----------
  // o: { valodi: () => szám, egyseg, tizedes, modszerek: [{ nev, egyseg, meres: () => szám|null }] }
  function otszor(o) {
    const eredmeny = el("div", { class: "otszor-eredmeny" });
    const gomb = el("button", { type: "button", class: "gomb elsodleges", text: "🔁 Mérd meg ötször!" });
    gomb.addEventListener("click", () => {
      const valodi = o.valodi();
      const sorok = o.modszerek.map((m) => {
        const ertekek = [];
        for (let i = 0; i < 5; i++) ertekek.push(m.meres());
        const jok = ertekek.filter((x) => x !== null && !isNaN(x));
        const atlag = jok.reduce((a, b) => a + b, 0) / (jok.length || 1);
        return { m: m, ertekek: ertekek, atlag: atlag, terj: jok.length ? Math.max(...jok) - Math.min(...jok) : NaN, ures: !jok.length };
      });
      const kozos = sorok.filter((s) => !s.ures && s.m.egyseg === o.egyseg);
      const t = o.tizedes;

      const tabla = el("table", { class: "kis-tabla otszor-tabla" }, [
        el("thead", null, el("tr", null, [
          el("th", { text: "Módszer" }), ...[1, 2, 3, 4, 5].map((i) => el("th", { text: i + "." })),
          el("th", { text: "Átlag" }), el("th", { text: "Terjedelem" }), el("th", { text: "Eltérés a valóditól" }),
        ])),
        el("tbody", null, sorok.map((s) => el("tr", null, [
          el("td", { text: s.m.nev }),
          ...s.ertekek.map((x) => el("td", { text: x === null || isNaN(x) ? "—" : sz(x, s.m.tizedes !== undefined ? s.m.tizedes : t) })),
          el("td", { class: "vastag", text: s.ures ? "—" : sz(s.atlag, s.m.tizedes !== undefined ? s.m.tizedes : t) + " " + s.m.egyseg }),
          el("td", { text: s.ures ? "—" : sz(s.terj, s.m.tizedes !== undefined ? s.m.tizedes : t) }),
          el("td", { text: s.ures ? "—" : s.m.egyseg === o.egyseg ? elojel(s.atlag - valodi, t) + " " + o.egyseg : "más mértékegység" }),
        ]))),
      ]);
      const reszek = [el("p", null, ["A valódi érték: ", el("strong", { text: sz(valodi, t) + " " + o.egyseg })]), el("div", { class: "tabla-keret" }, tabla)];
      if (kozos.length) reszek.push(pontDiagram(kozos, valodi, t, o.egyseg));
      reszek.push(el("ul", { class: "otszor-ertekeles" }, sorok.filter((s) => !s.ures).map((s) => {
        const tiz = s.m.tizedes !== undefined ? s.m.tizedes : t;
        const precizStr = "terjedelem " + sz(s.terj, tiz) + " " + s.m.egyseg;
        if (s.m.egyseg !== o.egyseg) return el("li", { text: s.m.nev + ": " + precizStr + " – más mértékegységben mér, ezért csak önmagához hasonlítható (viszonyításra jó)." });
        const elt = Math.abs(s.atlag - valodi);
        const hatar = typeof o.turesHatar === "function" ? o.turesHatar() : o.turesHatar || Math.pow(10, -t) * 3;
        const pontos = elt <= hatar, preciz = s.terj <= hatar;
        const sajat = typeof s.m.pontossag === "function" ? s.m.pontossag() : s.m.pontossag;
        const sajatBelul = !pontos && sajat && elt <= sajat ? " – de a saját ±" + sz(sajat, sajat < 1 ? 1 : 0) + " " + o.egyseg + "-s pontosságán belül van" : "";
        return el("li", { text: s.m.nev + ": " + (preciz ? "precíz" : "nem precíz") + " (" + precizStr + "), és " + (pontos ? "pontos" : "NEM pontos (" + elojel(s.atlag - valodi, t) + " " + o.egyseg + ")") + sajatBelul + "." });
      })));
      eredmeny.replaceChildren(...reszek);
    });
    return el("div", { class: "panel otszor" }, [
      el("h4", { text: "Pontosság vagy precizitás?" }),
      el("p", { class: "halvany", text: "Pontosság: mennyire van közel a mérés a valódi értékhez. Precizitás: mennyire egyformák a mérések, ha ugyanazt többször megmérjük. Egy mérő lehet nagyon precíz, mégis mindig ugyanannyival mellé mér!" }),
      gomb, eredmeny,
    ]);
  }

  function pontDiagram(sorok, valodi, t, egyseg) {
    const W = 620, BAL = 150, JOBB = 20, SOR = 34;
    const H = 30 + sorok.length * SOR + 20;
    const mind = [valodi];
    sorok.forEach((s) => s.ertekek.forEach((x) => { if (x !== null && !isNaN(x)) mind.push(x); }));
    let lo = Math.min(...mind), hi = Math.max(...mind);
    const tart = Math.max(hi - lo, Math.pow(10, -t) * 10);
    lo -= tart * 0.15; hi += tart * 0.15;
    const X = (v) => BAL + ((v - lo) / (hi - lo)) * (W - BAL - JOBB);
    const svg = S("svg", { viewBox: "0 0 " + W + " " + H, class: "pont-diagram", role: "img", "aria-label": "Az öt mérés pontdiagramja, a valódi érték függőleges vonallal" });
    svg.appendChild(S("line", { x1: X(valodi), y1: 14, x2: X(valodi), y2: H - 18, class: "valodi-vonal" }));
    svg.appendChild(S("text", { x: X(valodi), y: 11, "text-anchor": "middle", class: "szim-felirat", text: "valódi: " + sz(valodi, t) + " " + egyseg }));
    sorok.forEach((s, i) => {
      const y = 34 + i * SOR;
      svg.appendChild(S("text", { x: BAL - 10, y: y + 4, "text-anchor": "end", class: "szim-felirat vastag", text: s.m.nev }));
      svg.appendChild(S("line", { x1: BAL, y1: y, x2: W - JOBB, y2: y, class: "sor-vonal" }));
      s.ertekek.forEach((x, j) => { if (x !== null && !isNaN(x)) svg.appendChild(S("circle", { cx: X(x), cy: y + (j - 2) * 2.2, r: 5, class: "meres-pont" })); });
      svg.appendChild(S("path", { d: "M" + X(s.atlag) + " " + (y - 11) + " v22", class: "atlag-jel" }));
    });
    svg.appendChild(S("text", { x: BAL, y: H - 4, class: "szim-felirat", text: sz(lo, t) }));
    svg.appendChild(S("text", { x: W - JOBB, y: H - 4, "text-anchor": "end", class: "szim-felirat", text: sz(hi, t) + " " + egyseg }));
    return svg;
  }

  // ---------- közös: egy összehasonlítás váza ----------
  function vaz(tarolo, o) {
    const bal = el("div", { class: "szim-bal panel" });
    const info = el("div", { class: "szim-info" }, [
      VE.infoBlokk("Mit tanít?", el("ul", null, o.mitTanit.map((s) => el("li", { text: s })))),
      o.megj ? VE.infoBlokk(o.megj[0], o.megj[1], "halvany-blokk") : null,
      VE.infoBlokk("Hol olvashatsz róla?", el("ul", null, o.linkek.map(([szoveg, ut]) =>
        el("li", null, el("a", { href: VE.repoLink(ut), target: "_blank", rel: "noopener", text: szoveg }))))),
    ].filter(Boolean));
    const modszerek = el("div", { class: "modszerek" });
    const also = el("div");
    tarolo.replaceChildren(
      el("div", { class: "szim-racs" }, [bal, info]),
      el("h4", { class: "szim-alcim", text: "Ugyanaz a víz – mennyit mér a drága és az olcsó?" }),
      modszerek, also
    );
    return { bal, modszerek, also };
  }

  // =====================================================================
  //  1. HŐMÉRSÉKLET: DS18B20 ↔ NTC termisztor (teszt 07)
  // =====================================================================
  function hoMod(tarolo) {
    const v = vaz(tarolo, {
      mitTanit: [
        "A feszültségosztót (fizika: Ohm-törvény).",
        "Hogy a valóság nem mindig lineáris: az NTC ellenállása görbe mentén változik, ezért kell a „béta” képlet (logaritmus).",
        "Összehasonlítást: ugyanabban a pohárban mennyire mér egyformán az NTC és a DS18B20?",
      ],
      megj: ["Szemléltetés", "A „valódi” alkatrészek eltérését (tűrését) itt te állíthatod be. Egy 5%-os ellenállás akár 500 Ω-mal is eltérhet a 10 kΩ-tól – és a program erről nem tud."],
      linkek: [["12.2 NTC termisztor", "docs/12_oktatasi_szenzorok.md"], ["Tesztprogram: 07_ntc_homero", "firmware/tesztek/07_ntc_homero/07_ntc_homero.ino"]],
    });
    const st = { T: 11.9, tures: 0.01 };
    const DS_ELTOLAS = 0.25;   // a „mi” DS18B20-unk ennyivel mér többet (±0,5-ön belül) – szemléltetés

    // rajz: az NTC ellenállás–hőmérséklet görbéje
    const svg = S("svg", { viewBox: "0 0 420 234", class: "szim-svg", role: "img", "aria-label": "Az NTC ellenállása a hőmérséklet függvényében: görbe, nem egyenes" });
    const X = (T) => 50 + ((T + 5) / 40) * 350, Y = (r) => 200 - (r / 46000) * 180;
    let d = "", e = "";
    for (let T = -5; T <= 35.01; T += 1) d += (d ? " L" : "M") + X(T).toFixed(1) + " " + Y(F.ntcR(T)).toFixed(1);
    e = "M" + X(-5) + " " + Y(F.ntcR(-5)) + " L" + X(35) + " " + Y(F.ntcR(35));
    svg.append(
      S("line", { x1: 50, y1: 200, x2: 405, y2: 200, class: "tengely" }), S("line", { x1: 50, y1: 15, x2: 50, y2: 200, class: "tengely" }),
      S("path", { d: e, class: "vonal-valodi" }), S("path", { d: d, class: "vonal-kal", fill: "none" }),
      S("text", { x: 405, y: 229, "text-anchor": "end", class: "szim-felirat", text: "hőmérséklet (°C) →" }),
      S("text", { x: 56, y: 22, class: "szim-felirat", text: "NTC ellenállása (kΩ)" }),
      S("line", { x1: 250, y1: 36, x2: 272, y2: 36, class: "vonal-kal" }), S("text", { x: 278, y: 40, class: "szim-felirat", text: "a valódi görbe" }),
      S("line", { x1: 250, y1: 54, x2: 272, y2: 54, class: "vonal-valodi" }), S("text", { x: 278, y: 58, class: "szim-felirat", text: "ha egyenes lenne" })
    );
    [0, 10, 20, 30].forEach((T) => svg.appendChild(S("text", { x: X(T), y: 214, "text-anchor": "middle", class: "szim-felirat", text: String(T) })));
    [10000, 20000, 30000, 40000].forEach((r) => svg.appendChild(S("text", { x: 44, y: Y(r) + 4, "text-anchor": "end", class: "szim-felirat", text: r / 1000 + "" })));
    const pont = S("circle", { r: 6, class: "pont-most" });
    const pontSzoveg = S("text", { class: "szim-felirat vastag" });
    svg.append(pont, pontSzoveg);
    v.bal.appendChild(svg);

    const cs = VE.csuszka({ cim: "A víz valódi hőmérséklete", min: -5, max: 35, lepes: 0.1, ertek: st.T, formaz: (x) => sz(x, 1) + " °C", onInput: (x) => { st.T = x; frissit(); } });
    const tures = el("div", { class: "valto kicsi", role: "group", "aria-label": "Az alkatrészek tűrése" },
      [[0.01, "1 %-os alkatrészek"], [0.05, "5 %-os alkatrészek"]].map(([x, n]) => el("button", {
        type: "button", class: "valto-gomb", "aria-pressed": String(x === st.tures), "data-t": x, text: n,
        onclick: () => { st.tures = x; tures.querySelectorAll("button").forEach((b) => b.setAttribute("aria-pressed", String(Number(b.dataset.t) === x))); frissit(); },
      })));
    v.bal.append(cs.el, VE.gombsor("Példák:", [["Jeges víz (0,5 °C)", () => cs.beallit(0.5)], ["Csapvíz (14 °C)", () => cs.beallit(14)], ["Langyos (30 °C)", () => cs.beallit(30)]]),
      el("div", { class: "sor-cimkevel" }, [el("span", { class: "gombsor-cim", text: "Az NTC és a fix ellenállás:" }), tures]));

    const ds = modszerKartya({ tipus: "terepi", nev: "DS18B20 vízálló", ar: "kb. 1 500 Ft", elv: "Digitális chip: maga méri a hőmérsékletet, és kész számot küld.", pontossag: "±0,5 °C (gyári adat), felbontás 0,0625 °C" });
    const ntc = modszerKartya({ tipus: "barkacs", nev: "NTC termisztor + 10 kΩ", ar: "300–800 Ft", elv: "Ellenállás, ami melegben csökken. Egy 10 kΩ-os fix ellenállással feszültségosztót alkot, a közepét az A0 méri.", pontossag: "kb. ±1 °C – főleg az alkatrészek pontosságán múlik" });
    v.modszerek.append(ds.el, ntc.el);

    const dsMeres = () => F.ds18b20Hom(F.ds18b20Nyers(st.T + DS_ELTOLAS + gauss() * 0.03));
    function ntcMeres(zaj) {
      const r0 = O.NTC_R0 * (1 + st.tures), rFix = O.NTC_R_FIX * (1 - st.tures);
      const R = F.ntcR(st.T, r0);
      const u = VREF * R / (rFix + R) + (zaj ? gauss() * 0.0008 : 0);
      const Rp = F.ntcEllenallas(u, VREF);
      return { u, R, Rp, T: F.ntcHom(Rp) };
    }
    v.also.appendChild(otszor({
      valodi: () => st.T, egyseg: "°C", tizedes: 2, turesHatar: 0.5,
      modszerek: [{ nev: "DS18B20", egyseg: "°C", meres: dsMeres, pontossag: 0.5 }, { nev: "NTC", egyseg: "°C", meres: () => ntcMeres(true).T, pontossag: 1 }],
    }));

    function frissit() {
      const n = ntcMeres(false);
      pont.setAttribute("cx", X(st.T)); pont.setAttribute("cy", Y(n.R));
      pontSzoveg.setAttribute("x", Math.min(X(st.T) + 10, 330)); pontSzoveg.setAttribute("y", Y(n.R) - 10);
      pontSzoveg.textContent = sz(n.R / 1000, 2) + " kΩ";
      const dsT = F.ds18b20Hom(F.ds18b20Nyers(st.T + DS_ELTOLAS));
      ds.frissit({
        ertek: sz(dsT, 2) + " °C", elteres: "eltérés: " + elojel(dsT - st.T, 2) + " °C", jo: Math.abs(dsT - st.T) <= 0.5,
        keplet: ["nyers érték: " + F.ds18b20Nyers(dsT), "T = nyers ÷ 16 = " + sz(dsT, 4) + " °C"],
      });
      ntc.frissit({
        ertek: sz(n.T, 2) + " °C", elteres: "eltérés: " + elojel(n.T - st.T, 2) + " °C", jo: Math.abs(n.T - st.T) <= 1,
        keplet: [
          "U (A0) = " + sz(n.u, 3) + " V",
          "R = 10 000 · U ÷ (5 − U) = " + ezres(n.Rp) + " Ω",
          "1/T = 1/298,15 + ln(R/10 000) ÷ 3950",
          "T = " + sz(n.T + 273.15, 2) + " K = " + sz(n.T, 2) + " °C",
        ],
        megj: "A program 10 000 Ω-nak hiszi az alkatrészeket – valójában az NTC " + ezres(O.NTC_R0 * (1 + st.tures)) + " Ω, a fix ellenállás " + ezres(O.NTC_R_FIX * (1 - st.tures)) + " Ω.",
      });
    }
    frissit();
    return {};
  }

  // =====================================================================
  //  2. pH: ipari szonda ↔ vöröskáposzta + TCS34725 (teszt 10) ↔ tesztcsík
  // =====================================================================
  function hslRgb(h, s, l) {
    const k = (n) => (n + h / 30) % 12, a = s * Math.min(l, 1 - l);
    const f = (n) => l - a * Math.max(-1, Math.min(k(n) - 3, 9 - k(n), 1));
    return [f(0), f(8), f(4)];
  }
  function indikatorSzin(ph) {
    const h = ph <= 7 ? (ph / 7) * 120 : 120 + ((ph - 7) / 7) * 160;
    return "hsl(" + Math.round(h) + " 70% 50%)";
  }

  function phMod(tarolo) {
    const v = vaz(tarolo, {
      mitTanit: [
        "Kémia: mi az indikátor, és miért változik a színe (antocianinok).",
        "Informatika: hogyan írja le a számítógép a színeket (RGB és színárnyalat).",
        "Matematika: a saját kalibrációs táblázat és a lineáris interpoláció két pont között.",
      ],
      megj: ["Szemléltetés", "A káposzta színe a káposztától és a hígítástól is függ. Itt a „mi káposztánk” 12 fokkal más színárnyalatú, mint a program kiinduló táblázata – amíg nem készítetek saját táblázatot."],
      linkek: [["12.3 pH: négy olcsó lehetőség", "docs/12_oktatasi_szenzorok.md"], ["Tesztprogram: 10_kaposztas_ph", "firmware/tesztek/10_kaposztas_ph/10_kaposztas_ph.ino"]],
    });
    const st = { ph: 7.9, sajat: false };
    const eltolas = () => (st.sajat ? 0 : 12);

    // rajz: káposztalé pohárban, a színérzékelő, tesztcsík, színárnyalat-sáv
    const svg = S("svg", { viewBox: "0 0 420 240", class: "szim-svg", role: "img", "aria-label": "Vöröskáposztalé egy pohárban, fölötte a színérzékelő; mellette egy tesztcsík" });
    const le = S("rect", { x: 60, y: 90, width: 120, height: 100, rx: 6 });
    svg.append(
      le, S("path", { d: "M56 60 V186 q0 8 8 8 H176 q8 0 8 -8 V60", class: "pohar" }),
      S("rect", { x: 90, y: 22, width: 60, height: 26, rx: 5, class: "chip" }),
      S("text", { x: 120, y: 40, "text-anchor": "middle", class: "szim-felirat", style: "fill:#fff", text: "TCS34725" }),
      S("text", { x: 120, y: 214, "text-anchor": "middle", class: "szim-felirat", text: "minta + káposztalé" })
    );
    const csik = S("rect", { x: 250, y: 70, width: 26, height: 26, rx: 3 });
    svg.append(
      S("rect", { x: 246, y: 30, width: 34, height: 150, rx: 4, class: "csik-test" }), csik,
      S("text", { x: 263, y: 214, "text-anchor": "middle", class: "szim-felirat", text: "tesztcsík" })
    );
    const hueSzoveg = S("text", { x: 340, y: 120, "text-anchor": "middle", class: "szim-nagy kicsi" });
    const hueAl = S("text", { x: 340, y: 142, "text-anchor": "middle", class: "szim-felirat" });
    svg.append(hueSzoveg, hueAl);
    v.bal.appendChild(svg);
    // vízszintes színárnyalat-sáv HTML-ben (könnyebb gradiens)
    const atmenet = [];
    for (let h = 375; h >= 90; h -= 15) atmenet.push("hsl(" + (h % 360) + " 60% 50%) " + (((375 - h) / 285) * 100).toFixed(1) + "%");
    const hueSav = el("div", { class: "hue-sav", "aria-hidden": "true", style: "background: linear-gradient(to right, " + atmenet.join(", ") + ")" });
    const hueJelzo = el("div", { class: "tsav-jelzo" });
    hueSav.appendChild(hueJelzo);
    O.SZIN_PH.forEach(([h, p]) => hueSav.appendChild(el("span", { class: "hue-pont", style: "left:" + ((375 - h) / 285) * 100 + "%", text: "pH " + p })));
    v.bal.append(el("p", { class: "halvany kicsi-szoveg", text: "A program táblázata: színárnyalat → pH (a piros 360° fölé „tekerve”)" }), hueSav);

    const cs = VE.csuszka({ cim: "A minta valódi pH-ja", min: 2.5, max: 12, lepes: 0.1, ertek: st.ph, formaz: (x) => sz(x, 1), onInput: (x) => { st.ph = x; frissit(); } });
    const sajat = VE.kapcsolo("Saját táblázatot készítettünk ecettel, csapvízzel, szódabikarbónával és szappanos vízzel", (b) => { st.sajat = b; frissit(); });
    v.bal.append(cs.el, VE.gombsor("Példák:", [["Ecet (~3)", () => cs.beallit(3)], ["Csapvíz (~7,5)", () => cs.beallit(7.5)], ["Szódabikarbóna (~8,3)", () => cs.beallit(8.3)], ["Szappanos víz (~10)", () => cs.beallit(10)]]), sajat.el);

    const ipari = modszerKartya({ tipus: "terepi", nev: "Ipari pH szonda + erősítő", ar: "25 000–35 000 Ft", elv: "Üvegmembrán: a H⁺ ionoktól függő kis feszültség, erősítve, kétpontos kalibrálással.", pontossag: "±0,1 pH frissen kalibrálva" });
    const kap = modszerKartya({ tipus: "barkacs", nev: "Vöröskáposzta + színérzékelő", ar: "1 500–4 000 Ft", elv: "A káposztalé színe a pH-tól függ. A színérzékelő RGB-t mér, a program színárnyalatot számol, és a táblázatból becsli a pH-t.", pontossag: "kb. ±1 pH, csak színtelen, átlátszó mintán" });
    const teszt = modszerKartya({ tipus: "kezi", nev: "pH tesztcsík", ar: "1 000–2 000 Ft / doboz", elv: "A csík színét szemmel összevetjük a doboz színskálájával.", pontossag: "kb. 1 pH-lépés – egész számokat olvasunk le" });
    v.modszerek.append(ipari.el, kap.el, teszt.el);

    const ipariMeres = () => st.ph + gauss() * 0.03;
    function kapMeres(zaj) {
      const hueValodi = F.kaposztaHue(st.ph) + eltolas() + (zaj ? gauss() * 3 : 0);
      const [r, g, b] = hslRgb(hueValodi % 360, 0.6, 0.45);
      const hue = F.hueSzamol(r, g, b);
      return { r, g, b, hue, ph: F.kaposztaPh(hue) };
    }
    const tesztMeres = () => Math.round(st.ph + gauss() * 0.25);
    v.also.appendChild(otszor({
      valodi: () => st.ph, egyseg: "pH", tizedes: 2, turesHatar: 0.2,
      modszerek: [
        { nev: "Ipari szonda", egyseg: "pH", meres: ipariMeres, pontossag: 0.1 },
        { nev: "Káposzta", egyseg: "pH", meres: () => kapMeres(true).ph, pontossag: 1 },
        { nev: "Tesztcsík", egyseg: "pH", meres: tesztMeres, tizedes: 0, pontossag: 1 },
      ],
    }));

    function frissit() {
      const k = kapMeres(false);
      le.setAttribute("fill", "hsl(" + Math.round(k.hue) + " 60% 45%)");
      csik.setAttribute("fill", indikatorSzin(Math.round(st.ph)));
      hueSzoveg.textContent = Math.round(k.hue) + "°";
      hueAl.textContent = "színárnyalat";
      const h = k.hue < 30 ? k.hue + 360 : k.hue;
      hueJelzo.style.left = Math.max(0, Math.min(100, ((375 - h) / 285) * 100)) + "%";
      // a két szomszédos táblázatpont a képlethez
      const T = O.SZIN_PH;
      let i = 1;
      while (i < T.length - 1 && h < T[i][0]) i++;
      const ip = ipariMeres();
      ipari.frissit({ ertek: "pH " + sz(ip, 2), elteres: "eltérés: " + elojel(ip - st.ph, 2), jo: true });
      kap.frissit({
        ertek: "pH " + sz(k.ph, 1), elteres: "eltérés: " + elojel(k.ph - st.ph, 1), jo: Math.abs(k.ph - st.ph) <= 1,
        keplet: [
          "R = " + sz(k.r, 2) + ", G = " + sz(k.g, 2) + ", B = " + sz(k.b, 2),
          "színárnyalat = " + Math.round(h) + "°",
          "táblázat: " + T[i - 1][0] + "° → " + T[i - 1][1] + ",  " + T[i][0] + "° → " + T[i][1],
          "pH = " + sz(k.ph, 2) + " (a két pont között)",
        ],
        megj: st.sajat ? "A saját táblázat a mi káposztánkhoz illik." : "A program kiinduló táblázata nem a mi káposztánkhoz készült – kapcsold be a saját táblázatot!",
      });
      const tc = Math.round(st.ph);
      teszt.frissit({ ertek: "kb. " + tc, elteres: "eltérés: " + elojel(tc - st.ph, 1), jo: Math.abs(tc - st.ph) <= 0.5 });
    }
    frissit();
    return {};
  }

  // =====================================================================
  //  3. VEZETŐKÉPESSÉG: DFRobot TDS ↔ két rozsdamentes csavar (teszt 08)
  // =====================================================================
  function ecMod(tarolo) {
    const v = vaz(tarolo, {
      mitTanit: [
        "Fizika: Ohm-törvény, vezetés és ellenállás (G = 1/R), és miért kell váltakozó áram.",
        "Kémia: ionok a vízben, elektrolízis.",
        "Kísérletezés: mi történik, ha közelebb vagy távolabb tesszük az elektródákat? Ebből érthető meg a cellaállandó – és hogy miért kell kalibrálni.",
      ],
      megj: ["Szemléltetés", "A csavarok közti „cellaállandót” itt a távolságból számoljuk (kb. 1,5 × távolság cm-ben). A valódi érték az elektródák alakjától is függ – ezért kell ismert oldattal kalibrálni."],
      linkek: [["12.4 Vezetőképesség", "docs/12_oktatasi_szenzorok.md"], ["Tesztprogram: 08_diy_vezetokepesseg", "firmware/tesztek/08_diy_vezetokepesseg/08_diy_vezetokepesseg.ino"]],
    });
    const st = { ec: 412, T: 20, d: 1.0, k: 0, kalInfo: null, egyenaram: false, polar: 0 };
    const cella = () => 1.5 * st.d;

    // rajz: kupak két csavarral
    const svg = S("svg", { viewBox: "0 0 420 230", class: "szim-svg", role: "img", "aria-label": "Két rozsdamentes csavar egy kupakban, a vízbe lógatva" });
    svg.appendChild(S("rect", { x: 20, y: 90, width: 380, height: 125, rx: 10, class: "viz-test" }));
    svg.appendChild(S("rect", { x: 120, y: 30, width: 180, height: 26, rx: 6, class: "kupak" }));
    const csavarB = S("rect", { width: 14, height: 120, y: 56, rx: 3, class: "elektroda" });
    const csavarJ = S("rect", { width: 14, height: 120, y: 56, rx: 3, class: "elektroda" });
    const tavNyil = S("path", { class: "meret-vonal" });
    const tavSzoveg = S("text", { "text-anchor": "middle", class: "szim-felirat vastag" });
    const buborekok = S("g", { class: "buborekok" });
    svg.append(csavarB, csavarJ, tavNyil, tavSzoveg, buborekok);
    svg.appendChild(S("text", { x: 210, y: 24, "text-anchor": "middle", class: "szim-felirat", text: "D11 ──[10 kΩ]── csavar A   ·   csavar B ── D12" }));
    v.bal.appendChild(svg);

    const EC_MAX = 20000;
    const logbol = (s) => Math.pow(10, (s / 1000) * Math.log10(EC_MAX + 1)) - 1;
    const logba = (x) => (Math.log10(x + 1) / Math.log10(EC_MAX + 1)) * 1000;
    const csEc = VE.csuszka({ cim: "A víz valódi vezetőképessége (25 °C-ra)", min: 0, max: 1000, lepes: 0.1, ertek: logba(st.ec), formaz: (s) => ezres(logbol(s)) + " µS/cm", onInput: (s) => { st.ec = logbol(s); st.polar = 0; frissit(); } });
    const csT = VE.csuszka({ cim: "Vízhőmérséklet", min: 0, max: 35, lepes: 0.5, ertek: st.T, formaz: (x) => sz(x, 1) + " °C", onInput: (x) => { st.T = x; frissit(); } });
    const csD = VE.csuszka({ cim: "A két csavar távolsága", min: 0.5, max: 2, lepes: 0.1, ertek: st.d, formaz: (x) => sz(x, 1) + " cm", onInput: (x) => { st.d = x; frissit(); } });
    const kalGomb = el("button", { type: "button", class: "gomb", text: "Kalibrálás 1413 µS/cm-es oldatban („k 1413”)" });
    kalGomb.addEventListener("click", () => {
      // az ismert oldatban mért vezetés (a mostani hőmérsékleten, a mostani távolsággal)
      const g = (1413 * (1 + 0.02 * (st.T - 25))) / cella();
      st.k = 1413 / g;
      st.kalInfo = { T: st.T, d: st.d };
      frissit();
    });
    const dc = VE.kapcsolo("Egyenárammal mérünk (nincs oda-vissza váltás)", (b) => { st.egyenaram = b; st.polar = 0; frissit(); });
    const be = (x) => csEc.beallit(logba(x));
    v.bal.append(csEc.el, VE.gombsor("Példák:", [["Desztillált víz (~1)", () => be(1)], ["Csapvíz (~500)", () => be(500)], ["+ egy csipet só", () => be(st.ec + 150)], ["Sós víz (~5000)", () => be(5000)]]),
      csT.el, csD.el, el("div", { class: "gombsor" }, [kalGomb]), dc.el);

    const tds = modszerKartya({ tipus: "terepi", nev: "DFRobot TDS szenzor", ar: "kb. 5 000 Ft", elv: "Gyári elektróda és panel, váltakozó feszültséggel; a program 25 °C-ra számolja át.", pontossag: "kb. ±10 %, kb. 2000 µS/cm-ig" });
    const diy = modszerKartya({ tipus: "barkacs", nev: "Két rozsdamentes csavar", ar: "kb. 100 Ft", elv: "A víz ellenállását mérjük egy 10 kΩ-os soros ellenálláson át. Az áram iránya mérésenként oda-vissza vált.", pontossag: "kalibrálva jó, de nincs hőkompenzáció: fokonként kb. 2 %-ot téved" });
    v.modszerek.append(tds.el, diy.el);

    function tdsMeres() {
      const vS = Math.min(F.ecFesz(st.ec * 1, st.T), 2.3);
      return F.ecFromVoltage(vS + gauss() * 0.002, st.T);
    }
    function diyMeres(zaj, leptet) {
      const ecT = st.ec * (1 + 0.02 * (st.T - 25));                // hőkompenzáció nélkül: a melegebb víz jobban vezet
      let R = (cella() * 1e6) / Math.max(ecT, 0.01);
      if (st.egyenaram) { R *= 1 + 0.07 * st.polar; if (leptet) st.polar++; }   // buborékok, lerakódás → nő az ellenállás
      const u = Math.min(VREF, (VREF * R) / (O.EC_R_SOROS + R) + (zaj ? gauss() * 0.0008 : 0));
      const Rp = F.diyVizEllenallas(u, VREF);
      const g = F.diyVezetes(Rp);
      return { u, Rp, g, ec: Rp > 0 && st.k > 0 ? g * st.k : null };
    }
    v.also.appendChild(otszor({
      valodi: () => st.ec, egyseg: "µS/cm", tizedes: 0, turesHatar: () => Math.max(5, st.ec * 0.05),
      modszerek: [
        { nev: "DFRobot TDS", egyseg: "µS/cm", meres: tdsMeres, pontossag: () => st.ec * 0.1 },
        { nev: "Két csavar", egyseg: "µS/cm", meres: () => { const m = diyMeres(true, true); return m.ec; } },
      ],
    }));

    function frissit() {
      // rajz
      const kozep = 210, fel = (st.d / 2) * 90;
      csavarB.setAttribute("x", kozep - fel - 14); csavarJ.setAttribute("x", kozep + fel);
      tavNyil.setAttribute("d", "M" + (kozep - fel) + " 196 H" + (kozep + fel));
      tavSzoveg.setAttribute("x", kozep); tavSzoveg.setAttribute("y", 212);
      tavSzoveg.textContent = sz(st.d, 1) + " cm";
      buborekok.replaceChildren();
      if (st.egyenaram && st.polar > 0) {
        for (let i = 0; i < Math.min(14, st.polar * 3); i++) {
          const bal = i % 2 === 0;
          buborekok.appendChild(S("circle", { cx: (bal ? kozep - fel - 7 : kozep + fel + 7) + (Math.random() - 0.5) * 10, cy: 100 + Math.random() * 70, r: 2 + Math.random() * 2.5, class: "buborek" }));
        }
      }
      const t = tdsMeres();
      const telitett = F.ecFesz(st.ec, st.T) >= 2.3;
      tds.frissit({
        ertek: ezres(t) + " µS/cm", elteres: "eltérés: " + elojel((t / st.ec - 1) * 100, 0) + " %", jo: !telitett && Math.abs(t / st.ec - 1) <= 0.1,
        megj: telitett ? "A szenzor a tartománya végén van: ennél többet nem tud mérni." : "",
      });
      const m = diyMeres(false, false);
      const kep = m.Rp < 0 ? ["U (A3) = " + sz(m.u, 3) + " V", "nincs vezetés – túl tiszta a víz,", "vagy levegőben van az elektróda"] : [
        "U (A3) = " + sz(m.u, 3) + " V",
        "R = 10 000 · U ÷ (5 − U) = " + ezres(m.Rp) + " Ω",
        "G = 1 000 000 ÷ R = " + sz(m.g, 1) + " µS",
        st.k > 0 ? "EC = G × k = " + sz(m.g, 1) + " × " + sz(st.k, 3) + " = " + ezres(m.ec) + " µS/cm" : "k = ? → előbb kalibrálni kell!",
      ];
      let megj = "";
      if (st.k > 0 && st.kalInfo) {
        const r = [];
        if (Math.abs(st.kalInfo.d - st.d) > 0.001) r.push("a csavarok távolsága megváltozott a kalibrálás óta (" + sz(st.kalInfo.d, 1) + " → " + sz(st.d, 1) + " cm)");
        if (Math.abs(st.kalInfo.T - st.T) > 0.01) r.push("a víz hőmérséklete más, mint kalibráláskor (" + sz(st.kalInfo.T, 1) + " → " + sz(st.T, 1) + " °C)");
        megj = r.length ? "Figyelem: " + r.join("; ") + "." : "Kalibrálva, ugyanabban a helyzetben – most jól mér.";
      }
      if (m.Rp > 0 && m.u < 0.05) megj = "Nagyon sós víz: az ellenállás olyan kicsi a 10 kΩ-hoz képest, hogy a feszültség alig változik – itt már pontatlan.";
      if (st.egyenaram) megj = "Egyenáram: az elektródákon buborékok és lerakódás keletkeznek, a mérés „elmászik” – mérd meg ötször!";
      diy.frissit({
        ertek: m.Rp < 0 ? "—" : st.k > 0 ? ezres(m.ec) + " µS/cm" : sz(m.g, 1) + " µS (vezetés)",
        elteres: m.ec !== null ? "eltérés: " + elojel((m.ec / st.ec - 1) * 100, 0) + " %" : st.k > 0 ? "" : "kalibrálás nélkül csak vezetést mutat",
        jo: m.ec !== null ? Math.abs(m.ec / st.ec - 1) <= 0.1 : null,
        keplet: kep, megj: megj,
      });
    }
    frissit();
    return {};
  }

  // =====================================================================
  //  4. ZAVAROSSÁG: SEN0189 ↔ LED + LDR (teszt 09)
  // =====================================================================
  function zavMod(tarolo) {
    const v = vaz(tarolo, {
      mitTanit: [
        "Fizika: fényelnyelés és fényszórás (Beer–Lambert-törvény), különböző színű LED-ekkel.",
        "Méréstechnika: zavaró hatások kiszűrése – a differenciális mérés.",
        "Kísérletezés: tejcseppekkel egyszerűen „gyártható” zavarosság.",
      ],
      megj: ["Szemléltetés", "Hogy melyik színű fényt mennyire nyeli el a zavaros víz, és mennyire érzékeny rá az LDR, az alkatrészenként más – itt kitalált, de jellegükben valószerű értékekkel számolunk. Az LDR-ek többsége kadmiumot tartalmaz: elektronikai hulladékként kell leadni."],
      linkek: [["12.5 Zavarosság", "docs/12_oktatasi_szenzorok.md"], ["Tesztprogram: 09_diy_zavarossag", "firmware/tesztek/09_diy_zavarossag/09_diy_zavarossag.ino"]],
    });
    const LEDEK = {
      piros: { nev: "piros", szin: "#ff4b3e", alfa: 0.0030, max: 2.0 },
      zold:  { nev: "zöld",  szin: "#2fd36b", alfa: 0.0045, max: 2.4 },
      kek:   { nev: "kék",   szin: "#3e7bfa", alfa: 0.0065, max: 1.4 },
    };
    const st = { ntu: 37, led: "zold", szobafeny: false, diff: true, tiszta: null, refKulcs: "" };
    const kulcs = () => st.led + "|" + st.szobafeny + "|" + st.diff;

    // rajz: pohár, LED, LDR, takaró doboz
    const svg = S("svg", { viewBox: "0 0 420 230", class: "szim-svg", role: "img", "aria-label": "Átlátszó pohár, az egyik oldalán LED, a másikon fényérzékelő" });
    const takaro = S("rect", { x: 40, y: 20, width: 340, height: 190, rx: 12, class: "takaro" });
    const lampa = S("g", { "aria-hidden": "true" }, [S("circle", { cx: 372, cy: 30, r: 13, fill: "#ffe066" }), S("text", { x: 350, y: 34, "text-anchor": "end", class: "szim-felirat", text: "szobafény" })]);
    const viz = S("rect", { x: 150, y: 70, width: 120, height: 120, rx: 4 });
    const tej = S("rect", { x: 150, y: 70, width: 120, height: 120, rx: 4, fill: "#ffffff" });
    const sugar = S("rect", { x: 112, y: 120, width: 196, height: 18 });
    const led = S("circle", { cx: 106, cy: 129, r: 10 });
    const ldr = S("circle", { cx: 316, cy: 129, r: 11, class: "ldr" });
    svg.append(takaro, lampa, viz, tej, S("path", { d: "M146 52 V186 q0 8 8 8 H266 q8 0 8 -8 V52", class: "pohar" }), sugar, led, ldr,
      S("text", { x: 106, y: 160, "text-anchor": "middle", class: "szim-felirat", text: "LED (D7)" }),
      S("text", { x: 316, y: 162, "text-anchor": "middle", class: "szim-felirat", text: "LDR (A2)" }));
    const takaroSzoveg = S("text", { x: 56, y: 40, class: "szim-felirat vastag", text: "letakarva" });
    svg.appendChild(takaroSzoveg);
    v.bal.appendChild(svg);

    const NTU_MAX = 1000;
    const logbol = (s) => Math.pow(10, (s / 1000) * Math.log10(NTU_MAX + 1)) - 1;
    const logba = (x) => (Math.log10(x + 1) / Math.log10(NTU_MAX + 1)) * 1000;
    const cs = VE.csuszka({ cim: "A víz valódi zavarossága", min: 0, max: 1000, lepes: 0.1, ertek: logba(st.ntu), formaz: (s) => sz(logbol(s), logbol(s) < 10 ? 1 : 0) + " NTU", onInput: (s) => { st.ntu = logbol(s); frissit(); } });
    const be = (x) => cs.beallit(logba(Math.min(NTU_MAX, x)));
    const ledValto = el("div", { class: "valto kicsi", role: "group", "aria-label": "A LED színe" },
      Object.entries(LEDEK).map(([id, l]) => el("button", {
        type: "button", class: "valto-gomb", "aria-pressed": String(id === st.led), "data-led": id, text: l.nev,
        onclick: () => { st.led = id; ledValto.querySelectorAll("button").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.led === id))); frissit(); },
      })));
    const refGomb = el("button", { type: "button", class: "gomb", text: "Tiszta víz referencia („t”)" });
    refGomb.addEventListener("click", () => { st.tiszta = jelSzamol(0, false).jel; st.refKulcs = kulcs(); frissit(); });
    const diff = VE.kapcsolo("Differenciális mérés (LED ki és LED be különbsége)", (b) => { st.diff = b; frissit(); }, true);
    v.bal.append(cs.el,
      VE.gombsor("Példák:", [["Tiszta víz", () => be(0)], ["+ 1 csepp tej", () => be(st.ntu + 30)], ["Pocsolyavíz (~300)", () => be(300)]]),
      el("div", { class: "sor-cimkevel" }, [el("span", { class: "gombsor-cim", text: "LED színe:" }), ledValto]),
      VE.kapcsolo("Szobafény éri (nincs letakarva)", (b) => { st.szobafeny = b; frissit(); }).el,
      diff.el, el("div", { class: "gombsor" }, [refGomb]));

    const sen = modszerKartya({ tipus: "terepi", nev: "SEN0189 zavarosság-szenzor", ar: "kb. 4 000 Ft", elv: "Gyári infravörös LED és fényérzékelő; a program a gyártó görbéjével NTU-ra számol.", pontossag: "közelítő – viszonyításra jó" });
    const ldrK = modszerKartya({ tipus: "barkacs", nev: "LED + fényérzékelő (LDR)", ar: "100–300 Ft", elv: "A pohár egyik oldalán LED, a másikon LDR. Két mérés: LED ki (háttér) és LED be – a különbség a LED fénye.", pontossag: "nem NTU-ban mér, hanem „elnyelés %”-ban – csak összehasonlításra" });
    v.modszerek.append(sen.el, ldrK.el);

    function jelSzamol(ntu, zaj) {
      const l = LEDEK[st.led];
      const atjut = Math.exp(-l.alfa * ntu);
      const ledJel = l.max * atjut;
      const hatter = (st.szobafeny ? 1.1 : 0.05) + (zaj && st.szobafeny ? gauss() * 0.12 : 0);
      const hatter2 = hatter + (zaj && st.szobafeny ? gauss() * 0.03 : 0);   // a két mérés között kicsit változik
      const vilagos = Math.min(4.8, hatter2 + ledJel + (zaj ? gauss() * 0.003 : 0));
      const jel = st.diff ? vilagos - hatter : vilagos;
      return { hatter, vilagos, jel, atjut };
    }
    const senMeres = () => F.turbidityFromVoltage(F.zavarossagFesz(st.ntu) + gauss() * 0.0005);
    const ldrMeres = () => (st.tiszta ? F.ldrElnyeles(jelSzamol(st.ntu, true).jel, st.tiszta) : null);
    v.also.appendChild(otszor({
      valodi: () => st.ntu, egyseg: "NTU", tizedes: 0,
      modszerek: [{ nev: "SEN0189", egyseg: "NTU", meres: senMeres }, { nev: "LED + LDR", egyseg: "%", meres: ldrMeres, tizedes: 1 }],
    }));

    function frissit() {
      const l = LEDEK[st.led];
      const j = jelSzamol(st.ntu, false);
      // rajz
      takaro.setAttribute("visibility", st.szobafeny ? "hidden" : "visible");
      takaroSzoveg.setAttribute("visibility", st.szobafeny ? "hidden" : "visible");
      lampa.setAttribute("visibility", st.szobafeny ? "visible" : "hidden");
      viz.setAttribute("class", "viz-test");
      tej.setAttribute("opacity", (Math.min(1, Math.log10(st.ntu + 1) / 3) * 0.85).toFixed(2));
      led.setAttribute("fill", l.szin);
      led.style.filter = "drop-shadow(0 0 6px " + l.szin + ")";
      sugar.setAttribute("fill", l.szin);
      sugar.setAttribute("opacity", (0.15 + j.atjut * 0.6).toFixed(2));
      ldr.setAttribute("opacity", (0.35 + Math.min(1, j.vilagos / 2.5) * 0.65).toFixed(2));

      const n = senMeres();
      sen.frissit({ ertek: ezres(n) + " NTU", elteres: "eltérés: " + elojel(n - st.ntu, 0) + " NTU", jo: Math.abs(n - st.ntu) <= Math.max(5, st.ntu * 0.2) });

      const kep = [
        "háttér (LED ki): " + sz(j.hatter, 3) + " V",
        "LED be: " + sz(j.vilagos, 3) + " V",
        st.diff ? "jel = " + sz(j.vilagos, 3) + " − " + sz(j.hatter, 3) + " = " + sz(j.jel, 3) + " V" : "jel = " + sz(j.jel, 3) + " V (a háttér is benne van!)",
      ];
      let ertek = "—", megj = "Nyomd meg a „Tiszta víz referencia” gombot: ez lesz a 0 %.";
      if (st.tiszta) {
        const e = F.ldrElnyeles(j.jel, st.tiszta);
        kep.push("elnyelés = 100 · (1 − " + sz(j.jel, 3) + " ÷ " + sz(st.tiszta, 3) + ")", "  = " + sz(e, 1) + " %");
        ertek = sz(e, 1) + " % elnyelés";
        megj = st.refKulcs !== kulcs() ? "Figyelem: a referenciát más beállítással (LED szín, takarás, mérési mód) vettük fel – újra kell venni!" : "A referencia a mostani beállítással készült.";
        if (!st.diff && st.szobafeny) megj = "Szobafényben, differenciális mérés nélkül a háttérfény is a jelbe kerül – a mérés megbízhatatlan.";
      }
      ldrK.frissit({ ertek: ertek, elteres: "", jo: null, keplet: kep, megj: megj });
    }
    frissit();
    return {};
  }

  // =====================================================================
  //  A fül
  // =====================================================================
  VE.szimulatorok.push({
    id: "olcso", ful: "Drága vagy olcsó?", ikon: "⚖", kartya: null,
    epit(panel) {
      const MODOK = [
        ["ho", "🌡 Hőmérséklet", hoMod], ["ph", "⚗ pH", phMod],
        ["ec", "⚡ Vezetőképesség", ecMod], ["zav", "🌫 Zavarosság", zavMod],
      ];
      const tarolo = el("div", { class: "olcso-tarolo" });
      const valto = el("div", { class: "valto mod-valto", role: "group", "aria-label": "Mit hasonlítsunk össze?" });
      MODOK.forEach(([id, nev, fv]) => {
        const b = el("button", { type: "button", class: "valto-gomb", "aria-pressed": "false", "data-mod": id, text: nev });
        b.addEventListener("click", () => {
          valto.querySelectorAll("button").forEach((g) => g.setAttribute("aria-pressed", String(g === b)));
          fv(tarolo);
        });
        valto.appendChild(b);
      });
      panel.append(
        el("div", { class: "szim-fej" }, [
          el("h3", { text: "Drága vagy olcsó? – terepi és barkács szenzorok" }),
          el("p", { text: "A terepi szenzorok drágák és érzékenyek – tanuláshoz nincs szükség ipari minőségre. Itt ugyanazt a vizet megmérheted a drága terepi és az olcsó barkács szenzorral is: kiderül, mennyit téved az olcsó, és mire elég." }),
        ]),
        el("p", { class: "szabaly" }, [el("strong", { text: "Szabály: " }), "az oktatási szenzorok csak pohárban, vödörben, akváriumban dolgoznak – a folyóba nem tesszük őket tartósan."]),
        valto, tarolo,
        el("div", { class: "info-blokk halvany-blokk mire-eleg" }, [
          el("h4", { text: "Mire elég az olcsó szenzor?" }),
          el("p", { text: "A változások és a „melyik nagyobb?” kérdések megválaszolására, és a mérési elv megértésére. Hivatalos mérésre egyik sem alkalmas – a folyó valódi adatait a terepi doboz gyűjti." }),
        ])
      );
      valto.firstChild.click();
      return {};
    },
  });
})();

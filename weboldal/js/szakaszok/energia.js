// =====================================================================
//  4. rész: ENERGIA – elég-e a napelem?
//  A számolás: VE.energiaKalk (js/fizika/energia.js, a tools/energia_kalkulator.py
//  JavaScript-változata). Minden érték becslés – a dobozt még nem mértük meg.
// =====================================================================
window.VE = window.VE || {};

(function () {
  const el = (t, a, g) => VE.el(t, a, g);
  const S = (t, a, g) => VE.svg(t, a, g);
  const E = VE.energiaKalk;
  const sz = (x, t) => VE.szam(x, t);
  // „decemberben”, „januárban” – a hónap ragja a hangrendtől függ
  const HONAP_BAN = ["januárban", "februárban", "márciusban", "áprilisban", "májusban", "júniusban",
    "júliusban", "augusztusban", "szeptemberben", "októberben", "novemberben", "decemberben"];
  const nevelo = (n) => (n === 1 || n === 5 ? "az " : "a ");   // „az 5. napján”, „a 4. napján”
  const st = { intervallum: 15, gsm: true, napelemW: 6, cellak: 2, honap: 11, kodosNapok: 10, tpl: true };
  const dom = {};

  // ---------- közös tooltip ----------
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
  function tippEl() { if (tipp) tipp.hidden = true; }
  function tippel(elem, sorokFv) {
    elem.addEventListener("mousemove", (ev) => tippMutat(ev, sorokFv(ev)));
    elem.addEventListener("mouseleave", tippEl);
  }

  // ---------- vezérlők ----------
  function valto(cim, elemek, aktiv, onValt) {
    const g = el("div", { class: "valto kicsi", role: "group", "aria-label": cim });
    elemek.forEach(([ertek, felirat]) => {
      const b = el("button", { type: "button", class: "valto-gomb", "aria-pressed": String(ertek === aktiv), text: felirat });
      b.addEventListener("click", () => {
        g.querySelectorAll("button").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
        onValt(ertek);
      });
      g.appendChild(b);
    });
    return el("div", { class: "e-sor" }, [el("span", { class: "gombsor-cim", text: cim }), g]);
  }

  function vezerlok() {
    const t = dom.beall;
    const intervallum = VE.csuszka({
      cim: "Mérési időköz", min: 5, max: 60, lepes: 5, ertek: st.intervallum,
      formaz: (v) => v + " perc (" + Math.round(24 * 60 / v) + " mérés/nap)", onInput: (v) => { st.intervallum = v; frissit(); },
    });
    const honapSel = el("select", { id: "e-honap", class: "e-select" },
      E.HONAPOK.map((h, i) => el("option", { value: i, text: h, selected: i === st.honap })));
    honapSel.addEventListener("change", () => { st.honap = Number(honapSel.value); frissit(); });
    dom.honapSel = honapSel;
    const kod = VE.csuszka({
      cim: "Ködös, borult napok egymás után", min: 0, max: 20, lepes: 1, ertek: st.kodosNapok,
      formaz: (v) => v + " nap", onInput: (v) => { st.kodosNapok = v; frissit(); },
    });
    const tpl = VE.kapcsolo("TPL5110 időzítő: a mérések között teljesen lekapcsol", (b) => { st.tpl = b; frissit(); }, true);
    t.append(
      el("h3", { text: "Beállítások" }),
      intervallum.el,
      valto("Adatküldés:", [[true, "mobilhálózat"], [false, "WiFi"]], st.gsm, (v) => { st.gsm = v; frissit(); }),
      valto("Napelem:", [[5, "5 W"], [6, "6 W"], [10, "10 W"]], st.napelemW, (v) => { st.napelemW = v; frissit(); }),
      valto("Akku:", [[1, "1 cella"], [2, "2 cella"], [3, "3"], [4, "4"]], st.cellak, (v) => { st.cellak = v; frissit(); }),
      el("div", { class: "e-sor" }, [el("label", { class: "gombsor-cim", for: "e-honap", text: "Hónap:" }), honapSel]),
      kod.el, tpl.el,
      el("p", { class: "megjegyzes", text: "Minden szám becslés: a tools/energia_kalkulator.py értékeiből. Ha megépült a doboz, a mért áramfelvételt kell beírni." })
    );
  }

  // ---------- mutatók ----------
  function mutatok() {
    const napiWh = E.napi(st), term = E.termeles(st.napelemW, st.honap), merleg = term - napiWh;
    const c = E.ciklus(st.gsm);
    const csempe = (cim, ertek, al, osztaly) => el("div", { class: "e-mutato " + (osztaly || "") }, [
      el("span", { class: "e-m-cim", text: cim }), el("span", { class: "e-m-ertek", text: ertek }), el("span", { class: "e-m-al", text: al }),
    ]);
    const nap = E.kibirja(st);
    dom.mutatok.replaceChildren(
      csempe("Egy mérés", sz(c.ossz * 1000, 1) + " mWh", st.gsm ? "mobilhálózattal" : "WiFi-vel"),
      csempe("Naponta", sz(napiWh, 2) + " Wh", Math.round(24 * 60 / st.intervallum) + " mérés + alvás"),
      csempe("Napelem " + HONAP_BAN[st.honap], sz(term, 1) + " Wh/nap", st.napelemW + " W-os panel"),
      csempe("Mérleg", (merleg >= 0 ? "+" : "−") + sz(Math.abs(merleg), 1) + " Wh/nap", E.ertekeles(term, napiWh), merleg < 0 ? "rossz" : term < 1.5 * napiWh ? "figyel" : "jo"),
      csempe("Napfény nélkül", sz(nap, 1) + " nap", (st.cellak * E.P.CELLA_MAH) + " mAh, 80% használható")
    );
  }

  // ---------- 1. egy ciklus energiája (vízszintes, rétegzett sáv) ----------
  const RESZEK = [
    { id: "arduino", nev: "Arduino", szin: "--e-arduino" },
    { id: "radio", nev: "modem / WiFi", szin: "--e-radio" },
    { id: "szenzor", nev: "szenzorok", szin: "--e-szenzor" },
  ];
  function ciklusRajz() {
    const c = E.ciklus(st.gsm);
    const W = 640, H = 64, B = 4, J = 4, RES = 2;
    const svg = S("svg", { viewBox: "0 0 " + W + " " + H, class: "e-svg", role: "img", "aria-label": "Egy mérési ciklus energiája összetevőnként" });
    let x = B;
    const teljes = W - B - J - RES * (RESZEK.length - 1);
    const cimkek = el("div", { class: "e-cimkek" });
    RESZEK.forEach((r, i) => {
      const w = Math.max(2, (c[r.id] / c.ossz) * teljes);
      const rect = S("rect", { x, y: 8, width: w, height: 30, rx: i === 0 || i === RESZEK.length - 1 ? 4 : 0, fill: "var(" + r.szin + ")", class: "e-szelet" });
      const szoveg = [r.nev, sz(c[r.id] * 1000, 2) + " mWh (" + Math.round(c[r.id] / c.ossz * 100) + "%)"];
      tippel(rect, () => szoveg);
      svg.appendChild(rect);
      x += w + RES;
      cimkek.appendChild(el("span", null, [el("i", { style: "background: var(" + r.szin + ")" }), r.nev + ": ", el("strong", { text: sz(c[r.id] * 1000, 1) + " mWh" }), " (" + Math.round(c[r.id] / c.ossz * 100) + "%)"]));
    });
    svg.appendChild(S("text", { x: W - J, y: 56, "text-anchor": "end", class: "e-felirat", text: "összesen " + sz(c.ossz * 1000, 2) + " mWh" }));
    dom.ciklus.replaceChildren(
      el("h3", { text: "Mire megy el egy mérés energiája?" }),
      el("p", { class: "halvany", text: st.gsm
        ? "Az Arduino kb. 75 másodpercig van bekapcsolva, a modem kb. 60-ig – a kalkulátor óvatos becslése szerint."
        : "WiFi módban rövidebb a ciklus (kb. 45 s), és nincs modem – ezért feleannyi az energia." }),
      svg, cimkek
    );
  }

  // ---------- 2. havi termelés vs. fogyasztás ----------
  function honapRajz() {
    const napiWh = E.napi(st);
    const term = E.HONAPOK.map((_, i) => E.termeles(st.napelemW, i));
    const W = 760, H = 270, B = 44, J = 150, F = 32, A = 34;
    const maxV = Math.max(Math.ceil(Math.max(...term, napiWh) / 5) * 5, 5);
    const Y = (v) => H - A - (v / maxV) * (H - A - F);
    const sav = (W - B - J) / 12, bw = Math.min(34, sav - 10);
    const svg = S("svg", { viewBox: "0 0 " + W + " " + H, class: "e-svg szeles", role: "img", "aria-label": "A napelem havi termelése és a doboz napi fogyasztása" });
    const lepes = maxV > 30 ? 10 : 5;
    for (let v = 0; v <= maxV; v += lepes) {
      svg.appendChild(S("line", { x1: B, y1: Y(v), x2: W - J + 10, y2: Y(v), class: "e-racs" }));
      svg.appendChild(S("text", { x: B - 6, y: Y(v) + 4, "text-anchor": "end", class: "e-felirat", text: String(v) }));
    }
    svg.appendChild(S("text", { x: 4, y: 12, class: "e-felirat", text: "Wh/nap" }));
    const minI = term.indexOf(Math.min(...term));
    term.forEach((v, i) => {
      const x = B + i * sav + (sav - bw) / 2;
      const keves = v < napiWh;
      const g = S("g", { class: "e-oszlop" + (i === st.honap ? " kivalasztott" : ""), tabindex: 0, role: "button", "aria-label": E.HONAPOK[i] + ": " + sz(v, 1) + " Wh/nap" });
      g.appendChild(S("rect", { x: x - 3, y: F, width: bw + 6, height: H - A - F, class: "e-talalat" }));   // nagyobb érzékelő terület
      g.appendChild(S("path", { d: oszlopUt(x, Y(v), bw, H - A), class: "e-oszlop-test" }));
      g.appendChild(S("text", { x: x + bw / 2, y: H - A + 15, "text-anchor": "middle", class: "e-felirat", text: E.HONAPOK[i].slice(0, 3) }));
      if (keves) g.appendChild(S("text", { x: x + bw / 2, y: Y(v) - 6, "text-anchor": "middle", class: "e-figy", text: "⚠" }));
      else if (i === st.honap || i === minI) g.appendChild(S("text", { x: x + bw / 2, y: Y(v) - 6, "text-anchor": "middle", class: "e-ertek", text: sz(v, 1) }));
      tippel(g, () => [E.HONAPOK[i], "termelés: " + sz(v, 1) + " Wh/nap", "mérleg: " + (v - napiWh >= 0 ? "+" : "−") + sz(Math.abs(v - napiWh), 1) + " Wh/nap", E.ertekeles(v, napiWh)]);
      const valaszt = () => { st.honap = i; dom.honapSel.value = i; frissit(); };
      g.addEventListener("click", valaszt);
      g.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); valaszt(); } });
      svg.appendChild(g);
    });
    // a fogyasztás vonala
    svg.appendChild(S("line", { x1: B, y1: Y(napiWh), x2: W - J + 10, y2: Y(napiWh), class: "e-fogy-vonal" }));
    svg.appendChild(S("text", { x: W - J + 16, y: Y(napiWh) + 4, class: "e-felirat vastag", text: "fogyasztás: " + sz(napiWh, 2) }));
    svg.appendChild(S("line", { x1: B, y1: H - A, x2: W - J + 10, y2: H - A, class: "e-tengely" }));
    const hiany = term.filter((v) => v < napiWh).length;
    dom.honapok.replaceChildren(
      el("h3", { text: "Elég-e a napelem? – havi átlagos termelés" }),
      el("p", { class: "halvany", text: hiany
        ? "⚠ " + hiany + " hónapban a napelem átlagosan sem termel annyit, amennyit a doboz fogyaszt – ilyenkor az akku folyamatosan merül."
        : "Havi átlagban minden hónapban többet termel a napelem, mint amennyit a doboz fogyaszt. A veszély a hosszú, ködös téli időszak – lent kipróbálhatod." }),
      el("div", { class: "e-gorget" }, svg),
      el("div", { class: "e-jelmagy" }, [
        el("span", null, [el("i", { style: "background: var(--e-nap)" }), "napelem termelése (" + st.napelemW + " W, 35°, déli tájolás)"]),
        el("span", null, [el("i", { class: "vonal" }), "a doboz napi fogyasztása"]),
        el("span", { text: "⚠ kevesebb, mint a fogyasztás" }),
      ]),
      tablazat(term, napiWh)
    );
  }
  // oszlop: csak a felső végén lekerekített (4 px), a tengelyen egyenes
  function oszlopUt(x, y, w, alap) {
    const r = Math.min(4, (alap - y) / 2, w / 2);
    return "M" + x + " " + alap + " V" + (y + r) + " q0 -" + r + " " + r + " -" + r + " H" + (x + w - r) + " q" + r + " 0 " + r + " " + r + " V" + alap + " Z";
  }
  function tablazat(term, napiWh) {
    return el("details", { class: "e-tabla" }, [
      el("summary", { text: "Táblázatban" }),
      el("div", { class: "tabla-keret" }, el("table", { class: "kis-tabla" }, [
        el("thead", null, el("tr", null, ["Hónap", "Termelés (Wh/nap)", "Mérleg (Wh/nap)", "Értékelés"].map((s) => el("th", { text: s })))),
        el("tbody", null, term.map((v, i) => el("tr", null, [
          el("td", { text: E.HONAPOK[i] }), el("td", { text: sz(v, 1) }),
          el("td", { text: (v - napiWh >= 0 ? "+" : "−") + sz(Math.abs(v - napiWh), 1) }), el("td", { text: E.ertekeles(v, napiWh) }),
        ]))),
      ])),
    ]);
  }

  // ---------- 3. az akku töltöttsége napokra lebontva ----------
  const KOD_ELOTT = 3, NAPOK = 28, KOD_TERMELES = 0.1;
  function akkuRajz() {
    const r = E.szimulal(Object.assign({}, st, { kodElott: KOD_ELOTT, napok: NAPOK, kodTermeles: KOD_TERMELES, indulo: 80 }));
    const W = 760, H = 260, B = 44, J = 128, F = 18, A = 34;
    const X = (h) => B + (h / (NAPOK * 24)) * (W - B - J);
    const Y = (soc) => H - A - (soc / 100) * (H - A - F);
    const svg = S("svg", { viewBox: "0 0 " + W + " " + H, class: "e-svg szeles", role: "img", "aria-label": "Az akku töltöttsége " + NAPOK + " napon át, ködös időszakkal" });
    if (st.kodosNapok > 0) {
      svg.appendChild(S("rect", { x: X(KOD_ELOTT * 24), y: F, width: X((KOD_ELOTT + st.kodosNapok) * 24) - X(KOD_ELOTT * 24), height: H - A - F, class: "e-kod" }));
      svg.appendChild(S("text", { x: X(KOD_ELOTT * 24) + 6, y: H - A - 8, class: "e-felirat", text: "ködös napok" }));
    }
    [0, 25, 50, 75, 100].forEach((v) => {
      svg.appendChild(S("line", { x1: B, y1: Y(v), x2: W - J, y2: Y(v), class: "e-racs" }));
      svg.appendChild(S("text", { x: B - 6, y: Y(v) + 4, "text-anchor": "end", class: "e-felirat", text: v + "%" }));
    });
    // a napok kezdete: 1., 8., 15., 22. nap
    for (let n = 0; n < NAPOK; n += 7) svg.appendChild(S("text", { x: X(n * 24), y: H - A + 16, "text-anchor": "middle", class: "e-felirat", text: (n + 1) + ". nap" }));
    // küszöbök (feliratozva, nem csak színnel)
    const kuszob = (soc, cimke, osztaly) => {
      svg.appendChild(S("line", { x1: B, y1: Y(soc), x2: W - J, y2: Y(soc), class: "e-kuszob " + osztaly }));
      svg.appendChild(S("text", { x: W - J + 6, y: Y(soc) + 4, class: "e-felirat vastag", text: cimke }));
    };
    kuszob(r.gyengeSoc, "AKKU_GYENGE " + sz(r.kusz.gyenge, 2) + " V", "figyel");
    kuszob(r.kritSoc, "nem mér " + sz(r.kusz.krit, 2) + " V", "rossz");
    // a görbe
    const d = r.pontok.map((p, i) => (i ? "L" : "M") + X(p.h).toFixed(1) + " " + Y(p.soc).toFixed(1)).join(" ");
    svg.appendChild(S("path", { d, class: "e-akku-vonal" }));
    const jelol = (h, felirat) => {
      if (h === null) return;
      const p = r.pontok[h];
      svg.appendChild(S("circle", { cx: X(h), cy: Y(p.soc), r: 5, class: "e-esemeny" }));
      svg.appendChild(S("text", { x: X(h) + 8, y: Y(p.soc) - 8, class: "e-felirat vastag", text: felirat }));
    };
    jelol(r.elsoGyenge, "AKKU_GYENGE");
    if (r.elsoKrit !== null && r.elsoKrit - (r.elsoGyenge || 0) > 18) jelol(r.elsoKrit, "leáll a mérés");
    else if (r.elsoKrit !== null) jelol(r.elsoKrit, "");
    svg.appendChild(S("line", { x1: B, y1: H - A, x2: W - J, y2: H - A, class: "e-tengely" }));
    // célkereszt
    const kereszt = S("line", { y1: F, y2: H - A, class: "e-kereszt", visibility: "hidden" });
    const pont = S("circle", { r: 5, class: "e-kereszt-pont", visibility: "hidden" });
    const fogo = S("rect", { x: B, y: F, width: W - B - J, height: H - A - F, class: "e-talalat" });
    svg.append(kereszt, pont, fogo);
    fogo.addEventListener("mousemove", (ev) => {
      const bx = svg.getBoundingClientRect();
      const xv = (ev.clientX - bx.left) / bx.width * W;
      const h = Math.max(0, Math.min(r.pontok.length - 1, Math.round((xv - B) / (W - B - J) * NAPOK * 24)));
      const p = r.pontok[h];
      kereszt.setAttribute("x1", X(h)); kereszt.setAttribute("x2", X(h)); kereszt.setAttribute("visibility", "visible");
      pont.setAttribute("cx", X(h)); pont.setAttribute("cy", Y(p.soc)); pont.setAttribute("visibility", "visible");
      tippMutat(ev, [(p.nap + 1) + ". nap, " + String(h % 24).padStart(2, "0") + ":00" + (p.kodos ? " (ködös)" : ""),
        "töltöttség: " + Math.round(p.soc) + "% (kb. " + sz(p.v, 2) + " V)",
        p.allapot === "kritikus" ? "nem mér, nem küld" : p.allapot === "gyenge" ? "mér, de AKKU_GYENGE" : "rendben"]);
    });
    fogo.addEventListener("mouseleave", () => { kereszt.setAttribute("visibility", "hidden"); pont.setAttribute("visibility", "hidden"); tippEl(); });

    // összefoglaló szöveg
    const minSoc = Math.min(...r.pontok.map((p) => p.soc));
    const napOra = (h) => nevelo(Math.floor(h / 24) + 1) + (Math.floor(h / 24) + 1) + ". nap";
    let osszegzes;
    if (r.elsoKrit !== null) {
      osszegzes = napOra(r.elsoGyenge).replace(/^a/, "A") + "ján megjelenik az AKKU_GYENGE, " + napOra(r.elsoKrit) + "ján a doboz leáll: kb. " + r.elvesztett + " mérés marad ki, amíg a nap újra fel nem tölti az akkut.";
    } else if (r.elsoGyenge !== null) {
      osszegzes = napOra(r.elsoGyenge).replace(/^a/, "A") + "ján AKKU_GYENGE figyelmeztetés jön, de a doboz végig mér. A legalacsonyabb töltöttség kb. " + Math.round(minSoc) + "%.";
    } else {
      osszegzes = "Az akku kibírja: a legalacsonyabb töltöttség kb. " + Math.round(minSoc) + "% – figyelmeztetés sincs.";
    }
    const tel = st.honap === 11 || st.honap <= 1;
    dom.akku.replaceChildren(
      el("h3", { text: "Mi történik egy hosszú, ködös időszakban?" }),
      el("p", { class: "halvany", text: E.HONAPOK[st.honap].replace(/^./, (c) => c.toUpperCase()) + ", " + st.kodosNapok + " ködös nap " + nevelo(KOD_ELOTT + 1) + (KOD_ELOTT + 1) + ". naptól (ilyenkor a napelem csak kb. 10%-ot termel). Nappal tölt, éjjel merül – vidd az egeret a görbére!" }),
      el("div", { class: "e-gorget" }, svg),
      el("div", { class: "e-jelmagy" }, [
        el("span", null, [el("i", { style: "background: var(--e-akku)" }), "az akku töltöttsége (indulás: 80%)"]),
        el("span", null, [el("i", { class: "vonal figyel" }), "AKKU_GYENGE küszöb"]),
        el("span", null, [el("i", { class: "vonal rossz" }), "itt leáll a mérés"]),
      ]),
      el("p", { class: "e-osszegzes", text: osszegzes }),
      tel ? el("p", { class: "megjegyzes", text: "Télen figyelj arra is: Li-ion akkut 0 °C alatt nem szabad tölteni – fagyos napokon a töltés leállhat, ezt is az akku tartaléka fedezi." }) : null,
      el("p", { class: "megjegyzes", text: "Szemléltetés: a feszültség–töltöttség kapcsolat és a nappalok hossza közelítő érték; a napi termelés a kalkulátor havi átlaga." })
    );
  }

  // ---------- 4. miért kell a TPL5110? ----------
  function tplRajz() {
    const vele = E.napi(Object.assign({}, st, { tpl: true })), nelkule = E.napi(Object.assign({}, st, { tpl: false }));
    const term = E.termeles(st.napelemW, st.honap);
    const max = Math.max(vele, nelkule, term) * 1.1;
    const sor = (cim, v, osztaly, megj) => el("div", { class: "e-hasonlit" }, [
      el("span", { class: "e-h-cim", text: cim }),
      el("span", { class: "e-h-sav" }, el("span", { class: osztaly, style: "width:" + (v / max * 100).toFixed(1) + "%" })),
      el("span", { class: "e-h-ertek", text: sz(v, 2) + " Wh/nap" }),
      megj ? el("span", { class: "e-h-megj", text: megj }) : null,
    ]);
    dom.tpl.replaceChildren(
      el("h3", { text: "Miért kell a TPL5110?" }),
      el("p", { class: "halvany", text: "Az UNO R4 WiFi „alvó” módban is több tíz mA-t fogyaszt (itt: " + E.ARDUINO_ALVAS_MA + " mA-rel számolunk). A TPL5110 a mérések között teljesen elveszi az áramát." }),
      sor("TPL5110-zel", vele, "e-h-vele", sz(E.hasznalhatoWh(st.cellak) / vele, 1) + " nap napfény nélkül"),
      sor("csak alvással", nelkule, "e-h-nelkule", sz(E.hasznalhatoWh(st.cellak) / nelkule, 1) + " nap napfény nélkül"),
      sor("napelem (" + E.HONAPOK[st.honap] + ")", term, "e-h-nap", nelkule > term ? "⚠ TPL5110 nélkül ez sem elég" : "")
    );
  }

  // ---------- 5. napelem + töltő kvíz ----------
  function kvizRajz() {
    let panel = "6v", tolto = "dfr";
    const valasz = el("div", { class: "e-kviz-valasz", "aria-live": "polite" });
    const ertekel = () => {
      const r = E.parositas(panel, tolto);
      valasz.className = "e-kviz-valasz " + (r.jo ? "jo" : "rossz");
      valasz.replaceChildren(el("strong", { text: (r.jo ? "✔ " : "✖ ") + (r.jo ? "Mehet!" : "Nem jó!") }), " " + r.szoveg);
    };
    dom.kviz.replaceChildren(
      el("h3", { text: "Kvíz: jó-e ez a napelem ehhez a töltőhöz?" }),
      el("p", { class: "halvany", text: "A panel üresjárási feszültsége (Voc) napon kb. 20%-kal nagyobb a névlegesnél – és nem lehet több, mint amit a töltő elvisel." }),
      valto("Napelem:", E.PANELEK.map((p) => [p.id, p.nev]), panel, (v) => { panel = v; ertekel(); }),
      valto("Töltő:", E.TOLTOK.map((t) => [t.id, t.id === "dfr" ? "DFRobot DFR0559" : "Waveshare (C)"]), tolto, (v) => { tolto = v; ertekel(); }),
      valasz,
      el("p", { class: "megjegyzes" }, ["Részletek: ", el("a", { href: VE.repoLink("docs/04_energiaellatas.md"), target: "_blank", rel: "noopener", text: "04_energiaellatas.md, 4.1.1" })])
    );
    ertekel();
  }

  function frissit() {
    mutatok(); ciklusRajz(); honapRajz(); akkuRajz(); tplRajz();
  }

  VE.energiaSzakasz = {
    init() {
      ["beall", "mutatok", "ciklus", "honapok", "akku", "tpl", "kviz"].forEach((id) => { dom[id] = document.getElementById("energia-" + id); });
      vezerlok();
      kvizRajz();
      frissit();
    },
  };
})();

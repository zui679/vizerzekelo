// =====================================================================
//  Áramfelvétel-grafikon a lejátszóhoz: mennyi áramot vesz fel a doboz
//  az akkuból a ciklus egyes lépéseiben (becslés, VE.energia alapján).
//  Az 5 V-os fogyasztók áramát átszámoljuk az akku oldalára:
//     I_akku = I_5V × 5 V ÷ 0,85 ÷ 3,7 V
// =====================================================================
window.VE = window.VE || {};

(function () {
  const S = (t, a, g) => VE.svg(t, a, g);
  const el = (t, a, g) => VE.el(t, a, g);
  const E = VE.energia;
  const otVoltrol = (mA) => (mA * E.ARDUINO_V) / E.HATASFOK_5V / E.AKKU_V;   // 5 V-os mA → akku mA

  const RETEGEK = [
    { id: "arduino", nev: "Arduino", szin: "--e-arduino" },
    { id: "szenzor", nev: "szenzorok", szin: "--e-szenzor" },
    { id: "radio", nev: "modem / WiFi", szin: "--e-radio" },
  ];

  // egy lépés áramfelvétele az akkuból, rétegenként (mA)
  VE.lepesAram = function (l, gsm) {
    const be = (id) => l.tap.includes(id);
    if (!be("arduino")) return { arduino: 0, szenzor: 0, radio: 0, alvo: E.ALVO_MA };
    let szenzor = 0;
    Object.entries(E.SZENZOR_MA).forEach(([id, mA]) => { if (be(id)) szenzor += otVoltrol(mA); });
    let radio = 0;
    if (be("modem")) radio += E.MODEM_MA;                                      // a modem közvetlenül az akkuról
    if (!gsm && (l.id === "wifi" || l.id === "kuldes")) radio += otVoltrol(E.WIFI_MA);
    return { arduino: otVoltrol(E.ARDUINO_MA), szenzor, radio, alvo: E.ALVO_MA };
  };
  const osszes = (a) => a.arduino + a.szenzor + a.radio;

  VE.aramGrafikon = function (tarolo) {
    const W = 760, H = 200, B = 46, J = 12, F = 16, A = 30;   // szélesség, magasság, margók
    const MAX_MA = 350;
    const svg = S("svg", { viewBox: "0 0 " + W + " " + H, class: "aram-svg", role: "img", "aria-label": "Az akkuból felvett áram a mérési ciklus alatt" });
    const most = el("span", { class: "aram-most" });
    const eddig = el("span", { class: "aram-eddig" });
    const osszesito = el("p", { class: "aram-osszesito" });
    tarolo.replaceChildren(
      el("div", { class: "aram-fej" }, [
        el("h3", null, ["Áramfelvétel az akkuból ", el("span", { class: "halvany", text: "(becslés)" })]),
        el("div", { class: "aram-mero" }, [most, eddig]),
      ]),
      el("div", { class: "e-gorget" }, svg),
      el("div", { class: "aram-jelmagy" }, RETEGEK.map((r) => el("span", null, [el("i", { style: "background: var(" + r.szin + ")" }), r.nev]))),
      osszesito,
      el("p", { class: "megjegyzes", text: "A modem adáskor rövid ideig akár 2 A-t is felvesz – a grafikon az átlagot mutatja. A számok az energia-kalkulátor becslései (tools/energia_kalkulator.py); ha megépül a doboz, mérni kell." })
    );

    let lepesek = [], idok = [], aramok = [], ossz = 0, gsm = true;
    const X = (t) => B + (t / Math.max(ossz, 1)) * (W - B - J);
    const Y = (mA) => H - A - (Math.min(mA, MAX_MA) / MAX_MA) * (H - A - F);
    let kurzor, takaro;

    function rajzol() {
      svg.replaceChildren();
      // rács, tengelyek
      [0, 100, 200, 300].forEach((mA) => {
        svg.appendChild(S("line", { x1: B, y1: Y(mA), x2: W - J, y2: Y(mA), class: "aram-racs" }));
        svg.appendChild(S("text", { x: B - 6, y: Y(mA) + 4, "text-anchor": "end", class: "szim-felirat", text: String(mA) }));
      });
      svg.appendChild(S("text", { x: 4, y: F - 4, class: "szim-felirat", text: "mA" }));
      const lepes = ossz > 100 ? 30 : ossz > 40 ? 10 : 5;
      for (let t = 0; t <= ossz + 0.01; t += lepes) {
        svg.appendChild(S("text", { x: X(t), y: H - A + 16, "text-anchor": "middle", class: "szim-felirat", text: t + " s" }));
      }
      // rétegzett sávok lépésenként
      lepesek.forEach((l, i) => {
        if (l.gyorsitott) return;
        const a = aramok[i];
        let alap = 0;
        RETEGEK.forEach((r) => {
          const v = a[r.id];
          if (v <= 0) return;
          svg.appendChild(S("rect", {
            x: X(idok[i]), y: Y(alap + v), width: Math.max(0.5, X(idok[i] + l.ido_s) - X(idok[i])), height: Y(alap) - Y(alap + v),
            fill: "var(" + r.szin + ")", class: "aram-sav",
          }));
          alap += v;
        });
        // lépéshatár + rövid név a hosszabb lépések fölött
        if (X(idok[i] + l.ido_s) - X(idok[i]) > 34) {
          svg.appendChild(S("text", { x: (X(idok[i]) + X(idok[i] + l.ido_s)) / 2, y: Y(osszes(a)) - 5, "text-anchor": "middle", class: "aram-cimke", text: l.rovid }));
        }
      });
      svg.appendChild(S("line", { x1: B, y1: H - A, x2: W - J, y2: H - A, class: "tengely" }));
      takaro = S("rect", { y: F - 4, height: H - A - F + 4, class: "aram-takaro" });
      kurzor = S("line", { y1: F - 4, y2: H - A, class: "aram-kurzor" });
      svg.append(takaro, kurzor);
    }

    // energia a ciklus elejétől t másodpercig (mWh)
    function energia(t) {
      let wh = 0;
      lepesek.forEach((l, i) => {
        if (l.gyorsitott) return;
        const d = Math.max(0, Math.min(l.ido_s, t - idok[i]));
        wh += (osszes(aramok[i]) / 1000) * E.AKKU_V * (d / 3600);
      });
      return wh * 1000;
    }

    return {
      beallit(ujLepesek, ujGsm) {
        lepesek = ujLepesek; gsm = ujGsm;
        idok = []; aramok = []; ossz = 0;
        lepesek.forEach((l) => {
          idok.push(ossz);
          aramok.push(VE.lepesAram(l, gsm));
          if (!l.gyorsitott) ossz += l.ido_s;
        });
        rajzol();
        const ciklusMwh = energia(ossz);
        const alvoMwh = E.ALVO_MA / 1000 * E.AKKU_V * 24 * 1000;
        const napiWh = (ciklusMwh * E.MERES_NAPONTA + alvoMwh) / 1000;
        osszesito.replaceChildren(
          "Egy ilyen ciklus: ", el("strong", { text: "kb. " + VE.szam(ciklusMwh, 1) + " mWh" }),
          " · ha egész nap ilyen lenne (" + E.MERES_NAPONTA + " mérés + alvás): ", el("strong", { text: "kb. " + VE.szam(napiWh, 2) + " Wh/nap" }),
          gsm ? ". (Az energia-kalkulátor óvatosabban, 75 s-os ciklussal 2,1 Wh/nappal számol.)"
              : ". (WiFi módban az energia-kalkulátor óvatosabban, 45 s-os ciklussal 1,0 Wh/nappal számol.)"
        );
      },
      // i: a lépés indexe, arany: hol tart benne (0–1)
      mutat(i, arany) {
        const l = lepesek[i];
        if (!l) return;
        const a = aramok[i];
        if (l.gyorsitott) {
          most.textContent = "most: " + VE.szam(a.alvo, 1) + " mA (alvás)";
          eddig.textContent = "";
          kurzor.setAttribute("x1", B); kurzor.setAttribute("x2", B);
          takaro.setAttribute("x", B); takaro.setAttribute("width", W - J - B);
          return;
        }
        const t = idok[i] + l.ido_s * arany;
        most.textContent = "most: " + Math.round(osszes(a)) + " mA";
        eddig.textContent = "eddig: " + VE.szam(energia(t), 2) + " mWh";
        const x = X(t);
        kurzor.setAttribute("x1", x); kurzor.setAttribute("x2", x);
        takaro.setAttribute("x", x); takaro.setAttribute("width", Math.max(0, W - J - x));
      },
    };
  };
})();

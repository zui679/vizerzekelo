// =====================================================================
//  3. rész: MŰKÖDÉS – a mérési ciklus lejátszása, forgatókönyvekkel
//  Az adatok: VE.ciklus, VE.forgatokonyvek (js/adatok/ciklus.js)
// =====================================================================
window.VE = window.VE || {};

(function () {
  const el = (t, a, g) => VE.el(t, a, g);

  const ALVAS_MS = 3000;     // az alvás lejátszása (gyorsítva)
  const MIN_LEPES_MS = 1300; // a nagyon rövid lépések is látszódjanak

  let abra, matrix, lepesek = [], idx = 0, fut = false, seb = 3;
  let c = null, fk = "ok", aram = null;   // a mostani ciklus (VE.ciklus eredménye) és a forgatókönyv
  let kezdet = 0, kiirtSorok = 0, aktSorok = [], raf = null;
  let szunetArany = null;   // ha lejátszás közben állítottuk meg: hol tartott a lépés
  const dom = {};

  // ---------- segédek ----------
  // a hosszú várakozások (pl. 2 perc hálózatkeresés) lejátszása legfeljebb max_ms
  function lepesIdo(l) {
    if (l.gyorsitott) return ALVAS_MS;
    return Math.min(l.max_ms || Infinity, Math.max(MIN_LEPES_MS, (l.ido_s * 1000) / seb));
  }

  function sorokFor(l) { return l.soros || []; }

  // a kezdéstől (ébredéstől) eltelt idő az adott lépés elején
  function idoElotte(i) {
    let s = 0;
    for (let j = 0; j < i; j++) if (!lepesek[j].gyorsitott) s += lepesek[j].ido_s;
    return s;
  }

  function idoKiir(i, arany) {
    const l = lepesek[i];
    if (aram) aram.mutat(i, arany);
    if (l.gyorsitott) {
      const mp = Math.round(l.ido_s * arany);
      dom.ido.textContent = "alvás " + Math.floor(mp / 60) + ":" + String(mp % 60).padStart(2, "0");
    } else {
      dom.ido.textContent = VE.szam(idoElotte(i) + l.ido_s * arany, 1) + " s";
    }
  }

  // ---------- soros monitor ----------
  function sorosTorol() { dom.soros.textContent = ""; }
  function sorosIr(sor, animalt) {
    const [szoveg, osztaly] = sor;
    const lent = dom.soros.scrollHeight - dom.soros.scrollTop - dom.soros.clientHeight < 40;
    const s = el("span", { class: [osztaly, animalt ? "uj" : ""].join(" ").trim() || null, text: szoveg + "\n" });
    dom.soros.appendChild(s);
    if (lent || !animalt) dom.soros.scrollTop = dom.soros.scrollHeight;
  }

  // ---------- az elküldött üzenet panel ----------
  // k = az utolsó TELJESEN lefutott lépés indexe
  function ismertMezok(k) {
    const ismert = new Set();
    for (let j = 0; j <= k; j++) (lepesek[j].mezok || []).forEach((m) => ismert.add(m));
    return ismert;
  }
  const lefutott = (k, feltetel) => lepesek.some((l, j) => j <= k && feltetel(l));

  function uzenetFrissit(i, lepesVege) {
    const k = lepesVege ? i : i - 1;     // az aktuális lépés mezője csak a lépés végén lesz ismert
    const ismert = ismertMezok(k);
    const eredmenyUtan = lefutott(k, (l) => l.id === "eredmeny");
    const zaroUtan = lefutott(k, (l) => l.zaro);
    const nemMert = c.kimenet === "nem-mer" && zaroUtan;

    dom.mezok.replaceChildren(...c.mezok.map((m) => {
      let ertek, hianyzik = false;
      if (nemMert) { hianyzik = true; ertek = "nem mért"; }
      else if (m.ertek === null) { hianyzik = true; ertek = eredmenyUtan || ismert.has(m.mezo) ? "kimarad" : "…"; }
      else if (ismert.has(m.mezo)) ertek = m.ertek.replace(".", ",") + (m.egyseg ? " " + m.egyseg : "");
      else if (zaroUtan) { hianyzik = true; ertek = "—"; }   // nem jutott el idáig (pl. nincs térerő → nincs jelerősség)
      else ertek = "…";
      return el("li", { class: hianyzik ? "hianyzik" : null, title: hianyzik && ertek === "kimarad" ? m.hianyMiert : null }, [
        el("span", { class: "kod", text: "field" + m.mezo }),
        el("span", { text: m.nev }),
        el("span", { class: "ertek", text: ertek }),
      ]);
    }));

    const kuldesIdx = lepesek.findIndex((l) => l.uzenet);
    dom.allapot.style.color = "";
    dom.url.replaceChildren();
    dom.url.style.background = "transparent";
    if (c.kimenet !== "elkuldve") {
      if (zaroUtan) {
        dom.allapot.textContent = c.zaro;
        dom.allapot.style.color = "var(--hiba)";
      } else {
        dom.allapot.textContent = "Az értékek a mérés során gyűlnek, a küldéskor állnak össze egyetlen URL-lé.";
      }
      return;
    }
    const elkuldve = i > kuldesIdx || (i === kuldesIdx && lepesVege);
    if (i >= kuldesIdx) {
      dom.url.replaceChildren(...urlReszek());
      dom.url.style.background = "var(--felulet-2)";
      dom.allapot.textContent = elkuldve
        ? "✔ Megérkezett – a szerver 200-as kóddal (OK) válaszolt." + (c.statusz !== "OK" ? " A status mezőben: " + c.statusz + "." : "")
        : "Úton a ThingSpeak felé…";
      if (elkuldve) dom.allapot.style.color = "var(--siker)";
    } else {
      dom.allapot.textContent = "Az értékek a mérés során gyűlnek, a küldéskor állnak össze egyetlen URL-lé.";
    }
  }

  // Az URL részekre bontva, hogy a mezők kiemelhetők legyenek
  function urlReszek() {
    const reszek = [el("span", { class: "halvany", text: "http://api.thingspeak.com/update?api_key=" }), el("span", { text: "ÍRÁSI_KULCS" })];
    c.mezok.forEach((m) => {
      if (m.ertek === null) return;
      reszek.push(el("span", { class: "halvany", text: "&" }));
      reszek.push(el("span", { class: "mezo", style: "background: color-mix(in srgb, var(--v-uart) 16%, transparent)", text: "field" + m.mezo + "=" + m.ertek }));
    });
    reszek.push(el("span", { class: "halvany", text: "&" }));
    const ok = c.statusz === "OK";
    reszek.push(el("span", { class: "mezo", style: "background: color-mix(in srgb, var(" + (ok ? "--siker" : "--hiba") + ") 22%, transparent)", text: "status=" + c.statusz.replace(/ /g, "%20") }));
    return reszek;
  }

  // ---------- idővonal ----------
  function idovonalEpit() {
    dom.idovonal.replaceChildren(...lepesek.map((l, i) => {
      const b = el("button", { type: "button", "aria-label": (i + 1) + ". lépés: " + l.cim }, [
        el("span", { class: "fazis", text: l.fazis }),
        l.rovid,
        el("span", { class: "csik" }),
      ]);
      b.addEventListener("click", () => ugrik(i, fut));
      return el("li", null, b);
    }));
  }

  function idovonalJelol(i, arany) {
    dom.idovonal.querySelectorAll("li").forEach((li, j) => {
      li.classList.toggle("kesz", j < i);
      li.classList.toggle("most", j === i);
      const csik = li.querySelector(".csik");
      csik.style.width = j === i ? Math.round(arany * 100) + "%" : "";
      if (j === i) li.querySelector("button").setAttribute("aria-current", "step");
      else li.querySelector("button").removeAttribute("aria-current");
    });
  }

  // ---------- egy lépés megjelenítése ----------
  function lepesMutat(i) {
    const l = lepesek[i];
    abra.allapot(l.tap, l.dolgozik, l.aram, l.hibas || []);
    const ikon = l.tap.includes("arduino") ? l.ikon : "NONE";
    abra.led(ikon);
    matrix.mutat(ikon);
    dom.leiras.replaceChildren(
      el("p", { class: "lepes-szam", text: (i + 1) + " / " + lepesek.length + " · " + l.fazis }),
      el("h3", { text: l.cim }),
      el("p", { text: l.leiras }),
      el("p", { class: "miert" }, [el("strong", { text: "Miért? " }), l.miert])
    );
    dom.vissza.disabled = i === 0;
    dom.elore.disabled = i === lepesek.length - 1;
  }

  // Ugrás egy lépésre: a korábbi lépések kiírásai azonnal megjelennek
  function ugrik(i, folytat) {
    szunetArany = null;
    idx = Math.max(0, Math.min(lepesek.length - 1, i));
    sorosTorol();
    for (let j = 0; j < idx; j++) sorokFor(lepesek[j]).forEach((s) => sorosIr(s, false));
    aktSorok = sorokFor(lepesek[idx]);
    lepesMutat(idx);
    if (folytat) {
      kiirtSorok = 0;
      kezdet = performance.now();
      uzenetFrissit(idx, false);
      idovonalJelol(idx, 0);
      idoKiir(idx, 0);
    } else {
      // megállítva: a lépés teljes állapota látszik
      aktSorok.forEach((s) => sorosIr(s, false));
      kiirtSorok = aktSorok.length;
      uzenetFrissit(idx, true);
      idovonalJelol(idx, 1);
      idoKiir(idx, 1);
    }
  }

  // ---------- lejátszás ----------
  function tick(most) {
    if (!fut) return;
    const l = lepesek[idx];
    const hossz = lepesIdo(l);
    const arany = Math.min(1, (most - kezdet) / hossz);

    // a soros kiírások egyenletesen elosztva a lépés alatt
    const kell = Math.min(aktSorok.length, Math.floor(arany * (aktSorok.length + 1)));
    while (kiirtSorok < kell) sorosIr(aktSorok[kiirtSorok++], true);

    idovonalJelol(idx, arany);
    idoKiir(idx, arany);

    if (arany >= 1) {
      while (kiirtSorok < aktSorok.length) sorosIr(aktSorok[kiirtSorok++], true);
      uzenetFrissit(idx, true);
      if (idx >= lepesek.length - 1) { megallit(true); return; }
      idx++;
      aktSorok = sorokFor(lepesek[idx]);
      kiirtSorok = 0;
      kezdet = most;
      lepesMutat(idx);
      uzenetFrissit(idx, false);
    }
    raf = requestAnimationFrame(tick);
  }

  function indit() {
    if (fut) return;
    if (szunetArany !== null) {
      // szünet után ott folytatjuk, ahol abbahagytuk
      kezdet = performance.now() - szunetArany * lepesIdo(lepesek[idx]);
    } else if (idx === lepesek.length - 1) {
      ugrik(0, true);        // a végéről elölről kezdjük
    } else {
      ugrik(idx, true);      // a kiválasztott lépést az elejéről játsszuk le
    }
    szunetArany = null;
    fut = true;
    gombFrissit();
    raf = requestAnimationFrame(tick);
  }

  function megallit(vege) {
    if (fut && !vege) szunetArany = Math.min(1, (performance.now() - kezdet) / lepesIdo(lepesek[idx]));
    fut = false;
    if (raf) cancelAnimationFrame(raf);
    raf = null;
    gombFrissit(vege);
  }

  function gombFrissit(vege) {
    dom.inditas.querySelector(".felirat").textContent = fut ? "Szünet" : vege ? "Újra lejátszás" : "Indítás";
    dom.inditas.querySelector(".ikon-play").classList.toggle("szunet", fut);
  }

  function epit() {
    megallit();
    c = VE.ciklus(VE.allapot.useDO, fk);
    lepesek = c.lepesek;
    aram.beallit(lepesek, c.gsm);
    idovonalEpit();
    ugrik(0, false);
    gombFrissit();
  }

  VE.mukodes = {
    init() {
      dom.inditas = document.getElementById("lj-inditas");
      dom.vissza = document.getElementById("lj-vissza");
      dom.elore = document.getElementById("lj-elore");
      dom.ujra = document.getElementById("lj-ujra");
      dom.ido = document.getElementById("lj-ido");
      dom.idovonal = document.getElementById("idovonal");
      dom.leiras = document.getElementById("lepes-leiras");
      dom.soros = document.getElementById("soros");
      dom.url = document.getElementById("uzenet-url");
      dom.mezok = document.getElementById("uzenet-mezok");
      dom.allapot = document.getElementById("uzenet-allapot");

      abra = VE.belsoAbraRajz(document.getElementById("abra-mukodes"), {
        interaktiv: false,
        cim: "A doboz belseje: a kiemelt alkatrészek kapnak éppen áramot",
      });
      abra.oldottOxigen(VE.allapot.useDO);
      matrix = VE.ledMatrix(document.getElementById("ledmatrix"));
      aram = VE.aramGrafikon(document.getElementById("aram-grafikon"));

      dom.inditas.addEventListener("click", () => (fut ? megallit() : indit()));
      dom.vissza.addEventListener("click", () => { megallit(); ugrik(idx - 1, false); });
      dom.elore.addEventListener("click", () => { megallit(); ugrik(idx + 1, false); });
      dom.ujra.addEventListener("click", () => { megallit(); ugrik(0, false); });
      document.querySelectorAll("[data-seb]").forEach((b) => {
        b.addEventListener("click", () => {
          // a futó lépés eddigi arányát megtartjuk, csak a hátralévő rész gyorsul/lassul
          const most = performance.now();
          const arany = fut ? Math.min(1, (most - kezdet) / lepesIdo(lepesek[idx])) : 0;
          seb = Number(b.dataset.seb);
          if (fut) kezdet = most - arany * lepesIdo(lepesek[idx]);
          document.querySelectorAll("[data-seb]").forEach((g) => g.setAttribute("aria-pressed", String(g === b)));
        });
      });

      // forgatókönyv-választó
      const fkTarolo = document.getElementById("forgatokonyvek");
      const fkLeiras = document.getElementById("fk-leiras");
      VE.forgatokonyvek.forEach((f) => {
        const b = el("button", { type: "button", class: "kis-gomb fk-gomb", "aria-pressed": String(f.id === fk), "data-fk": f.id }, [
          el("span", { "aria-hidden": "true", text: f.ikon + " " }), f.nev,
        ]);
        b.addEventListener("click", () => {
          fk = f.id;
          fkTarolo.querySelectorAll("button").forEach((g) => g.setAttribute("aria-pressed", String(g.dataset.fk === fk)));
          fkLeiras.textContent = f.leiras;
          epit();
        });
        fkTarolo.appendChild(b);
      });
      fkLeiras.textContent = VE.forgatokonyvek[0].leiras;

      VE.on("do-valtozott", (be) => { abra.oldottOxigen(be); epit(); });

      // ha a lejátszó kikerül a képből, megáll (ne pörögjön feleslegesen)
      if ("IntersectionObserver" in window) {
        new IntersectionObserver((bej) => { if (!bej[0].isIntersecting && fut) megallit(); }, { threshold: 0 })
          .observe(document.getElementById("lejatszo"));
      }
      epit();
    },
  };
})();

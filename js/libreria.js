// =========================================================
// Addestramento: la libreria con due mensole.
// Per aggiungere un libro basta un blocco nell'elenco qui sotto:
// dorso, targhetta, pagina e cartellino LV si creano da soli.
//
//   tipo:     "skillalab" (mensola in alto) | "formazione" (in basso)
//   settimana: il livello (falò) collegato
//   icona:    nome del file immagini/lib-icona-NOME.webp
//   dorso:    1-6 (colore); "tinta" cambia il colore di un dorso già usato
//   testo:    una sola pagina di testo (a capo con una riga vuota: \n\n)
//   pagine:   in alternativa, un elenco di pagine: la prima sta a destra
//             della copertina, le altre riempiono le doppie pagine che si sfogliano
// =========================================================

(function () {
    "use strict";

    const LIBRI = [
        { titolo: "Il primo laboratorio", tipo: "skillalab", settimana: 1, icona: "porta", dorso: 1,
          pagine: [
              "L'incontro di apertura dei laboratori SkillaLab, il primo svolto con noi stagisti.",
              "Mi ha lasciato parecchia curiosità sui prossimi incontri: promette di essere una riunione super formativa."
          ] },
        { titolo: "Dare e ricevere feedback", tipo: "skillalab", settimana: 2, icona: "feedback", dorso: 2,
          pagine: [
              "Il laboratorio sul dare e ricevere feedback, svolto nella settimana 2.",
              "Ho scoperto quanto un feedback, dato o ricevuto, possa influenzare davvero il lavoro di un team. Per muoversi bene bisogna capire sempre in che direzione si sta andando, e un feedback è come una bussola: ti dice se la strada è quella giusta. Per questo bisogna imparare ad accettare qualsiasi critica, anche quando al momento non fa piacere.",
              "Non bisogna quindi avere paura di chiedere un feedback, nemmeno a costo di essere giudicati in maniera negativa. Anzi: da un feedback esce sempre uno spunto nuovo, un dettaglio a cui da soli non avremmo mai pensato, e che fa fare un passo avanti al lavoro."
          ] },
        { titolo: "Scoprire il proprio talento", tipo: "skillalab", settimana: 4, icona: "talento", dorso: 3,
          pagine: [
              "Il laboratorio per scoprire il proprio talento, svolto nella settimana 4.",
              "Il più stimolante finora: per riflettere bene su un tema non bisogna dare per scontato nulla, nemmeno la prima soluzione che sembra funzionare.",
              "Secondo me la via più giusta per scoprire il proprio talento è sperimentare, provare cose diverse e continuare a sbagliare: solo sbagliando si capisce davvero come si fanno le cose. Ogni errore diventa un indizio su ciò che ci riesce meglio, e per questo non va temuto."
          ] },
        { titolo: "Problem solving", tipo: "skillalab", settimana: 9, icona: "puzzle", dorso: 4,
          pagine: [
              "Il laboratorio sul problem solving, svolto nella settimana 9.",
              "Ho capito che i problemi si risolvono meglio lavorando insieme: ognuno guarda la questione da un punto di vista diverso, e dall'incontro di idee diverse nasce la soluzione migliore.",
              "E non bisogna mai sottovalutare le proprie idee: anche quella che sembra la più piccola o la più banale può essere proprio quella che fa partire tutto."
          ] },
        { titolo: "Affrontare un colloquio", tipo: "skillalab", settimana: 13, icona: "porta", dorso: 4, tinta: 300,
          pagine: [
              "Il laboratorio su come affrontare un colloquio, svolto nella settimana 13.",
              "La cosa che mi è stata più utile: far trasparire solo determinate informazioni al datore di lavoro, o a chi conduce il colloquio.",
              "E soprattutto far passare l'idea che l'azienda ha bisogno di me, e non che io non veda l'ora di lavorare per loro."
          ] },
        { titolo: "Public speaking", tipo: "skillalab", settimana: 15, icona: "penna", dorso: 2, tinta: 90,
          pagine: [
              "Lo Skillalab sul public speaking, svolto nella settimana 15.",
              "L'incontro si basava sull'elaborare una presentazione di 5 minuti, dopo aver condiviso all'inizio un video di public speaking. La presentazione non doveva essere per forza collegata al video, ma io l'ho collegata. È stato molto stimolante e molto divertente.",
              "Mi sono divertito anche a criticare i lavori degli altri, cercando i peli nell'uovo per aiutarli a migliorare.",
              "Una skill personale che ne è uscita: sono bravo ad accettare le critiche, a differenza di altre persone."
          ] },
        { titolo: "RAG e modelli AI", tipo: "formazione", settimana: 2, icona: "cervello-ingranaggi", dorso: 5,
          testo: "Una formazione sui RAG e su come «ragionano» i modelli AI: ho approfondito cosa sono i token, i chunk e come funziona l'embedding." },
        { titolo: "Prompt design", tipo: "formazione", settimana: 5, icona: "penna", dorso: 6,
          testo: "Una formazione con Fede, insieme a Laura: molto utile e interessante, perché le nozioni imparate le posso usare anche nel mio uso personale delle AI." },
        { titolo: "Bias e pensiero critico", tipo: "formazione", settimana: 5, icona: "cervello-lente", dorso: 2, tinta: 215,
          testo: "Alcune pillole sui bias, super utili: mi sono reso conto che siamo tutti condizionati da questi bias senza neanche saperlo." }
    ];

    // Posizione dei libri sulle mensole (in px dell'immagine della libreria, 1186x495)
    const MENSOLE = {
        skillalab:  { x: 130, y: 90 },
        formazione: { x: 124, y: 312 }
    };
    const PASSO = 88;

    const win = document.getElementById("panel-skillalab");
    if (!win) return;

    const board = win.querySelector(".lib-board");
    const plaques = board.querySelectorAll(".lib-plaque");
    const view = win.querySelector(".lib-view");
    const stage = window.STAGE;
    const prec = view.querySelector(".lib-nav-prev");
    const succ = view.querySelector(".lib-nav-next");
    const el = {
        title: view.querySelector(".lib-title"),
        lv: view.querySelector(".lib-lv"),
        icon: view.querySelector(".lib-icon"),
        left: view.querySelector(".lib-left"),
        ltext: view.querySelector(".lib-ltext"),
        rtext: view.querySelector(".lib-rtext"),
        flip: view.querySelector(".lib-flip")
    };
    let corrente = -1;
    let doppia = 0;          // 0 = copertina; poi 1, 2... le doppie pagine
    let inCorso = false;     // la pagina sta girando

    // Le immagini della pagina che gira (la 62 è la pagina appena sollevata,
    // la 59 quella che sta atterrando a sinistra)
    const FRAME = ["62", "61", "60", "59"].map(function (n) { return "immagini/lib-pagina-" + n + ".webp"; });
    const PASSO_MS = 85;
    let caricati = false;

    function telefono() {
        return window.matchMedia("(max-width: 700px), (max-height: 520px)").matches;
    }

    function senzaMoto() {
        return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    }

    function precarica() {
        if (caricati) return;
        caricati = true;
        FRAME.forEach(function (src) { new Image().src = src; });
    }

    // Le pagine del libro aperto, già adattate allo spazio della pagina:
    // il testo scritto in LIBRI scorre da una pagina all'altra e, se non ci
    // sta, si aggiungono pagine
    let adattate = [""];

    function numeroDoppie() {
        return 1 + Math.ceil((adattate.length - 1) / 2);
    }

    function adatta(libro) {
        const grezzo = libro.pagine || [libro.testo];
        if (telefono()) return [grezzo.join("\n\n")];
        const paragrafiLibro = grezzo.join("\n\n").split(/\n\n+/).filter(Boolean);
        const casella = el.rtext;
        const pagina = casella.parentElement;
        const sta = function (blocco) {
            casella.innerHTML = paragrafi(blocco.filter(Boolean).join("\n\n"));
            // un filo di margine in fondo
            return casella.offsetHeight <= pagina.clientHeight - 4;
        };
        const risultato = [];
        let corrente = [];
        paragrafiLibro.forEach(function (paragrafo) {
            corrente.push("");
            paragrafo.split(/\s+/).forEach(function (parola) {
                const ultimo = corrente.length - 1;
                const prova = corrente.slice();
                prova[ultimo] = (prova[ultimo] ? prova[ultimo] + " " : "") + parola;
                if (sta(prova) || !corrente.join("")) {
                    corrente = prova;
                } else {
                    risultato.push(corrente.filter(Boolean).join("\n\n"));
                    corrente = [parola];
                }
            });
        });
        if (corrente.join("")) risultato.push(corrente.filter(Boolean).join("\n\n"));
        return risultato.length ? risultato : [""];
    }

    function paragrafi(testo) {
        return String(testo || "").split(/\n\n+/).map(function (p) {
            return "<p>" + esc(p) + "</p>";
        }).join("");
    }

    function esc(text) {
        return String(text).replace(/[&<>"]/g, function (c) {
            return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c];
        });
    }

    // I libri di una mensola, uno accanto all'altro
    function disegna() {
        board.querySelectorAll(".lib-book-btn").forEach(function (b) { b.remove(); });
        ["skillalab", "formazione"].forEach(function (tipo, riga) {
            let dopo = plaques[riga];
            LIBRI.forEach(function (libro, indice) {
                if (libro.tipo !== tipo) return;
                const pos = MENSOLE[tipo];
                const n = LIBRI.slice(0, indice).filter(function (l) { return l.tipo === tipo; }).length;
                const bottone = document.createElement("button");
                bottone.type = "button";
                bottone.className = "lib-book-btn";
                bottone.dataset.i = indice;
                bottone.style.setProperty("--x", pos.x + n * PASSO);
                bottone.style.setProperty("--y", pos.y);
                bottone.setAttribute("aria-label", libro.titolo + ", settimana " + libro.settimana);
                bottone.innerHTML = '<img loading="lazy" src="immagini/lib-dorso-' + libro.dorso + '.webp" alt=""'
                    + (libro.tinta ? ' style="filter: hue-rotate(' + libro.tinta + 'deg)"' : "") + ">"
                    + '<span class="lib-num">' + libro.settimana + "</span>"
                    + '<span class="lib-tip">' + esc(libro.titolo) + "</span>";
                dopo.after(bottone);
                dopo = bottone;
            });
        });
    }

    // Mette sul libro la copertina o la doppia pagina richiesta
    function riempi(indice, n) {
        corrente = (indice + LIBRI.length) % LIBRI.length;
        const libro = LIBRI[corrente];
        const pagine = adattate;
        const w = libro.settimana;
        const aperto = !stage || stage.state(w) !== "locked";
        const nome = "LV " + String(w).padStart(2, "0");
        doppia = n;
        el.left.classList.toggle("is-text", n > 0);
        el.title.textContent = libro.titolo;
        el.icon.src = "immagini/lib-icona-" + libro.icona + ".webp";
        el.lv.innerHTML = '<img src="immagini/lav-fiamma.webp" alt="">' + nome;
        el.lv.dataset.week = w;
        el.lv.classList.toggle("is-locked", !aperto);
        el.lv.setAttribute("href", aperto ? "#livello-" + String(w).padStart(2, "0") : "#");
        // Le frecce girano le pagine di questo libro: per cambiare libro si torna alla libreria
        prec.hidden = telefono() || n === 0;
        succ.hidden = telefono() || n >= numeroDoppie() - 1;
        if (telefono()) {
            // Sul telefono tutte le pagine di seguito, su un'unica pergamena
            el.ltext.innerHTML = "";
            el.rtext.innerHTML = paragrafi(pagine.join("\n\n"));
        } else if (n === 0) {
            el.ltext.innerHTML = "";
            el.rtext.innerHTML = paragrafi(pagine[0]);
        } else {
            el.ltext.innerHTML = paragrafi(pagine[2 * n - 1]);
            el.rtext.innerHTML = paragrafi(pagine[2 * n]);
        }
    }

    function mostra(indice) {
        precarica();
        view.hidden = false;
        corrente = indice;
        adattate = adatta(LIBRI[indice]);
        riempi(indice, 0);
        view.querySelector(".lib-back").focus({ preventScroll: true });
    }

    // Pagina che si gira, a scatti: avanti (dir = 1) o indietro (dir = -1)
    function sfoglia(dir) {
        if (inCorso) return;
        const libro = LIBRI[corrente];
        const indice = corrente;
        const n = doppia + dir;
        // Ogni libro racconta un solo incontro: le pagine finiscono con il libro
        if (telefono() || n < 0 || n >= numeroDoppie()) return;
        const cambia = function () { riempi(indice, n); };
        if (senzaMoto()) { cambia(); return; }

        inCorso = true;
        view.classList.add("is-flipping");
        const frames = dir > 0 ? FRAME : FRAME.slice().reverse();
        let i = 0;
        el.flip.hidden = false;
        const passo = function () {
            if (i >= frames.length) {
                el.flip.hidden = true;
                view.classList.remove("is-flipping");
                inCorso = false;
                return;
            }
            el.flip.src = frames[i];
            if (i === 1) cambia();      // il testo cambia mentre è ancora nascosto
            i += 1;
            setTimeout(passo, PASSO_MS);
        };
        passo();
    }

    // Se cambia la misura della pagina il testo si dispone di nuovo
    let rifacendo = 0;
    function rifai() {
        clearTimeout(rifacendo);
        rifacendo = setTimeout(function () {
            if (view.hidden || corrente < 0) return;
            adattate = adatta(LIBRI[corrente]);
            riempi(corrente, Math.min(doppia, numeroDoppie() - 1));
        }, 150);
    }
    window.addEventListener("resize", rifai);
    if (document.fonts && document.fonts.addEventListener) document.fonts.addEventListener("loadingdone", rifai);

    function chiudiLibro() {
        view.hidden = true;
        el.flip.hidden = true;
        view.classList.remove("is-flipping");
        inCorso = false;
        const btn = board.querySelector('.lib-book-btn[data-i="' + corrente + '"]');
        if (btn) btn.focus({ preventScroll: true });
    }

    board.addEventListener("click", function (event) {
        const btn = event.target.closest(".lib-book-btn");
        if (btn) mostra(Number(btn.dataset.i));
    });

    prec.addEventListener("click", function () { sfoglia(-1); });
    succ.addEventListener("click", function () { sfoglia(1); });
    view.querySelector(".lib-back").addEventListener("click", chiudiLibro);

    // Un clic sul buio intorno al libro lo richiude
    view.addEventListener("click", function (event) {
        if (event.target === view) chiudiLibro();
    });

    // Il cartellino LV chiude la finestra e apre la settimana
    el.lv.addEventListener("click", function (event) {
        event.preventDefault();
        if (el.lv.classList.contains("is-locked")) return;
        if (window.openLevel) window.openLevel(Number(el.lv.dataset.week));
    });

    win.addEventListener("keydown", function (event) {
        if (view.hidden) return;
        if (event.key === "ArrowRight") { event.preventDefault(); sfoglia(1); }
        if (event.key === "ArrowLeft") { event.preventDefault(); sfoglia(-1); }
    });

    // Esc chiude prima il libro, poi la finestra
    win.addEventListener("cancel", function (event) {
        if (!view.hidden) {
            event.preventDefault();
            chiudiLibro();
        }
    });

    new MutationObserver(function () {
        if (win.open) {
            view.hidden = true;
            win.focus();
        }
    }).observe(win, { attributes: true, attributeFilter: ["open"] });

    disegna();
})();

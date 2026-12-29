(function () {
  "use strict";
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.from((r || document).querySelectorAll(s)); };
  var racine = document.documentElement;

  /* ---------- Données : fiche Edukiya (filières), métiers à valider par l’école ---------- */
  var SUP = [
    ["Comptabilité, contrôle et audit", "Tenir les comptes d’une entreprise, suivre ses coûts et vérifier que ses chiffres sont justes.", ["Comptable", "Contrôleur de gestion", "Auditeur"]],
    ["Marketing et communication", "Comprendre les clients, faire connaître une marque et vendre ses produits.", ["Chargé de communication", "Commercial", "Chef de produit"]],
    ["Gestion des ressources humaines", "Recruter, préparer la paie et accompagner les équipes d’une organisation.", ["Assistant RH", "Gestionnaire de paie", "Chargé de recrutement"]],
    ["Banque, finance et assurance", "Conseiller des clients, étudier un crédit et gérer des contrats d’assurance.", ["Chargé de clientèle", "Analyste crédit", "Conseiller en assurance"]],
    ["Logistique, transport et transit", "Faire passer les marchandises, du port de Lomé jusqu’aux pays voisins.", ["Déclarant en douane", "Agent de transit", "Responsable d’entrepôt"]],
    ["Agro-business", "Gérer une exploitation ou une unité de transformation comme une entreprise.", ["Gestionnaire d’exploitation", "Technico-commercial agricole", "Responsable de production"]]
  ];
  var BT = [
    ["Commerce", "Accueillir les clients, vendre et suivre les stocks d’un point de vente.", ["Vendeur", "Assistant commercial"]],
    ["Secrétariat", "Organiser un bureau, rédiger les courriers et tenir les agendas.", ["Secrétaire", "Assistant administratif"]],
    ["Finance et banque", "Traiter les opérations courantes d’une agence ou d’une caisse.", ["Guichetier", "Agent de microfinance"]],
    ["Comptabilité", "Enregistrer les factures et préparer les documents comptables.", ["Aide-comptable", "Caissier"]],
    ["Transport, logistique et transit", "Préparer les expéditions et les documents de transport.", ["Magasinier", "Agent de transit"]],
    ["Maintenance et réseaux", "Installer, dépanner et relier les postes informatiques.", ["Technicien de maintenance", "Technicien réseau"]],
    ["Génie civil", "Lire des plans et suivre l’exécution d’un chantier.", ["Technicien de chantier", "Dessinateur"]],
    ["Électrotechnique", "Câbler, mettre en service et entretenir des installations électriques.", ["Électricien", "Technicien de maintenance"]],
    ["Fabrication mécanique", "Usiner des pièces et régler les machines d’un atelier.", ["Tourneur-fraiseur", "Technicien d’atelier"]],
    ["Mécanique automobile", "Diagnostiquer une panne et réparer un véhicule.", ["Mécanicien", "Chef d’atelier"]],
    ["Climatisation et froid", "Installer et entretenir climatiseurs et chambres froides.", ["Frigoriste", "Technicien climatisation"]]
  ];
  var NIVEAUX = {
    bt: { nom: "Brevet de Technicien", ligne: "Brevet de Technicien", liste: BT },
    bts: { nom: "BTS", ligne: "BTS, deux ans après le Bac", liste: SUP },
    licence: { nom: "Licence", ligne: "Licence, trois ans après le Bac", liste: SUP },
    master: { nom: "Master", ligne: "Master, deux ans après la Licence", liste: SUP }
  };
  var ORDRE = Object.keys(NIVEAUX);
  var etat = { niveau: "bts", filiere: 0 };

  /* ---------- Explorateur de filières ---------- */
  var onglets = $$(".niveaux [role=tab]"), barre = $(".niveaux"), liste = $("#filieres");
  var fiche = $("#fiche"), corps = $(".fiche__corps"), panneau = $("#choix"), minuterie;

  function el(tag, texte, classe) {
    var n = document.createElement(tag);
    if (texte) n.textContent = texte;
    if (classe) n.className = classe;
    return n;
  }
  function remplirFiche() {
    var n = NIVEAUX[etat.niveau], f = n.liste[etat.filiere];
    var ul = el("ul"); ul.dataset.tbc = "Proposition FlowKraft";
    f[2].forEach(function (m) { ul.append(el("li", m)); });
    corps.replaceChildren(el("p", n.ligne, "fiche__niveau"), el("h3", f[0]), el("p", f[1], "fiche__texte"), el("h4", "Métiers visés"), ul);
  }
  function montrerFiche() {
    clearTimeout(minuterie);
    corps.classList.add("sort");
    minuterie = setTimeout(function () { remplirFiche(); corps.classList.remove("sort"); }, 110);
  }
  function dessinerListe(anime) {
    var n = NIVEAUX[etat.niveau];
    liste.classList.toggle("dense", etat.niveau === "bt");
    liste.replaceChildren.apply(liste, n.liste.map(function (f, i) {
      var li = el("li"), b = el("button");
      b.type = "button"; b.setAttribute("aria-pressed", i === etat.filiere);
      b.append(el("span", f[0]));
      li.append(b); return li;
    }));
    if (anime && window.gsap && mouvement()) gsap.from(liste.children, { opacity: 0, y: 10, duration: .35, stagger: .03, ease: "power3.out", clearProps: "all" });
  }
  function choisirNiveau(cle) {
    if (cle === etat.niveau) return;
    var avant = NIVEAUX[etat.niveau].liste;
    etat.niveau = cle;
    var change = NIVEAUX[cle].liste !== avant;
    if (change) { etat.filiere = 0; dessinerListe(true); }
    var i = ORDRE.indexOf(cle);
    barre.style.setProperty("--i", i); barre.style.setProperty("--c", i % 2); barre.style.setProperty("--l", i > 1 ? 1 : 0);
    onglets.forEach(function (o) {
      var actif = o.dataset.niveau === cle;
      o.setAttribute("aria-selected", actif); o.tabIndex = actif ? 0 : -1;
      if (actif) panneau.setAttribute("aria-labelledby", o.id);
    });
    montrerFiche();
    synchroForm();
    if (change && window.ScrollTrigger) ScrollTrigger.refresh();
  }
  onglets.forEach(function (o, i) {
    o.addEventListener("click", function () { choisirNiveau(o.dataset.niveau); });
    o.addEventListener("keydown", function (e) {
      var d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
      if (!d) return;
      e.preventDefault();
      var s = onglets[(i + d + onglets.length) % onglets.length];
      s.focus(); choisirNiveau(s.dataset.niveau);
    });
  });
  liste.addEventListener("click", function (e) {
    var b = e.target.closest("button"); if (!b) return;
    var i = $$("button", liste).indexOf(b);
    if (i === etat.filiere) return;
    etat.filiere = i;
    $$("button", liste).forEach(function (x, k) { x.setAttribute("aria-pressed", k === i); });
    montrerFiche(); synchroForm();
  });

  /* ---------- Formulaire ---------- */
  var form = $("#formulaire"), selN = $("#niveau"), selF = $("#filiere"), recu = $("#recu"), recap = $("#recap");
  ORDRE.forEach(function (k) { selN.add(new Option(NIVEAUX[k].nom, k)); });
  function optionsFiliere(cle, i) {
    selF.replaceChildren.apply(selF, NIVEAUX[cle].liste.map(function (f, k) { return new Option(f[0], k); }));
    selF.value = i;
  }
  function synchroForm() { selN.value = etat.niveau; optionsFiliere(etat.niveau, etat.filiere); }
  selN.addEventListener("change", function () {
    var garde = NIVEAUX[selN.value].liste === SUP && selF.options.length === SUP.length ? selF.value : 0;
    optionsFiliere(selN.value, garde);
  });
  synchroForm();

  function controler(champ) {
    var v = champ.value.trim(), msg = "";
    if (champ.id === "nom" && v.length < 3) msg = "Écrivez votre nom et votre prénom.";
    if (champ.id === "tel" && v.replace(/\D/g, "").length < 8) msg = "Écrivez un numéro à 8 chiffres au moins.";
    champ.toggleAttribute("aria-invalid", !!msg);
    if (msg) champ.setAttribute("aria-invalid", "true");
    $("#e-" + champ.id).textContent = msg;
    return !msg;
  }
  ["nom", "tel"].forEach(function (id) {
    var c = $("#" + id);
    c.addEventListener("input", function () { if (c.hasAttribute("aria-invalid")) controler(c); });
  });
  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var mauvais = [$("#nom"), $("#tel")].filter(function (c) { return !controler(c); });
    if (mauvais.length) { mauvais[0].focus(); return; }
    var lignes = [
      ["Candidat", $("#nom").value.trim()],
      ["Téléphone", $("#tel").value.trim()],
      ["Niveau", NIVEAUX[selN.value].nom],
      ["Filière", NIVEAUX[selN.value].liste[selF.value][0]],
      ["Rythme", form.elements.rythme.value]
    ];
    recap.replaceChildren.apply(recap, lignes.map(function (l) {
      var d = el("div"); d.append(el("dt", l[0]), el("dd", l[1])); return d;
    }));
    form.hidden = true; form.style.display = "none"; recu.hidden = false;
    recu.focus({ preventScroll: true });
    if (window.gsap && mouvement()) {
      gsap.from(recu.children, { opacity: 0, y: 14, duration: .45, stagger: .05, ease: "power3.out", clearProps: "all" });
      gsap.from(recap.children, { opacity: 0, x: -12, duration: .4, stagger: .07, delay: .2, ease: "power3.out", clearProps: "all" });
    }
    if (recu.getBoundingClientRect().top < 100) $("#inscription .boite").scrollIntoView({ block: "start" });
  });
  $("#modifier").addEventListener("click", function () {
    recu.hidden = true; form.hidden = false; form.style.display = ""; $("#nom").focus();
  });

  /* ---------- Barre de maquette, menu, navigation ---------- */
  var bTbc = $("#bouton-tbc");
  bTbc.addEventListener("click", function () {
    var on = racine.classList.toggle("montre-tbc");
    bTbc.setAttribute("aria-pressed", on);
    bTbc.textContent = on ? "Masquer les points à confirmer" : "Voir les points à confirmer";
  });
  var menu = $(".menu"), nav = $("#nav");
  function basculer(on) {
    nav.style.setProperty("--haut-menu", $(".tete").getBoundingClientRect().bottom + "px");
    nav.classList.toggle("ouvert", on); menu.setAttribute("aria-expanded", on);
    document.body.style.overflow = on ? "hidden" : "";
  }
  menu.addEventListener("click", function () { basculer(!nav.classList.contains("ouvert")); });
  nav.addEventListener("click", function (e) { if (e.target.closest("a")) basculer(false); });
  addEventListener("keydown", function (e) { if (e.key === "Escape" && nav.classList.contains("ouvert")) { basculer(false); menu.focus(); } });
  matchMedia("(min-width: 861px)").addEventListener("change", function () { basculer(false); });

  function mouvement() { return matchMedia("(prefers-reduced-motion: no-preference)").matches; }
  document.addEventListener("click", function (e) {
    var a = e.target.closest('a[href^="#"]'); if (!a) return;
    var cible = $(a.getAttribute("href")); if (!cible) return;
    e.preventDefault();
    cible.scrollIntoView({ behavior: mouvement() ? "smooth" : "auto", block: "start" });
    if (a.dataset.va) choisirNiveau(a.dataset.va);
    if (a.closest(".parent")) { a.closest(".parent").classList.add("ferme"); a.blur(); }
    history.replaceState(null, "", a.getAttribute("href"));
    if (a.closest(".fiche")) setTimeout(function () { $("#nom").focus({ preventScroll: true }); }, 900);
  });
  var liens = $$(".nav > ul > li > a");
  var guet = new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      if (!e.isIntersecting) return;
      liens.forEach(function (l) { l.toggleAttribute("aria-current", l.hash === "#" + e.target.id); });
    });
  }, { rootMargin: "-45% 0px -50% 0px" });
  $$("main > section, footer").forEach(function (s) { guet.observe(s); });

  /* Retour en haut : caché sur l’ouverture, et sur la dernière bande pour ne pas couvrir son bouton */
  var masque = new Set([$(".hero")]);
  var guetHaut = new IntersectionObserver(function (es) {
    es.forEach(function (e) { masque[e.isIntersecting ? "add" : "delete"](e.target); });
    $(".haut").classList.toggle("vu", !masque.size);
  });
  guetHaut.observe($(".hero")); guetHaut.observe($(".revue"));
  /* Le sous-menu se referme après un clic, même si la souris reste dessus */
  var parent = $(".parent");
  parent.addEventListener("mouseleave", function () { parent.classList.remove("ferme"); });

  /* ---------- Mouvement ---------- */
  if (!window.gsap || !window.ScrollTrigger || !window.SplitText || !mouvement()) { racine.classList.remove("entree"); return; }
  gsap.registerPlugin(ScrollTrigger, SplitText);
  gsap.ticker.lagSmoothing(0); /* sur une machine lente, l’ouverture saute des images au lieu de traîner */

  function demarrer() {
    clearTimeout(window.secoursEntree);
    /* Ouverture : la photo se découvre, le titre monte ligne par ligne */
    var titre = new SplitText("h1", { type: "lines", mask: "lines", linesClass: "l" });
    gsap.set("h1, .hero__texte > p, .actions, .faits dl > div", { opacity: 1 });
    racine.classList.remove("entree");
    gsap.timeline({ defaults: { ease: "expo.out" }, onComplete: function () { titre.revert(); } })
      .fromTo(".hero__photo", { clipPath: "inset(0% 0% 0% 100%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 1.3, ease: "expo.inOut", clearProps: "clipPath" }, 0)
      .fromTo(".hero__photo img", { scale: 1.28 }, { scale: 1.06, duration: 2 }, .15)
      .from(titre.lines, { yPercent: 110, duration: 1.1, stagger: .09 }, .45)
      .from(".hero__texte > p", { opacity: 0, y: 18, duration: .9 }, .95)
      .from(".actions .btn", { opacity: 0, y: 18, duration: .8, stagger: .08, clearProps: "all" }, 1.05)
      .from(".faits dl > div", { opacity: 0, y: 16, duration: .8, stagger: .07, clearProps: "all" }, 1.15);

    /* La photo descend un peu moins vite que la page (translate, pour ne pas toucher au scale de l’ouverture) */
    ScrollTrigger.create({ trigger: ".hero", start: "top top", end: "bottom top", onUpdate: function (t) { $(".hero__photo img").style.translate = "0 " + (t.progress * 9) + "%"; } });

    var mm = gsap.matchMedia();

    /* La façade s’ouvre entre les deux lignes du titre */
    mm.add("(min-width: 861px) and (min-height: 600px)", function () {
      var scene = $(".facade__scene"), photo = $(".facade__photo"), l = $$(".facade h2 span");
      var haut = function () { return (innerHeight - $(".tete").offsetHeight); };
      scene.style.minHeight = "calc(100svh - var(--tete))";
      $(".facade").style.paddingTop = "0";
      var OUV = .34, decal = function () { return photo.offsetHeight * OUV; };
      gsap.timeline({ defaults: { ease: "power2.inOut", duration: 1 }, scrollTrigger: { trigger: scene, start: function () { return "top " + (innerHeight - haut()) + "px"; }, end: "+=95%", pin: true, scrub: .6, invalidateOnRefresh: true, anticipatePin: 1 } })
        .fromTo(photo, { clipPath: "inset(34% 24% 34% 24%)" }, { clipPath: "inset(0% 0% 0% 0%)" }, 0)
        .fromTo($("img", photo), { scale: 1.45 }, { scale: 1 }, 0)
        .fromTo(l[0], { y: decal }, { y: 0 }, 0)
        .fromTo(l[1], { y: function () { return -decal(); } }, { y: 0 }, 0)
        .to({}, { duration: .25 });
      return function () { scene.style.minHeight = ""; $(".facade").style.paddingTop = ""; };
    });
    mm.add("(max-width: 860px)", function () {
      gsap.fromTo(".facade__photo", { clipPath: "inset(18% 12% 18% 12%)" }, { clipPath: "inset(0% 0% 0% 0%)", ease: "none", scrollTrigger: { trigger: ".facade__photo", start: "top 90%", end: "top 35%", scrub: true } });
    });

    gsap.fromTo(".vie__photo img", { scale: 1.16 }, { scale: 1, ease: "none", scrollTrigger: { trigger: ".vie__photo", start: "top bottom", end: "bottom 60%", scrub: true } });
    gsap.fromTo(".financement__photo img", { yPercent: -5 }, { yPercent: 5, ease: "none", scrollTrigger: { trigger: ".financement", start: "top bottom", end: "bottom top", scrub: true } });

    /* La somme se compte */
    var somme = $("#somme"), v = { n: 0 }, fmt = function (n) { return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, "\u00a0"); };
    ScrollTrigger.create({ trigger: ".somme", start: "top 82%", once: true, onEnter: function () {
      gsap.to(v, { n: 2000000, duration: 1.5, ease: "expo.out", onUpdate: function () { somme.textContent = fmt(Math.round(v.n / 5000) * 5000); } });
    } });

    /* La devise s’éclaire mot à mot */
    var devise = new SplitText(".pied__devise", { type: "words" });
    gsap.fromTo(devise.words, { opacity: .22 }, { opacity: 1, stagger: .4, ease: "none", scrollTrigger: { trigger: ".pied__devise", start: "top 88%", end: "top 38%", scrub: true } });

    ScrollTrigger.refresh();
  }
  var pretes = document.fonts ? Promise.race([document.fonts.ready, new Promise(function (r) { setTimeout(r, 1800); })]) : Promise.resolve();
  pretes.then(demarrer);
  addEventListener("load", function () { ScrollTrigger.refresh(); });
})();

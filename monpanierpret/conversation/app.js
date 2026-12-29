/* ====== À MODIFIER : le contenu des box et les prix ======
   PRIX INDICATIFS : montants provisoires pour la maquette, à remplacer par ceux du client
   prix : un nombre en FCFA (ex. 25000), ou null si le prix reste à confirmer
   cases : ce que montre le carton, [photo, zone] ; « papier » = contenu pas encore connu */
const WHATSAPP = '22898466432';
const IMG = '../assets/img/';
const BOXES = {
  essentiel: { nom: 'Box Essentiel', court: 'Essentiel', pour: 'Seul ou à deux', prix: 15000,
    contenu: { riz: 1, spag: 1, huile: 1, cons: 1 }, cases: [['riz', 'a'], ['spag', 'b'], ['huile', 'c'], ['sardines', 'd']] },
  famille: { nom: 'Box Famille', court: 'Famille', pour: 'Tout le mois', prix: 45000,
    contenu: { riz: 'Grand sac', spag: 1, huile: 1, cons: 1, autres: 1 }, cases: [['riz', 'a'], ['spag', 'b'], ['huile', 'c'], ['sardines', 'd'], ['papier', 'e']] },
  fetes: { nom: 'Box Fêtes', court: 'Fêtes', pour: 'Repas de fête', prix: 30000,
    contenu: { riz: 1, huile: 1, fete: 1, surprises: 1 }, cases: [['cadeau', 'a'], ['riz', 'b'], ['huile', 'c'], ['papier', 'd']] }
};
/* La box sur mesure : ce que le client peut ajouter, au prix de l'unité */
const MESURE = { nom: 'Box sur mesure', court: 'Sur mesure', pour: 'À vous de choisir' };
const RAYON = {
  riz: { nom: 'Riz', unite: '5 kg', prix: 5000, img: 'riz' },
  spag: { nom: 'Spaghetti', unite: '500 g', prix: 500, img: 'spag' },
  huile: { nom: 'Huile', unite: '1 litre', prix: 1500, img: 'huile' },
  cons: { nom: 'Sardines', unite: '1 boîte', prix: 700, img: 'sardines' }
};
const MAX = 20;
const PRODUITS = [['riz', 'Riz', 'riz'], ['spag', 'Spaghetti', 'spag'], ['huile', 'Huile', 'huile'], ['cons', 'Conserves', 'sardines'],
  ['autres', 'Autres produits du mois', ''], ['fete', 'Produits de fête', ''], ['surprises', 'Surprises', 'cadeau']];

const $ = s => document.querySelector(s);
const fcfa = n => n.toLocaleString('fr-FR').replace(/\s/g, '\u00a0') + ' FCFA';
const calme = matchMedia('(prefers-reduced-motion: reduce)').matches;
const sur = t => t.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const liste = b => PRODUITS.filter(p => b.contenu[p[0]]).map((p, i) => (i ? p[1].toLowerCase() : p[1]) + (typeof b.contenu[p[0]] === 'string' ? ` (${b.contenu[p[0]].toLowerCase()})` : ''));

/* L'intérieur d'un carton : le même dessin pour les choix, le carton du haut et le tableau */
const dessin = (l, neufs = []) => l.map(([p, z]) => `<span class="case ${p}${neufs.includes(p) ? ' tombe' : ''}" style="grid-area:${z}${p === 'papier' ? '' : `;background-image:url(${IMG}${p}.webp)`}"></span>`).join('');
const tiroir = id => `<span class="tiroir" data-plan="${id}" aria-hidden="true">${dessin(BOXES[id].cases)}</span>`;

/* Le contenu d'une box sur mesure : { riz: 2, huile: 1, autre: 'sucre' } */
const boite = id => BOXES[id] || MESURE;
const pris = c => Object.keys(RAYON).filter(k => c[k]);
const total = c => pris(c).reduce((t, k) => t + c[k] * RAYON[k].prix, 0);
const lignes = c => pris(c).map(k => `${c[k]} × ${RAYON[k].nom.toLowerCase()} ${RAYON[k].unite}`.replace(/ /g, '\u00a0'));
const casesMesure = c => [...pris(c).map(k => RAYON[k].img), ...(c.autre ? ['papier'] : [])].map((p, i) => [p, 'abcde'[i]]);
let panier = {};

/* Les cinq questions */
const TOUTES = [
  { id: 'box', q: () => 'Bonjour ! Quelle box ce mois-ci ?', dit: v => `La ${boite(v).nom.replace('Box', 'box')}`,
    choix: () => Object.entries(BOXES).map(([id, b]) => [id, `${tiroir(id)}<span class="mot">${b.court}<small>${b.pour}</small></span>${b.prix ? `<b>${fcfa(b.prix)}</b>` : '<svg aria-hidden="true"><use href="#i-suite"/></svg>'}`])
      .concat([['mesure', `<span class="tiroir vide" aria-hidden="true"><svg><use href="#i-plus"/></svg></span><span class="mot">${MESURE.court}<small>${MESURE.pour}</small></span><svg class="suite" aria-hidden="true"><use href="#i-suite"/></svg>`]]) },
  /* sur mesure : composer remplace « combien de box », il y a toujours cinq questions */
  { id: 'compo', si: r => r.box === 'mesure', q: () => 'Que mettons-nous dedans ?', dit: v => [...lignes(v), ...(v.autre ? [v.autre] : [])].join(', ') },
  { id: 'qte', si: r => r.box !== 'mesure', q: () => 'Combien de box ?', dit: v => v,
    choix: () => ['1', '2', '3', '4', '5'].map(n => [n, n]) },
  { id: 'mois', q: () => 'Vous la voulez une fois, ou chaque mois ?', dit: v => v === 'oui' ? 'Chaque mois' : 'Juste cette fois',
    choix: () => [['oui', 'Chaque mois'], ['non', 'Juste cette fois']] },
  { id: 'quartier', q: r => r.mois === 'oui' ? 'Entendu, nous vous écrirons avant chaque livraison. Dans quel quartier livrer ?' : 'Entendu. Dans quel quartier livrer ?',
    dit: v => v, texte: 'Votre quartier', ex: 'Ex. Agoè, Tokoin', auto: 'address-level3', vide: 'Écrivez votre quartier pour continuer.' },
  { id: 'nom', q: () => 'Et à quel nom ?', dit: v => v, texte: 'Votre nom', ex: 'Prénom et nom', auto: 'name', vide: 'Écrivez votre nom pour continuer.' }
];
const etapes = () => TOUTES.filter(e => !e.si || e.si(rep));
/* Les questions que le client peut poser à tout moment */
const DEMANDES = [
  { q: 'C’est combien ?', r: () => Object.values(BOXES).every(b => b.prix) ? Object.values(BOXES).map(b => `${b.nom} : ${fcfa(b.prix)}`).join('\n') + '\nBox sur mesure : selon vos produits.\nLivraison en plus, selon le quartier.' : 'Le prix vous est donné sur WhatsApp, avant que vous confirmiez.', tbc: 'Prix indicatifs, à valider' },
  { q: 'Où livrez-vous ?', r: () => 'À Lomé. Donnez votre quartier, nous confirmons le jour et les frais sur WhatsApp.', tbc: 'Zones et frais à fournir' },
  { q: 'Il y a quoi dedans ?', r: () => rep.box === 'mesure' ? 'Ce que vous voulez : riz, spaghetti, huile, sardines, et tout autre produit que vous nous écrivez.' : rep.box ? `Dans la ${BOXES[rep.box].nom} : ${liste(BOXES[rep.box]).join(', ')}.` : Object.values(BOXES).map(b => `${b.nom} : ${liste(b).join(', ')}.`).join('\n'), tbc: 'Contenu à confirmer' }
];

let rep = {}, reprise = null, posees = [];
const courante = () => reprise !== null ? reprise : (i => i < 0 ? etapes().length : i)(etapes().findIndex(e => !(e.id in rep)));

function message() {
  const b = BOXES[rep.box], c = rep.compo, t = b ? b.prix * rep.qte : total(c);
  return ['Bonjour MonPanierPrêt,',
    ...(b ? [`Je voudrais commander : ${b.nom} × ${rep.qte}`]
      : ['Je voudrais une box sur mesure :', ...lignes(c).map(l => '- ' + l), c.autre ? `- Autre : ${c.autre}` : null]),
    t ? `Total estimé : ${fcfa(t)}, hors livraison${!b && c.autre ? ' et autres produits' : ''}` : null,
    rep.mois === 'oui' ? 'Je souhaite recevoir ma box chaque mois.' : null,
    `Nom : ${rep.nom}`, `Quartier : ${rep.quartier}`].filter(Boolean).join('\n');
}

/* Le fil : on ne crée que les bulles nouvelles, les autres restent en place */
function bulles() {
  const n = courante(), t = [];
  etapes().slice(0, n + 1).forEach((e, i) => {
    t.push(['q' + e.id + (e.id === 'quartier' ? rep.mois : ''), 'eux', sur(e.q(rep))]);
    posees.filter(p => p.a === i).forEach(p => {
      t.push(['p' + p.k, 'moi', sur(p.q)]);
      t.push(['r' + p.k, 'eux', `<span data-tbc="${p.tbc}">${sur(p.r)}</span>`]);
    });
    if (i < n) t.push(['a' + e.id + JSON.stringify(rep[e.id]), 'moi', `<button type="button" data-modifier="${i}" aria-label="Modifier : ${sur(e.dit(rep[e.id]))}">${sur(e.dit(rep[e.id]))}<svg aria-hidden="true"><use href="#i-crayon"/></svg></button>`]);
  });
  if (n === etapes().length) {
    t.push(['fin', 'eux', 'Votre carton est prêt. Voici le message, il ne reste qu’à l’envoyer.']);
    posees.filter(p => p.a === n).forEach(p => {
      t.push(['p' + p.k, 'moi', sur(p.q)]);
      t.push(['r' + p.k, 'eux', `<span data-tbc="${p.tbc}">${sur(p.r)}</span>`]);
    });
    const m = message();
    t.push(['m' + m + posees.length, 'moi lettre', sur(m)]);
  }
  return t;
}

/* Composer sa box : un compteur par produit, un champ libre, le total dans le bouton */
function composeur() {
  if (rep.compo) panier = { ...rep.compo };
  return `<form class="rep compo neuf" novalidate><ul>${Object.entries(RAYON).map(([k, p]) => `<li><i style="background-image:url(${IMG}${p.img}.webp)"></i><span class="mot">${p.nom}<small>${p.unite} : ${fcfa(p.prix).replace('CFA', '')}</small></span>
    <span class="pas" role="group" aria-label="${p.nom}, ${p.unite}"><button type="button" data-pas="-1" data-k="${k}" aria-label="Retirer"><svg aria-hidden="true"><use href="#i-moins"/></svg></button><output data-n="${k}"></output><button type="button" data-pas="1" data-k="${k}" aria-label="Ajouter"><svg aria-hidden="true"><use href="#i-plus"/></svg></button></span></li>`).join('')}</ul>
    <label class="cache" for="autre">Autres produits</label><input id="autre" maxlength="80" enterkeyhint="done" autocomplete="off" placeholder="Autre chose ? Ex. sucre, lait" value="${sur(panier.autre || '')}">
    <button class="bouton" type="submit"><span>Valider ma box</span><span id="total"></span></button></form>`;
}
function compter() {
  Object.keys(RAYON).forEach(k => {
    const n = panier[k] || 0, o = $(`[data-n=${k}]`);
    if (o.textContent !== String(n)) o.textContent = n;
    o.closest('li').classList.toggle('pris', n > 0);
    $(`[data-k=${k}][data-pas="-1"]`).setAttribute('aria-disabled', n === 0);
    $(`[data-k=${k}][data-pas="1"]`).setAttribute('aria-disabled', n === MAX);
  });
  $('#total').textContent = total(panier) ? fcfa(total(panier)) : '';
}

/* Le panneau de réponse, fixé en bas sur téléphone : les choix, le champ ou l'envoi */
function reponses(e) {
  const zone = $('#reponses'), m = e ? '' : message(), cle = e ? e.id + reprise : m;
  if (zone.dataset.k === cle) return;
  zone.dataset.k = cle;
  zone.innerHTML = !e
    ? `<div class="rep fin neuf"><a class="bouton" target="_blank" rel="noopener" href="https://wa.me/${WHATSAPP}?text=${encodeURIComponent(m)}"><svg aria-hidden="true"><use href="#i-wa"/></svg>Envoyer sur WhatsApp</a></div>`
    : e.id === 'compo' ? composeur()
    : e.choix ? `<div class="rep ${e.id} neuf">${e.choix().map(([v, h]) => `<button type="button" data-valeur="${v}"${rep[e.id] === v ? ' aria-pressed="true"' : ''}>${h}</button>`).join('')}</div>` : '';
}

/* Amener la dernière bulle juste au-dessus du panneau de réponse */
function descendre(retour) {
  const fil = $('#fil'), behavior = calme ? 'auto' : 'smooth';
  if (getComputedStyle(fil).overflowY === 'auto') {
    fil.scrollTo({ top: fil.scrollHeight, behavior });
    if (retour) $('#commande').scrollIntoView({ behavior });
    return;
  }
  const ecart = $('.discussion').getBoundingClientRect().bottom - innerHeight;
  if (Math.abs(ecart) > 2) scrollBy({ top: ecart, behavior });
}

function dessiner(premier) {
  const fil = $('#fil'), voulu = bulles(), cles = new Set(voulu.map(b => b[0]));
  [...fil.children].forEach(el => cles.has(el.dataset.k) || el.remove());
  const la = new Map([...fil.children].map(el => [el.dataset.k, el]));
  let neuf = 0;
  voulu.forEach(([k, cls, html], i) => {
    let el = la.get(k);
    if (!el) {
      el = document.createElement('div');
      el.dataset.k = k; el.className = 'b ' + cls + ' neuf'; el.innerHTML = html;
      el.style.setProperty('--d', neuf + 'ms');
      neuf += cls.startsWith('moi') ? 160 : 260;
    }
    if (fil.children[i] !== el) fil.insertBefore(el, fil.children[i] || null);
  });

  const e = etapes()[courante()], s = $('#saisie'), t = $('#texte');
  s.hidden = !e || !e.texte; $('#erreur').hidden = true;
  if (e && e.texte) {
    $('#texte-label').textContent = e.texte; t.placeholder = e.ex; t.autocomplete = e.auto; t.value = rep[e.id] || ''; t.removeAttribute('aria-invalid');
  }
  $('#demandes').innerHTML = (e ? '' : '<button type="button" data-raz>Recommencer</button>') + DEMANDES.map((d, i) => posees.some(p => p.i === i) ? '' : `<button type="button" data-demande="${i}">${d.q}</button>`).join('') + '<a class="vers" href="#contenu">Comparer les box</a>';
  $('#demandes').scrollLeft = 0;
  document.documentElement.classList.toggle('compose', !!e && e.id === 'compo');
  reponses(e);
  if (e && e.id === 'compo') compter();
  panneau(e);
  if (premier) return;
  if (e && e.texte) t.focus({ preventScroll: true }); else fil.focus({ preventScroll: true });
  descendre();
}

const jauge = () => {
  const l = etapes(), n = l.filter(e => e.id in rep).length;
  return `<div class="jauge" role="progressbar" aria-label="Questions répondues" aria-valuemin="0" aria-valuemax="${l.length}" aria-valuenow="${n}">${l.map((_, i) => `<i class="${i < n ? 'fait' : ''}"></i>`).join('')}</div>`;
};

/* Le carton : fermé au départ, ouvert dès qu'une box est choisie, refermé et étiqueté à la fin */
let montree = null, vues = [];
function panneau(e) {
  const etat = !rep.box ? 'debut' : e ? 'cours' : 'pret', racine = document.documentElement, porte = $('#porte');
  const avant = porte.getBoundingClientRect();
  const change = racine.dataset.etat !== etat;
  racine.dataset.etat = etat;
  const b = rep.box && boite(rep.box), mesure = rep.box === 'mesure', compose = !!e && e.id === 'compo';
  const c = compose ? panier : rep.compo || panier;
  if (b) {
    const l = mesure ? casesMesure(c) : b.cases, cle = rep.box + l.map(x => x[0]);
    if (montree !== cle) {
      const noms = l.map(x => x[0]);
      $('#fond').dataset.plan = mesure ? 'm' + l.length : rep.box;
      $('#fond').innerHTML = dessin(l, mesure ? noms.filter(p => !vues.includes(p)) : []);
      montree = cle; vues = mesure ? noms : [];
    }
  }
  const nb = pris(c).reduce((t, k) => t + c[k], 0), somme = !b ? 0 : mesure ? total(c) : b.prix * (rep.qte || 1);
  const prix = compose ? (nb ? `${nb} article${nb > 1 ? 's' : ''}` : 'Votre carton est vide')
    : (somme ? fcfa(somme) : 'Prix donné sur WhatsApp') + (rep.mois === 'oui' ? ', chaque mois' : '');
  $('#etiquette').innerHTML = `<b>MonPanierPrêt</b><span>Pour <u>${rep.nom ? sur(rep.nom) : ''}</u></span><span>À <u>${rep.quartier ? sur(rep.quartier) : ''}</u></span>`;
  $('#recap').innerHTML = b ? `<p class="r-nom">${b.nom}${rep.qte && !mesure ? ` <span>× ${rep.qte}</span>` : ''}</p><p class="r-liste">${mesure ? sur([...lignes(c), ...(c.autre ? [c.autre] : [])].join(', ')) : liste(b).join(', ')}</p><p class="r-prix"${compose ? '' : ' data-tbc="Prix indicatif, à valider"'}>${prix}</p>${jauge()}` : '';
  if (change && !calme && avant.width && porte.animate) {
    const ap = porte.getBoundingClientRect();
    porte.animate([{ transform: `translate(${avant.left + avant.width / 2 - ap.left - ap.width / 2}px,${avant.top + avant.height / 2 - ap.top - ap.height / 2}px) scale(${avant.width / ap.width})` }, { transform: 'none' }], { duration: 700, easing: 'cubic-bezier(.77,0,.175,1)' });
  }
}

/* L'erreur disparaît : le panneau rétrécit, on le recale en bas */
function oublier() { if (!$('#erreur').hidden) { $('#erreur').hidden = true; descendre(); } }
function repondre(v) {
  rep[etapes()[courante()].id] = v; reprise = null; dessiner();
}
function prendre(id) { rep.box = id; if (reprise === 0) reprise = null; dessiner(); descendre(true); }

$('#fil').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  if (b.dataset.modifier) { reprise = +b.dataset.modifier; dessiner(); }
});
$('#reponses').addEventListener('click', e => { const b = e.target.closest('[data-valeur]'); if (b) return repondre(b.dataset.valeur);
  const p = e.target.closest('[data-pas]'); if (!p) return;
  const k = p.dataset.k, n = Math.min(MAX, Math.max(0, (panier[k] || 0) + +p.dataset.pas));
  if (n === (panier[k] || 0)) return;
  panier[k] = n; oublier(); compter(); panneau(etapes()[courante()]);
});
$('#reponses').addEventListener('input', e => {
  if (e.target.id !== 'autre') return;
  panier.autre = e.target.value.trim(); oublier(); panneau(etapes()[courante()]);
});
$('#reponses').addEventListener('submit', e => {
  e.preventDefault();
  if (pris(panier).length || panier.autre) return repondre({ ...panier });
  $('#erreur').textContent = 'Ajoutez au moins un produit pour continuer.'; $('#erreur').hidden = false; descendre();
});
$('#saisie').addEventListener('submit', e => {
  e.preventDefault();
  const v = $('#texte').value.trim();
  if (!v) { $('#texte').setAttribute('aria-invalid', 'true'); $('#erreur').textContent = etapes()[courante()].vide; $('#erreur').hidden = false; $('#texte').focus({ preventScroll: true }); descendre(); return; }
  repondre(v);
});
$('#texte').addEventListener('input', () => { $('#erreur').hidden = true; $('#texte').removeAttribute('aria-invalid'); });
$('#demandes').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  if ('raz' in b.dataset) { rep = {}; posees = []; panier = {}; reprise = null; montree = null; vues = []; dessiner(); return; }
  const brouillon = $('#texte').value, i = +b.dataset.demande, d = DEMANDES[i];
  posees.push({ i, k: i, a: courante(), q: d.q, r: d.r(), tbc: d.tbc });
  dessiner(); if (!$('#saisie').hidden) $('#texte').value = brouillon;
});

/* La comparaison */
const cellule = v => v ? (typeof v === 'string' ? v : '<svg role="img" aria-label="Oui"><use href="#i-oui"/></svg>') : '<span class="cache">Non</span>';
$('#table').innerHTML = `<thead><tr><td></td>${Object.entries(BOXES).map(([id, b]) => `<th scope="col">${tiroir(id)}${b.court}<small>${b.pour}</small></th>`).join('')}</tr></thead>
<tbody>${PRODUITS.map(([id, nom, img]) => `<tr><th scope="row"><i class="${img ? '' : 'papier'}"${img ? ` style="background-image:url(${IMG}${img}.webp)"` : ''}></i>${nom}</th>${Object.values(BOXES).map(b => `<td>${cellule(b.contenu[id])}</td>`).join('')}</tr>`).join('')}</tbody>
<tfoot><tr><th scope="row">Prix</th>${Object.values(BOXES).map(b => `<td>${b.prix ? fcfa(b.prix) : 'Sur WhatsApp'}</td>`).join('')}</tr>
<tr><td></td>${Object.entries(BOXES).map(([id, b]) => `<td><button class="bouton" type="button" data-prendre="${id}" aria-label="Choisir la ${b.nom}">Choisir</button></td>`).join('')}</tr></tfoot>`;
$('#table').addEventListener('click', e => { const b = e.target.closest('[data-prendre]'); if (b) prendre(b.dataset.prendre); });

/* Le tarif de la box sur mesure */
$('#tarif').innerHTML = Object.values(RAYON).map(p => `<li><i style="background-image:url(${IMG}${p.img}.webp)"></i><span>${p.nom}, ${p.unite}</span><b>${fcfa(p.prix)}</b></li>`).join('');
$('#composer').addEventListener('click', () => prendre('mesure'));

$('#bouton-tbc').addEventListener('click', e => {
  const on = document.documentElement.classList.toggle('montre-tbc');
  e.currentTarget.setAttribute('aria-pressed', on);
  e.currentTarget.textContent = on ? 'Masquer les points à confirmer' : 'Voir les points à confirmer';
  if (on) $('#contenu').scrollIntoView({ behavior: calme ? 'auto' : 'smooth' });
});

/* Le clavier du téléphone réduit l'écran : garder la question visible au-dessus du champ */
addEventListener('resize', () => { if (document.activeElement === $('#texte')) descendre(); });

dessiner(true);

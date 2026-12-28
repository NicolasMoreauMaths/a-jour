// Loisirs et Moi. Mêmes données et même compte que « Objectifs 2026 » : les deux restent compatibles.
{
'use strict';
const { $, el, bouton, svg, IC, typo, nu, s_, lire, ecrire, auj, iso, enDate, maj1, toast, feuille, fermeFeuille, empile, depile, G, sauveG, ecouteurs, rafraichit, json, telecharge } = AJ;
const FIREBASE = { apiKey: 'AIzaSyCkZesGa9rH1yb64rpKyPKDRR7S6MWGV6k', authDomain: 'objectifs-perso.firebaseapp.com', projectId: 'objectifs-perso', storageBucket: 'objectifs-perso.firebasestorage.app', messagingSenderId: '1023460868158', appId: '1:1023460868158:web:ac44b62c5bc8eb3a28516f' };
const uid = () => 'id' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
const fmtD = d => d ? enDate(d.slice(0, 10)).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', ...(d.slice(0, 4) !== String(new Date().getFullYear()) && { year: 'numeric' }) }) : '';
const virgule = n => String(n).replace('.', ',');

/* ── Données : même forme que l'ancienne page ── */
const LISTES = { games: ['enCours', 'aFaire', 'plat2026', 'plat2025', 'plat2024'], films: ['vus', 'aRegarder', 'anterieurs'], series: ['vues', 'enCours', 'aRegarder'], animes: ['vus', 'enCours', 'aRegarder'], livres: ['enCours', 'lus', 'aLire'], projets: ['list', 'realisations', 'aFaire'] };
function forme(raw) {
  const o = raw && typeof raw === 'object' ? { ...raw } : {}, arr = v => Array.isArray(v) ? v.filter(x => x && typeof x === 'object') : [];
  for (const [g, ks] of Object.entries(LISTES)) { o[g] = { ...(o[g] || {}) }; for (const k of ks) o[g][k] = arr(o[g][k]); }
  for (const k of ['echecs', 'rubiks', 'elo', 'rubiksTimes', 'archives']) o[k] = arr(o[k]);
  o.year = Number.isInteger(o.year) ? o.year : new Date().getFullYear(); o.goals = { ...(o.goals || {}) };
  const ids = new Set(); const fixe = l => l.forEach(x => { if (!x.id || ids.has(x.id)) x.id = uid(); ids.add(x.id); });
  for (const [g, ks] of Object.entries(LISTES)) ks.forEach(k => fixe(o[g][k])); ['echecs', 'rubiks', 'elo', 'rubiksTimes'].forEach(k => fixe(o[k])); o.projets.list.forEach(p => { p.counters = arr(p.counters); });
  return o;
}
let S = null, mode = null, fb = null, user = null, doc_ = null, pret = false, enAttente = false, minuteur = null, reglagesNuage = {}, erreur = '', distant = null;
const SESSION = uid();

/* ── Enregistrement ── */
const cache = () => 'perso-' + (user ? user.uid : 'local');
function change() {
  if (!S) return; if (mode !== 'demo') ecrire(cache(), S);
  if (mode === 'nuage' && pret) { enAttente = true; clearTimeout(minuteur); minuteur = setTimeout(pousse, 700); }
}
function pousse() {
  if (!pret || !doc_ || !S) return; const etat = JSON.stringify(S); if (etat.length > 980000) { enAttente = false; return toast('Tes données dépassent la place disponible : exporte puis allège tes infos gardées.'); }
  doc_.set({ state: etat, settings: reglagesNuage, session: SESSION, email: user.email || '', updatedAt: firebase.firestore.FieldValue.serverTimestamp() }).then(() => { enAttente = false; erreur = ''; }).catch(e => { enAttente = false; erreur = e.code || e.message; toast('Synchronisation impossible : ' + erreur); });
}
/* Infos gardées : rangées dans le même document, sous « ajour » */
let muet = false;
ecouteurs.push(() => { if (muet || !S) return; S.ajour = { gardes: G.gardes, clubVus: G.clubVus, bloque: G.bloque }; change(); });
function fusionne() {
  const a = S.ajour, premiere = !lire('fusion-' + (user?.uid || ''), false); muet = true;
  if (a) {
    if (premiere) { const k = new Set((a.gardes || []).map(AJ.cleDe)); G.gardes = [...(a.gardes || []), ...G.gardes.filter(g => !k.has(AJ.cleDe(g)))].sort((x, y) => y.le - x.le); G.clubVus = [...new Set([...(a.clubVus || []), ...G.clubVus])]; for (const t of ['mots', 'sources']) G.bloque[t] = [...new Set([...(a.bloque?.[t] || []), ...G.bloque[t]])]; }
    else { G.gardes = a.gardes || []; G.clubVus = a.clubVus || []; G.bloque = { mots: a.bloque?.mots || [], sources: a.bloque?.sources || [] }; }
  }
  sauveG(); muet = false; ecrire('fusion-' + (user?.uid || ''), true);
  if (premiere) { S.ajour = { gardes: G.gardes, clubVus: G.clubVus, bloque: G.bloque }; change(); }
}

/* ── Connexion ── */
const script = u => new Promise((ok, ko) => { const s = el('script'); s.src = u; s.onload = ok; s.onerror = () => ko(new Error('chargement')); document.head.append(s); });
async function firebasePret() { if (fb) return fb; await script('lib/firebase-app-compat.js'); await Promise.all([script('lib/firebase-auth-compat.js'), script('lib/firebase-firestore-compat.js')]); firebase.initializeApp(FIREBASE); fb = firebase; try { fb.firestore().enablePersistence({ synchronizeTabs: true }).catch(() => {}); } catch {} fb.auth().onAuthStateChanged(suit); return fb; }
let arretSuivi = null;
const occupe = () => $('feuille').open || CH.marche;
function suit(u) {
  arretSuivi?.(); arretSuivi = null; user = u; pret = false; if (!u) { if (mode === 'nuage') { mode = null; S = null; } rafraichit(); return; }
  mode = 'nuage'; ecrire('compte', true); const c = lire(cache(), null); if (c) { S = forme(c); rafraichit(); }
  doc_ = fb.firestore().collection('objectifs').doc(u.uid);
  arretSuivi = doc_.onSnapshot({ includeMetadataChanges: true }, sn => {
    if (sn.metadata.hasPendingWrites) return; if (!sn.exists) { if (sn.metadata.fromCache) return; if (!pret) { pret = true; S = S || forme(lire('perso-local', null)); fusionne(); change(); rafraichit(); } return; }
    const d = sn.data(); if (pret && (d.session === SESSION || enAttente)) return; if (pret && occupe()) { distant = d; return; } recoit(d);
  }, e => { erreur = e.code === 'permission-denied' ? 'Firebase refuse l\'accès avec ce compte.' : e.code || e.message; rafraichit(); });
}
function recoit(d) {
  let brut; try { brut = JSON.parse(d.state); } catch { erreur = 'Données illisibles : je n\'y touche pas.'; return rafraichit(); }
  if (!lire('secours', null)) ecrire('secours', { le: auj(), state: brut }); // copie de l'original avant toute modification
  distant = null; reglagesNuage = d.settings || {}; S = forme(brut); const premier = !pret; pret = true; ecrire(cache(), S); fusionne(); rafraichit(); if (premier) { badge(); setTimeout(synchros, 1500); if (versBugs) ouvreBugs(); }
}
setInterval(() => { if (distant && !occupe() && !enAttente) recoit(distant); }, 2000);
async function connecte() {
  try { await firebasePret(); const p = new firebase.auth.GoogleAuthProvider(); p.setCustomParameters({ prompt: 'select_account' }); await firebase.auth().signInWithPopup(p); }
  catch (e) {
    if (/popup-closed|cancelled/.test(e.code)) return;
    erreur = e.code === 'auth/unauthorized-domain' ? `Ajoute « ${location.hostname} » dans Firebase : Authentication, Paramètres, Domaines autorisés.` : e.message === 'chargement' ? 'Pas de connexion.' : 'Connexion impossible : ' + (e.code || e.message); if (e.code === 'auth/popup-blocked') return firebase.auth().signInWithRedirect(new firebase.auth.GoogleAuthProvider()); rafraichit();
  }
}
const local = () => { mode = 'local'; ecrire('modeperso', 'local'); S = forme(lire('perso-local', null)); rafraichit(); };
function importe(fin) {
  const f = el('input'); f.type = 'file'; f.accept = '.json,application/json'; f.onchange = async () => {
    try { const d = JSON.parse(await f.files[0].text()); if (!d.games) throw 0; const avant = S; delete d._settings; if (!mode) local(); S = forme(d); change(); fin?.(); rafraichit(); toast('Copie importée.', avant && 'Annuler', () => { S = avant; change(); rafraichit(); }); } catch { toast('Ce fichier n\'est pas une copie d\'Objectifs.'); }
  }; f.click();
}
function porte(z) {
  const b = el('div', 'porte'); b.append(el('h2', '', 'Retrouve tes listes'), el('p', '', 'Connecte-toi avec le même compte Google que ta page Objectifs : tout est déjà là, et rien ne sera effacé.'));
  if (erreur) b.append(el('p', 'souci', erreur)); b.append(bouton('plein', 'Se connecter avec Google', () => { erreur = ''; connecte(); }), bouton('lien', 'Continuer sans compte, sur cet appareil', local), bouton('lien', 'Importer une copie (.json)', () => importe())); z.replaceChildren(b);
}
function compte(z) {
  z.textContent = ''; if (mode === 'demo') return; z.append(el('h3', '', 'Ton compte'));
  z.append(el('p', 'aide', user ? `Connecté : ${user.email}.${erreur ? ' ' + erreur : enAttente ? ' Envoi en cours.' : ' Tout est synchronisé.'}` : 'Tes listes et tes infos gardées restent sur cet appareil.'));
  const d = el('div', 'puces'); d.append(user ? bouton('puce', 'Se déconnecter', async () => { if (enAttente) { clearTimeout(minuteur); pousse(); } ecrire('compte', false); await firebase.auth().signOut(); compte(z); }) : bouton('puce', 'Se connecter avec Google', connecte));
  if (S) d.append(bouton('puce', 'Exporter mes listes', () => telecharge(`objectifs-${S.year}-${auj()}.json`, JSON.stringify(S, null, 2), 'application/json')), bouton('puce', 'Importer', () => importe(() => $('reglages').close()))); const sec = lire('secours', null);
  if (sec) d.append(bouton('puce', `Copie de secours du ${fmtD(sec.le)}`, () => telecharge(`objectifs-secours-${sec.le}.json`, JSON.stringify(sec.state, null, 2), 'application/json'))); z.append(d);
}

/* ── Loisirs : un type, un état ── */
const T = {
  jeu: { nom: 'Jeux', un: 'Jeu', g: 'games', cours: 'enCours', faire: 'aFaire', fini: 'plat2026', finiNom: 'Platiné', ph: '#5b2bb0', prog: ['trophies', 'Trophées'], but: 'games.plat2026' },
  film: { nom: 'Films', un: 'Film', g: 'films', faire: 'aRegarder', fini: 'vus', finiNom: 'Vu', ph: '#a3323b', but: 'films.vus' },
  serie: { nom: 'Séries', un: 'Série', g: 'series', cours: 'enCours', faire: 'aRegarder', fini: 'vues', finiNom: 'Terminée', ph: '#1c6a86', but: 'series.vues' },
  anime: { nom: 'Animés', un: 'Animé', g: 'animes', cours: 'enCours', faire: 'aRegarder', fini: 'vus', finiNom: 'Vu', ph: '#c04a83', but: 'animes.vus' },
  livre: { nom: 'Livres', un: 'Livre', g: 'livres', cours: 'enCours', faire: 'aLire', fini: 'lus', finiNom: 'Lu', ph: '#2b6b4b', prog: ['progress', 'Avancement'], but: 'livres.lus' },
};
const ETATS = { cours: 'En cours', faire: 'À faire', fini: 'Terminés', idees: 'Idées' };
const L = { etat: lire('etat', 'cours'), type: '', q: '' };
const liste = (t, e) => T[t][e] ? S[T[t].g][T[t][e]] : [];
const tout = e => Object.keys(T).flatMap(t => liste(t, e).map(x => ({ t, e, x })));
const vignette = ({ t, x }) => { const v = el('span', 'affiche'); v.style.setProperty('--ph', T[t].ph); v.append(el('span', '', x.name)); if (/^https:\/\//.test(x.cover || '')) { const i = el('img'); i.alt = ''; i.loading = 'lazy'; i.referrerPolicy = 'no-referrer'; i.onerror = () => i.remove(); i.src = x.cover; v.append(i); } return v; };
const etoilesT = n => n ? virgule(n) + ' ★' : '';
function loisirs() {
  const z = $('loisirsCorps'); if (!S) { $('loisirsEtat').textContent = ''; $('ajouter').hidden = true; return porte(z); }
  $('ajouter').hidden = false; const c = tout('cours').length, f = tout('fini').length; $('loisirsEtat').textContent = `${c} en cours, ${f} terminé${s_(f)} en ${S.year}`;
  z.textContent = ''; if (mode === 'demo') z.append(el('p', 'aide', 'Exemple : tes vraies listes arrivent quand tu te connectes dans l\'appli installée.')); const seg = el('div', 'segment'); for (const [k, n] of Object.entries(ETATS)) { const b = bouton('', n, () => { L.etat = k; ecrire('etat', k); loisirs(); }); b.setAttribute('aria-pressed', L.etat === k); seg.append(b); } z.append(seg);
  if (L.etat === 'idees') return idees(z);
  const p = el('div', 'puces defile'); const base = tout(L.etat); for (const [k, n] of [['', 'Tout'], ...Object.entries(T).map(([k, t]) => [k, t.nom])]) { const nb = k ? base.filter(i => i.t === k).length : base.length; if (k && !nb) continue; const b = bouton('puce', `${n} ${nb}`, () => { L.type = L.type === k ? '' : k; loisirs(); }); b.setAttribute('aria-pressed', L.type === k); p.append(b); } z.append(p);
  if (L.type && !base.some(i => i.t === L.type)) L.type = '';
  if (base.length > 12 || L.q) { const q = el('input', 'cherche'); q.type = 'search'; q.placeholder = 'Chercher un titre'; q.value = L.q; q.setAttribute('aria-label', q.placeholder); q.oninput = () => { L.q = q.value; corps(); }; z.append(q); }
  const zone = el('div'); z.append(zone);
  const corps = () => {
    zone.textContent = ''; let l = base.filter(i => (!L.type || i.t === L.type) && (!L.q || nu(i.x.name).includes(nu(L.q))));
    if (L.etat === 'fini') l.sort((a, b) => String(b.x.date || '').localeCompare(String(a.x.date || ''))); if (L.etat === 'cours') l.sort((a, b) => (b.x[T[b.t].prog?.[0]] || 0) - (a.x[T[a.t].prog?.[0]] || 0));
    if (L.etat === 'faire' && l.length > 1) zone.append(bouton('leger large', 'Choisis pour moi', () => fiche(l[Math.floor(Math.random() * l.length)])));
    if (!l.length) zone.append(el('p', 'videl', { cours: 'Rien en cours. Pioche dans « À faire » ou dans « Idées ».', faire: 'Ta liste est vide. Touche + pour ajouter un titre, ou regarde les idées.', fini: `Rien de terminé en ${S.year} pour l'instant.` }[L.etat]));
    let mois = null, gr = null; for (const i of l) {
      const m = L.etat === 'fini' ? (i.x.date ? maj1(enDate(i.x.date.slice(0, 10)).toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' })) : 'Sans date') : ''; if (m !== mois || !gr) { if (m) zone.append(el('h3', '', m)); gr = el('div', 'grille'); zone.append(gr); mois = m; }
      const b = el('button', 'titre'); b.type = 'button'; b.append(vignette(i)); const pr = T[i.t].prog && L.etat === 'cours' ? i.x[T[i.t].prog[0]] : 0; if (pr) { const j = el('span', 'jauge'), k = el('i'); k.style.width = pr + '%'; j.append(k); b.append(j); }
      b.append(el('b', '', i.x.name), el('small', '', [T[i.t].un, pr ? pr + ' %' : etoilesT(i.x.rating)].filter(Boolean).join(', '))); b.onclick = () => fiche(i); gr.append(b);
    }
  }; corps();
}
function deplace(i, vers) {
  const de = liste(i.t, i.e), k = de.indexOf(i.x), avant = JSON.stringify(S); if (k < 0) return i; de.splice(k, 1); const x = i.x;
  if (vers === 'fini') { x.date = auj(); if (i.t === 'jeu') delete x.trophies; } else if (i.e === 'fini') delete x.date;
  vers === 'faire' ? liste(i.t, vers).push(x) : liste(i.t, vers).unshift(x); change(); rafraichit(); toast(`${x.name} : ${vers === 'fini' ? T[i.t].finiNom.toLowerCase() : ETATS[vers].toLowerCase()}.`, 'Annuler', () => { S = forme(JSON.parse(avant)); change(); rafraichit(); if ($('feuille').open) fermeFeuille(); }); return { ...i, e: vers };
}
const champ = (nom, i) => { const l = el('label', 'champ'); l.append(el('span', '', nom), i); return l; };
const saisie = (type, v, fn) => { const i = el(type === 'zone' ? 'textarea' : 'input'); if (type !== 'zone') i.type = type; i.value = v ?? ''; i.onchange = () => { fn(i.value); change(); }; return i; };
function fiche(i) {
  feuille(i.x.name, z => {
    const x = i.x, t = T[i.t], h = el('div', 'fiche'), d = el('div'); h.append(vignette(i), d); z.append(h);
    const n = el('div', 'notes'); n.setAttribute('role', 'group'); n.setAttribute('aria-label', 'Note');
    const peint = () => { n.textContent = ''; for (let k = 1; k <= 5; k++) { const b = bouton('etoile' + (x.rating >= k ? ' p' : x.rating >= k - .5 ? ' d' : ''), '', () => { x.rating = x.rating === k ? k - .5 : k; change(); peint(); rafraichit(); }, '<path d="M12 3.500l2.600 5.400 5.900.8-4.300 4.100 1 5.900-5.200-2.800-5.200 2.800 1-5.900L3.500 9.700l5.900-.8z"/>'); b.setAttribute('aria-label', `${k} sur 5`); n.append(b); } n.append(el('span', '', x.rating ? virgule(x.rating) : 'Pas de note')); }; peint();
    const e = el('div', 'segment petit'); for (const k of ['faire', 'cours', 'fini']) if (t[k]) { const b = bouton('', k === 'fini' ? t.finiNom : ETATS[k], () => { if (k !== i.e) fiche(deplace(i, k)); }); b.setAttribute('aria-pressed', i.e === k); e.append(b); }
    d.append(el('p', 'aide', [t.un, x.year, x.platform].filter(Boolean).join(', ')), e, n);
    if (t.prog && i.e === 'cours') { const r = el('input'); r.type = 'range'; r.min = 0; r.max = 100; r.value = x[t.prog[0]] || 0; const l = champ(`${t.prog[1]} : ${r.value} %`, r); r.oninput = () => { l.firstChild.textContent = typo(`${t.prog[1]} : ${r.value} %`); }; r.onchange = () => { x[t.prog[0]] = +r.value; change(); rafraichit(); }; z.append(l); if (x.psnId) z.append(el('p', 'aide', 'Relié à ton compte PlayStation : ce chiffre se met à jour tout seul.')); }
    if (i.e === 'fini') z.append(champ('Terminé le', saisie('date', x.date?.slice(0, 10), v => { if (v) x.date = v; else delete x.date; rafraichit(); })));
    z.append(champ(i.t === 'livre' ? 'Auteur' : 'Plateforme', saisie('text', x.platform, v => { x.platform = v.trim(); })), champ('Ta note perso', saisie('zone', x.note, v => { x.note = v.slice(0, 400); })), champ('Titre', saisie('text', x.name, v => { if (v.trim()) { x.name = v.trim(); rafraichit(); } })));
    const g = el('div', 'puces'); if (i.t === 'jeu' && i.e === 'cours') { const a = el('a', 'puce', /^https?:/.test(x.guide || '') ? 'Mon guide de platine' : 'Chercher un guide'); a.href = /^https?:/.test(x.guide || '') ? x.guide : 'https://duckduckgo.com/?q=' + encodeURIComponent(x.name + ' trophy guide powerpyx'); a.target = '_blank'; a.rel = 'noopener'; g.append(a); }
    if (i.e === 'faire') g.append(bouton('puce', 'Mettre en premier', () => { const l = liste(i.t, i.e); l.splice(l.indexOf(x), 1); l.unshift(x); change(); rafraichit(); fermeFeuille(); }));
    g.append(bouton('puce', 'Changer l\'image', () => { delete x.cover; affiche(i, true); }), bouton('puce danger', 'Supprimer', () => { const l = liste(i.t, i.e), k = l.indexOf(x); l.splice(k, 1); change(); rafraichit(); fermeFeuille(); toast(`${x.name} supprimé.`, 'Annuler', () => { l.splice(k, 0, x); change(); rafraichit(); }); })); z.append(g);
  });
}
function ajoute(titre, t, e, plus = {}) {
  const deja = trouve(t, titre); if (deja) { toast(`${titre} est déjà dans ta liste (${ETATS[deja.e]?.toLowerCase() || 'historique'}).`); return deja; }
  const x = { id: uid(), name: titre, rating: 0, ...plus }; if (e === 'fini') x.date = auj(); e === 'faire' ? liste(t, e).push(x) : liste(t, e).unshift(x); change(); affiche({ t, e, x }); return { t, e, x };
}
const cle = s => nu(s).replace(/\(.*?\)/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
function trouve(t, ...noms) {
  const k = noms.filter(Boolean).map(cle); for (const e of ['cours', 'faire', 'fini']) { const x = liste(t, e).find(x => k.includes(cle(x.name))); if (x) return { t, e, x }; }
  const anc = [...(t === 'film' ? S.films.anterieurs : t === 'jeu' ? [...S.games.plat2025, ...S.games.plat2024] : []), ...S.archives.flatMap(a => a[{ jeu: 'plat', film: 'films', serie: 'series', anime: 'animes', livre: 'livres' }[t]] || [])]; const x = anc.find(x => k.includes(cle(x.name))); return x ? { t, e: 'ancien', x } : null;
}
$('ajouter').onclick = () => feuille('Ajouter un titre', z => {
  let t = L.type || 'jeu', e = L.etat === 'idees' ? 'faire' : L.etat; const f = el('form'), i = el('input'); i.type = 'text'; i.required = true; i.placeholder = 'Titre'; i.setAttribute('aria-label', 'Titre'); i.className = 'cherche';
  const a = el('div', 'puces'), b = el('div', 'segment petit'), peint = () => { a.textContent = ''; b.textContent = ''; for (const [k, v] of Object.entries(T)) { const p = bouton('puce', v.un, () => { t = k; peint(); }); p.setAttribute('aria-pressed', t === k); a.append(p); } if (!T[t][e]) e = 'faire'; for (const k of ['faire', 'cours', 'fini']) if (T[t][k]) { const p = bouton('', k === 'fini' ? T[t].finiNom : ETATS[k], () => { e = k; peint(); }); p.setAttribute('aria-pressed', e === k); b.append(p); } }; peint();
  f.append(i, a, b, el('button', 'plein large', 'Ajouter')); f.onsubmit = ev => { ev.preventDefault(); const v = i.value.trim(); if (!v) return; const r = ajoute(v, t, e); fermeFeuille(); if (r.e === e) { L.etat = e; L.type = ''; } rafraichit(); }; z.append(f); setTimeout(() => i.focus(), 60);
});
/* Affiches : AniList pour les animés, Wikipédia pour le reste, sans clé */
const obtient = async (u, o) => { const r = await fetch(u, { signal: AbortSignal.timeout(9000), ...o }); if (!r.ok) throw new Error(r.status); return r.json(); };
async function affiche(i, voir) {
  if (mode === 'demo') return voir && toast('Indisponible dans l\'aperçu.'); let u = ''; const q = i.x.name; try {
    if (i.t === 'anime') { const j = await obtient('https://graphql.anilist.co', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ query: 'query($q:String){Media(search:$q,type:ANIME){coverImage{large}}}', variables: { q } }) }); u = j.data?.Media?.coverImage?.large; }
    else if (i.t === 'livre') { const j = await obtient('https://openlibrary.org/search.json?limit=5&fields=cover_i&q=' + encodeURIComponent(q + ' ' + (i.x.platform || ''))); const c = j.docs?.find(d => d.cover_i); if (c) u = `https://covers.openlibrary.org/b/id/${c.cover_i}-L.jpg`; }
    else { if (reglagesNuage.tmdb && i.t !== 'jeu') { const j = await obtient(`https://api.themoviedb.org/3/search/${i.t === 'film' ? 'movie' : 'tv'}?api_key=${encodeURIComponent(reglagesNuage.tmdb)}&language=fr-FR&query=${encodeURIComponent(q)}`); const r = j.results?.find(r => r.poster_path); if (r) u = 'https://image.tmdb.org/t/p/w342' + r.poster_path; }
      for (const [lg, s] of [['en', { jeu: 'video game', film: 'film', serie: 'TV series' }], ['fr', { jeu: 'jeu vidéo', film: 'film', serie: 'série télévisée' }]]) { if (u) break; const j = await obtient(`https://${lg}.wikipedia.org/w/api.php?action=query&format=json&formatversion=2&origin=*&generator=search&gsrlimit=3&gsrsearch=${encodeURIComponent(q + ' ' + s[i.t])}&prop=pageimages&piprop=thumbnail&pithumbsize=500&pilicense=any`); const p = (j.query?.pages || []).sort((a, b) => a.index - b.index).find(p => p.thumbnail && cle(p.title).includes(cle(q).split(' ')[0])); if (p) u = p.thumbnail.source; } }
  } catch {} if (u) { i.x.cover = u; i.x.coverAuto = true; change(); rafraichit(); if (voir) fiche(i); } else if (voir) { toast('Pas d\'image trouvée.'); change(); rafraichit(); fiche(i); }
}
/* Idées : sorties de jeux, film et animé de la semaine */
let club = null, support = lire('support', '');
async function idees(z) {
  const zone = el('div'); z.append(zone); if (!club) { zone.append(el('p', 'videl', 'Chargement…')); try { club = await json('data/club.json'); } catch { zone.replaceChildren(el('p', 'videl', 'Les idées arrivent avec la première édition du robot.')); return; } } if (L.etat !== 'idees' || !zone.isConnected) return; zone.textContent = '';
  const sem = Math.floor((Date.parse(auj()) / 864e5 + 3) / 7), choisit = (t, l) => { const vu = x => G.clubVus.includes(x.titre) || ['fini', 'ancien', 'cours'].includes(trouve(t, x.titre, x.alt)?.e); for (let k = 0; k < l.length; k++) { const x = l[(sem * 7 + k) % l.length]; if (!vu(x)) return x; } return null; };
  const deux = el('div', 'conseils'); zone.append(deux);
  for (const [t, l, h] of [['film', club.films, 'Le film de la semaine'], ['anime', club.animes, 'L\'animé de la semaine']]) {
    const x = choisit(t, l), c = el('article', 'conseil'); c.style.setProperty('--ph', T[t].ph); c.append(el('p', '', h)); deux.append(c); if (!x) { c.append(el('h2', '', 'Tu as tout vu.')); continue; } const la = trouve(t, x.titre, x.alt);
    c.append(el('h2', '', x.titre), el('p', 'par', `${x.par}, ${x.an}`), el('p', '', x.mot)); const a = el('div', 'puces'), y = el('a', 'puce', 'Bande-annonce'); y.href = 'https://www.youtube.com/results?search_query=' + encodeURIComponent(`${x.titre} ${x.an} bande annonce`); y.target = '_blank'; y.rel = 'noopener';
    a.append(la ? el('span', 'puce fait', 'Dans ta liste') : bouton('puce fort', 'Ajouter', () => { ajoute(x.titre, t, 'faire', { year: x.an }); toast(`${x.titre} est dans « À faire ».`); rafraichit(); }), y, bouton('puce', 'Déjà vu', () => { G.clubVus.push(x.titre); sauveG(); rafraichit(); toast('Noté, en voici un autre.', 'Annuler', () => { G.clubVus = G.clubVus.filter(v => v !== x.titre); sauveG(); rafraichit(); }); })); c.append(a);
  }
  zone.append(el('h2', 'gros', 'Prochaines sorties')); const p = el('div', 'puces'), j = club.jeux.filter(s => s.date >= auj()); for (const [k, n] of [['', 'Tout'], ['PS5', 'PS5'], ['Switch 2', 'Switch 2'], ['PC', 'PC']]) { const b = bouton('puce', n, () => { support = k; ecrire('support', k); rafraichit(); }); b.setAttribute('aria-pressed', support === k); p.append(b); } zone.append(p);
  const f = j.filter(s => !support || s.supports.includes(support)); if (!f.length) zone.append(el('p', 'videl', 'Aucune sortie datée pour l\'instant.')); let d0 = '';
  for (const s of f.slice(0, 25)) { const r = el('div', 'sortie'), dt = el('span', 'quand', s.date === d0 ? '' : enDate(s.date).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' })), c = el('span'), la = trouve('jeu', s.titre); d0 = s.date; c.append(el('b', '', s.titre), el('small', '', s.supports)); r.append(dt, c, la ? el('span', 'puce fait', 'Dans ta liste') : bouton('puce', 'Ajouter', () => { ajoute(s.titre, 'jeu', 'faire', { sortie: s.date }); toast(`${s.titre} est dans « À faire ».`); rafraichit(); })); zone.append(r); }
  zone.append(el('p', 'note', 'Calendrier : Wikipédia.'));
}

/* ── Moi : quatre portes, une page chacune ── */
let page = '';
const meilleur = () => S.rubiksTimes.length ? Math.min(...S.rubiksTimes.map(x => x.ms)) : null, eloTri = () => [...S.elo].sort((a, b) => a.date.localeCompare(b.date));
const tps = ms => { if (ms == null) return '–'; const s = ms / 1000, m = Math.floor(s / 60); return (m ? m + ':' + (s - m * 60).toFixed(2).padStart(5, '0') : s.toFixed(2)).replace('.', ','); };
const fait = j => j.status !== 'wip';
const PAGES = {
  projets: { nom: 'Projets', ciel: 'france', res: () => { const p = S.projets.list[0], n = S.projets.realisations.filter(fait).length, b = bugs?.filter(x => x.status !== 'done').length; return [p?.hours ? `${p.hours}${p.hoursPlus ? '+' : ''} h` : String(n), `${n} réalisation${s_(n)}${b ? `, ${b} bug${s_(b)} ouvert${s_(b)}` : ''}`]; }, f: pProjets },
  echecs: { nom: 'Échecs', ciel: 'usa', res: () => { const e = eloTri().at(-1); return [e ? String(e.value) : '–', e ? `Elo, ${S.echecs.filter(x => x.done).length} objectif${s_(S.echecs.filter(x => x.done).length)} sur ${S.echecs.length}` : 'Note ton premier classement']; }, f: pEchecs },
  rubik: { nom: 'Rubik\'s Cube', ciel: 'trends', res: () => [tps(meilleur()), S.rubiksTimes.length ? `Record, ${S.rubiksTimes.length} résolution${s_(S.rubiksTimes.length)}` : 'Lance ton premier chrono'], f: pRubik },
  muscu: { nom: 'Muscu', ciel: 'education', res: () => { const m = mu(), n = jours7().size; return [m.pause ? 'En pause' : SEANCES[CYCLE[m.i]].nom, m.pause ? 'Reprends quand tu veux' : `${n} jour${s_(n)} sur ${m.but} cette semaine`]; }, f: pMuscu },
  bilan: { nom: 'Bilans', ciel: 'positif', res: () => { const n = tout('fini').length; return [String(n), `terminé${s_(n)} en ${S.year}`]; }, f: pBilan },
};
function moi() {
  const z = $('moiCorps'); $('moiRetour').hidden = !page; $('moiTitre').textContent = page ? typo(PAGES[page].nom) : 'Moi'; if (!S) { page = ''; return porte(z); } z.textContent = ''; if (page) return PAGES[page].f(z);
  if (new Date().getFullYear() > S.year) { const b = el('div', 'bilan'); b.append(el('h2', '', `Bonne année ${S.year + 1} !`), el('p', '', `Range ${S.year} dans tes bilans pour repartir sur une page neuve.`), bouton('plein', `Clôturer ${S.year}`, cloture)); z.append(b); }
  const g = el('div', 'portes'); for (const [k, p] of Object.entries(PAGES)) { const [n, l] = p.res(), b = el('button', 'carteMoi'); b.type = 'button'; b.dataset.ciel = p.ciel; b.append(el('span', 'nom', p.nom), el('b', '', n), el('small', '', l)); b.onclick = () => { page = k; empile(() => { page = ''; arreteChrono(); rafraichit(); }); scrollTo(0, 0); rafraichit(); }; g.append(b); } z.append(g);
}
$('moiRetour').onclick = depile;
const bloc = (z, t, plus) => { const s = el('section', 'bloc2'), h = el('div', 'entre'); h.append(el('h2', '', t)); if (plus) h.append(plus); s.append(h); z.append(s); return s; };
const formu = (ph, fn, type = 'text') => { const f = el('form', 'ajout'), i = el('input'); i.type = type; if (type === 'number') i.inputMode = 'numeric'; i.placeholder = ph; i.setAttribute('aria-label', ph); f.append(i, el('button', 'plein', 'Ajouter')); f.onsubmit = e => { e.preventDefault(); if (i.value.trim() && fn(i.value.trim()) !== false) { change(); rafraichit(); } }; return f; };
const efface = (l, x, nom) => bouton('croix', '×', () => { const k = l.indexOf(x); l.splice(k, 1); change(); rafraichit(); toast(`${nom} supprimé.`, 'Annuler', () => { l.splice(k, 0, x); change(); rafraichit(); }); });
const cases = (z, l, titre) => { const s = bloc(z, titre); for (const o of l) { const r = el('div', 'coche'), b = bouton('', o.text, () => { o.done = !o.done; if (o.done) o.date = auj(); else delete o.date; change(); rafraichit(); }); b.setAttribute('role', 'checkbox'); b.setAttribute('aria-checked', !!o.done); r.append(b, efface(l, o, 'Objectif')); s.append(r); } s.append(formu('Nouvel objectif', v => { l.push({ id: uid(), text: v, done: false }); })); };
function pProjets(z) {
  if (ouverts().length) blocBugs(z); // les bugs ouverts passent en premier
  for (const p of S.projets.list) { const s = bloc(z, p.name, bouton('puce', 'Modifier', () => feuille(p.name, f => { f.append(champ('Nom', saisie('text', p.name, v => { if (v.trim()) p.name = v.trim(); rafraichit(); })), champ('Lien', saisie('url', p.url, v => { p.url = v.trim(); })), champ(`Heures estimées en ${S.year}`, saisie('number', p.hours, v => { p.hours = Math.max(0, +v || 0); rafraichit(); }))); }))), c = el('div', 'chiffres');
    const ch = (n, l, fn) => { const b = fn ? bouton('', '', fn) : el('div'); b.append(el('b', '', n), el('small', '', l)); c.append(b); }; ch(p.hours ? `${p.hours}${p.hoursPlus ? '+' : ''} h` : '–', `en ${S.year}`); p.counters.forEach(k => ch(String(k.value ?? 0), k.label + ' (+1)', () => { k.value = (+k.value || 0) + 1; change(); rafraichit(); })); s.append(c); }
  z.append(formu('Nouveau projet', v => { S.projets.list.push({ id: uid(), name: v, icon: '', counters: [], hours: 0 }); }));
  const a = bloc(z, 'Prochaines étapes'); for (const x of S.projets.aFaire) { const r = el('div', 'coche'), b = bouton('', x.name, () => { const l = S.projets.aFaire, k = l.indexOf(x); l.splice(k, 1); const j = { id: uid(), text: x.name, type: 'site', status: 'done', project: S.projets.list[0]?.id, date: auj() }; S.projets.realisations.unshift(j); change(); rafraichit(); toast('Ajouté à tes réalisations.', 'Annuler', () => { S.projets.realisations.splice(S.projets.realisations.indexOf(j), 1); l.splice(k, 0, x); change(); rafraichit(); }); }); b.setAttribute('role', 'checkbox'); b.setAttribute('aria-checked', 'false'); r.append(b, efface(S.projets.aFaire, x, 'Étape')); a.append(r); } a.append(formu('Nouvelle étape', v => { S.projets.aFaire.push({ id: uid(), name: v }); }));
  if (bugs && !ouverts().length || !bugs && reglagesNuage.bugUrl) blocBugs(z);
  const r = S.projets.realisations, s = bloc(z, `Réalisations ${S.year}`); s.append(formu('Qu\'as-tu mis en ligne ?', v => { r.unshift({ id: uid(), text: v, type: 'site', status: 'done', project: S.projets.list[0]?.id, date: auj() }); })); for (const x of r) { const q = el('div', 'coche'), b = bouton('', x.text, () => { x.status = fait(x) ? 'wip' : 'done'; change(); rafraichit(); }); b.setAttribute('role', 'checkbox'); b.setAttribute('aria-checked', fait(x)); q.append(b, efface(r, x, 'Réalisation')); s.append(q); }
}
/* ── Bugs signalés sur mathenlarge.fr ── */
const VAPID = 'BLpzYL1YPE0AmBxzQngIdrfG95K8Qsh-87kanMO04vlidjOfUanzuRxqeXpWHWk63AiOKpMWkneAunTe5BIEJhU';
const pushActif = () => !!lire('push', null) && typeof Notification !== 'undefined' && Notification.permission === 'granted';
const ouverts = () => (bugs || []).filter(b => b.status !== 'done');
const badge = () => { const n = ouverts().length, b = document.querySelector('#onglets [data-v=moi]'); b.classList.toggle('alerte', n > 0); b.setAttribute('aria-label', n ? `Moi, ${n} bug${s_(n)} ouvert${s_(n)}` : 'Moi'); try { n ? navigator.setAppBadge?.(n) : navigator.clearAppBadge?.(); } catch {} };
const poseBugs = l => { bugs = l; if (mode !== 'demo') ecrire('bugs', bugs); badge(); };
async function statut(x, st) { const av = x.status; x.status = st; poseBugs(bugs); rafraichit(); if (mode === 'demo') return; try { await appel({ action: 'set', row: x.row, status: st }); toast(st === 'done' ? 'Marqué comme corrigé dans ta feuille.' : 'Bug rouvert.', st === 'done' && 'Annuler', () => statut(x, 'open')); } catch { x.status = av; poseBugs(bugs); rafraichit(); toast('Google n\'a pas répondu, réessaie.'); } }
function blocBugs(z) {
  const b = bloc(z, 'Bugs signalés', bouton('puce', 'Actualiser', () => chargeBugs(true))), o = ouverts(), c = (bugs || []).filter(x => x.status === 'done'); b.id = 'bugs';
  const n = el('div', 'alertes'); n.append(el('span', '', pushActif() ? 'Notifications activées sur cet appareil' : 'Reçois une notification à chaque bug, même appli fermée'), pushActif() ? bouton('puce', 'Gérer', gerePush) : bouton('puce fort', 'Activer', activePush)); b.append(n);
  if (!o.length) b.append(el('p', 'videl', bugs ? 'Aucun bug ouvert.' : 'Chargement…')); const par = (x, y) => String(y.date).localeCompare(String(x.date));
  const ligne = (x, zone) => { const f = [...(x.fields || [])].sort((p, q) => q[1].length - p[1].length), r = el('div', 'bug'), g = el('div', 'puces'), d = new Date(x.date); r.append(el('p', '', f[0]?.[1] || 'Bug sans description'), el('small', '', [isNaN(d) ? '' : d.toLocaleString('fr-FR', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }), ...f.slice(1).map(q => `${q[0]} : ${q[1]}`)].filter(Boolean).join(', ')));
    if (x.status === 'done') g.append(bouton('puce', 'Rouvrir', () => statut(x, 'open'))); else g.append(bouton('puce fort', 'Corrigé', () => statut(x, 'done')), bouton('puce', 'Ajouter aux étapes', () => { const t = 'Bug : ' + (f[0]?.[1] || '').replace(/\s+/g, ' ').slice(0, 90); if (S.projets.aFaire.some(q => q.name === t)) return toast('Déjà dans tes étapes.'); S.projets.aFaire.push({ id: uid(), name: t }); change(); rafraichit(); toast('Ajouté à tes prochaines étapes.'); })); r.append(g); zone.append(r); };
  o.sort(par).forEach(x => ligne(x, b)); if (c.length) { const d = el('details'); d.append(el('summary', '', `Corrigés (${c.length})`)); c.sort(par).slice(0, 40).forEach(x => ligne(x, d)); b.append(d); }
}
async function messagerie() { await firebasePret(); if (!firebase.messaging) await script('lib/firebase-messaging-compat.js'); if (!firebase.messaging.isSupported()) throw new Error('Ce navigateur ne gère pas les notifications.'); return firebase.messaging(); }
const appareil = () => (/Android/.test(navigator.userAgent) ? 'Android' : /iPhone|iPad/.test(navigator.userAgent) ? 'iPhone' : /Windows/.test(navigator.userAgent) ? 'PC Windows' : /Mac/.test(navigator.userAgent) ? 'Mac' : 'Appareil') + (matchMedia('(display-mode:standalone)').matches ? ' (À jour)' : ' (À jour, navigateur)');
const attend = ms => new Promise(r => setTimeout(r, ms));
async function jeton() { // le service de notifications du navigateur coupe parfois la première demande : on repart de zéro et on réessaie
  const m = await messagerie(); let err;
  for (let k = 0; k < 3; k++) {
    const reg = await Promise.race([navigator.serviceWorker.ready, attend(15000).then(() => { throw new Error('L\'appli n\'est pas encore prête hors ligne : ferme-la, rouvre-la, puis réessaie.'); })]);
    try { return await m.getToken({ vapidKey: VAPID, serviceWorkerRegistration: reg }); }
    catch (e) { err = e; if (e.name !== 'AbortError' && e.name !== 'InvalidStateError') throw e; try { await (await reg.pushManager.getSubscription())?.unsubscribe(); } catch {} await attend(1200 * (k + 1)); }
  }
  throw err;
}
async function souciPush(e) {
  const brave = !!(await navigator.brave?.isBrave?.().catch(() => false)), coupe = e.name === 'AbortError', mobile = /Android/.test(navigator.userAgent);
  feuille('Notifications impossibles pour l\'instant', z => {
    z.append(el('p', '', !coupe ? 'Le navigateur ou Firebase a refusé l\'abonnement.' : brave ? 'Brave bloque par défaut le service de notifications de Google.' : 'Le service de notifications du navigateur n\'a pas répondu, même après trois essais.'));
    const u = el('ul'); for (const t of !coupe ? ['Réessaie dans quelques minutes.', 'Si ça continue, envoie le détail ci-dessous à Claude.'] : brave ? ['Ouvre les réglages de Brave, puis Confidentialité et sécurité.', 'Active « Utiliser les services Google pour les messages push ».', 'Relance Brave, puis réessaie.'] : mobile ? ['Ouvre l\'appli installée depuis Chrome.', 'Coupe un instant ton VPN, ton bloqueur de pubs ou ton DNS privé.', 'Passe du Wi-Fi à la 4G ou 5G, puis réessaie.'] : ['Essaie plutôt sur ton téléphone, dans l\'appli installée.', 'Sur ordinateur, utilise Chrome ou Edge, hors navigation privée.', 'Coupe un instant ton VPN ou ton bloqueur, puis réessaie.']) u.append(el('li', '', t)); z.append(u);
    z.append(el('p', 'aide', `Détail : ${e.name || 'Erreur'}, ${e.message || e.code}`), bouton('plein large', 'Réessayer', () => { fermeFeuille(); activePush(); }));
  });
}
async function activePush() {
  if (mode === 'demo') return toast('À activer dans l\'appli installée.'); if (!reglagesNuage.bugUrl) return toast('Ton script Google n\'est pas relié à ce compte.');
  if (/iPhone|iPad/.test(navigator.userAgent) && !navigator.standalone) return toast('Sur iPhone, installe d\'abord l\'appli sur l\'écran d\'accueil.'); if (typeof Notification === 'undefined' || !('serviceWorker' in navigator)) return toast('Ce navigateur ne gère pas les notifications.');
  const p = await Notification.requestPermission(); if (p !== 'granted') return toast(p === 'denied' ? 'Notifications bloquées : autorise-les dans les réglages du téléphone.' : 'Activation annulée.');
  try { toast('Activation…'); const token = await jeton(); if (!token) throw new Error('aucun jeton reçu'); await appel({ action: 'push', token, device: appareil(), app: location.origin + location.pathname.replace(/index\.html$/, '') }); ecrire('push', { token, le: auj() }); rafraichit(); toast('Notifications activées.', 'Tester', testePush); }
  catch (e) { console.warn(e); await souciPush(e); }
}
async function testePush() { try { const e = (await appel({ action: 'testpush' })).envois || [], ko = e.filter(x => x.code !== 200); toast(!e.length ? 'Aucun appareil abonné.' : ko.length ? `Refusé par Google (${ko[0].code}) : ${String(ko[0].detail).slice(0, 120)}` : `Test envoyé à ${e.length} appareil${s_(e.length)}.`); } catch (e) { toast('Le script Google n\'a pas répondu : ' + e.message); } }
const gerePush = () => feuille('Notifications de bugs', z => z.append(el('p', 'aide', 'Si tu reçois chaque bug en double, l\'ancienne page Objectifs est encore abonnée : coupe sa cloche.'), bouton('choixl', 'Envoyer un test', () => { fermeFeuille(); testePush(); }), bouton('choixl', 'Couper sur cet appareil', async () => { const p = lire('push', null); try { await (await messagerie()).deleteToken(); } catch {} try { if (p) await appel({ action: 'unpush', token: p.token }); } catch {} ecrire('push', null); fermeFeuille(); rafraichit(); toast('Notifications coupées sur cet appareil.'); })));
let versBugs = false;
function ouvreBugs() { if (!S) { versBugs = true; return AJ.va('moi'); } versBugs = false; AJ.va('moi', false); if (page !== 'projets') { if (!page) empile(() => { page = ''; arreteChrono(); rafraichit(); }); page = 'projets'; } rafraichit(); chargeBugs(false); setTimeout(() => $('bugs')?.scrollIntoView({ block: 'start' }), 80); }

/* ── Muscu : quelle séance aujourd'hui ? Le guidage reste dans Le Studio ── */
const STUDIO = 'https://claude.ai/artifact/2vh6TEVhQN8UTiqpyq7ntd';
const SEANCES = {
  bras: { nom: 'Bras', ex: ['Curl marteau : 3 × (12, 5, 3, 3, 1)', 'Curl biceps : 3 × (12, 5, 3, 3, 1)', 'Curl Zottman : 10, 8, 8', 'Avant-bras : flexion et extension des poignets'] },
  abdos: { nom: 'Abdos', ex: ['Planche : 1 min 20, 1 min 10, 1 min', 'Crunch inversé : 6 × 15', 'Bicyclette', 'Planche de côté', 'Maintien statique', 'Torsion', 'Chandelle'] },
  jambes: { nom: 'Jambes', ex: ['Chaise : 3 × 45 s', 'Leg extension', 'Fentes bulgares', 'Soulevé de terre roumain', 'Mollets'] },
  pecs: { nom: 'Pecs', ex: ['Développé couché', 'Écarté couché', 'Élévations aux élastiques', 'Triceps', 'Dips sur chaise'] },
  cardio: { nom: 'Cardio', ex: ['Leg extension', 'Fentes bulgares', 'Ta vidéo de cardio'] },
  repos: { nom: 'Repos', ex: [] }, corps: { nom: 'Entretien complet', ex: [] },
}, CYCLE = ['bras', 'abdos', 'jambes', 'pecs', 'cardio', 'repos'];
const mu = () => { const m = S.muscu = S.muscu && typeof S.muscu === 'object' ? S.muscu : {}; m.i = CYCLE[m.i] ? m.i : 0; m.faits = Array.isArray(m.faits) ? m.faits : []; m.but = +m.but || 4; return m; };
const lundi = () => { const d = new Date(); d.setDate(d.getDate() - (d.getDay() + 6) % 7); return d; }, jours7 = () => { const l = iso(lundi()); return new Set(mu().faits.filter(f => f.d >= l && f.s !== 'repos').map(f => f.d)); };
function pMuscu(z) {
  const m = mu(), k = CYCLE[m.i], s = SEANCES[k], h = jours7(), note = (q, avance) => { const av = JSON.stringify(m); m.faits.push({ d: auj(), s: q }); m.faits = m.faits.slice(-400); if (avance) m.i = (m.i + 1) % CYCLE.length; change(); rafraichit(); toast(q === 'repos' ? 'Bon repos.' : 'Séance notée. Bien joué.', 'Annuler', () => { S.muscu = JSON.parse(av); change(); rafraichit(); }); };
  const c = el('div', 'bilan muscu'); c.dataset.ciel = 'education';
  if (m.pause) { c.append(el('h2', '', 'En pause'), el('p', '', 'Rien n\'est perdu, ton programme t\'attend ici.'), bouton('plein', 'Reprendre', () => { m.pause = false; change(); rafraichit(); })); z.append(c); return; }
  c.append(el('p', '', 'Prochaine séance'), el('h2', '', s.nom)); if (s.ex.length) { const u = el('ul'); s.ex.forEach(e => u.append(el('li', '', e))); c.append(u); } else c.append(el('p', '', 'Tu as fait le tour de tes cinq séances. Récupère.'));
  const d = el('div', 'deux'); if (k !== 'repos') { const a = el('a', 'plein', 'Ouvrir Le Studio'); a.href = STUDIO; a.target = '_blank'; a.rel = 'noopener'; d.append(a); } d.append(bouton(k === 'repos' ? 'plein' : 'leger', 'C\'est fait', () => note(k, true))); c.append(d); z.append(c);
  const w = el('div', 'semaineM'), l = lundi(); for (let i = 0; i < 7; i++) { const j = new Date(l); j.setDate(l.getDate() + i); const q = iso(j), b = el('span', h.has(q) ? 'ok' : q === auj() ? 'ici' : '', 'LMMJVSD'[i]); b.setAttribute('aria-label', `${j.toLocaleDateString('fr-FR', { weekday: 'long' })}${h.has(q) ? ', fait' : ''}`); w.append(b); } const sem = bloc(z, `${h.size} jour${s_(h.size)} sur ${m.but} cette semaine`); sem.append(w);
  const g = el('div', 'puces'); g.append(bouton('puce', 'Passer à la suivante', () => { m.i = (m.i + 1) % CYCLE.length; change(); rafraichit(); }), bouton('puce', 'Entretien complet fait', () => note('corps', false)), bouton('puce', 'Mettre en pause', () => { m.pause = true; change(); rafraichit(); })); sem.append(g);
  const o = el('div', 'puces'); sem.append(el('p', 'aide', 'Objectif par semaine :')); for (const n of [2, 3, 4, 5]) { const b = bouton('puce', String(n), () => { m.but = n; change(); rafraichit(); }); b.setAttribute('aria-pressed', m.but === n); o.append(b); } sem.append(o);
  const f = [...m.faits].reverse().slice(0, 15); if (f.length) { const q = el('details'); q.append(el('summary', '', 'Dernières séances')); f.forEach(x => { const r = el('div', 'coche'); r.append(el('span', 'grand', `${maj1(enDate(x.d).toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' }))} : ${SEANCES[x.s]?.nom || x.s}`), efface(m.faits, x, 'Séance')); q.append(r); }); sem.append(q); }
}
const PALIERS = [800, 1000, 1200, 1500, 1800, 2000, 2200, 2500];
function pEchecs(z) {
  const E = eloTri(), s = bloc(z, 'Ton Elo'), mx = Math.max(0, ...E.map(e => e.value)), np = PALIERS.find(p => p > mx), c = el('div', 'chiffres'); for (const [n, l] of [[E.at(-1)?.value ?? '–', 'actuel'], [mx || '–', 'meilleur'], [np ?? '–', 'prochain palier']]) { const d = el('div'); d.append(el('b', '', String(n)), el('small', '', l)); c.append(d); } s.append(c);
  if (E.length > 1) { const W = 600, H = 190, v = E.map(e => e.value), lo = Math.min(...v) - 20, hi = Math.max(...v) + 20, x = i => 8 + i * (W - 16) / (E.length - 1), y = n => 12 + (hi - n) / (hi - lo) * (H - 24), d = el('div', 'courbe'), pts = v.map((n, i) => `${x(i).toFixed(1)},${y(n).toFixed(1)}`).join(' '); d.innerHTML = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Évolution de ton Elo"><polyline points="${pts}"/><circle cx="${x(v.length - 1)}" cy="${y(v.at(-1))}" r="7"/></svg>`; const l = el('div', 'entre petitgris'); l.append(el('span', '', `${fmtD(E[0].date)} : ${v[0]}`), el('span', '', `${fmtD(E.at(-1).date)} : ${v.at(-1)}`)); s.append(d, l); }
  s.append(formu('Elo du jour', v => { const n = parseInt(v, 10); if (!(n >= 100 && n <= 3500)) { toast('Entre un nombre entre 100 et 3500.'); return false; } S.elo.push({ id: uid(), date: auj(), value: n }); const ok = []; S.echecs.forEach(o => { const m = nu(o.text).match(/(\d{3,4})\s*elo/); if (!o.done && ((m && n >= +m[1]) || nu(o.text).includes('premiere partie classee'))) { o.done = true; o.date = auj(); ok.push(o.text); } }); toast(ok.length ? 'Objectif atteint : ' + ok.join(', ') : `Elo ${n} enregistré.`); }, 'number'));
  if (E.length) { const d = el('details'); d.append(el('summary', '', `Tous les relevés (${E.length})`)); [...E].reverse().forEach(e => { const r = el('div', 'coche'); r.append(el('span', 'grand', `${fmtD(e.date)} : ${e.value}`), efface(S.elo, e, 'Relevé')); d.append(r); }); s.append(d); } cases(z, S.echecs, 'Objectifs');
}
const CH = { marche: false, t0: 0, raf: 0 }, arreteChrono = () => { CH.marche = false; cancelAnimationFrame(CH.raf); };
function pRubik(z) {
  const R = S.rubiksTimes, b = el('button', 'chrono'), t = el('b', '', '0,00'), h = el('small', '', 'Touche pour démarrer'); b.type = 'button'; b.append(t, h); z.append(b);
  const go = e => { e.preventDefault(); if (!CH.marche) { CH.marche = true; CH.t0 = performance.now(); b.classList.add('on'); h.textContent = 'Touche pour arrêter'; const f = () => { t.textContent = tps(performance.now() - CH.t0); CH.raf = requestAnimationFrame(f); }; f(); return; }
    const ms = Math.round(performance.now() - CH.t0), av = meilleur(); arreteChrono(); b.classList.remove('on'); if (ms < 300) { h.textContent = 'Trop court, recommence'; return; } R.push({ id: uid(), date: auj(), ms }); const a = moy5(), ok = []; S.rubiks.forEach(o => { if (o.done || nu(o.text).includes('aveugle')) return; const x = nu(o.text), m = x.match(/(?:dessous de|moins de|sous)\s*(\d+)\s*(min|s)\s*(\d+)?/); if (!m) return; const lim = (m[2] === 'min' ? +m[1] * 60 + (+m[3] || 0) : +m[1]) * 1000; if (x.includes('plusieurs fois') ? a != null && a < lim : ms < lim) { o.done = true; o.date = auj(); ok.push(o.text); } }); change(); rafraichit(); document.querySelector('.chrono b').textContent = tps(ms); toast(ok.length ? 'Objectif atteint : ' + ok.join(', ') : av != null && ms < av ? `Nouveau record : ${tps(ms)} !` : `${tps(ms)} enregistré.`); };
  b.onpointerdown = e => { if (!e.button) go(e); }; b.onkeydown = e => { if (!e.repeat && (e.key === ' ' || e.key === 'Enter')) go(e); };
  const c = el('div', 'chiffres'); for (const [n, l] of [[tps(meilleur()), 'record'], [tps(moy5()), 'moyenne de 5'], [R.length, 'résolutions']]) { const d = el('div'); d.append(el('b', '', String(n)), el('small', '', l)); c.append(d); } z.append(c);
  if (R.length) { const d = el('details'); d.append(el('summary', '', 'Derniers temps')); R.slice(-15).reverse().forEach(x => { const r = el('div', 'coche'); r.append(el('span', 'grand', `${tps(x.ms)}, ${fmtD(x.date)}`), efface(R, x, 'Temps')); d.append(r); }); z.append(d); } cases(z, S.rubiks, 'Objectifs');
}
const moy5 = () => { const l = S.rubiksTimes.slice(-5).map(x => x.ms).sort((a, b) => a - b); return l.length < 5 ? null : (l[1] + l[2] + l[3]) / 3; };
const ANCIENS = { 2025: ['Rise of the Ronin', 'Like a Dragon : Ishin !', 'Clair Obscur : Expedition 33', 'TCG Card Shop Simulator', 'Shop Simulator - Supermarket', 'Prince of Persia : The Lost Crown', 'Cookie Clickers', 'Zenless Zone Zero', 'Gorogoa', 'Red Dead Redemption', 'Wuthering Waves', 'The Precinct', 'Judgment', 'Yakuza : Like a Dragon', 'Discounty', 'Return of the Obra Dinn', 'Hades', 'Cuphead', 'Viewfinder', 'The Witcher 3', 'God of War', 'Death Stranding', 'Death Stranding 2'], 2024: ['DDLC Plus', 'Cat Quest', 'Cat Quest II', 'Cat Quest III', 'Coffee Talk', 'High on Life', 'Marsupilami', 'Monster Sanctuary', 'Brotato', 'Honkai Star Rail', 'Dead Island 2', 'Metaphor : ReFantazio', 'Crash Bandicoot 1', 'Dark Souls 3', 'Astro Bot', 'Coffee Talk 2'] };
function pBilan(z) {
  const s = bloc(z, String(S.year)); for (const [k, t] of Object.entries(T)) { const n = liste(k, 'fini').length, but = +S.goals[t.but] || 0, r = bouton('barre', '', () => feuille(`Objectif ${t.nom.toLowerCase()} ${S.year}`, f => f.append(champ('Combien veux-tu en terminer ? (0 pour aucun objectif)', saisie('number', but, v => { S.goals[t.but] = Math.max(0, parseInt(v, 10) || 0); rafraichit(); }))))), j = el('span', 'jauge'), i = el('i'); i.style.width = Math.min(100, but ? n / but * 100 : n ? 100 : 0) + '%'; i.style.background = t.ph; j.append(i); r.append(el('span', '', t.nom), j, el('b', '', but ? `${n} / ${but}` : String(n))); s.append(r); } s.append(el('p', 'aide', 'Touche une ligne pour fixer un objectif.'));
  const notes = liste('film', 'fini').filter(f => f.rating); if (notes.length) { const b = [...notes].sort((a, c) => c.rating - a.rating)[0]; s.append(el('p', '', `Ton film de l'année : ${b.name}, ${virgule(b.rating)} sur 5. Moyenne de tes films : ${virgule((notes.reduce((x, f) => x + f.rating, 0) / notes.length).toFixed(1))}.`)); }
  s.append(bouton('leger large', `Clôturer ${S.year}`, cloture));
  const an = new Set([...S.archives.map(a => a.year), 2025, 2024]); for (const y of [...an].sort((a, b) => b - a)) { const a = S.archives.find(x => x.year === y) || {}, d = el('details', 'an'), l = [['Réalisations', (a.realisations || []).map(x => ({ name: x.text }))], ['Jeux platinés', a.plat?.length ? a.plat : (S.games['plat' + y]?.length ? S.games['plat' + y] : (user || mode === 'local' ? ANCIENS[y] || [] : []).map(name => ({ name })))], ['Films', a.films || []], ['Séries', a.series || []], ['Animés', a.animes || []], ['Livres', a.livres || []]].filter(x => x[1].length); if (!l.length) continue; d.append(el('summary', '', `${y} : ${l.map(([n, x]) => `${x.length} ${n.toLowerCase()}`).join(', ')}`)); for (const [n, x] of l) { d.append(el('h3', '', n)); const u = el('ul'); x.forEach(q => u.append(el('li', '', q.name + (q.rating ? `, ${etoilesT(q.rating)}` : '')))); d.append(u); } z.append(d); }
}
function cloture() {
  const Y = S.year; feuille(`Clôturer ${Y} ?`, z => {
    z.append(el('p', '', `Tout ce que tu as terminé en ${Y} (${tout('fini').length} titres et ${S.projets.realisations.filter(fait).length} réalisations) est rangé dans tes bilans. Tes listes « En cours » et « À faire », ton Elo, ton chrono et tes infos gardées ne bougent pas.`), bouton('plein large', `Clôturer et passer à ${Y + 1}`, () => {
      const avant = JSON.stringify(S), net = l => l.map(({ name, rating, date, platform, note, cover, year }) => JSON.parse(JSON.stringify({ name, rating: rating || 0, date, platform, note, cover, year }))), k = S.archives.findIndex(a => a.year === Y), ex = k >= 0 ? S.archives.splice(k, 1)[0] : null;
      S.archives.push({ year: Y, closedOn: auj(), plat: net(S.games.plat2026), films: [...(ex?.films || []), ...net(S.films.vus)], series: net(S.series.vues), animes: net(S.animes.vus), livres: net(S.livres.lus), echecs: { done: S.echecs.filter(x => x.done).length, total: S.echecs.length }, rubiks: { done: S.rubiks.filter(x => x.done).length, total: S.rubiks.length }, bestTime: meilleur(), bestElo: S.elo.length ? Math.max(...S.elo.map(e => e.value)) : null, goals: { ...S.goals }, projets: S.projets.list.map(p => ({ name: p.name, icon: p.icon || '', hours: p.hours || 0, hoursPlus: !!p.hoursPlus, counters: p.counters.map(c => ({ label: c.label, value: c.value })) })), realisations: S.projets.realisations.filter(fait).map(({ text, date, type }) => JSON.parse(JSON.stringify({ text, date, type }))) });
      S.projets.realisations = S.projets.realisations.filter(x => !fait(x)); S.projets.list.forEach(p => { p.hours = 0; p.hoursPlus = false; }); S.games.plat2026 = []; S.films.vus = []; S.series.vues = []; S.animes.vus = []; S.livres.lus = []; S.year = Y + 1; change(); fermeFeuille(); rafraichit(); toast(`${Y} est rangée. Bienvenue en ${Y + 1} !`, 'Annuler', () => { S = forme(JSON.parse(avant)); change(); rafraichit(); });
    }), bouton('leger large', 'Exporter une copie d\'abord', () => telecharge(`objectifs-${Y}-${auj()}.json`, JSON.stringify(S, null, 2), 'application/json')));
  });
}

/* ── Synchros par ton script Google (bugs, PlayStation, Letterboxd) ── */
let bugs = lire('bugs', null);
const appel = (p, delai = 25000) => new Promise((ok, ko) => { const cb = '__aj' + Math.random().toString(36).slice(2), s = el('script'), fin = (e, d) => { clearTimeout(t); delete window[cb]; s.remove(); e || !d?.ok ? ko(e || new Error(d?.detail || d?.error || 'erreur')) : ok(d); }, t = setTimeout(() => fin(new Error('delai')), delai); window[cb] = d => fin(null, d); s.onerror = () => fin(new Error('reseau')); s.src = reglagesNuage.bugUrl + (reglagesNuage.bugUrl.includes('?') ? '&' : '?') + new URLSearchParams({ key: reglagesNuage.bugKey || '', callback: cb, ...p }); document.head.append(s); });
async function chargeBugs(voir) {
  if (mode === 'demo' || !reglagesNuage.bugUrl) return; const vus = new Set((bugs || []).map(b => b.row)), avait = !!bugs;
  try { const j = await appel({ action: 'list' }); poseBugs((j.bugs || []).map(b => ({ ...b, fields: (b.fields || []).map(([k, v]) => [String(k), String(v)]) }))); const n = avait ? ouverts().filter(b => !vus.has(b.row)).length : 0; if (AJ.vue() === 'moi') rafraichit(); if (n && page !== 'projets') toast(`${n} nouveau${n > 1 ? 'x' : ''} bug${s_(n)} signalé${s_(n)}.`, 'Voir', ouvreBugs); else if (voir) toast('Bugs à jour.'); }
  catch { if (voir) toast('Google n\'a pas répondu, réessaie.'); }
}
document.addEventListener('visibilitychange', () => { if (!document.hidden && pret) chargeBugs(false); });
async function synchros() {
  if (!/^https:\/\/script\.google\.com\//.test(reglagesNuage.bugUrl || '')) { reglagesNuage.bugUrl && (bugs = null); return; } chargeBugs(false); if (Date.now() - lire('synchro', 0) < 18e5) return; ecrire('synchro', Date.now());
  if (S.psn?.linked) try {
    const j = (await appel({ action: 'psn', year: S.year }, 90000)).psn, par = new Map((j.jeux || []).map(t => [t.id, t])), pris = new Set([...S.games.enCours, ...S.games.plat2026].map(x => x.psnId).filter(Boolean)), noms = []; let ch = false;
    for (const x of [...S.games.enCours]) { let t = x.psnId && par.get(x.psnId); if (!t && !x.psnId && !x.psnOff) { const c = (j.jeux || []).filter(q => !pris.has(q.id) && cle(String(q.nom).replace(/[™®©]/g, '')) === cle(x.name)); if (c.length === 1) { t = c[0]; x.psnId = t.id; pris.add(t.id); ch = true; } } if (!t) continue; if (t.progres > 0 && x.trophies !== t.progres) { x.trophies = t.progres; ch = true; } if (t.platine && String(t.datePlatine).startsWith(String(S.year))) { S.games.enCours.splice(S.games.enCours.indexOf(x), 1); delete x.trophies; x.date = t.datePlatine.slice(0, 10); S.games.plat2026.push(x); noms.push(x.name); ch = true; } }
    if (ch) { change(); rafraichit(); } if (noms.length) toast(`Platine détecté : ${noms.join(', ')}. Bravo !`);
  } catch (e) { if (/PSN:(expire|aucun)/.test(e.message)) toast('Ta connexion PlayStation a expiré : renouvelle-la depuis Objectifs 2026.'); }
  if (S.lbx?.user) try {
    const j = (await appel({ action: 'lbx', user: S.lbx.user }, 45000)).lbx; S.lbx.seen = S.lbx.seen || []; let n = 0; for (const f of [...(j.films || [])].reverse()) { if (!f.date || S.lbx.seen.includes(f.id)) continue; S.lbx.seen.push(f.id); const y = +f.date.slice(0, 4); if (y < S.year) continue; const d = S.films.vus.find(x => x.lbxId === f.id || cle(x.name) === cle(f.titre)) || (l => l.length === 1 && l[0])(S.films.vus.filter(x => !x.lbxId && x.date && Math.abs(enDate(x.date.slice(0, 10)) - enDate(f.date.slice(0, 10))) <= 9e7)); if (d) { d.lbxId = f.id; d.rating = d.rating || f.note || 0; d.year = d.year || f.annee; if (!d.cover && f.affiche) d.cover = f.affiche; continue; } const k = S.films.aRegarder.findIndex(x => cle(x.name) === cle(f.titre)); if (k >= 0) S.films.aRegarder.splice(k, 1); S.films.vus.push({ id: uid(), name: f.titre, rating: f.note || 0, date: f.date, year: f.annee, lbxId: f.id, ...(f.affiche && { cover: f.affiche, coverAuto: true }) }); n++; } S.lbx.seen = S.lbx.seen.slice(-400); change(); if (n) { rafraichit(); toast(`${n} film${s_(n)} ajouté${s_(n)} depuis Letterboxd.`); }
  } catch {}
}

window.PERSO = { dessine: v => v === 'loisirs' ? loisirs() : moi(), compte, bugs: ouvreBugs, nouveauBug: () => chargeBugs(false) };
if (location.hash === '#bugs') versBugs = true;
(async () => {
  try { const r = await fetch('data/exemple.json'); if (r.ok) { mode = 'demo'; const x = await r.json(); poseBugs(x.bugs || null); S = forme(x); rafraichit(); return; } } catch {} // présent uniquement dans l'aperçu
  if (lire('compte', false)) firebasePret().catch(() => { const k = Object.keys(localStorage).find(k => /^ajour-perso-(?!local)/.test(k)); if (k && !S) { S = forme(lire(k.slice(6), null)); mode = 'lecture'; rafraichit(); } }); else if (lire('modeperso', '') === 'local') local();
})();
}

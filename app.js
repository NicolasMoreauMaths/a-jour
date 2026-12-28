// À jour : l'édition, la lecture, les infos gardées et l'audio. (Loisirs et Moi : perso.js)
{
'use strict';
const $ = i => document.getElementById(i), racine = document.documentElement;
const RUB = {
  france: { nom: 'France', ic: '<path d="M4 20V10l8-6 8 6v10M9 20v-6h6v6"/>' },
  education: { nom: 'Éducation', ic: '<path d="M2.500 9.500L12 5l9.500 4.500L12 14zM6.500 11.500v5c3 2.300 8 2.300 11 0v-5M21.500 9.500v5"/>' },
  monde: { nom: 'Monde', ic: '<circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.5c3 2.6 3.6 5.6 3.6 8.500s-.6 5.900-3.600 8.500c-3-2.600-3.600-5.600-3.600-8.500s.6-5.900 3.600-8.500"/>' },
  usa: { nom: 'Vu des États-Unis', ic: '<path d="M12 3.500l2.600 5.400 5.900.8-4.300 4.100 1 5.900-5.200-2.800-5.200 2.800 1-5.900L3.500 9.700l5.900-.8z"/>' },
  sport: { nom: 'Sport', ic: '<circle cx="12" cy="12" r="8.500"/><path d="M12 8l3.800 2.800-1.450 4.400h-4.700L8.200 10.800zM12 8V3.500M15.800 10.800l4.400-1.400M14.350 15.200l2.700 3.700M9.650 15.200l-2.700 3.700M8.200 10.800L3.800 9.400"/>' },
  jeux: { nom: 'Jeux vidéo', ic: '<path d="M7 8h10a4.500 4.500 0 0 1 4.400 5.400l-.7 3.300a2.300 2.300 0 0 1-4 1L15 15.500H9l-1.700 2.200a2.300 2.300 0 0 1-4-1l-.7-3.300A4.500 4.500 0 0 1 7 8zM8 10.500v3M6.500 12h3M15.500 11.200h.01M17.300 12.800h.01"/>' },
  cinema: { nom: 'Cinéma', ic: '<path d="M4 10.500h16V19a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1zM4 10.500L3.300 7l15.900-3.300.7 3.300zM8 6l2.200 3.200M13 5l2.200 3.200"/>' },
  trends: { nom: 'Trends', ic: '<path d="M3.500 16.500l5.500-6 4 4 7-8M15 6.500h5v5"/>' },
  positif: { nom: 'La bonne nouvelle', ic: '<circle cx="12" cy="12" r="4"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.600 5.600L7 7M17 17l1.400 1.400M5.600 18.400L7 17M17 7l1.400-1.400"/>' },
  savoir: { nom: 'Pour se coucher moins bête', ic: '<path d="M19.500 14.500A8 8 0 0 1 9.500 4.500a8 8 0 1 0 10 10z"/>' },
};
const IC = {
  garder: '<path d="M6.500 4h11v16.500L12 16.500l-5.500 4z"/>', classe: RUB.education.ic, masquer: '<path d="M4 4l16 16M9.500 5.300A9.500 9.500 0 0 1 21.500 12a13 13 0 0 1-2.700 3.600M6.300 7.200A13 13 0 0 0 2.500 12a9.700 9.700 0 0 0 13.700 5.600M10 10a2.800 2.800 0 0 0 4 4"/>',
  lire: '<path d="M7 4.500v15l12.500-7.500z"/>', pause: '<path d="M8 5v14M16 5v14"/>', suiv: '<path d="M6 5.500v13l9-6.500zM18 5.500v13"/>', prec: '<path d="M18 5.500v13l-9-6.500zM6 5.500v13"/>', fermer: '<path d="M6 6l12 12M18 6L6 18"/>', plus: '<path d="M12 5v14M5 12h14"/>', ecoute: '<path d="M4 14v-1.500a8 8 0 0 1 16 0V14M4 14h3v6H5.500A1.500 1.500 0 0 1 4 18.500zM20 14h-3v6h1.500a1.500 1.500 0 0 0 1.500-1.500z"/>', retour: '<path d="M14.500 5.500L8 12l6.500 6.500"/>',
};
const ORDRE = Object.keys(RUB), HEURE_SOIR = 19;
const svg = d => `<svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
const lire = (k, d) => { try { return JSON.parse(localStorage.getItem('ajour-' + k)) ?? d; } catch { return d; } };
const ecrire = (k, v) => { try { localStorage.setItem('ajour-' + k, JSON.stringify(v)); return true; } catch { return false; } };
// Espaces insécables à la française
const typo = s => String(s).replace(/« ?/g, '«\u00a0').replace(/ ?»/g, '\u00a0»').replace(/ ([:;!?%€])/g, '\u00a0$1').replace(/(\d) (?=\d{3}(\D|$))/g, '$1\u202f').replace(/(\d) (?=(km|m|cm|h|min|ans|jours|€|millions|milliards)\b)/g, '$1\u00a0').replace(/'/g, '’');
const el = (t, c, txt) => { const e = document.createElement(t); if (c) e.className = c; if (txt != null) e.textContent = typo(txt); return e; };
const bouton = (c, txt, fn, ic) => { const b = el('button', c); b.type = 'button'; if (ic) b.innerHTML = svg(ic); if (txt) b.append(typo(txt)); b.onclick = fn; return b; };
const rond = (ic, nom, fn) => { const b = bouton('rond', '', fn, ic); b.setAttribute('aria-label', nom); b.title = nom; return b; };
const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const auj = () => iso(new Date()), enDate = j => { const [a, m, d] = j.split('-').map(Number); return new Date(a, m - 1, d, 12); };
const maj1 = s => s.replace(/^./, c => c.toUpperCase());
const jourFr = j => enDate(j).toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' });
const nu = s => String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/’/g, "'");
const s_ = n => n > 1 ? 's' : '';

let ed = null, jours = [], lus = new Set(), pos = 0, suite = null, invite = null;

/* ── Pile d'écrans : le bouton retour du téléphone ferme toujours le dernier ouvert ── */
const pile = [];
const empile = fermeture => { pile.push(fermeture); try { history.pushState({ n: pile.length }, ''); } catch {} };
const depile = () => { if (!pile.length) return; if (history.state?.n) history.back(); else pile.pop()(); };
addEventListener('popstate', () => { if (pile.length) pile.pop()(); });

function toast(msg, action, fn) {
  const t = $('toast'); t.replaceChildren(el('span', '', msg)); if (action) t.append(bouton('', action, () => { t.classList.remove('ici'); fn(); }));
  t.classList.add('ici'); clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove('ici'), action ? 6000 : 3000);
}
function feuille(titre, remplir) {
  const d = $('feuille'), z = $('feuilleCorps'); $('feuilleTitre').textContent = typo(titre); z.textContent = ''; remplir(z); if (!d.open) d.showModal(); d.scrollTop = 0;
}
const fermeFeuille = () => $('feuille').close();
$('fermeFeuille').onclick = fermeFeuille; $('feuille').onclick = e => { if (e.target === $('feuille')) fermeFeuille(); };

/* ── Ce que tu gardes : sur l'appareil, et synchronisé si tu es connecté (perso.js) ── */
const G = Object.assign({ gardes: [], clubVus: [], bloque: { mots: [], sources: [] }, suivis: [] }, lire('garde', {}));
const ecouteurs = [];
const sauveG = () => { if (!ecrire('garde', G)) toast('Mémoire pleine : exporte puis retire des infos gardées.'); ecouteurs.forEach(f => f()); };
const cleDe = i => i.sources[0].lien + '|' + i.titre;
const gardee = i => G.gardes.find(g => cleDe(g) === cleDe(i));
const THEMES = [['Pourcentages', /\d\s?%/], ['Vitesse', /km\/h|vitesse/i], ['Statistiques', /moyenne|sondage|médiane/i], ['Grands nombres', /million|milliard/i], ['Distances et durées', /\d\s?(km|kilomètres|mètres|minutes|heures)\b/i], ['Argent', /\d\s?(€|euros|dollars)/i], ['Probabilités', /probabilit|une chance sur/i]];
function garde(i, classe) {
  let g = gardee(i);
  if (!g) { g = { r: i.r, titre: i.titre, resume: i.resume, cle: i.cle || '', classe: i.classe || '', sources: i.sources, ...(i.image && { image: i.image, credit: i.credit }), jour: i.jour || ed?.jour || auj(), le: Date.now(), tags: [] }; G.gardes.unshift(g); }
  if (classe && !g.tags.includes('Classe')) g.tags.push('Classe', ...THEMES.filter(([t, re]) => re.test(`${g.titre} ${g.resume} ${g.cle}`) && !g.tags.includes(t)).map(([t]) => t));
  sauveG(); return g;
}
const retire = i => { const k = G.gardes.findIndex(g => cleDe(g) === cleDe(i)); if (k < 0) return; const [x] = G.gardes.splice(k, 1); sauveG(); toast('Retirée de tes infos gardées.', 'Annuler', () => { G.gardes.splice(k, 0, x); sauveG(); rafraichit(); }); };

/* ── Liste noire ── */
const motRe = m => new RegExp('(^|[^a-z0-9])' + nu(m).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
const bloquee = i => G.bloque.sources.some(s => i.sources.some(x => nu(x.nom) === nu(s))) || G.bloque.mots.some(m => motRe(m).test(nu(`${i.titre} ${i.resume}`)));
function calcule() { // retire les infos bloquées et fait entrer les remplaçantes
  ed.vis = ORDRE.flatMap(r => { const o = ed.items.filter(i => i.r === r), ok = o.filter(i => !bloquee(i)); for (const x of ed.reserve || []) if (x.r === r && ok.length < o.length && !bloquee(x)) ok.push(x); return ok; });
}

/* ── Histoires suivies : tout se passe dans l'appli, le robot ne sait pas ce que tu suis ── */
IC.suivre = '<path d="M5 5v9a4 4 0 0 0 4 4h9M14 13.500l4.500 4.500-4.500 4.500"/><circle cx="5" cy="4" r="1.500"/>';
const motsDe = t => new Set(nu(t).split(/[^a-z0-9]+/).filter(m => m.length > 3));
const proches = (a, b) => { const A = motsDe(a), B = motsDe(b); let n = 0; for (const m of A) if (B.has(m)) n++; return n >= 2 && n / Math.min(A.size, B.size) >= .6; };
const nomsPropres = it => [...new Set([it.titre, it.resume].flatMap(t => { t = String(t || ''); return [...t.matchAll(/(?<![\p{L}-])[\p{Lu}][\p{L}-]{2,}(?: [\p{Lu}][\p{L}-]{2,})*/gu)].filter(x => x[0].includes(' ') || /^\p{Lu}{2,}$/u.test(x[0]) || !/(^|[.!?:«]\s*)$/.test(t.slice(0, x.index))).map(x => x[0]); }))];
const LARGE = /^(france|francais|etats-unis|donald trump|trump|europe|paris|premier league|ligue|tiktok|noel|nouvel an|union europeenne|onu|ps5|switch|nba)\b/;
const suivable = it => it.r !== 'savoir';
const suiviDe = it => G.suivis.find(f => cleDe(f) === cleDe(it) || f.maj.some(m => cleDe(m) === cleDe(it)));
const estSuite = (f, a) => f.mots.length && f.mots.every(m => motRe(m).test(nu(`${a.titre} ${a.resume || ''}`)));
function suis(it) {
  const p = nomsPropres(it).filter(x => nu(it.titre).includes(nu(x))).sort((a, b) => LARGE.test(nu(a)) - LARGE.test(nu(b))), long = [...motsDe(it.titre)].sort((a, b) => b.length - a.length).filter(m => !p.some(x => nu(x).includes(m)));
  const f = { id: 's' + Date.now().toString(36), r: it.r, titre: it.titre, resume: it.resume || '', sources: it.sources, jour: it.jour || ed.jour, le: Date.now(), mots: (it.suivi?.length ? it.suivi : p[0] && !LARGE.test(nu(p[0])) ? p.slice(0, 1) : [...p, ...long].slice(0, 2)).slice(), vu: it.jour || ed.jour, maj: [], ...(it.lourd && { lourd: true }) };
  G.suivis.unshift(f); sauveG(); scrute(); return f;
}
const lacheSuivi = f => { const k = G.suivis.indexOf(f); if (k < 0) return; G.suivis.splice(k, 1); sauveG(); toast('Tu ne suis plus cette histoire.', 'Annuler', () => { G.suivis.splice(k, 0, f); sauveG(); if (suite) montre(pos, ''); else rafraichit(); }); };
const veilles = {};
const veilleDu = async j => { if (!veilles[j]) veilles[j] = Promise.all([va_(`data/veille-${j}.json`).catch(e => { if (e.message === '404') return { articles: [] }; throw e; }), va_(`data/${j}.json`)]).catch(e => { delete veilles[j]; throw e; }); return veilles[j]; };
let scan = null;
const scrute = () => scan = (scan || Promise.resolve()).then(cherche).catch(() => {});
async function cherche() { // la suite de chaque histoire, dans les éditions arrivées depuis la dernière fois
  let change = false;
  for (const f of [...G.suivis]) for (const j of jours.filter(j => j > f.vu).reverse()) {
    const [v, e] = await veilleDu(j); if (!G.suivis.includes(f)) break;
    const c = [...e.items.filter(i => i.r !== 'savoir'), ...v.articles.filter(a => a.t > +enDate(f.jour) - 288e5).sort((a, b) => b.echos - a.echos || b.t - a.t).map(a => ({ ...a, sources: [{ nom: a.nom, lien: a.lien }] }))];
    let n = 0; for (const a of c) {
      if (n >= 3) break; if (!estSuite(f, a) || (a.lourd && !f.lourd) || bloquee({ ...a, resume: a.resume || '' }) || [f, ...f.maj].some(x => proches(x.titre, a.titre) || x.sources.some(s => a.sources.some(t => t.lien === s.lien)))) continue;
      f.maj.push({ r: a.r, titre: a.titre, resume: a.resume || '', ...(a.cle && { cle: a.cle }), ...(a.image && { image: a.image, credit: a.credit }), sources: a.sources, jour: j }); n++;
    }
    f.maj = f.maj.slice(-20); f.vu = j; change = true;
  }
  if (change) { sauveG(); if (!suite && !$('feuille').open) rafraichit(); }
}
const majDuJour = () => G.suivis.flatMap(f => f.maj.filter(m => m.jour === ed.jour || (!m.lu && ed.jour === jours[0])).map(m => ({ f, m })));
const court = d => enDate(d).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long' });
function rappel(c, it) { // « ce qui s'était passé », sous une info qui prolonge une histoire suivie
  const f = suiviDe(it); if (!f || cleDe(f) === cleDe(it)) return; const k = f.maj.findIndex(m => cleDe(m) === cleDe(it)), av = f.maj.slice(0, k).filter(m => m.jour < f.maj[k].jour).at(-1);
  if (!f.maj[k].lu) { f.maj[k].lu = 1; sauveG(); }
  const b = el('div', 'rappel'); b.append(el('b', '', 'Ce qui s\'était passé'), el('p', '', `${maj1(court(f.jour))} : ${f.titre}${/[.!?…]$/.test(f.titre) ? '' : '.'} ${f.resume}`)); if (av) b.append(el('p', '', `${maj1(court(av.jour))} : ${av.titre}`)); c.append(b);
}
function ficheSuivi(f) {
  feuille('Histoire suivie', z => {
    const l = el('div', 'fil'); for (const x of [...f.maj].reverse().concat(f)) { const p = el('p'), a = el('a', '', x.sources[0].nom); if (/^https?:\/\//.test(x.sources[0].lien)) { a.href = x.sources[0].lien; a.target = '_blank'; a.rel = 'noopener noreferrer'; } p.append(el('small', '', maj1(court(x.jour)) + (x === f ? ', le début' : '')), el('b', '', x.titre), a); l.append(p); }
    if (!f.maj.length) z.append(el('p', 'aide', 'Pas encore de suite. Elle apparaîtra en haut de ton édition.')); z.append(l, el('h3', '', 'Mots-clés'));
    const m = el('div', 'puces'), info = el('p', 'aide'); z.append(m, info);
    const relance = () => { f.vu = f.jour; sauveG(); peint(); scrute(); };
    const peint = () => { m.textContent = ''; for (const x of f.mots) m.append(bouton('puce', f.mots.length > 1 ? x + ' ×' : x, () => { if (f.mots.length < 2) return toast('Garde au moins un mot-clé.'); f.mots = f.mots.filter(y => y !== x); relance(); }));
      const t = f.mots.length > 1 ? 'Une info est une suite si elle contient tous ces mots.' : 'Une info est une suite si elle contient ce mot.'; info.textContent = typo(t);
      veilleDu(jours[0]).then(([v]) => { if (!v.articles.length) return; const n = v.articles.filter(a => estSuite(f, a)).length; info.textContent = typo(`${t} Ce matin : ${n} article${s_(n)}.${n > 8 ? ' C\'est large, ajoute un mot plus précis.' : ''}`); }).catch(() => {}); }; peint();
    const g = el('form', 'ajout'), i = el('input'); i.placeholder = 'Ajouter un mot-clé'; i.setAttribute('aria-label', i.placeholder); i.maxLength = 40; g.append(i, el('button', 'plein', 'Ajouter')); g.onsubmit = e => { e.preventDefault(); const v = i.value.trim(); if (v.length < 2) return; if (!f.mots.includes(v)) f.mots.push(v); i.value = ''; relance(); }; z.append(g);
    z.append(bouton('leger large', 'Ne plus suivre', () => { fermeFeuille(); lacheSuivi(f); if (suite) montre(pos, ''); else rafraichit(); }));
  });
}

/* ── Le robot va-t-il bien ? ── */
const DEPOT = /^([\w-]+)\.github\.io$/.test(location.hostname) ? `${location.hostname.split('.')[0]}/${location.pathname.split('/')[1]}` : '';
let robot = null;
async function etatRobot() { // demandé à GitHub seulement si l'édition du jour manque
  if (!DEPOT || robot && Date.now() - robot.t < 3e5) return; robot = { t: Date.now() };
  try { const r = await fetch(`https://api.github.com/repos/${DEPOT}/actions/runs?per_page=5&branch=main`, { signal: AbortSignal.timeout(7000) }); if (!r.ok) return; robot.l = (await r.json()).workflow_runs.filter(x => /edition\.yml/.test(x.path) && iso(new Date(x.created_at)) === auj()); if (!suite && vue === 'aujourdhui') rafraichit(); } catch {}
}
function alerteRobot() {
  const h = new Date().getHours(); if (ed.jour !== jours[0] || ed.exemple) return null;
  if (ed.jour < auj()) {
    if (h < 7) return null; etatRobot(); const l = robot?.l;
    return ['L\'édition de ce matin n\'est pas sortie', !l ? 'Voici la dernière en attendant.' : !l.length ? 'GitHub n\'a pas encore lancé le robot, il a parfois du retard. Voici la dernière en attendant.' : l.some(x => x.status !== 'completed') ? 'Le robot y travaille en ce moment. Reviens dans cinq minutes.' : 'Le robot a tourné, mais il n\'a pas pu la préparer. Voici la dernière en attendant.', true];
  }
  const F = ed.flux || [], ko = F.filter(s => !s.n), vides = [...new Set(F.map(s => s.r))].filter(r => F.filter(s => s.r === r).every(s => !s.n)), m = [];
  if (ed.redaction === 'brute') m.push('L\'IA n\'a pas répondu, les textes sont ceux des médias.');
  if (vides.length) m.push(`Aucune source ne répond pour : ${vides.map(r => RUB[r]?.nom || r).join(', ')}.`); else if (ko.length >= Math.max(5, F.length * .2)) m.push(`${ko.length} sources sur ${F.length} ne répondent pas.`);
  const lent = ko.filter(s => s.panne === 3); if (!vides.length && lent.length) m.push(`${lent.map(s => s.nom).join(', ')} ne répond${lent.length > 1 ? 'ent' : ''} plus depuis trois éditions.`);
  return m.length ? ['Édition un peu dégradée', m.join(' '), false] : null;
}

/* ── État de lecture ── */
const soirOuvert = () => { const h = new Date().getHours(); return ed.jour < auj() || h >= HEURE_SOIR || h < 5 || lire('soir', '') === ed.jour; };
const liste = () => soirOuvert() ? ed.vis : ed.vis.filter(i => i.r !== 'savoir');
const estLu = i => lus.has(cleDe(i));
const marque = i => { if (!ed) return; lus.add(cleDe(i)); const t = lire('lus', {}); t[ed.jour] = [...lus]; for (const k of Object.keys(t).sort().slice(0, -14)) delete t[k]; ecrire('lus', t); };

/* ── L'arc du soleil ── */
const P = (t, w, h, m) => { const a = Math.PI * (1 - t); return [w / 2 + (w / 2 - m) * Math.cos(a), h - (h - m) * Math.sin(a)]; };
function dessineArc(cible, t, grand) {
  const [w, h, m] = grand ? [360, 190, 24] : [200, 44, 9], [x, y] = P(t, w, h, m);
  if (!cible.firstChild) {
    const d = `M${m} ${h}A${w / 2 - m} ${h - m} 0 0 1 ${w - m} ${h}`; let j = '';
    if (grand) { const l = ed.vis; j = ORDRE.map(r => l.findIndex(i => i.r === r)).filter(k => k > 0).map(k => { const [a, b] = P(k / l.length, w, h, m); return `<circle class="jalon" data-t="${k / l.length}" cx="${a}" cy="${b}" r="4.500"/>`; }).join(''); }
    cible.innerHTML = `<svg viewBox="0 0 ${w} ${h + (grand ? 16 : 8)}" aria-hidden="true">${grand ? `<path class="horizon" d="M0 ${h}H${w}"/>` : ''}<path class="piste" d="${d}"/><path class="fait" pathLength="100" stroke-dasharray="100 200" stroke-dashoffset="100" d="${d}"/>${j}<g class="astre"><circle class="halo" r="${grand ? 27 : 0}"/><circle class="corps" r="${grand ? 15 : 7}"/></g></svg>`;
  }
  const s = cible.firstChild; let L = 0, l = 0, p = P(0, w, h, m);
  for (let k = 1; k <= 200; k++) { const q = P(k / 200, w, h, m), e = Math.hypot(q[0] - p[0], q[1] - p[1]); L += e; if (k / 200 <= t + 1e-9) l += e; p = q; }
  s.querySelector('.fait').style.strokeDashoffset = 100 - 100 * l / L; s.querySelector('.fait').style.opacity = t ? 1 : 0;
  s.querySelector('.astre').style.transform = `translate(${x}px,${y}px)`;
  s.querySelectorAll('.jalon').forEach(j => j.classList.toggle('lu', +j.dataset.t < t));
}

/* ── Onglets ── */
const VUES = ['aujourdhui', 'gardees', 'loisirs', 'moi']; let vue = 'aujourdhui';
const CIEL_VUE = { gardees: 'monde', loisirs: 'jeux', moi: 'sport' };
function ciel(c) { document.body.dataset.ciel = c; document.querySelector('meta[name=theme-color]').content = getComputedStyle(document.body).getPropertyValue('--h').trim(); }
function va(v, dessine = true) {
  vue = VUES.includes(v) ? v : v === 'bugs' ? 'moi' : 'aujourdhui';
  for (const x of VUES) { $('v-' + x).hidden = x !== vue; const b = document.querySelector(`#onglets [data-v=${x}]`); if (x === vue) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current'); }
  if (location.hash.slice(1) !== vue) try { history.replaceState(history.state, '', '#' + vue); } catch {}
  scrollTo(0, 0); if (dessine) rafraichit();
}
function rafraichit() {
  if (suite) return;
  if (vue === 'aujourdhui') { if (ed) accueil(); } else { ciel(CIEL_VUE[vue]); if (vue === 'gardees') gardees(); else window.PERSO?.dessine(vue); }
}
document.querySelectorAll('#onglets button').forEach(b => b.onclick = () => va(b.dataset.v));
addEventListener('hashchange', () => { const h = location.hash.slice(1); if (h === 'bugs') return window.PERSO?.bugs(); if (VUES.includes(h) && h !== vue) va(h); });

/* ── Aujourd'hui ── */
function accueil() {
  const l = liste(), n = l.filter(estLu).length, reste = l.filter(i => !estLu(i)), fini = !reste.length;
  ciel(fini ? 'fin' : reste[0].r); dessineArc($('arc'), n / ed.vis.length, true);
  const [j1, ...j2] = jourFr(ed.jour).split(' '); $('date').replaceChildren(el('span', '', maj1(j1) + ' '), el('span', '', j2.join(' ')));
  const min = Math.max(1, Math.round(reste.length * .38)), al = alerteRobot();
  $('etat').textContent = fini ? (soirOuvert() ? 'Tu es à jour.' : `Tu es à jour. Une dernière info t’attend à ${HEURE_SOIR} h.`) : `${reste.length} info${s_(reste.length)}${n ? ' à lire' : ''}, environ ${min} min`;
  $('actions').hidden = false; $('lancer').textContent = fini ? 'Relire' : n ? 'Reprendre' : 'Commencer';
  $('lancer').onclick = () => ouvrir(l, fini ? 0 : l.indexOf(reste[0]), true);
  const s = $('sommaire'); s.textContent = ''; if (al) { const b = el('div', 'panne'); b.setAttribute('role', 'status'); b.append(el('b', '', al[0]), el('p', '', al[1])); const g = el('div', 'puces'); g.append(al[2] ? bouton('puce', 'Réessayer', () => { robot = null; charge(); }) : bouton('puce', 'Voir les sources', () => { $('ouvreReglages').click(); const d = $('flux').parentNode; d.open = true; d.scrollIntoView(); })); if (al[2] && DEPOT) { const a = el('a', 'puce', 'Voir le robot'); a.href = `https://github.com/${DEPOT}/actions`; a.target = '_blank'; a.rel = 'noopener'; g.append(a); } b.append(g); s.append(b); }
  const mj = majDuJour(); if (mj.length) {
    const nv = mj.filter(x => !x.m.lu), b = el('button', 'ligne suivie' + (nv.length ? '' : ' lue')), pa = el('span', 'pastille'), c = el('span'); b.type = 'button'; pa.innerHTML = svg(IC.suivre); c.append(el('b', '', 'Du nouveau dans ce que tu suis'), el('span', 'une', (nv[0] || mj[0]).m.titre)); b.append(pa, c, el('span', 'reste', nv.length ? (mj.length > 1 ? String(nv.length) : '') : 'Lu')); b.onclick = () => ouvrir(mj.map(x => x.m), mj.indexOf(nv[0] || mj[0])); s.append(b);
  }
  if (new Date().getDay() === 0) s.append(bouton('semaine', 'Le bilan de ta semaine', () => { va('gardees'); }, IC.garder));
  for (const r of ORDRE) {
    const items = ed.vis.filter(i => i.r === r); if (!items.length) continue;
    const ferme = r === 'savoir' && !soirOuvert(), nl = items.filter(i => !estLu(i)), b = el('button', 'ligne' + (nl.length ? '' : ' lue')), pa = el('span', 'pastille'), c = el('span');
    pa.dataset.ciel = r; pa.innerHTML = svg(RUB[r].ic);
    c.append(el('b', '', RUB[r].nom), el('span', 'une', ferme ? `S'ouvre ce soir à ${HEURE_SOIR} h` : (nl[0] || items[0]).titre));
    const re = el('span', 'reste', ferme ? '' : nl.length ? (items.length > 1 ? String(nl.length) : '') : 'Lu'), vi = !ferme && nl.length ? photo(nl[0], 'vignette') : null; if (vi) { vi.loading = 'lazy'; vi.addEventListener('error', () => b.classList.remove('avecimage')); b.classList.add('avecimage'); re.append(vi); }
    b.append(pa, c, re);
    b.onclick = () => ferme ? ouvrir(liste(), liste().length, true) : ouvrir(liste(), liste().indexOf(nl[0] || items[0]), true); s.append(b);
  }
  if (ed.exemple) s.append(el('p', 'note', 'Édition de démonstration, composée à la main avec les actus du 27 décembre.'));
}

/* ── Météo et petit mot ── */
const CIEL = c => c === 0 ? ['soleil', 'Ciel dégagé'] : c <= 2 ? ['eclaircies', 'De belles éclaircies'] : c === 3 ? ['nuages', 'Ciel couvert'] : c <= 48 ? ['brouillard', 'Brouillard'] : c <= 57 ? ['averses', 'Bruine'] : c <= 67 ? ['pluie', 'Pluie'] : c <= 77 ? ['neige', 'Neige'] : c <= 82 ? ['averses', 'Averses'] : c <= 86 ? ['neige', 'Averses de neige'] : ['orage', 'Orages'];
let temps = null;
function ficheMeteo() { // la journée heure par heure
  const m = temps, H = m?.hourly; if (!H?.temperature_2m) return toast('Les prévisions arrivent avec la connexion.');
  feuille(ed.ville.nom, z => {
    const h0 = new Date().getHours(), hm = s => { const [a, b] = s.slice(11, 16).split(':'); return `${+a} h ${b}`; }, lever = m.daily.sunrise?.[0], coucher = m.daily.sunset?.[0], fin = Math.min(H.temperature_2m.length, h0 < 18 ? 24 : h0 + 12), hs = []; for (let i = h0; i < fin; i++) hs.push(i);
    const T = hs.map(i => H.temperature_2m[i]), lo = Math.min(...T), hi = Math.max(...T), W = 62, y = t => 16 + (hi - t) / Math.max(2, hi - lo) * 44, doux = hs[T.indexOf(hi)], P = hs.filter(i => H.precipitation_probability[i] >= 50), quand = i => i > 23 ? `${i - 24} h demain` : `${i} h`;
    let pluie = 'Pas de pluie prévue.'; if (P.length) { let f = P[0]; while (P.includes(f + 1)) f++; pluie = P[0] === h0 ? `Pluie probable jusque vers ${quand(f + 1)}.` : f === P[0] ? `Pluie probable vers ${quand(f)}.` : `Pluie probable de ${quand(P[0])} à ${quand(f + 1)}.`; }
    const v = Math.max(...hs.map(i => H.wind_speed_10m?.[i] || 0));
    z.append(el('p', 'texteM', `${pluie} ${doux === h0 ? 'Il fait le plus doux maintenant' : `Le plus doux vers ${quand(doux)}`}, ${Math.round(hi)}°.${v >= 40 ? ` Du vent, jusqu'à ${Math.round(v)} km/h.` : ''}`));
    const d = el('div', 'heures'), g = el('div', 'grilleM'); d.tabIndex = 0; d.setAttribute('role', 'group'); d.setAttribute('aria-label', 'Prévisions heure par heure'); g.style.width = hs.length * W + 'px';
    g.innerHTML = `<svg width="${hs.length * W}" height="78" aria-hidden="true"><polyline points="${T.map((t, k) => `${k * W + W / 2},${y(t).toFixed(1)}`).join(' ')}"/>${T.map((t, k) => `<circle cx="${k * W + W / 2}" cy="${y(t).toFixed(1)}" r="${k ? 3.500 : 7}"/>`).join('')}</svg>`;
    const r = el('div', 'rangM'); hs.forEach((i, k) => { const j = i > 23 ? 1 : 0, nuit = m.daily.sunrise && (H.time?.[i] || '') !== '' && (H.time[i] < m.daily.sunrise[j].slice(0, 13) || H.time[i] > m.daily.sunset[j]), c = el('div'), im = el('img'); let ic = CIEL(H.weather_code[i])[0]; if (ic === 'soleil' && nuit) ic = 'nuit'; im.src = `icons/meteo/${ic}.svg`; im.alt = CIEL(H.weather_code[i])[1]; im.width = im.height = 34; const p = H.precipitation_probability[i]; c.append(el('b', '', `${Math.round(T[k])}°`), im, el('span', p >= 50 ? 'eau' : '', p >= 10 ? `${p} %` : ''), el('small', '', k ? (i === 24 ? 'Minuit' : `${i % 24} h`) : 'Là')); r.append(c); }); g.append(r); d.append(g); z.append(d);
    if (lever) z.append(el('p', 'aide', `Soleil de ${hm(lever)} à ${hm(coucher)}. Le pourcentage est le risque de pluie.`));
    if (m.daily.weather_code[1] != null) { const q = el('div', 'demain'), im = el('img'); im.src = `icons/meteo/${CIEL(m.daily.weather_code[1])[0]}.svg`; im.alt = ''; im.width = im.height = 44; const t = el('p'); t.append(el('b', '', `Demain, ${Math.round(m.daily.temperature_2m_min[1])}° à ${Math.round(m.daily.temperature_2m_max[1])}°`), el('span', '', CIEL(m.daily.weather_code[1])[1])); q.append(im, t); z.append(q); }
  });
}
$('meteo').onclick = ficheMeteo;
function afficheMeteo(m, direct) {
  temps = m;
  try {
    const h = new Date().getHours(), tard = h >= 20 || h < 5; let [ic, txt] = CIEL(tard ? m.current.weather_code : m.daily.weather_code[0]); if (ic === 'soleil' && tard) ic = 'nuit';
    const k = m.hourly.precipitation_probability.findIndex((v, i) => i >= h && i < 23 && v >= 50);
    $('meteoIcone').src = `icons/meteo/${ic}.svg`;
    $('meteoTemp').textContent = typo(`${Math.round(m.daily.temperature_2m_min[0])}° à ${Math.round(m.daily.temperature_2m_max[0])}° à ${ed.ville.nom}`);
    $('meteo').classList.toggle('ouvrable', !!m.hourly.temperature_2m); $('meteoTexte').textContent = `${txt}, ${k < 0 ? 'pas de pluie prévue' : k <= h ? 'pluie en ce moment, prends un parapluie' : `pluie probable vers ${k} h`}.${direct ? ` ${Math.round(m.current.temperature_2m)}° en ce moment.` : ''}`;
    $('meteo').hidden = false;
  } catch { $('meteo').hidden = true; }
}
async function journee() {
  $('mot').textContent = typo(ed.mot || ''); $('mot').hidden = !ed.mot; $('meteo').hidden = true; $('jour').hidden = !ed.mot && !ed.meteo;
  if (!ed.ville || ed.jour !== jours[0]) return;
  if (ed.jour === auj() && ed.meteo) afficheMeteo(ed.meteo, false);
  const g = lire('meteo', null); if (g && g.m.hourly?.temperature_2m && g.jour === auj() && Date.now() - g.t < 12e5) return afficheMeteo(g.m, true);
  try {
    const r = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${+ed.ville.lat}&longitude=${+ed.ville.lon}&current=temperature_2m,weather_code,is_day&hourly=precipitation_probability,temperature_2m,weather_code,wind_speed_10m&daily=weather_code,temperature_2m_max,temperature_2m_min,sunrise,sunset&timezone=Europe%2FParis&forecast_days=2`, { signal: AbortSignal.timeout(7000) });
    if (!r.ok) return; const m = await r.json(); ecrire('meteo', { jour: auj(), t: Date.now(), m }); $('jour').hidden = false; afficheMeteo(m, true);
  } catch {}
}

/* ── Lecture ── */
function ouvrir(l, i, edition = false) {
  const deja = !!suite; suite = { l, edition };
  if (!deja) empile(quitte);
  $('lecteur').hidden = false; $('fond').inert = true; document.body.style.overflow = 'hidden'; $('arcmini').textContent = ''; montre(i, '');
}
function quitte() { suite = null; $('lecteur').hidden = true; $('fond').inert = false; document.body.style.overflow = ''; rafraichit(); if (vue === 'aujourdhui') $('lancer').focus({ preventScroll: true }); }
function montre(i, sens) {
  if (suite.edition) suite.l = liste();
  const l = suite.l, c = $('carte'), L = $('lecteur'); pos = Math.max(0, Math.min(i, l.length)); c.textContent = ''; c.className = 'carte'; L.querySelector('.etoiles')?.remove();
  const fin = pos === l.length, it = l[pos]; if (!fin && suite.edition) marque(it);
  ciel(fin ? 'fin' : it.r); dessineArc($('arcmini'), fin && (soirOuvert() || !suite.edition) ? 1 : pos / (suite.edition ? ed.vis.length : l.length), false);
  $('compte').textContent = fin ? '' : `${pos + 1}/${l.length}`; if (fin || it.r === 'savoir') etoiles(L);
  if (fin) ecranFin(c); else carte(c, it);
  $('avant').hidden = !pos;
  $('apres').textContent = fin ? 'Fermer' : pos === l.length - 1 ? 'Terminer' : suite.edition && l[pos + 1].r !== it.r ? RUB[l[pos + 1].r].nom : 'Suivant';
  L.classList.remove('va', 'vient'); if (sens) { void L.offsetWidth; L.classList.add(sens); }
  c.scrollTop = 0; c.focus({ preventScroll: true });
}
const photo = (it, c) => { if (!/^https:\/\//.test(it.image || '')) return null; const i = el('img', c); i.alt = ''; i.decoding = 'async'; i.referrerPolicy = 'no-referrer'; i.onerror = () => i.remove(); i.src = it.image; return i; };
function carte(c, it) {
  const r = el('p', 'rub'); r.innerHTML = svg(RUB[it.r].ic); r.append(RUB[it.r].nom + (suite.edition ? '' : `, ${enDate(it.jour).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long' })}`));
  const ph = photo(it, 'photo'); if (ph) { const f = el('figure', 'illu'); ph.addEventListener('error', () => f.remove()); f.append(ph, el('figcaption', '', `Image : ${it.credit || it.sources[0].nom}`)); c.append(f); }
  c.append(r, el('h2', '', it.titre)); if (it.resume) c.append(el('p', 'texte', it.resume)); if (it.cle) c.append(el('p', 'cle', it.cle));
  rappel(c, it);
  const li = el('div', 'liens');
  for (const s of it.sources) { if (!/^https?:\/\//.test(s.lien)) continue; const a = el('a', '', s.nom); a.href = s.lien; a.target = '_blank'; a.rel = 'noopener noreferrer'; li.append(a); }
  c.append(li);
  const z = el('div', 'gestes'), t = el('div', 'tags'); c.append(z, t);
  const peint = () => {
    const g = gardee(it), cl = g?.tags.includes('Classe'); z.textContent = ''; t.textContent = '';
    const b1 = bouton('geste', g ? 'Gardée' : 'Garder', () => { if (g) retire(it); else { garde(it); toast('Gardée pour plus tard.'); } peint(); }, IC.garder); b1.setAttribute('aria-pressed', !!g);
    const b2 = bouton('geste', 'Pour la classe', () => { if (cl) { g.tags = g.tags.filter(x => x !== 'Classe'); sauveG(); } else { garde(it, true); toast('Gardée pour la classe.'); } peint(); }, IC.classe); b2.setAttribute('aria-pressed', !!cl);
    z.append(b1, b2); if (suite.edition) z.append(bouton('geste', 'Masquer', () => masquer(it), IC.masquer));
    if (suivable(it)) { const f = suiviDe(it), b = bouton('geste', f ? 'Suivie' : 'Suivre', () => { if (f) return ficheSuivi(f); const n = suis(it); toast('Tu suis cette histoire.', 'Mots-clés', () => ficheSuivi(n)); peint(); }, IC.suivre); b.setAttribute('aria-pressed', !!f); z.append(b); }
    if (cl && it.classe) t.append(el('p', 'idee', it.classe));
    if (cl) z.append(bouton('geste', 'En faire un exercice', () => exercice(it), '<path d="M4.500 19.500l1-4.500L16 4.500l3.500 3.500L9 18.500zM13.500 7l3.500 3.500"/>'));
    if (g) { for (const x of g.tags) if (x !== 'Classe') t.append(bouton('tag', x + ' ×', () => { g.tags = g.tags.filter(y => y !== x); sauveG(); peint(); })); t.append(bouton('tag vide', 'Ajouter un tag', () => choixTag(g, peint), IC.plus)); }
  }; peint();
}
/* Une info devient un exercice : la demande part toute prête dans Claude, avec le format de Nicolas */
function exercice(it) {
  feuille('En faire un exercice', z => {
    let niv = lire('niveau', '4e'); const a = el('div', 'puces'), n = el('input', 'cherche'), lien = el('a', 'plein large', 'Ouvrir dans Claude');
    n.placeholder = 'Notion (facultatif), ex. pourcentages'; n.setAttribute('aria-label', 'Notion'); const th = (gardee(it)?.tags || []).find(t => THEMES.some(x => x[0] === t)); if (th) n.value = th.toLowerCase();
    const texte = () => `Crée un exercice de maths de niveau ${niv}${n.value.trim() ? ` sur : ${n.value.trim()}` : ''}, à partir de cette actualité.\n\nTitre : ${it.titre}\nRésumé : ${it.resume}${it.cle ? ' ' + it.cle : ''}${it.classe ? `\nPiste : ${it.classe}` : ''}\nSource : ${it.sources[0].nom}, ${it.sources[0].lien}\n\nVérifie d'abord les nombres dans la source. Si tu ajoutes une donnée inventée, signale-la-moi.\nFormat : contexte bref, puis questions numérotées 1), 2)… Un vrai problème, sans sous-questions qui donnent la démarche. Pas de QCM. Ajoute le corrigé avec ma rédaction habituelle.`;
    const peint = () => { a.textContent = ''; for (const x of ['6e', '5e', '4e', '3e', '2de']) { const b = bouton('puce', x, () => { niv = x; ecrire('niveau', x); peint(); }); b.setAttribute('aria-pressed', x === niv); a.append(b); } lien.href = 'https://claude.ai/new?q=' + encodeURIComponent(texte()); };
    n.oninput = peint; peint(); lien.target = '_blank'; lien.rel = 'noopener'; lien.onclick = () => { navigator.clipboard?.writeText(texte()).catch(() => {}); };
    z.append(a, n, lien, bouton('leger large', 'Copier la demande', async () => { try { await navigator.clipboard.writeText(texte()); toast('Demande copiée.'); } catch { toast('La copie est bloquée ici.'); } fermeFeuille(); }), el('p', 'aide', 'Rien n\'est envoyé tant que tu n\'as pas validé dans Claude.'));
  });
}
const tousTags = () => { const n = {}; G.gardes.forEach(g => g.tags.forEach(t => n[t] = (n[t] || 0) + 1)); return Object.entries(n).sort((a, b) => (b[0] === 'Classe') - (a[0] === 'Classe') || b[1] - a[1]); };
function choixTag(g, fin) {
  feuille('Ajouter un tag', z => {
    const f = el('form', 'ajout'), i = el('input'); i.placeholder = 'Nouveau tag'; i.maxLength = 30; i.setAttribute('aria-label', 'Nouveau tag'); const ok = el('button', 'plein', 'Ajouter'); f.append(i, ok);
    const met = t => { t = t.trim(); if (t && !g.tags.includes(t)) g.tags.push(t); sauveG(); fermeFeuille(); fin(); };
    f.onsubmit = e => { e.preventDefault(); met(i.value); }; z.append(f);
    const c = el('div', 'puces'); for (const t of new Set([...tousTags().map(x => x[0]), '4e', '3e', ...THEMES.map(x => x[0])])) if (t !== 'Classe' && !g.tags.includes(t)) c.append(bouton('puce', t, () => met(t))); z.append(c);
  });
}
function bloque(type, v) {
  v = v.trim(); if (v.length < 3) return toast('Écris au moins 3 lettres.'); if (!G.bloque[type].includes(v)) G.bloque[type].push(v); sauveG(); calcule(); $('arc').textContent = '';
  if (suite?.edition) montre(pos, 'va'); else rafraichit();
  toast(`« ${v} » est bloqué.`, 'Annuler', () => { G.bloque[type] = G.bloque[type].filter(x => x !== v); sauveG(); calcule(); $('arc').textContent = ''; if (suite?.edition) montre(pos, ''); else rafraichit(); });
}
function masquer(it) {
  feuille('Ne plus voir', z => {
    z.append(el('p', 'aide', 'Un sujet qui contient ce mot :'));
    const c = el('div', 'puces'), m = [...new Set([it.titre.match(/^([\p{Lu}][\p{L}'’-]{2,}) :/u)?.[1], ...nomsPropres(it)].filter(Boolean))].slice(0, 6);
    for (const x of m) c.append(bouton('puce', x, () => { fermeFeuille(); bloque('mots', x); })); z.append(c, champBloque());
    z.append(el('p', 'aide', 'Tout ce qui vient de :')); const s = el('div', 'puces'); for (const x of it.sources) s.append(bouton('puce', x.nom, () => { fermeFeuille(); bloque('sources', x.nom); })); z.append(s);
  });
}
const champBloque = apres => { const f = el('form', 'ajout'), i = el('input'); i.placeholder = 'Autre mot'; i.setAttribute('aria-label', 'Mot à bloquer'); f.append(i, el('button', 'plein', 'Bloquer')); f.onsubmit = e => { e.preventDefault(); const v = i.value; if (!apres) fermeFeuille(); bloque('mots', v); apres?.(); }; return f; };
function ecranFin(c) {
  c.classList.add('finie');
  if (!suite.edition) { c.append(el('h2', '', 'C\'est tout.'), el('p', 'texte', 'Tu as fait le tour de cette liste.')); return; }
  c.append(el('h2', '', 'Tu es à jour.'), el('p', 'texte', ed.jour === jours[0] ? 'Il n\'y a rien d\'autre à faire défiler. Prochaine édition demain matin.' : 'Tu as terminé cette édition.'));
  const e = ed.ecarte || {}, m = [], n = (e.bloque || 0) + ed.items.filter(bloquee).length;
  if (e.lourd) m.push(`${e.lourd} info${s_(e.lourd)} lourde${s_(e.lourd)}`); if (e.sante) m.push(`${e.sante} sujet${s_(e.sante)} santé`); if (n) m.push(`${n} sujet${s_(n)} de ta liste noire`);
  if (m.length) c.append(el('p', 'cle', `Mis de côté : ${m.length > 1 ? m.slice(0, -1).join(', ') + ' et ' + m.at(-1) : m[0]}.`));
  if (!soirOuvert() && ed.vis.some(i => i.r === 'savoir')) {
    const s = el('div', 'soir'); s.append(el('b', '', 'Pour se coucher moins bête'), el('span', '', `Ta dernière info s'ouvre à ${HEURE_SOIR} h.`), el('br'), bouton('', 'L\'ouvrir maintenant', () => { ecrire('soir', ed.jour); montre(liste().findIndex(i => i.r === 'savoir'), 'va'); })); c.append(s);
  }
}
function etoiles(L) {
  let g = 7; const al = () => (g = g * 16807 % 2147483647) / 2147483647, d = el('div', 'etoiles'); d.setAttribute('aria-hidden', 'true');
  d.style.background = Array.from({ length: 30 }, () => `radial-gradient(circle at ${(al() * 100).toFixed(1)}% ${(al() * 21).toFixed(1)}%,rgba(255,255,255,${(.18 + al() * .5).toFixed(2)}) ${(.5 + al() * .9).toFixed(1)}px,transparent 2px)`).join(); L.prepend(d);
}
const avance = () => pos >= suite.l.length ? depile() : montre(pos + 1, 'va'), recule = () => { if (pos) montre(pos - 1, 'vient'); };
$('apres').onclick = avance; $('avant').onclick = recule; $('fermer').onclick = depile;
addEventListener('keydown', e => {
  if (document.querySelector('dialog[open]') || /INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)) return;
  if (e.key === 'Escape' && pile.length) depile(); if (!suite) return; if (e.key === 'ArrowRight') avance(); else if (e.key === 'ArrowLeft') recule();
});
let tx = null;
$('lecteur').addEventListener('touchstart', e => { tx = e.touches.length === 1 ? [e.touches[0].clientX, e.touches[0].clientY] : null; }, { passive: true });
$('lecteur').addEventListener('touchend', e => {
  if (!tx || !suite) return; const dx = e.changedTouches[0].clientX - tx[0], dy = e.changedTouches[0].clientY - tx[1], x0 = tx[0]; tx = null;
  if (Math.abs(dx) < 55 || Math.abs(dx) < Math.abs(dy) * 1.6 || x0 < 24 || x0 > innerWidth - 24) return; if (dx > 0) recule(); else if (pos < suite.l.length) avance();
}, { passive: true });

/* ── Gardées ── */
const F = { tag: '', q: '' };
const debutSemaine = d => { const x = new Date(d); x.setHours(0, 0, 0, 0); x.setDate(x.getDate() - (x.getDay() + 6) % 7); return +x; };
const filtre = () => G.gardes.filter(g => (!F.tag || (F.tag === 'À lire' ? !g.tags.includes('Classe') : g.tags.includes(F.tag))) && (!F.q || nu(`${g.titre} ${g.resume} ${g.tags.join(' ')}`).includes(nu(F.q))));
async function bilan() { // les infos gardées cette semaine + 5 infos marquantes
  const d0 = debutSemaine(Date.now()), miennes = G.gardes.filter(g => g.le >= d0), eds = (await Promise.all(jours.filter(j => +enDate(j) >= d0).map(j => va_(`data/${j}.json`).catch(() => null)))).filter(Boolean);
  const c = eds.flatMap(e => e.items.filter(i => ['france', 'monde', 'education', 'usa', 'positif'].includes(i.r) && !i.lourd && !bloquee(i)).map((i, k) => ({ ...i, jour: e.jour, note: (i.echos || 1) * 2 - k * .2 }))).filter(i => !miennes.some(g => cleDe(g) === cleDe(i))).sort((a, b) => b.note - a.note);
  const top = []; for (const i of c) { if (top.length === 5) break; if (top.filter(x => x.r === i.r).length < 2) top.push(i); }
  return { miennes, top };
}
async function gardees() {
  const z = $('gardeesCorps'), n = G.gardes.length; $('gardeesEtat').textContent = n ? `${n} info${s_(n)}` : 'Rien pour l’instant'; $('exporter').hidden = false;
  const sem = el('div', 'bilan'), outils = el('div', 'outils'), l = el('div'); z.replaceChildren(sem, outils, l);
  sem.append(el('h2', '', 'Ta semaine')); bilan().then(({ miennes, top }) => {
    const tout = [...miennes, ...top]; sem.append(el('p', '', !tout.length ? 'Le bilan se remplit au fil des éditions.' : `${miennes.length ? `${miennes.length} gardée${s_(miennes.length)} et ` : ''}${top.length} info${s_(top.length)} à retenir.`));
    if (tout.length) { const a = el('div', 'deux'); a.append(bouton('plein', 'Lire', () => ouvrir(tout, 0)), bouton('leger', 'Écouter', () => joueVoix(tout), IC.ecoute)); sem.append(a); }
  }).catch(() => {});
  if (G.suivis.length) { const h = el('section', 'suivis'); h.append(el('h2', '', 'Tu suis')); for (const f of G.suivis) { const d = f.maj.at(-1), nv = f.maj.filter(m => !m.lu).length, b = el('button', 'ligne'), pa = el('span', 'pastille'), c = el('span'); b.type = 'button'; pa.dataset.ciel = f.r; pa.innerHTML = svg(IC.suivre); c.append(el('b', '', f.titre), el('span', 'une', d ? `${maj1(court(d.jour))} : ${d.titre}` : `Rien de neuf depuis le ${court(f.jour)}`)); b.append(pa, c, el('span', 'reste', nv ? String(nv) : '')); b.onclick = () => ficheSuivi(f); h.append(b); } outils.before(h); }
  if (!n) { l.append(el('p', 'videl', 'Pendant ta lecture, touche « Garder » pour lire plus tard, ou « Pour la classe » pour retrouver une info exploitable en maths.')); return; }
  const q = el('input', 'cherche'); q.type = 'search'; q.placeholder = 'Chercher dans tes infos'; q.value = F.q; q.setAttribute('aria-label', q.placeholder); q.oninput = () => { F.q = q.value; corps(); }; outils.append(q);
  const p = el('div', 'puces defile'); outils.append(p);
  const puces = () => { p.textContent = ''; for (const [t, nb] of [['', n], ['À lire', G.gardes.filter(g => !g.tags.includes('Classe')).length], ...tousTags()]) { const b = bouton('puce', `${t || 'Tout'} ${nb}`, () => { F.tag = F.tag === t ? '' : t; puces(); corps(); }); b.setAttribute('aria-pressed', F.tag === t); p.append(b); } };
  const corps = () => {
    l.textContent = ''; const f = filtre(); if (!f.length) l.append(el('p', 'videl', 'Aucune info ne correspond.')); const s0 = debutSemaine(Date.now()); let titre = '';
    f.forEach((g, k) => {
      const t = g.le >= s0 ? 'Cette semaine' : g.le >= s0 - 6048e5 ? 'La semaine dernière' : 'Plus tôt'; if (t !== titre) l.append(el('h3', '', titre = t));
      const b = el('button', 'ligne'), pa = el('span', 'pastille'), c = el('span'); pa.dataset.ciel = g.r; pa.innerHTML = svg(RUB[g.r]?.ic || IC.garder);
      c.append(el('b', '', g.titre), el('span', 'une', g.tags.length ? g.tags.join(', ') : RUB[g.r]?.nom)); b.append(pa, c, el('span', 'reste', '')); b.onclick = () => ouvrir(f, k); l.append(b);
    });
    if (f.length) l.append(bouton('leger large', `Écouter ${f.length > 1 ? `ces ${f.length} infos` : 'cette info'}`, () => joueVoix(f), IC.ecoute));
  }; if (F.tag && !tousTags().some(t => t[0] === F.tag) && F.tag !== 'À lire') F.tag = ''; puces(); corps();
}
/* Export et import */
const enMd = l => `# À jour, infos gardées\n\nExport du ${new Date().toLocaleDateString('fr-FR')}\n\n` + l.map(g => `## ${g.titre}\n\n*${RUB[g.r]?.nom || g.r}, ${enDate(g.jour).toLocaleDateString('fr-FR')}*${g.tags.length ? '  \n' + g.tags.map(t => '#' + t.replace(/\s+/g, '-')).join(' ') : ''}\n\n${g.resume}\n${g.cle ? `\n> ${g.cle}\n` : ''}${g.classe ? `\n**Idée pour la classe :** ${g.classe}\n` : ''}\n${g.sources.map(s => `- [${s.nom.replace(/[[\]]/g, '')}](${s.lien.replace(/[()\s]/g, encodeURIComponent)})`).join('\n')}\n`).join('\n');
function telecharge(nom, texte, type) { const a = el('a'); a.href = URL.createObjectURL(new Blob([texte], { type })); a.download = nom; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); }
$('exporter').onclick = () => feuille('Exporter et importer', z => {
  const l = filtre(), n = l.length; z.append(el('p', 'aide', n ? `${n} info${s_(n)}${F.tag || F.q ? ', selon ton filtre actuel' : ''}.` : 'Rien à exporter pour l\'instant.'));
  if (n) z.append(bouton('choixl', 'Markdown (.md), pour tes notes', () => { telecharge(`a-jour-${auj()}.md`, enMd(l), 'text/markdown'); fermeFeuille(); }), bouton('choixl', 'JSON (.json), pour tout réimporter', () => { telecharge(`a-jour-${auj()}.json`, JSON.stringify({ app: 'a-jour', gardes: l }, null, 2), 'application/json'); fermeFeuille(); }), bouton('choixl', 'Copier en Markdown', async () => { try { await navigator.clipboard.writeText(enMd(l)); toast('Copié.'); } catch { toast('La copie est bloquée ici.'); } fermeFeuille(); }));
  const f = el('input'); f.type = 'file'; f.accept = '.json,application/json'; f.hidden = true; f.onchange = async () => {
    try { const d = JSON.parse(await f.files[0].text()); if (!Array.isArray(d.gardes)) throw 0; let k = 0; for (const g of d.gardes) if (g?.titre && Array.isArray(g.sources) && g.sources[0]?.lien && !gardee(g)) { G.gardes.push({ ...g, r: RUB[g.r] ? g.r : 'france', resume: g.resume || '', tags: Array.isArray(g.tags) ? g.tags.map(String) : [], jour: /^\d{4}-\d\d-\d\d$/.test(g.jour) ? g.jour : auj(), le: +g.le || Date.now() }); k++; } sauveG(); rafraichit(); toast(`${k} info${s_(k)} importée${s_(k)}.`); } catch { toast('Ce fichier ne vient pas d\'À jour.'); } fermeFeuille();
  }; z.append(f, bouton('choixl', 'Importer un fichier JSON', () => f.click()));
});

/* ── Audio : le podcast du matin (vrai fichier), sinon la voix du téléphone ── */
const A = { mode: null, i: 0, items: [], chap: [], gen: 0, actif: false, v: lire('vitesse', 1) }, son = new Audio(); son.preload = 'none'; let brief = null;
const barre = () => {
  const z = $('son'); z.hidden = !A.mode; document.body.classList.toggle('parle', !!A.mode); if (!A.mode) return;
  $('sonTitre').textContent = typo((A.mode === 'mp3' ? A.chap[A.i]?.titre : A.items[A.i]?.titre) || ''); $('sonJeu').innerHTML = svg(A.actif ? IC.pause : IC.lire); $('sonJeu').setAttribute('aria-label', A.actif ? 'Pause' : 'Lecture'); $('sonVit').textContent = String(A.v).replace('.', ',') + '×';
  $('sonJauge').style.width = (A.mode === 'mp3' ? (son.currentTime / (son.duration || brief.duree)) : A.i / A.items.length) * 100 + '%';
  if ('mediaSession' in navigator) { navigator.mediaSession.metadata = new MediaMetadata({ title: $('sonTitre').textContent, artist: 'À jour', artwork: [{ src: 'icons/icone-512.png', sizes: '512x512', type: 'image/png' }] }); navigator.mediaSession.playbackState = A.actif ? 'playing' : 'paused'; }
};
const visibleChap = c => c.cle === 'fin' || ed.vis.some(i => cleDe(i) === c.cle);
function arrete() { A.gen++; son.pause(); try { speechSynthesis.cancel(); } catch {} A.mode = null; A.actif = false; barre(); if (vue === 'aujourdhui') rafraichit(); }
function joueMp3() { A.gen++; try { speechSynthesis.cancel(); } catch {} Object.assign(A, { mode: 'mp3', i: 0, chap: brief.chapitres }); son.src = 'audio/' + brief.fichier; son.playbackRate = A.v; son.play().catch(() => { toast('Le podcast ne se lance pas, je lis avec la voix du téléphone.'); joueVoix(liste().filter(i => i.r !== 'savoir'), true); }); barre(); }
son.onplay = () => { A.actif = true; son.playbackRate = A.v; barre(); }; son.onpause = () => { A.actif = false; barre(); }; son.onended = arrete;
son.ontimeupdate = () => {
  if (A.mode !== 'mp3') return; let k = 0; while (k + 1 < A.chap.length && A.chap[k + 1].t <= son.currentTime + .05) k++;
  if (!visibleChap(A.chap[k]) && A.chap[k + 1] && son.currentTime >= A.chap[k].t) { son.currentTime = A.chap[k + 1].t; return; } // sujet bloqué : on saute
  if (k !== A.i) { const x = ed.vis.find(i => cleDe(i) === A.chap[A.i].cle); if (x && k === A.i + 1) marque(x); A.i = k; } barre();
};
const phrases = i => `${i.titre}. ${i.resume || ''} ${i.cle || ''}`.replace(/[«»]/g, '').replace(/(\d)\s?-\s?(\d)/g, '$1 à $2').match(/[^.!?…]+[.!?…]*(?:\d+[^.!?…]*[.!?…]*)?/g) || [];
function joueVoix(items, edition = false) {
  if (!('speechSynthesis' in window) || !items.length) return toast('Ce navigateur ne sait pas lire à voix haute.');
  son.pause(); Object.assign(A, { mode: 'voix', items, i: 0, edition }); parle();
}
function parle() {
  const g = ++A.gen, it = A.items[A.i]; speechSynthesis.cancel(); if (!it) return arrete(); A.actif = true; barre();
  const v = speechSynthesis.getVoices().filter(x => /^fr/i.test(x.lang)).sort((a, b) => /google|premium|enhanced|natural/i.test(b.name) - /google|premium|enhanced|natural/i.test(a.name))[0], p = phrases(it); let k = 0;
  const dit = () => { if (g !== A.gen) return; if (k >= p.length) { if (A.edition) marque(it); A.i++; return setTimeout(() => g === A.gen && parle(), 500); } const u = new SpeechSynthesisUtterance(p[k++]); u.lang = 'fr-FR'; if (v) u.voice = v; u.rate = A.v; u.onend = dit; u.onerror = e => { if (g === A.gen && !/cancel|interrupt/.test(e.error)) { arrete(); toast('La lecture s\'est arrêtée.'); } }; speechSynthesis.speak(u); };
  setTimeout(dit, 60);
}
const bascule = () => { if (A.mode === 'mp3') return son.paused ? son.play() : son.pause(); if (A.actif) { A.gen++; speechSynthesis.cancel(); A.actif = false; barre(); } else parle(); };
const saute = d => { if (A.mode === 'mp3') { let k = A.i; do k += d; while (A.chap[k] && !visibleChap(A.chap[k])); if (k < 0) k = 0; if (!A.chap[k]) return arrete(); son.currentTime = A.chap[k].t + .02; } else { A.i = Math.max(0, A.i + d); parle(); } };
$('sonJeu').onclick = bascule; $('sonSuiv').onclick = () => saute(1); $('sonPrec').onclick = () => saute(-1); $('sonFin').onclick = arrete;
$('sonVit').onclick = () => { A.v = A.v >= 1.5 ? 1 : A.v + .25; ecrire('vitesse', A.v); son.playbackRate = A.v; if (A.mode === 'voix' && A.actif) parle(); barre(); };
if ('mediaSession' in navigator) for (const [k, f] of [['play', bascule], ['pause', bascule], ['nexttrack', () => saute(1)], ['previoustrack', () => saute(-1)], ['stop', arrete]]) try { navigator.mediaSession.setActionHandler(k, f); } catch {}
$('ecouter').onclick = () => { if (A.mode) return arrete(); if (brief?.jour === ed.jour) joueMp3(); else joueVoix(liste().filter(i => i.r !== 'savoir'), true); };

/* ── Réglages ── */
const sombre = matchMedia('(prefers-color-scheme:dark)');
function applique() {
  const m = lire('mode', 'auto'), h = new Date().getHours(), hote = racine.dataset.theme;
  racine.dataset.mode = m !== 'auto' ? m : hote === 'dark' || (!hote && sombre.matches) || h >= 21 || h < 7 ? 'nuit' : 'clair'; racine.dataset.taille = lire('taille', 'normale'); ciel(document.body.dataset.ciel);
}
sombre.addEventListener('change', applique); new MutationObserver(applique).observe(racine, { attributeFilter: ['data-theme'] });
for (const [n, d] of [['mode', 'auto'], ['taille', 'normale']]) document.querySelectorAll(`input[name=${n}]`).forEach(i => { i.checked = i.value === lire(n, d); i.onchange = () => { ecrire(n, i.value); applique(); }; });
const enAppli = matchMedia('(display-mode:standalone)').matches || navigator.standalone;
function blocInstall() {
  const z = $('installe'); z.textContent = ''; if (enAppli) return; const b = el('div', 'bloc'); b.append(el('b', '', 'Installer sur ton téléphone'));
  if (invite) b.append(bouton('plein', 'Installer À jour', async () => { const i = invite; invite = null; await i.prompt(); blocInstall(); }));
  else b.append(typo(/iPhone|iPad/.test(navigator.userAgent) ? 'Dans Safari : bouton Partager, puis « Sur l\'écran d\'accueil ».' : 'Dans Chrome : menu ⋮, puis « Installer l\'application ».')); z.append(b);
}
addEventListener('beforeinstallprompt', e => { e.preventDefault(); invite = e; blocInstall(); });
function blocNoir() {
  const z = $('noire'); z.textContent = ''; const c = el('div', 'puces');
  for (const t of ['mots', 'sources']) for (const v of G.bloque[t]) c.append(bouton('puce', v + ' ×', () => { G.bloque[t] = G.bloque[t].filter(x => x !== v); sauveG(); if (ed) { calcule(); $('arc').textContent = ''; } blocNoir(); rafraichit(); }));
  z.append(el('p', 'aide', 'People, faits divers et buzz sont déjà écartés par le robot. Ajoute tes propres mots :'), c, champBloque(blocNoir));
}
$('ouvreReglages').onclick = () => {
  blocInstall(); blocNoir(); window.PERSO?.compte($('compteZone')); const a = $('archives'), t = lire('lus', {}); a.textContent = '';
  for (const j of jours) { const b = bouton('', maj1(jourFr(j)), async () => { $('reglages').close(); await charge(j); }); b.append(el('span', '', ed && j === ed.jour ? 'Affichée' : t[j] ? 'Ouverte' : '')); a.append(b); }
  const f = $('flux'); f.textContent = ''; if (!ed?.flux?.length) f.append(el('p', '', 'Visible à partir de la première édition du robot.'));
  for (const s of ed?.flux || []) { const p = el('p'); p.append(el('span', '', `${s.nom} (${RUB[s.r]?.nom || s.r})`), el('span', '', s.n ? `${s.n} articles` : s.panne > 1 ? `En panne, ${s.panne} éditions` : 'En panne')); f.append(p); }
  $('reglages').showModal();
};
$('fermeReglages').onclick = () => $('reglages').close(); $('reglages').onclick = e => { if (e.target === $('reglages')) $('reglages').close(); };

/* ── Chargement ── */
const va_ = async u => {
  const r = await fetch(u, { cache: 'no-store' }); if (!r.ok) throw new Error(r.status);
  if ('caches' in self) { const k = r.clone(); caches.open('ajour-data').then(c => c.put(new URL(u, location).pathname, k)).catch(() => {}); } return r.json(); // copie pour le hors ligne
};
async function charge(j) {
  try {
    if (!j) { jours = (await va_('data/index.json')).jours; j = jours[0]; } const e = await va_(`data/${j}.json`);
    e.items = e.items.filter(i => RUB[i.r] && i.sources?.length); ed = e; calcule(); lus = new Set(lire('lus', {})[j] || []); $('arc').textContent = '';
    journee(); scrute(); if (vue === 'aujourdhui') scrollTo(0, 0); rafraichit(); fetch('audio/brief.json', { cache: 'no-store' }).then(r => r.ok ? r.json() : null).then(b => { brief = b; }).catch(() => {});
  } catch (x) {
    if (ed) return; console.warn(x); $('date').textContent = 'Pas de connexion';
    const d = el('div', 'erreur'); d.append(el('p', '', 'L\'édition n\'a pas pu être chargée. Vérifie ta connexion, puis réessaie.'), bouton('', 'Réessayer', () => { $('date').textContent = 'Chargement…'; charge(); })); $('sommaire').replaceChildren(d);
  }
}
let vu = Date.now();
document.addEventListener('visibilitychange', () => { if (document.hidden) { vu = Date.now(); return; } applique(); if (suite || A.mode) return; if (Date.now() - vu > 18e5 || ed?.jour !== auj()) charge(); else if (ed) { rafraichit(); journee(); } });

window.AJ = { $, el, bouton, rond, svg, IC, RUB, typo, nu, s_, lire, ecrire, auj, iso, enDate, maj1, toast, feuille, fermeFeuille, empile, depile, G, sauveG, ecouteurs, rafraichit, va, json: va_, telecharge, cleDe, scrute, vue: () => vue };
document.addEventListener('DOMContentLoaded', () => { applique(); va(location.hash.slice(1) || 'aujourdhui', false); charge(); rafraichit(); });
if ('serviceWorker' in navigator) navigator.serviceWorker.addEventListener('message', e => { if (e.data?.type === 'ouvre-bugs') { while (pile.length) pile.pop()(); window.PERSO?.bugs(); } else if (e.data?.type === 'bug') window.PERSO?.nouveauBug(); });
/* Nouvelle version : l'appli se recharge seule, jamais pendant une lecture, une saisie ou un envoi */
if ('serviceWorker' in navigator) {
  const deja = !!navigator.serviceWorker.controller; let neuve = false, reg = null, verif = Date.now();
  const recharge = () => { if (!neuve || suite || pile.length || A.mode || document.querySelector('dialog[open]') || /INPUT|TEXTAREA/.test(document.activeElement?.tagName) || window.PERSO?.enCours?.()) return; neuve = false; try { sessionStorage.setItem('ajour-neuve', 1); } catch {} location.reload(); };
  navigator.serviceWorker.addEventListener('controllerchange', () => { if (deja) { neuve = true; recharge(); } }); setInterval(recharge, 3000);
  navigator.serviceWorker.register('sw.js').then(r => { reg = r; }).catch(() => {});
  document.addEventListener('visibilitychange', () => { if (!document.hidden && reg && Date.now() - verif > 6e5) { verif = Date.now(); reg.update().catch(() => {}); } });
  try { if (sessionStorage.getItem('ajour-neuve')) { sessionStorage.removeItem('ajour-neuve'); addEventListener('load', () => toast('L\'appli vient de se mettre à jour.')); } } catch {}
}
try { navigator.storage?.persist?.(); } catch {}
}

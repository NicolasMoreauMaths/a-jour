// Lecture des flux et règles de tri. Aucune dépendance à installer.
const ENT = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', eacute: 'é', egrave: 'è', agrave: 'à', rsquo: '’', lsquo: '‘', laquo: '«', raquo: '»', hellip: '…', ndash: '–', mdash: '—', ccedil: 'ç', ecirc: 'ê' };
const point = n => { try { return String.fromCodePoint(n); } catch { return ''; } };
const decode = s => s.replace(/&#x([0-9a-f]+);/gi, (_, h) => point(parseInt(h, 16))).replace(/&#(\d+);/g, (_, d) => point(+d)).replace(/&(\w+);/g, (m, n) => ENT[n] ?? m);
export const propre = s => decode(decode((s || '').replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1'))).replace(/<(script|style)[\s\S]*?<\/\1>/gi, ' ').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
const balise = (x, n) => x.match(new RegExp(`<${n}(?:\\s[^>]*)?>([\\s\\S]*?)</${n}>`, 'i'))?.[1];

// L'image fournie par le flux : assez grande pour l'écran, sans être énorme
export const lienImage = u => { u = decode(decode(String(u || ''))).trim().replace(/^http:/, 'https:'); return /^https:\/\/[^\s"'<>]+$/.test(u) && u.length < 700 && !/(pixel|tracking|feedburner|\.gif|\.mp4|\.mp3|\/logo)/i.test(u) ? u : ''; };
function image(b) {
  const l = [...b.matchAll(/<(?:media:content|media:thumbnail|enclosure)\b[^>]*>/gi)].map(m => m[0]).filter(t => !/type="(?!image)|medium="(?!image)/i.test(t)).map(t => ({ u: lienImage(t.match(/\burl="([^"]+)"/i)?.[1]), w: +t.match(/\bwidth="(\d+)"/i)?.[1] || 800 }));
  const h = decode(b.replace(/<!\[CDATA\[|\]\]>/g, '')).match(/<img[^>]+src=["']([^"']+)/i); if (h) l.push({ u: lienImage(h[1]), w: 799 });
  const note = w => w < 320 ? 2 : w > 2000 ? 1 : 0; return l.filter(x => x.u).sort((x, y) => note(x.w) - note(y.w))[0]?.u || '';
}

export function lireFlux(xml, src) {
  const blocs = xml.match(/<item[\s>][\s\S]*?<\/item>/gi) || xml.match(/<entry[\s>][\s\S]*?<\/entry>/gi) || [];
  return blocs.map(b => {
    let titre = propre(balise(b, 'title')), nom = src.nom;
    let lien = propre(balise(b, 'link')) || propre(b.match(/<link[^>]+href="([^"]+)"/i)?.[1]);
    let texte = propre(balise(b, 'description') || balise(b, 'summary'));
    const trend = balise(b, 'ht:news_item_title');
    if (trend) { // Google Trends : on prend l'article qui explique la recherche
      texte = `Recherche en hausse : « ${titre} » (${propre(balise(b, 'ht:approx_traffic'))}). ${propre(trend)}`;
      lien = propre(balise(b, 'ht:news_item_url')) || lien;
      nom = propre(balise(b, 'ht:news_item_source')) || nom;
    } else if (/news\.google\.com/.test(src.url)) { // « Titre - Média »
      nom = propre(balise(b, 'source')) || nom;
      if (titre.endsWith(' - ' + nom)) titre = titre.slice(0, -nom.length - 3);
      texte = '';
    }
    const t = Date.parse(propre(balise(b, 'pubDate') || balise(b, 'published') || balise(b, 'updated') || balise(b, 'dc:date')));
    return { r: src.r, foot: !!src.foot, nom, titre, lien, texte: texte.slice(0, 500), image: trend ? '' : image(b), t: Number.isNaN(t) ? null : t };
  }).filter(a => a.titre && /^https?:\/\//.test(a.lien));
}

const sansAccent = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[’]/g, "'");
const teste = (re, a) => re.test(sansAccent(`${a.titre} ${a.texte || a.resume || ''}`));

const LOURD = /\b(morts?|mortes?|mortel\w*|deces|decede\w*|tue|tues|tuee|tuees|tuer|tueur|tuerie|blesses|blessees|victimes?|cadavres?|corps retrouve|noyade|noye\w*|meurtr\w*|assassin\w*|homicide\w*|feminicide\w*|infanticide\w*|viols?|viole|violee|violees|pedocrimin\w*|agressions? sexuelles?|inceste|attentats?|terroris\w*|massacre\w*|carnage|bombardement\w*|frappes? (aerienne|israelienne|russe|americaine|de drone)\w*|seisme|crash|naufrage|fusillade|poignard\w*|torture\w*|genocide|defenestr\w*|disparition de|disparue? depuis|bousculade|famine|killed|kills?|killing|dead|deadly|deaths?|dies|died|murder\w*|shooting|shot|stabb\w*|rape\w*|massacre|bombing|victims?|suicid\w*)\b/;
const SPORT_OK = /\b(mort subite|corps arbitral|coup de poignard|shot clock|shots? on|jump shot)\b/;
const SANTE = /\b(cancers?|tumeur\w*|maladies?|epidemi\w*|pandemi\w*|virus|hantavirus|grippes?|covid\w*|bronchiolite|rougeole|meningite|cholera|ebola|infections?|bacteries?|contamin\w*|avc|infarctus|crise cardiaque|alzheimer|parkinson|demence|diabete|obesite|depression|sante mentale|symptomes?|hopita\w*|hopital|urgences|medicaments?|vaccin\w*|disease|dementia|outbreaks?|illness|flu|measles|health ?care|hospitals?|diabetes|stroke|heart attack|mental health)\b/;
const VICTOIRE = /\b(guerison|gueri\w*|remission|eradiqu\w*|elimine la|vaccin efficace|nouveau traitement|traitement prometteur|espoir|avancee|percee|baisse record|recul historique|breakthrough|cured?|eradicat\w*|promising|declin\w* of|saves? lives|good news)\b/;

export const estLourd = a => teste(LOURD, a) && !(a.r === 'sport' && teste(SPORT_OK, a));
export const estSanteNegative = a => teste(SANTE, a) && !teste(VICTOIRE, a);

const SUJETS = {
  people: /\b(people|stars? de tele|telerealite|kardashian|influenceu\w*|en couple avec|rupture avec|sa compagne|son compagnon|baby bump|tapis rouge|son ex|jet.?set|se confie sur|celebrity|celebrities)\b/,
  faitsDivers: /\b(faits? divers|garde a vue|mis en examen|interpelle\w*|cambriol\w*|braquage|rixe|coups de couteau|chute mortelle|accident de la route|sortie de route|enlevement|corps retrouve|proces de|cour d'assises)\b/,
  buzz: /(vous n'allez pas (en )?croire|ne (croirez|devinerez) jamais|la raison est|voici pourquoi vous|cette astuce|\bbuzz\b|enflamme la toile|affole (la toile|les internautes)|les internautes|a savoir absolument|\bchoc !|incroyable mais vrai|you won't believe|goes viral)/,
};
export function estBloque(a, sujets, mots, sources) {
  const t = sansAccent(`${a.titre} ${a.texte || a.resume || ''}`), n = sansAccent(`${a.nom || a.sources?.map(s => s.nom).join(' ') || ''}`), l = a.lien || a.sources?.[0]?.lien || '';
  if (sources.some(s => { const x = sansAccent(s); return n === x || (x.includes('.') && l.includes(x)); })) return true;
  if (mots.some(m => new RegExp(`(^|[^a-z0-9])${sansAccent(m).replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}`).test(t))) return true;
  return Object.entries(SUJETS).some(([k, re]) => sujets[k] && !(k === 'buzz' && a.r === 'trends') && re.test(t));
}

// Calendrier des sorties : lit la page « 20XX en jeu vidéo » de Wikipédia
const MOIS = ['janvier', 'fevrier', 'mars', 'avril', 'mai', 'juin', 'juillet', 'aout', 'septembre', 'octobre', 'novembre', 'decembre'];
// Reconnaît les consoles où qu'elles soient dans la ligne : texte, lien ou modèle Wikipédia ({{…|PS5|XBS}})
const CONSOLES = [['PC', /\b(windows|win|pc|microsoft windows)\b/i], ['PS5', /\b(playstation 5|ps5)\b/i], ['PS4', /\b(playstation 4|ps4)\b/i], ['Xbox Series', /\b(xbox series( x\/s)?|xbs|xsx|xs|xsxs|xbox series x)\b/i], ['Xbox One', /\b(xbox one|xbo|xone|one)\b/i], ['Switch 2', /\b(switch 2|ns2|sw2)\b/i], ['Switch', /\b(switch(?! 2)|ns|nsw)\b/i], ['Mac', /\b(mac|macos|osx|os x)\b/i], ['Mobile', /\b(ios|android|mobile)\b/i]];
const consoles = s => CONSOLES.filter(([, re]) => re.test(s)).map(([n]) => n).join(', ');
export function lireSorties(wiki, annee) {
  const out = []; let date = null;
  for (let l of wiki.split('\n')) {
    if (/^==[^=]/.test(l)) date = null;
    const s = sansAccent(l.replace(/\{\{\s*(?:date|date-)\s*\|([^}]*)\}\}/gi, (_, x) => x.replace(/\|/g, ' ')).replace(/\{\{1er\}\}/gi, '1er').replace(/&nbsp;/g, ' '));
    const d = s.match(new RegExp(`^[*:;'\\s]*(\\d{1,2})(?:er)?\\s+(${MOIS.join('|')})\\b`));
    if (d) date = `${annee}-${String(MOIS.indexOf(d[2]) + 1).padStart(2, '0')}-${d[1].padStart(2, '0')}`;
    else if (/^\*[^*]/.test(l) && !/''/.test(l)) date = null;
    const suite = l.replace(/<ref[^>]*\/>|<ref[\s\S]*?<\/ref>/g, '').replace(/^.*?''+.+?''+/, '');
    l = l.replace(/<ref[^>]*\/>|<ref[\s\S]*?<\/ref>/g, '').replace(/\[\[(?:[^\]|]*\|)?([^\]]*)\]\]/g, '$1').replace(/\{\{[^{}]*\}\}/g, '');
    const m = l.match(/''+(.+?)''+\s*(?:\(([^)]*)\))?/);
    if (date && m && m[1].length < 90) out.push({ date, titre: propre(m[1]), supports: consoles(suite), brut: suite.trim().slice(0, 120) });
  }
  return out;
}

const VIDES = new Set('dans avec pour cette leurs plus sans sous apres avant entre comme tout tous sont mais elle leur from with that this have will about after'.split(' '));
export const mots = s => new Set(sansAccent(s).split(/[^a-z0-9]+/).filter(m => m.length > 3 && !VIDES.has(m)));
export function semblable(a, b) {
  const A = mots(a), B = mots(b); if (!A.size || !B.size) return false;
  let n = 0; for (const m of A) if (B.has(m)) n++;
  return n >= 2 && n / Math.min(A.size, B.size) >= .5;
}
export function dedoublonne(liste) {
  const out = [];
  for (const a of liste) {
    const d = out.find(b => b.lien === a.lien || semblable(a.titre, b.titre));
    if (!d) out.push({ ...a, echos: 1, autres: [] });
    else if (d.nom !== a.nom) { d.echos++; if (d.autres.length < 2) d.autres.push({ nom: a.nom, lien: a.lien }); if (!d.texte) d.texte = a.texte; if (!d.image) d.image = a.image; }
  }
  return out;
}

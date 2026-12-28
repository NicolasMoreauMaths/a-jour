// ─────────────────────────────────────────────────────────────
//  LE FICHIER À MODIFIER pour changer tes sources et tes doses.
// ─────────────────────────────────────────────────────────────

// Google Actualités : pratique pour les sites sans flux, ou en secours.
const gnews = (q, lang = 'fr') => lang === 'fr'
  ? `https://news.google.com/rss/search?q=${encodeURIComponent(q)}&hl=fr&gl=FR&ceid=FR:fr`
  : `https://news.google.com/rss/search?q=${encodeURIComponent(q)}&hl=en-US&gl=US&ceid=US:en`;

// Ta ville pour la météo.
export const VILLE = { nom: "L'Haÿ-les-Roses", lat: 48.78, lon: 2.337 };

// Vacances de la zone C (académie de Créteil) : du premier jour libre à la veille de la reprise.
// À compléter chaque été.
export const VACANCES = [
  ['2026-12-19', '2027-01-03'], ['2027-02-06', '2027-02-21'], ['2027-04-03', '2027-04-18'], ['2027-07-03', '2027-09-01'],
];

// Nombre d'infos par rubrique, un jour ordinaire.
export const DOSES = { france: 4, education: 1, monde: 4, usa: 2, sport: 4, jeux: 2, cinema: 2, trends: 3, positif: 1, savoir: 1 };
// Les jours chargés : jusqu'où une rubrique peut monter, avec des infos vraiment importantes seulement.
export const MAXI = { france: 7, education: 2, monde: 7, usa: 3, jeux: 4, cinema: 3 };

// La voix du podcast (Gemini). Autres voix possibles : Charon, Kore, Aoede, Algieba, Vindemiatrix, Sadaltager…
export const VOIX = 'Sulafat';

// Dans le sport : minimum d'infos foot.
export const MIN_FOOT = 2;

// Nombre maximum d'infos lourdes (morts, attentats, catastrophes…) par édition.
export const MAX_LOURD = 1;

// ── LISTE NOIRE ──
// Sujets bloqués pour de bon (mets false pour en réautoriser un).
export const SUJETS_BLOQUES = { people: true, faitsDivers: true, buzz: true };
// Mots et sources bloqués. L'appli a aussi sa propre liste, dans Réglages : tu peux recopier ici ce qu'elle contient.
export const MOTS_BLOQUES = ['horoscope', 'loto', 'téléréalité'];
export const SOURCES_BLOQUEES = ['Purepeople', 'Gala', 'Closer', 'Voici', 'Public', 'Melty', 'Demotivateur'];

// Ancienneté maximum des articles, en heures.
export const FRAICHEUR = { france: 30, education: 24 * 4, monde: 30, usa: 30, sport: 30, jeux: 48, cinema: 72, trends: 24 * 7, positif: 24 * 7, savoir: 24 * 7 };

// Si une source tombe en panne, le robot l'ignore et continue avec les autres.
export const SOURCES = [
  { r: 'france', nom: 'franceinfo', url: 'https://www.franceinfo.fr/titres.rss' },
  { r: 'france', nom: 'Le Monde', url: 'https://www.lemonde.fr/rss/une.xml' },
  { r: 'france', nom: 'Le Figaro', url: 'https://www.lefigaro.fr/rss/figaro_actualites.xml' },
  { r: 'france', nom: '20 Minutes', url: 'https://www.20minutes.fr/feeds/rss-une.xml' },
  { r: 'france', nom: 'Google Actualités', url: 'https://news.google.com/rss?hl=fr&gl=FR&ceid=FR:fr' },

  { r: 'education', nom: 'Le Café pédagogique', url: 'https://www.cafepedagogique.net/feed/' },
  { r: 'education', nom: 'Le Monde', url: 'https://www.lemonde.fr/education/rss_full.xml' },
  { r: 'education', nom: 'Google Actualités', url: gnews('("Éducation nationale" OR brevet OR "programmes scolaires" OR collège enseignants) when:3d') },

  { r: 'monde', nom: 'France 24', url: 'https://www.france24.com/fr/rss' },
  { r: 'monde', nom: 'RFI', url: 'https://www.rfi.fr/fr/rss' },
  { r: 'monde', nom: 'Le Monde', url: 'https://www.lemonde.fr/international/rss_full.xml' },
  { r: 'monde', nom: 'franceinfo', url: 'https://www.franceinfo.fr/monde.rss' },
  { r: 'monde', nom: 'Google Actualités', url: gnews('diplomatie OR sommet OR "accord international" OR présidentielle when:1d') },

  { r: 'usa', nom: 'NPR', url: 'https://feeds.npr.org/1001/rss.xml' },
  { r: 'usa', nom: 'The New York Times', url: 'https://rss.nytimes.com/services/xml/rss/nyt/US.xml' },
  { r: 'usa', nom: 'CBS News', url: 'https://www.cbsnews.com/latest/rss/us' },

  { r: 'sport', foot: true, nom: 'RMC Sport', url: 'https://rmcsport.bfmtv.com/rss/football/' },
  { r: 'sport', foot: true, nom: 'So Foot', url: 'https://www.sofoot.com/rss' },
  { r: 'sport', foot: true, nom: "L'Équipe", url: gnews('football site:lequipe.fr when:1d') },
  { r: 'sport', nom: "L'Équipe", url: gnews('site:lequipe.fr -football when:1d') },
  { r: 'sport', nom: 'franceinfo sport', url: 'https://www.franceinfo.fr/sports.rss' },
  { r: 'sport', nom: 'Le Monde', url: 'https://www.lemonde.fr/sport/rss_full.xml' },

  { r: 'jeux', nom: 'Gamekult', url: 'https://www.gamekult.com/feed.xml' },
  { r: 'jeux', nom: 'JeuxVideo.com', url: 'https://www.jeuxvideo.com/rss/rss.xml' },
  { r: 'jeux', nom: 'Google Actualités', url: gnews('jeu vidéo (sortie OR "date de sortie" OR annonce) (PS5 OR "Switch 2" OR PC) when:2d') },

  { r: 'cinema', nom: 'AlloCiné', url: 'https://www.allocine.fr/rss/news-cine.xml' },
  { r: 'cinema', nom: 'Télérama', url: 'https://www.telerama.fr/rss/cinema.xml' },
  { r: 'cinema', nom: 'Le Monde', url: 'https://www.lemonde.fr/cinema/rss_full.xml' },
  { r: 'cinema', nom: 'Le Figaro', url: 'https://www.lefigaro.fr/rss/figaro_cinema.xml' },
  { r: 'cinema', nom: 'franceinfo', url: 'https://www.franceinfo.fr/culture/cinema.rss' },
  { r: 'cinema', nom: '20 Minutes', url: 'https://www.20minutes.fr/feeds/rss-cinema.xml' },

  { r: 'trends', nom: "L'ADN", url: 'https://www.ladn.eu/feed/' },
  { r: 'trends', nom: 'Know Your Meme', url: 'https://knowyourmeme.com/newsfeed.rss' },
  { r: 'trends', nom: 'Presse française', url: gnews('(trend OR tendance) TikTok (ados OR collégiens OR virale) when:7d') },
  { r: 'trends', nom: 'Presse US', url: gnews('TikTok trend explained OR "what is" viral meme when:7d', 'en') },
  { r: 'trends', nom: 'Google Trends', url: 'https://trends.google.com/trending/rss?geo=FR' },

  { r: 'positif', nom: 'Positivr', url: 'https://positivr.fr/feed/' },
  { r: 'positif', nom: 'Good News Network', url: 'https://www.goodnewsnetwork.org/feed/' },
  { r: 'positif', nom: 'Positive News', url: gnews('site:positive.news when:7d', 'en') },

  { r: 'savoir', nom: 'Futura', url: 'https://www.futura-sciences.com/rss/actualites.xml' },
  { r: 'savoir', nom: 'Sciences et Avenir', url: 'https://www.sciencesetavenir.fr/rss.xml' },
  { r: 'savoir', nom: 'CNRS Le Journal', url: 'https://lejournal.cnrs.fr/rss' },
];

// Modèles gratuits essayés dans l'ordre (le suivant prend le relais en cas d'erreur).
export const MODELES = ['gemini-3.8-flash', 'gemini-3.6-flash', 'gemini-3.5-flash-lite', 'gemini-3.1-flash-lite'];

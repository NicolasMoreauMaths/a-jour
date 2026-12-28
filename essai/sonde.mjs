import { writeFile, mkdir } from 'node:fs/promises';
const K = process.env.GEMINI_API_KEY.trim(), B = 'https://generativelanguage.googleapis.com/v1beta/'; await mkdir('sortie', { recursive: true });
const cache = s => String(s).replaceAll(K, '***');
const ms = (await (await fetch(B + 'models?pageSize=200', { headers: { 'x-goog-api-key': K } })).json()).models || [];
console.log('MODELES', ms.map(m => m.name.replace('models/', '')).filter(n => /tts|audio/.test(n)).join(', '));
const T = "Bonjour. Nous sommes le lundi 28 décembre. En France. Le Bazar de l'Hôtel de Ville a fermé ses portes à Paris, après 170 ans d'existence.";
for (const m of ['gemini-3.8-flash-tts', 'gemini-3.8-flash-lite-tts', 'gemini-3.1-flash-tts-preview', 'gemini-2.5-flash-preview-tts']) {
  for (const [n, u, b] of [['gen', `models/${m}:generateContent`, { contents: [{ parts: [{ text: T }] }], generationConfig: { responseModalities: ['AUDIO'], speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Sulafat' } } } } }], ['inter', 'interactions', { model: m, input: [{ type: 'user_input', content: [{ type: 'text', text: T }] }], response_format: { type: 'audio' }, generation_config: { speech_config: [{ voice: 'Sulafat' }] } }]]) try {
    const t = Date.now(), r = await fetch(B + u, { method: 'POST', headers: { 'content-type': 'application/json', 'x-goog-api-key': K }, body: JSON.stringify(b), signal: AbortSignal.timeout(120000) }), x = await r.text();
    if (!r.ok) { console.log('VOIX', m, n, r.status, cache(x).replace(/\s+/g, ' ').slice(0, 900)); continue; }
    const o = JSON.parse(x), p = n === 'gen' ? o.candidates?.[0]?.content?.parts?.[0]?.inlineData : (o.steps || o.outputs || []).flatMap(s => s.content || [s]).find(c => c.data);
    console.log('VOIX', m, n, 'OK', p?.mimeType || p?.mime_type, p?.data?.length, Date.now() - t, 'ms');
  } catch (e) { console.log('VOIX', m, n, cache(e.message)); }
}
const UA = { 'user-agent': 'Mozilla/5.0 (compatible; AJour/1.0; lecteur RSS personnel)' };
for (const u of ['https://www.allocine.fr/rss/news-cine.xml', 'https://www.allocine.fr/rss/news.xml', 'http://rss.allocine.fr/ac/cine/cettesemaine', 'https://www.lefigaro.fr/rss/figaro_cinema.xml', 'https://www.telerama.fr/rss/cinema.xml', 'https://www.lemonde.fr/cinema/rss_full.xml', 'https://www.ecranlarge.com/feed', 'https://www.premiere.fr/rss/actu-cinema', 'https://www.franceinfo.fr/culture/cinema.rss', 'https://www.20minutes.fr/feeds/rss-cinema.xml', 'https://www.cineserie.com/feed/', 'https://www.franceinfo.fr/titres.rss', 'https://www.lemonde.fr/rss/une.xml', 'https://www.lefigaro.fr/rss/figaro_actualites.xml', 'https://www.20minutes.fr/feeds/rss-une.xml', 'https://www.france24.com/fr/rss', 'https://www.rfi.fr/fr/rss', 'https://feeds.npr.org/1001/rss.xml', 'https://www.gamekult.com/feed.xml', 'https://www.jeuxvideo.com/rss/rss.xml', 'https://rmcsport.bfmtv.com/rss/football/', 'https://www.sofoot.com/rss', 'https://www.goodnewsnetwork.org/feed/', 'https://knowyourmeme.com/newsfeed.rss', 'https://www.futura-sciences.com/rss/actualites.xml', 'https://www.cbsnews.com/latest/rss/us', 'https://rss.nytimes.com/services/xml/rss/nyt/US.xml']) try {
  const r = await fetch(u, { headers: UA, signal: AbortSignal.timeout(15000) }), x = await r.text(), b = x.match(/<item[\s>][\s\S]*?<\/item>/gi) || [];
  const im = b[0]?.match(/<(media:content|media:thumbnail|enclosure)[^>]*>/gi)?.slice(0, 2).join(' ') || (/<img/.test(b[0]) || /&lt;img/.test(b[0]) ? 'img html' : 'aucune');
  let og = ''; const l = b[0]?.match(/<link>\s*(?:<!\[CDATA\[)?([^<\]]+)/)?.[1]; if (im === 'aucune' && l) { const p = await fetch(l.trim(), { headers: UA, signal: AbortSignal.timeout(12000) }); og = p.status + ' ' + ((await p.text()).match(/<meta[^>]+og:image["'][^>]*>/i)?.[0] || 'sans og').slice(0, 200); }
  console.log('FLUX', r.status, b.length, u, '|', b[0]?.match(/<title>([\s\S]*?)<\/title>/)?.[1].slice(0, 80), '|', im.slice(0, 260), og);
} catch (e) { console.log('FLUX', u, e.message); }
const g = await (await fetch('https://news.google.com/rss?hl=fr&gl=FR&ceid=FR:fr', { headers: UA })).text(), gl = g.match(/<item>[\s\S]*?<link>([^<]+)/)[1], gp = await fetch(gl, { headers: UA }); const gt = await gp.text(); console.log('GOOGLE', gp.status, gp.url.slice(0, 80), gt.match(/<meta[^>]+og:image["'][^>]*>/i)?.[0]?.slice(0, 200));

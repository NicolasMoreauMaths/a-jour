"""Le podcast du matin. Voix Gemini si la cle repond, sinon voix libre Siwis (Piper), sans service payant."""
import base64, datetime, glob, io, json, os, re, sys, time, urllib.error, urllib.request, wave
import numpy as np, soundfile as sf

voix, sortie = sys.argv[1], sys.argv[2]
CLE = os.environ.get('GEMINI_API_KEY', '').strip()
NOM = (re.search(r"VOIX\s*=\s*'(\w+)'", open('robot/reglages.mjs', encoding='utf-8').read()) or [0, 'Sulafat'])[1]
MODELES = ['gemini-3.8-flash-tts', 'gemini-3.8-flash-lite-tts', 'gemini-3.1-flash-tts-preview', 'gemini-2.5-flash-preview-tts']
STYLE = 'calm, warm and natural, like a friendly French morning radio host talking to one listener, unhurried'
jour = json.load(open('data/index.json'))['jours'][0]
ed = json.load(open(f'data/{jour}.json', encoding='utf-8'))
NOMS = {'france': 'En France', 'education': 'Côté éducation', 'monde': 'Dans le monde', 'usa': 'Vu des États-Unis', 'sport': 'Le sport',
        'jeux': 'Les jeux vidéo', 'cinema': 'Au cinéma', 'trends': 'Les trends du moment', 'positif': 'La bonne nouvelle du jour'}
JOURS = 'lundi mardi mercredi jeudi vendredi samedi dimanche'.split()
MOIS = 'janvier février mars avril mai juin juillet août septembre octobre novembre décembre'.split()

def dire(s):
    s = re.sub(r'[«»“”"*_<>\[\]]', ' ', s or '').replace('’', "'")
    s = re.sub(r'\b(\d{1,3})\s?[-–]\s?(\d{1,3})\b', r'\1 à \2', s)          # scores
    s = re.sub(r'(?<=\d)[\s\u00a0\u202f](?=\d{3}\b)', '', s)               # 2 500 -> 2500
    return re.sub(r'\s+', ' ', s).strip()

# Le texte, rubrique par rubrique : [(morceaux a dire, chapitres correspondants ou None)]
a, mo, j = map(int, jour.split('-'))
bonjour = f"Bonjour. Nous sommes le {JOURS[datetime.date(a, mo, j).weekday()]} {'premier' if j == 1 else j} {MOIS[mo - 1]}. {dire(ed.get('mot'))}"
groupes, rub = [[(bonjour, None)]], None
for i in ed['items']:
    if i['r'] == 'savoir': continue          # l'info du soir reste une surprise
    t = f"{dire(i['titre']).rstrip('.')}. {dire(i.get('resume'))} {dire(i.get('cle'))}".strip()
    if i['r'] != rub: rub = i['r']; groupes.append([]); t = f"{NOMS.get(rub, '')}. {t}"
    groupes[-1].append((t, {'cle': i['sources'][0]['lien'] + '|' + i['titre'], 'titre': i['titre'], 'r': i['r']}))
groupes.append([("Tu es à jour. Bonne journée !", {'cle': 'fin', 'titre': 'Tu es à jour', 'r': 'fin'})])

def regroupe(gs, taille=1500):
    """Le gratuit autorise 10 demandes par jour : on dit plusieurs rubriques d'un seul souffle."""
    out = [[]]
    for g in gs:
        if out[-1] and sum(len(t) for t, _ in out[-1]) + sum(len(t) for t, _ in g) > taille * 1.35: out.append([])
        out[-1] = out[-1] + g
        if sum(len(t) for t, _ in out[-1]) >= taille: out.append([])
    return [g for g in out if g]

def gemini(modele, texte):
    """Rend (echantillons, frequence)."""
    if '3.8' in modele:
        url, corps = 'interactions', {'model': modele, 'input': [{'type': 'user_input', 'content': [{'type': 'text', 'text': texte, 'annotations': [{'type': 'speech_metadata', 'style': STYLE}]}]}],
                                      'response_format': {'type': 'audio'}, 'generation_config': {'speech_config': [{'voice': NOM}]}}
    else:
        url, corps = f'models/{modele}:generateContent', {'contents': [{'parts': [{'text': texte}]}], 'generationConfig': {'responseModalities': ['AUDIO'], 'speechConfig': {'voiceConfig': {'prebuiltVoiceConfig': {'voiceName': NOM}}}}}
    q = urllib.request.Request('https://generativelanguage.googleapis.com/v1beta/' + url, json.dumps(corps).encode(), {'content-type': 'application/json', 'x-goog-api-key': CLE})
    r = json.load(urllib.request.urlopen(q, timeout=300))
    if '3.8' in modele: d = next(c['data'] for s in r.get('steps', []) for c in s.get('content', []) if c.get('data'))
    else: d = r['candidates'][0]['content']['parts'][0]['inlineData']['data']
    b = base64.b64decode(d)
    if b[:4] == b'RIFF':
        with wave.open(io.BytesIO(b)) as w: return np.frombuffer(w.readframes(w.getnframes()), '<i2').astype(np.float32) / 32768, w.getframerate()
    return np.frombuffer(b[:len(b) // 2 * 2], '<i2').astype(np.float32) / 32768, 24000

def coupures(son, sr, tailles, noms={}):
    """Ou commence chaque info du groupe : le vrai silence le plus proche de la position attendue."""
    if len(tailles) < 2: return [0.0]
    pas = sr // 50; n = len(son) // pas; e = np.sqrt((son[:n * pas].reshape(n, pas) ** 2).mean(1)); muet = e < max(.004, e.max() * .03)
    sil, k = [], 0
    while k < n:
        if muet[k]:
            f = k
            while f < n and muet[f]: f += 1
            if f - k >= 12: sil.append((k / 50, f / 50))
            k = f
        else: k += 1
    duree, reste, out = len(son) / sr, sum(tailles), [0.0]
    for t in tailles[:-1]:
        but = out[-1] + (duree - out[-1]) * t / reste; reste -= t   # on repart de la coupure précédente : l'erreur ne s'accumule pas
        c = [(min(f - d, 1.6) * 6 - abs(f - but), f) for d, f in sil if f > out[-1] + 2 and abs(f - but) < max(6, duree * .15)]
        f = max(c)[1] if c else but
        if len(out) in noms:   # « Le sport. » est suivi d'une pause : on revient au début du nom de la rubrique
            long = noms[len(out)] / 13 + .7; bon = lambda e: .6 * long < e < long + .5
            if not any(d >= .3 and bon(x - f) for d, x in sil): f = min([x for d, x in sil if d >= .5 and x > out[-1] + 2 and bon(f - x)] + [f])
        out.append(f - .12 if c else f)
    return out

def par_gemini():
    bouts, chap, total, sr, k, dernier = [], [], 0, 24000, 0, 0
    for g in regroupe(groupes):
        texte, essais = '\n\n'.join(t for t, _ in g), 0
        while True:
            time.sleep(max(0, 7 - (time.time() - dernier))); dernier = time.time()
            try:
                son, sr0 = gemini(MODELES[k], texte)
                if len(son) / sr0 < len(texte) / 40 or len(son) / sr0 > len(texte) / 5 + 6: raise ValueError(f'durée anormale : {len(son) / sr0:.0f} s pour {len(texte)} signes')
                assert sr0 == sr; break
            except Exception as e:
                essais += 1; code = getattr(e, 'code', 0); info = e.read().decode('utf-8', 'replace')[:300].replace('\n', ' ') if isinstance(e, urllib.error.HTTPError) else str(e)
                print(f'{MODELES[k]} : {code} {info.replace(CLE, "***")}')
                if essais >= (1 if 'per day' in info else 3): k += 1; essais = 0
                if k >= len(MODELES): return None
                time.sleep(25 if code == 429 and essais else 4)
        fort = float(np.abs(son).max()); son = son / max(.01, fort) * .89
        for t, (_, c) in zip(coupures(son, sr, [len(t) + 14 for t, _ in g], {k: len(n) for k, (t, _) in enumerate(g) for n in NOMS.values() if t.startswith(n + '. ')}), g):
            if c: chap.append({'t': round(total / sr + t, 2), **c})
        bouts += [son, np.zeros(int(sr * .55), np.float32)]; total += len(son) + int(sr * .55)
    print(f'Voix : {NOM}, {MODELES[k]}'); return np.concatenate(bouts), sr, chap, MODELES[k]

def par_siwis():
    import sherpa_onnx
    m = sherpa_onnx.OfflineTtsVitsModelConfig(model=glob.glob(voix + '/*.onnx')[0], tokens=voix + '/tokens.txt', data_dir=voix + '/espeak-ng-data', length_scale=1.04)
    tts = sherpa_onnx.OfflineTts(sherpa_onnx.OfflineTtsConfig(model=sherpa_onnx.OfflineTtsModelConfig(vits=m, num_threads=os.cpu_count() or 2)))
    sr, bouts, total, chap = tts.sample_rate, [], 0, []
    for g in groupes:
        for texte, c in g:
            if c: chap.append({'t': round(total / sr, 2), **c})
            for ph in re.split(r'(?<=[.!?…])\s+', texte):
                if not re.search(r'\w', ph): continue
                x = np.asarray(tts.generate(ph, sid=0, speed=1.0).samples, dtype=np.float32); z = np.zeros(int(sr * .28), np.float32)
                bouts += [x, z]; total += len(x) + len(z)
            z = np.zeros(int(sr * .7), np.float32); bouts.append(z); total += len(z)
    son = np.concatenate(bouts); print('Voix : Siwis (secours)'); return son / max(.01, float(np.abs(son).max())) * .89, sr, chap, 'siwis'

son, sr, chap, modele = (par_gemini() if CLE else None) or par_siwis()
os.makedirs(sortie, exist_ok=True)
for f in glob.glob(sortie + '/*.mp3'): os.remove(f)
sf.write(f'{sortie}/{jour}.mp3', son, sr, format='MP3', subtype='MPEG_LAYER_III')
json.dump({'jour': jour, 'fichier': f'{jour}.mp3', 'duree': round(len(son) / sr), 'voix': modele, 'chapitres': chap}, open(f'{sortie}/brief.json', 'w'), ensure_ascii=False)
print(f'Podcast : {len(son) / sr / 60:.1f} min, {os.path.getsize(f"{sortie}/{jour}.mp3") / 1e6:.1f} Mo')

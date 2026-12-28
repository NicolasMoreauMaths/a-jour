"""Le podcast du matin : lit l'edition du jour avec une voix francaise libre (Piper, voix Siwis), sans aucun service payant."""
import glob, json, os, re, sys
import numpy as np, sherpa_onnx, soundfile as sf

voix, sortie = sys.argv[1], sys.argv[2]
jour = json.load(open('data/index.json'))['jours'][0]
ed = json.load(open(f'data/{jour}.json'))
NOMS = {'france': 'En France', 'education': 'Côté éducation', 'monde': 'Dans le monde', 'usa': 'Vu des États-Unis', 'sport': 'Le sport',
        'jeux': 'Les jeux vidéo', 'trends': 'Les trends du moment', 'positif': 'La bonne nouvelle du jour'}
JOURS = 'lundi mardi mercredi jeudi vendredi samedi dimanche'.split()
MOIS = 'janvier février mars avril mai juin juillet août septembre octobre novembre décembre'.split()

def dire(s):
    s = re.sub(r'[«»“”"*_]', ' ', s or '').replace('’', "'")
    s = re.sub(r'\b(\d{1,3})\s?[-–]\s?(\d{1,3})\b', r'\1 à \2', s)          # scores
    s = re.sub(r'(?<=\d)[\s\u00a0\u202f](?=\d{3}\b)', '', s)               # 2 500 -> 2500
    return re.sub(r'\s+', ' ', s).strip()

m = sherpa_onnx.OfflineTtsVitsModelConfig(model=glob.glob(voix + '/*.onnx')[0], tokens=voix + '/tokens.txt', data_dir=voix + '/espeak-ng-data', length_scale=1.04)
tts = sherpa_onnx.OfflineTts(sherpa_onnx.OfflineTtsConfig(model=sherpa_onnx.OfflineTtsModelConfig(vits=m, num_threads=os.cpu_count() or 2)))
sr, bouts, total, chap = tts.sample_rate, [], 0, []

def ajoute(texte, pause):
    global total
    for ph in re.split(r'(?<=[.!?…])\s+', dire(texte)):
        if not re.search(r'\w', ph): continue
        a = np.asarray(tts.generate(ph, sid=0, speed=1.0).samples, dtype=np.float32)
        bouts.append(a); bouts.append(np.zeros(int(sr * .28), np.float32)); total += len(a) + int(sr * .28)
    bouts.append(np.zeros(int(sr * pause), np.float32)); total += int(sr * pause)

a, mo, j = map(int, jour.split('-'))
import datetime
ajoute(f"Bonjour. Nous sommes le {JOURS[datetime.date(a, mo, j).weekday()]} {'premier' if j == 1 else j} {MOIS[mo - 1]}. {ed.get('mot') or ''}", .6)
rub = None
for i in ed['items']:
    if i['r'] == 'savoir': continue          # l'info du soir reste une surprise
    chap.append({'t': round(total / sr, 2), 'cle': i['sources'][0]['lien'] + '|' + i['titre'], 'titre': i['titre'], 'r': i['r']})
    if i['r'] != rub: rub = i['r']; ajoute(NOMS.get(rub, '') + '.', .25)
    ajoute(i['titre'].rstrip('.') + '.', .2); ajoute(f"{i.get('resume') or ''} {i.get('cle') or ''}", .75)
chap.append({'t': round(total / sr, 2), 'cle': 'fin', 'titre': 'Tu es à jour', 'r': 'fin'})
ajoute("Tu es à jour. Bonne journée !", .3)
son = np.concatenate(bouts); son = son / max(.01, float(np.abs(son).max())) * .89
os.makedirs(sortie, exist_ok=True)
sf.write(f'{sortie}/{jour}.mp3', son, sr, format='MP3', subtype='MPEG_LAYER_III')
json.dump({'jour': jour, 'fichier': f'{jour}.mp3', 'duree': round(len(son) / sr), 'chapitres': chap}, open(f'{sortie}/brief.json', 'w'), ensure_ascii=False)
print(f'Podcast : {len(son) / sr / 60:.1f} min, {os.path.getsize(f"{sortie}/{jour}.mp3") / 1e6:.1f} Mo')

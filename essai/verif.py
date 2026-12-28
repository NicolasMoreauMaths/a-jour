import json, subprocess
from faster_whisper import WhisperModel
b=json.load(open('audio/brief.json')); m=WhisperModel('small',compute_type='int8'); f='audio/'+b['fichier']
for c in b['chapitres']:
    subprocess.run(['ffmpeg','-y','-loglevel','error','-ss',str(c['t']),'-t','7','-i',f,'/tmp/x.wav'])
    print('CHAP',c['t'],'|',c['titre'][:60],'=>',' '.join(s.text for s in m.transcribe('/tmp/x.wav',language='fr')[0])[:110])

import sys, json, soundfile as sf, numpy as np
from kokoro_onnx import Kokoro
d,outdir=sys.argv[1],sys.argv[2]
k=Kokoro(d+'/kokoro-v1.0.onnx', d+'/voices-v1.0.bin')
J=[
 ('narrator_crawl_1','bm_george',0.92,"Things vanish. A legion. A colony. Five aeroplanes on a clear afternoon. We look for a while, and then we write it down as a mystery, and go home to supper."),
 ('narrator_crawl_2','bm_george',0.92,"At dawn on the Texas coast, four people who should have known better strapped themselves to the tallest machine ever built, and pointed it at the dark between the stars."),
 ('narrator_crawl_3','bm_george',0.92,"They did not come back on schedule. This is the story of where they went, and of who was already there, waiting."),
 ('earhart','af_sarah',0.97,"Everything the dark ever swallowed ends up on this shore. Ships. Aeroplanes. A whole Roman legion, very set in their ways. And nobody, not one, has ever got home."),
 ('vonderau','am_onyx',0.97,"Understood. Nobody gets on that ship who has not chosen to."),
 ('slim','am_puck',1.05,"And that, folks, is a textbook landing. Ship is vertical, crew is horizontal, pilot is magnificent."),
 ('dottie','af_nova',1.0,"Nobody talk to Marguerite for a minute. She has had a day."),
 ('doc','bm_lewis',1.08,"Nobody breathe! I have not tested the air."),
 ('tally','am_echo',0.95,"Good morning. You have been unconscious for either nine minutes, or four hundred years. My clock is being unhelpful."),
]
for name,voice,speed,text in J:
    s,sr=k.create(text,voice=voice,speed=speed,lang='en-gb' if voice[0]=='b' else 'en-us'); sf.write(f'{outdir}/{name}.wav',s,sr); print(name,voice,round(len(s)/sr,2),flush=True)

#!/bin/bash
# uso: buildreel.sh <nombre> <salida.mp4>
set -e
V=$(cd "$(dirname "$0")" && pwd);cd "$V/reels/$1"
python3 - <<'P'
import json
t=json.load(open('timeline.json'));fr=t['frames'];L=[]
for i,ts in enumerate(fr):
  d=(fr[i+1]-ts) if i+1<len(fr) else 0.5
  L.append(f"file 'frames/f{i:05d}.jpg'\nduration {max(d,0.001):.4f}")
L.append(f"file 'frames/f{len(fr)-1:05d}.jpg'");open('list.txt','w').write("\n".join(L))
P
ffmpeg -y -loglevel error -f concat -safe 0 -i list.txt -vf "fps=30,format=yuv420p" -c:v libx264 -crf 18 -preset medium silent.mp4
ffprobe -v error -show_entries format=duration -of csv=p=0 silent.mp4 > dur.txt
${PY:-python3} "$V/sfx.py" timeline.json >/dev/null
ffmpeg -y -loglevel error -i silent.mp4 -i sfx.wav -c:v copy -c:a aac -b:a 192k -shortest -movflags +faststart "$2"
echo "$1 $(cat dur.txt)s"

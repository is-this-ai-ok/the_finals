#!/bin/zsh
# Transcribes audio/<id>.* into transcripts/<id>.json (whisper.cpp, segment timestamps).
cd "${0:A:h}"; mkdir -p transcripts wav
PROMPT="THE FINALS coaching. Cashout, cashout station, vault, cash box, third party, wipe, respawn, revive, defib, Light, Medium, Heavy, Appoh, ruby, diamond, rotation, plug, steal, goo, mesh shield, dome shield, RPG, KS-23, gateway, jump pad, zipline, Monaco, Seoul, Skyway, Kyoto, Las Vegas, Nozomi Citadel, Fortune Stadium, SYS$HORIZON."
for f in audio/*(.); do id=${${f:t}%.*}
  [[ -f transcripts/$id.json ]] && continue
  ffmpeg -nostdin -loglevel error -y -i "$f" -ar 16000 -ac 1 wav/$id.wav
  whisper-cli -m ggml-large-v3-turbo-q5_0.bin -f wav/$id.wav -l en -t 8 -oj -of transcripts/$id --prompt "$PROMPT" -np >/dev/null 2>&1 && echo "done $id" || echo "FAIL $id"
  rm -f wav/$id.wav
done

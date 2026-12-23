#!/bin/zsh
cd "${0:A:h}"
[[ -f ggml-large-v3-turbo-q5_0.bin ]] || curl -sSL -o ggml-large-v3-turbo-q5_0.bin https://huggingface.co/ggerganov/whisper.cpp/resolve/main/ggml-large-v3-turbo-q5_0.bin &
cut -f1 index.tsv | xargs -P 4 -I{} yt-dlp -q --no-warnings -f 140/bestaudio -o "audio/%(id)s.%(ext)s" -- {}
wait
ls -la audio ggml-*.bin

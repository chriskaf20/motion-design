#!/usr/bin/env bash
# Technical QC of a delivered master. Usage: tools/qc_final.sh out/<file>.mp4
set -euo pipefail
F="$1"
echo "== container / streams"
ffprobe -v error -show_entries format=duration,bit_rate:stream=codec_name,profile,width,height,r_frame_rate,pix_fmt,nb_frames,sample_rate,channels,bit_rate -of default=nw=1 "$F"
echo "== loudness (EBU R128, true peak)"
ffmpeg -nostats -i "$F" -filter_complex ebur128=peak=true -f null - 2>&1 | grep -A12 "Summary:" | grep -E "I:|LRA:|Peak:"
echo "== black frames (>=0.1 s, pic<0.98)"
ffmpeg -nostats -i "$F" -vf blackdetect=d=0.1:pic_th=0.98 -an -f null - 2>&1 | grep -o "black_start.*" || echo "none"
echo "== frozen stretches (>=0.6 s)"
ffmpeg -nostats -i "$F" -vf freezedetect=n=0.001:d=0.6 -an -f null - 2>&1 | grep -oE "freeze_(start|duration|end): [0-9.]+" | paste - - - || echo "none"

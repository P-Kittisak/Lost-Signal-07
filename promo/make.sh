#!/bin/sh
# Pictures and film: sh promo/make.sh wide|tall|game_th|game_en   (sound first: node promo/sound.mjs [game_th|game_en]; dev server on 5310)
cd "$(dirname "$0")/.." || exit 1
B="${BLENDER_EXE:-/c/Program Files/Blender Foundation/Blender 5.3/blender.exe}"
case "$1" in tall) S="1080 1920" W=sound ;; wide) S="1920 1080" W=sound ;; *) S="1280 720" W="sound_$1" ;; esac
node promo/render.mjs "$1" && "$B" -b --factory-startup -P promo/join.py -- "promo/out/film_$1" "promo/out/$W.wav" "promo/out/$1.mp4" $S | grep -E "DONE|Error"
case "$1" in game_*) mkdir -p public/assets/video && node promo/faststart.mjs "promo/out/$1.mp4" "public/assets/video/${1#game_}.mp4" ;; esac

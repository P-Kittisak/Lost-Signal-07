#!/bin/sh
# Renders pictures, a few at a time. Usage: sh art/run.sh "hall.py body" "player.py ilse" ...
B="/c/Program Files/Blender Foundation/Blender 5.3/blender.exe"
cd "$(dirname "$0")" || exit 1
for job in "$@"; do set -- $job; f=$1; shift; "$B" -b -P "$f" -- "$@" 2>&1 | grep -E "SAVED|Error|error|line [0-9]+" | grep -v "_x2\|_x3\|_check" & n=$((n+1)); [ $((n%3)) = 0 ] && wait; done; wait

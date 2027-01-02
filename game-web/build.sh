#!/usr/bin/env bash
# Builds the browser version of The Fight of Corson into public/games/corson.
# Needs Emscripten. The result is committed, because Vercel does not have the compiler.
# Usage: game-web/build.sh /path/to/C-Plus-Plus-Game-Project
set -euo pipefail
game=$(cd "$1" && pwd)
web=$(cd "$(dirname "$0")" && pwd)
out="$web/../public/games/corson"
tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT
mkdir -p "$out" "$tmp/data"

cp "$game"/*.txt "$tmp/data/"
: > "$tmp/data/highscores.txt"   # no names from the original list
cp "$web/index.html" "$web/corson.js" "$out/"

for file in "$game"/{State,player,gameobjects,terrain,main,Projectiles,soundmanager,settings}.cc "$web/sfml_web.cc"; do
  em++ -std=c++17 -O2 -I"$web" -c "$file" -o "$tmp/$(basename "$file" .cc).o" &
  jobs+=($!)
done
for job in "${jobs[@]}"; do wait "$job"; done

cd "$tmp"
em++ -O2 ./*.o -o game.js -sASYNCIFY -sALLOW_MEMORY_GROWTH=1 -sENVIRONMENT=web --embed-file data@/
cp game.js game.wasm "$out/"
chmod 644 "$out/game.wasm"

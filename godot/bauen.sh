#!/usr/bin/env bash
# Aufruf: GODOT=<pfad> bash godot/bauen.sh <zielordner>
set -euo pipefail
: "${GODOT:?GODOT=<pfad zu Godot> setzen}"
mkdir -p "${1:?Zielordner angeben}"
ziel=$(realpath "$1")
cd "$(dirname "$(realpath "$0")")"

alt=$(sed -n 's/^config\/version="\([0-9]*\)"$/\1/p' project.godot)
n=$((${alt:?config/version fehlt in project.godot} + 1))
setze() { sed -i "s/^config\/version=.*/config\/version=\"$1\"/" project.godot; }
pck=fassung/spiel-$n.pck
# bei Abbruch bleibt der alte Stand stehen
trap 'setze "$alt"; rm -f "$pck"' EXIT
setze "$n"
rm -f "$pck" "$ziel/Ninja-Spiel.exe" "$ziel/Ninja-Spiel.zip"

# Godot meldet Fehler nicht immer im Exit-Code, deshalb jede Ausgabe prüfen
pruefe() { [ -s "$1" ] || { echo "FEHLER: $1 fehlt oder ist leer" >&2; exit 1; }; }
"$GODOT" --headless --path . --import
"$GODOT" --headless --path . --export-pack Windows "$pck"
pruefe "$pck"
"$GODOT" --headless --path . --export-release Windows "$ziel/Ninja-Spiel.exe"
pruefe "$ziel/Ninja-Spiel.exe"
zip -j -q "$ziel/Ninja-Spiel.zip" "$ziel/Ninja-Spiel.exe"
pruefe "$ziel/Ninja-Spiel.zip"

godot=$("$GODOT" --version | cut -d. -f1,2)
sha=$(sha256sum "$pck" | cut -d' ' -f1)
printf '{"nummer": %d, "godot": "%s", "datei": "spiel-%d.pck", "sha256": "%s"}\n' "$n" "$godot" "$n" "$sha" > fassung/fassung.json
pruefe fassung/fassung.json
find fassung -name 'spiel-*.pck' ! -name "spiel-$n.pck" -delete
trap - EXIT
echo "Fassung $n fertig: $ziel/Ninja-Spiel.zip"

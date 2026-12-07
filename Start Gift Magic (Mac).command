#!/bin/bash
# Double-click to start Gift Magic. Serves it on http://localhost:8765 (cameras need this in Safari)
# and opens it in Chrome if installed, otherwise your default browser. Close this window to stop it.
cd "$(dirname "$0")"
PORT=8765
URL="http://localhost:$PORT/gift/index.html"
python3 -m http.server "$PORT" --bind 127.0.0.1 >/dev/null 2>&1 &
SERVER=$!
trap 'kill $SERVER 2>/dev/null' EXIT
sleep 1
if [ -d "/Applications/Google Chrome.app" ]; then open -a "Google Chrome" "$URL"; else open "$URL"; fi
echo "Gift Magic is running at $URL"
echo "Close this window (or press Ctrl+C) to stop it."
wait $SERVER

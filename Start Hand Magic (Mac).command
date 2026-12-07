#!/bin/bash
# Double-click to open Hand Magic in Google Chrome.
cd "$(dirname "$0")"
if [ -d "/Applications/Google Chrome.app" ]; then
  open -a "Google Chrome" "index.html"
else
  open "index.html"
fi

#!/bin/bash
set -euo pipefail
cd "$(dirname "$0")"
ROOT=".."
mkdir -p resources/icons ../builds
cp "$ROOT/index.html" resources/index.html
cp "$ROOT/calm-core.js" resources/calm-core.js
cp "$ROOT/seasonal.js" resources/seasonal.js
if [ ! -d node_modules ]; then npm install --no-audit --no-fund; fi
./node_modules/.bin/neu build --release --embed-resources
cp "dist/OchagwuCalmPC/OchagwuCalmPC-win_x64.exe" "../builds/OchagwuCalmPC.exe"
ls -lh ../builds/OchagwuCalmPC.exe

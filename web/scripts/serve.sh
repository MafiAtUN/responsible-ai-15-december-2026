#!/bin/sh
# Rebuild and restart the local preview on port 4317 (only the preview this script started).
cd "$(dirname "$0")/.." || exit 1
npm run build 2>&1 | grep -E "rror|warn |✔ done" | head -20
PID=$(lsof -ti tcp:4317 -sTCP:LISTEN)
[ -n "$PID" ] && kill $PID && sleep 1
(npx vite preview --port 4317 --strictPort > "${PREVIEW_LOG:-/dev/null}" 2>&1 &)
sleep 2

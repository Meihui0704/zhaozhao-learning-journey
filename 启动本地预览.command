sed: --: No such file or directory
#!/bin/zsh

cd "$(dirname "$0")"

if lsof -nP -iTCP:4173 -sTCP:LISTEN >/dev/null 2>&1; then
  open "http://127.0.0.1:4173/"
  exit 0
fi

open "http://127.0.0.1:4173/"
npm start

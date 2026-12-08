#!/bin/zsh
set -eu
cd -- "${0:A:h}"
runtime="$HOME/.local/share/mira-ollama"
ollama="$runtime/compact/ollama"
node_bin="$HOME/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin/node"
demo_url='http://127.0.0.1:4174/?lang=zh-CN'
if curl -fsS --max-time 2 "$demo_url" 2>/dev/null | grep -Fq 'Local AI demo'; then
  [[ "${1:-}" == --no-open ]] || open "$demo_url"
  exit 0
fi
export OLLAMA_HOST=127.0.0.1:11434 OLLAMA_NO_CLOUD=1 OLLAMA_NOPRUNE=1

ollama_pid=
mira_pid=
cleanup() {
  [[ -z "$mira_pid" ]] || kill "$mira_pid" 2>/dev/null || true
  [[ -z "$ollama_pid" ]] || kill "$ollama_pid" 2>/dev/null || true
}
trap cleanup EXIT
trap 'exit 0' INT TERM

if ! curl -fsS http://127.0.0.1:11434/api/version >/dev/null 2>&1; then
  "$ollama" serve > "$runtime/serve.log" 2>&1 &
  ollama_pid=$!
  for attempt in {1..120}; do
    curl -fsS http://127.0.0.1:11434/api/version >/dev/null 2>&1 && break
    sleep 0.25
  done
fi
if ! "$ollama" show qwen2.5:1.5b >/dev/null 2>&1; then
  "$ollama" pull qwen2.5:1.5b
fi
PORT=4174 "$node_bin" preview.mjs --local-demo &
mira_pid=$!
for attempt in {1..120}; do
  curl -fsS http://127.0.0.1:4174/ >/dev/null 2>&1 && break
  sleep 0.25
done
curl -fsS http://127.0.0.1:4174/ >/dev/null
if [[ "${1:-}" != --no-open ]]; then
  open "$demo_url"
fi
wait "$mira_pid"

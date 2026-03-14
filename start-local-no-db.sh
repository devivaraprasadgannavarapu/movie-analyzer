#!/usr/bin/env bash

set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
LOG_DIR="$ROOT_DIR/.local-run"
mkdir -p "$LOG_DIR"

start_service() {
  local name="$1"
  local workdir="$2"
  local pid_file="$3"
  shift 3

  if [[ -f "$pid_file" ]] && kill -0 "$(cat "$pid_file")" 2>/dev/null; then
    echo "$name is already running with PID $(cat "$pid_file")"
    return
  fi

  (
    cd "$workdir"
    nohup "$@" >"$LOG_DIR/$name.log" 2>&1 &
    echo $! >"$pid_file"
  )

  echo "Started $name with PID $(cat "$pid_file")"
}

if [[ ! -x "$ROOT_DIR/model/myenv/bin/python" ]]; then
  echo "Missing model virtualenv at model/myenv/bin/python"
  echo "Create it with: python3 -m venv model/myenv && model/myenv/bin/pip install -r model/requirements.txt"
  exit 1
fi

if [[ ! -f "$ROOT_DIR/backend/target/movie-review-backend-1.0.0.jar" ]]; then
  echo "Backend jar not found, building it now..."
  (cd "$ROOT_DIR/backend" && mvn -DskipTests package)
fi

start_service \
  "model" \
  "$ROOT_DIR/model" \
  "$LOG_DIR/model.pid" \
  env MODEL_PORT=5000 "$ROOT_DIR/model/myenv/bin/python" app.py

start_service \
  "backend" \
  "$ROOT_DIR/backend" \
  "$LOG_DIR/backend.pid" \
  env \
    SERVER_PORT=8080 \
    MODEL_SERVER_URL=http://127.0.0.1:5000 \
    DB_HOST=127.0.0.1 \
    DB_PORT=5432 \
    APP_DATABASE_ENABLED=false \
    java -jar target/movie-review-backend-1.0.0.jar

start_service \
  "frontend" \
  "$ROOT_DIR/frontend" \
  "$LOG_DIR/frontend.pid" \
  env PORT=3000 BACKEND_API_URL=http://127.0.0.1:8080 node server.js

echo
echo "Frontend: http://localhost:3000"
echo "Backend:  http://localhost:8080"
echo "Model:    http://localhost:5000"
echo "Logs:     $LOG_DIR"

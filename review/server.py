#!/usr/bin/env python3
"""Local review server: serves the review page and stores answer progress as JSON.

Usage:
    python review/server.py [--port 8765] [--host 127.0.0.1]

API:
    GET  /api/progress  -> current progress JSON
    POST /api/progress  -> save progress JSON (whole store, last-write-wins by _savedAt)
"""

from __future__ import annotations

import argparse
import json
import os
import threading
import time
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import urlparse

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
ROOT_DIR = os.path.dirname(BASE_DIR)
DATA_DIR = os.path.join(BASE_DIR, "data")
PROGRESS_FILE = os.path.join(DATA_DIR, "progress.json")
MAX_BODY = 4 * 1024 * 1024
LOCK = threading.Lock()


def default_progress() -> dict:
    return {"_schema": 1, "_savedAt": 0}


def read_progress() -> dict:
    with LOCK:
        try:
            with open(PROGRESS_FILE, "r", encoding="utf-8") as f:
                data = json.load(f)
            return data if isinstance(data, dict) else default_progress()
        except (OSError, ValueError):
            return default_progress()


def write_progress(data: dict) -> None:
    os.makedirs(DATA_DIR, exist_ok=True)
    tmp = PROGRESS_FILE + ".tmp"
    with LOCK:
        with open(tmp, "w", encoding="utf-8") as f:
            json.dump(data, f, ensure_ascii=False, indent=2)
            f.write("\n")
        os.replace(tmp, PROGRESS_FILE)


class ReviewHandler(SimpleHTTPRequestHandler):
    server_version = "OTYReview/1.0"

    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=ROOT_DIR, **kwargs)

    def log_message(self, fmt, *args):  # keep the console fairly quiet
        if str(args[1] if len(args) > 1 else "").startswith(("4", "5")):
            super().log_message(fmt, *args)

    def end_headers(self):
        if self.path.startswith("/api/"):
            self.send_header("Cache-Control", "no-store")
        super().end_headers()

    def _send_json(self, status: int, payload: dict) -> None:
        raw = json.dumps(payload, ensure_ascii=False).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(raw)))
        self.end_headers()
        try:
            self.wfile.write(raw)
        except (BrokenPipeError, ConnectionResetError):
            pass

    def do_GET(self):
        path = urlparse(self.path).path
        if path == "/api/progress":
            self._send_json(200, read_progress())
            return
        if path == "/api/health":
            self._send_json(200, {"ok": True, "file": PROGRESS_FILE, "time": int(time.time() * 1000)})
            return
        if path in ("/", ""):
            self.send_response(302)
            self.send_header("Location", "/review/index.html")
            self.end_headers()
            return
        super().do_GET()

    def do_POST(self):
        path = urlparse(self.path).path
        if path != "/api/progress":
            self._send_json(404, {"ok": False, "error": "not found"})
            return
        try:
            length = int(self.headers.get("Content-Length", "0"))
        except ValueError:
            length = 0
        if length <= 0 or length > MAX_BODY:
            self._send_json(413, {"ok": False, "error": "invalid body size"})
            return
        try:
            body = self.rfile.read(length)
            data = json.loads(body.decode("utf-8"))
        except (UnicodeDecodeError, ValueError):
            self._send_json(400, {"ok": False, "error": "invalid json"})
            return
        if not isinstance(data, dict):
            self._send_json(400, {"ok": False, "error": "body must be a JSON object"})
            return

        incoming_at = int(data.get("_savedAt") or 0)
        current = read_progress()
        current_at = int(current.get("_savedAt") or 0)
        if incoming_at and incoming_at < current_at:
            # A stale tab must not overwrite newer answers from another browser.
            self._send_json(409, {"ok": False, "error": "stale", "progress": current})
            return

        data.setdefault("_schema", 1)
        data["_serverSavedAt"] = int(time.time() * 1000)
        try:
            write_progress(data)
        except OSError as exc:
            self._send_json(500, {"ok": False, "error": str(exc)})
            return
        self._send_json(200, {"ok": True, "savedAt": data.get("_savedAt", 0)})


def main() -> None:
    parser = argparse.ArgumentParser(description="OTY review local server")
    parser.add_argument("--host", default="127.0.0.1")
    parser.add_argument("--port", type=int, default=8765)
    args = parser.parse_args()

    os.makedirs(DATA_DIR, exist_ok=True)
    httpd = ThreadingHTTPServer((args.host, args.port), ReviewHandler)
    print(f"OTY review server: http://{args.host}:{args.port}/review/index.html")
    print(f"Progress JSON:    {PROGRESS_FILE}")
    print("Press Ctrl+C to stop.")
    try:
        httpd.serve_forever()
    except KeyboardInterrupt:
        print("\nStopping...")
    finally:
        httpd.server_close()


if __name__ == "__main__":
    main()

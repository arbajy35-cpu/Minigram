#!/usr/bin/env python3
# MINIGRAM QUICK - QuickEdit style server
import http.server, socketserver, os, time, sys
from pathlib import Path

ROOT = Path("/storage/emulated/0/MINIGRAM1")
PORT = 8080

print(f"\n[MINIGRAM] Starting server: http://localhost:{PORT}")
print(f"[MINIGRAM] Root: {ROOT}")
print(f"[MINIGRAM] Open http://localhost:8080/index.html\n")

class QuickHandler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=ROOT, **kwargs)

    def do_GET(self):
        start = time.time()
        fpath = ROOT / self.path.lstrip('/')
        if fpath.is_dir():
            fpath = fpath / 'index.html'
        
        super().do_GET()
        
        ms = round((time.time() - start) * 1000, 1)
        size = fpath.stat().st_size / 1024 if fpath.exists() else 0
        
        # 50ms se upar slow mark kar dega
        mark = "SLOW" if ms > 50 else "OK  "
        print(f"[{mark}] {self.path:30} {ms:6}ms  {size:6.1f}KB")

    def log_message(self, format, *args): pass # Default logs band

try:
    with socketserver.TCPServer(("", PORT), QuickHandler) as httpd:
        httpd.serve_forever()
except KeyboardInterrupt:
    print("\n[MINIGRAM] Server stopped")

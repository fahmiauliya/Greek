# Receives canvas frames posted from the browser (for the hover demo video) and saves them as files.
# Run: .venv/bin/python -I tools/frame_receiver.py OUT_DIR [port]     (localhost only)
import sys, os
from http.server import HTTPServer, BaseHTTPRequestHandler
from urllib.parse import urlparse, parse_qs
OUT = sys.argv[1]; PORT = int(sys.argv[2]) if len(sys.argv) > 2 else 5201
os.makedirs(OUT, exist_ok=True)
class H(BaseHTTPRequestHandler):
    def _cors(self):
        self.send_header('Access-Control-Allow-Origin', 'http://localhost:5200')
        self.send_header('Access-Control-Allow-Methods', 'POST, OPTIONS')
        self.send_header('Access-Control-Allow-Headers', 'Content-Type')
    def do_OPTIONS(self):
        self.send_response(204); self._cors(); self.end_headers()
    def do_POST(self):
        q = parse_qs(urlparse(self.path).query)
        i = int(q.get('i', ['0'])[0])
        n = int(self.headers.get('Content-Length', 0))
        with open(os.path.join(OUT, 'f%05d.png' % i), 'wb') as f:
            f.write(self.rfile.read(n))
        self.send_response(200); self._cors(); self.end_headers(); self.wfile.write(b'ok')
    def log_message(self, *a): pass
HTTPServer(('127.0.0.1', PORT), H).serve_forever()

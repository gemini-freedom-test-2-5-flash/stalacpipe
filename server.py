#!/usr/bin/env python3
import json
import os
import time
import uuid
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import urlparse

ROOT = Path(__file__).resolve().parent
PUBLIC_DIR = ROOT / 'public'
DATA_FILE = ROOT / 'data' / 'presets.json'
PORT = int(os.environ.get('PORT', '8084'))

DEFAULT_PRESETS = [
    {
        'id': 'luray-1956-cathedral',
        'name': 'Luray 1956 — Cathedral Console',
        'created_at': '2026-12-20T13:20:00Z',
        'cavern': 'luray',
        'listener': {'x': 0.50, 'y': 0.62},
        'mallet': 'rubber',
        'decayTime': 3.6,
        'reflectivity': 0.84,
        'tempo': 96,
        'spatialDelay': True,
        'showReflections': True,
        'viewMode': 'map',
        'roll': 'cathedral',
        'tunings': {},
        'notes': 'Classic 37-stalactite Klann console configuration tuned to Luray Caverns.'
    },
    {
        'id': 'dream-lake-nocturne',
        'name': 'Dream Lake — Velvet Reflections',
        'created_at': '2026-12-20T13:22:00Z',
        'cavern': 'dreamlake',
        'listener': {'x': 0.44, 'y': 0.55},
        'mallet': 'felt',
        'decayTime': 5.1,
        'reflectivity': 0.91,
        'tempo': 78,
        'spatialDelay': True,
        'showReflections': True,
        'viewMode': 'map',
        'roll': 'nocturne',
        'tunings': {},
        'notes': 'Long mirror-pool acoustic decay with soft felt mallet voicing.'
    }
]

def load_presets():
    DATA_FILE.parent.mkdir(parents=True, exist_ok=True)
    if not DATA_FILE.exists():
        DATA_FILE.write_text(json.dumps(DEFAULT_PRESETS, indent=2), encoding='utf-8')
        return list(DEFAULT_PRESETS)
    try:
        data = json.loads(DATA_FILE.read_text(encoding='utf-8'))
        if isinstance(data, list):
            return data
    except Exception:
        pass
    return list(DEFAULT_PRESETS)

def save_presets(items):
    DATA_FILE.parent.mkdir(parents=True, exist_ok=True)
    DATA_FILE.write_text(json.dumps(items, indent=2), encoding='utf-8')

class StalacpipeHandler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(PUBLIC_DIR), **kwargs)

    def _send_json(self, payload, status=200):
        body = json.dumps(payload).encode('utf-8')
        self.send_response(status)
        self.send_header('Content-Type', 'application/json; charset=utf-8')
        self.send_header('Content-Length', str(len(body)))
        self.send_header('Cache-Control', 'no-store')
        self.end_headers()
        self.wfile.write(body)

    def do_GET(self):
        parsed = urlparse(self.path)
        if parsed.path == '/api/health':
            return self._send_json({'ok': True, 'service': 'stalacpipe', 'ts': time.time()})
        if parsed.path == '/api/presets':
            return self._send_json({'presets': load_presets()})
        return super().do_GET()

    def do_POST(self):
        parsed = urlparse(self.path)
        if parsed.path == '/api/presets':
            length = int(self.headers.get('Content-Length', '0'))
            raw = self.rfile.read(length) if length > 0 else b'{}'
            try:
                data = json.loads(raw.decode('utf-8'))
            except Exception:
                return self._send_json({'error': 'Invalid JSON'}, status=400)
            presets = load_presets()
            pid = str(data.get('id') or f'preset-{uuid.uuid4().hex[:8]}')
            item = {
                'id': pid,
                'name': str(data.get('name') or 'Untitled Cavern').strip()[:80] or 'Untitled Cavern',
                'created_at': time.strftime('%Y-%m-%dT%H:%M:%SZ', time.gmtime()),
                'cavern': str(data.get('cavern') or 'luray'),
                'listener': data.get('listener') or {'x': 0.5, 'y': 0.62},
                'mallet': str(data.get('mallet') or 'rubber'),
                'decayTime': float(data.get('decayTime', 3.6)),
                'reflectivity': float(data.get('reflectivity', 0.84)),
                'tempo': int(data.get('tempo', 96)),
                'spatialDelay': bool(data.get('spatialDelay', True)),
                'showReflections': bool(data.get('showReflections', True)),
                'viewMode': str(data.get('viewMode') or 'map'),
                'roll': str(data.get('roll') or 'cathedral'),
                'tunings': data.get('tunings') if isinstance(data.get('tunings'), dict) else {},
                'notes': str(data.get('notes') or '')[:240]
            }
            presets = [p for p in presets if p.get('id') != pid]
            presets.insert(0, item)
            save_presets(presets[:40])
            return self._send_json({'ok': True, 'preset': item}, status=201)
        return self._send_json({'error': 'Not found'}, status=404)

    def do_DELETE(self):
        parsed = urlparse(self.path)
        if parsed.path.startswith('/api/presets/'):
            pid = parsed.path[len('/api/presets/'):].strip('/')
            presets = load_presets()
            new_presets = [p for p in presets if p.get('id') != pid]
            if len(new_presets) == len(presets):
                return self._send_json({'error': 'Not found'}, status=404)
            save_presets(new_presets)
            return self._send_json({'ok': True, 'deleted': pid})
        return self._send_json({'error': 'Not found'}, status=404)

    def log_message(self, fmt, *args):
        pass

if __name__ == '__main__':
    server = ThreadingHTTPServer(('127.0.0.1', PORT), StalacpipeHandler)
    print(f'Stalacpipe server listening on http://127.0.0.1:{PORT}', flush=True)
    server.serve_forever()

from http.server import BaseHTTPRequestHandler,ThreadingHTTPServer
from pathlib import Path
class Preview(BaseHTTPRequestHandler):
    def do_GET(self):
        if self.path.split('?')[0] not in ['/','/index.html']: return self.send_error(404)
        page=Path(__file__).with_name('index.html').read_bytes()
        self.send_response(200)
        self.send_header('Content-Type','text/html; charset=utf-8')
        self.send_header('Cache-Control','no-store')
        self.send_header('Content-Length',str(len(page)))
        self.end_headers()
        self.wfile.write(page)
ThreadingHTTPServer(('127.0.0.1',8384),Preview).serve_forever()

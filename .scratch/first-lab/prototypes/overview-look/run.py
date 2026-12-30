"""PROTOTYPE, throwaway. Run: python .scratch/first-lab/prototypes/overview-look/run.py

Four variants of the overview page, switchable via ?variant=, on one throwaway page.
Downloads the active tables from SSB once (tables.json), then serves the folder.
"""
import functools
import http.server
import pathlib
import sys
import urllib.request
import webbrowser

HERE = pathlib.Path(__file__).parent
DATA = HERE / "tables.json"
URL = "https://data.ssb.no/api/pxwebapi/v2/tables?lang=en&pageSize=10000"
PORT = 8765

if not DATA.exists():
    print("Downloading the active tables from SSB ...")
    with urllib.request.urlopen(URL) as response:
        DATA.write_bytes(response.read())


class Handler(http.server.SimpleHTTPRequestHandler):
    extensions_map = {**http.server.SimpleHTTPRequestHandler.extensions_map, ".js": "text/javascript"}

    def end_headers(self):
        self.send_header("Cache-Control", "no-store")
        super().end_headers()

    def log_message(self, *args):
        pass


handler = functools.partial(Handler, directory=str(HERE))
server = http.server.ThreadingHTTPServer(("127.0.0.1", PORT), handler)
print(f"http://localhost:{PORT}/?variant=A   (Ctrl+C to stop)")
if "--no-browser" not in sys.argv:
    webbrowser.open(f"http://localhost:{PORT}/?variant=A")
try:
    server.serve_forever()
except KeyboardInterrupt:
    pass

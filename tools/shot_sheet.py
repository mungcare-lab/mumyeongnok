import os, sys, subprocess, time, socket
from playwright.sync_api import sync_playwright
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
LIBS = os.path.join(ROOT, 'tools', '.cache', 'libs', 'usr', 'lib', 'x86_64-linux-gnu')
if os.path.isdir(LIBS):
    os.environ['LD_LIBRARY_PATH'] = LIBS + ':' + os.environ.get('LD_LIBRARY_PATH', '')
PORT = 4195
srv = subprocess.Popen([sys.executable, '-m', 'http.server', str(PORT), '--bind', '127.0.0.1', '-d', os.path.join(ROOT, 'dist')], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
time.sleep(1.2)
try:
    with sync_playwright() as p:
        b = p.chromium.launch()
        pg = b.new_page(viewport={'width': 2400, 'height': 1080})
        pg.goto(f'http://127.0.0.1:{PORT}/?sheet=1', wait_until='networkidle')
        pg.wait_for_timeout(1200)
        out = os.path.join(ROOT, 'screenshots', sys.argv[1] if len(sys.argv) > 1 else 'art_sheet_v2.png')
        pg.screenshot(path=out, full_page=True)
        print('saved', out, 'bundle', pg.evaluate("document.querySelector('script[type=module]').src"))
        print('cards', pg.locator('.stage svg').count())
        b.close()
finally:
    srv.terminate()

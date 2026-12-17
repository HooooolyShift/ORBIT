from pathlib import Path
import os, json, shutil, hashlib, zipfile, base64
os.chdir(Path(__file__).parent)
import subprocess
subprocess.run(['node','precompute.cjs'],check=True)
dist=Path("dist")
web=dist/"web"
web.mkdir(exist_ok=True,parents=True)
mods=['"./'+p.stem+'":function(module,require){\n'+p.read_text('utf8')+'\n}' for p in sorted(Path('src').glob('*.js'))]
code="""(()=>{'use strict';const modules={"""+',\n'.join(mods)+"""},cache={};
function require(k){if(!cache[k]){let m=cache[k]={exports:{}}; modules[k](m,require)}return cache[k].exports}
require('./app')})();"""
html=Path('shell.html').read_text('utf8').replace('/*bundle*/',code).replace('/*panels*/',Path('panels.css').read_text('utf8')+Path('shop.css').read_text('utf8'))
(dist/'ORBIT.html').write_text(html,encoding='utf8')
Path("build").mkdir(exist_ok=True)
Path("build/offline.html").write_text(html,encoding='utf8')
manifest=dict(name='ORBIT · 21 点',short_name='ORBIT',display='standalone',start_url='./',scope='./',orientation='landscape',theme_color='#111c26',background_color='#111c26',icons=[dict(src=f'icon{n}.png',sizes=f'{n}x{n}',type='image/png') for n in (192,512)])
(web/'app.webmanifest').write_text(json.dumps(manifest,ensure_ascii=False),encoding='utf8')
html=html.replace('<!--manifest-->','<link rel="icon" href="./icon192.png"><link rel="manifest" href="./app.webmanifest"><link rel="apple-touch-icon" href="./icon192.png">').replace('</body>',"""<script>if('serviceWorker' in navigator)navigator.serviceWorker.register('./sw.js')</script></body>""")
(web/'index.html').write_text(html,encoding='utf8')
sw="""const version='orbit-"""+hashlib.sha256(html.encode()).hexdigest()[:14]+"""';
self.addEventListener('install',e=>e.waitUntil(caches.open(version).then(c=>c.addAll(['./','./index.html','./app.webmanifest','./icon192.png','./icon512.png'])).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('orbit-')&&k!==version).map(k=>caches.delete(k)))).then(()=>clients.claim())));
self.addEventListener('fetch',e=>{if(e.request.method==='GET')e.respondWith(caches.open(version).then(c=>c.match(e.request)).then(r=>r||fetch(e.request)))});
"""
(web/'sw.js').write_text(sw,encoding='utf8')
if not Path('icon512.png').exists():
 from playwright.sync_api import sync_playwright
 with sync_playwright() as p:
  b=p.chromium.launch(executable_path=r'C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe')
  for n in [512,192]:
   page=b.new_page(viewport={'width':n,'height':n})
   page.set_content('<body style="margin:0"><svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg"><rect width="100" height="100" fill="#111c26"/><path fill="#f5eedf" d="M50 13C42 26 20 38 20 56C20 71 38 77 47 65L39 82H61L53 65C62 77 80 71 80 56C80 38 58 26 50 13Z"/><ellipse transform="rotate(-29 50 50)" cx="50" cy="50" rx="44" ry="11" stroke="#ec703f" stroke-width="4" fill="none"/><circle cx="82" cy="27" r="4" fill="#ffbc60"/><path fill="#112432" d="M50 29Q51 45 62 46Q51 48 50 60Q49 48 38 46Q49 45 50 29Z"/></svg>')
   page.screenshot(path=f'icon{n}.png')
  b.close()
for n in (192,512):shutil.copyfile(f'icon{n}.png',web/f'icon{n}.png')
with zipfile.ZipFile(dist/'ORBIT-PWA.zip','w',zipfile.ZIP_DEFLATED) as z:
 for f in web.iterdir():z.write(f,f.name)

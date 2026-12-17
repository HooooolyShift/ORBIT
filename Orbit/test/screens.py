from pathlib import Path
from playwright.sync_api import sync_playwright
from PIL import Image
import os
os.chdir(Path(__file__).resolve().parents[1])
ss=Path('dist/预览图');ss.mkdir(exist_ok=True)
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=r'C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe')
 page=b.new_page(viewport={'width':1600,'height':720},has_touch=True)
 page.set_default_timeout(2200)
 errors=[]
 page.on('pageerror',lambda e:errors.append(str(e)))
 page.goto(Path('dist/ORBIT.html').resolve().as_uri())
 def shot(n):
  page.wait_for_timeout(250)
  page.screenshot(path=ss/(n+'.png'))
  im=Image.open(ss/(n+'.png'));im.thumbnail((1160,870));im.save('build/'+n+'.png')
 def click(t):
  node=page.locator('[data-action="'+t+'"]').last
  node.click(force=True)
  page.wait_for_timeout(220)
  assert not errors,errors
 shot('empty');print(errors,flush=True)
 click('games');click('ddz');shot('landlord');click('games');click('poker');shot('poker')
 click('play');click('settings');shot('setup');click('toggle-dealer');shot('dealer');click('close')
 click('history');click('demo');page.wait_for_timeout(2100);shot('table')
 click('rank-6');click('split');shot('split')
 r=page.locator('[data-action="suit-1"]').bounding_box()
 page.mouse.move(r['x']+30,r['y']+40);page.mouse.down()
 page.mouse.move(870,425,steps=7);shot('arrow');page.mouse.up()
 print(page.evaluate("JSON.parse(localStorage['orbit.v1']).game.hands"))
 click('undo');page.set_viewport_size({'width':1440,'height':1080});page.wait_for_timeout(2200);shot('tablet')
 print(errors);b.close()

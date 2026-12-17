from pathlib import Path
import sys
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
with sync_playwright() as pw:
 browser=pw.chromium.launch(executable_path=r'C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe')
 page=browser.new_page(viewport={'width':1200,'height':630})
 page.set_default_timeout(16000)
 live='--live' in sys.argv
 if not live:
  page.route('https://api.github.com/**',lambda r:r.fulfill(json={'tag_name':'v0.10.0','assets':[{'name':'ORBIT.html'}]},headers={'Access-Control-Allow-Origin':'*'}))
 page.goto((root/'dist/ORBIT.html').as_uri())
 def click(k):
  page.locator('[data-action="'+k+'"]').last.click(force=True);page.wait_for_timeout(300)
 click('settings');click('updates')
 page.wait_for_function("!document.querySelector('.updater .state').textContent.includes('正在检查')")
 msg=page.locator('.updater .state').text_content()
 print(msg)
 if live:
  assert '最新正式版' in msg
  page.screenshot(path=root/'dist/预览图/updates.png')
 else:
  assert 'v0.10.0' in msg
  assert page.locator('.choices a').get_attribute('href')=='https://github.com/HooooolyShift/ORBIT/releases/download/v0.10.0/ORBIT.html'
  page.unroute('https://api.github.com/**')
  page.route('https://api.github.com/**',lambda r:r.abort())
  click('updates')
  assert '离线' in page.locator('.state').text_content()
 browser.close()

from pathlib import Path
from playwright.sync_api import sync_playwright
import json,zipfile
base=Path(__file__).resolve().parents[1]
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=r'C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe')
 page=b.new_page(viewport={'width':1440,'height':720},has_touch=True)
 page.set_default_timeout(3000)
 error=[]
 page.on('pageerror',lambda e:error.append(str(e)))
 page.goto((base/'dist/ORBIT.html').as_uri())
 def tap(k):
  page.locator('[data-action="'+k+'"]').last.tap(force=True);page.wait_for_timeout(215)
  assert not error,error
 def add(rank,i):
  tap('rank-'+rank);tap('split');tap('suit-0');tap('seat-'+str(i))
 def export(n):
  with page.expect_download() as dl:tap('exportLogs')
  path=base/'build'/('log-test-'+str(n)+'.zip')
  dl.value.save_as(path)
  with zipfile.ZipFile(path) as z:
   assert z.testzip()==None
   index=json.loads(z.read('manifest.json'));assert index['count']==n,index
   return [json.loads(z.read(j['file'])) for j in index['games']]
 tap('count-2');tap('start');add('10',0);add('8',0);add('K',1);add('Q',1)
 tap('stop-0');tap('undo');tap('stop-0')
 tap('settings');tap('logs')
 page.locator('[data-result="0"]').select_option('loss')
 tap('close');tap('start')
 add('3',0);tap('history');tap('demo')
 page.reload();tap('settings');tap('logs');tap('manualLogs')
 manual=export(2)
 assert manual[1]['result']=='loss' and manual[1]['events'][5]['action']['reverses']==5
 assert manual[1]['events'][4]['before']['advice']=='HIT'
 assert manual[1]['events'][4]['action']['type']=='stop'
 assert manual[1]['ended']
 tap('alllogs');games=export(3)
 assert games[0]['source']=='demo'
 page.screenshot(path=base/'dist/预览图/logs.png')
 tap('noneLogs');page.locator('[data-row="1"]').check();chosen=export(1)
 assert chosen[0]['id']==manual[0]['id']
 print('PASS archive, reload, results, undo ID, selected/real/all ZIP, CRC and JSON');b.close()

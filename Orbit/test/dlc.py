from pathlib import Path
import json,zipfile
from playwright.sync_api import sync_playwright
base=Path(__file__).resolve().parents[1]
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=r'C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe')
 page=b.new_page(viewport={'width':915,'height':412},has_touch=True,is_mobile=True)
 page.set_default_timeout(6000)
 errors=[]
 page.on('pageerror',lambda e:errors.append(str(e)))
 page.goto((base/'dist/ORBIT.html').as_uri())
 def tap(k):
  page.locator('[data-action="'+k+'"]').last.tap(force=True);page.wait_for_timeout(265)
  assert not errors,errors
  assert 'undefined' not in page.locator('#view').text_content()
 def shot(n):
  page.wait_for_timeout(2100);page.screenshot(path=base/('dist/预览图/'+n+'.png'))
 def game():return page.evaluate('JSON.parse(localStorage["orbit.v1"]).game')
 def add(r,i):
  tap('rank-'+r);tap('split');tap('suit-0');tap('seat-'+str(i))
 tap('settings');tap('plugin-witch');tap('set-midgame-1');tap('start')
 assert game()['phase']=='setup'
 tap('round');page.locator('#round').fill('2');tap('saveRound')
 tap('seat-0');page.locator('#money').fill('12');page.locator('#power').select_option('列王');tap('sync-0')
 assert game()['players'][0]['balances']['main']==12,game()
 tap('complete')
 tap('spells');shot('enchant-phone');tap('spells')
 add('J',0);add('Q',0);add('8',1);add('K',2);add('7',3)
 shot('witch-phone')
 tap('combos');shot('combos-phone');tap('close')
 tap('stop-0')
 for i in [1,2,3]:
  tap('seat-'+str(i));tap('stop-'+str(i))
 tap('round');tap('settle')
 assert game()['phase']=='shop',game()
 def shop(op):
  page.locator('#panel [data-do="'+op+'"]').tap(force=True);page.wait_for_timeout(240)
  assert not errors,errors
 def drag(src,slot):
  tile=page.locator('.palette button').filter(has_text=src).first
  t=tile.bounding_box();dst=page.locator('[data-slot="'+str(slot)+'"]').bounding_box()
  page.mouse.move(t['x']+7,t['y']+5);page.mouse.down()
  page.mouse.move(dst['x']+15,dst['y']+20,steps=9);page.mouse.up();page.wait_for_timeout(300)
  assert not errors,errors
 page.wait_for_timeout(300)
 page.locator('#searchGoods').fill('三位');drag('三位魔王',0)
 shop('group:1');drag('肖像牌包',1);drag('小牌牌包',3);drag('附术牌包',4);drag('黑桃牌包',5)
 shop('group:2');drag('随机变化',2);drag('附术变化',6);drag('花色变化',7);shop('group:1')
 shop('slot:0');shot('shop-phone')
 page.set_viewport_size({'width':1366,'height':900});shot('shop-tablet')
 page.set_viewport_size({'width':915,'height':412})
 shop('buy')
 assert game()['players'][0]['balances']['main']==14,game()
 shop('slot:1');shop('buy')
 assert game()['players'][0]['balances']['main']==13
 for j in [0,1,2]:page.locator('[data-source="'+str(j)+'"]').tap();page.wait_for_timeout(180)
 shot('pack-phone')
 shop('choose')
 assert game()['players'][0]['extras']['upcoming']['library']==[['K',0,0]]
 shop('refresh');assert game()['players'][0]['balances']['main']==13
 page.locator('#refreshFee').fill('2');shop('refresh')
 assert game()['players'][0]['balances']['main']==11
 shop('next');assert game()['round']==3
 for r in ['J','Q']:add(r,0)
 page.set_viewport_size({'width':1440,'height':810})
 shot('witch');tap('combos');shot('combos');tap('close')
 tap('seat-0');shot('sync');tap('close')
 page.set_viewport_size({'width':915,'height':412})
 tap('logs');tap('alllogs');shot('archive-phone')
 with page.expect_download() as dl:tap('exportLogs')
 with zipfile.ZipFile(dl.value.path()) as z:
  log=json.loads(z.read(json.loads(z.read('manifest.json'))['games'][0]['file']))
  assert log['terms']['health']=='萝卜点' and log['events'][-1]['after']['round']==3
  assert log['events'][-1]['before']['presets'][0]['powers']==['列王','三位魔王']
  assert log['events'][-1]['after']['receipts'][0]['cost']==6
  assert log['events'][-1]['after']['receipts'][1]['choice']==2
 tap('close');tap('settings');tap('plugin-base');tap('start')
 assert '萝卜点' not in page.locator('#view').text_content()
 assert not errors,errors
 print('PASS midgame, sync, DLC, round, shop, preset, base reset')
 b.close()

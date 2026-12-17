from pathlib import Path
from playwright.sync_api import sync_playwright
base=Path(__file__).resolve().parents[1]
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=r'C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe')
 page=b.new_page(viewport={'width':1200,'height':620},has_touch=True,is_mobile=True)
 page.set_default_timeout(3000)
 errors=[]
 page.on('pageerror',lambda e:errors.append(str(e)))
 page.goto((base/'dist/ORBIT.html').as_uri())
 def locate(k):return page.locator('[data-action="'+k+'"]').last
 def tap(k,t=285):
  locate(k).tap(force=True);page.wait_for_timeout(t)
  assert not errors,errors
 def shot(n):page.screenshot(path=base/('dist/预览图/'+n+'.png'))
 def game():return page.evaluate('JSON.parse(localStorage["orbit.v1"]).game')
 def position():return page.locator('[data-fan="6"]').evaluate('(n)=>n.transform.baseVal.getItem(0).matrix.f')
 def drag(x,y,dx,dy):
  page.mouse.move(x,y);page.mouse.down();page.mouse.move(x+dx,y+dy,steps=9);page.mouse.up()
 def center(l):
  r=l.bounding_box();return r['x']+r['width']/2,r['y']+r['height']/2
 tap('settings');tap('plugin-witch');tap('start')
 assert '放首牌' in page.locator('#report').text_content()
 assert not game()['hands'][0]
 assert not locate('health-1').count()
 tap('correct');tap('health-1')
 x,y=center(page.locator('.dial'))
 drag(x,y,0,-170);page.wait_for_timeout(230);shot('wheel')
 n=int(page.locator('.dial').get_attribute('aria-valuenow'))
 assert n<10
 page.touchscreen.tap(52,115);page.wait_for_timeout(280)
 assert game()['players'][1]['health']==n,game()
 page.wait_for_timeout(2100);tap('library-0')
 page.locator('#magic').select_option('1')
 page.locator('[data-source="6"]').tap()
 page.locator('#magic').select_option('4')
 page.locator('[data-source="10"]').tap();page.wait_for_timeout(350)
 shot('library');page.locator('[data-do="saveDeck"]').tap()
 page.wait_for_timeout(300)
 assert len(game()['players'][0]['extras']['library'])==2
 y0=position()
 tap('rank-6',20);y1=position();page.wait_for_timeout(260);y2=position()
 assert y2<y1<y0,(y0,y1,y2)
 tap('split');assert page.locator('#suit-fan g[data-action]').count()==4
 page.mouse.click(200,380);page.wait_for_timeout(320)
 assert position()==y0,position()
 # Edge wrap and overshoot must retain 13 distinct card nodes and return to zero offset.
 page.evaluate('window.originalCards=Array.from(document.querySelectorAll("#wheel>[data-fan]"))')
 x,y=center(locate('rank-6'));y=596
 drag(x,y,320,0);page.wait_for_timeout(63)
 moving=page.locator('#wheel [data-action="split"]').get_attribute('transform')
 page.wait_for_timeout(350)
 done=page.locator('#wheel [data-action="split"]').get_attribute('transform')
 assert moving!=done and 'translate(0 ' in done,(moving,done)
 assert page.evaluate('originalCards.every(c=>c.isConnected)')
 tap('split');tap('suit-0');tap('seat-0')
 assert len(game()['hands'][0])==1
 tap('spells')
 x,y=center(locate('spell-4'));xx,yy=center(page.locator('[data-hand]').first)
 drag(x,y,xx-x,yy-y);page.wait_for_timeout(340)
 assert game()['players'][0]['limit']==24,game()
 tap('spells');tap('spell-4');tap('seat-0')
 assert game()['players'][0]['limit']==24
 assert not errors,errors
 print('PASS wheel, snapshot, motion, wrap, manual opening, drag enchant and duplicate protection',y0,y1,y2,moving,done)
 b.close()

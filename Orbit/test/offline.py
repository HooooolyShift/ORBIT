from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from threading import Thread
from functools import partial
from pathlib import Path
from playwright.sync_api import sync_playwright
base=Path(__file__).resolve().parents[1]
srv=ThreadingHTTPServer(('127.0.0.1',0),partial(SimpleHTTPRequestHandler,directory=str(base/'dist/web')))
Thread(target=srv.serve_forever,daemon=True).start()
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=r'C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe')
 ctx=b.new_context(viewport={'width':915,'height':412},has_touch=True,is_mobile=True)
 page=ctx.new_page();page.set_default_timeout(4000)
 errors=[]
 page.on('pageerror',lambda e:errors.append(str(e)))
 page.goto('http://127.0.0.1:'+str(srv.server_port)+'/')
 page.evaluate('navigator.serviceWorker.ready.then(()=>true)')
 page.wait_for_function('!!navigator.serviceWorker.controller')
 def tap(n):
  page.locator('[data-action="'+n+'"]').last.tap(force=True);page.wait_for_timeout(200)
  assert not errors,errors
 def game(): return page.evaluate('JSON.parse(localStorage.getItem("orbit.v1")).game')
 tap('settings');tap('toggle-dealer');tap('set-count-0');tap('start')
 assert game()['cfg']['dealer'] and game()['cfg']['count']==2
 for rank,suit,idx in [('6',1,1),('6',0,0),('K',0,0)]:
  tap('rank-'+rank);tap('split');tap('suit-'+str(suit));tap('seat-'+str(idx))
 assert len(game()['hands'][0])==2,game()
 assert '停牌' in page.locator('#report').text_content()
 tap('seat-1')
 page.locator('#status').select_option('bust')
 page.locator('#money').fill('20');tap('sync-1')
 assert game()['players'][1]['status']=='bust'
 tap('undo');assert game()['players'][1]['status']=='auto'
 prior=game()
 ctx.set_offline(True);srv.shutdown();page.reload()
 assert game()==prior and page.locator('#report').count()==1
 tap('history');tap('demo');tap('stop-0');tap('undo')
 assert game()['cfg']['count']==4 and not game()['stand'][0]
 page.set_viewport_size({'width':1024,'height':768});page.wait_for_timeout(300)
 tap('rank-6');tap('split');assert page.locator('#suit-fan > g').count()==4
 print('PASS touch, rules, items, undo, offline restart, tablet',errors);b.close()

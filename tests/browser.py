import os
from playwright.sync_api import sync_playwright
from pathlib import Path
out=Path.cwd()/'screenshots'
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH'),args=['--no-sandbox','--disable-gpu','--disable-dev-shm-usage'])
 c=b.new_context(viewport={'width':1280,'height':900})
 p=c.new_page()
 def go(page,path):page.goto('http://localhost:5173'+path);page.wait_for_timeout(230)
 def shot(page,name):page.screenshot(path=str(out/(name+'.png')),full_page=True)
 def login(page,id):page.locator('[name=id]').fill(id);page.locator('[name=pw]').fill('demo1234');page.get_by_role('button',name='ログイン',exact=True).click()
 go(p,'/dashboard');assert p.url.endswith('/login');shot(p,'login');login(p,'admin');p.locator('.tables a').first.wait_for();assert p.locator('.tables a').count()==12;shot(p,'dashboard')
 h=c.new_page();h.set_viewport_size({'width':390,'height':844});go(h,'/handy');login(h,'staff');shot(h,'handy')
 h.locator('.tables a').filter(has_text='A07').click();assert h.locator('nav').count()==0;shot(h,'detail')
 h.get_by_text('空席にする',exact=True).click();shot(h,'confirmation');h.get_by_text('いいえ',exact=True).click();assert h.locator('.hero').inner_text().endswith('確認必要')
 h.get_by_text('空席にする',exact=True).click();h.get_by_text('はい',exact=True).click();p.wait_for_function("document.querySelector('a[href$=\"/table/A07\"]').innerText.includes('空席')")
 for path in ['notifications','history','settings','cameras']:
  go(p,'/dashboard/'+path);shot(p,path)
 go(h,'/handy/notifications');h.locator('main button').first.click();assert '/table/A07' in h.url
 go(h,'/dashboard/cameras');assert h.url.endswith('/dashboard');go(h,'/developer/simulation');assert '/developer' not in h.url
 go(h,'/handy/settings');h.get_by_text('ログアウト',exact=True).click();assert h.url.endswith('/login')
 login(h,'dev');go(h,'/developer/simulation');shot(h,'simulation')
 for width,height in [(320,568),(375,667),(390,844),(430,932),(768,1024),(1024,768),(1280,800),(1440,900),(1920,1080)]:
  p.set_viewport_size({'width':width,'height':height});go(p,'/handy' if width<600 else '/dashboard');assert p.evaluate('document.documentElement.scrollWidth <= innerWidth');assert p.locator('.tile').count()==12
  if width < 600:
   assert p.locator('nav a').count() == 4
   assert p.locator('.tile').evaluate_all("tiles => tiles.every(t => t.offsetWidth >= 44 && t.offsetHeight >= 44)")
  if width==768:shot(p,'tablet')
 print('PASS login/logout, route guards, map, cancel, confirm, tab synchronization, notifications, history and nine viewport checks')

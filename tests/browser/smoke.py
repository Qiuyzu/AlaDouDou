import os, pathlib, sys
from playwright.sync_api import sync_playwright
with sync_playwright() as t:
 b=t.chromium.launch(executable_path=os.getenv('CHROME'),args=['--no-sandbox'])
 for x,y in [(390,844),(1366,800),(320,640)]:
  p=b.new_page(viewport={'width':x,'height':y},has_touch=True);p.set_default_timeout(4500);errors=[]
  p.on('pageerror',lambda e:errors.append(str(e)))
  p.goto(sys.argv[1] if len(sys.argv)>1 else 'http://localhost:5173');p.locator('canvas[aria-busy="false"]').wait_for();p.wait_for_timeout(540)
  assert not errors,errors
  def btn(name):return p.get_by_role("button",name=name,exact=True)
  def pix():return p.evaluate("document.querySelector('canvas').toDataURL('image/jpeg',.45).slice(-6000)")
  btn('All Shanghai').click();p.wait_for_timeout(1050)
  before=pix()
  if x>600:
   p.mouse.move(850,420);p.mouse.wheel(0,-210)
  else:
   c=p.context.new_cdp_session(p)
   for typ,d in [('touchStart',24),('touchMove',40),('touchMove',65),('touchMove',75),('touchEnd',0)]:
    c.send('Input.dispatchTouchEvent',dict(type=typ,touchPoints=[dict(x=x//2+a,y=y//2,id=j) for j,a in enumerate([-d,d])] if d else []));p.wait_for_timeout(50)
  p.wait_for_timeout(410);assert pix()!=before
  btn('City centre').click();p.wait_for_timeout(850)
  p.screenshot(path='/tmp/view'+str(x)+'.png')
  btn('Streets only').click();btn('Show art').click()
  q=p.locator('input:visible');q.fill('外滩');p.locator('.item:visible').first.click();p.wait_for_timeout(800)
  p.screenshot(path='/tmp/detail'+str(x)+'.png')
  assert p.locator('h1:visible').inner_text()=='The Bund'
  btn('Save place').click();btn('Add to trip').click();btn('New day').click()
  btn('Explore').click();p.locator('input:visible').fill('Yu Garden');p.locator('.item:visible').first.click()
  btn('Add to trip').click();p.reload();btn('Saved 1').click()
  assert 'Bund' in p.locator('.item:visible').inner_text()
  btn('My trip').click();p.locator('select').select_option('1');assert 'Yu Garden' in p.locator('.item:visible').inner_text()
  assert not errors,errors;print('PASS',x);p.close()

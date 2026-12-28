from playwright.sync_api import sync_playwright
from urllib.parse import urlsplit,parse_qs
with sync_playwright() as p:
 for gl in (True,False):
  b=p.chromium.launch(executable_path='/usr/bin/chromium',args=['--enable-unsafe-swiftshader' if gl else '--disable-webgl'])
  a=b.new_page(viewport={'width':1280,'height':800})
  a.set_default_timeout(8500)
  errors=[]
  a.on('pageerror',lambda e:errors.append(str(e)))
  a.on('response',lambda r:errors.append(r.url) if r.status>=400 else None)
  a.goto('http://127.0.0.1:4173/')
  f=a.frames[1]
  f.wait_for_selector('canvas.loaded')
  assert f.evaluate('innerWidth===1512&&innerHeight===945&&document.querySelectorAll("section").length===6')
  assert f.evaluate("!!document.querySelector('canvas').getContext('webgl2')")==gl
  a.mouse.move(650,380)
  a.mouse.wheel(0,670)
  a.wait_for_timeout(1000)
  assert f.evaluate('scrollY>500 && viewState.p>0.25')
  f.locator('nav a').first.click()
  a.wait_for_timeout(1250)
  assert f.evaluate('viewState.p>0.99')
  f.locator('.logo').first.click()
  a.wait_for_timeout(1300)
  f.locator('#intro .action').click()
  a.wait_for_timeout(1600)
  links=[]
  def intercept(route):
   links.append(route.request.url)
   route.fulfill(status=200,body='OK')
  a.context.route('https://wa.me/**',intercept)
  for i in range(2):
   if i:
    f.locator('.switch button').last.click()
    f.locator('.pair:visible input').first.fill('4.5')
    f.locator('.pair:visible input').last.fill('210')
    f.locator('[name=note]').fill('Тест & +')
   out=f.locator('output').inner_text()
   assert all(x in out for x in (['4,5 м','210 мм','Тест & +'] if i else ['Семей','12','Ø 110 мм']))
   with a.context.expect_page() as popup:f.locator('aside button').click()
   popup.value.wait_for_load_state()
   u=urlsplit(links[-1])
   assert u.path=='/77479879872' and parse_qs(u.query)['text']==[out]
   popup.value.close()
  f.locator('.link').click()
  f.locator('.pair:visible input').first.fill('201')
  assert not f.evaluate('document.forms[0].checkValidity()')
  print('WebGL',gl,'OK',errors,flush=True)
  assert not errors
  b.close()

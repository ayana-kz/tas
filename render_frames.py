from playwright.sync_api import sync_playwright
from pathlib import Path
import base64
with sync_playwright() as p:
 browser=p.chromium.launch(executable_path='/usr/bin/chromium',args=['--enable-unsafe-swiftshader'])
 page=browser.new_page(viewport={'width':1512,'height':945})
 page.goto('http://127.0.0.1:4173/home.html')
 page.wait_for_function("typeof paint==='function'")
 for i in [0,80,*range(1,80)]:
  frame=page.evaluate("""i=>{
   viewState.p=i/80;paint()
   const out=document.createElement('canvas')
   out.width=1140;out.height=843
   out.getContext('2d').drawImage(document.querySelector('canvas'),-372,0)
   return out.toDataURL('image/webp',i==0||i==80?.95:.83).split(',')[1]
  }""",i)
  Path('site/frames/%s.webp'%i).write_bytes(base64.b64decode(frame))
 browser.close()

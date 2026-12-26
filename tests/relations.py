"""Verify each selectable row against its highlighted out-neighbors."""
from pathlib import Path
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
 b=p.chromium.launch(channel="chrome")
 for w in (360,1400):
  page=b.new_page(viewport={'width':w,'height':820})
  err=[]
  page.on('pageerror',lambda e:err.append(str(e)))
  page.goto(Path(__file__).resolve().parents[1].joinpath('index.html').as_uri())
  page.wait_for_selector('.chapter',timeout=5000)
  report=page.evaluate("""()=>{
   let count=0,checked=0
   for(const n of [12,14,24,28,29,30,34,47,49,54,67,68,69,70,71,76]){
    history.replaceState(null,'','#task/5-'+n)
    route()
    document.querySelector('[data-act=solve]').click()
    const panels=Array.from(document.querySelectorAll('.relation-study'))
    if(!panels.length)throw Error('Missing relation '+n)
    for(const el of panels){
     count++
     if(el.scrollWidth>el.clientWidth+1||el.innerHTML.includes('undefined'))throw Error('Invalid diagram '+n)
     for(let i=0;i<el.querySelectorAll('tbody tr').length;i++){
      el.querySelectorAll('button')[i].click()
      const marked=el.querySelectorAll('.selected .bit').length
      if(marked!==el.querySelectorAll('svg path[stroke-width="2.8"]').length)throw Error('Row mismatch '+n)
      el.querySelectorAll('button')[i].click()
      if(el.querySelectorAll('.selected').length)throw Error('Did not reset')
      checked++
     }
    }
   }
   return {count,checked}
  }""")
  print(w,report)
  assert not err,err
  page.close()
 b.close()

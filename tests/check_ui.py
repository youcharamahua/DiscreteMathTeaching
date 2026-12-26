"""离线浏览器回归测试。需要本机已有 Playwright 与 Chrome，不访问外部网页。"""
from pathlib import Path
from playwright.sync_api import sync_playwright
import sys
root=Path(__file__).resolve().parent.parent
def check(page,width):
    errors=[]
    page.on("pageerror",lambda exc:errors.append(str(exc)))
    page.on('request',lambda r:errors.append(r.url) if r.url.startswith('http') else None)
    page.set_default_timeout(6500)
    page.goto((root/'index.html').as_uri())
    page.evaluate("document.fonts.ready")
    page.evaluate("() => {window.scrollTo=()=>{}; Element.prototype.scrollIntoView=()=>{};}")
    fail=page.evaluate("""()=>{
     const fail=[],beyond=(id)=>{
       const w=document.body.scrollWidth;
       if(w>innerWidth+1)fail.push([id,'width',w])
       for(const svg of $$('.question-drawing,.graph svg')){
          if(!svg.clientWidth)continue
          const b=svg.getBBox(),v=svg.viewBox.baseVal
          const diff=Math.max(b.x+b.width-v.width,b.y+b.height-v.height,-b.x,-b.y)
          if(diff>3)fail.push([id,'svg',Math.round(diff)])
       }
     }
     for(const id of ['home','labs','work','terms','formula','saved']){
       history.replaceState(null,'','#'+id);route();beyond(id)
     }
     for(const l of lessons){
       current=l;renderLearn(l);beyond(l.id)
       for(const limit of ['min','max']){
        const sliders=$$('.adjust input')
        for(const t of sliders)t.value=t[limit]
        sliders[0].oninput()
        if(/undefined|NaN/.test($('.graph').innerHTML))fail.push([l.id,'graph'])
        beyond(l.id+limit)
       }
     }
     let large=0, diagrams=0,rows=0
     for(const t of tasks){
        current=t;renderTask(t);reveal(true);beyond(t.id)
        large+=$$('.long-equation').length
        diagrams+=$$('.question-drawing').length;rows+=$$('.relation-study').length
        if(!$('.answer')||$('.answer').hidden||!$('#links a')) fail.push([t.id,'solution'])
     }
     return {fail,large,diagrams,rows,math:errors.length}
    }""")
    print(width,fail,flush=True)
    assert not fail['math'] and not errors, errors
    page.reload()
    page.wait_for_selector('#content')
    def goto(h):
        page.evaluate("h=>{history.replaceState(null,'','#'+h); route()}",h)
    def act(s):
        page.locator('[data-act="'+s+'"]:visible').first.click()
    def close():page.locator('#overlay [data-act=close]').click()
    goto('home')
    if width<=960:
        page.locator('#top .expandmenu').click()
        assert page.locator('.show-side').count()
        page.keyboard.press('Escape')
    page.keyboard.press('Control+k')
    page.locator('#query').fill('14-26')
    page.keyboard.press('Enter')
    page.wait_for_function("current?.id==='14-26'")
    act('step')
    assert page.locator('#solution .step:visible').count()==1
    act('solve')
    page.locator('.answer .question-drawing').click()
    act('in');act('out');close();act('solve')
    assert not page.locator('.step:visible').count()
    act('review');act('finish')
    assert page.evaluate("state.done.includes('14-26')&&!state.review.includes('14-26')")
    goto('learn/3.3')
    correct=page.evaluate('current.quiz[2]')
    page.locator('[data-choice="%d"]'%(1-correct)).click()
    assert page.locator('.bad').count()
    page.locator('[data-choice="%d"]'%correct).click()
    assert page.locator('.good').count()
    act('star');act('note')
    page.locator('#memo').fill('Test $x^2$')
    assert page.locator('#preview .katex').count()
    act('save');act('finish')
    page.reload()
    assert page.evaluate("state.learned.includes('3.3')&&state.stars.includes('#learn/3.3')&&state.notes['#learn/3.3']==='Test $x^2$'")
    act('font');act('theme')
    goto('lab/1.1')
    act('graph-zoom');act('in');close()
    goto('lab/15.1')
    page.locator('.graph [data-set]').first.click()
    assert page.locator('.adjust input').first.input_value()=='1'
    act('reset-lab')
    goto('task/1-6');act('solve')
    if page.locator('.long-equation:visible').count():
        page.locator('.long-equation:visible').first.click()
        assert page.locator('.bigeq').count()
        close()
    act('solve')
    url=page.evaluate("tasks.find(o=>JSON.stringify(o).includes('relation-study')&&JSON.stringify(o).includes('data-r=')).url")
    goto(url[1:]);act('solve')
    page.locator('.relation-study button').first.click()
    assert page.locator('.relation-study .selected').count()
    url=page.evaluate("tasks.find(o=>JSON.stringify(o).includes('binom')).url")
    goto(url[1:]);act('solve')
    page.locator('[data-combo=C]').first.click()
    assert page.evaluate("state.comboC")
    page.locator('[data-combo=brackets]').first.click()
    assert not page.evaluate("errors.length")
    assert not errors,errors
    assert not fail['fail'],fail
    print(width,'interaction ok',flush=True)
with sync_playwright() as pw:
    browser=pw.chromium.launch(channel='chrome',headless=True,args=['--disable-gpu'])
    for width in list(map(int,sys.argv[1:])) or [1420,390]:
        page=browser.new_page(viewport=dict(width=width,height=900),reduced_motion='reduce')
        check(page,width)
        page.close()
    browser.close()

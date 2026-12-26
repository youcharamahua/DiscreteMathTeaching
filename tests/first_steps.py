"""Offline checks for the first lesson, retry links and all guided experiments."""
import sys
from pathlib import Path
from playwright.sync_api import sync_playwright

HOME = (Path(__file__).resolve().parents[1] / 'index.html').as_uri()


def check(page, width):
    errors = []
    page.on('pageerror', lambda error: errors.append(str(error)))
    page.on('request', lambda req: errors.append(req.url) if req.url.startswith('http') else None)
    page.set_default_timeout(6000)
    page.goto(HOME)
    page.evaluate("document.fonts.ready")
    loc = page.locator

    def go(hash_path):
        page.goto(HOME + hash_path)
        page.wait_for_function("path => '#' + active + '/' + current?.id === path", arg=hash_path)

    def action(name):
        loc(f'[data-act="{name}"]:visible').first.click()

    # Wrong answers survive a reload without awarding lesson progress.
    loc('.hero .primary').click()
    page.wait_for_selector('#warmup')
    assert page.url.endswith('#learn/1.1')
    loc('[data-try="1"]').click()
    assert '承诺' in loc('#warmup .feedback').inner_text()
    page.reload()
    assert page.evaluate("state.warmups['1.1']===false&&!state.learned.length")
    loc('.crumb a').first.click()
    loc('.review-link').click()
    loc('#content a[href="#learn/1.1/warmup"]').click()
    loc('[data-try="0"]').click()
    action('load-case')
    assert page.evaluate("document.activeElement.id==='experiment' && state.warmups['1.1']")
    assert '唯一的反例' in loc('.lab-result').inner_text()
    action('graph-zoom')
    loc('.lab-copy [aria-label="选择 11"]').press('Enter')
    assert '确实做到了' in loc('.copy-result').inner_text()
    action('close')
    assert loc('.adjust input').input_value() == '3'
    action('reset-lab')
    assert loc('.case-guide').is_hidden()
    assert loc('.adjust input').input_value() == '2'

    loc('[data-jump="quiz"]:visible').first.click()
    loc('#quiz [data-choice="1"]').click()
    loc('#quiz [data-jump="example"]').click()
    assert page.evaluate("document.activeElement.id==='example'")
    loc('.crumb a').first.click()
    loc('.review-link').click()
    assert not loc('#content a[href="#learn/1.1/warmup"]').count()
    loc('#content a[href="#learn/1.1/quiz"]').click()
    page.wait_for_function("document.activeElement.id==='quiz'")
    loc('#quiz [data-choice="0"]').click()
    action('advance')
    page.wait_for_function("current?.id==='1.2'")
    assert page.evaluate("state.quiz['1.1']&&state.learned.join()==='1.1'")
    loc('.crumb a').first.click()
    page.wait_for_selector('.hero .primary')
    assert loc('.hero .primary').get_attribute('href') == '#learn/1.2'
    assert not loc('.review-link').count()
    action('search')
    for query, expected in [('1.1', '#learn/1.1'), ('1-1', '#task/1-1')]:
        loc('#query').fill(query)
        assert loc('#results a').first.get_attribute('href') == expected
    action('close')

    # Both the full lesson and standalone lab use the same parameters.
    go('#lab/5.2')
    loc('.lab-case summary').click()
    loc('[data-try="1"]').click()
    action('load-case')
    assert '缺 1→3' in loc('.lab-result').inner_text()
    action('graph-zoom')
    loc('.lab-copy [aria-label="切换 1 到 3"]').click()
    assert '所有两步路都有直达边' in loc('.copy-result').inner_text()
    action('close')
    assert loc('.adjust input').input_value() == '38'
    go('#learn/14.1')
    loc('[data-try="1"]').click()
    action('load-case')
    assert loc('.adjust input').input_value() == '3'
    assert '跳过以免成环' in loc('.lab-result').inner_text()
    action('redo-case')
    assert not loc('#warmup button:disabled').count()

    action('theme')
    action('font')
    report = page.evaluate("""() => {
      let count=0
      for(const l of lessons){
        const [prior,,,correct,,values]=FIRST_STEPS[l.id]
        history.replaceState(null,'',l.url)
        route()
        if(prior&&$('.warmup-title a').hash!=='#learn/'+prior)throw Error(l.id+' prior')
        $$('[data-try]')[1-correct].click()
        if(state.warmups[l.id]!==false||!$('.warmup .wrong'))throw Error(l.id+' retry')
        $$('[data-try]')[correct].click()
        $('[data-act=load-case]').click()
        const actual=$$('.adjust input').map(el=>Number(el.value))
        if(actual.join()!==values.join()||$('.case-guide').hidden)throw Error(l.id+' preset')
        if(document.body.scrollWidth>innerWidth+1)throw Error(l.id+' overflow')
        if(/NaN|undefined/.test($('.graph').innerHTML))throw Error(l.id+' diagram')
        count++
      }
      return {count,errors}
    }""")
    assert report == {'count': 67, 'errors': []}, report
    assert not errors, errors
    print(width, 'first lesson, review, zoom and 67 experiments ok', flush=True)


with sync_playwright() as pw:
    browser = pw.chromium.launch(channel='chrome', headless=True, args=['--disable-gpu'])
    for width in list(map(int, sys.argv[1:])) or [1420, 390, 320]:
        tab = browser.new_page(viewport={'width': width, 'height': 820}, reduced_motion='reduce')
        check(tab, width)
        tab.close()
    browser.close()

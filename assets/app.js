'use strict';
const $=sel=>document.querySelector(sel), $$=sel=>[...document.querySelectorAll(sel)]
const names=['','命题逻辑','谓词逻辑','非经典逻辑简介','集合','关系','函数','粗糙集简介','代数系统','半群与群','环与域','格与布尔代数','图的基本概念','欧拉图与哈密顿图','树、二分图和平面图','Petri 网简介']
const counts=names.map((_,n)=>CH[n]?.length||0)
const number=n=>'第'+['','一','二','三','四','五','六','七','八','九','十','十一','十二','十三','十四','十五'][n]+'章'
const no=n=>String(n).padStart(2,'0')
const chText=number
const groups=['全部章节','数理逻辑','集合论','近世代数','图论']
const area=n=>n<4?1:n<8?2:n<12?3:4
const pad=no
const secNo= (n,i)=>n===15?'第十五章':n+'.'+i
const chapters=names.map((_,n)=>n).slice(1,16)
const lessons=Object.entries(CH).flatMap(([n,array])=>array.map((lesson,i)=>({...lesson,id:n+'.'+(i+1),ch:+n,code:secNo(+n,i+1),url:'#learn/'+n+'.'+(i+1)})))
const mainLessons=lessons.filter(l=>l.ch<=15)
const tasks=Object.entries(HW).flatMap(([c,list])=>list.map(t=>({...t,ch:+c,id:c+'-'+t.n,url:'#task/'+c+'-'+t.n})))
const byID=(id)=>lessons.find(s=>s.id===id)
const labs=lessons.filter(l=>LAB[l.id])
const terms=lessons.flatMap(l=>Object.entries(l.terms).map(([term,def])=>({term,def,l})))
const icons=(name,size=19)=>`<svg class="ico" aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round">${GLYPHS[name]||''}</svg>`
const button=(act,ic,title,style='',text=false)=>`<button type="button" title="${title}" aria-label="${title}" data-act="${act}" class="${style}">${icons(ic)}${text?'<span>'+title+'</span>':''}</button>`
const esc=x=>String(x).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
const parser=markdownit({html:false,breaks:true,linkify:false})
const errors=[]
// Let KaTeX parse the arguments, including grouped and nested expressions.
function typeset(expr,displayMode){
 const macros=state.comboC?{'\\binom':'{C_{#1}^{#2}}','\\tbinom':'{\\textstyle C_{#1}^{#2}}','\\dbinom':'{\\displaystyle C_{#1}^{#2}}'}:{}
 return katex.renderToString(expr.trim(),{displayMode,macros,throwOnError:true,trust:false,strict:'ignore',output:'htmlAndMathml'})
}
function combinationPicker(){
 return `<div class="combo-pick" role="group" aria-label="组合数写法">
 <span>组合数</span>
 <button type="button" data-combo="brackets" aria-pressed="${!state.comboC}" aria-label="组合数使用括号写法" title="括号写法，上方为总数，下方为选取数">
 <svg viewBox="0 0 32 30" aria-hidden="true"><path d="M10 3Q2 15 10 27M22 3Q30 15 22 27" fill="none" stroke="currentColor" stroke-width="1.6"/><text x="16" y="12" text-anchor="middle">n</text><text x="16" y="25" text-anchor="middle">k</text></svg></button>
 <button type="button" data-combo="C" aria-pressed="${!!state.comboC}" aria-label="组合数使用 C 写法" title="C 写法，下标为总数，上标为选取数">
 <svg viewBox="0 0 32 30" aria-hidden="true"><text x="3" y="22" font-size="21">C</text><text x="20" y="12">k</text><text x="19" y="26">n</text></svg></button>
 </div>`
}
function setCombination(useC){
 if(!!state.comboC===useC)return
 state.comboC=useC
 persist()
 $$('[data-combo]').forEach(b=>b.setAttribute('aria-pressed',String((b.dataset.combo==='C')===useC)))
 // The original TeX lives in the MathML annotation. Leave inputs and open steps intact.
 for(const node of $$('annotation[encoding="application/x-tex"]')){
  const expr=node.textContent
  if(!/\\[dt]?binom(?![A-Za-z])/.test(expr))continue
  const display=node.closest('.katex-display')
  const old=display||node.closest('.katex')
  const template=document.createElement('template')
  template.innerHTML=typeset(expr,!!display)
  const updated=template.content.firstElementChild
  old.replaceWith(updated)
  if(updated.clientWidth&&updated.scrollWidth>updated.clientWidth+3){
   updated.classList.add('long-equation')
   updated.title='点击放大公式'
  }
 }
 notify(useC?'已切换到 C 写法，n 在下，k 在上':'已切换到括号写法，n 在上，k 在下')
}
function md(x,block=false){
  const math=[]
  const raw=String(x??'').replace(/(\${1,2})([^$]+?)\1/g,(_,token,expr)=>{
    let d=token.length===2, html=''
    try{html=typeset(expr,d)}
    catch(e){errors.push([expr,e.message]);html=`<code class="error">${esc(expr)}</code>`}
    return '∯'+(math.push(html)-1)+'∯'
  })
  const out=block?parser.render(raw):parser.renderInline(raw)
  return out.replace(/∯(\d+)∯/g,(str,i)=>math[i]??str)
}
const prose=(s)=>`<div class="prose">${md(s,true)}</div>`
const pageEnds={"10-2":242,"10-13":243,"11-39":273,"12-14":304,"12-24":305,"13-2":316,"13-3":316,"13-4":316,"13-7":317,"13-8":317,"14-28":336,"15-4":344,"15-12":346}
const taskGroups=Object.keys(HW).map(Number)
const stateKey='discrete-notebook-2e-v1'
let state={learned:[],done:[],review:[],stars:[],notes:{},last:'',quiz:{},warmups:{},layout:'grid',large:false}
try{Object.assign(state,JSON.parse(localStorage.getItem(stateKey)||'{}'))}catch{}
let active='',arg='',current=null,openChapter=0,group=0,taskFilter='all',tagFilter='',termCh=0,flashMode=false,flashIndex=0
const side=$('#sidebar'),topbar=$('#top'),main=$('#content'),overlay=$('#overlay')
let toastTimer
function notify(msg){let el=$('#toast');el.textContent=msg;el.classList.add('on');clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.classList.remove('on'),2400)}
function persist(){try{localStorage.setItem(stateKey,JSON.stringify(state))}catch{notify('浏览器未允许保存，记录仅在本次页面中有效')}}
function toggle(key,x){if(state[key].includes(x))state[key]=state[key].filter(y=>y!==x);else state[key].push(x);persist()}
const dark=()=>document.documentElement.classList.contains('dark')
const learned=()=>mainLessons.filter(l=>state.learned.includes(l.id)).length
const topicLink=(id)=>{let l=byID(id);return l?`<a class="tag" href="${l.url}">${l.code} ${esc(l.title)} ${icons('arrow-up-right',14)}</a>`:''}
const quickLinks=[['home','layout-grid','学习总览'],['work','notebook-pen','课后习题'],['labs','flask-conical','互动实验'],['terms','book-a','公式与术语'],['saved','bookmark','收藏与笔记']]
function sidebar(){
 const percent=Math.round(100*learned()/mainLessons.length)||0, scroll=$('.sidebody')?.scrollTop||0
 const here=active==='formula'?'terms':active==='task'?'work':active==='lab'?'labs':active
 side.innerHTML=`<div class="brand"><a href="#home"><img alt="" src="assets/mark.svg" width="35" height="35">离散手记</a>${button('toggle','panel-left-close','收起侧栏','bare')}</div>
 <div class="sidebody"><nav class="quick">${quickLinks.map(([h,i,t])=>`<a href="#${h}" class="${here===h?'active':''}">${icons(i,19)} ${t} ${h==='work'?'<small>'+tasks.length+'</small>':''}</a>`).join('')}</nav>
 <div class="toc-label">章节目录${button('collapse','list-tree','折叠章节','bare')}</div>
 <nav class="tree">${chapters.map(n=>`<button data-ch="${n}" aria-expanded="${openChapter===n}" class="${active==='learn'&&current?.ch===n?'in':''}"><em>${no(n)}</em><span>${esc(names[n])}</span>${icons('chevron-right',14)}</button>
 ${openChapter===n?`<div class="children">${lessons.filter(l=>l.ch===n).map(l=>`<a class="${l===current?'on':''}" href="${l.url}">${state.learned.includes(l.id)?icons('check',14):'<b></b>'}<span>${l.title}</span></a>`).join('')}</div>`:''}`).join('')}</nav></div>
 <div class="progress"><div><strong>学习进度</strong><b>${percent}%</b></div><meter value="${percent}" min="0" max="100" aria-label="学习进度"></meter><small>已完成 ${learned()} / ${mainLessons.length} 节</small></div>`
 $('.sidebody').scrollTop=scroll
 if(active==='learn')$('.children .on')?.scrollIntoView({block:'nearest'})
 else if(!openChapter)$('.sidebody').scrollTop=0
}
function header(){
 topbar.innerHTML=`${button('toggle','panel-left','切换侧栏','bare expandmenu')}
 <button class="searchbar" data-act="search">${icons('search',18)}<span>搜索知识点、公式或题号</span><kbd>Ctrl K</kbd></button>
 <div class="tools">${combinationPicker()}<button data-act="reader" class="source">${icons('book-open',18)}<span>教材对照</span></button><i></i>
 ${button('theme',dark()?'sun':'moon',dark()?'浅色模式':'深色模式','bare')}
 ${active==='learn'||active==='task'?button('font','a-large-small','切换字号','bare'):''}</div>`
}
function intro(name,desc,extra=''){return `<div class="screen-title"><div><h1>${name}</h1><p>${desc}</p></div>${extra}</div>`}
function chapterCards(){
 return `<div class="cards ${state.layout}">${chapters.filter(n=>!group||area(n)===group).map(n=>{
  let all=mainLessons.filter(l=>l.ch===n), next=all.find(l=>!state.learned.includes(l.id))||all[0],hw=HW[n]?.length, num=all.filter(l=>state.learned.includes(l.id)).length
  return `<a class="chapter" href="#learn/${next?.id||n+'.1'}">${art(n)}<span class="number">${chText(n)}</span>
  <div class="c-info"><strong>${esc(names[n])}</strong><small>${icons('book-open',15)}${counts[n]} 节${all.length>counts[n]?' + 附录':''}${hw?`<i></i>${icons('notebook-pen',14)}${hw} 道习题`:''}${num?`<i></i>已学 ${num} 节`:''}</small></div>
  <span class="enter">${icons('arrow-up-right',18)}</span></a>`
 }).join('')}</div>`
}
function home(){
 let last=byID(state.last),target=last||lessons[0]
 if(last&&state.learned.includes(last.id))target=mainLessons.slice(mainLessons.indexOf(last)+1).find(l=>!state.learned.includes(l.id))||mainLessons.find(l=>!state.learned.includes(l.id))||last
 const reviewCount=lessons.filter(l=>state.quiz[l.id]===false||state.warmups[l.id]===false).length
 main.innerHTML=`<section class="hero">
 <div class="paper"></div><canvas id="bell" aria-label="布尔格图，节点代表子集，沿边向上增加一个元素"></canvas>
 <div class="hero-body"><div class="edition"><b></b> 陈莉、刘晓霞 编著 <i></i> 第 2 版</div>
 <h1>离散数学</h1>
 <p>${last?'接着学 '+target.code+'　'+esc(target.title):'「如果下雨就带伞」，怎样算违约？'}</p>
 <div class="actions"><a class="primary" href="${target.url}">${last?'继续学习':'零基础第一课'} ${icons('arrow-right',18)}</a>
 <button class="outline" data-act="random">${icons('shuffle',17)} 全书抽题</button></div>
 ${reviewCount?`<a class="review-link" href="#saved">${icons('rotate-ccw',15)} ${reviewCount} 节有错题，去重练</a>`:''}</div>
 <button class="change" data-act="surface" title="改变元素个数，看看有多少种选法" aria-label="改变布尔格的元素个数">${icons('rotate-cw',17)}</button></section>
 <section class="collection"><div class="collection-head"><h2>章节导览</h2><div class="layouts">${button('grid','layout-grid','网格视图',state.layout==='grid'?'selected':'')+button('list','list','列表视图',state.layout==='list'?'selected':'')}</div></div>
 <div class="group">${groups.map((s,i)=>`<button data-group="${i}" class="${i===group?'selected':''}">${s}</button>`).join('')}</div>
 <div id="gallery">${chapterCards()}</div></section>
 <a class="extra-link" href="#lab/14.2">${icons("flask-conical",22)}<div><strong>试一试 · 能用两种颜色给环上的顶点着色吗？</strong><small>拖动滑块，让相邻顶点颜色不同，观察奇环与偶环。</small></div>${icons("arrow-right")}</a>
 <div class="credits">配合陈莉、刘晓霞编著《离散数学》第 2 版使用。独立学习笔记，题意经重述，部分题选取小问。<a href="https://github.com/youcharamahua/DiscreteMathTeaching" target="_blank" rel="noopener">GitHub</a></div>`
 surfaceIndex=0
 latticeArt($('#bell'))
}
function crumb(items){
 return `<nav class="crumb"><a href="#home">学习总览</a>${items.map(([url,s])=>icons('chevron-right',14)+(url?`<a href="${url}">${esc(s)}</a>`:`<span>${esc(s)}</span>`)).join('')}</nav>`
}
function handy(l){
 return `<div class="handy"><button data-page="${l.page}" class="plain">${icons('book-open',16)} 教材第 ${l.page}${pageEnds[l.id]?'–'+pageEnds[l.id]:''} 页</button>${button('star','bookmark',state.stars.includes(l.url)?'已收藏':'收藏',state.stars.includes(l.url)?'bare starred':'bare')+button('note','square-pen',state.notes[l.url]?'查看笔记':'写笔记',state.notes[l.url]?'bare starred':'bare')}</div>`
}
function jumpTo(id){
 const section=document.getElementById(id)
 if(!section)return
 section.tabIndex=-1
 section.focus({preventScroll:true})
 section.scrollIntoView({block:'start'})
}
function firstStep(id){
 const [prior,question,options]=FIRST_STEPS[id],prereq=byID(prior)
 return `<section class="warmup" id="warmup" data-id="${id}">
 <div class="warmup-title"><strong>${icons('pencil-line',17)} 先试一题</strong>${prereq?`<a href="${prereq.url}" title="${esc(prereq.title)}">补基础 · ${prereq.code} <span>${esc(prereq.title)}</span>${icons('arrow-up-right',14)}</a>`:''}</div>
 ${prose(question)}
 <div class="warmup-options">${options.map((s,i)=>`<button data-try="${i}" aria-pressed="false"><span>${md(s)}</span></button>`).join('')}</div>
 <div class="feedback" aria-live="polite"></div></section>`
}
function tryStep(b){
 const box=b.closest('.warmup'),id=box.dataset.id
 const [,,,correct,why]=FIRST_STEPS[id],yes=Number(b.dataset.try)===correct
 for(const option of box.querySelectorAll('[data-try]')){
  option.setAttribute('aria-pressed',String(b===option))
  option.classList.toggle('missed',!yes&&b===option)
  option.disabled=yes
 }
 const feedback=box.querySelector('.feedback')
 feedback.innerHTML=`<strong class="${yes?'':'wrong'}">${yes?'答对了':'再选一次'}</strong>${md(why)}
 <div class="row">${button('load-case','flask-conical','用这组条件做实验','outline',true)}
 ${yes?button('redo-case','rotate-ccw','重做','plain',true):''}</div>`
 state.warmups[id]=yes
 persist()
 if(feedback.getBoundingClientRect().bottom>innerHeight-12)feedback.scrollIntoView({block:'nearest'})
}
function labBlock(id){
 const x=LAB[id]
 if(!x)return ''
 return `<section class="lab-box" id="experiment" data-lab="${id}"><div class="lab-title">${icons('flask-conical')} 互动实验 <span>·</span> ${md(x.title)}</div><p>${md(x.intro)}</p>
 <div class="case-guide" hidden></div>
 <div class="graph" title="放大图表"></div>
 <button data-act="graph-zoom" class="graph-zoom plain">${icons('zoom-in',15)} 放大图表</button>
 <div class="adjust">${x.controls.map(([label,min,max,step,start],i)=>`<label><span>${md(label)}<output>${start}</output></span><input type="range" name="param${i}" min="${min}" max="${max}" step="${step}" value="${start}"></label>`).join('')}</div>
 <div class="lab-result" aria-live="polite"></div>
 <div class="lab-buttons">${button('reset-lab','rotate-ccw','重置','plain',true)}
 ${active==='learn'?'<button class="plain" data-jump="s0">回看概念</button><button class="plain" data-jump="example">看例题</button>':''}
 ${x.action?button('run-lab','refresh-cw',x.action,'outline',true):''}</div></section>`
}
function runLab(){
 const el=$('[data-lab]')
 if(!el)return
 const lab=LAB[el.dataset.lab], inputs=$$('.adjust input')
 let seed=1
 function bindChart(container){
  container.querySelectorAll('[data-set]').forEach((node,index)=>{
   function set(e){
    e.stopPropagation()
    const [i,v]=node.dataset.set.split(',')
    inputs[i].value=v
    update()
    container.querySelectorAll('[data-set]')[index]?.focus({preventScroll:true})
   }
   node.onclick=set
   node.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();set(e)}}
  })
 }
 function syncZoom(){
  const copy=overlay.querySelector('.lab-copy')
  if(!overlay.open||!copy)return
  copy.innerHTML=el.querySelector('.graph').innerHTML
  overlay.querySelector('.copy-result').innerHTML=el.querySelector('.lab-result').innerHTML
  bindChart(copy)
  resizeScan()
 }
 function update(){
  const values=inputs.map((t,i)=>{t.previousElementSibling.querySelector('output').value=t.value;return Number(t.value)})
  let [svg,txt]=lab.draw(...values,seed)
  el.querySelector('.graph').innerHTML=`<svg viewBox="0 0 560 240" role="group" aria-label="${esc(lab.title)}" style="font-size:14px;fill:#244542">${svg}</svg>`

  el.querySelector('.lab-result').innerHTML=md(txt,true)
  bindChart(el)
  syncZoom()
 }
 el.querySelector('[data-act="graph-zoom"]').onclick=()=>{
  zoom=1
  pop(`<div class="readbar"><strong>查看图表</strong>${button('out','zoom-out','缩小','bare')+button('in','zoom-in','放大','bare')+closeBtn()}</div>
  <div class="imagewrap chart-zoom lab-copy"></div><div class="copy-result" aria-live="polite"></div>`,'reader crop interactive-zoom')
  syncZoom()
 }
 inputs.forEach(t=>t.oninput=update)
 if(lab.action)el.querySelector('[data-act="run-lab"]').onclick=()=>{seed++;update()}
 el.querySelector('[data-act="reset-lab"]').onclick=()=>{seed=1;el.querySelector('.case-guide').hidden=true;inputs.forEach((t,i)=>t.value=lab.controls[i][4]);update()}
 update()
}
function loadCase(){
 const [,,,,,values,guide]=FIRST_STEPS[current.id]
 const sliders=$$('.adjust input')
 sliders.forEach((input,i)=>input.value=values[i])
 sliders[0].dispatchEvent(new Event('input'))
 const cue=$('.case-guide')
 cue.innerHTML=`<strong>从入门题出发</strong> ${md(guide)}`
 cue.hidden=false
 jumpTo('experiment')
}
function quiz(l,random=false){
 const [q,options]=l.quiz
 return `<section class="quiz" id="${random?'practice-quiz':'quiz'}" data-ref="${l.id}"><div class="subhead">${icons('circle-help',20)} 随堂自测</div>
 ${prose(q)}<div class="choices">${options.map((s,i)=>`<button data-choice="${i}"><b>${'ABCD'[i]}</b><span>${md(s)}</span></button>`).join('')}</div>
 <div class="feedback" aria-live="polite"></div></section>`
}
function quizChoose(b){
 const q=b.closest('.quiz'),l=byID(q.dataset.ref), answer=l.quiz[2],yes=+b.dataset.choice===answer
 q.querySelectorAll('.choices button').forEach(t=>t.classList.remove('bad'))
 b.classList.add(yes?'good':'bad')
 if(yes)q.querySelectorAll('.choices button').forEach(t=>t.disabled=true)
 const next=lessons[lessons.indexOf(l)+1],marked=state.learned.includes(l.id)
 const extra=l.id==='1.1'?'<a class="outline" href="#task/1-4">练一练 · 辨认命题</a>':''
 const action=yes?button('advance','arrow-right',(marked?'':'标记学完，')+(next?'去 '+next.code:'回到总览'),'primary',true)+extra:'<button class="outline" data-jump="example">回看例题</button>'
 const feedback=q.querySelector('.feedback')
 feedback.innerHTML=(yes?'<strong>答对了</strong>':'<strong class="wrong">再想想</strong>')+md(l.quiz[3])+`<div class="row">${overlay.open?'':action}${button('retry','rotate-ccw','重新作答','plain',true)}</div>`
 if(!overlay.open&&feedback.getBoundingClientRect().bottom>innerHeight-12)feedback.scrollIntoView({block:'nearest'})
 state.quiz[l.id]=yes;persist()
}
function smallTask(t){
 return `<a href="${t.url}" class="item"><span class="seq">${t.ch} · ${pad(t.n)}</span><div><strong>${esc(t.title)}</strong><small>${t.tags.map(x=>md(x)).join('　')}</small></div>${state.done.includes(t.id)?icons('circle-check'):state.review.includes(t.id)?icons('rotate-ccw'):icons('chevron-right',17)}</a>`
}
const shortLesson=(l,anchor='')=>`<a class="item" href="${l.url}${anchor}"><b class="seq">${l.code}</b><div>${l.title}<small>${names[l.ch]} · 第 ${l.page} 页</small></div>${icons('chevron-right',17)}</a>`
function pager(arr,cur,task=false){
 let i=arr.indexOf(cur),prev=arr[i-1],next=arr[i+1],done=state[task?'done':'learned'].includes(cur.id)
 return `<div class="pager"><div class="finish"><button class="${done?'outline':'primary'}" data-act="finish">${icons(done?'circle-check':'check')} ${task?(done?'已掌握':'标记已掌握'):(done?'已学完':'标记学完')}</button>${task?button('review','rotate-ccw',state.review.includes(cur.id)?'取消再练':'稍后再练','outline',true):''}</div><div class="directions">
 ${prev?`<a href="${prev.url}">${icons('arrow-left',17)}${task?'上一题':'上一节'}<small>${prev.title}</small></a>`:'<span></span>'}
 ${next?`<a href="${next.url}">${task?'下一题':'下一节'}${icons('arrow-right',17)}<small>${next.title}</small></a>`:'<a href="#home">返回总览</a>'}</div></div>`
}
function renderLearn(l){
 let related=tasks.filter(t=>t.refs.includes(l.id)),parts=l.parts,otherLab=labs.find(x=>x.ch===l.ch)
 let toc=parts.map(([h],i)=>['s'+i,h])
 const labAfter=0
 if(LAB[l.id])toc.splice(labAfter+1,0,['experiment','互动实验'])
 toc.unshift(['warmup','先试一题'])
 toc.push(['example','例题拆解'],['gloss','本节术语'],['quiz','随堂自测'])
 if(related.length)toc.push(['attached','关联习题'])
 main.innerHTML=crumb([[null,chText(l.ch)+(' · '+names[l.ch])],[null,l.title]])+`
 <div class="reading"><article><div class="chapter-meta"><span>${l.code}</span>${handy(l)}</div>
 <h1>${esc(l.title)}</h1><div class="lead">${md(l.lead)}</div>
 ${firstStep(l.id)}
 <nav class="lesson-jumps" aria-label="本节直达"><button data-jump="experiment">做实验</button><button data-jump="example">看例题</button><button data-jump="quiz">做自测</button></nav>
 ${parts.map(([h,x],i)=>`<section class="lesson-block" id="s${i}"><h2>${md(h)}</h2>${prose(x)}</section>${i===labAfter?labBlock(l.id):''}`).join('')}
 <section class="example" id="example"><div class="subhead">${icons('pencil-line')} 例题拆解</div>${prose(l.example)}</section>
 <section class="tip"><div class="subhead">${icons('lightbulb')} 容易忽略的地方</div>${prose(l.tip)}</section>
 <section id="gloss"><h2>本节术语</h2>${Object.entries(l.terms).map(([t,d])=>`<details><summary>${md(t)}${icons('plus',16)}</summary>${prose(d)}</details>`).join('')}</section>
 ${!LAB[l.id]&&otherLab?`<a class="extra-link" href="#lab/${otherLab.id}">${icons('flask-conical')}本章实验 · ${LAB[otherLab.id].title}${icons('arrow-right')}</a>`:''}
 ${quiz(l)}
 ${related.length?`<section id="attached"><h2>关联习题 <small>${related.length}</small></h2>${related.map(smallTask).join('')}</section>`:''}
 ${pager(lessons,l)}</article>
 <aside class="outline-nav"><b>本节导航</b>${toc.map(([id,h])=>`<button data-jump="${id}">${md(h)}</button>`).join('')}${button('note','square-pen','写学习笔记','outline',true)}</aside></div>`
 runLab()

}
const starter=taskGroups.map(i=>HW[i].slice(0,2).map(t=>t.n))
function work(){
 const filtered=tasks.filter(t=>(!Number(arg)||t.ch===Number(arg))&&(taskFilter==='all'||(taskFilter==='starter'?starter[t.ch-1]?.includes(t.n):taskFilter==='todo'?!state.done.includes(t.id):state[taskFilter].includes(t.id)))&&(!tagFilter||t.tags.includes(tagFilter)))
 const select=`<div class="row"><button class="outline" data-act="draw-task">${icons('shuffle')} 抽一题</button><select aria-label="习题状态" id="task-filter">${[['all','全部状态'],['starter','每章热身'],['todo','未掌握'],['done','已掌握'],['review','稍后再练']].map(([x,t])=>`<option value="${x}" ${taskFilter===x?'selected':''}>${t}</option>`).join('')}</select></div>`
 main.innerHTML=intro('课后习题',`已收录 ${tasks.length} 道章末习题，已掌握 ${state.done.length} 题。先试着解题，卡住时逐步打开提示。`,select)+`
 <div class="filters">${[0,...taskGroups].map(i=>`<a href="#work/${i}" class="${i===(+arg||0)?'selected':''}">${i?number(i):'全部'} <small>${i?HW[i]?.length:tasks.length}</small></a>`).join('')}</div>
 ${tagFilter?`<button class="tag" data-act="clear-tag">${md(tagFilter)}${icons('x')}</button>`:''}
 ${filtered.length?taskGroups.map(n=>{
  let q=filtered.filter(t=>t.ch===n)
  return q.length?`<section class="panel"><h2>${number(n)}　${names[n]}</h2>${q.map(smallTask).join('')}</section>`:''
 }).join(''):empty('没有符合当前筛选条件的题目。','work','查看全部习题')}`
 const draw=$('[data-act=draw-task]')
 draw.disabled=!filtered.length
 draw.onclick=()=>goto(filtered[Math.floor(Math.random()*filtered.length)].url)
 $('#task-filter').onchange=e=>{taskFilter=e.target.value;work()}
}
function renderTask(t){
 const answerPage=Number(t.check.match(/4(?:09|1\d|2[0-7])(?=\s*页)/)?.[0])
 const parts=[['从哪里入手',t.idea],['用到的知识和公式',t.law],...t.steps.map((x,i)=>['第 '+(i+1)+' 步',x]),['答案',t.answer],['结果核对',t.check]]
 main.innerHTML=crumb([['#work','课后习题'],['#work/'+t.ch,number(t.ch)],['','第 '+t.n+' 题']])+`
 <div class="reading"><article class="exercise"><div class="chapter-meta"><span>${number(t.ch)} · 第 ${t.n} 题</span>${handy(t)}</div>
 <h1>${esc(t.title)}</h1><div class="tags">${t.tags.map(x=>`<button class="tag" data-tag="${esc(x)}">${md(x)}</button>`).join('')}</div>
 <div class="paperframe"><div class="subhead">题意重述${t.scope?" · "+esc(t.scope):""}</div>${prose(t.question)}${t.promptDiagram||""}</div>
 <div class="row solve"><button class="primary" data-act="step">${icons('lightbulb')} 给我提示</button><button class="outline" data-act="solve">查看完整解答</button></div>
 <div id="solution">${parts.map(([h,v],i)=>`<section hidden class="step ${i===parts.length-2?'answer':i===parts.length-1?'verify':''}"><h3>${h}</h3>${prose(v)}${i===parts.length-2&&t.diagram?t.diagram:""}${i===parts.length-1&&answerPage?`<button class="tag" data-page="${answerPage}">${icons('book-open',16)} 书后对照 · 第 ${answerPage} 页</button>`:''}</section>`).join('')}</div>
 <div id="links"><h2>回到相关知识</h2><div class="tags">${t.refs.map(topicLink).join('')}</div></div>
 ${pager(tasks,t,true)}</article>
 <aside class="outline-nav"><b>${number(t.ch)} · 题号</b><div class="numbers">${HW[t.ch].map(x=>`<a href="#task/${t.ch}-${x.n}" class="${t.n===x.n?'now':state.done.includes(t.ch+'-'+x.n)?'done':''}">${x.n}</a>`).join('')}</div>${button('note','square-pen','写解题笔记','outline',true)}</aside></div>`

}
function reveal(all=false){
 const steps=$$('.step'),first=steps.findIndex(x=>x.hidden)
 if(first===-1){steps.forEach(x=>x.hidden=true);$('#solution').before($('.solve'));$('.solve').scrollIntoView({block:'center'})}
 else{
  if(all||first>=steps.length-2)steps.slice(first).forEach(x=>x.hidden=false)
  else steps[first].hidden=false
  $('#solution').after($('.solve'))
  for(const el of $$('#solution .katex-display, #solution .prose .katex:not(.katex-display>.katex)')){
   if(el.clientWidth&&el.scrollWidth>el.clientWidth+3){el.classList.add('long-equation');el.title='点击放大公式'}
  }
  if(steps[first].getBoundingClientRect().bottom>innerHeight-75)steps[first].scrollIntoView({behavior:'smooth',block:'start'})
 }
 const left=$$('.step[hidden]').length
 $('[data-act="step"]').hidden=!left
 $('[data-act="step"]').innerHTML=icons('lightbulb')+(left===steps.length?'给我提示':left<=2?'查看答案与核对':'展开下一步')
 $('[data-act="solve"]').textContent=left?'查看完整解答':'收起讲解'
}
const empty=(s,h='home',b='返回总览')=>`<div class="empty">${icons('notebook-text',34)}<p>${s}</p><a class="outline" href="#${h}">${b} ${icons('arrow-right')}</a></div>`
function labHome(){
 main.innerHTML=intro('互动实验',`${labs.length} 个可以动手的数学实验。先预测，再调参数，看看直觉准不准。`)+
 chapters.map(n=>{
  let rows=labs.filter(l=>l.ch===n)
  return !rows.length?'':`<section class="panel lab-chapter">${art(n)}<div><h2>${chText(n)} ${names[n]}</h2>
  ${rows.map(l=>`<a href="#lab/${l.id}" class="item"><span class="seq">${l.code}</span><div>${md(LAB[l.id].title)}</div>${icons('play',16)}</a>`).join('')}</div></section>`
 }).join('')
}
function labPage(l){
 const next=labs[(labs.indexOf(l)+1)%labs.length]
 main.innerHTML=crumb([['#labs','互动实验'],['',l.code+' '+l.title]])+`<div class="medium">
 <details class="lab-case"><summary>不知道看哪里？先试一道入门题 ${icons('plus',16)}</summary>${firstStep(l.id)}</details>
 ${labBlock(l.id)}
 <div class="directions"><a href="${l.url}">${icons('book-open')} 回到讲义<small>${l.title}</small></a><a href="#lab/${next.id}">下一个实验 ${icons('arrow-right')}<small>${md(LAB[next.id].title)}</small></a></div></div>`
 runLab()
}
function termsHome(){
 main.innerHTML=intro('公式与术语',`${terms.length} 条分节释义。可以按章节筛选，也可以遮住解释，用卡片回想定义。`,button('flash',flashMode?'list':'layers',flashMode?'列表阅读':'记忆卡片','outline',true))+`
 <div class="modes"><a class="on" href="#terms">术语词典</a><a href="#formula">公式速览</a></div>
 <div class="term-tools"><label>${icons('search')}<input id="term-q" type="search" placeholder="输入术语或定义" aria-label="搜索术语"></label><select id="term-ch" aria-label="按章节筛选"><option value="0">全书</option>${chapters.map(n=>`<option value="${n}" ${termCh===n?'selected':''}>${chText(n)}</option>`).join('')}</select></div><div id="definitions"></div>`
 $('#term-ch').onchange=e=>{termCh=+e.target.value;flashIndex=0;termResults()}
 $('#term-q').oninput=()=>{flashIndex=0;termResults()}
 termResults()
}
const norm=s=>s.toLowerCase().replace(/\s+/g,'')
function termResults(){
 const list=terms.filter(t=>(!termCh||termCh===t.l.ch)&&norm(t.term+t.def).includes(norm($('#term-q').value)))
 const panel=$('#definitions')
 if(!list.length){panel.innerHTML=empty('没有匹配的术语，请换个词或章节再试。');return}
 if(flashMode){
  flashIndex=(flashIndex+list.length)%list.length
  const {term,def,l}=list[flashIndex]
  panel.innerHTML=`<div class="panel flash"><small>${flashIndex+1} / ${list.length}</small><h2>${md(term)}</h2><button class="primary" data-act="flip">查看释义</button><div hidden class="definition">${prose(def)}${topicLink(l.id)}</div></div><div class="row center">${button('prev-card','arrow-left','上一张','outline',true)}${button('mix-card','shuffle','随机','outline',true)}${button('next-card','arrow-right','下一张','outline',true)}</div>`
 }else panel.innerHTML=`<div class="panel terms">${list.map(({term,def,l})=>`<details><summary>${md(term)}<small>${l.code} · ${l.title}</small>${icons('plus',17)}</summary><div class="def" data-idx="${terms.findIndex(z=>z.l===l&&z.term===term)}"></div></details>`).join('')}</div>`
 $$('.terms details').forEach(t=>t.ontoggle=()=>{
  let p=t.querySelector('.def'),d=terms[p.dataset.idx];if(t.open&&!p.innerHTML)p.innerHTML=prose(d.def)+topicLink(d.l.id)
 })
}
function saved(){
 let list=[...lessons,...tasks].filter(x=>state.stars.includes(x.url)||state.notes[x.url])
 let mistakes=lessons.filter(l=>state.quiz[l.id]===false),missed=lessons.filter(l=>state.warmups[l.id]===false)
 main.innerHTML=intro('收藏与笔记','记录保存在当前浏览器。选错的题会列在这里，重新答对后移出。')+
 (missed.length?`<section class="panel"><h2>待复习的入门题</h2>${missed.map(l=>shortLesson(l,'/warmup')).join('')}</section>`:'')+
 (mistakes.length?`<section class="panel"><h2>待复习的随堂自测</h2>${mistakes.map(l=>shortLesson(l,'/quiz')).join('')}</section>`:'')+
 (list.length?list.map(x=>`<section class="panel saved">${x.n?smallTask(x):shortLesson(x)}${state.notes[x.url]?prose(state.notes[x.url]):''}${state.stars.includes(x.url)?'<small>已收藏</small>':''}</section>`).join(''):empty('在讲义或习题里点收藏图标，或者写下你的第一篇笔记。','learn/1.1','阅读讲义'))
}
const searchItems=[
 ...lessons.map(l=>[l.url,l.code+' '+l.title,names[l.ch],l.lead+JSON.stringify(l.parts)+JSON.stringify(l.models||[])+l.example+FIRST_STEPS[l.id][1],'book-open']),
 ...tasks.map(t=>[t.url,number(t.ch)+' 第'+t.n+'题 · '+t.title,t.tags.join('、'),t.id+' '+t.ch+'.'+t.n+' '+t.law+t.idea+t.question+t.answer,'notebook-pen']),
 ...FORMULAS.map(([id,name,eq,use],i)=>['#formula/'+i,name,'公式 · '+id+' '+byID(id).title,eq+use,'sigma']),
 ...terms.map((t,i)=>[t.l.url+'/t'+i,t.term,t.l.code+' '+t.l.title,t.def,'book-a']),
 ...labs.map(l=>['#lab/'+l.id,LAB[l.id].title,'实验 · '+l.title,LAB[l.id].intro,'flask-conical'])
]
function searchResult(){
 let value=norm($('#query').value),list=$('#results')
 let hit=searchItems.map(([url,title,desc,text,ic])=>{
  const label=norm(title)
  let score=!value?Number(!url.startsWith('#learn')):label===value?10:label.includes(value)?8:norm(desc).includes(value)?5:norm(text).includes(value)?2:0
  if(url.startsWith('#task')&&[url.slice(6),url.slice(6).replace('-','.'),'第'+url.split('-')[1]+'题',url.split('-')[1]].includes(value))score=11
  if(url==='#learn/'+value)score=12
  return {score,html:()=>`<a class="item" href="${url}">${icons(ic)}<div>${md(title)}<small>${md(desc)}</small></div>${icons('arrow-up-right',16)}</a>`}
 }).filter(x=>x.score).sort((a,b)=>b.score-a.score)
 list.innerHTML=value?(hit.length?`<small>找到 ${hit.length} 条${hit.length>60?'，显示前 60 条':''}</small>`+hit.slice(0,60).map(x=>x.html()).join(''):'<p>没找到相关内容。可以试试“等价关系”或“3-1”。</p>'):'<small>快速前往</small>'+['等价关系','哈密顿图','德摩根','第一章 第1题','3-1','理想'].map(x=>`<button class="tag" data-query="${x}">${x}</button>`).join('')
}
function pop(html,mode='normal'){
 overlay.className=mode;overlay.innerHTML=html
 if(!overlay.open)overlay.showModal()
 overlay.scrollTop=0
}
const closeBtn=()=>button('close','x','关闭','bare')
function search(){
 pop(`<div class="searchline">${icons('search',21)}<input type="search" id="query" placeholder="搜概念、章节 3.1 或习题 3-1" aria-label="全站搜索">${closeBtn()}</div><div id="results"></div>`,'searchbox')
 $('#query').focus();$('#query').oninput=searchResult;searchResult()
}
let readerPage=1,zoom=1,bookURL='',offset=8
function reader(p=1){
 readerPage=Math.min(359,Math.max(1,Math.floor(+p||1)))
 pop(`<div class="dialog-title"><strong>教材对照 · 第 ${readerPage} 页</strong>${closeBtn()}</div>
 <div class="prose"><p>请翻到纸质书第 ${readerPage} 页，或选择你有权使用的第 2 版 PDF。文件仅在当前浏览器中打开，刷新后需重新选择。</p>
 <input type="file" id="bookfile" accept="application/pdf,.pdf">
 <p><label>正文第 1 页在 PDF 中的序号 <input id="offset" type="number" min="1" max="999" value="${offset+1}"></label></p></div>
 <a class="primary" id="booklink" target="_blank" rel="noopener" hidden>打开对应页</a>`)
 function refresh(){
   offset=Math.min(998,Math.max(0,Math.floor( Number($('#offset').value)||1)-1))
   const link=$('#booklink')
   link.hidden=!bookURL
   link.href=bookURL+'#page='+(readerPage+offset)
   link.textContent='打开 PDF 第 '+(readerPage+offset)+' 页'
 }
 $('#bookfile').onchange=e=>{
   const file=e.target.files[0]
   if(!file)return
   if(bookURL)URL.revokeObjectURL(bookURL)
   bookURL=URL.createObjectURL(file)
   refresh()
 }
 $('#offset').oninput=refresh
 refresh()
}
function resizeScan(){
 const el=$('.imagewrap img,.imagewrap svg')
 el.style.width=el.tagName==='svg'?`max(${100*zoom}%,${520*zoom}px)`:Math.round(100*zoom)+'%'
}
function note(){
 pop(`<div class="dialog-title"><strong>${icons('square-pen')} ${esc(current.title)}</strong>${closeBtn()}</div><textarea placeholder="记录你的想法，支持 Markdown 和 $公式$" id="memo" aria-label="学习笔记"></textarea><div id="preview"></div><div class="footnote"><small>笔记保存在本浏览器</small><button class="primary" data-act="save">保存笔记</button></div>`)
 let t=$('#memo');t.value=state.notes[current.url]||''
 t.oninput=()=>$('#preview').innerHTML=prose(t.value)
 t.oninput();t.focus()
}
function formulaHome(){
  const item=FORMULAS[Number(arg)], currentCh=item?byID(item[0]).ch:0
  main.innerHTML=intro('公式与术语',`${FORMULAS.length} 条常用公式，先看使用条件，再回到教材对应的小节。`)+
   `<div class="modes"><a href="#terms">术语词典</a><a class="on" href="#formula">公式速览</a></div>
   <div class="term-tools"><label>${icons('search')}<input id="form-q" type="search" placeholder="查公式、题型或适用条件" aria-label="搜索公式"></label>
   <select id="form-ch" aria-label="按章节筛选"><option value="0">全书</option>${chapters.map(n=>`<option value="${n}" ${currentCh===n?'selected':''}>${chText(n)}</option>`).join('')}</select></div><div class="form-list"></div>`
  function render(){
    const q=norm($('#form-q').value),n=Number($('#form-ch').value)
    $('.form-list').innerHTML=FORMULAS.map(([id,name,eq,use],i)=>{
      const l=byID(id)
      if((n&&l.ch!==n)||!norm([id,name,eq,use,l.title].join(' ')).includes(q))return ''
      return `<section class="panel form-row" id="f-${i}"><h2>${esc(name)}</h2>${md('$$'+eq+'$$')}<p>${md(use)}</p>${topicLink(id)}</section>`
    }).join('')||empty('没有匹配的公式。可换个关键词或章节再试。')
  }
  render()
  $('#form-q').oninput=render
  $('#form-ch').onchange=render
}
let recentQuiz=''
function randomQuiz(){
 const pool=mainLessons.filter(l=>l.id!==recentQuiz)
 const l=pool[Math.floor(Math.random()*pool.length)];recentQuiz=l.id
 pop(`<div class="dialog-title"><strong>随机练习 · ${chText(l.ch)}</strong>${closeBtn()}</div>${quiz(l,true)}<div class="footnote">${topicLink(l.id)}${button('random','shuffle','换一道','plain',true)}</div>`,'random')
}
function route(){
 if(overlay.open)overlay.close()
 document.body.classList.remove('show-side')
 ;[active,arg]=location.hash.slice(1).split('/')
 active=active||'home';current=null
 if(active==='learn'||active==='lab')current=byID(arg)
 if(active==='task')current=tasks.find(t=>t.id===arg)
 if((!current&&['learn','lab','task'].includes(active))||(active==='lab'&&!LAB[arg]))active='home'
 if(active==='learn'){
  openChapter=current.ch
  if(current.ch!==16){state.last=current.id;persist()}
 }else openChapter=0
 document.body.classList.toggle('large',state.large)
 header();sidebar()
 switch(active){
 case 'learn':renderLearn(current);break
 case 'work':work();break
 case 'task':renderTask(current);break
 case 'terms':termsHome();break
 case 'formula':formulaHome();break
 case 'saved':saved();break
 case 'lab':labPage(current);break
 case 'labs':labHome();break
 default:home()
 }
 main.focus({preventScroll:true});window.scrollTo(0,0)
 if(active==='learn'||active==='task'){
   const where=location.hash
   document.fonts.ready.then(()=>{
    if(location.hash!==where)return
    for(const el of main.querySelectorAll('.katex-display,.prose .katex:not(.katex-display>.katex)')){
     if(el.clientWidth>0&&el.scrollWidth>el.clientWidth+3){
       el.classList.add('long-equation');el.title='点击放大公式'
     }
    }
   })
 }
 if(active==='formula'&&arg!==undefined)$('#f-'+Number(arg))?.scrollIntoView({block:'center'})
 const fragment=location.hash.split('/')[2]
 if(active==='learn'&&['quiz','warmup','experiment','example'].includes(fragment))jumpTo(fragment)
 if(active==='learn'&&fragment?.startsWith('t')){
  const t=terms[Number(fragment.slice(1))]
  if(t?.l===current){
   const el=$$('#gloss details')[Object.keys(current.terms).indexOf(t.term)]
   if(el){el.open=true;el.scrollIntoView({block:'center'})}
  }
 }
 document.title=(current?.title||(active==='formula'?'公式速览':'')||quickLinks.find(x=>x[0]===active)?.[2]||'离散数学')+' · 离散手记'
}
function goto(url){
 if(url===location.hash)route()
 else location.hash=url
}
let surfaceIndex=0
const surfaceValues=[4,5,6,7,3]
function click(e){
 const b=e.target.closest('button,a')
 if(!b){
  const diagram=e.target.closest('.question-drawing')
  if(diagram&&!overlay.open){
    pop('<div class="readbar"><strong>查看题图</strong>'+button('out','zoom-out','缩小','bare')+button('in','zoom-in','放大','bare')+closeBtn()+'</div><div class="imagewrap chart-zoom">'+diagram.outerHTML+'</div>','reader crop')
    zoom=1;resizeScan();return
  }
  const eq=e.target.closest('.long-equation')
  if(eq&&!overlay.open){
   pop(`<div class="dialog-title"><strong>查看公式</strong>${closeBtn()}</div><div class="bigeq">${eq.outerHTML}</div>`,'mathzoom')
   return
  }
  if(e.target.closest('.graph'))$('[data-act=graph-zoom]').click();return}
 const d=b.dataset
 if(b.tagName==='A'){
  if(overlay.contains(b))overlay.close()
  let url=b.getAttribute('href')
  if(url==='#work'||(url?.startsWith('#work/')&&active!=='work')){taskFilter='all';tagFilter=''}
  if(url==='#terms')flashMode=false
  if(url==='#content'){e.preventDefault();main.focus();return}
  if(url===location.hash&&!e.ctrlKey&&!e.metaKey){e.preventDefault();route()}
  return
 }
 if(d.ch){openChapter=openChapter===+d.ch?0:+d.ch;sidebar();if(openChapter)document.querySelector('.children')?.scrollIntoView({block:'nearest'});return}
 if(d.combo){setCombination(d.combo==='C');return}
 if(d.try!==undefined){tryStep(b);return}
 if(d.choice!==undefined){quizChoose(b);return}
 if(d.tag){tagFilter=d.tag;taskFilter='all';goto('#work/0');return}
 if(d.jump){jumpTo(d.jump);return}
 if(d.page){zoom=1;reader(d.page);return}
 if(d.query){$('#query').value=d.query;searchResult();$('#query').focus();return}
 if(d.group!==undefined){
  group=+d.group;$$('[data-group]').forEach(x=>x.classList.toggle('selected',x===b))
  $('#gallery').innerHTML=chapterCards();return
 }
 let act=d.act
 switch(act){
 case 'grid':case 'list':
  state.layout=act;persist();$$('.layouts button').forEach(x=>x.classList.toggle('selected',x===b));$('#gallery').innerHTML=chapterCards();break
 case 'surface':{
  let val=surfaceValues[++surfaceIndex%5];latticeArt($('#bell'),val);notify('沿线向上多选一个元素。'+val+' 个元素共有 '+2**val+' 种选法，含空集。');break
 }
 case 'toggle':document.body.classList.toggle(innerWidth<=960?'show-side':'hide-side');break
 case 'collapse':openChapter=0;sidebar();break
 case 'reader':zoom=1;reader(current?.page||readerPage);break


 case 'in':zoom=Math.min(3,zoom+.25);resizeScan();break
 case 'out':zoom=Math.max(.5,zoom-.25);resizeScan();break
 case 'theme':{
  document.documentElement.classList.add('changing')
  document.documentElement.classList.toggle('dark')
  try{localStorage.setItem('discrete-theme',dark()?'dark':'light')}catch{}
  header()
  if($('#bell'))latticeArt($('#bell'),surfaceValues[surfaceIndex%5])
  requestAnimationFrame(()=>requestAnimationFrame(()=>document.documentElement.classList.remove('changing')))
  break
 }
 case 'font':state.large=!state.large;document.body.classList.toggle('large',state.large);persist();break
 case 'random':randomQuiz();break
 case 'load-case':loadCase();break
 case 'redo-case':{
  const previous=b.closest('.warmup')
  previous.outerHTML=firstStep(previous.dataset.id)
  jumpTo('warmup');break
 }
 case 'advance':{
  const next=lessons[lessons.indexOf(current)+1]
  if(!state.learned.includes(current.id))toggle('learned',current.id)
  goto(next?.url||'#home');break
 }
 case 'retry':{
  let q=b.closest('.quiz');q.outerHTML=quiz(byID(q.dataset.ref),overlay.open);break
 }
 case 'star':toggle('stars',current.url);$('.handy').outerHTML=handy(current);notify(state.stars.includes(current.url)?'已加入收藏':'已取消收藏');break
 case 'note':note();break
 case 'save':state.notes[current.url]=$('#memo').value.trim();overlay.close();$('.handy').outerHTML=handy(current);notify('笔记已保存');persist();break
 case 'search':search();break
 case 'close':overlay.close();break
 case 'finish':case 'review':{
  let task=active==='task',key=act==='review'?'review':task?'done':'learned'
  if(task){let other=key==='done'?'review':'done';state[other]=state[other].filter(x=>x!==current.id)}
  toggle(key,current.id)
  $('.pager').outerHTML=pager(task?tasks:lessons,current,task);sidebar()
  notify(state[key].includes(current.id)?key==='review'?'已加入稍后再练':task?'已标记掌握':'已记录学习进度':'已取消标记')
  break
 }
 case 'step':reveal();break
 case 'solve':reveal(true);break
 case 'clear-tag':tagFilter='';work();break
 case 'flash':{
  const q=$('#term-q').value
  flashMode=!flashMode;flashIndex=0;termsHome();$('#term-q').value=q;termResults();break
 }
 case 'prev-card':case 'next-card':case 'mix-card':flashIndex+=act==='prev-card'?-1:act==='mix-card'?1+Math.floor(Math.random()*127):1;termResults();break
 case 'flip':$('.definition').hidden=false;b.hidden=true;break
 }
}
overlay.addEventListener('click',e=>{if(e.target===overlay){
 const r=overlay.getBoundingClientRect()
 if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)overlay.close()
}})
document.querySelector('.veil').onclick=()=>document.body.classList.remove('show-side')
document.addEventListener('keydown',e=>{
 if(e.target.closest('.question-drawing')&&['Enter',' '].includes(e.key)){e.preventDefault();e.target.dispatchEvent(new MouseEvent('click',{bubbles:true}));return}
 const input=/INPUT|TEXTAREA|SELECT/.test(e.target.tagName)
 if(((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k')||(!input&&e.key==='/')){
   e.preventDefault();if(!overlay.open)search()
 }
 if(e.key==='Escape')document.body.classList.remove('show-side')
 if(overlay.open&&$('#query')&&e.key==='Enter')$('#results a')?.click()
})
document.addEventListener('click',click)
window.addEventListener('hashchange',route)
route()

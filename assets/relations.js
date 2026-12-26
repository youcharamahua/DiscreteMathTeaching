'use strict';
// Generate the figure and its linked matrix from a single relation.
(()=>{
 const matrices=[]
 const style=document.createElement('style')
 style.textContent=`.relation-study{margin:20px auto;padding:14px;border:1px solid var(--line);border-radius:14px;background:var(--panel);font-size:14px}
 .relation-study .pair{display:flex;align-items:center;justify-content:center;flex-wrap:wrap;gap:10px}
 .relation-study svg{width:min(100%,300px);height:auto;flex:1 1 240px}
 .relation-study table{border-collapse:separate;border-spacing:1px;margin:6px auto;font-size:clamp(11px,2vw,14px);width:auto}
 .relation-study th,.relation-study td{border:0;text-align:center;line-height:1.65;padding:0;min-width:clamp(18px,4.8vw,25px)}
 .relation-study button{display:block;width:100%;padding:0;border-radius:4px;font-size:inherit;font-weight:600;color:var(--brand);text-decoration:underline;text-underline-offset:3px}
 .relation-study td{background:var(--light);color:var(--sub)}.relation-study .bit{background:var(--wash);font-weight:bold;color:var(--brand)}
 .relation-study tr.selected .bit,.relation-study .selected button{background:var(--warm);color:var(--gold)}
 .relation-study svg [role=button]{cursor:pointer}
 .relation-study svg [role=button]:focus circle{stroke-width:4}
 .relation-study output{display:block;color:var(--sub);font-size:13px}`
 document.head.append(style)
 const circle=(n,i)=>[168+100*Math.sin(i*2*Math.PI/n),168-100*Math.cos(i*2*Math.PI/n)]
 function render(id,selected=-1){
  const {title,labels,matrix}=matrices[id],n=labels.length
  const main='var(--brand)',accent='var(--gold)'
  let paths='',nodes='',rows=''
  for(let i=0;i<n;i++){
   const [x,y]=circle(n,i),on=i===selected
   const color=on?accent:main
   const dim=selected!==-1&&!on
   for(let j=0;j<n;j++){
    if(!matrix[i][j])continue
    const [u,v]=circle(n,j)
    let d
    if(i===j){
     const dx=(x-168)/100,dy=(y-168)/100
     const pt=(r,t)=>[x+dx*r-dy*t,y+dy*r+dx*t].join(' ')
     d=`M${pt(13,-13)} C${pt(62,-47)} ${pt(62,47)} ${pt(13,13)}`
    }else{
     const gap=matrix[j][i]?23:0,len=Math.hypot(u-x,v-y)
     const a=(u+x)/2+gap*(y-v)/len,b=(y+v)/2+gap*(u-x)/len,ang=Math.atan2(v-b,u-a)
     d=`M${x} ${y} Q${a} ${b} ${u-19*Math.cos(ang)} ${v-19*Math.sin(ang)}`
    }
    paths+=`<path d="${d}" stroke="${color}" opacity="${dim?.12:1}" stroke-width="${on?2.8:1.9}" marker-end="url(#tip${id}${on?1:0})" fill="none"/>`
   }
   nodes+=`<g data-r="${i}" role="button" aria-label="查看 ${labels[i]} 的出边" tabindex="0"><circle cx="${x}" cy="${y}" r="18" stroke="${color}" stroke-width="2.2" fill="${on?'var(--warm)':'var(--panel)'}"/><text x="${x}" y="${y}" fill="${color}" dominant-baseline="central" text-anchor="middle" font-size="17">${labels[i]}</text></g>`
   rows+=`<tr class="${on?'selected':''}"><th scope="row"><button data-r="${i}" aria-pressed="${on}">${labels[i]}</button></th>${matrix[i].map(b=>`<td class="${b?'bit':''}">${+b}</td>`).join('')}</tr>`
  }
  const heads=[main,accent].map((c,k)=>`<marker id="tip${id}${k}" markerUnits="userSpaceOnUse" markerWidth="10" markerHeight="10" refX="9" refY="5" orient="auto"><path d="M0 0L10 5L0 10Z" fill="${c}"/></marker>`).join('')
  let caption='选择顶点或矩阵左侧的行名，查看它指向谁。再选一次恢复全图。'
  if(selected>=0){
   const to=labels.filter((_,j)=>matrix[selected][j])
   caption=labels[selected]+(to.length?' 指向 '+to.join('、')+'。这一行有 '+to.length+' 个 1。':' 没有出边，这一行全是 0。')
  }
  return `<b>${title}</b><div class="pair"><svg viewBox="0 0 336 336" aria-label="${title}"><defs>${heads}</defs>${paths}${nodes}</svg>
  <table aria-label="关系矩阵"><thead><tr><th>↘</th>${labels.map(v=>`<th scope="col">${v}</th>`).join('')}</tr></thead><tbody>${rows}</tbody></table></div><output>${caption}</output>`
 }
 function bind(no,title,labels,rule,key='diagram'){
  const t=HW[5]?.find(t=>t.n===no)
  if(!t)return
  const id=matrices.length
  const matrix=labels.map((x,i)=>labels.map((y,j)=>!!rule(x,y,i,j)))
  matrices.push({title,labels,matrix})
  t[key]=(t[key]||'')+`<div class="relation-study" data-matrix="${id}">${render(id)}</div>`
 }
 const pairs=s=>(a,b)=>s.split(' ').includes(String(a)+b)
 bind(12,'① 终点至多为 3',[0,1,3,6,7],(_,y)=>y<=3)
 bind(12,'② 整除关系 · 这里从 1 开始列自然数',Array.from({length:10},(_,i)=>i+1),(x,y)=>x>=2&&y<=7&&y%x===0)
 bind(12,'③ 差值为 0、1 或 2',[0,1,2,3,4],(x,y)=>x-y>=0&&x-y<3)
 bind(14,'按起点读矩阵的行',[0,1,2,3],pairs('00 03 20 21 23 32'))
 bind(24,'自环和成对的箭头',[1,2,3,4],pairs('11 12 14 21 22 33 41 44'))
 bind(28,'左图 · 两条双向连接',[1,2,3],pairs('11 22 33 12 21 13 31'),'promptDiagram')
 bind(28,'右图 · 一条双向连接',[1,2,3],pairs('11 22 33 12 21'),'promptDiagram')
 bind(29,'同一等价类中的元素相互连接',[...'abcdef'],pairs('aa ab ba bb cc cd dc dd ee ff'))
 bind(30,'由划分恢复关系',[...'abcde'],pairs('aa ab ba bb cc dd ee'))
 bind(34,'相容关系 · 高亮单个顶点检查相容对象',['x₁','x₂','x₃','x₄','x₅','x₆'],(_,__,i,j)=>i===j||['','1','11','001','0011','10101'][Math.max(i,j)][Math.min(i,j)]==='1')
 bind(47,'三问得到同一张全关系图',[...'abc'],()=>true)
 bind(49,'起始关系 R',[1,2,3,4,5,6],pairs('12 13 15 25 45 54 63 66'),'promptDiagram')
 bind(49,'R² 和 R⁸ 的共同结果',[1,2,3,4,5,6],pairs('14 15 24 44 55 63 66'))
bind(54,'题图 5.4 · 原关系',[...'abcdefgh'],pairs('bc bd cd ef fg gh'),'promptDiagram')
 bind(54,'补入正长度路径得到的传递闭包',[...'abcdefgh'],pairs('bc bd cd ef eg eh fg fh gh'))
 bind(54,'先对称后传递，孤立的 a 仍无自环',[...'abcdefgh'],(a,b)=>['bcd','efgh'].some(s=>s.includes(a)&&s.includes(b)))
 bind(76,'验算 · Warshall 算法的结果',[...'abcdefgh'],pairs('bc bd cd ef eg eh fg fh gh'))
 function hasse(no,title,rows,edges,key='diagram'){
  const t=HW[5]?.find(t=>t.n===no)
  if(!t)return
  const pos={},w=370,h=rows.length*69
  let lines='',labels=''
  rows.forEach((row,i)=>row.forEach((text,j)=>{
   const x=w/2+(j-(row.length-1)/2)*Math.min(106,330/row.length),y=h-35-i*69
   pos[text]=[x,y]
   const width=Math.max(39,String(text).length*8+16)
   labels+=`<rect x="${x-width/2}" y="${y-17}" width="${width}" height="34" fill="var(--panel)" stroke="var(--brand)" stroke-width="2" rx="15"/><text text-anchor="middle" dominant-baseline="central" x="${x}" y="${y}" font-size="16" fill="var(--brand)">${text}</text>`
  }))
  for(const [a,b] of edges)lines+=`<path d="M${pos[a]} L${pos[b]}" stroke="var(--sub)" stroke-width="1.7"/>`
  t[key]=(t[key]||'')+`<div class="relation-study"><b>${title}</b><svg role="img" aria-label="${title}" viewBox="0 0 ${w} ${h}" style="display:block;margin:auto;width:min(100%,370px)">${lines+labels}</svg><output>由下往上读，每条线表示一步覆盖。线段相交处没有标注就不算顶点。</output></div>`
 }
 function divide(no,title,rows){
  const nums=rows.flat()
  const edges=nums.flatMap(a=>nums.filter(b=>b>a&&b%a===0&&!nums.some(c=>c>a&&c<b&&c%a===0&&b%c===0)).map(b=>[a,b]))
  hasse(no,title,rows,edges)
 }
 divide(67,'① 24 的正因数',[[1],[2,3],[4,6],[8,12],[24]])
 divide(67,'② 不超过 12 的正整数',[[1],[7,5,2,3,11],[10,4,6,9],[8,12]])
 hasse(68,'五个元素的偏序',[['x₄','x₅'],['x₂','x₃'],['x₁']],[['x₄','x₂'],['x₄','x₃'],['x₅','x₂'],['x₅','x₃'],['x₂','x₁'],['x₃','x₁']],'promptDiagram')
 const sets=['∅','{a}','{b}','{a,b}','{c}','{a,c}','{b,c}','{a,b,c}']
 hasse(69,'每升一层多一个元素',[[0],[1,2,4],[3,5,6],[7]].map(r=>r.map(i=>sets[i])),sets.flatMap((a,i)=>[1,2,4].filter(j=>!(i&j)).map(j=>[a,sets[i+j]])))
 hasse(70,'沿两条链向上找公共上界',[['a'],['b','c'],['d','e'],['f'],['g']],'ab ac bd ce df ef fg'.split(' ').map(s=>[...s]),'promptDiagram')
 hasse(71,'（a）3、4 互不可比',[[2],[1],[3,4]],[[2,1],[1,3],[1,4]])
 hasse(71,'（b）全序',[[2],[3],[1],[4]],[[2,3],[3,1],[1,4]])
 hasse(71,'（c）和（d）按印刷图得到同一条链',[[2],[1],[3],[4]],[[2,1],[1,3],[3,4]])

 function select(e){
  const origin=e.target.closest('[data-r]'),box=origin?.closest('.relation-study')
  if(!box)return
  const i=+origin.dataset.r,reset=box.dataset.active===String(i)
  box.dataset.active=reset?'':String(i)
  box.innerHTML=render(+box.dataset.matrix,reset?-1:i)
  const tag=origin.tagName.toLowerCase()
  box.querySelector(`${tag}[data-r="${i}"]`)?.focus({preventScroll:true})
 }
 document.addEventListener('click',select)
 document.addEventListener('keydown',e=>{
  if(e.target.closest('.relation-study g[data-r]')&&['Enter',' '].includes(e.key)){e.preventDefault();select(e)}
 })
})()

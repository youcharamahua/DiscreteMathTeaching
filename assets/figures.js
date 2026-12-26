// Nodes are subsets; an edge introduces one element.
function latticeArt(canvas, n = 4) {
  const ctx = canvas.getContext('2d'), night = document.documentElement.classList.contains('dark')
  const teal = night ? '#bceadf' : '#246862', amber = night ? '#ffd396' : '#c86b35'
  canvas.width=1200;canvas.height=624;ctx.scale(2,2)
  const levels=Array.from({length:n+1},()=>[]), co=[]
  for(let i=0;i<2**n;i++)levels[i.toString(2).replaceAll('0','').length].push(i)
  for(const [l,group] of levels.entries()){
    const w=Math.sin(l*Math.PI/n)*416
    for(const [j,i] of group.entries())co[i]=[297+(j/Math.max(1,group.length-1)-.5)*w,280-248*l/n]
  }
  for(const [i,[x,y]] of co.entries())for(let j=0;j<n;j++){
    if(i & (1<<j))continue
    const k=i|(1<<j),isPath=!(k&(k+1))&&!(i&(i+1))
    ctx.lineWidth=isPath?3.4:n>5?1.15:1.65
    ctx.strokeStyle=isPath?amber:teal+(n>5?'4c':'9c')
    ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(...co[k]);ctx.stroke()
  }
  for(const [i,[x,y]] of co.entries()){
    const on=!(i&(i+1)), r=[0,0,0,16,13,9,5,4][n]
    ctx.beginPath();ctx.arc(x,y,r,0,2*Math.PI);ctx.fillStyle=on?amber:night?'#244944':'#f9fffc';ctx.fill()
    ctx.lineWidth=n>=6?1:2;ctx.strokeStyle=on?amber:teal;ctx.stroke()
    if(n<=4){
      const s=i.toString(2).padStart(n,'0')
      for(let j=0;j<n;j++){
        ctx.beginPath();ctx.arc(x+5*(j%2-.5),y+5*(Math.floor(j/2)-.5),2.05,0,Math.PI*2)
        ctx.fillStyle=(on?(night?'#234743':'#ffffff'):teal)+(s[j]==='1'?'ff':'48');ctx.fill()
      }
    }
  }
  ctx.textAlign='center';ctx.font='italic 17px Georgia';ctx.fillStyle=teal
  ctx.fillText('𝒫 ( A )',374,38);ctx.fillText('∅',335,286)
}
const drawDM=(()=>{
 const teal='#18736b',rust='#bf5e31',ink='#1d4d50',blue='#406999',pale='#dfefeb',sand='#fae1c6',white='#fff'
 const list=(n,f=i=>i)=>Array.from({length:n},(_,i)=>f(i))
 const seq=(n,f)=>list(n,f).join('')
 const line=(x,y,u,v,c=teal,w=2,d='')=>`<path d="M${x} ${y}L${u} ${v}" stroke="${c}" stroke-width="${w}" ${d}/>`
 const rect=(x,y,w,h,c=pale,r=7,stroke='none')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}" stroke="${stroke}"/>`
 const txt=(x,y,t,c=ink,size=17,weight=500)=>`<text x="${x}" y="${y}" text-anchor="middle" dominant-baseline="central" fill="${c}" font-size="${size}" font-weight="${weight}">${t}</text>`
 const dot=(x,y,r=5,c=teal,stroke='none',w=2)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" stroke="${stroke}" stroke-width="${w}"/>`
 const hot=(s,i,v,label)=>`<g role="button" tabindex="0" aria-label="${label}" data-set="${i},${v}">${s}</g>`
 const arrow=(x,y,u,v,c=teal,w=2,r=18)=>{
  const a=Math.atan2(v-y,u-x),cos=Math.cos(a),sin=Math.sin(a),X=u-r*cos,Y=v-r*sin
  return line(x,y,X,Y,c,w)+`<path d="M${X} ${Y}l${-10*cos+5*sin} ${-10*sin-5*cos}l${-10*sin} ${10*cos}Z" fill="${c}"/>`
 }
 const circle=(n,x=280,y=120,r=90)=>list(n,i=>[x+r*Math.sin(i*Math.PI*2/n),y-r*Math.cos(i*Math.PI*2/n)])
 const graph=(P,E,labels=[],colors=[],radius=16,directed=false)=>E.map(([i,j,c,w])=>directed?arrow(...P[i],...P[j],c,w,radius):line(...P[i],...P[j],c,w)).join('')+P.map(([x,y],i)=>dot(x,y,radius,colors[i]||white,teal)+txt(x,y,labels[i]??i,colors[i]&&colors[i]!==white?white:ink,Math.min(17,radius+1),650)).join('')
 return {teal,rust,ink,blue,pale,sand,white,list,seq,line,rect,txt,dot,hot,arrow,circle,graph}
})()
function art(n){
 const {list,seq,line,rect,txt,dot,circle,graph}=drawDM
 const [bg,c,d]=[['#e2f0ed','#147068','#68b0a0'],['#f6ebdd','#995020','#db9357'],['#e2ebf6','#355e8a','#82a7d2'],['#e9e8f4','#645388','#a399c5']][(n-1)%4]
 const points=(p,e,s=[])=>e.map(([a,b])=>line(...p[a],...p[b],c,2)).join('')+p.map(([x,y],i)=>dot(x,y,5,s.includes(i)?d:'#fff',c,2)).join('')
 let a=''
 if(n===1)a=seq(2,i=>line(78,52+40*i,125,52+40*i,c,2)+dot(78,52+40*i,5,'white',c))+`<path d="M125 36H158A36 36 0 0 1 158 108H125Z" fill="${d}33" stroke="${c}" stroke-width="2"/>`+txt(152,72,'∧',c,28,600)+line(194,72,255,72,c,2)+dot(255,72,6,c)
 if(n===2)a=seq(3,i=>seq(3,j=>line(110,35+i*39,214,35+j*39,c,1.2)))+seq(3,i=>dot(110,35+i*39,8,c)+dot(214,35+i*39,8,'white',c))+txt(77,75,'∀',c,21)+txt(247,75,'∃',c,21)
 if(n===3)a=seq(3,i=>dot(95+68*i,75,27,d+'45',c)+txt(95+68*i,75,['T','U','F'][i],c,27,600))
 if(n===4)a=seq(3,i=>dot(...circle(3,162,78,24)[i],38,d+'55',c))
 if(n===5)a=points([[162,20],[105,72],[219,72],[162,124]],[[0,1],[0,2],[1,3],[2,3]],[0,3])
 if(n===6)a=seq(4,i=>line(118,28+i*30,215,28+[2,0,3,1][i]*30,c,2)+dot(118,28+i*30,7,c)+dot(215,28+i*30,7,'white',c))
 if(n===7)a=seq(5,i=>seq(3,j=>rect(75+i*34,29+j*30,30,26,(i<2?c:i===2?d:'#fff')+'bb',4)+dot(90+i*34,42+j*30,4,((j===0&&i===2)||i<2)?'white':c)))
 if(n===8)a=seq(4,i=>seq(4,j=>rect(110+i*28,20+j*28,24,24,[c,d,'#fff',c+'40'][(i+j)%4],4)))
 if(n===9)a=points(circle(8,166,74,54),list(8,i=>[i,(i+3)%8]),[1,3,5,7])
 if(n===10)a=seq(3,i=>dot(167,75,21+16*i,'none',c,1.6))+seq(12,i=>dot(...circle(12,167,75,53)[i],5,i%3===0?c:'#fff',c))
 if(n===11)a=points([[161,16],[100,56],[161,56],[222,56],[100,92],[161,92],[222,92],[161,131]],[[0,1],[0,2],[0,3],[1,4],[1,5],[2,4],[2,6],[3,5],[3,6],[4,7],[5,7],[6,7]],[0,7])
 if(n===12||n===13){let p=circle(n===12?7:5,160,75,57);a=points(p,n===12?p.flatMap((_,i)=>list(i,j=>[i,j])):list(5,i=>[i,(i+1)%5]),[0,2,4]);if(n===13)a+=points(circle(5,160,75,32),list(5,i=>[i,(i+2)%5]))+seq(5,i=>line(...p[i],...circle(5,160,75,32)[i],c,1.5))}
 if(n===14)a=points([[160,28],[114,72],[206,72],[85,114],[142,114],[178,114],[235,114]],list(6,i=>[Math.floor(i/2),i+1]),[3,4,5,6])
 if(n===15)a=line(84,75,232,75,c,2)+seq(3,i=>dot(84+74*i,75,19,'white',c)+dot(84+74*i,75,5,i===1?'white':c))+seq(2,i=>rect(115+74*i,55,12,40,c,2))
 return `<div class="thumb" style="--thumb:${bg};--ink:${c}"><svg viewBox="0 0 320 148" aria-hidden="true">${a}</svg></div>`
}

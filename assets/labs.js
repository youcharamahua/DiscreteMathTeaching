'use strict'
;(()=>{
const {teal,rust,ink,blue,pale,sand,white,list,seq,line,rect,txt,dot,hot,arrow,circle,graph}=drawDM
const lab=(id,title,intro,controls,draw)=>LAB[id]={title,intro,controls,draw}
const slider=(label,max,x=0,min=0)=>[label,min,max,1,x]
const tf=x=>x?'T':'F', yes=x=>x?'是':'否',mask=(v,n=3)=>list(n,i=>(v>>(n-1-i))&1)
const bit=v=>v?teal:rust
const sub='₀₁₂₃₄₅₆₇₈₉'
const tab=(data,rule=()=>0,x=26,y=14,W=508,H=212,click)=>data.map((row,i)=>row.map((v,j)=>{
 const w=W/row.length,h=H/data.length,X=x+j*w,Y=y+i*h,state=rule(i,j),color=[i?pale:ink,sand,teal,rust,'#e2e7f3',white][state]
 let cell=rect(X+1.5,Y+1.5,w-3,h-3,color,5)+txt(X+w/2,Y+h/2,v,(!i&&!state)||state===2||state===3?white:ink,Math.min(18,h*.59,w/(String(v).length*.68+.5)),600)
 return click?click(cell,i,j):cell
}).join('')).join('')
const circles=(data,ok,Y=96)=>seq(data.length,i=>{const X=280+(i-(data.length-1)/2)*Math.min(79,490/data.length);return dot(X,Y,21,bit(ok[i]))+txt(X,Y,data[i],white,17,600)+txt(X,Y+39,tf(ok[i]),bit(ok[i]),15,600)})
const rowNames=['00','01','10','11']
const boolTopics=[
 ['联结词的四种输入',['P','Q','¬P','P ∧ Q','P ∨ Q','P → Q','P ↔ Q'],(a,b)=>[a,b,!a,a&&b,a||b,!a||b,a===b],'只有前件为真且后件为假，条件式才为假。'],
 ['互换前件与后件',['持票 T','入场 E','只有 T 才 E','只要 T 就 E'],(a,b)=>[a,b,!b||a,!a||b],'第三列查入场者有没有票，第四列查持票者有没有入场。'],
 ['两条路算德摩根律',['P','Q','¬(P ∨ Q)','¬P ∧ ¬Q'],(a,b)=>[a,b,!(a||b),!a&&!b],'后两列逐行相同，四种赋值都符合。'],
 ['挑出蕴涵的反例',['P','Q','P ∧ Q','(P ∧ Q) → Q','Q → (P ∧ Q)'],(a,b)=>[a,b,a&&b,true,!b||a],'第四列全真，第五列的 01 行是反向推理的反例。'],
 ['与非门合成合取',['P','Q','R = P ↑ Q','R ↑ R','P ∧ Q'],(a,b)=>[a,b,!(a&&b),a&&b,a&&b],'将 R 同时送入第二个与非门，相当于把它反相。'],
 ['同时对原式取对偶',['P','Q','P ∧ (Q ∨ P)','P ∨ (Q ∧ P)'],(a,b)=>[a,b,a&&(b||a),a||(b&&a)],'两条吸收律对偶，两列输出都与 P 相同。'],
 null,
 ['肯定后件的漏洞',['P','Q','P → Q','两前提都真','结论 P'],(a,b)=>[a,b,!a||b,(!a||b)&&b,a],'前提是 P → Q 与 Q。看 01 行，前提都真但 P 假，所以推理无效。']
]
boolTopics.forEach((entry,k)=>{
 if(!entry)return
 const [title,head,fn,note]=entry
 const intro=k===0?'P 表示下雨，Q 表示带伞。点一行检查一次承诺。先读左边两格，再看第六列 P → Q。':'点一行或拖动滑块，先读左边两格，再向右检查结果。'
 lab('1.'+(k+1),title,intro+' 绿色 T 表示真，橙色 F 表示假。',[slider('行号（从 0 开始）',3,k===0?2:1)],v=>{
  const data=[head,...list(4,i=>fn(!!(i&2),!!(i&1)).map(tf))]
  const left=k===0?['没下雨，没带伞','没下雨，带了伞','下雨，没带伞','下雨，带了伞'][v]:
   k===1?['无票，未入场','无票，入场','持票，未入场','持票，入场'][v]:`P 为${v&2?'真':'假'}，Q 为${v&1?'真':'假'}`
  const why=k===0?['没下雨，承诺没有要求带伞，仍为真。','没下雨也可以带伞。承诺为真，但最后一列要求两者一致，所以为假。','下雨时承诺要求带伞。这是唯一的反例，第六列为假。','要求带伞，也确实做到了，所以为真。'][v]:note
  return [tab(data,(i,j)=>i===v+1?(data[i][j]==='T'?2:3):0,22,14,516,212,(s,i,j)=>i&&j===0?hot(s,0,i-1,'选择 '+rowNames[i-1]):i?`<g data-set="0,${i-1}">${s}</g>`:s),`**${left}**（${rowNames[v]}）\n\n${why}`]
 })
})
function normal(v){
 const z=list(4,i=>!!(v&(8>>i)))
 const d=['¬P ∧ ¬Q','¬P ∧ Q','P ∧ ¬Q','P ∧ Q'],c=['P ∨ Q','P ∨ ¬Q','¬P ∨ Q','¬P ∨ ¬Q']
 return [tab([['输入','输出','选中的极小项','选中的极大项'],...list(4,i=>[rowNames[i],+z[i],z[i]?d[i]:'—',z[i]?'—':c[i]])],(i,j)=>i&&(j===1||j===(z[i-1]?2:3))?(z[i-1]?2:3):0,30,12,500,216,(s,i,j)=>i&&j===1?hot(s,0,v^(8>>i-1),'翻转 '+rowNames[i-1]+' 的输出'):s),`**主析取**　${d.filter((_,i)=>z[i]).map(a=>'('+a+')').join(' ∨ ')||'假'}\n\n**主合取**　${c.filter((_,i)=>!z[i]).map(a=>'('+a+')').join(' ∧ ')||'真'}`.replaceAll('\\n','\n')]
}
for(const [id,title] of [['1.7','从真值列拼出主范式'],['11.5','两变量的十六个函数']])lab(id,title,'点输出格切换 0、1。滑块按 00、01、10、11 的输出组成四位二进制数。',[slider('函数编号',15,6)],normal)
for(const [id,title,fn,desc] of [
 ['2.1','选定整数论域',(x,k)=>x*x<=k,'平方不大于 k'],
 ['2.4','给全称断言找反例',(x,k)=>x<k,'小于 k'],
 ['2.6','用实例检验条件句',(x,k)=>x%2===0&&x<=k,'偶数且不大于 k']
])lab(id,title,'改变 k，逐个查看 1 到 6 是否满足「'+desc+'」。',[slider('参数 k',id==='2.1'?36:8,4)],k=>{
 const X=list(6,i=>i+1),z=X.map(x=>fn(x,k)),a=z.every(Boolean),b=z.some(Boolean)
 return [txt(280,34,'P(x)　·　'+desc.replace('k',k))+circles(X,z,92)+txt(162,194,'∀x P(x)　'+tf(a),bit(a),21,650)+txt(398,194,'∃x P(x)　'+tf(b),bit(b),21,650),`${a?'找不到反例。':'反例有 '+X.filter((_,i)=>!z[i]).join('、')+'。'}${b?'任选一个绿色点即可证明存在。':'没有符合要求的见证。'}${id==='2.6'?' 每个绿色点都能作为「存在偶数」的见证。':''}`]
})
lab('2.2','人人一本与同一本','点矩阵中的格子，改变三人的阅读记录。1 表示读过。',[slider('记录编码',511,273)],v=>{
 const a=list(3,i=>list(3,j=>(v>>(3*i+j))&1))
 const all=a.every(r=>r.some(Boolean)),one=list(3,j=>a.every(r=>r[j])).some(Boolean)
 return [tab([['读者','诗','画','乐'],...a.map((r,i)=>['甲乙丙'[i],...r])],(i,j)=>i&&j?(a[i-1][j-1]?2:5):0,36,15,300,210,(s,i,j)=>i&&j?hot(s,0,v^(1<<(3*i+j-4)),'切换读者'+i+'与书'+j):s)+txt(435,82,'人人读过书　'+tf(all),bit(all))+txt(435,151,'有共同读物　'+tf(one),bit(one)),`逐行找 1 得到「人人都有」的真值 **${tf(all)}**。整列全 1 才有共同读物，结果 **${tf(one)}**。`]
})
lab('2.3','给量词画出辖域','改变括号的范围，观察第二个 x 是否仍需单独赋值。',[slider('0 局部　1 整句',1)],v=>[rect(100,62,v?370:174,93,pale)+txt(280,108,v?'∀x ( P(x)  ∧  Q(x) )':'( ∀x P(x) )  ∧  Q(x)',ink,29)+txt(280,196,v?'两个 x 都受同一个量词约束':'Q 中的 x 自由',v?teal:rust),v?'整句已成为闭式。':'只换名量词和 P 中的 x，不要动 Q 中的 x。'])
lab('2.5','从条件式到前束形式','按顺序改名、去掉箭头、移动否定与量词。',[slider('变换步数',4)],k=>{
 const arr=['(∀x P(x)) → ∃x R(x)','(∀x P(x)) → ∃y R(y)','¬∀x P(x) ∨ ∃y R(y)','∃x ¬P(x) ∨ ∃y R(y)','∃x ∃y (¬P(x) ∨ R(y))']
 return [seq(5,i=>rect(42,13+i*43,476,38,k===i?teal:pale)+txt(280,32+i*43,arr[i],k===i?white:ink,19)),['注意两个 x 属于两个量词。','第二个 x 改用 y，避免发生捕获。','只否定前件。','否定跨过全称，改为存在。','两个量词现在可以移到句首。'][k]]
})
lab('3.1','两个可能世界','滑块各表示一个世界。0 两者都假，1 仅 Q，2 仅 P，3 两者都真。',[slider('甲世界',3,2),slider('乙世界',3,1)],(a,b)=>{
 const l=((a|b)===3),r=(a===3||b===3)
 return [seq(2,i=>{let v=[a,b][i],x=155+250*i;return dot(x,102,77,pale,teal)+txt(x,65,'甲乙'[i]+'世界')+txt(x,112,'P   '+tf(v&2),bit(v&2),23,650)+txt(x,143,'Q   '+tf(v&1),bit(v&1),23,650)})+txt(151,211,'◇P ∧ ◇Q　'+tf(l),bit(l))+txt(410,211,'◇(P ∧ Q)　'+tf(r),bit(r)),l&&!r?'两个命题分别有见证，却没有共同见证。':'只有某个世界同时满足 P 与 Q，右式才真。']
})
lab('3.2','未来窗口','绿色表示灯亮。改变观察起点，在该点之后检查「一直亮」和「会亮」。',[slider('当前时刻',5,2)],k=>{
 const a=[0,1,0,1,0,1,1],b=a.slice(k+1)
 return [rect(89+70*k,52,415-70*k,110,pale)+line(59,109,496,109)+seq(7,i=>dot(60+70*i,109,17,bit(a[i]))+txt(60+70*i,109,i,white)+txt(60+70*i,187,i===k?'现在':a[i]?'亮':'灭'))+txt(280,27,'只检查高亮时间窗内的记录'),`一直亮（G）为 **${b.every(Boolean)?'真':'假'}**，至少亮过一次（F）为 **${b.some(Boolean)?'真':'假'}**。`]
})
const tv=[
 ['TFUFFUUFU'.replace('FFU','FFF'),'TTTTFUTUU','TFUTTTTUU','TFUFTUUUU'],
 ['TFUFFFUFU','TTTTFUTUU','TFUTTUUUU','TFUFTUUUU'],
 ['TFUFFUUUU','TTUTFUUUU','TFUTTTTUT','TFUFTUUUT']
]
lab('3.3','逐格对读三张三值表','选 1 克利尼、2 卢卡西维茨或 3 波兹瓦。行列顺序均为 T、F、U。',[slider('教材表 3.3 的序号',3,3,1),slider('运算 1∧　2∨　3→　4↔',4,3,1)],(v,k)=>{
 let a=tv[v-1][k-1]
 return [tab([['∧∨→↔'[k-1],'T','F','U'],...list(3,i=>['TFU'[i],...a.slice(3*i,3*i+3)])],(i,j)=>i&&j?({T:2,F:3,U:4})[a[3*i+j-4]]:0,38,14,310,212)+txt(443,56,'否定运算',ink,19,650)+seq(3,i=>txt(443,99+35*i,'¬'+'TFU'[i]+'  =  '+'FTU'[i])),`**表 3.3.${v}**　${v===3?'本实验按印刷表。该表中 U → U 与 U ↔ U 均取 T，与第 83 页末「含 U 则为 U」的文字有冲突。':'注意 F → U 和 U → T 在表 1 与表 2 的差异。'}`]
})
lab('3.4','证据改变结论','增加事实，观察默认规则的适用范围。',[slider('已知事实数',3,1,1)],v=>[seq(3,i=>rect(38,22+i*69,484,52,i<v?pale:'#ecefed')+txt(280,48+i*69,(i<v?'已知　':'待查　')+['参观日是周一','馆方规定通常周一开放','这天发布了维修闭馆公告'][i],i<v?ink:'#637679')),['','仅有日期，尚无开馆信息。','按默认规则暂时安排参观。','出现明确例外，撤回开馆判断。'][v]])


// Finite sets and relations
const elems=(v,n=3)=>list(n,i=>i+1).filter(i=>v&(1<<(i-1)))
const set=(v,n=3)=>elems(v,n).length?'{'+elems(v,n).join(', ')+'}':'∅'
const bits=(v,n=3)=>elems(v,n).length
function setRow(v,n,x,y,label,p=0,w=61){
 return txt(x-55,y,label)+seq(n,i=>hot(dot(x+i*w,y,21,v&(1<<i)?teal:white,teal)+txt(x+i*w,y,i+1,v&(1<<i)?white:ink),p,v^(1<<i),'切换元素 '+(i+1)))
}
lab('4.1','列举集合','点击数字加入或移除元素，查看集合的列举表示。',[slider('集合编码',63,19)],v=>[setRow(v,6,122,87,'选入',0,64)+txt(280,172,'A  =  '+set(v,6),ink,23),`共 **${bits(v,6)}** 个元素。${v?'重复选择同一个数字会取消选择。':'没有选中任何元素，得到空集。'}`])
function lattice(v,b,kind){
 const P=[[277,207],[151,152],[277,152],[213,87],[406,152],[341,87],[470,87],[308,31]]
 const E=list(8,i=>list(3,j=>[i,i|(1<<j)]).filter(([a,b])=>a!==b)).flat()
 const val=i=>kind===0?set(i):kind===1?[1,2,3,6,5,10,15,30][i]:i.toString(2).padStart(3,'0')
 return E.map(([i,j])=>line(...P[i],...P[j],i===v||j===v?teal:'#a9c8c2',2)).join('')+seq(8,i=>{
  const c=i===v?teal:i===b?blue:b>=0&&i===(v|b)?rust:b>=0&&i===(v&b)?ink:pale
  return hot(rect(P[i][0]-36,P[i][1]-16,72,32,c,9)+txt(...P[i],val(i),c===pale?ink:white,15,650),0,i,'选择 '+val(i))
 })+txt(66,43,kind===1?'整除序':'包含序',teal,18,600)+txt(66,69,'↑ 从小到大',ink,14)
}
lab('4.2','八个子集怎样排列','点选图中任意节点。每向上走一条线，就多选一个元素。',[slider('所选子集编码',7,3)],v=>[lattice(v,-1,0),`集合 ${set(v)} 有 ${bits(v)} 个元素。它有 **${2**bits(v)}** 个子集，包括空集和它自己。`])
lab('4.3','给韦恩图着色','依次试并、交、差、对称差和补。圆外的部分仍属于全集。',[slider('运算编号',5,2,1)],k=>{
 const on=[[0,1,1,1],[0,0,1,0],[0,1,0,0],[0,1,0,1],[1,0,0,1]][k-1],fill=i=>on[i]?'#9ad6ba':'#fff'
 const s=rect(34,16,492,208,fill(0),12,teal)+dot(219,120,88,fill(1),teal)+dot(341,120,88,fill(3),teal)+`<path d="M280 56.57 A88 88 0 0 1 280 183.43 A88 88 0 0 1 280 56.57Z" stroke="${teal}" stroke-width="2" fill="${fill(2)}"/>`+txt(62,44,'U')+txt(164,51,'A',ink,20,650)+txt(397,51,'B',ink,20,650)+seq(4,i=>txt([483,191,280,373][i],[185,120,120,120][i],[4,1,2,3][i],ink,20,650))
 return [s,`**${['A ∪ B','A ∩ B','A ∖ B','A △ B','A 的补集'][k-1]}**　${[1,2,3,4].filter(i=>on[i%4]).join('、')} 被选中。${['至少在一个圈内。','同时在两个圈内。','只在左圈内。','恰在一个圈内。','所有不在左圈内的元素。'][k-1]}`]
})
lab('4.4','去掉重复报名','总数 40 人，甲组 23 人，乙组 18 人。改变重叠人数，颜色表示只在甲、同时、只在乙、都不在。',[slider('重叠人数',18,8,1)],k=>{
 const c=i=>i<23-k?teal:i<23?rust:i<41-k?blue:'#cbd8d5'
 return [seq(40,i=>dot(77+i%10*45,33+42*Math.floor(i/10),14,c(i)))+seq(4,i=>txt(77+i*135,208,['只甲 ','两组 ','只乙 ','都不 '][i]+[23-k,k,18-k,k-1][i],[teal,rust,blue,ink][i],17,650)),`并集有 **23 + 18 − ${k} = ${41-k}** 人。总人数固定时，交集每多一人，没报名的也多一人。`]
})
const maps=(X,Y,to,f=0)=>seq(X.length,i=>arrow(131,120+(i-(X.length-1)/2)*f,422,120+(to[i]-(Y.length-1)/2)*f,teal,2,22))+[X,Y].map((A,j)=>seq(A.length,i=>{const x=131+291*j,y=120+(i-(A.length-1)/2)*f;return dot(x,y,21,j?blue:teal)+txt(x,y,A[i],white,16,600)})).join('')
lab('4.5','正整数配对正偶数','逐步扩大已查看的范围，观察哪个正偶数与每个正整数配对。',[slider('起始序号',60,1,1)],n=>[maps(list(4,i=>i+n),list(4,i=>2*(i+n)),[0,1,2,3],51),`每个输入翻倍。任意正偶数 2k 都能由 k 得到，图中仅列出从 ${n} 起的四对。`])
lab('4.6','构造一条必然漏掉的串','每一行是候选串的前五位，橙色为对角线。改变第一行，再看最后一行。',[slider('首行编码',31,17)],n=>{
 const a=[n,12,27,7,21].map(i=>mask(i,5))
 return [tab([['序号',1,2,3,4,5],...a.map((r,i)=>[i+1,...r]),['新串',...a.map((r,i)=>1-r[i])]],(i,j)=>i===6?2:i===j&&i?3:0), '新串第 i 位与第 i 行相反。有限演示只排除了五个候选；对任意无限清单按同一规则逐位构造，才能证明不可数。']
})
lab('5.1','配对的选择','点选任意格，切换某一有序对。每行是一位学生，每列是一门课程。',[slider('关系编码',63,11)],v=>{
 const a=list(6,i=>v>>i&1)
 return [tab([['学生','数','理','化'],['甲',...a.slice(0,3)],['乙',...a.slice(3)]],(i,j)=>i&&j&&a[(i-1)*3+j-1]?2:0,39,27,482,186,(s,i,j)=>i&&j?hot(s,0,v^(1<<((i-1)*3+j-1)),'切换配对 '+i+' '+j):s),`该关系有 **${bits(v,6)}** 个有序对。六个格子各有两种选法，总共 64 种关系。`]
})
const relation=(v,n=3)=>list(n,i=>list(n,j=>!!(v&(1<<(i*n+j)))))
function relGraphic(A,B,click=true){
 const P=[[415,47],[348,175],[481,175]]
 let s=tab([['R',1,2,3],...A.map((r,i)=>[i+1,...r.map(Number)])],(i,j)=>i&&j?(A[i-1][j-1]?2:B[i-1][j-1]?1:5):0,16,18,245,202,(s,i,j)=>i&&j&&click?hot(s,0,A.flat().reduce((v,x,k)=>v+(x<<k),0)^(1<<((i-1)*3+j-1)),'切换 '+i+' 到 '+j):s)
 B.forEach((r,i)=>r.forEach((v,j)=>{
  if(!v)return
  const [x,y]=P[i],[u,t]=P[j],c=A[i][j]?teal:rust
  const a=Math.atan2(t-y,u-x),dx=6*Math.sin(a),dy=-6*Math.cos(a)
  if(i!==j)s+=arrow(x+dx,y+dy,u+dx,t+dy,c,2.5,18)
  else s+=dot(x+[0,-21,21][i],y+[-18,9,9][i],16,'none',c,2.5)
 }))
 return s+P.map(([x,y],i)=>dot(x,y,18,white,teal)+txt(x,y,i+1)).join('')
}
lab('5.2','编辑关系矩阵','点选矩阵格，观察右侧箭头同步变化。试着让它同时对称和传递。',[slider('关系编码',511,34)],v=>{
 const a=relation(v)
 let bad=''
 a.forEach((r,i)=>r.forEach((on,j)=>a[j].forEach((to,k)=>{if(on&&to&&!a[i][k]&&!bad)bad=`${i+1}→${j+1}→${k+1}，缺 ${i+1}→${k+1}`})))
 return [relGraphic(a,a),`自反 **${yes(a.every((r,i)=>r[i]))}**　对称 **${yes(a.every((r,i)=>r.every((x,j)=>x===a[j][i])))}**　反对称 **${yes(a.every((r,i)=>r.every((x,j)=>i===j||!x||!a[j][i])))}**　传递 **${yes(!bad)}**。${bad?'反例有 '+bad+'。':'所有两步路都有直达边。'}`]
})
lab('5.3','把余数相同的数归成一类','从 0 到 11，改变模数，比较等价类与分区。',[slider('模数',5,3,2)],m=>{
 const a=list(m,i=>list(12).filter(x=>x%m===i))
 return [seq(m,i=>{const y=120+(i-(m-1)/2)*43;return rect(30,y-18,500,36,pale)+txt(83,y,'余 '+i)+seq(a[i].length,j=>dot(165+j*62,y,16,teal)+txt(165+j*62,y,a[i][j],white,16))}),`得到 **${m} 个类**。每个整数落在唯一一行。0 和 ${m} 代表同一个类。`]
})
lab('5.4','相容类允许重叠','甲会下棋，丙会画画，乙两者都会。试让丙也学棋。',[slider('丙是否会棋',1)],v=>[graph([[120,131],[280,68],[440,131]],[[0,1],[1,2],...(v?[[0,2]]:[])],['甲','乙','丙'],[teal,rust,teal],26)+txt(280,207,'相容图 · 省略自环'),v?'三点两两相连，唯一极大相容类为全体。':'两个极大相容类共用乙。甲与丙不相容，所以没有传递性。'])
lab('5.5','逐轮计算传递闭包','点矩阵改初始关系，再依次允许 1、2、3 作中转点。橙色箭头是新补的边，浅橙格表示原先为 0 而现在可达。',[slider('关系编码',511,34),slider('已允许的中转点数',3,2)],(v,n)=>{
 const a=relation(v),b=relation(v)
 for(let k=0;k<n;k++)for(let i=0;i<3;i++)for(let j=0;j<3;j++)b[i][j]||=b[i][k]&&b[k][j]
 return [relGraphic(a,b),`新增 **${b.flat().filter(Boolean).length-bits(v,9)}** 对。${n===3?'已得到传递闭包。':'下一轮允许 '+(n+1)+' 作中转点。'}`]
})
for(const id of ['5.6','11.1','11.2','11.3','11.4']){
 const t=['5.6','11.1','11.2','11.3','11.4'].indexOf(id),kind=t===1?1:0
 const show=i=>kind?[1,2,3,6,5,10,15,30][i]:set(i)
 lab(id,['从哈斯图读出可比性','因子格的最大公因数和最小公倍数','用交运算检验偏序','寻找唯一的补元','八元素布尔代数'][t],'点击节点选 A，用第二个滑块选 B。结果区给出实际取值。',[slider('A 编号',7,3),slider('B 编号',7,t===3?4:5)],(a,b)=>{
  const res=[(a&b)===a?'A 不大于 B。':(a&b)===b?'B 不大于 A。':'两者不可比。','整除序下交取最大公因数，并取最小公倍数。',(a&b)===a?'交为 A，所以 A 包含于 B。':'交不等于 A，所以 A 不包含于 B。',a+b===7?'它们互补。':'A 的补是 '+show(7-a)+'。','A 由 '+bits(a)+' 个原子取并得到。'][t]
  return [lattice(a,b,kind),`A = ${show(a)}，B = ${show(b)}。交为 **${show(a&b)}**，并为 **${show(a|b)}**。${res}`]
 })
}


for(const id of ['6.1','6.2','6.3']){
 const t=Number(id[2])-1
 lab(id,['一行选一列','检查单射和满射','翻转函数箭头'][t],'每个输入都可选 1、2 或 3 作为输出。移动滑块，试试有两条箭头汇合时会发生什么。',[1,2,3].map(i=>slider('输入 '+i+' 的像',3,[1,3,2][i-1],1)),(a,b,c)=>{
  const to=[a-1,b-1,c-1],u=new Set(to).size,rev=[1,2,3].map(i=>to.map((k,j)=>k===i-1?j+1:null).filter(Boolean).join('、')||'空')
  return [maps([1,2,3],[1,2,3],to,72),[`每行恰有一个像，值域含 **${u}** 个元素。`,`单射 **${yes(u===3)}**，满射 **${yes(u===3)}**，双射 **${yes(u===3)}**。这里两集合等大且有限。`,`从 1、2、3 反查依次得到（${rev.join('；')}）。${u===3?'每次唯一，可以定义反函数。':'反查有空缺或分叉。'}`][t]]
 })
}
lab('6.4','改变两种隶属度','比较交、并和第一种隶属度的补。',[['A',0,1,.1,.7],['B',0,1,.1,.4]],(a,b)=>{
 const vals=[a,b,Math.min(a,b),Math.max(a,b),1-a]
 return [seq(5,i=>{const y=36+i*42;return txt(65,y,['A','B','交','并','A 的补'][i])+rect(115,y-11,327,22,pale)+rect(115,y-11,327*vals[i],22,i===4?rust:teal)+txt(479,y,vals[i].toFixed(1))}),`A 与其补的交为 **${Math.min(a,1-a).toFixed(1)}**。${a>0&&a<1?'现在它大于 0。':'端点处恢复普通集合的规律。'}`]
})
for(let i=1;i<=4;i++)lab('7.'+i,['粗糙性的来源','细化分类','下近似和上近似','比较两个目标的 R 等价'][i-1],'点选目标 X 中的元素，或细分观测块。下方绿色表示确定属于，橙色表示边界，灰色表示确定不属于。',[slider('X 编码',63,25),slider('分块层级',3,i===2?0:1),...(i===4?[slider('Y 编码',63,26)]:[])],(v,k,y)=>{
 const groups=[[63],[3,12,48],[1,2,12,48],[1,2,4,8,16,32]][k]
 const lower=n=>groups.reduce((s,r)=>(n&r)===r?s|r:s,0),upper=n=>groups.reduce((s,r)=>n&r?s|r:s,0)
 const lo=lower(v),hi=upper(v)
 let s=setRow(v,6,126,48,'目标 X',0,66)+txt(66,146,'分类')
 groups.forEach(r=>{
  const x=126+66*(elems(r,6)[0]-1),c=(r&v)===r?teal:(r&v)?rust:'#657a81'
  s+=rect(x-29,113,66*bits(r,6)-8,58,c,14)+seq(bits(r,6),j=>txt(x+66*j,142,elems(r,6)[j],white,19))
 })
 s+=txt(280,206,`下近似 ${set(lo,6)}　 上近似 ${set(hi,6)}`,ink,16)
 return [s,i===4?`Y = ${set(y,6)}，其下近似 ${set(lower(y),6)}、上近似 ${set(upper(y),6)}。\n\n下等价 **${yes(lo===lower(y))}**　上等价 **${yes(hi===upper(y))}**　R 等价（粗相等） **${yes(lo===lower(y)&&hi===upper(y))}**。\n\n仅比较“下近似是否为空、上近似是否为全集”两个标志，结果${((lo===0)===(lower(y)===0))&&((hi===63)===(upper(y)===63))?"相同":"不同"}。判定 R 等价还要看集合本身。`:`**边界域**　${set(hi^lo,6)}。${hi===lo?'分类已经能够精确表示 X。':'需要继续分开橙色块，才能确定其中的成员。'}`]
})
function opTable(n,name,fn,test){
 return tab([[name,...list(n)],...list(n,i=>[i,...list(n,j=>fn(i,j))])],(i,j)=>i&&j?test(i-1,j-1,fn(i-1,j-1)):0,36,9,488,222)
}
const gcd=(a,b)=>b?gcd(b,a%b):a
lab('8.1','扫描运算表','将行和列当成左右输入。高亮对角线，再比对上下两侧是否对称。',[slider('1 加　2 减　3 最大值',3,2,1)],k=>{
 const f=[(a,b)=>(a+b)%4,(a,b)=>(a-b+4)%4,Math.max][k-1]
 return [opTable(4,['+₄','−₄','max'][k-1],f,(a,b)=>a===b?2:0),['模 4 加法有幺元 0，且可交换。','模 4 减法不交换。例如 1 − 2 得 3，2 − 1 得 1。','主对角线上全部返回输入，最大值运算幂等。'][k-1]]
})
for(const id of ['8.2','8.3','9.6','10.3']){
 const t=['8.2','8.3','9.6','10.3'].indexOf(id)
 lab(id,['验证同态交换图','换代表元以后','看见核和同像','取余同时保加与乘'][t],'改变整数 a、b，比较先取余与最后取余。目标运算在模 4 余数中完成。',[slider('整数 a',19,5),slider('整数 b',19,7),...(t===3?[slider('0 加法　1 乘法',1,1)]:[])],(a,b,k)=>{
  const mul=t===3&&k,x=mul?a*b:a+b,op=mul?' × ':' + '
  const s=arrow(145,57,413,57,teal,2,78)+arrow(145,181,413,181,teal,2,78)+[145,413].map(i=>arrow(i,65,i,181,rust,2,26)).join('')+
  seq(4,i=>{const X=i%2?413:145,Y=i<2?57:181;return rect(X-78,Y-25,156,50,pale)+txt(X,Y,[a+op+b,x,a%4+op+b%4,x%4][i],ink,21,650)})+
  txt(275,35,'整数运算')+txt(275,207,'模 4 运算')+txt(279,118,'向下取余',rust)
  return [s,['两条路径都到 '+x%4+'。尝试改变输入，看是否仍一致。','把 a 改成同一余数类中的另一个数，结果的余数不变。','核是 4 的所有整数倍。当前和'+(x%4?'不':'')+'在核中。','环同态要同时保加法和乘法。用开关切换运算。'][t]]
 })
}
lab('8.4','两个计数器同时走','第一支按 2 归零，第二支按 3 归零。每步同时加 1。',[slider('步数',18,4)],n=>[seq(2,i=>{const x=152+i*256,k=i+2;return dot(x,116,84,'none',teal)+txt(x,116,'模 '+k)+circle(k,x,116,84).map(([a,b],j)=>dot(a,b,20,j===n%k?rust:teal)+txt(a,b,j,white)).join('')}),`当前状态为 **(${n%2}, ${n%3})**。从初态出发每 6 步同时归零。`])
lab('9.1','移动括号','对同样三个数，比较左右两种结合次序。',[slider('1 加　2 减　3 乘',3,2,1),slider('第三个操作数',9,3)],(k,c)=>{
 const f=[(a,b)=>a+b,(a,b)=>a-b,(a,b)=>a*b][k-1],s=['+','−','×'][k-1],l=f(f(7,4),c),r=f(7,f(4,c))
 return [seq(2,i=>rect(45,39+i*91,470,69,(i&&l!==r)?sand:pale)+txt(280,73+i*91,[`(7 ${s} 4) ${s} ${c} = ${l}`,`7 ${s} (4 ${s} ${c}) = ${r}`][i],ink,23)),l===r?'本例相等。判定结合律仍须证明任意三元组均如此。':'得到一个反例，运算不满足结合律。']
})
lab('9.2','枚举候选子半群','在模 5 加法下点选元素，系统逐一检查两两相加是否封闭。',[slider('子集编码',31,6)],v=>{
 let e=list(5).filter(i=>v>>i&1),bad=''
 for(const a of e)for(const b of e)if(!e.includes((a+b)%5))bad=`${a} + ${b} ≡ ${(a+b)%5} 不在集合中。`
 return [seq(5,i=>hot(dot(105+i*87,91,26,v>>i&1?teal:white,teal)+txt(105+i*87,91,i,v>>i&1?white:ink),0,v^(1<<i),'切换 '+i))+txt(280,175,v?'候选元素　'+e.join('，'):'空集'),v?bad||'封闭，且包含 0，构成子含幺半群。':'子半群必须非空。']
})
lab('9.3','长度映射与拼接','改变两个字符串的长度，0 对应空串。',[slider('a 的个数',6,3),slider('b 的个数',6,2)],(a,b)=>[txt(280,48,`u = ${'a'.repeat(a)||'ε'}　　 v = ${'b'.repeat(b)||'ε'}`,ink,22)+seq(a+b,i=>rect(280-(a+b)*20+i*40,91,36,43,i<a?teal:blue)+txt(298-(a+b)*20+i*40,112,i<a?'a':'b',white,21))+txt(280,187,`ℓ(uv) = ${a} + ${b} = ${a+b}`,ink,22),'拼接映为相加，空串映为 0，长度是含幺半群同态。'])
for(let i of [4,5])lab('9.'+i,i===4?'模 12 加法中的阶':'用陪集给钟面分组','选择步长，每次在钟面上加相同的数并按 12 取余。',[slider('生成元',11,4),slider('起点',11,0)],(a,b)=>{
 const n=12/gcd(a,12),p=circle(12,194,119,93),r=list(n,k=>(b+k*a)%12)
 return [seq(n,i=>arrow(...p[r[i]],...p[r[(i+1)%n]],teal,2,17))+seq(12,i=>dot(...p[i],17,i===b?rust:r.includes(i)?teal:white,teal)+txt(...p[i],i,r.includes(i)?white:ink,15))+txt(405,77,'元素阶　'+n,teal,20,600)+txt(405,141,'陪集数　'+12/n,ink,20),`从 ${b} 出发，依次到达 ${r.join(' → ')} → ${b}。${b?'高亮集合为平移后的陪集。':'高亮集合为该元素生成的子群。'}`]
})
for(let i of [1,2,4])lab('10.'+i,['','找出非平凡的零乘积','模 6 环中生成的主理想','','乘法表中的逆元'][i],['','绿色表示非零元素相乘却得到 0 的位置。','选择生成元，检查它的所有倍数形成的集合。','', '绿色标出乘积等于 1 的位置。每个非零行都有绿色格时，所有非零元素都可逆。'][i],[i===2?slider('生成元',5,2):slider('模数',7,i===4?5:6,2)],k=>{
 const n=i===2?6:k,S=[...new Set(list(n,j=>j*k%n))].sort(),z=list(n).slice(1).filter(j=>gcd(j,n)>1)
 return [opTable(n,'×'+sub[n],(a,b)=>a*b%n,(a,b,v)=>(i===1?a&&b&&!v:i===2?S.includes(a):v===1)?2:0),i===2?`主理想 **{${S.join(', ')}}**。观察任一选中行的所有乘积，仍然落在这组余数内。`:z.length?`零因子有 **${z.join('、')}**，模 ${n} 环不能成为域。`:`模数 ${n} 是素数，每个非零元都有逆元，构成域。`]
})


// Graph experiments. All labels and edges are derived from the working graph.
lab('12.1','握手定理与补图','每个顶点与相隔不超过 k 个位置的点相连。切换到补图，再验算一次。',[slider('顶点数',10,7,3),slider('相邻范围 k',5,2),slider('显示补图',1)],(n,k,b)=>{
 const e=list(n,i=>list(i,j=>[i,j])).flat().filter(([i,j])=>(Math.min(i-j,n-i+j)<=k)!==!!b)
 return [graph(circle(n,185),e,list(n,i=>i+1))+txt(409,73,'度数  '+2*e.length/n,ink,21)+txt(409,120,'度和  '+2*e.length,teal,21,650)+txt(409,167,'边数  '+e.length,ink,21),`每个点有 ${2*e.length/n} 个邻点，共 **${n} × ${2*e.length/n} = 2 × ${e.length}** 个边端。`]
})
const V=[[81,55],[225,55],[225,185],[81,185]],E=[[0,1],[1,2],[2,3],[3,0],[0,2]]
lab('12.2','删边看连通分支','尝试删除桥或环中的一条边，留意右下方的尾点 E。',[slider('删边 0 保留　1–5 逐条删',5)],k=>{
 const p=[...V,[353,185]],e=E.slice(0,4).concat([[2,4]]),d=e.filter((_,i)=>i!==k-1)
 return [graph(p,d,[...'ABCDE'],k===5?[teal,teal,teal,teal,rust]:[])+seq(5,i=>{let [a,b]=e[i];return txt((p[a][0]+p[b][0])/2+9,(p[a][1]+p[b][1])/2-13,i+1,i+1===k?rust:ink)})+txt(440,74,'分支数',ink,19)+txt(440,124,k===5?2:1,teal,32),k===5?'CE 是割边。删它后 E 孤立，分支数增加。':k?'环上两端仍有替代路线，分支数不变。':'图连通，边 5 是 E 的唯一出口。']
})
lab('12.3','矩阵幂数出定长走法','点选矩阵任一格。行给起点，列给终点。允许重复走边。',[slider('步长',6,2,1),slider('格子编号',15,2)],(k,c)=>{
 const A=list(4,i=>list(4,j=>+E.some(([a,b])=>a===i&&b===j||a===j&&b===i)))
 let M=A
 for(let s=1;s<k;s++)M=M.map(row=>list(4,j=>row.reduce((v,x,r)=>v+x*A[r][j],0)))
 let i=c>>2,j=c%4
 return [graph(V,E,[...'ABCD'],list(4,x=>x===i?teal:x===j?rust:null))+tab([['幂 '+k,...'ABCD'],...M.map((r,i)=>['ABCD'[i],...r])],(a,b)=>a===i+1&&b===j+1?2:0,268,18,280,204,(s,i,j)=>i&&j?hot(s,1,4*(i-1)+j-1,'选取 '+i+' 到 '+j):s),`由 ${'ABCD'[i]} 到 ${'ABCD'[j]} 恰走 ${k} 步，共有 **${M[i][j]}** 种走法。`]
})
lab('12.4','同一张图找最短路和关键路径','调节边权，绿色标出选中路线。选择工程模式时，各条任务都必须完成。',[slider('直达权重',14,9,1),slider('第二段权重',10,4,1),slider('0 最短路　1 工程',1)],(a,b,k)=>{
 const z=(k?Math.max:Math.min)(a,b+3),c=z===a?teal:'#bccccc',d=z===b+3?teal:'#bccccc'
 return [graph([[89,177],[280,49],[471,177]],[[0,1,d,4],[1,2,d,4],[0,2,c,4]],[...'ABC'],[],21,true)+txt(166,89,3)+txt(391,89,b)+txt(280,199,a),`直达 ${a}，中转 3 + ${b} = ${b+3}。${k?'工程总工期取大者':'最短距离取小者'}，结果为 **${z}**。${a===b+3?'两条路线并列。':''}`]
})
lab('13.1','一笔走完每条边','依次增加对角线，橙色点的度为奇数。拖动步数查看走法。',[slider('对角线条数',2,1),slider('尝试步数',5,3)],(d,n)=>{
 const e=[...E,[1,3]].slice(0,4+d),u=[0,1,2,3,0,2].slice(0,5+d),path=u.slice(0,n+1),deg=list(4,i=>e.filter(a=>a.includes(i)).length)
 const done=e.map(([i,j])=>path.some((v,k)=>k&&((v===i&&path[k-1]===j)||(v===j&&path[k-1]===i))))
 return [graph(V,e.map((x,k)=>[...x,done[k]?teal:'#bdd1d1',done[k]?5:2]),[...'ABCD'],deg.map(t=>t%2?rust:teal),20)+txt(396,73,'奇度点　'+2*d,ink,21)+txt(396,123,'已走　'+done.filter(Boolean).length+' 条边',ink,18)+txt(396,173,['可闭合','开路线','无法一笔画'][d],d===2?rust:teal,21,650),`当前路线 **${path.map(i=>'ABCD'[i]).join(' → ')}**。${d===2?'所有点度为奇数，当前走法无法覆盖全部边。':'每条高亮边恰用一次。'}`]
})
lab('13.2','两个环共用一个点','添加跨边，检查能否从左环到右环再返回。',[slider('跨边数',1)],k=>{
 const p=[[280,120],[120,48],[120,192],[440,48],[440,192]]
 const e=[[0,1],[1,2],[2,0],[0,3],[3,4],[4,0],...(k?[[1,3]]:[])]
 return [graph(p,e.map(([a,b],i)=>[a,b,k&&i!==0&&i!==3?teal:'#9cb6b1',k&&i!==0&&i!==3?4:2]),[...'ABCDE'],[rust],21),k?'一条哈密顿循环为 **A → C → B → D → E → A**。':'删掉 A 后余下两个分支，故不可能有哈密顿循环。此时反倒可以走完所有边一次并回起点。']
})
lab('14.1','Kruskal 逐条选边','依次考虑权为 1 至 6 的边。橙色为被拒绝的边，绿色为已经选入的边。',[slider('已检查边数',6,4)],k=>{
 const p=[[110,68],[280,38],[450,68],[191,190],[369,190]],e=[[0,1],[0,3],[1,3],[1,2],[3,4],[2,4]]
 const d=[0,1,2,3,4];let sum=0,last='等待第一条边。'
 const edges=e.map(([a,b],i)=>{
  if(i>=k)return [a,b,'#bfcdce']
  if(d[a]===d[b]){last=`权 ${i+1} 的边两端已连通，跳过以免成环。`;return [a,b,rust,2]}
  const old=d[b];d.forEach((x,j)=>{if(x===old)d[j]=d[a]})
  sum+=i+1;last=`权 ${i+1} 的边连接不同分支，选入。`;return [a,b,teal,5]
 })
 return [graph(p,edges,[...'ABCDE'])+e.map(([a,b],i)=>txt((p[a][0]+p[b][0])/2+(i===2?14:0),(p[a][1]+p[b][1])/2-17,i+1)).join(''),`${last} 已选边权和为 **${sum}**。${k>=5?'四条边已经连通全部顶点。':''}`]
})
lab('14.2','环上的两种颜色','调节顶点数，再尝试去掉首尾边。橙色线表示两端同色。',[slider('顶点数',12,7,3),slider('闭合环',1,1)],(n,k)=>{
 const bad=n%2&&k
 return [graph(circle(n,192),list(n-1+k,i=>[i,(i+1)%n,bad&&i===n-1?rust:'#89a6ad',bad&&i===n-1?6:3]),list(n,i=>i+1),list(n,i=>i%2?blue:teal),16)+txt(422,92,bad?'出现冲突':'着色成功',bad?rust:teal,23,650)+txt(422,144,bad?'至少 3 色':'可用 2 色',ink,19),bad?'奇环两端被迫同色，闭合时冲突。删掉这条边再试。':'每条边连接两个不同颜色的顶点，满足二分条件。']
})
lab('14.3','逐条添加平面图的弦','从一个六边形出发，数清所有面，包括外面那一块。',[slider('新增弦数',3,2)],k=>{
 const p=circle(6,169),e=list(6,i=>[i,(i+1)%6]).concat(list(k,i=>[0,2+i,rust,3]))
 return [graph(p,e,list(6,i=>i+1))+txt(410,74,'顶点 6　边 '+(6+k))+txt(410,118,'面数 '+(2+k),teal,23,650)+txt(410,159,'6 − '+(6+k)+' + '+(2+k)+' = 2',ink,20),`添加 ${k} 条弦后，内部有 ${k+1} 个面。每多一条弦就多一个面，欧拉公式始终成立。`]
})
lab('15.1','启动一次转移','左边是空闲令牌，右边是占用令牌。点击申请、释放，观察资源在两个位置之间转移。',[slider('占用数',1)],v=>{
 let s=arrow(114,111,263,58,bit(!v),2,4)+arrow(295,58,446,111,teal,2,43)+arrow(446,129,296,185,bit(v),2,4)+arrow(263,185,114,129,teal,2,43)
 s+=seq(2,i=>dot(114+332*i,120,43,white,teal)+txt(114+332*i,191,i?'占用':'空闲')+(i===v?dot(114+332*i,120,12,teal):''))
 s+=seq(2,i=>hot(rect(253,35+i*128,54,43,i===v?teal:'#dce6e5',6)+txt(280,56+i*128,i?'释放':'申请',i===v?white:ink,17),0,i===v?1-v:v,i?'释放':'申请'))
 return [s,`当前标识 **(${1-v}, ${v})**，只能${v?'释放':'申请'}。灰色转移缺少输入令牌，点击它不会改变状态。`]
})
})()

'use strict';
const fs=require('fs'), vm=require('vm'),path=require('path'),assert=require('assert/strict')
process.chdir(path.resolve(__dirname,'..'))
const katex=require('../vendor/katex.min.js')
const sandbox={CH:{},HW:{},LAB:{}}
vm.createContext(sandbox)
for(const f of ['data/course','data/first-steps','data/questions','assets/figures','assets/labs','assets/diagrams'])vm.runInContext(fs.readFileSync(f+'.js','utf8'),sandbox,{filename:f})
const firstSteps=vm.runInContext('FIRST_STEPS',sandbox)
let num=0,fail=0,exprs=0,diagrams=0
const test=(x,id)=>{
 if(typeof x==='object'){Object.values(x).forEach(v=>test(v,id));return}
 if(typeof x!=='string')return
 const stripped=x.replace(/(\${1,2})([^$]+?)\1/g,(_,a,b)=>{
   try{katex.renderToString(b,{throwOnError:true,strict:'ignore',displayMode:a.length===2});exprs++}
   catch(e){console.log(id,b,e.message);fail++}
   return ''
 })
 if(stripped.includes('$')){console.log(id,'unpaired',stripped);fail++}
}
const {CH,LAB,HW}=sandbox
const lessonCount=[8,6,4,6,6,4,4,4,6,4,5,4,2,3,1]
assert.deepEqual(Object.keys(firstSteps).sort(),Object.keys(LAB).sort())
const priorLessons=new Set()
lessonCount.forEach((count,i)=>assert.equal(CH[i+1].length,count))
for(const [c,chapter] of Object.entries(CH))chapter.forEach((o,j)=>{
 const id=c+'.'+(j+1);test(o,id);assert.ok(o.quiz[1][o.quiz[2]]);assert.ok(o.parts.length>=2)
 const lab=LAB[id];assert.ok(lab,id);test(lab,id)
 const [prior,question,options,correct,why,values,guide]=firstSteps[id]
 assert.ok(!prior||priorLessons.has(prior),id+' prerequisite')
 priorLessons.add(id)
 assert.ok(question&&why&&guide&&options[correct]&&new Set(options).size===2,id)
 assert.equal(values.length,lab.controls.length,id)
 values.forEach((v,i)=>{
   const [,min,max,step]=lab.controls[i],ticks=(v-min)/step
   assert.ok(v>=min&&v<=max&&Math.abs(ticks-Math.round(ticks))<1e-8,id+' slider '+i)
 })
 test(firstSteps[id],id)
 const [chart,result]=lab.draw(...values,1)
 assert.ok(!/undefined|NaN/.test(chart+result),id)
 test(result,id)
 for(const k of [1,2,4]){
  const [s,v]=lab.draw(...lab.controls.map(a=>a[k]),1)
  assert.ok(!/undefined|NaN/.test(s+v),id);test(v,id)
 }
})
const expected=[47,22,4,47,80,23,6,23,59,19,50,44,11,35,14]
expected.forEach((n,i)=>assert.deepEqual(Array.from(HW[i+1],q=>q.n),Array.from({length:n},(_,j)=>j+1)))
for(const [c,chapter] of Object.entries(HW)){
 const numbers=new Set()
 for(const o of chapter){
  const id=c+'-'+o.n;num++;assert.ok(!numbers.has(o.n),id);numbers.add(o.n)
  assert.ok(o.title&&o.steps.length&&o.idea&&o.law&&o.question&&o.answer&&o.check,id)
  for(const r of o.refs){let [n,j]=r.split('.');assert.ok(CH[n]?.[j-1],id+' -> '+r)}
  test(o,id)
  for(const d of [o.diagram,o.promptDiagram])if(d){assert.ok(!/NaN|undefined/.test(d),id);diagrams++}
 }
}
console.log({sections:Object.keys(LAB).length,warmups:priorLessons.size,tasks:num,diagrams,exprs,fail})
assert.equal(fail,0)

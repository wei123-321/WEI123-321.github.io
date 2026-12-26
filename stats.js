'use strict';
// All outcomes use 90 minutes including stoppage time. No score parsing from prose.
const Archive=(()=>{
 const labels={H:'主胜',D:'平局',A:'客胜',HD:'主队不败',DA:'客队不败',HA:'分胜负',B:'双方进球',N:'至少一队未进球',X:'暂不判断'}
 const valid=k=>Object.hasOwn(labels,k)||/^(?:HCP|ACP|O|U|HO|HU|AO|AU):[-+]?\d+(?:\.5)?$/.test(k)
 const group=k=>!k||k==='X'?'暂不判断':['H','A','D'].includes(k)?'胜平负':['HD','DA','HA'].includes(k)?'双重机会':['B','N'].includes(k)?'双方进球':/CP:/.test(k)?'净胜幅度':/^[HA][OU]/.test(k)?'球队进球':'总进球'
 const comparable=(...ks)=>{
  if(ks.some(k=>!valid(k)||k==='X'))return false
  const topic=k=>['胜平负','双方进球'].includes(group(k))?group(k):k.replace(/([OU]):/,'T:')
  return ks.every(k=>topic(k)===topic(ks[0]))
 }
 const result=(k,a,b)=>{
  if(!k||!valid(k)||k==='X'||![a,b].every(v=>Number.isInteger(v)&&v>=0))return null
  if(['B','N'].includes(k))return (a*b>0)===(k==='B')
  if(!k.includes(':'))return k.includes(a>b?'H':a===b?'D':'A')
  const [x,y]=k.split(':'),n=Number(y)
  const delta=x.endsWith('CP')?(x==='HCP'?a-b:b-a)+n:
    ((x.length===1?a+b:x[0]==='H'?a:b)-n)*(x.endsWith('O')?1:-1)
  return delta===0?'push':delta>0
 }
 const bool=x=>typeof x==='boolean'
 function baseline(k,odds){
  if(!['H','D','A','HD','DA','HA'].includes(k)||!Array.isArray(odds)||odds.length!==3||!odds.every(n=>Number.isFinite(n)&&n>1))return null
  const a=odds.map(o=>1/o),sum=a.reduce((x,y)=>x+y)
  return a.reduce((x,v,i)=>x+(k.includes('HDA'[i])?v/sum:0),0)
 }
 const points=(rows,key='out')=>{
  const ok=rows.filter(r=>bool(r[key])),hit=ok.filter(r=>r[key]).length
  return {hit,n:ok.length,rate:ok.length?hit/ok.length:null,push:rows.filter(r=>r[key]==='push').length}
 }
 const id=(date,m)=>date+'|'+m.id
 function compile(days){
  const results=new Map(),records=[],pairs=[],seen=new Set()
  const sorted=[...days].sort((a,b)=>a.date.localeCompare(b.date))
  for(const d of sorted){
   for(const row of [...d.review.rows,...(d.corrections||[])]){
    const key=id(row.date||d.review.date,row)
    if(!results.has(key)||row.corrected||results.get(key).state!=='finished')results.set(key,row)
   }
  }
  for(const d of sorted){
   const these=[]
   if(seen.has(d.date))continue
   seen.add(d.date)
   for(const m of d.matches){
    const key=id(d.date,m)
    if(seen.has(key))continue
    seen.add(key)
    const r=results.get(key),s=r?.teams===m.teams&&r.state==='finished'&&r.ft?.length===2?r.ft:[]
    const judge=k=>result(k,s[0],s[1])
    const ref=/^(\d+)[:：-](\d+)/.exec(m.score)
    const hit=ref&&bool(judge('H'))?Number(ref[1])===s[0]&&Number(ref[2])===s[1]:null
    const dir=ref?judge(+ref[1]>+ref[2]?'H':+ref[1]===+ref[2]?'D':'A'):null
    const latest=m.revisions?.at(-1)
    const lock=m.revisions?.find(v=>v.officialSingle&&['H','D','A'].includes(v.code))
    const pick=lock?.code||m.pick
    const row={date:d.date,original:m,originalOut:judge(m.pick),m:lock?{...m,pick,final:lock.text,level:lock.level,focus:false,study:'',different:false}:m,r:r?.teams===m.teams?r:null,ft:s,hit,dir,out:judge(pick),initial:judge(m.first),editor:judge(m.ref),revised:latest?judge(latest.code):null,base:baseline(pick,lock?lock.sp:m.sp),kind:group(pick)}
    records.push(row);these.push(row)
   }
   for(const ids of d.pairs||[]){
    const items=ids.map(i=>these.find(e=>e.m.id===i))
    pairs.push({date:d.date,ids,out:items.every(x=>bool(x?.originalOut))?items.every(x=>x.originalOut):null})
   }
  }
  return {records,pairs}
 }
 function benchmark(rows){
  const a=rows.filter(r=>Number.isFinite(r.base)&&bool(r.out)),p=points(a)
  return {...p,mean:a.length?a.reduce((n,r)=>n+r.base,0)/a.length:null}
 }
 function permitted(k,line){
  if(!valid(k))return false
  if(/^[HA]CP:\+?0\.5$/.test(k))return false
  if(!['HD','DA'].includes(k))return true
  return Number.isInteger(line)&& (k==='HD'?line>0:line<0)
 }
 const legacy=m=>!permitted(m.pick,m.homeHandicap)
 return {permitted,legacy,labels,valid,comparable,result,baseline,points,compile,benchmark,group,bool}
})()
if(typeof module!=='undefined')module.exports=Archive

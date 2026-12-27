'use strict'
if(!document.getElementById('historyTab')){
 // Old cached HTML can outlive the new assets during a rolling deployment.
 if(!location.search.includes('edition=5'))location.replace('?edition=5')
}else{
const $=id=>document.getElementById(id)
function el(tag,cls,...items){
 const x=document.createElement(tag)
 if(cls)x.className=cls
 for(const child of items)if(child!=null)x.append(child)
 return x
}
const p=(text,cls='small')=>el('p',cls,text),div=(cls,...a)=>el('div',cls,...a)
function button(text,cls,fn){
 const b=el('button',cls,text);b.onclick=fn;return b
}
const A=Archive,root=$('report'),picker=$('dates')
const pct=n=>Number.isFinite(n)?(100*n).toFixed(1)+'%':'—'
const diff=n=> (n>0?'+':'')+(n*100).toFixed(1)+' 个百分点'
const dateFmt=new Intl.DateTimeFormat('zh-CN',{timeZone:'Asia/Shanghai',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'})
const at=t=>t?dateFmt.format(new Date(t)):'—'
const short=m=>m.final.split('。')[0]
const label=v=>v===true?'命中':v===false?'未中':v==='push'?'走盘':'未判定'
const state=v=>el('strong',v===true?'good':v===false?'bad':'small',label(v))
const oldPick=m=>A.legacy?A.legacy(m):['HD','DA'].includes(m.pick)
const current=m=>m.revisions?.find(v=>v.officialSingle)||m.revisions?.at(-1)
const headline=m=>current(m)?.officialSingle?current(m).text:short(m)
const metric=(n,t)=>el('span','',el('b','',String(n)),t)
const field=(t,v)=>div('field',el('h3','',t),p(v||'—',''))
const heading=(a,b)=>div('menu',el('h2','',a),typeof b==='string'?p(b):b)
const hint=(h,t)=>div('empty',el('h2','',h),p(t))
function table(head,rows){
 const row=(r,tag)=>el('tr','',...r.map(v=>el(tag,'',v)))
 return div('table',el('table','',el('thead','',row(head,'th')),el('tbody','',...rows.map(x=>row(x,'td')))))
}
function sources(pairs=[]){
 const links=div('links')
 for(const [text,href] of pairs)if(/^https:\/\//.test(href)){
  const a=el('a','',text);a.href=href;a.target='_blank';a.rel='noopener noreferrer';links.append(a)
 }
 return el('details','more',el('summary','','数据来源与核验'),links)
}
function opening(d){
 const ms=d.matches,focus=ms.filter(m=>m.focus&&!oldPick(m)),study=ms.filter(m=>m.study&&!oldPick(m))
 if(!ms.length){root.append(hint(d.status==='empty'?'体彩当期暂无在售场次':'当期场次尚未核实',d.note),sources(d.sources));return}
 const open=m=>()=>{
  const card=$('match'+m.id)
  card.open=true;card.querySelector('summary').focus({preventScroll:true});card.scrollIntoView({block:'start'})
 }
 root.append(div('metrics',metric(d.verifiedCount?ms.length+' / '+d.verifiedCount:ms.length,d.verifiedCount?'已分析 / 当期':'已核实'),metric(focus.length,'今日重心'),metric(study.length,'重点研究'),metric(ms.filter(m=>m.time.includes('次日')).length,'次日凌晨')))
 const desk=div('desk')
 const lead=el('section','',el('h2','','★ 今日重心',el('small','','证据优先')))
 for(const m of focus)lead.append(button(m.id.slice(-3)+'　'+headline(m),'primary',open(m)),p(current(m)?current(m).status+' · '+current(m).reason:m.focusWhy||m.case))
 if(!focus.length)lead.append(p('本期没有符合条件的重心。'))
 desk.append(lead)
 if(study.length){
  const right=el('section','',el('h2','','重点研究',el('small','',d.originalFocus?.length?'旧标记见复盘':'点击查看反证')))
  for(const m of study){
   const b=button(m.id.slice(-3)+'　'+headline(m),'quick',open(m))
   b.append(el('span','',m.study+' ›'));right.append(b)
  }
  desk.append(right)
 }
 root.append(desk)
 for(const pair of d.pairs||[]){
  const members=pair.map(id=>ms.find(m=>m.id===id))
  if(members.every(m=>m&&!oldPick(m)))root.append(div('pair',el('b','','组合观察'),members.map(m=>m.id.slice(-3)+' '+short(m)).join('  ×  ')+'　·　按首版同时成立，单独复盘'))
 }
 if(d.scoringNote)root.append(p(d.scoringNote,'notice'))
 const past=ms.filter(m=>oldPick(m)&&!current(m))
 const reviewed=ms.filter(m=>current(m)?.edition==='V42.2'&&oldPick(m))
 if(reviewed.length)root.append(p('V42.2 复核 · '+reviewed.map(m=>m.id.slice(-3)).join('、')+' 原判断涉及让球方，按新规则暂停。展开查看原因，首版单独复盘。','notice'))
 if(past.length)root.append(p('旧版存档 · '+past.map(m=>m.id.slice(-3)).join('、')+' 缺少可追溯的让球记录，仅保留原判断供复盘，不列入当前重心、研究或组合。','notice'))
 root.append(heading('全部赛事',d.status==='partial'?'部分核验 · 点击场次展开':'点击场次展开'))
 root.append(div('cols',...['竞彩编号','北京时间','对阵','最终结论','证据 · 覆盖'].map(x=>el('span','',x))))
 let split=false
 for(const m of ms){
  if(!split&&m.time.includes('次日')){
   const next=new Date(Date.parse(d.date)+86400000).toISOString().slice(5,10)
   root.append(div('break',next+'　次日凌晨 · 仍属本期'));split=true
  }
  const rev=current(m),[level,count]=(rev?.level||m.level).split(/\s+/)
  const s=el('summary','',el('span','',m.id),el('span','',m.time.replace('次日','').trim()),el('b','',m.teams),
    el('strong','',rev?.officialSingle?rev.text:d.scoringEdition==='V42.3'&&m.pick==='H'?'主胜 · '+short(m).replace(/胜$/,''):oldPick(m)?'旧版存档 · 展开查看':headline(m)),el('span','level '+(level==='充分'?'good':''),level,el('em','',count||'')))
  const meta=[m.league,rev?.edition|| (oldPick(m)?'旧版存档':m.study|| (m.focus?'今日重心':'')),rev?.status||m.check,at(m.locked||d.locked||d.checked)+' 首版锁定'].filter(Boolean).join('　·　')
  const base=A.baseline(m.pick,m.sp)
  const box=div('detail',p(meta,'notice'),div('grid',
    field('核心依据 · '+(m.mechanism||'赛前判断'),m.case||m.evidence),
    field('最强反证',m.against||m.risk),
    field('数据对比 · 主队 / 客队',m.metrics),
    field('阵容变化',m.lineup),
    field('首发公布时复核',m.trigger||m.risk),
    field(rev?'首版判断 · 仅供复盘':'初判与最终结论',m.initial+'。'+m.final)))
  if(Number.isInteger(m.homeHandicap))box.append(p('体彩主队让球数 '+(m.homeHandicap>0?'+':'')+m.homeHandicap+' · '+at(m.lineAt),'meta'))
  if(m.risk)box.append(field(rev?'首版评级与数据缺口':'评级说明与数据缺口',m.risk))
  if(rev||m.check==='重新评估')box.prepend(p(rev?at(rev.at)+' · '+(rev.officialSingle?'单选锁定':rev.status)+' · '+rev.text+'。'+rev.reason:'存在需要重估的反证，原判断保留复盘。','warn'))
  box.append(p('参考比分 '+m.score+'　·　赛前参考 '+m.editor,'meta'))
  if(m.market)box.append(p(m.market,'meta'))
  box.append(p(base==null?(['胜平负','双重机会'].includes(A.group(m.pick))?'缺少同口径赛前报价。':'本项不与胜平负报价直接比较。'):(rev?'首版市场基准 ':'同口径市场基准 ')+pct(base)+' · '+at(m.spAt)+' 记录，非独立预测。','meta'))
  if(rev){
   if(rev.officialSingle&&rev.sp)box.append(p('单选市场基准 '+pct(A.baseline(rev.code,rev.sp))+' · '+at(rev.spAt)+' 快照，非预测概率。','meta'))
   box.append(p('首版：'+short(m),'meta'))
   for(const v of m.revisions.slice(0,-1))box.append(p(at(v.at)+' · '+v.status+' · '+v.text+'。'+v.reason,'meta'))
  }
  const card=el('details','match',s,box);card.id='match'+m.id;root.append(card)
 }
 root.append(p(d.coverage||d.note,'notice'),p('评级旁的数字表示资料覆盖数。5/5 仍可能有关键反证。'+(d.groupsAt?' 分组记录于 '+at(d.groupsAt)+'。':'')),sources(d.sources))
}
function breakdown(rows){
 const n=A.points(rows)
 return div('metrics',metric(rows.length,'场次'),metric(n.hit,'命中'),metric(n.n-n.hit,'未中'),metric(n.push,'走盘'),metric(rows.length-n.n-n.push,'未判'))
}
function review(d,next,all){
 const date=d?.date||next?.review.date
 const pre=all.records.filter(x=>x.date===date)
 const reviewed=next?.review
 if(!pre.length){
  root.append(hint(d?.status==='empty'?'无待复盘场次':'暂无可复盘记录',reviewed?.note||d?.note||'缺少已锁定的赛前记录。'))
 }else{
  root.append(breakdown(pre),byType(pre))
  if(!reviewed&&!pre.some(x=>x.ft.length))root.append(p('等待正式赛果。本期赛前判断已归档。','notice'))
  for(const x of pre){
   const {m,r,ft}=x
   const score=ft.length?r.score:(r?.state==='postponed'?'延期':r?.state==='unknown'?'无法核实':'待赛果')
   const tags=[x.original?.focus&&current(m)?.officialSingle?'首版重心':'',m.focus?'今日重心':'',m.study,d.originalFocus?.includes(m.id)?'原重心':''].filter(Boolean)
   const fields=div('grid',field('最终结论',short(m)+' · '+label(x.out)),field('独立初判',m.initial+' · '+label(x.initial)),
    field('赛前参考',m.editor+' · '+label(x.editor)),field('参考比分',m.score+' · '+(x.hit?'比分全中':x.dir?'方向对，比分错':x.dir===false?'方向错':'未判定')),
    field('复盘',r?.reason||'尚无赛果分析。'),field('标记',tags.join(' · ')||'常规场次'))
   if(current(m)?.officialSingle)fields.append(field('首版 · 仅供对照',short(x.original)+' · '+label(x.originalOut)))
   else if(current(m))fields.append(field('修订判断',current(m).text+' · '+label(x.revised)))
   root.append(el('details','record',el('summary','',m.id,el('b','',m.teams),score,state(x.out)),div('detail',fields)))
  }
  for(const x of all.pairs.filter(x=>x.date===date))root.append(p('组合观察　'+x.ids.join(' × ')+'　'+label(x.out),'notice'))
  for(const s of reviewed?.comments||[])root.append(p(s,'notice'))
 }
 if(reviewed?.sources?.length)root.append(sources(reviewed.sources))
}
function byType(rows){
 return statsTable(unique(rows.map(r=>r.kind)).map(k=>[k,rows.filter(r=>r.kind===k)]))
}
function statsTable(groups){
 return table(['项目','记录','有效','命中','走盘','命中率'],groups.map(([title,rows,key])=>{
  const t=A.points(rows,key)
  const categories=new Set(rows.filter(r=>r.m&&typeof r[key||'out']==='boolean').map(r=>key==='dir'||key==='hit'?key:A.group(({originalOut:r.original?.pick,editor:r.m.ref,initial:r.m.first,revised:current(r.m)?.code})[key]||r.m.pick)))
  return [title,rows.length,t.n,t.hit,t.push,categories.size>1?'分项查看':pct(t.rate)]
 }))
}
const unique=a=>[...new Set(a)]
function trendPoints(rows){
 const totals=new Map()
 for(const r of rows){
  if(r.kind!=='胜平负'||typeof r.out!=='boolean')continue
  const x=totals.get(r.date)||{hit:0,n:0}
  x.hit+=Number(r.out);x.n++;totals.set(r.date,x)
 }
 let n=0,hit=0
 const pts=[...totals.keys()].sort().map(date=>{
  const t=totals.get(date);n+=t.n;hit+=t.hit
  return {date,hit,n,rate:hit/n}
 })
 return n>=10&&pts.length>=3?pts:[]
}
function drawTrend(rows,area){
 const pts=trendPoints(rows)
 if(!pts.length)return
 const svg=(tag,props,text)=>{
  const e=document.createElementNS('http://www.w3.org/2000/svg',tag)
  for(const [k,v] of Object.entries(props))e.setAttribute(k,v)
  if(text)e.textContent=text
  return e
 }
 const chart=svg('svg',{viewBox:'0 0 540 152',role:'img','aria-label':'本期累计胜平负单选命中率，由 '+pct(pts[0].rate)+' 至 '+pct(pts.at(-1).rate)})
 for(const y of [12,67,122]){
  chart.append(svg('line',{x1:49,x2:514,y1:y,y2:y,stroke:'#dedbd5'}),svg('text',{x:1,y:y+4},Math.round((122-y)/1.1)+'%'))
 }
 const x=i=>49+i*465/(pts.length-1),y=t=>122-110*t.rate
 chart.append(svg('polyline',{points:pts.map((t,i)=>x(i)+','+y(t)).join(' '),fill:'none',stroke:'#982f2b','stroke-width':2}))
 pts.forEach((t,i)=>{
  const dot=svg('circle',{cx:x(i),cy:y(t),r:pts.length>40?1.5:3,fill:'#982f2b'})
  dot.append(svg('title',{},t.date+' · '+t.hit+'/'+t.n+' · '+pct(t.rate)));chart.append(dot)
  if([0,Math.floor(pts.length/2),pts.length-1].includes(i))chart.append(svg('text',{x:x(i),y:146,'text-anchor':'middle'},t.date.slice(5)))
 })
 area.append(heading('胜平负走势','所选时段内累计命中率'),div('trend',chart))
}
function overview(rows,area,total){
 const categories=unique(rows.filter(r=>r.m.pick!=='X').map(r=>r.kind)),focus=rows.filter(r=>r.m.focus)
 const f=A.points(focus),n=A.points(rows)
 const mixed=new Set(focus.map(r=>r.kind)).size>1
 const count=rows.filter(r=>r.m.pick&&r.m.pick!=='X').length
 const tile=(name,value,sub)=>div('tile',el('span','',name),el('b','',String(value)),p(sub))
 const summary=(t,group)=>t.n?t.hit+' / '+t.n+' 命中':group.length?group.length+' 场 · 暂无有效结果':'暂无记录'
 area.replaceChildren(div('overview',
  categories.length===1?tile(categories[0]+'命中率',pct(n.rate),summary(n,rows)):tile('最终结论',n.hit+' 中 '+(n.n-n.hit)+' 错','命中率按类型分别统计'),
  tile('每日重心命中率',mixed?'分项查看':pct(f.rate),mixed?'详见深度分析':summary(f,focus)),
  tile('有效预测场次',n.n,(count-n.n-n.push)+' 未判 · '+n.push+' 走盘'),
  tile('判断覆盖率',pct(count/total),count+' / '+total+' 场已判断')))
 const category=r=>r.kind==='双重机会'?(r.m.pick==='HA'?'分胜负':oldPick(r.m)?'不败（旧版）':'受让方不败'):r.kind==='胜平负'?'胜平负单选':r.kind
 const data=rows.filter(r=>r.m.pick!=='X')
 if(data.length){
  area.append(heading('分类表现','未判和走盘不计入命中率'),table(['判断类型','命中 / 有效','命中率'],unique(data.map(category)).map(k=>{
   const t=A.points(data.filter(r=>category(r)===k))
   return [k,t.n?t.hit+' / '+t.n:'待判',pct(t.rate)]
  })))
 }
 drawTrend(rows,area)
}
function historyPage(days){
 const {records,pairs}=A.compile(days)
 const first=span?new Date(Date.parse(today)-(span-1)*86400000).toISOString().slice(0,10):'0000-01-01'
 const within=r=>r.date>=first&&r.date<=today
 const all=records.filter(within),area=div(''),filters=div('filters')
 function filter(label,items){
  const sel=el('select');sel.setAttribute('aria-label',label);sel.append(new Option(label,''))
  for(const v of unique(items))sel.append(new Option(v,v))
  sel.onchange=draw;filters.append(sel);return sel
 }
 const versions=unique(days.filter(d=>d.matches.length).map(d=>d.scoringEdition||d.edition||'V42')).sort().reverse()
 const version=filter('按版本查看',versions)
 if(versions.length===1)version.hidden=true
 if(versions.length){version.value=versions[0];version.options[0].disabled=true}
 const edition=date=>{const d=days.find(x=>x.date===date);return d?.scoringEdition||d?.edition||'V42'}
 const leagues=filter('所有赛事',all.map(e=>e.m.league)),kind=filter('所有判断',all.map(e=>e.kind))
 root.replaceChildren(heading('成绩总览',filters),area)
 let expanded=false
 function draw(){
  const rows=all.filter(e=>(!version.value||edition(e.date)===version.value)&&(!leagues.value||leagues.value===e.m.league)&&(!kind.value||kind.value===e.kind))
  const scored=rows.filter(x=>x.m.pick&&x.m.pick!=='X')
  const groups=[['最终结论',scored],['今日重心',rows.filter(x=>x.m.focus)],['重点研究',rows.filter(x=>x.m.study)],['观点分歧',rows.filter(x=>x.m.different)],['证据充分',rows.filter(x=>x.m.level.startsWith('充分'))],['证据有限',rows.filter(x=>x.m.level.startsWith('有限'))],['证据不足',rows.filter(x=>x.m.level.startsWith('不足'))]]
  const old=rows.filter(x=>days.find(d=>d.date===x.date)?.originalFocus?.includes(x.m.id))
  if(old.length)groups.push(['原重心',old])
  if(!leagues.value&&!kind.value)groups.push(['组合（组）',pairs.filter(x=>within(x)&&(!version.value||edition(x.date)===version.value))])
  if(!rows.length){area.replaceChildren(hint('暂无样本','所选范围没有已归档的场次。'));return}
  const total=leagues.value||kind.value?rows.length:days.filter(d=>within(d)&&edition(d.date)===version.value).reduce((a,d)=>a+Math.max(d.verifiedCount||0,d.matches.length),0)
  overview(rows,area,total||rows.length)
  area.append(heading('每日复盘',version.value+' · 按销售日'))
  for(const date of unique(rows.map(x=>x.date)).sort().reverse()){
   const rs=rows.filter(x=>x.date===date),n=A.points(rs),b=button(date,'daylink',()=>{selected=date;go('post')})
   b.append(el('span','',rs.length+' 场 · '+(n.n?n.n+' 场已判':n.push?'走盘 '+n.push:'暂无有效结果')+'　›'));area.append(b)
  }
  const deep=el('details','more deep',el('summary','','深度分析',el('span','small','市场对照、分组与分项记录')))
  deep.open=expanded;deep.ontoggle=()=>{if(deep.isConnected)expanded=deep.open}
  area.append(deep)
  deep.append(heading('分组记录','按赛前标记'),statsTable(groups))
  const focus=rows.filter(x=>x.m.focus)
  if(new Set(focus.map(x=>x.kind)).size>1)deep.append(heading('重心分类','分别统计'),byType(focus))
  if(rows.some(r=>['胜平负','双重机会'].includes(r.kind)))deep.append(heading('同口径市场对照','仅限胜平负及双重机会'))
  const lines=[]
  for(const k of ['胜平负','双重机会']){
   const rs=rows.filter(r=>r.kind===k),z=A.benchmark(rs),available=rs.filter(r=>r.base!=null)
   if(!rs.length)continue
   const mean=available.reduce((s,x)=>s+x.base,0)/available.length
   lines.push([k,available.length,pct(mean),z.n,pct(z.rate),pct(z.mean),z.n?diff(z.rate-z.mean):'—'])
  }
  if(lines.length)deep.append(table(['判断','快照数','快照均值','已判','命中率','配对基准','差值'],lines))
  if(lines.length)deep.append(p('快照均值含待赛场次。差值仅使用有赛前报价且已判定的同一组比赛。样本少时不作优劣推断。','notice'))
  const same=rows.filter(x=>A.comparable(x.m.pick,x.m.first,x.m.ref))
  deep.append(heading('三方同题对照','同一场次、同一命题'),statsTable([['赛前参考',same,'editor'],['独立初判',same,'initial'],['最终结论',same]]),
   heading('分项记录','各自独立统计'),statsTable([['参考方向',rows.filter(r=>r.m.score!=='—'),'dir'],['精确比分',rows.filter(r=>r.m.score!=='—'),'hit'],['参考主张',rows.filter(r=>r.m.ref&&r.m.ref!=='X'),'editor'],['独立初判',rows.filter(r=>r.m.first&&r.m.first!=='X'),'initial'],['赛前修订',rows.filter(r=>current(r.m)&&!current(r.m).officialSingle),'revised'],['原判断对照',rows.filter(r=>current(r.m)?.officialSingle),'originalOut']]))
  for(const field of ['league']){
   const group=x=>field==='kind'?x.kind:x.m.league
   deep.append(heading(field==='kind'?'按判断类型':'按赛事'),statsTable(unique(rows.map(group)).map(g=>[g,rows.filter(x=>group(x)===g)])))
  }

 }
 draw()
}
const today=new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Shanghai'}).format(new Date())
let selected='',view='pre',span=7,dates=[],seq=0
const cache=new Map()
async function read(url){
 const r=await fetch(url,{cache:'no-store'});if(!r.ok)throw Error('请求失败')
 return r.json()
}
function day(date){
 if(!date)return Promise.resolve(null)
 if(!cache.has(date))cache.set(date,read('days/'+date+'.json').then(d=>{if(d.date!==date)throw Error('日期错误');return d}).catch(e=>{cache.delete(date);throw e}))
 return cache.get(date)
}
async function loadMany(list){
 const queue=[...list],out=[]
 await Promise.all(Array.from({length:Math.min(5,queue.length)},async()=>{while(queue.length)out.push(await day(queue.shift()))}))
 return out
}
function failure(){root.replaceChildren(hint('数据暂时无法完整读取','未将缺失数据计为零。'),button('重新读取','link',()=>location.reload()))}
async function go(page){
 const rev=++seq,prev=view;view=page
 for(const id of ['pre','post','historyTab'])$(id).setAttribute('aria-pressed',String(page===id))
 const hist=page==='historyTab'
 $('picker').hidden=hist;$('ranges').hidden=!hist
 for(const b of $('ranges').children)b.setAttribute('aria-pressed',String(+b.dataset.span===span))
 root.replaceChildren(p('读取中…'));$('stamp').textContent=''
 try{
  if(hist){
   $('title').textContent='历史成绩'
   $('stamp').textContent='按北京时间销售日统计'
   const ds=await loadMany(dates.filter(d=>!span||Date.parse(today)-Date.parse(d)<span*86400000))
   if(rev===seq)historyPage(ds)
   return
  }
  const latest=await day(dates[0]);if(rev!==seq)return
  const options=page==='post'?unique([...dates,latest.review.date]).sort().reverse():dates
  if(prev==='pre'&&page==='post'&&selected===dates[0])selected=latest.review.date
  if(!options.includes(selected))selected=options[0]
  picker.replaceChildren(...options.map(d=>new Option(d,d)));picker.value=selected
  $('older').disabled=picker.selectedIndex===options.length-1;$('newer').disabled=picker.selectedIndex===0
  const d=await day(dates.includes(selected)?selected:null)
  if(rev!==seq)return
  const w=new Date(selected+'T12:00:00+08:00').toLocaleDateString('zh-CN',{weekday:'short',timeZone:'Asia/Shanghai'})
  $('title').replaceChildren(selected.slice(5).replace('-',' / '),el('span','',selected.slice(0,4)+' 年 · '+w+(page==='post'?' · 复盘销售日':'')))
  root.replaceChildren()
  if(page==='pre'){
   $('stamp').textContent=(d.scoringEdition||d.edition||'V42')+'　更新于 '+at(d.updated||d.checked)+' · 北京时间'
   opening(d)
  }else{
   const ds=await loadMany(dates.filter(s=>s>=selected))
   if(rev!==seq)return
   const next=ds.sort((a,b)=>b.date.localeCompare(a.date)).find(x=>x.review.date===selected)
   $('stamp').textContent=next?'复盘发布于 '+at(next.checked)+' · 北京时间':'暂无当日复盘'
   review(d,next,A.compile(ds))
  }
 }catch(e){if(rev===seq)failure()}
}
picker.onchange=()=>{selected=picker.value;go(view)}
for(const id of ['pre','post','historyTab'])$(id).onclick=()=>{if(id==='pre'&&view!=='pre')selected=dates[0];go(id)}
$('older').onclick=()=>{picker.selectedIndex++;picker.onchange()}
$('newer').onclick=()=>{picker.selectedIndex--;picker.onchange()}
for(const b of $('ranges').children)b.onclick=()=>{span=+b.dataset.span;go('historyTab')}
const dialog=document.querySelector('dialog')
$('help').onclick=()=>dialog.showModal()
dialog.querySelector('button').onclick=()=>dialog.close()
dialog.onclick=e=>{if(e.target===dialog&& !dialog.matches(':hover'))dialog.close()}
read('index.json').then(a=>{dates=a;selected=a[0];return go(view)}).catch(failure)
}

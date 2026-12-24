const $=id=>document.getElementById(id),el=(tag,txt,cls)=>{let n=document.createElement(tag);if(txt!=null)n.textContent=txt;if(cls)n.className=cls;return n};
let data,post=false,archive=[],request=0;
function fmt(t){return new Date(t+'T12:00:00+08:00').toLocaleDateString('zh-CN',{timeZone:'Asia/Shanghai',year:'numeric',month:'long',day:'numeric',weekday:'short'})}
function field(label,v){let p=el('p');p.append(el('b',label+'　'),document.createTextNode(v||'—'));return p}
function link(pair){let a=el('a',pair[0]);if(/^https:\/\//.test(pair[1])){a.href=pair[1];a.target='_blank';a.rel='noopener noreferrer'}return a}
function render(){
if(!data)return;let r=data.review,rows=post?r.rows:data.matches,date=post?r.date:data.date;
$('pre').classList.toggle('active',!post);$('post').classList.toggle('active',post);
$('pre').setAttribute('aria-pressed',String(!post));$('post').setAttribute('aria-pressed',String(post));$('head').textContent=post?'复盘销售日':'竞彩足球日报';$('sub').replaceChildren(document.createTextNode(date.slice(5).replace('-',' / ')),el('span',date.slice(0,4)+' 年 · '+fmt(date).slice(-2)));
$('stamp').textContent='更新于 '+new Date(data.checked).toLocaleString('zh-CN',{timeZone:'Asia/Shanghai',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hour12:false})+' · 北京时间';
let panel=el('div',null,'panel'),line=el('div',null,'line'),status=post?(rows.length?rows.length+' 场':'暂无判定'):({pending:'待核验',empty:'暂无在售场次',partial:'部分核验',ready:rows.length+' 场'})[data.status];
line.append(el('h2',post?'赛果对照':'当期赛事'),el('span',status,'tag '+(/待核验|部分核验/.test(status)?'pending':'')));panel.append(line);
if(!post&&rows.length){let cols=el('div',null,'cols');for(let s of ['竞彩编号','开赛时间','对阵','最终结论','证据充分度'])cols.append(el('span',s));panel.append(cols)}
if(!rows.length){let e=el('div',null,'empty');e.append(el('h3',post?'暂无可复盘记录':data.status==='empty'?'体彩当期暂无在售场次':'当期场次尚未核实'),el('p',post?r.note:data.note));panel.append(e)}
else if(post){if(r.stats){let s=el('div',null,'stats');for(let v of r.stats)s.append(el('span',v));panel.append(s)}
for(let m of rows){let v=el('div',null,'review');v.append(el('h3',m.id+'　'+m.teams+'　'+m.score));for(let [k,l] of Object.entries({editor:'赛前参考',initial:'独立初判',final:'综合结论',reason:'复盘'}))v.append(field(l,m[k]));panel.append(v)}
for(let t of r.comments||[])panel.append(el('p',t,'body'))}
else{if(data.note)panel.append(el('p',data.note,'body'));for(let m of rows){let d=el('details',null,'match'),s=el('summary'),v=el('div',null,'body');for(let item of [m.id,m.time,m.teams,m.final,m.level])s.append(el(item===m.final?'strong':'span',item));v.append(field('赛事',m.league),field('参考比分',m.score),field('赛前参考',m.editor),field('V42 初判',m.initial),field('关键依据',m.evidence),field('反证与时点',m.risk));d.append(s,v);panel.append(d)}}
let src=post?r.sources:data.sources;if(src?.length){let det=el('details',null,'more'),b=el('div',null,'body');det.append(el('summary','数据来源与核验'));for(let p of src)b.append(link(p));det.append(b);panel.append(det)}
$('report').replaceChildren(panel)}
async function get(url){let r=await fetch(url,{cache:'no-store'});if(!r.ok)throw Error();return r.json()}
function error(){data=null;$('sub').textContent='本期数据暂时无法读取';$('stamp').textContent='';let b=el('button','重新加载');b.onclick=()=>location.reload();$('report').replaceChildren(b)}
async function loadDate(){let n=++request,i=$('dates').selectedIndex;$('older').disabled=i===archive.length-1;$('newer').disabled=i===0;data=null;$('report').replaceChildren();$('sub').textContent='读取中…';$('stamp').textContent='';try{let d=await get('days/'+archive[i]+'.json');if(n!==request)return;if(d.date!==archive[i])throw Error();data=d;render()}catch{if(n===request)error()}}
$('dates').onchange=loadDate;$('older').onclick=()=>{$('dates').selectedIndex++;loadDate()};$('newer').onclick=()=>{$('dates').selectedIndex--;loadDate()};$('pre').onclick=()=>{post=false;render()};$('post').onclick=()=>{post=true;render()};
get('index.json').then(a=>{archive=a;for(let t of a)$('dates').append(new Option(t,t));return loadDate()}).catch(error)

const modal=document.querySelector('dialog');modal.addEventListener('click',e=>{if(e.target!==modal)return;const b=modal.getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)modal.close()});

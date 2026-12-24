const $=id=>document.getElementById(id),el=(tag,txt,cls)=>{let n=document.createElement(tag);if(txt!=null)n.textContent=txt;if(cls)n.className=cls;return n};
function pitch(){
const c=document.querySelector("canvas"),w=c.clientWidth,h=c.clientHeight,d=2;c.width=w*d;c.height=h*d;const x=c.getContext("2d");x.scale(d,d);
let g=x.createLinearGradient(0,0,w,h);g.addColorStop(0,'#062e2e');g.addColorStop(1,'#097450');x.fillStyle=g;x.fillRect(0,0,w,h);
x.save();x.translate(w*.82,h*.56);x.rotate(-.34);x.scale(1,.72);x.lineWidth=2;x.strokeStyle='#abf8ce88';
for(let i=-8;i<8;i++){x.fillStyle=i%2?'#00a46f32':'#022e2525';x.fillRect(i*64,-550,64,1100)}
x.strokeRect(-400,-245,800,490);x.beginPath();x.arc(0,0,78,0,Math.PI*2);x.moveTo(0,-245);x.lineTo(0,245);x.stroke();x.strokeRect(-400,-133,130,266);x.strokeRect(270,-133,130,266);
for(let [a,b,t] of [[-135,60,1],[-90,-88,0],[106,95,0],[100,-100,1],[187,5,0],[0,0,1],[-206,-28,0]]){
x.beginPath();x.arc(a,b,11,0,Math.PI*2);x.fillStyle=t?'#bbffc0':'#073c34';x.fill();x.stroke()}
x.setLineDash([6,7]);x.beginPath();x.moveTo(-125,55);x.quadraticCurveTo(-90,-10,-14,0);x.moveTo(10,-6);x.lineTo(88,-90);x.stroke();x.restore();
let f=x.createLinearGradient(0,0,w,0);f.addColorStop(0,'#062f2e');f.addColorStop(.38,'#063732f5');f.addColorStop(.85,w<650?'#06473775':'#06473700');x.fillStyle=f;x.fillRect(0,0,w,h)}
pitch();window.addEventListener('resize',pitch);
let data,post=false,archive=[],request=0;
function fmt(t){return new Date(t+'T12:00:00+08:00').toLocaleDateString('zh-CN',{timeZone:'Asia/Shanghai',year:'numeric',month:'long',day:'numeric',weekday:'short'})}
function field(label,v){let p=el('p');p.append(el('b',label+'　'),document.createTextNode(v||'—'));return p}
function link(pair){let a=el('a',pair[0]);if(/^https:\/\//.test(pair[1])){a.href=pair[1];a.target='_blank';a.rel='noopener noreferrer'}return a}
function render(){
if(!data)return;let r=data.review,rows=post?r.rows:data.matches,date=post?r.date:data.date;
$('pre').classList.toggle('active',!post);$('post').classList.toggle('active',post);
$('head').textContent=post?'赛后复盘':'赛前综合结论';$('sub').textContent=fmt(date)+'　·　'+(post?'复盘销售日':'销售日');
$('stamp').textContent='北京时间更新于 '+new Date(data.checked).toLocaleString('zh-CN',{timeZone:'Asia/Shanghai',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hour12:false});
let panel=el('div',null,'panel'),line=el('div',null,'line'),status=post?(rows.length?rows.length+' 场':'暂无判定'):({pending:'待核验',empty:'暂无在售场次',partial:'部分核验',ready:rows.length+' 场'})[data.status];
line.append(el('h2',post?'昨日赛果对照':'当期赛事'),el('span',status,'tag '+(/待核验|部分核验/.test(status)?'pending':'')));panel.append(line);
if(!post){let cols=el('div',null,'cols');for(let s of ['竞彩编号','开赛时间','对阵','最终结论','证据充分度'])cols.append(el('span',s));panel.append(cols)}
if(!rows.length){let e=el('div',null,'empty');e.append(el('i'),el('h3',post?'暂无可复盘记录':data.status==='empty'?'体彩当期暂无在售场次':'当期场次尚未核实'),el('p',post?r.note:data.note));panel.append(e)}
else if(post){if(r.stats){let s=el('div',null,'stats');for(let v of r.stats)s.append(el('span',v));panel.append(s)}
for(let m of rows){let v=el('div',null,'review');v.append(el('h3',m.id+'　'+m.teams+'　'+m.score));for(let [k,l] of Object.entries({editor:'Scores24',initial:'独立初判',final:'综合结论',reason:'复盘'}))v.append(field(l,m[k]));panel.append(v)}
for(let t of r.comments||[])panel.append(el('p',t,'body'))}
else{if(data.note)panel.append(el('p',data.note,'body'));for(let m of rows){let d=el('details',null,'match'),s=el('summary'),v=el('div',null,'body');for(let item of [m.id,m.time,m.teams,m.final,m.level])s.append(el(item===m.final?'strong':'span',item));v.append(field('赛事',m.league),field('网站比分',m.score),field('Scores24',m.editor),field('V42 初判',m.initial),field('关键依据',m.evidence),field('反证与时点',m.risk));if(m.url)v.append(link(['查看单场原文',m.url]));d.append(s,v);panel.append(d)}}
let src=post?r.sources:data.sources;if(src?.length){let det=el('details',null,'more'),b=el('div',null,'body');det.append(el('summary','数据来源与核验'));for(let p of src)b.append(link(p));det.append(b);panel.append(det)}
$('report').replaceChildren(panel)}
async function get(url){let r=await fetch(url,{cache:'no-store'});if(!r.ok)throw Error();return r.json()}
function error(){data=null;$('sub').textContent='本期数据暂时无法读取';$('stamp').textContent='';let b=el('button','重新加载');b.onclick=()=>location.reload();$('report').replaceChildren(b)}
async function loadDate(){let n=++request,i=$('dates').selectedIndex;$('older').disabled=i===archive.length-1;$('newer').disabled=i===0;data=null;$('report').replaceChildren();$('sub').textContent='读取中…';$('stamp').textContent='';try{let d=await get('days/'+archive[i]+'.json');if(n!==request)return;if(d.date!==archive[i])throw Error();data=d;render()}catch{if(n===request)error()}}
$('dates').onchange=loadDate;$('older').onclick=()=>{$('dates').selectedIndex++;loadDate()};$('newer').onclick=()=>{$('dates').selectedIndex--;loadDate()};$('pre').onclick=()=>{post=false;render()};$('post').onclick=()=>{post=true;render()};
get('index.json').then(a=>{archive=a;for(let t of a)$('dates').append(new Option(fmt(t),t));return loadDate()}).catch(error)

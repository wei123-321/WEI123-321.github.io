const $=id=>document.getElementById(id),el=(tag,txt,cls)=>{let n=document.createElement(tag);if(txt!=null)n.textContent=txt;if(cls)n.className=cls;return n};
function pitch(){
const c=document.querySelector('canvas'),w=c.clientWidth,h=c.clientHeight,d=Math.min(2,devicePixelRatio||1);
if(!w||!h)return;c.width=w*d;c.height=h*d;let x=c.getContext('2d');x.scale(d,d);
let seed=719;function rand(){seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296}
let X=w*(w<540?.816:.79),Y=h*.48,R=Math.min(h*.335,w*.119);
x.fillStyle='#147953';x.fillRect(0,0,w,h);
x.save();x.translate(X,Y);x.rotate(-.53);for(let i=-10;i<10;i+=2){x.fillStyle='#032f2240';x.fillRect(i*95,-800,95,1600)}
x.strokeStyle='#e7f9e7d4';x.lineWidth=R*.105;x.beginPath();x.arc(R*1.53,R*.9,R*2.7,0,Math.PI*2);x.stroke();x.fillStyle='#eaf5dca6';x.fillRect(R*1.5,-550,R*.10,1100);x.restore();
for(let i=0;i<w*h*.24;i++){x.fillStyle=['#c6eb832a','#0f261e44','#08292148','#e6fbda27'][i%4];x.fillRect(rand()*w,rand()*h,.5+rand()*1.2,rand()*4)}
let g=x.createLinearGradient(0,0,w,0);g.addColorStop(0,'#031f1dfc');g.addColorStop(.27,'#052c26f5');g.addColorStop(.48,'#06382fcc');g.addColorStop(.74,'#08271718');g.addColorStop(1,'#01261b42');x.fillStyle=g;x.fillRect(0,0,w,h);
for(let i=0;i<2;i++){x.save();x.translate(X+R*(i?.12:.37),Y+R*(i?.15:.48));x.scale(1,i?.96:1.12);let s=x.createRadialGradient(0,0,R*.5,0,0,R*(i?1.1:1.45));s.addColorStop(0,'#00170fe8');s.addColorStop(1,'#00170f00');x.fillStyle=s;x.fillRect(-2*R,-2*R,4*R,4*R);x.restore()}
const V=[],phi=(1+Math.sqrt(5))/2;
for(let a of [-1,1])for(let b of [-phi,phi])for(let [u,v,z] of [[0,a,b],[a,b,0],[b,0,a]]){
let t=.23,l=.39,j=.52,A=u*Math.cos(t)+v*Math.sin(t),B=v*Math.cos(t)-u*Math.sin(t),C=z*Math.cos(j)-B*Math.sin(j);
V.push([A*Math.cos(l)-C*Math.sin(l),B*Math.cos(j)+z*Math.sin(j),C*Math.cos(l)+A*Math.sin(l)])}
let n=Math.ceil(R*2*d),tile=document.createElement('canvas');tile.width=tile.height=n;let ctx=tile.getContext('2d'),img=ctx.createImageData(n,n);
for(let y=0;y<n;y++)for(let k=0;k<n;k++){
let u=(k+.5)*2/n-1,v=(y+.5)*2/n-1,z=Math.sqrt(1-u*u-v*v);if(!(z>=0))continue;
let a=-4,b=-4,f=-4,q=-4;
for(let p of V){let t=p[0]*u+p[1]*v+p[2]*z;if(t>a){q=f;f=b;b=a;a=t}else if(t>b){q=f;f=b;b=t}else if(t>f){q=f;f=t}else if(t>q)q=t}
let edge=a*0.774-b,seam=Math.min(Math.abs(edge)*1.1,edge>0?1:(f-q)*.46),light=Math.max(0,.8*z-.42*u-.5*v),grain=rand()*10-5;
let shade=(.49+.54*light)*(1-.48*Math.exp(-seam*130)),color=edge>0?[20,32,37]:[249,248,236],idx=(y*n+k)*4;
for(let channel=0;channel<3;channel++)img.data[idx+channel]=color[channel]*shade+grain+16*light**12+channel*(1-light)*6;
img.data[idx+3]=Math.min(255,z*n*1.2)}
ctx.putImageData(img,0,0);x.drawImage(tile,X-R,Y-R,R*2,R*2)}
pitch();window.addEventListener('resize',pitch);
let data,post=false,archive=[],request=0;
function fmt(t){return new Date(t+'T12:00:00+08:00').toLocaleDateString('zh-CN',{timeZone:'Asia/Shanghai',year:'numeric',month:'long',day:'numeric',weekday:'short'})}
function field(label,v){let p=el('p');p.append(el('b',label+'　'),document.createTextNode(v||'—'));return p}
function link(pair){let a=el('a',pair[0]);if(/^https:\/\//.test(pair[1])){a.href=pair[1];a.target='_blank';a.rel='noopener noreferrer'}return a}
function render(){
if(!data)return;let r=data.review,rows=post?r.rows:data.matches,date=post?r.date:data.date;
$('pre').classList.toggle('active',!post);$('post').classList.toggle('active',post);
$('pre').setAttribute('aria-pressed',String(!post));$('post').setAttribute('aria-pressed',String(post));$('head').textContent=post?'赛后复盘':'赛前综合结论';$('sub').textContent=fmt(date);
$('stamp').textContent='更新于 '+new Date(data.checked).toLocaleString('zh-CN',{timeZone:'Asia/Shanghai',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hour12:false})+' · 北京时间';
let panel=el('div',null,'panel'),line=el('div',null,'line'),status=post?(rows.length?rows.length+' 场':'暂无判定'):({pending:'待核验',empty:'暂无在售场次',partial:'部分核验',ready:rows.length+' 场'})[data.status];
line.append(el('h2',post?'昨日赛果对照':'当期赛事'),el('span',status,'tag '+(/待核验|部分核验/.test(status)?'pending':'')));panel.append(line);
if(!post&&rows.length){let cols=el('div',null,'cols');for(let s of ['竞彩编号','开赛时间','对阵','最终结论','证据充分度'])cols.append(el('span',s));panel.append(cols)}
if(!rows.length){let e=el('div',null,'empty');e.append(el('i'),el('h3',post?'暂无可复盘记录':data.status==='empty'?'体彩当期暂无在售场次':'当期场次尚未核实'),el('p',post?r.note:data.note));panel.append(e)}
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
get('index.json').then(a=>{archive=a;for(let t of a)$('dates').append(new Option('日报 · '+t,t));return loadDate()}).catch(error)

const modal=document.querySelector('dialog');modal.addEventListener('click',e=>{if(e.target!==modal)return;const b=modal.getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)modal.close()});

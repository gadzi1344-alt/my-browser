const load=(k,d)=>{try{return JSON.parse(localStorage[k])??d}catch{return d}};
const save=(k,v)=>{try{localStorage[k]=JSON.stringify(v);return true}catch{return false}};
let marks=load('marks',[]),hist=load('hist',[]),dls=[],closed=[],open='';
const el=(tag,text,fn)=>{const e=document.createElement(tag);e.textContent=text;if(fn)e.onclick=fn;return e};

function render(){
 const p=$('panel');p.hidden=!open;if(!open)return;
 p.replaceChildren(el('h3',{downloads:'Загрузки',bookmarks:'Закладки',history:'История'}[open]),el('button','Закрыть',()=>{open='';render()}));
 const row=(title,sub,...btns)=>{const d=el('div','');d.className='item';d.append(el('b',title),el('small',sub),...btns);p.append(d)};
 if(open==='downloads')dls.forEach(d=>{
  const b=(t,a)=>el('button',t,()=>api.dl(d.id,a));
  const s=d.state==='completed'?'Готово':d.state==='progressing'?(d.total?Math.round(d.got/d.total*100)+'%':(d.got/1048576).toFixed(1)+' МБ'):'Не скачано';
  row(d.name,s,...(d.state==='completed'?[b('Открыть','open'),b('В папке','show')]:d.state==='progressing'?[b('Отменить','cancel')]:[]));
 });
 if(open==='bookmarks')marks.forEach((m,i)=>row(m.title,m.url,el('button','Открыть',()=>add(m.url)),el('button','Удалить',()=>{marks.splice(i,1);save('marks',marks);refresh()})));
 if(open==='history'){
  p.append(el('button','Очистить',()=>{hist=[];save('hist',hist);render()}));
  hist.forEach(h=>row(h.title||h.url,new Date(h.time).toLocaleString('ru'),el('button','Открыть',()=>add(h.url))));
 }
 if(p.children.length<3)p.append(el('p','Здесь пока пусто'));
}
const toggle=n=>{open=open===n?'':n;$('settings').hidden=true;render()};
document.querySelectorAll('[data-p]').forEach(b=>b.onclick=()=>toggle(b.dataset.p));
function refresh(){
 $('star').classList.toggle('on',marks.some(m=>m.url===cur?.url));
 $('tiles').replaceChildren(...marks.slice(0,8).map(m=>el('button',m.title,()=>go(m.url))));
 render();
}
function star(){
 if(!cur.url)return;
 const i=marks.findIndex(m=>m.url===cur.url);
 i<0?marks.unshift({url:cur.url,title:cur.name.textContent}):marks.splice(i,1);
 save('marks',marks);refresh();
}
$('star').onclick=star;

function watch(v){
 const t=tabs.find(x=>x.view===v),icon=el('img','');icon.hidden=true;t.el.prepend(icon);
 v.addEventListener('did-start-loading',()=>t.el.classList.add('load'));
 v.addEventListener('did-stop-loading',()=>t.el.classList.remove('load'));
 v.addEventListener('focus',closePop);
 v.addEventListener('page-favicon-updated',e=>{icon.src=e.favicons[0];icon.hidden=false});
 v.addEventListener('did-navigate',()=>{if(t.priv)return;hist.unshift({url:v.getURL(),time:Date.now()});hist.length=Math.min(hist.length,300);save('hist',hist);refresh()});
 v.addEventListener('page-title-updated',e=>{if(t.priv)return;const h=hist.find(x=>x.url===v.getURL());if(h){h.title=e.title;save('hist',hist)}});
 v.addEventListener('found-in-page',e=>$('fcount').textContent=e.result.activeMatchOrdinal+' / '+e.result.matches);
}
new MutationObserver(ms=>ms.forEach(m=>m.addedNodes.forEach(n=>n.tagName==='WEBVIEW'&&watch(n)))).observe(document.querySelector('main'),{childList:true});

const oldSelect=select;select=t=>{hideFind();oldSelect(t);refresh()};
const oldClose=close;close=t=>{if(t.url&&!t.priv)closed.push(t.url);oldClose(t)};

function hideFind(){if(!$('find').hidden){$('find').hidden=true;cur?.view?.stopFindInPage('clearSelection')}}
$('fclose').onclick=hideFind;
$('ftext').onkeydown=e=>{if(e.key==='Escape')hideFind();else if(e.key==='Enter'&&e.target.value)cur.view?.findInPage(e.target.value,{findNext:true,forward:!e.shiftKey})};
$('ftext').oninput=e=>e.target.value&&cur.view?.findInPage(e.target.value);

const zoom=d=>{const v=cur.view;if(v)v.setZoomFactor(d?Math.min(3,Math.max(.3,v.getZoomFactor()+d)):1)};
Object.assign(cmds,{
 find:()=>{if(cur.view){$('find').hidden=false;$('ftext').select()}},
 star,history:()=>toggle('history'),downloads:()=>toggle('downloads'),
 reopen:()=>closed.length&&add(closed.pop()),
 zoomIn:()=>zoom(.1),zoomOut:()=>zoom(-.1),zoomReset:()=>zoom(0)
});
api.onDownload(d=>{const i=dls.findIndex(x=>x.id===d.id);if(i<0){dls.unshift(d);open='downloads'}else dls[i]=d;render()});

function look(){
 const w=load('wall','');$('home').style.backgroundImage=w?`url("${w}")`:'';
 const c=load('clock',true);$('showclock').checked=c;$('clock').hidden=!c;
}
function closePop(){open='';$('settings').hidden=true;render()}
$('gear').onclick=()=>{const h=!$('settings').hidden;closePop();$('settings').hidden=h};
addEventListener('keydown',e=>e.key==='Escape'&&closePop());
$('showclock').onchange=e=>{save('clock',e.target.checked);look()};
$('nowall').onclick=()=>{save('wall','');look()};
$('wall').onchange=async e=>{
 const f=e.target.files[0];if(!f)return;
 const img=await createImageBitmap(f),k=Math.min(1,1920/img.width),c=document.createElement('canvas');
 c.width=img.width*k;c.height=img.height*k;c.getContext('2d').drawImage(img,0,0,c.width,c.height);
 save('wall',c.toDataURL('image/jpeg',.8));look();
};
look();refresh();

document.head.insertAdjacentHTML('beforeend',`<style>
#address{max-width:780px;margin:0 auto;text-align:center}#address:focus{text-align:left}
#star{margin-right:0}
main{transition:margin .35s var(--ease)}body.side main{margin-left:64px}
#dock{position:fixed;left:8px;top:50%;z-index:5;display:flex;flex-direction:column;gap:6px;padding:8px 6px;border-radius:18px;background:var(--bar);border:1px solid var(--line);box-shadow:0 12px 36px #0007;transform:translate(-90px,-50%);visibility:hidden;transition:transform .45s cubic-bezier(.3,1.4,.5,1),visibility .45s}
body.side #dock{transform:translate(0,-50%);visibility:visible}
#dock button{width:36px;height:36px;padding:0;display:grid;place-items:center;border-radius:11px;background:var(--field);font-weight:700;transform-origin:left center;transition:transform .12s ease-out}
#notes{position:fixed;left:72px;top:100px;bottom:12px;width:300px;z-index:6;display:flex;flex-direction:column;gap:8px;padding:12px;border-radius:14px;background:var(--bar);border:1px solid var(--line);box-shadow:0 16px 48px #0008;animation:pop .25s var(--ease)}
#notes textarea{flex:1;resize:none;border:0;border-radius:10px;padding:10px;background:var(--field);color:var(--fg);font:inherit;outline:0}
#dial{position:relative;z-index:1;display:flex;flex-wrap:wrap;justify-content:center;gap:14px;max-width:920px}
.dial{position:relative;width:76px;text-align:center;color:#fff;text-shadow:0 1px 6px #000}
.dial>button:first-child{width:52px;height:52px;padding:0;border-radius:50%;display:inline-grid;place-items:center;background:var(--field);color:var(--fg);font-size:20px;transition:transform .2s cubic-bezier(.3,1.6,.5,1)}
.dial>button:first-child:hover{transform:translateY(-6px) scale(1.12)}
.dial small{display:block;margin-top:4px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.dial .del{position:absolute;top:-6px;right:4px;width:20px;height:20px;padding:0;border-radius:50%;background:#e81123;opacity:0}.dial:hover .del,.del:focus{opacity:1}
dialog{margin:auto;border:1px solid var(--line);border-radius:16px;padding:18px;width:320px;background:var(--bar);color:var(--fg)}dialog[open]{animation:pop .25s var(--ease)}
dialog input{width:100%;margin-bottom:10px;padding:9px 12px;background:var(--field)}
</style>`);

// быстрые ссылки
let dial=load('dial',[['YouTube','https://youtube.com'],['Telegram','https://web.telegram.org'],['GitHub','https://github.com'],['Roblox','https://roblox.com']]);
$('q').insertAdjacentHTML('afterend','<div id="dial"></div>');
document.body.insertAdjacentHTML('beforeend','<dialog id="dlg"><h3>Новая быстрая ссылка</h3><input id="dname" placeholder="Название"><input id="durl" placeholder="Адрес, например vk.com"><button class="btn" id="dok">Добавить</button> <button id="dno">Отмена</button></dialog>');
function drawDial(){
 const tile=(letter,name,fn)=>{const d=el('div','');d.className='dial';d.append(el('button',letter,fn),el('small',name));return d};
 const fold=tile('',ui.fold?'Развернуть':'Свернуть',()=>{ui.fold=!ui.fold;save('ui',ui);drawDial()});
 fold.firstChild.innerHTML=icon(ui.fold?'M7 10l5 5 5-5':'M7 14l5-5 5 5');
 if(ui.fold)return $('dial').replaceChildren(fold);
 $('dial').replaceChildren(...dial.map(([n,u],i)=>{
  const d=tile(n[0].toUpperCase(),n,()=>go(u)),x=el('button','×',()=>{dial.splice(i,1);save('dial',dial);drawDial()});
  try{const img=el('img','');img.width=img.height=24;img.onload=()=>d.firstChild.replaceChildren(img);img.src=new URL('/favicon.ico',u).href}catch{}
  x.className='del';x.title='Удалить';d.append(x);return d;
 }),tile('+','Добавить',()=>$('dlg').showModal()),fold);
}
$('dno').onclick=()=>$('dlg').close();
$('dok').onclick=()=>{
 const u=$('durl').value.trim();if(!u)return;
 dial.push([$('dname').value.trim()||u,toUrl(u)]);save('dial',dial);drawDial();
 $('dname').value=$('durl').value='';$('dlg').close();
};
drawDial();

// боковой док и заметки
document.body.insertAdjacentHTML('beforeend','<nav id="dock"></nav><div id="notes" hidden><div class="head"><h3>Заметки</h3></div><textarea placeholder="Запиши что-нибудь"></textarea></div>');
const note=$('notes').querySelector('textarea');note.value=load('note','');note.oninput=()=>save('note',note.value);
const shutNotes=()=>genie($('notes'),()=>$('notes').hidden=true);
$('notes').firstChild.append(xbtn(shutNotes));
const dockBtn=(title,html,fn)=>{const b=el('button','',fn);b.title=title;b.innerHTML=html;$('dock').append(b)};
const svgOf=sel=>document.querySelector(sel).innerHTML;
dockBtn('Новая вкладка',svgOf('#plus'),()=>add());
dockBtn('Заметки',icon('M5 4h14v16H5zM8 9h8M8 13h8M8 17h5'),()=>$('notes').hidden?$('notes').hidden=false:shutNotes());
dockBtn('Загрузки',svgOf('[data-p=downloads]'),()=>toggle('downloads'));
dockBtn('Закладки',svgOf('[data-p=bookmarks]'),()=>toggle('bookmarks'));
dockBtn('История',svgOf('[data-p=history]'),()=>toggle('history'));
for(const [t,l,u] of [['YouTube','Y','https://youtube.com'],['Telegram','T','https://web.telegram.org'],['ВКонтакте','В','https://vk.com']])dockBtn(t,l,()=>add(u));
$('dock').onmousemove=e=>{for(const b of $('dock').children){const r=b.getBoundingClientRect(),d=Math.abs(e.clientY-r.top-r.height/2);b.style.transform=`scale(${1+Math.max(0,1-d/90)*.4})`}};
$('dock').onmouseleave=()=>{for(const b of $('dock').children)b.style.transform=''};

const side=()=>{ui.side=!ui.side;document.body.classList.toggle('side',ui.side);if(!ui.side&&!$('notes').hidden)shutNotes();save('ui',ui)};
const sb=el('button','',side);sb.title='Боковая панель (Ctrl+B)';sb.innerHTML=icon('M4 5h16v14H4zM9 5v14');
$('back').before(sb);
cmds.side=side;
// apply() заменяет класс body, поэтому возвращаем панель после смены темы
const keepSide=()=>document.body.classList.toggle('side',!!ui.side);
$('theme').addEventListener('input',keepSide);
for(const d of document.querySelectorAll('.dot'))d.addEventListener('click',keepSide);
$('accent').addEventListener('input',keepSide);$('engine').addEventListener('input',keepSide);
keepSide();

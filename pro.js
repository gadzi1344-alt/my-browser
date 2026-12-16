document.head.insertAdjacentHTML('beforeend',`<style>
body.side main{margin-left:0}
#dock{left:0;padding:0;width:14px;height:90px;overflow:hidden;background:none;border:0;box-shadow:none;transition:transform .45s var(--ease),width .35s cubic-bezier(.3,1.4,.5,1),height .35s var(--ease),visibility .45s}
#dock:before{content:"";position:absolute;left:4px;top:15px;width:5px;height:60px;border-radius:3px;background:#fffa;box-shadow:0 0 6px #0008;transition:opacity .2s}
#dock button{opacity:0;flex:none;transition:opacity .2s,transform .12s}
#dock:hover,#dock:focus-within{left:8px;width:50px;height:var(--full);padding:8px 6px;overflow:visible;background:var(--bar);border:1px solid var(--line);box-shadow:0 12px 36px #0007}
#dock:hover:before,#dock:focus-within:before{opacity:0}#dock:hover button,#dock:focus-within button{opacity:1}
#dock img{width:20px;height:20px}
#settings{inset:90px 0 0 0;width:auto;max-height:none;border:0;border-radius:0;padding:28px;transform-origin:top right;display:grid;grid-template-columns:200px minmax(0,560px);grid-template-rows:auto 1fr;justify-content:center;column-gap:32px}
#settings>.head{grid-column:1/-1;position:static}#settings>.head h3{font-size:26px}
#side-nav{display:flex;flex-direction:column;gap:4px}#side-nav button{text-align:left;padding:10px 14px}#side-nav button.on{background:var(--field);color:var(--accent)}
.page{animation:in .25s var(--ease);background:var(--field);border-radius:16px;padding:12px 18px;align-self:start}
.page .chips button,.page select{background:var(--bar)}.page .btn,.page textarea{background:var(--bar)}
.page textarea{width:100%;height:90px;border:0;border-radius:10px;padding:10px;color:var(--fg);font:12px monospace;margin:8px 0;resize:none;user-select:text}
.tab.priv{background:#4b2a7a;color:#fff}.tab.priv.on{background:var(--bar);box-shadow:inset 0 3px #a970ff}
.tab.drag{opacity:.4}
#priv{position:relative;z-index:1;color:#c9a6ff;font-size:15px}
</style>`);

// палочка: в доке только свои ссылки
[...$('dock').children].slice(5).forEach(b=>b.remove());
function dockLinks(){
 $('dock').querySelectorAll('.link').forEach(b=>b.remove());
 for(const [n,u] of dial.slice(0,5)){
  dockBtn(n,'',()=>add(u));const b=$('dock').lastChild;b.className='link';b.textContent=n[0].toUpperCase();
  try{const i=el('img','');i.onload=()=>b.replaceChildren(i);i.src=new URL('/favicon.ico',u).href}catch{}
 }
 $('dock').style.setProperty('--full',($('dock').children.length*42+12)+'px');
}
const oldDial=drawDial;drawDial=()=>{oldDial();dockLinks()};

// быстрое добавление популярных сайтов
const presets=el('div','');presets.className='chips';
for(const [n,u] of [['Telegram','https://web.telegram.org'],['YouTube','https://youtube.com'],['ВКонтакте','https://vk.com'],['GitHub','https://github.com']])
 presets.append(el('button',n,()=>{if(!dial.some(d=>d[1]===u)){dial.push([n,u]);save('dial',dial);drawDial()}$('dlg').close()}));
$('dlg').querySelector('h3').after(presets);
drawDial();

// настройки отдельной страницей с разделами
const set=$('settings'),head=set.firstElementChild,nav=el('div','');nav.id='side-nav';
const names=['Внешний вид','Часы','Фон','Общее','Поделиться'];
const pages=names.map(n=>{const p=el('div','');p.className='page';p.append(el('h3',n));return p});
let at=0;
for(const node of [...set.children].slice(1)){
 if(node.tagName==='H3'){if(node.textContent==='Часы')at=1;else if(node.textContent==='Фон')at=2;else if(node.textContent==='Готовые цвета'){at=0;pages[0].append(node)}if(node.parentNode===set)node.remove();continue}
 const id=node.querySelector?.('input')?.id||node.id;
 const to=id==='engine'||node.querySelector?.('#engine')?3:id==='wall'||id==='nowall'?2:node.textContent.includes('Затемнить')||node.textContent.includes('Волна')?2:node.textContent.includes('прошлые')?3:node.querySelector?.('#theme,#accent')?0:at;
 pages[to].append(node);
}
const show=i=>{pages.forEach((p,k)=>p.hidden=k!==i);[...nav.children].forEach((b,k)=>b.classList.toggle('on',k===i))};
names.forEach((n,i)=>nav.append(el('button',n,()=>show(i))));
const box=el('div','');box.append(...pages);set.append(head,nav,box);show(0);

// поделиться
const copy=text=>{const t=el('textarea','');t.value=text;document.body.append(t);t.select();document.execCommand('copy');t.remove()};
const code=el('textarea','');code.placeholder='Код оформления';
const msg=el('p','');
const btn=(n,f)=>{const b=el('button',n,f);b.className='btn';return b};
pages[4].append(btn('Скопировать ссылку на WAVE',()=>{copy('https://github.com/gadzi1344-alt/my-browser/releases/latest');msg.textContent='Ссылка скопирована'}),code,
 btn('Скопировать моё оформление',()=>{code.value=JSON.stringify({cfg,ui});copy(code.value);msg.textContent='Код скопирован, отправь его другу'}),' ',
 btn('Применить код',()=>{
  try{const d=JSON.parse(code.value),ok=/^#[0-9a-f]{6}$/i;
   if(ok.test(d.cfg.accent))cfg.accent=d.cfg.accent;
   for(const [k,list] of [['theme',['dark','light']],['engine',['duck','google','yandex']]])if(list.includes(d.cfg[k]))cfg[k]=d.cfg[k];
   if(['big','thin','date','flip','analog','off'].includes(d.ui.clock))ui.clock=d.ui.clock;
   if(d.ui.bg in bgs)ui.bg=d.ui.bg;
   apply();paint();document.body.classList.toggle('side',!!ui.side);msg.textContent='Оформление применено';
  }catch{msg.textContent='Код не подходит, скопируй его целиком'}
 }),msg);

// инкогнито
const newPrivate=url=>{nextPriv=true;add(url)};
cmds.private=()=>newPrivate();cmds.openPrivate=u=>newPrivate(u);
dockBtn('Инкогнито (Ctrl+Shift+N)',icon('M3 11h18M6 11l2-7h8l2 7M7 14a3 3 0 1 0 .1 0M17 14a3 3 0 1 0 .1 0M10 17h4'),()=>newPrivate());
dockLinks();
$('q').insertAdjacentHTML('beforebegin','<div id="priv" hidden>Инкогнито: история и вкладки не сохраняются</div>');
const sel=select;select=t=>{sel(t);$('priv').hidden=!t.priv};
const cl=close;close=t=>{cl(t);if(t.priv&&!tabs.some(x=>x!==t&&x.priv))api.wipe()};

// перетаскивание вкладок
let dragged;
new MutationObserver(ms=>ms.forEach(m=>m.addedNodes.forEach(n=>n.draggable=true))).observe($('tabs'),{childList:true});
for(const n of $('tabs').children)n.draggable=true;
$('tabs').ondragstart=e=>{dragged=e.target.closest('.tab');dragged?.classList.add('drag')};
$('tabs').ondragover=e=>{
 e.preventDefault();const o=e.target.closest('.tab');if(!dragged||!o||o===dragged)return;
 const r=o.getBoundingClientRect(),ref=e.clientX<r.left+r.width/2?o:o.nextSibling;
 if(ref!==dragged&&ref!==dragged.nextSibling)$('tabs').insertBefore(dragged,ref);
};
$('tabs').ondragend=()=>{dragged?.classList.remove('drag');dragged=null;const order=[...$('tabs').children];tabs.sort((a,b)=>order.indexOf(a.el)-order.indexOf(b.el))};

// панель открыта на новой вкладке и скрыта на сайтах
document.head.insertAdjacentHTML('beforeend',`<style>
#settings{align-content:start;grid-template-rows:auto auto;row-gap:18px}
html:not([data-new]) #dock{visibility:hidden;transform:translate(-90px,-50%)}
html[data-new] body.side main{margin-left:0}
html[data-new] body.side #dock{left:8px;width:50px;height:var(--full);padding:8px 6px;overflow:visible;background:var(--bar);border:1px solid var(--line);box-shadow:0 12px 36px #0007}
html[data-new] body.side #dock:before{opacity:0}html[data-new] body.side #dock button{opacity:1}
</style>`);
if(ui.side===undefined){ui.side=true;save('ui',ui)}
keepSide();
const page=t=>document.documentElement.toggleAttribute('data-new',!t.view);
const selectWithDock=select;
select=t=>{selectWithDock(t);page(t);$('settings').hidden=true;if(t.view&&!$('notes').hidden)shutNotes()};
page(cur);

const ui=Object.assign({clock:'big',bg:'',dim:0,wave:true,restore:false},load('ui',{}));
const icon=d=>`<svg viewBox="0 0 24 24"><path d="${d}"/></svg>`;
document.head.insertAdjacentHTML('beforeend',`<style>
.logo,#clock,#settings label:has(#showclock){display:none!important}
#c2{position:relative;z-index:1;text-align:center;text-shadow:0 2px 16px #0008;color:#fff;min-height:20px}
.big{font-size:84px;font-weight:200}.thin{font-size:56px;font-weight:600;letter-spacing:6px}.date small{display:block;font-size:16px}.date b{font-size:64px;font-weight:300}
.flip span{display:inline-block;min-width:62px;margin:3px;padding:6px 10px;border-radius:12px;background:#111a27e6;font-size:64px;box-shadow:inset 0 -40px #0003}
#c2 svg{width:170px;height:170px;stroke-width:.6}
.chips{display:flex;flex-wrap:wrap;gap:6px;padding:6px 0 10px}.chips button{background:var(--field);border:2px solid transparent}.chips button.on{border-color:var(--accent)}
.chips .dot{width:30px;height:30px;padding:0;border-radius:50%}
.head{position:sticky;top:-14px;z-index:2;background:var(--bar);display:flex;justify-content:space-between;align-items:center;padding:6px 0}
.xbtn{width:30px;height:30px;padding:0;display:grid;place-items:center;border-radius:50%}.xbtn:hover{background:#e81123;color:#fff}
.tab{overflow:visible}.tab.pin{width:48px}.tab.pin span,.tab.pin button{display:none}
#menu{position:fixed;z-index:20;min-width:220px;padding:6px;border-radius:12px;background:var(--bar);border:1px solid var(--line);box-shadow:0 12px 36px #0008;animation:pop .15s var(--ease)}
#menu button{display:block;width:100%;text-align:left}
</style>`);
$('q').insertAdjacentHTML('beforebegin','<div id="c2"></div>');

let drawn='';
function clock(){
 if(document.hidden||$('home').hidden)return;
 const d=new Date(),hm=d.toLocaleTimeString('ru',{hour:'2-digit',minute:'2-digit'}),c=$('c2');c.className=ui.clock;
 const hand=(a,l,w)=>`<line x1="12" y1="12" x2="12" y2="${12-l}" style="stroke-width:${w}" transform="rotate(${a} 12 12)"/>`;
 const html={off:'',big:hm,thin:d.toLocaleTimeString('ru'),
  date:`<b>${hm}</b><small>${d.toLocaleDateString('ru',{weekday:'long',day:'numeric',month:'long'})}</small>`,
  flip:hm.split(':').map(x=>`<span>${x}</span>`).join(''),
  analog:`<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="11"/>${hand(d.getHours()*30+d.getMinutes()/2,5,1.1)}${hand(d.getMinutes()*6,8,.7)}${hand(d.getSeconds()*6,9,.25)}</svg>`}[ui.clock];
 if(html!==drawn)c.innerHTML=drawn=html;
}
const bgs={'':'',ocean:'linear-gradient(135deg,#0f2027,#2c5364)',sunset:'linear-gradient(135deg,#42275a,#c06c84,#f8b195)',aurora:'linear-gradient(135deg,#0b132b,#1c7c74,#5bc0be)',night:'linear-gradient(160deg,#000,#1a1a40)',candy:'linear-gradient(135deg,#7f53ac,#647dee)'};
function paint(){
 const w=load('wall',''),h=$('home');
 h.style.backgroundImage=w?`url("${w}")`:bgs[ui.bg]||'';
 h.style.boxShadow=`inset 0 0 0 100vmax rgba(0,0,0,${ui.dim/100})`;
 h.querySelector('.wave').style.display=ui.wave?'':'none';
 save('ui',ui);clock();
}
function chips(title,key,list){
 const box=el('div','');box.className='chips';
 for(const [v,n] of list){const b=el('button',n,()=>{ui[key]=v;if(key==='bg')save('wall','');paint();box.querySelectorAll('button').forEach(x=>x.classList.toggle('on',x===b))});b.classList.toggle('on',ui[key]===v);box.append(b)}
 $('settings').append(el('h3',title),box);
}
chips('Часы','clock',[['big','Крупные'],['thin','С секундами'],['date','С датой'],['flip','Карточки'],['analog','Стрелки'],['off','Без часов']]);
chips('Фон','bg',[['','Обычный'],['ocean','Океан'],['sunset','Закат'],['aurora','Сияние'],['night','Ночь'],['candy','Конфета']]);
const dots=el('div','');dots.className='chips';
for(const c of ['#4cc2ff','#8b7cff','#ff6b9a','#ff9f43','#2ed573','#ff4757']){const b=el('button','',()=>{cfg.accent=c;apply()});b.className='dot';b.style.background=c;dots.append(b)}
$('settings').append(el('h3','Готовые цвета'),dots);
for(const [key,type,text] of [['dim','range','Затемнить фон'],['wave','checkbox','Волна внизу'],['restore','checkbox','Открывать прошлые вкладки']]){
 const l=el('label',text),i=el('input','');i.type=type;
 if(type==='range'){i.max=70;i.value=ui.dim}else i.checked=ui[key];
 i.oninput=()=>{ui[key]=type==='range'?+i.value:i.checked;paint()};l.append(i);$('settings').append(l);
}
$('wall').addEventListener('change',()=>setTimeout(paint,600));
$('nowall').addEventListener('click',()=>paint());

// крестик и сворачивание к значку, как в macOS
const xbtn=fn=>{const b=el('button','',fn);b.className='xbtn';b.title='Закрыть';b.innerHTML=icon('M6 6l12 12M18 6L6 18');return b};
function genie(node,done){
 if(node.hidden||node.dataset.shut)return;
 node.dataset.shut=1;
 node.animate([{},{transform:'translate(30px,-30px) scale(.6,.35)',opacity:.7,offset:.5},{transform:'translate(20px,-70px) scale(.03)',opacity:0}],{duration:380,easing:'cubic-bezier(.5,0,.2,1)'}).onfinish=()=>{delete node.dataset.shut;done()};
}
const oldRender=render;
render=()=>{
 const p=$('panel');
 if(!open)return genie(p,()=>{if(!open)p.hidden=true});
 oldRender();
 const [h,c]=p.children,head=el('div','');head.className='head';c.remove();h.replaceWith(head);head.append(h,xbtn(()=>{open='';render()}));
};
const sh=$('settings').querySelector('h3'),sHead=el('div','');sHead.className='head';sh.replaceWith(sHead);
const shutSettings=()=>genie($('settings'),()=>$('settings').hidden=true);
sHead.append(sh,xbtn(shutSettings));
$('gear').onclick=()=>{if($('settings').hidden){open='';render();$('settings').hidden=false}else shutSettings()};

const prevClose=close;
close=t=>{
 if(t.closing||t.pinned)return;t.closing=true;
 t.el.animate([{width:t.el.offsetWidth+'px'},{width:'0px',minWidth:0,padding:0,opacity:0}],{duration:190,easing:'ease-in',fill:'forwards'}).onfinish=()=>prevClose(t);
};

// меню вкладки по правой кнопке
const hideMenu=()=>$('menu')?.remove();
addEventListener('click',hideMenu);addEventListener('blur',hideMenu);
$('tabs').oncontextmenu=e=>{
 e.preventDefault();hideMenu();
 const t=tabs.find(x=>x.el.contains(e.target));if(!t)return;
 const m=el('div','');m.id='menu';
 const item=(n,f)=>m.append(el('button',n,f));
 item('Новая вкладка',()=>add());
 if(t.url)item('Дублировать',()=>{nextPriv=t.priv;add(t.url)});
 item(t.pinned?'Открепить':'Закрепить',()=>{t.pinned=!t.pinned;t.el.classList.toggle('pin',t.pinned)});
 if(t.view){
  item(t.view.isAudioMuted()?'Включить звук':'Выключить звук',()=>t.view.setAudioMuted(!t.view.isAudioMuted()));
  item('Снимок страницы',async()=>{select(t);api.shot((await t.view.capturePage()).toDataURL())});
  item('Инструменты разработчика',()=>t.view.openDevTools());
 }
 item('Закрыть другие',()=>tabs.filter(x=>x!==t).forEach(x=>close(x)));
 item('Вернуть закрытую',()=>cmds.reopen());
 item('Закрыть',()=>close(t));
 document.body.append(m);
 m.style.left=Math.min(e.clientX,innerWidth-m.offsetWidth-8)+'px';m.style.top=e.clientY+'px';
};

if(ui.restore)load('session',[]).forEach(u=>add(u));
let kept='';
const keep=()=>{const u=tabs.filter(t=>!t.priv).map(t=>t.url).filter(Boolean),k=u.join();if(k!==kept){kept=k;save('session',u)}};
setInterval(keep,3000);addEventListener('beforeunload',keep);
paint();setInterval(clock,1000);

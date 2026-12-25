/* 謙築坊官網 v03：各分頁共用。每一段只在頁面上有對應區塊時才執行。
   資料在 data.js（window.QZF）、cases.js（QZF_CASES／QZF_FOOTPRINT）、map.js（QZF_TW）。
   為符合嚴格 CSP，樣式一律用 CSSOM（element.style）設定，不寫行內樣式屬性。 */
'use strict';
(function(){
/* 舊連結相容：LINE 圖文選單等仍可能連到首頁的 #contact、#materials、#cases、#finder */
{const MOVED={'#contact':'/contact/','#materials':'/materials/','#cases':'/cases/','#finder':'/systems/','#layers':'/systems/#layers','#reports':'/materials/#reports','#studio':'/3d/'};
 if(location.pathname==='/'&&MOVED[location.hash]){location.replace(MOVED[location.hash]);return}}

const D=window.QZF,P=D.products,S=D.systems,Z=D.zones;
const usedIn={};for(const[id,s]of Object.entries(S))for(const ly of s.layers)for(const p of P)if((ly[0]+ly[1]).includes(p.m))(usedIn[p.m]=usedIn[p.m]||new Set()).add(id);
const $=s=>document.querySelector(s);
const el=(t,a={},...kids)=>{const e=document.createElement(t);for(const[k,v]of Object.entries(a)){if(k==='class')e.className=v;else if(k==='text')e.textContent=v;else if(k==='css'){for(const[n,x]of Object.entries(v))e.style.setProperty(n,x)}else if(k.startsWith('on'))e.addEventListener(k.slice(2),v);else e.setAttribute(k,v)}for(const k of kids)if(k!=null)e.append(k);return e};
const byModel=m=>P.find(p=>p.m===m),img=p=>'/assets/products/product-'+p.i+'.webp';
const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),ease=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;
const still=matchMedia('(prefers-reduced-motion: reduce)').matches,root=document.documentElement;
root.classList.add(still?'still':'motion');
function sceneP(elm){const r=elm.getBoundingClientRect();return clamp(-r.top/Math.max(1,r.height-innerHeight))}
const inView=e=>{const r=e.getBoundingClientRect();return r.top<innerHeight&&r.bottom>0};
const scenes=[];   // 每個場景：捲動時呼叫

/* 開幕 */
{const hero=document.querySelector('[data-scene="hero"]');if(hero){const line=hero.querySelector('.hero-line');
  if(still)hero.style.setProperty('--e','1');
  else scenes.push(()=>{const p=sceneP(hero);hero.style.setProperty('--p',p.toFixed(4));hero.style.setProperty('--e',ease(clamp(p/.62)).toFixed(4));const c=clamp((p-.62)/.25);hero.style.setProperty('--c',c.toFixed(3));line.classList.toggle('on',c>.5)})}}

/* 實品 3D：接近時才載入 */
{const cine=$('#product-cinema');if(cine){if(!still)scenes.push(()=>{if(inView(cine))cine.style.setProperty('--p',sceneP(cine).toFixed(4))});
  let loaded=false;const load=()=>{if(loaded)return;loaded=true;import('/product-3d.js').catch(()=>{const n=document.querySelector('#webgl-fallback p');if(n)n.textContent='3D 暫時無法載入，改顯示原產品圖片。'})};
  if('IntersectionObserver'in window){const o=new IntersectionObserver(es=>{if(es.some(x=>x.isIntersecting)){o.disconnect();load()}},{rootMargin:'900px'});o.observe(cine)}else load()}}

/* 工法層次 */
let goSystem=id=>{location.href='/systems/#'+id};
{const layersEl=$('#layers');if(layersEl){const iso=$('#iso'),isoPos=$('#iso-pos'),lyList=$('#ly-list'),lyTabs=$('#ly-tabs');let slabs=[],items=[],lastActive=-2;
  const draw=p=>{const n=slabs.length,k=(isoPos.offsetWidth||400)/400,e=still?1:ease(clamp(p/.2)),gap=Math.min(64,300/n)*e*k;
    const active=still?-1:(p<.14?-1:Math.min(n,Math.floor((p-.14)/.86*(n+1))));
    let top=0;slabs.forEach((sl,i)=>{const z=sl._z*k+i*gap;top=z;sl.style.transform='translateZ('+z.toFixed(1)+'px)'});
    isoPos.style.setProperty('--k2',k.toFixed(3));isoPos.style.transform='translateY('+(top*.36).toFixed(1)+'px)';
    if(active!==lastActive){lastActive=active;slabs.forEach((sl,i)=>sl.classList.toggle('on',i===active));iso.classList.toggle('focus',active>=0&&active<n);items.forEach((li,i)=>li.classList.toggle('on',i===active));lyList.classList.toggle('idle',active<0)}};
  const select=id=>{const s=S[id],n=s.layers.length;
    for(const b of lyTabs.children)b.setAttribute('aria-selected',String(b.dataset.id===id));
    $('#ly-code').textContent='SYSTEM / '+id;$('#ly-limit').textContent='限制：'+s.limit+' 層次為概念示意，不代替施工詳圖。';
    iso.replaceChildren();lyList.replaceChildren();slabs=[];items=[];lastActive=-2;let z=0;
    s.layers.forEach((ly,i)=>{const h=Math.round(ly[3]*.62);z+=h;
      const sl=el('div',{class:'slab'+(D.pale.includes(ly[2])?' pale':''),css:{'--c':ly[2],'--h':'calc('+h+'px*var(--k2,1))'}},el('small',{text:String(i+1).padStart(2,'0')}));sl._z=z;iso.append(sl);slabs.push(sl);
      const li=el('li',{},el('i',{text:String(i+1).padStart(2,'0')}),el('div',{},el('b',{text:ly[0]}),el('span',{},el('em',{text:ly[1]}))));lyList.append(li);items.push(li)});
    const li=el('li',{},el('i',{text:'✓'}),el('div',{},el('b',{text:'完成後'}),el('span',{},el('em',{text:s.after}))));lyList.append(li);items.push(li);
    if(!still)layersEl.style.height=(170+n*62)+'svh';
    draw(still?1:sceneP(layersEl))};
  for(const[id,s]of Object.entries(S))lyTabs.append(el('button',{class:'tab',role:'tab',type:'button','data-id':id,onclick:()=>select(id)},s.t));
  goSystem=id=>{select(id);requestAnimationFrame(()=>scrollTo({top:layersEl.getBoundingClientRect().top+scrollY+innerHeight*.35,behavior:still?'auto':'smooth'}))};
  scenes.push(()=>{if(!still&&inView(layersEl))draw(sceneP(layersEl))});
  const want=location.hash.slice(1);select(S[want]?want:'QF-W01');if(S[want])addEventListener('load',()=>goSystem(want))}}

/* 材料說明視窗（找工法、材料兩頁共用） */
const dlg=$('#dlg');let cur=null;
function openP(p){if(!dlg){location.href='/materials/';return}cur=p;$('#d-img').src=img(p);$('#d-img').alt=p.m+' 產品包裝';$('#d-cat').textContent=p.c;$('#d-model').textContent=p.m;$('#d-name').textContent=p.n;$('#d-desc').textContent=p.d;
  const u=usedIn[p.m];$('#d-uses').textContent=u?'出現在簡冊工法：'+[...u].map(id=>id+' '+S[id].t).join('；'):'簡冊五套工法未使用此材料，選用依個案討論。';$('#d-sys').hidden=!u;{const pg=$('#d-page'),sl=(D.matPages||{})[p.m];if(pg){pg.hidden=!sl;if(sl)pg.href='/materials/'+sl+'/'}}
  if(typeof dlg.showModal==='function')dlg.showModal();else dlg.setAttribute('open','')}
if(dlg){$('#d-close').addEventListener('click',()=>dlg.close());dlg.addEventListener('click',e=>{if(e.target===dlg)dlg.close()});
  $('#d-sys').addEventListener('click',()=>{const id=[...usedIn[cur.m]][0];dlg.close();goSystem(id)});
  $('#d-ask').addEventListener('click',()=>{location.href='/contact/?product='+encodeURIComponent(cur.m)})}

/* 部位 */
{const rail=$('#rail');if(rail){
  Z.forEach((z,i)=>{const vis=el('div',{class:'zvis'});
    if(z.pic){vis.append(el('img',{src:'/assets/scene/'+z.pic+'.webp',alt:'',loading:i<2?'eager':'lazy',width:'1536',height:'1024'}),el('span',{class:'tag',text:'AI 情境示意，非實績'}))}
    vis.append(el('span',{class:'no','aria-hidden':'true',text:String(i+1).padStart(2,'0')}),el('h3',{text:z.t}));
    const chips=el('div',{class:'chips'});for(const m of z.p){const p=byModel(m);chips.append(el('button',{class:'chip',type:'button','aria-label':p.m+' '+p.n,onclick:()=>openP(p)},p.m))}
    const foot=el('div',{class:'zfoot'});for(const id of z.sys)foot.append(el('button',{class:'link',type:'button',onclick:()=>goSystem(id)},'看 '+S[id].t.split('・')[1]+' ↓'));
    if((D.zonePages||{})[z.k])foot.append(el('a',{class:'link',href:'/systems/'+D.zonePages[z.k]+'/'},'完整說明 →'));
    if(z.room)foot.append(el('a',{class:'link',href:'/3d/'},'3D 構造室 →'));
    foot.append(el('a',{class:'link',href:'/contact/?space='+encodeURIComponent(z.t)},'填寫洽詢 →'));
    rail.append(el('article',{class:'zcard'},vis,el('div',{class:'zbody'},el('p',{text:z.lead}),el('p',{class:'zask',text:'先確認：'+z.ask}),chips,foot)))});
  const prev=$('#rail-prev'),next=$('#rail-next');
  const step=d=>{const c=rail.querySelector('.zcard');rail.scrollBy({left:d*(c.offsetWidth+20),behavior:still?'auto':'smooth'})};
  const state=()=>{prev.disabled=rail.scrollLeft<8;next.disabled=rail.scrollLeft>rail.scrollWidth-rail.clientWidth-8};
  prev.addEventListener('click',()=>step(-1));next.addEventListener('click',()=>step(1));rail.addEventListener('scroll',state,{passive:true});state()}}

/* 材料 */
{const grid=$('#grid');if(grid){const q=$('#q'),cats=[['all','全部'],['防水','防水材料'],['基層','基層與修補'],['功能','表面與底塗']];let cat='all';
  const render=()=>{const s=q.value.trim().toLowerCase();const list=P.filter(p=>(cat==='all'||p.g===cat)&&(!s||(p.m+p.n+p.c+p.d).toLowerCase().includes(s)));grid.replaceChildren();
    for(const p of list){const u=usedIn[p.m]?[...usedIn[p.m]].join(' · '):'';grid.append(el('button',{class:'card',type:'button','aria-label':p.m+' '+p.n+'，查看說明',onclick:()=>openP(p)},el('img',{src:img(p),alt:'',loading:'lazy',width:'394',height:'700'}),el('small',{text:p.c}),el('b',{text:p.m}),el('p',{text:p.n}),u?el('span',{class:'uses',text:u}):null,el('span',{class:'plus','aria-hidden':'true',text:'+'})))}
    if(!list.length)grid.append(el('p',{class:'empty',text:'沒有符合「'+q.value+'」的材料。試試 PU、屋面、堵漏或底塗。'}));
    $('#count').textContent=list.length+' / '+P.length};
  const cf=$('#cat-filter');for(const[k,t]of cats)cf.append(el('button',{class:'tab',type:'button','aria-selected':String(k==='all'),onclick:e=>{cat=k;for(const b of cf.children)b.setAttribute('aria-selected',String(b===e.currentTarget));render()}},t));
  q.addEventListener('input',render);render()}}

/* 檢驗文件 */
{const rows=$('#reportRows');if(rows){for(const r of D.reports)rows.append(el('tr',{},el('td',{},el('b',{text:r.model}),el('small',{text:r.item})),el('td',{text:r.org}),el('td',{class:'mono',text:r.no}),el('td',{class:'mono',text:r.date})));$('#report-count').textContent=D.reports.length+' 份';if(location.hash==='#reports')rows.closest('details').open=true}}

/* 完成前／完成面 */
const CASES=window.QZF_CASES||[];
function picture(p,cls){return el('img',{src:'/'+p.src,alt:p.caption,width:String(p.w),height:String(p.h),loading:'lazy',class:cls||''})}
function caseCard(c){let vis,note,thumbs=null;
  if(c.before.length){const b=c.before[0],a=c.after[0],box=el('div',{class:'ba'}),range=el('input',{type:'range',min:'0',max:'100',value:'50','aria-label':c.title+'：拖曳對照完成前與完成面'});
    range.addEventListener('input',()=>box.style.setProperty('--x',range.value+'%'));
    box.append(picture(a,'after'),picture(b,'before'),el('span',{class:'badge l',text:'完成前'}),el('span',{class:'badge r',text:'完成面'}),range,el('span',{class:'knob','aria-hidden':'true'}));
    vis=el('div',{class:'case-vis'},box);note=b.caption+'　→　'+a.caption}
  else{const main=picture(c.after[0]);vis=el('div',{class:'case-vis'},main,el('span',{class:'badge r',text:'完成面'}));note=c.after[0].caption;
    if(c.after.length>1){thumbs=el('div',{class:'thumbs'});c.after.forEach((p,i)=>{const t=el('button',{type:'button','aria-label':'第 '+(i+1)+' 張：'+p.caption,'aria-pressed':String(i===0)},el('img',{src:'/'+p.src,alt:'',loading:'lazy'}));t.addEventListener('click',()=>{main.src='/'+p.src;main.alt=p.caption;for(const x of thumbs.children)x.setAttribute('aria-pressed',String(x===t))});thumbs.append(t)})}}
  const body=el('div',{class:'case-body'},el('small',{text:(c.before.length?'完成前後對照':'完成面')+(c.space?' · '+c.space:'')+(c.when?' · '+c.when:'')}),el('h3',{text:c.title}),el('p',{text:note}));
  if(c.material||c.work)body.append(el('p',{class:'case-by',text:[c.material&&'材料：'+c.material,c.work&&'施工：'+c.work].filter(Boolean).join('｜')}));
  if(thumbs)body.append(thumbs);
  return el('article',{class:'case rv'+(c.before.length?' pair':''),id:'case-'+c.id},vis,body)}
{const g=$('#caseGrid');if(g){for(const c of CASES)g.append(caseCard(c));if(!CASES.length)g.append(el('p',{class:'empty',text:'完工照片整理中。'}))}
 const f=$('#caseFeature');if(f){const c=CASES.find(x=>x.before.length)||CASES[0];if(c)f.append(caseCard(c));else f.closest('section').hidden=true}}

/* 服務足跡地圖 */
{const T=window.QZF_TW,F=window.QZF_FOOTPRINT||[],svg=$('#tw-map'),NS='http://www.w3.org/2000/svg',list=$('#map-list');
 if(svg){if(T&&F.length){
  const sv=(t,a={},...kids)=>{const e=document.createElementNS(NS,t);for(const[k,v]of Object.entries(a))e.setAttribute(k,v);for(const k of kids)e.append(k);return e};
  const X=lon=>(lon-T.lon0)*T.k*T.s,Y=lat=>(T.lat1-lat)*T.s;
  /* 經緯線與參考城市：只為了方便辨認位置 */
  const grid=sv('g',{class:'graticule','aria-hidden':'true'});
  for(let lon=120;lon<=122;lon++){grid.append(sv('line',{x1:X(lon),x2:X(lon),y1:0,y2:T.h}));const t=sv('text',{x:X(lon)+4,y:T.h-8});t.textContent=lon+'°E';grid.append(t)}
  for(let lat=22;lat<=25;lat++){grid.append(sv('line',{x1:0,x2:T.w,y1:Y(lat),y2:Y(lat)}));const t=sv('text',{x:6,y:Y(lat)-5});t.textContent=lat+'°N';grid.append(t)}
  svg.append(grid);
  const has=new Set(F.flatMap(f=>f.counties)),paths={};
  for(const c of T.counties){const p=sv('path',{d:c.d,class:'county'+(has.has(c.n)?' has':'')});p.append(sv('title',{}));p.firstChild.textContent=c.n;paths[c.n]=p;svg.append(p)}
  const refs=sv('g',{class:'cities','aria-hidden':'true'});
  for(const[n,lon,lat]of[['台中',120.68,24.15],['台南',120.21,23.0],['高雄',120.31,22.63],['花蓮',121.6,23.98],['台東',121.14,22.76]]){refs.append(sv('circle',{cx:X(lon),cy:Y(lat),r:2.2}));const t=sv('text',{x:X(lon)+7,y:Y(lat)+4});t.textContent=n;refs.append(t)}
  svg.append(refs);
  const views={all:[0,0,T.w,T.h],north:[290,-30,230,312]},CLS={'完成':'done','施工中':'doing','會勘':'survey'};let view='all',active=-1;const pins=[],rows=[];
  function size(){const k=views[view][2]/T.w;svg.setAttribute('viewBox',views[view].join(' '));svg.classList.toggle('zoom',view==='north');
   pins.forEach(p=>{p.halo.setAttribute('r',16*k);p.dot.setAttribute('r',6.5*k);p.label.style.fontSize=(15*k).toFixed(2)+'px';p.label.style.strokeWidth=(3.5*k).toFixed(2)+'px';p.label.setAttribute('x',p.x+11*k*p.side);p.label.setAttribute('y',p.y+5*k)});
   $('#map-all').setAttribute('aria-selected',String(view==='all'));$('#map-north').setAttribute('aria-selected',String(view==='north'))}
  function pick(i,fromMap){active=active===i&&!fromMap?-1:i;pins.forEach((p,n)=>p.g.classList.toggle('on',n===active));rows.forEach((r,n)=>r.classList.toggle('on',n===active));
   for(const n in paths)paths[n].classList.toggle('on',active>=0&&F[active].counties.includes(n));
   if(fromMap&&active>=0&&matchMedia('(max-width:900px)').matches)rows[active].scrollIntoView({block:'nearest',behavior:still?'auto':'smooth'})}
  F.forEach((f,i)=>{const x=X(f.lon),y=Y(f.lat),side=f.lon<121?-1:1,halo=sv('circle',{cx:x,cy:y,class:'halo'}),dot=sv('circle',{cx:x,cy:y,class:'dot'}),label=sv('text',{'text-anchor':side<0?'end':'start'});label.textContent=f.town;
   const top=['施工中','完成','會勘'].find(k=>f.sites.some(x=>x.status===k));const g=sv('g',{class:'pin '+(CLS[top]||'survey'),tabindex:'0',role:'button','aria-label':f.town+'，'+f.sites.length+' 處完工'},halo,dot,label);halo.style.animationDelay=(i*.4)+'s';
   g.addEventListener('click',()=>pick(i,true));g.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();pick(i,true)}});svg.append(g);pins.push({g,halo,dot,label,x,y,side});
   const sites=el('div',{});
   for(const s of f.sites){const info=el('div',{class:'site-txt'},el('span',{class:'st '+(CLS[s.status]||''),text:s.status}),el('b',{text:s.label}),s.when?el('small',{text:s.when}):null);
    if(s.case&&CASES.some(c=>c.id===s.case))info.append(el('a',{class:'link',href:'#case-'+s.case,text:'看完工照片 ↓'}));
    const ph=s.photo||(()=>{const c=CASES.find(c=>c.id===s.case);return c?{src:c.after[0].src,caption:c.after[0].caption}:null})();
    sites.append(el('div',{class:'site'},ph?el('figure',{},el('img',{src:'/'+ph.src,alt:ph.caption,loading:'lazy'}),el('figcaption',{text:ph.caption})):null,info))}
   const li=el('li',{},el('button',{class:'town',type:'button',onclick:()=>pick(i)},f.town,el('small',{text:f.sites.length+' 處'})),el('div',{class:'sites'},sites));list.append(li);rows.push(li)});
  $('#map-all').addEventListener('click',()=>{view='all';size()});$('#map-north').addEventListener('click',()=>{view='north';size()});
  const total=F.reduce((n,f)=>n+f.sites.length,0),done=F.reduce((n,f)=>n+f.sites.filter(s=>s.status==='完成').length,0);
  $('#map-sub').textContent='目前整理了 '+F.length+' 個鄉鎮市、'+done+' 處已完成的工程。照片都是現場實拍。點地圖上的點或下方地區查看。';
  size();pick(0,false)}
 else{const m=$('#footprint');if(m)m.hidden=true}}}

/* 洽詢單：部位選單與從其他頁帶過來的預填 */
{const sel=$('#f-space');if(sel){sel.append(el('option',{value:'',text:'請選擇（可不填）'}));
  for(const z of Z)sel.append(el('option',{text:z.t}));
  for(const t of['地坪・廠房或室內','球場・戶外地坪','其他／不確定'])sel.append(el('option',{text:t}));
  const q=new URLSearchParams(location.search),sp=q.get('space'),pr=q.get('product');
  if(sp&&[...sel.options].some(o=>o.value===sp))sel.value=sp;
  if(pr&&byModel(pr)){$('#f-product').value=pr;$('#f-type').value='材料選購'}}}

/* 捲動 */
let raf=false;
function frame(){raf=false;root.style.setProperty('--page',clamp(scrollY/Math.max(1,document.documentElement.scrollHeight-innerHeight)).toFixed(4));for(const f of scenes)f()}
function req(){if(!raf){raf=true;requestAnimationFrame(frame)}}
addEventListener('scroll',req,{passive:true});addEventListener('resize',req);frame();

/* 首頁數字：直接取自資料，不會與內容不一致 */
document.querySelectorAll('[data-count]').forEach(e=>{const a=window.QZF&&QZF[e.dataset.count];if(Array.isArray(a))e.textContent=a.length});
/* 進場 */
if(!still&&'IntersectionObserver'in window){const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{threshold:.12,rootMargin:'0px 0px -6% 0px'});document.querySelectorAll('.rv').forEach(x=>io.observe(x))}else document.querySelectorAll('.rv').forEach(x=>x.classList.add('in'));
})();

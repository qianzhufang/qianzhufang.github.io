import {roomFinishes} from './finishes.js';
import {createSound} from './audio.js';
'use strict';
const $=id=>document.getElementById(id);
const ico=n=>`<svg class="icon" aria-hidden="true"><use href="#i-${n}"/></svg>`;
const steps={bath:[
['前置與基面整理','先完成門檻基座、止水墩、排水坡度、套管與糞管固定；清除粉化、油污與積水，修復孔洞及裂縫。',['找坡','排水先行','修復','基層缺失'],'確認無未處理滲水、鬆動或活動裂縫，再接續防水工程。'],
['底漆後，角隅與管口補強','基面先依核准系統上底漆（或滲透固砂處理），達可覆塗狀態後，牆腳做 R 角、轉角鋪網；管邊與門檻縫以單液 PU 填實，排水口安裝套件或網布補強。',['先底漆','再做節點補強','≥100|mm','角隅網布兩側延伸'],'底漆種類與覆塗時機依核准材料系統；管口、角隅、門檻及排水口補強完成後，留存照片紀錄。'],
['牆地彈泥連續施作','牆面依核准系統施作彈泥，連續塗布至整個浴廁地坪，先建立牆地相連的防水基礎。',['180|cm','淋浴區及其他牆面高度','連續','牆面至浴廁地坪'],'彈泥須達到可覆塗狀態，才可施作地坪 PU。'],
['地坪 PU 接續搭接','地坪 PU 接續已完成的彈泥層，向牆面上翻並搭接，讓牆與地坪的防水層形成完整防水盆。',['≥200|mm','PU 向牆面上翻','≥150|mm','地面搭接彈泥'],'浴廁地坪 PU 依工法表為 3 mm；實際膜厚與用量依核准材料系統。'],
['門檻連續包覆','PU 連續包覆門檻內側、頂面及必要之外側收頭，讓防水系統一次接續完成，避免二次接縫。',['一次','門檻連續包覆','不留','二次施工接縫'],'門檻基座與止水墩須先完成，填縫與收頭位置依核准節點。'],
['試水、驗收與保護','檢查外觀與膜厚，硬化並達規定養護時間後試水；試水與抽測修補合格後，才可施作保護層。',['5–10|mm','水泥砂漿保護層*','合格後','接續保護工程'],'*亦可採核准保護系統。試水水位、時間及保固條件依個案契約與專案要求。']
],balcony:[
['基面與排水確認','確認陽台找坡、落水口、門檻及欄杆基座固定，研磨清潔並修復孔洞、裂縫與鬆動區域。',['找坡','維持排水順暢','修復','基層缺失'],'含水率與平整度符合材料要求後，始得進行下一道工序。'],
['底漆施作','基面整理完成後，依核准材料系統全面施作底漆，確認基面條件與覆塗時機，再接續節點補強。',['依核准','底漆與主材相容','留紀錄','材料批號與用量'],'不同空間與材料的底漆條件可能不同，不以浴廁彈泥做法直接替代。'],
['角隅與節點補強','底漆達可覆塗狀態後，牆腳、門檻、落水口及欄杆基座加強；陰陽角、施工縫及異材質交界依核准方式處理。',['4','重點部位','底漆後','再做節點補強'],'角隅補強網兩側各延伸至少 100 mm，材料相容性依核准系統確認。'],
['PU 主防水施作','陽台採 PU 防水系統，依核准用量交叉塗佈，並連續接續已完成的底漆與節點補強。',['3|mm','陽台 PU 工法膜厚','≥300|mm','分段施工搭接'],'每道施工時間、材料用量、批號與區域均應記錄。'],
['門檻與周邊收頭','加強門檻、牆腳與欄杆基座等防水收頭；依核准節點連續包覆，避免留下露底與接縫缺口。',['連續','牆腳與門檻','加強','欄杆基座'],'收口應朝下或背水側；實際上翻及收頭尺寸依專案圖說。'],
['蓄水或通水驗收','達到規定養護條件後進行蓄水或通水，檢查塗膜與周邊是否有滲漏；合格後封閉保護。',['蓄水','或通水檢查','合格後','施作保護層'],'試水條件依專案要求；確認樓下、牆背及門檻外側無異常。']
],terrace:[
['露台地坪整理','地坪研磨清潔，修復基層缺失，確認排水坡度、立面收頭及排水口位置。',['研磨','清潔地坪','確認','排水及收頭'],'未處理的滲水或活動裂縫不得直接覆蓋。'],
['底漆施作','地坪整理完成後，依核准 PU 材料系統全面施作底漆，確認基面狀態、主材相容性與覆塗條件。',['依核准','材料系統','留紀錄','批號與施工區域'],'底漆用量與養護條件依原廠技術資料，勿以示意模型判定。'],
['陰角及排水口補強','底漆達可覆塗狀態後，陰角、立面收頭及排水口補強；施工縫與異材質交界依核准方式處理。',['≥100|mm','角隅補強兩側延伸','底漆後','排水口及立面節點'],'施工縫有結構疑慮時，應先停工通報。'],
['露台 PU 主防水','中庭露台及 PRF 地坪採 PU 防水，依核准用量交叉施作，特別留意陰角、立面與排水口。',['5|mm','中庭露台 PU 工法膜厚','≥300|mm','分段施工搭接'],'檢查塗膜均勻，無露底、針孔、氣泡、裂紋及污染。'],
['立面與排水收頭','主防水層連續接續立面及落水口加強區，收口方向朝下或背水側，避免水由介面進入。',['連續','立面與主防水','加強','排水口收頭'],'立面高度、落水口形式與細部尺寸依核准專案圖說。'],
['膜厚及蓄水檢查','檢查膜厚與外觀，達規定養護時間後蓄水；驗收及抽測修補合格，才可施作保護工程。',['膜厚','與蓄水檢查','合格後','施作保護層'],'保護層型式與厚度依核准系統；完成面需封閉保護，避免踩踏破壞。']
]};
const nodes=[['牆腳・陰陽角','陰角以樹脂砂漿做順直 R 角，濕區鋪網補強；陽角修鈍後以網布跨角補強，讓塗膜連續包覆。',['≥100|mm','網布兩側各延伸','無皺摺','網布與角隅貼合'],'確認無尖角、空鼓、網布皺摺或角線露底。'],['管邊・穿透部位','管口環縫以單液 PU 填實，配合補強圈與主防水連續接續。先固定管件，再處理周邊防水。',['填實','管口環縫','連續','補強圈與主防水'],'管件固定、黏著與材料相容性須確認；尺寸依核准節點。'],['排水口・落水節點','排水口安裝套件或網布補強，防水層須連續收進管壁，讓地坪主面接續落水部位。',['收進','排水管壁','先補強','再接續主防水'],'檢查排水坡向、套件固定及管壁收頭；不可只塗到管口外緣。'],['門檻・立面收頭','浴廁門檻基座與止水墩先完成，單液 PU 填縫後，防水連續包覆內側、頂面及必要的外側收頭。',['一次','連續包覆','無接縫','完整防水邊界'],'陽台與露台收頭形式依核准圖說；模型以連續包覆的原則示意。']];
let space='bath',mode='overview',step=0,node=0,walls=true,finished=true;
let canvas=$('scene');
let model=null,loading=true,ctx=null;let width=600,height=440,dpr=1;
let sectionCut=0,waterOn=false,panelExpanded=false,tour=false;
let yaw=-.62,pitch=.57,zoom=1,spread=0,targetSpread=0,raf=0;
let xray=0,targetXray=0;
const sound=createSound();
let motion={kind:'idle',progress:1,elapsed:0,duration:1,running:false,paused:false,last:0,camera:false};
let touchStart=null;
const pointers=new Map();let lastPinch=0;let polygons=[];
const overview={bath:['牆地如何連成一體？','從排水口、牆角到門檻，沿著模型查看防水層如何連續包覆。',['06','施工步驟','04','關鍵防水節點'],'選擇施工工法開始導覽，或直接查看管邊、排水口與門檻細節。'],balcony:['陽台的水從哪裡走？','從地坪到門檻、欄杆基座及落水口，依序查看陽台 PU 系統如何連續接續。',['3|mm','PU 工法膜厚','06','完整施工步驟'],'實際材料用量與膜厚須依核准系統；模型為概念示意。'],terrace:['地坪如何接到立面？','以中庭露台 PU 工法，查看基面、陰角與排水口如何形成完整的防水保護。',['5|mm','PU 工法膜厚','06','完整施工步驟'],'實際工程依原廠技術資料與專案圖說執行。']};
function activeData(){return mode==='overview'?overview[space]:mode==='steps'?steps[space][step]:nodes[node]}
function refresh(){document.querySelector('[data-layer][aria-pressed="true"]')?.setAttribute('aria-pressed','false');const data=activeData(),index=mode==='steps'?step:node,count=mode==='steps'?6:4; $('stepTrack').hidden=mode==='overview';$('layerLegend').hidden=mode!=='overview'||finished;$('layerLegend').innerHTML=['完成面','保護層','PU 防水層',space==='bath'?'彈泥層':'核准底塗層','RC 結構'].map((t,i)=>`<span><i style="background:${[roomFinishes[space].tile,'#c7bda5','#4c796c','#9faeb3','#a5a8a3'][i]}"></i>${t}</span>`).join(''); document.querySelector('.step-navigation').classList.toggle('overview',mode==='overview'); document.querySelector('.animation-controls').hidden=mode==='overview';
$('spaceTitle').textContent={bath:'浴廁牆地一體化',balcony:'陽台防水系統',terrace:'中庭露台防水系統'}[space];
$('stepTrack').innerHTML=Array.from({length:count},(_,i)=>`<button data-index="${i}" class="${i===index?'active':''}" aria-pressed="${i===index}" aria-label="${mode==='steps'?steps[space][i][0]:nodes[i][0]}">${mode==='steps'?'0'+(i+1):['角隅','管邊','排水口','收頭'][i]}</button>`).join('');
$('detailKicker').textContent=mode==='overview'?'QIANZHUFANG / WATERPROOFING':(mode==='steps'?'CONSTRUCTION STEP':'DETAIL FOCUS')+' / 0'+(index+1);$('detailTitle').textContent=data[0];$('detailText').textContent=data[1];$('checkText').textContent=data[3];$('stepSymbol').textContent=mode==='overview'?'⌂':mode==='steps'?['▱','⌁','≋','▰','⌑','✓'][index]:['∟','◎','⊞','⌑'][index];$('metrics').innerHTML=[0,2].map(i=>{const v=data[2][i].split('|');return `<div class="metric"><strong>${v[0]}${v[1]?'<small>'+v[1]+'</small>':''}</strong><span>${data[2][i+1]}</span></div>`}).join('');
$('pageCount').textContent=`0${index+1} / 0${count}`;$('prev').disabled=mode==='nodes'&&index===0;$('next').disabled=mode==='nodes'&&index===count-1;$('prev').textContent=mode==='steps'?(step===0?'回總覽':'← 上一步'):'← 上一處';$('next').textContent=mode==='overview'?'探索防水構造 →':mode==='steps'?(step===5?'完成・回到總覽':'下一步 →'):'下一處 →';$('viewName').textContent=mode==='overview'?(targetXray?'透視防線・完成面下的防水層':finished?'完整構造・拖曳旋轉':'多層防水工程剖面'):mode==='steps'?(space==='bath'?['完成面揭開・基面整理','底漆後・R 角與管口補強','彈泥連續塗佈','PU 搭接與上翻','門檻連續包覆','試水及保護層示意']:['完成面揭開・基面整理','底漆全面塗布','角隅與節點補強','PU 主防水塗佈','周邊收頭連續包覆','試水及保護層示意'])[step]:nodes[node][0];syncEditorial();render()}
$('stepTrack').onclick=e=>{const b=e.target.closest('[data-index]');if(!b)return;if(mode==='steps')step=+b.dataset.index;else{node=+b.dataset.index;tour=node===2}beginCurrent();refresh()};
function selectSpace(key, fromGallery = false) {
 const inspecting = !fromGallery && !$('layerControls').hidden;
 const priorSpread = Math.max(targetSpread, .45);
 space = key;
 $('studio').dataset.room = key;
 $('toolsMenu').open = false;
 tour = false;
 yaw = -.62; pitch = .57; zoom = 1;
 targetSpread = 0;
 if (fromGallery) {
   step = node = sectionCut = spread = 0;
   waterOn = false; walls = true;
   $('layerControls').hidden = true;
   $('assembled').setAttribute('aria-expanded', 'false');
   $('wallToggle').setAttribute('aria-pressed', 'true');
   if (panelExpanded) $('panelToggle').click();
   syncExtra();
 }
 syncSlider();
 setMode(fromGallery ? 'overview' : mode, false);
 if (inspecting) inspectLayers(priorSpread, 0);
 for (const button of document.querySelectorAll('[data-space]')) {
   const active = button.dataset.space === key;
   button.classList.toggle('active', active);
   button.setAttribute('aria-pressed', String(active));
 }
 animate();
}
document.querySelectorAll('[data-space]').forEach(button => {
 button.onclick = () => {
   const key = button.dataset.space;
   if (key === space) return;
   const url = new URL(location.href);
   url.searchParams.set('space', key);
   url.hash = 'studio';
   history.replaceState(null, '', url);
   selectSpace(key);
   if (matchMedia('(max-width: 700px)').matches) {
     $('studio').scrollIntoView({behavior: 'instant', block: 'start'});
   }
 };
});
document.querySelectorAll('[data-open-space]').forEach(link => {
 link.addEventListener('click', event => {
   if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
   event.preventDefault();
   if (location.href !== link.href) history.pushState(null, '', link.href);
   selectSpace(link.dataset.openSpace, true);
   $('studio').scrollIntoView({block: 'start'});
   $('studio-title').focus({preventScroll: true});
 });
});
function setMode(m, scrollToModel = true){
 mode=m;if(m!=='overview'&&targetXray)setXray(false);finished=m==='overview'&&sectionCut===0; if(m!=='nodes')tour=false;if(m!=='overview'){$('layerControls').hidden=true;$('assembled').setAttribute('aria-expanded','false');sectionCut=0;syncExtra()}
 document.querySelectorAll('[data-mode]').forEach(b=>{const active=b.dataset.mode===m;b.classList.toggle('active',active);b.setAttribute('aria-selected',String(active));b.tabIndex=active?0:-1});
 $('contentPanel').setAttribute('aria-labelledby','tab-'+m);targetSpread=m==='nodes'?.02:0;syncSlider();$('sheetScroll').scrollTop=0;beginCurrent();refresh();if(scrollToModel && matchMedia('(max-width:767px)').matches)document.querySelector('.model-panel').scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',block:'start'});
}

document.querySelectorAll('[data-mode]').forEach(b=>{b.onclick=()=>setMode(b.dataset.mode);b.onkeydown=e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();const modes=['overview','steps','nodes'];setMode(modes[(modes.indexOf(mode)+(e.key==='ArrowRight'?1:2))%3]);$('tab-'+mode).focus()}}});
$('prev').onclick=()=>{if(mode==='steps'){if(step===0){setMode('overview');return}step--}else node=Math.max(0,node-1);$('sheetScroll').scrollTop=0;beginCurrent();refresh()};
$('next').onclick=()=>{if(mode==='overview'){step=0;setMode('steps');return}if(mode==='steps'){if(step===5){setMode('overview');return}step++}else node=Math.min(3,node+1);$('sheetScroll').scrollTop=0;beginCurrent();refresh()};
function syncSlider(){$('explode').value=Math.round(targetSpread*100);$('explodeVal').textContent=Math.round(targetSpread*100)+'%'}
function inspectLayers(spreadValue=targetSpread,cutValue=sectionCut){
 tour=false;waterOn=false;
 if(mode!=='overview')setMode('overview');
 finishMotion();motion.kind='idle';sectionCut=cutValue;targetSpread=spreadValue;
 finished=targetSpread<.015&&sectionCut===0;syncSlider();syncExtra();refresh();animate();
}
$('explode').oninput=e=>inspectLayers(+e.target.value/100,sectionCut);
$('assembled').onclick=()=>{const open=$('layerControls').hidden;$('layerControls').hidden=!open;$('assembled').setAttribute('aria-expanded',String(open));if(open)inspectLayers(targetSpread>.01?targetSpread:.45,0)};$('zoomIn').onclick=()=>{zoom=Math.min(1.65,zoom+.13);render()};$('zoomOut').onclick=()=>{zoom=Math.max(.65,zoom-.13);render()};$('wallToggle').onclick=()=>{walls=!walls;$('wallToggle').setAttribute('aria-pressed',String(walls));render()};$('reset').onclick=()=>{setXray(false);tour=false;sectionCut=0;waterOn=false;setMode('overview');finishMotion();motion.kind='idle';yaw=-.62;pitch=.57;zoom=1;spread=targetSpread=0;finished=true;walls=true;$('layerControls').hidden=true;$('assembled').setAttribute('aria-expanded','false');$('wallToggle').setAttribute('aria-pressed','true');syncExtra();syncSlider();refresh();render()};
canvas.onpointerdown=e=>{motion.camera=false;touchStart=pointers.size===0?{x:e.clientX,y:e.clientY,id:e.pointerId,moved:false}:null;canvas.setPointerCapture(e.pointerId);pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});lastPinch=0};canvas.onpointermove=e=>{if(!pointers.has(e.pointerId))return;if(touchStart&&Math.hypot(e.clientX-touchStart.x,e.clientY-touchStart.y)>8)touchStart.moved=true;const old=pointers.get(e.pointerId);pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});if(pointers.size===1){yaw+=(e.clientX-old.x)*.007;pitch=Math.max(.27,Math.min(1.08,pitch+(e.clientY-old.y)*.004))}else{const p=[...pointers.values()];const distance=Math.hypot(p[0].x-p[1].x,p[0].y-p[1].y);if(lastPinch>0)zoom=Math.max(.65,Math.min(1.65,zoom*distance/lastPinch));lastPinch=distance}render()};function release(e){const touchPoint=touchStart;const tap=touchStart&&touchStart.id===e.pointerId&&!touchStart.moved&&pointers.size===1;touchStart=null;pointers.delete(e.pointerId);lastPinch=0;if(tap&&e.type==='pointerup'&&sectionCut>0&&model?.pickLayer){const r=canvas.getBoundingClientRect(),i=model.pickLayer(touchPoint.x-r.left,touchPoint.y-r.top);if(i!==null)document.querySelector(`[data-layer="${i}"]`)?.click();return}}canvas.onpointerup=release;canvas.onpointercancel=release;canvas.onlostpointercapture=release;canvas.onkeydown=e=>{if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','+','-'].includes(e.key)){e.preventDefault();if(e.key==='ArrowLeft')yaw-=.12;if(e.key==='ArrowRight')yaw+=.12;if(e.key==='ArrowUp')pitch=Math.min(1.08,pitch+.06);if(e.key==='ArrowDown')pitch=Math.max(.27,pitch-.06);if(e.key==='+')zoom=Math.min(1.65,zoom+.1);if(e.key==='-')zoom=Math.max(.65,zoom-.1);render()}};
$('guide').onclick=()=>{$('help').showModal();document.body.style.overflow='hidden'};$('closeHelp').onclick=()=>$('help').close();$('help').onclose=()=>document.body.style.overflow='';
function project(p){const x=p[0]*Math.cos(yaw)+p[2]*Math.sin(yaw),z=-p[0]*Math.sin(yaw)+p[2]*Math.cos(yaw);const y=p[1]*Math.cos(pitch)-z*Math.sin(pitch),depth=p[1]*Math.sin(pitch)+z*Math.cos(pitch);const scale=Math.min(width/5.9,height/4.8)*zoom;return [width*.47+x*scale,height*.71-y*scale,depth]}
function tint(hex,f){return '#'+[1,3,5].map(i=>Math.max(0,Math.min(255,Math.round(parseInt(hex.slice(i,i+2),16)*f))).toString(16).padStart(2,'0')).join('')}
function poly(points,color,stroke='#49654b20',opacity=1){const p=points.map(project);const flat=points.every(v=>Math.abs(v[1]-points[0][1])<.00001);polygons.push({p,depth:flat?Math.min(...p.map(v=>v[2])):p.reduce((s,v)=>s+v[2],0)/p.length,color,stroke,opacity})}
function box(x,y,z,dx,dy,dz,color,stroke){const v=[[x,y,z],[x+dx,y,z],[x+dx,y,z+dz],[x,y,z+dz],[x,y+dy,z],[x+dx,y+dy,z],[x+dx,y+dy,z+dz],[x,y+dy,z+dz]];[[[0,1,5,4],.69],[[1,2,6,5],.82],[[2,3,7,6],.88],[[3,0,4,7],.76],[[4,5,6,7],1]].forEach(([ids,f])=>poly(ids.map(i=>v[i]),tint(color,f),stroke))}
function cylinder(x,y,z,r,dy,col,segments=24){const top=[];for(let i=0;i<segments;i++){const a=i*Math.PI*2/segments,b=(i+1)*Math.PI*2/segments;const p=[x+Math.cos(a)*r,y,z+Math.sin(a)*r],q=[x+Math.cos(b)*r,y,z+Math.sin(b)*r];poly([p,q,[q[0],y+dy,q[2]],[p[0],y+dy,p[2]]],tint(col,.72+.23*(Math.cos(a+.7)+1)/2));top.push([p[0],y+dy,p[2]])}poly(top,col)}
function ring(x,y,z,r,inner,col){for(let i=0;i<32;i++){const a=i*Math.PI/16,b=(i+1)*Math.PI/16;poly([[x+r*Math.cos(a),y,z+r*Math.sin(a)],[x+r*Math.cos(b),y,z+r*Math.sin(b)],[x+inner*Math.cos(b),y,z+inner*Math.sin(b)],[x+inner*Math.cos(a),y,z+inner*Math.sin(a)]],col)}}
function badge(p,label){const a=project(p);ctx.font='500 11px Arial,"PingFang TC",sans-serif';const tw=ctx.measureText(label).width;const x=Math.max(6,Math.min(width-tw-25,a[0]+16)),y=Math.max(24,a[1]-22);ctx.strokeStyle='#739350';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(a[0],a[1]);ctx.lineTo(x+5,y+12);ctx.stroke();ctx.fillStyle='#fcfff6';ctx.beginPath();ctx.roundRect(x,y,tw+19,26,5);ctx.fill();ctx.strokeStyle='#c9d8ba';ctx.stroke();ctx.fillStyle='#527640';ctx.fillText(label,x+9,y+17);ctx.beginPath();ctx.arc(a[0],a[1],4,0,Math.PI*2);ctx.fillStyle='#8cae59';ctx.fill();ctx.strokeStyle='#fff';ctx.stroke()}
function drawLabels(markers){
 const svg=$('modelLabels');svg.setAttribute('viewBox',`0 0 ${width} ${height}`);
 if(mode==='nodes'){
  svg.innerHTML=markers.slice(0,1).map(a=>{const x=Math.max(8,Math.min(width-180,a.x-80)),y=16;return `<path d="M${a.x} ${a.y} L${x+80} ${y+28}" stroke="var(--accent)" fill="none"/><rect x="${x}" y="${y}" width="172" height="32" fill="#faf9f6"/><text x="${x+12}" y="${y+21}" fill="var(--accent)" font-size="14">${a.text}</text>`}).join('');return;
 }
 if(!markers.length||motion.running){svg.innerHTML='';return}
 // Layer tags stack in one column on the open side of the model, each tied to its layer.
 const compact=width<520,h=compact?19:26,gap=compact?3:6,w=compact?80:112,font=compact?10.5:13;
 const x=compact?width-w-4:Math.max(6,Math.min(width-w-6,Math.max(...markers.map(a=>a.x))+110));
 const total=markers.length*(h+gap)-gap,mid=markers.reduce((sum,a)=>sum+a.y,0)/markers.length;
 const y0=Math.max(6,Math.min(height-total-6,mid-total/2+(compact?-6:10)));
 svg.innerHTML=markers.map((a,i)=>{const y=y0+i*(h+gap);return `<path d="M${a.x.toFixed(1)} ${a.y.toFixed(1)} L${x} ${y+h/2}" stroke="#24352d" stroke-opacity=".5" stroke-width="1" fill="none"/><circle cx="${a.x.toFixed(1)}" cy="${a.y.toFixed(1)}" r="2.6" fill="#24352d"/><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${h/2}" fill="#fbfaf6" stroke="#24352d" stroke-opacity=".16"/><circle cx="${x+h/2}" cy="${y+h/2}" r="${compact?4.5:5.5}" fill="${a.color}" stroke="#24352d" stroke-opacity=".25"/><text x="${x+h+1}" y="${y+h/2+font*.36}" fill="#24352d" font-size="${font}">${a.text}</text>`}).join('');
}

function drawHotspots(){
 const show=!motion.running&&!motion.paused;
 const items=show&&model?.hotspots?model.hotspots():[];
 $('nodeHotspots').innerHTML=items.filter(a=>a.x>0&&a.x<width&&a.y>0&&a.y<height).map(a=>`<button class="node-hotspot" data-node="${a.nodeId}" style="left:${a.x}px;top:${a.y}px" aria-pressed="${mode==='nodes'&&node===a.nodeId}" aria-label="查看${a.text}節點"><span></span></button>`).join('');
}
function render(){if(!width||!height||loading)return;if(model){const markers=model.update({space,mode,step,node,walls,yaw,pitch,zoom,spread,xray,finished,progress:motion.progress,elapsed:motion.elapsed,motionKind:motion.kind,sectionCut,waterOn,tour})||[];drawLabels(markers);drawHotspots();return;}$('modelLabels').style.display='none';ctx.clearRect(0,0,width,height);polygons=[];const stage=mode==='overview'?5:mode==='nodes'?4:step,primerOn=stage>=(space==='bath'?2:1),reinfOn=stage>=(space==='bath'?1:2);const size=space==='terrace'?3.65:3.2,L=-size/2,R=size/2,B=-1.55,F=1.55;
// Orthographic geometry represents the structural and waterproofing interfaces.
ctx.strokeStyle='#becab33e';ctx.lineWidth=.6;for(let i=-5;i<=5;i++){let a=project([i*.6,-.32,-3]),b=project([i*.6,-.32,3]);ctx.beginPath();ctx.moveTo(a[0],a[1]);ctx.lineTo(b[0],b[1]);ctx.stroke();a=project([-3,-.32,i*.6]);b=project([3,-.32,i*.6]);ctx.beginPath();ctx.moveTo(a[0],a[1]);ctx.lineTo(b[0],b[1]);ctx.stroke()}
box(L,-.25,B,size,.25,3.1,'#c7cabe');
const wallH=space==='bath'?1.8:.85;
if(walls){box(L,0,B-.13,size,.0+wallH,.13,roomFinishes[space].wall);box(L-.13,0,B,.13,wallH,3.1,roomFinishes[space].alternate);if(primerOn){const col=stage===5 ? roomFinishes[space].wall : '#adc0a0';box(L,0,B,size,wallH,.018,col);box(L,0,B,.018,wallH,3.1,col)}}
const jsY=.035+spread*.5,puY=jsY+.08+spread*.6,protectY=puY+.065+spread*.65;
if(primerOn){box(L,jsY,B,size,.06,3.1,space==='bath'?'#b5c4a0':'#a7b48b',step===2?'#72904c':'#53654b30')}
if(stage>=3){box(L,puY,B,size,.06,3.1,'#63866c','#d3e5b25c');box(L,puY+.06,B,size,.2,.045,'#73967a');box(L,puY+.06,B,.045,.2,3.1,'#789a7e')}
const topY=stage>=3?puY+.065:primerOn?jsY+.065:.005;
// Door threshold, integral membrane wrap, pipe and floor drain.
box(-.63,0,F-.18,1.26,.2,.24,'#b9bdad');if(stage>=4){box(-.65,.2,F-.2,1.3,.035,.28,'#769878');box(-.65,0,F-.21,1.3,.23,.035,'#68876c')}
const pipeX=R-.55,pipeZ=B+.6;cylinder(pipeX,0,pipeZ,.12,.76,'#e4e7dd');ring(pipeX,.765,pipeZ,.12,.079,'#b1b9a9');cylinder(pipeX,.762,pipeZ,.078,.001,'#536451');
if(reinfOn){ring(pipeX,topY+.018,pipeZ,.29,.12,mode==='nodes'&&node===1?'#bbcd78':'#94af79');ring(pipeX,topY+.02,pipeZ,.17,.12,'#617e56');if(stage<3){box(L,topY,B,size,.10,.10,'#9bb17d');box(L,topY,B,.1,.10,3.1,'#9bb17d')}}
const drainX=R-.72,drainZ=F-.65;if(reinfOn)ring(drainX,topY+.009,drainZ,.33,.17,mode==='nodes'&&node===2?'#bdd185':'#99b07f');cylinder(drainX,topY+.015,drainZ,.17,.018,'#9eaa96');cylinder(drainX,topY+.034,drainZ,.135,.001,'#344f43');for(let i=-2;i<=2;i++)box(drainX-.12,topY+.037,drainZ+i*.044,.24,.012,.012,'#c1cdb9');
if(stage===5){box(L,protectY,B,size,.12,3.1,'#d5d4c1');for(let x=0;x<4;x++)for(let z=0;z<4;z++){box(L+x*size/4+.012,protectY+.12,B+z*3.1/4+.012,size/4-.024,.035,3.1/4-.024,(x+z)%3 === 0 ? roomFinishes[space].alternate : roomFinishes[space].tile)}ring(drainX,protectY+.158,drainZ,.17,.0,'#84957b');for(let i=-2;i<=2;i++)box(drainX-.12,protectY+.163,drainZ+i*.044,.24,.007,.012,'#c6cfba')}
if(mode==='nodes'&&node===0){box(L+.01,topY+.01,B+.01,size,.08,.09,'#bfd089');box(L+.01,topY+.01,B+.01,.09,.08,3.1,'#bfd089')}
polygons.sort((a,b)=>a.depth-b.depth);for(const f of polygons){ctx.beginPath();f.p.forEach((p,i)=>i?ctx.lineTo(p[0],p[1]):ctx.moveTo(p[0],p[1]));ctx.closePath();ctx.fillStyle=f.color;ctx.globalAlpha=f.opacity;ctx.fill();ctx.strokeStyle=f.stroke;ctx.lineWidth=.45;ctx.stroke()}ctx.globalAlpha=1;
if(mode==='nodes'){const focus=[[L+.12,topY+.1,B+.35],[pipeX,topY+.04,pipeZ],[drainX,topY+.05,drainZ],[0,.23,F-.1]][node];badge(focus,['R 角＋網布','PU 填縫＋補強圈','防水收進管壁','門檻連續包覆'][node])}else if(stage===3&&space==='bath'){badge([L+.04,puY+.2,B+.6],'上翻 ≥200 mm')}else if(stage===2&&space==='bath'&&walls){badge([L,wallH,B+.25],'牆面 180 cm')}else if(stage===5){badge([R,protectY+.07,.2],space==='bath'?'保護層 5–10 mm':'核准保護系統')} }
const stepDurations=[4200,3300,4400,3700,3000,6500];
function beginCurrent(){
 const kind=mode==='overview'?'assemble':mode==='nodes'?'node':step===0?'intro':'step';
 startMotion(kind,mode==='steps'?stepDurations[step]:mode==='nodes'?(tour?12000:1800):1000);
}
function startMotion(kind,duration){
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 motion={kind,duration,elapsed:reduced?duration:0,progress:reduced?1:0,running:!reduced,paused:false,last:0,camera:true,from:{yaw,pitch,zoom},to:{yaw:mode==='steps'?[-.52,-.74,-.59,-.48,-.35,-.62][step]:-.62,pitch:mode==='steps'&&step===4?.68:.57,zoom:1}};
 sound.cue(kind==='intro'?'start':'step');sound.activity(!reduced,mode==='steps'&&step===5);updateMotionUI();animate();
}
function finishMotion(){motion.progress=1;motion.elapsed=motion.duration;motion.running=false;motion.paused=false;motion.camera=false;sound.activity(false);updateMotionUI()}
function updateMotionUI(){
 let label=mode==='overview'?'拖曳旋轉模型，或選擇分層查看':mode==='nodes'?'點選或旋轉，查看節點內部':'本步驟演示完成';
 if(tour){label=['靠近排水口','地坪剖切','防水與補強層展開','水流原理示意','完成面復位'][Math.min(4,Math.floor(motion.progress*5))]}
 if((motion.running||motion.paused)&&!tour){
  if(mode==='overview')label='回到完整空間';
  else if(mode==='nodes')label='聚焦關鍵節點';
  else if(step===0)label=motion.progress<.5?'揭開完成面與保護層':'露出基層・確認施工介面';
  else if(step===5)label=motion.progress<.16?'蓄水示意':motion.progress<.53?'試水查驗示意・條件依專案':motion.progress<.72?'結束試水示意':'保護層與完成面復位';
  else label=(space==='bath'?['','底漆後・節點補強逐步展開','牆地彈泥連續鋪展','PU 塗佈與上翻接續','門檻防水一次包覆']:['','底漆全面塗布','節點補強逐步展開','PU 主防水塗佈','周邊收頭連續包覆'])[step];
  if(motion.paused)label='已暫停・'+label;
 }
 if(tour){syncTourUI();if(motion.paused)label='已暫停・'+label}$('motionStatus').textContent=label;$('motionTime').textContent='00:'+String(Math.floor(motion.elapsed/1000)).padStart(2,'0');
 $('motionBar').style.width=(motion.progress*100)+'%';document.querySelector('.motion-progress').setAttribute('aria-valuenow',String(Math.round(motion.progress*100)));
 $('pauseMotion').disabled=!motion.running&&!motion.paused;$('pauseMotion').hidden=mode==='overview'||(!motion.running&&!motion.paused);$('pauseMotion').innerHTML=ico(motion.paused?'play':'pause')+'<span>'+(motion.paused?'繼續':'暫停')+'</span>';$('pauseMotion').setAttribute('aria-label',motion.paused?'繼續動畫':'暫停動畫');
}
function animate(){
 if(raf)return;
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 if(reduced){spread=targetSpread;xray=targetXray;render();return}
 function tick(now){
  raf=0;if(waterOn&&!motion.running)motion.elapsed+=16;
  spread+=(targetSpread-spread)*.18;if(Math.abs(targetSpread-spread)<.001)spread=targetSpread;
  xray+=(targetXray-xray)*.14;if(Math.abs(targetXray-xray)<.004)xray=targetXray;
  if(motion.running){
   if(motion.last)motion.elapsed+=Math.min(80,now-motion.last);motion.last=now;
   motion.progress=Math.min(1,motion.elapsed/motion.duration);
   if(motion.camera){const p=motion.progress*motion.progress*(3-2*motion.progress);yaw=motion.from.yaw+(motion.to.yaw-motion.from.yaw)*p;pitch=motion.from.pitch+(motion.to.pitch-motion.from.pitch)*p;zoom=motion.from.zoom+(motion.to.zoom-motion.from.zoom)*p}
   if(motion.progress>=1){motion.running=false;motion.camera=false;sound.activity(false)}updateMotionUI();
  }
  render();if(motion.running||spread!==targetSpread||xray!==targetXray||waterOn)raf=requestAnimationFrame(tick);
 }
 raf=requestAnimationFrame(tick);
}
$('replay').onclick=()=>{if(mode==='overview'){step=0;setMode('steps')}else{beginCurrent();render()}};
$('returnHome').onclick=()=>{tour=false;sectionCut=0;waterOn=false;syncExtra();setMode('overview')};
$('pauseMotion').onclick=()=>{if(motion.running){motion.running=false;motion.paused=true;sound.activity(false)}else if(motion.paused){motion.paused=false;motion.running=true;motion.last=0;sound.activity(true,mode==='steps'&&step===5);animate()}updateMotionUI()};
$('nodeHotspots').onclick=e=>{const b=e.target.closest('[data-node]');if(!b)return;node=+b.dataset.node;tour=node===2;setMode('nodes')};
$('soundToggle').onclick=async()=>{const button=$('soundToggle'),on=button.getAttribute('aria-pressed')!=='true';let active=false;try{active=await sound.setEnabled(on)}catch{}button.setAttribute('aria-pressed',String(active));button.setAttribute('aria-label',active?'關閉音效':'開啟音效');button.title=active?'音效開啟':'音效關閉';button.innerHTML=ico('sound')+'<span>'+(active?'音效開啟':'音效關閉')+'</span>';button.classList.toggle('enabled',active);sound.activity(motion.running,mode==='steps'&&step===5)};
document.addEventListener('visibilitychange',()=>{sound.visibility(document.hidden);if(document.hidden&&(motion.running||waterOn)){motion.running=false;motion.paused=true;waterOn=false;syncExtra();updateMotionUI()}});
function resizeScene(){const r=canvas.getBoundingClientRect();width=r.width;height=r.height;dpr=Math.min(devicePixelRatio||1,2);if(model){model.resize(width,height)}else if(ctx){canvas.width=Math.round(width*dpr);canvas.height=Math.round(height*dpr);ctx.setTransform(dpr,0,0,dpr,0,0)}render()}
new ResizeObserver(resizeScene).observe($('scene').parentElement);refresh();

$('aboutBrand').onclick=$('brandInfo').onclick=()=>{$('brandDialog').showModal()}; $('closeBrand').onclick=()=>$('brandDialog').close(); syncSlider(); updateMotionUI();

function syncEditorial(){
 $('startTour').hidden=space!=='bath'||tour;$('flowNote').hidden=!waterOn&&!tour;
 const data=activeData();$('detailSummary').textContent=data[1].split('。')[0]+'。';
 $('detailKicker').textContent=mode==='steps'?`${String(step+1).padStart(2,'0')} / 06 — 施工步驟`:mode==='nodes'?`${String(node+1).padStart(2,'0')} / 04 — 關鍵節點`:'構造總覽';
 const materials=mode==='overview'?'依各空間核准防水系統選材。':mode==='nodes'?['樹脂砂漿 R 角、跨角補強網布。','單液 PU 填縫、管根補強。','排水套件或補強網布，接續主防水層。排水蓋尺寸與金屬材質待確認。','單液 PU 填縫與連續防水包覆。'][node]:['修補材料依基面條件核定。','樹脂砂漿、補強網布、單液 PU 填縫。',space==='bath'?'JS 水泥彈性防水塗料。':'底塗依核准 PU 系統。','PU 防水塗料；實際品牌型號依核准材料。','門檻以主防水連續包覆。','試水條件依專案核定；核准砂漿或保護系統。'][step];
 $('materialText').textContent=materials;
 $('prev').innerHTML=ico('back')+'<span>'+(mode==='steps'&&step===0?'回總覽':'上一步')+'</span>';
 $('next').innerHTML='<span>'+(mode==='overview'?'查看施工步驟':mode==='steps'?(step===5?'回到完整空間':'下一步'):'下一節點')+'</span>'+ico('arrow');
 $('returnHome').hidden=mode==='overview'&&sectionCut===0&&targetSpread===0; if(tour)syncTourUI();
}
$('panelToggle').onclick=()=>{panelExpanded=!panelExpanded;$('expandedDetails').hidden=!panelExpanded;$('panelToggle').setAttribute('aria-expanded',String(panelExpanded));$('panelToggle').innerHTML='<span>'+(panelExpanded?'收合工法細節':'查看工法細節')+'</span>'+ico('chevron');resizeScene()};
function setXray(on){targetXray=on?1:0;const b=$('xray');b.setAttribute('aria-pressed',String(on));b.querySelector('span').textContent=on?'關閉透視':'透視防線';if(mode==='overview')$('viewName').textContent=on?'透視防線・完成面下的防水層':(finished?'完整構造・拖曳旋轉':'多層防水工程剖面');animate()}
$('xray').onclick=()=>{const on=targetXray===0;if(on&&mode!=='overview')setMode('overview');setXray(on)};
function syncExtra(){if($('sectionCut'))$('sectionCut').value=sectionCut*100;if($('waterToggle'))$('waterToggle').setAttribute('aria-pressed',String(waterOn))}
let loadAttempts=0;
async function loadModel(){
 if(model?.dispose)model.dispose();model=null;loading=true;$('modelLoading').hidden=false;$('modelLoading').classList.remove('failed');$('loadMessage').textContent='正在準備防水構造';$('retryModel').hidden=true;
 try{const module=await import('./model3d.js?v=15&attempt='+loadAttempts++);if(ctx){replaceCanvas();ctx=null}model=module.createModel(canvas);if(!model)throw Error('WebGL unavailable');loading=false;$('modelLabels').style.display='';resizeScene();$('modelLoading').hidden=true;for(const id of ['sectionCut','waterToggle','startTour','xray'])$(id).disabled=false;
 canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();model=null;fallback()},{once:true});
 }catch(error){fallback(error)}
}
function replaceCanvas(){const old=canvas;canvas=old.cloneNode();old.replaceWith(canvas);for(const name of ['onpointerdown','onpointermove','onpointerup','onpointercancel','onlostpointercapture','onkeydown'])canvas[name]=old[name]}
function fallback(error){try{model?.dispose?.()}catch{}model=null;loading=false;if(error)console.warn('3D unavailable; displaying simplified model.',error);replaceCanvas();ctx=canvas.getContext('2d');$('modelLoading').hidden=false;$('modelLoading').classList.add('failed');$('loadMessage').textContent='此裝置目前使用簡化模型';for(const id of ['sectionCut','waterToggle','startTour','xray'])$(id).disabled=true;$('retryModel').hidden=false;resizeScene()}
$('retryModel').onclick=loadModel;
if ('IntersectionObserver' in window) {
 const studioObserver = new IntersectionObserver(entries => {
   if (!entries.some(entry => entry.isIntersecting)) return;
   studioObserver.disconnect();
   loadModel();
 }, {rootMargin: '480px'});
 studioObserver.observe($('studio'));
} else {
 loadModel();
}

$('sectionCut').oninput=e=>{inspectLayers(targetSpread,+e.target.value/100);$('viewName').textContent=sectionCut?'地坪逐層剖切':'完整構造・拖曳旋轉';render()};
$('waterToggle').onclick=()=>{waterOn=!waterOn;$('waterToggle').textContent=waterOn?'水流示意開啟':'水流示意關閉';syncExtra();$('flowNote').hidden=!waterOn&&!tour;animate();render()};
$('startTour').onclick=()=>{sectionCut=0;node=2;tour=true;syncExtra();setMode('nodes')};
const ordinaryPrev=$('prev').onclick,ordinaryNext=$('next').onclick;
$('prev').onclick=()=>{if(!tour)return ordinaryPrev();motion.elapsed=Math.max(0,(Math.floor(motion.progress*5)-1)/5)*motion.duration;motion.progress=motion.elapsed/motion.duration;motion.last=0;motion.running=false;motion.paused=true;updateMotionUI();render()};
$('next').onclick=()=>{if(!tour)return ordinaryNext();const phase=Math.floor(motion.progress*5);if(phase>=4){$('returnHome').onclick();return}motion.elapsed=(phase+1)/5*motion.duration;motion.progress=motion.elapsed/motion.duration;motion.last=0;motion.running=true;motion.paused=false;updateMotionUI();animate()};
function syncTourUI(){
 const i=Math.min(4,Math.floor(motion.progress*5)),names=['靠近排水口','地坪剖切','防水與補強層展開','水流原理示意','完成面復位'];
 $('detailKicker').textContent=`${String(i+1).padStart(2,'0')} / 05 — 排水口導覽`;$('detailTitle').textContent=names[i];$('pageCount').textContent=`0${i+1} / 05`;
 $('detailSummary').textContent=['從完整地坪靠近落水節點，觀察金屬排水蓋與周邊接縫。','逐步揭開完成面及保護層，查看裝潢下的防水構造。','防水層與補強連續收進管壁，銜接地坪主防水。','水沿地坪坡向流入排水口，為原理示意。','防水節點確認後，完成面回到原位。'][i];
 $('next').innerHTML='<span>'+(i===4?'回到完整空間':'下一段')+'</span>'+ico('arrow');$('prev').disabled=i===0;
}
const layerCopy=[['完成面','磁磚與接縫為住宅情境示意；實際磁磚尺寸與填縫材料待確認。'],['保護層','浴廁依文件採 5–10 mm 砂漿或核准保護材料，避免後續工程損傷防水層。'],['主防水與補強','浴廁採 JS 牆地接續與 PU 地坪防水；主防水搭接、上翻及管口補強依原始文件執行。'],['彈泥／底塗層','浴廁以 JS 彈泥接續牆地；其他空間底塗依核准系統。'],['RC 基層','基層清理、修補、找坡與管件固定完成後，才接續防水工序。']];
document.querySelectorAll('[data-layer]').forEach(b=>b.onclick=()=>{const i=+b.dataset.layer;if(mode!=='overview')inspectLayers(.45,0);const selectedCopy=layerCopy.map(x=>[...x]);if(space!=='bath'){selectedCopy[1][1]='保護層依專案核准系統施作，型式與厚度待確認。';selectedCopy[2][1]=(space==='terrace'?'中庭露台':'陽台')+'採 PU 主防水系統，連續接續節點補強；實際用量、膜厚與養護依核准資料。';selectedCopy[3][1]='底塗依核准 PU 材料系統施作，確認基面條件、相容性與覆塗時機。'}document.querySelectorAll('[data-layer]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));if(!panelExpanded)$('panelToggle').onclick();$('detailTitle').textContent=selectedCopy[i][0];$('detailSummary').textContent=selectedCopy[i][1];$('detailText').textContent=selectedCopy[i][1];$('materialText').textContent=i===1&&space!=='bath'?'依專案核准保護系統，厚度待確認。':selectedCopy[i][1];$('detailKicker').textContent='MATERIAL / 材料層';$('metrics').innerHTML='';$('checkText').textContent='各材料相容性、膜厚與養護條件依原始工法及核准系統確認。';});

function restoreSpaceFromUrl() {
 const requested = new URLSearchParams(location.search).get('space');
 const key = Object.hasOwn(steps, requested) ? requested : 'bath';
 if (space !== key) selectSpace(key, true);
}
restoreSpaceFromUrl();
window.addEventListener('popstate', restoreSpaceFromUrl);
document.documentElement.dataset.appReady='true';
